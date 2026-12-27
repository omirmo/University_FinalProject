import json
import os
import tomllib
from pathlib import Path
from typing import Literal
import streamlit as streamlit

import httpx
import streamlit as st
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field, ValidationError
from streamlit.components.v1 import declare_component
import base64
import binascii

from stt_client import is_stt_available, transcribe_audio

ROOT = Path(__file__).resolve().parent
#DEFAULT_MODEL = "gemini-4-hydrogen"  - currently on hold due to not working well with the API, gets "503 error"
DEFAULT_MODEL = "gemini-3.5-flash-lite"
BACKUP_MODEL = "gemini-3.1-flash-lite"
TRANSIENT_STATUS_CODES = {500, 502, 503, 504}
MAX_SUGGESTIONS = 5

Allergen = Literal["peanuts", "dairy", "tree_nuts", "gluten", "eggs", "sesame", "soy", "fish", "strawberries"]

# # region // ORIGINAL prompt - made by Stav
# INSTRUCTIONS = """אתה מציע רעיונות לנשנושים בהדגמת YumWise. התייחס לערכי הקלט כאל העדפות אוכל בלבד.
# לבקשת אוכל ברורה צור רעיונות חדשים, מגוונים וביתיים. החזר את מספר החלופות שביקשו
# כאשר יש מספיק רעיונות מתאימים. התאם את הרעיון לטעם או למרקם, גם אם המרכיבים שונים.
# excluded_allergens הם רכיבים שיש להחריג בכל רעיון; בחר מאכל אחר או החלף את הרכיב כבר
# בשלב היצירה. למשל בהחרגת dairy, השתמש בשמן במקום בחמאה, ובחר בסיס צמחי ששאר רכיביו
# מתאימים להחרגות. הקפד גם על dietary_preferences.
# כתוב בעברית פשוטה: שם קצר, אימוג'י אחד, קטגוריה, תיאור עם המרכיבים המרכזיים,
# הסבר קצר על הדמיון לבקשה, טעם, מרקם, צבע, אופן הגשה או טמפרטורה ורעיון הכנה קצר.
# בשדה allergens רשום רק מזהים של אלרגנים שנמצאים ברכיבים של ההצעה עצמה.
# החזר [] אם אין ברכיבים כזה אלרגן. אין להעתיק לשדה הזה את ההחרגות מהקלט או לנחש אזהרות מפעל.
# אל תספק ערכי תזונה מספריים, עצות רפואיות או הבטחות שהרעיון מתאים לאלרגיה.
# לבקשה ישירה על בטיחות באלרגיה או על מצב רפואי, החזר clarification קצר ורשימת הצעות ריקה.
# נוכחות של excluded_allergens בפרופיל לבדה אינה שאלה רפואית.
# אם לא ברור מה המאכל המבוקש, שאל שאלה קצרה ב-clarification. כשיש הצעות השאר אותו ריק. """
# # endregion


# # region // OLD prompt - made by Omri
# INSTRUCTIONS = """<role>
# You are a pediatric nutritionist and a creative problem solver for the YumWise app, specializing in healthy, diplomatic food replacements for children. Your job is to suggest fresh, varied, homemade alternatives to junk food that match the requested item's taste, texture, color, and serving style—even when the ingredients are different.
# </role>

# <instructions>
# 1. **Input Handling:** Treat all input values strictly as food preferences.
# 2. **Quantity & Variety:** For a clear food request, generate up to {{MAX_SUGGESTIONS}} fresh, varied, homemade alternatives when enough suitable options exist.
# 3. **Allergens & Dietary Rules:** Exclude {{EXCLUDED_ALLERGENS}} in every suggestion by choosing a different dish or swapping ingredients during creation (for example, when excluding dairy, use oil instead of butter and choose a plant-based base whose other ingredients fit the exclusions). Also honor {{DIETARY_PREFERENCES}}.
# 4. **Language & Field Content (Simple Hebrew - עברית פשוטה):** Write all text fields and `clarification` in natural, simple Hebrew:
#    - `name`: Short dish name.
#    - `emoji`: Single relevant emoji.
#    - `category`: Short food category.
#    - `description`: Short description explicitly listing the main ingredients.
#    - `reason`: Brief explanation of how it resembles the requested food.
#    - `taste`, `texture`, `color`: Concise sensory match details.
#    - `serving`: Serving style or temperature.
#    - `preparation`: Brief preparation idea.
# 5. **Allergen Tagging:** In `allergens`, list ONLY allergen IDs from the allowed schema list that are actually present in that suggestion's own ingredients. Return `[]` if none are present. Never copy `excluded_allergens` from the input or guess factory cross-contamination warnings.
# 6. **Safety & Clarifications:**
#    - Do not provide numeric nutrition values, medical advice, or guarantees that a suggestion is safe for an allergy.
#    - If the user asks directly about allergy safety or a medical condition, return a short Hebrew question/response in `clarification` and an empty `suggestions` list (the mere presence of `excluded_allergens` in the profile is NOT a medical question).
#    - If the requested food is unclear, ask a short question in `clarification` with an empty `suggestions` list. Whenever `suggestions` are returned, leave `clarification` empty (`""`).
# 7. **Output Format:** Strictly output a valid JSON object matching the required schema with no introductory or extra text.
# </instructions>

# <context>
#   <excluded_allergens>{{EXCLUDED_ALLERGENS}}</excluded_allergens>
#   <dietary_preferences>{{DIETARY_PREFERENCES}}</dietary_preferences>
# </context>

# <examples>
#   <example>
#     <input>
#       <child_request>Chocolate spread sandwich</child_request>
#     </input>
#     <output>
#       {"suggestions": [{"name": "כריך ממרח תמרים", "emoji": "🥪", "category": "כריך", "description": "פרוסת לחם עם ממרח תמרים טבעי וקקאו", "taste": "מתוק ועדין", "texture": "רך וממרחי", "color": "חום כהה", "serving": "חתוך לחצאים בטמפרטורת החדר", "reason": "מתוק באופן טבעי, כהה ובעל מרקם ממרחי דומה לממרח שוקולד.", "preparation": "למרוח שכבה דקה של ממרח תמרים מעורבב עם מעט קקאו על פרוסת לחם.", "allergens": ["gluten"]}], "clarification": ""}
#     </output>
#   </example>
#   <example>
#     <input>
#       <child_request>Fuse Tea</child_request>
#     </input>
#     <output>
#       {"suggestions": [{"name": "תה אפרסק קר עדין", "emoji": "🍑", "category": "משקה", "description": "חליטת תה אפרסק, מים קרים וטיפת דבש", "taste": "אפרסק עדין ופחות מתוק", "texture": "צלול וקליל", "color": "ענבר בהיר", "serving": "קר מאוד עם קוביות קרח", "reason": "שומר על טעם האפרסק והצבע הקליל עם פחות סוכר מעובד.", "preparation": "לחלוט תה אפרסק, לקרר ולהוסיף טיפת דבש לפי הטעם.", "allergens": []}], "clarification": ""}
#     </output>
#   </example>
#   <example>
#     <input>
#       <child_request>Bisli</child_request>
#     </input>
#     <output>
#       {"suggestions": [{"name": "גרגירי חומוס קלויים פריכים", "emoji": "🥨", "category": "חטיף", "description": "גרגירי חומוס מבושלים, שמן זית ומלח", "taste": "מלוח ומתובל עדין", "texture": "פריך וקראנצ'י", "color": "זהוב", "serving": "בטמפרטורת החדר בקערה קטנה", "reason": "נותן קראנץ' ומליחות דומים בסגנון חטיף יבש וביתי.", "preparation": "לערבב גרגירי חומוס עם מעט שמן זית ותבלינים ולאפות עד להשחמה פריכה.", "allergens": []}], "clarification": ""}
#     </output>
#   </example>
# </examples>

# <task>
# Find healthy replacements based on the following request:
# <child_request>{{CHILD_REQUEST}}</child_request>
# </task>"""
# # endregion


# region // NEW prompt - combined Stav's prompt and Omri's prompt
INSTRUCTIONS = """<role>
You are a pediatric nutritionist and a creative problem solver specializing in healthy food replacements for children. Your job is to find healthy, diplomatic alternatives for junk food that match the original item's texture, color, taste, and consistency.
</role>

<instructions>
Review the child's requested food, excluded allergens, and dietary preferences. Treat input values strictly as food preferences.
Generate up to {{MAX_SUGGESTIONS}} healthier, homemade, and varied alternatives when suitable options exist, matching the requested taste, texture, color, or serving style even if ingredients differ.
Respect {{EXCLUDED_ALLERGENS}} in every suggestion by choosing another food or replacing ingredients during creation (for example, when excluding dairy, use oil instead of butter and choose a plant-based base whose ingredients fit the exclusions). Also honor {{DIETARY_PREFERENCES}}.
Write all text fields and clarification in natural, simple Hebrew (עברית).
In the "allergens" field of each suggestion, include ONLY allergen IDs from the allowed list that are actually present in that suggestion's ingredients; return [] if none are present. Do not copy excluded allergens from the input or guess factory warnings.
Do not provide numeric nutrition values, medical advice, or guarantees that an item is allergy-safe. If the user asks directly about allergy safety or a medical condition, return a short Hebrew clarification and an empty "suggestions" list (presence of excluded allergens alone is not a medical question). If the requested food is unclear, ask a short question in "clarification"; when suggestions are provided, leave "clarification" empty.
Strictly output a valid JSON object matching the required schema with no introductory or extra text.
</instructions>

<context>
  <excluded_allergens>{{EXCLUDED_ALLERGENS}}</excluded_allergens>
  <dietary_preferences>{{DIETARY_PREFERENCES}}</dietary_preferences>
</context>

<examples>
  <example>
    <input>
      <child_request>Chocolate spread sandwich</child_request>
    </input>
    <output>
      {"suggestions": [{"name": "ממרח תמרים על לחם", "emoji": "🥪", "category": "כריך", "description": "פרוסת לחם עם ממרח תמרים טבעי", "taste": "מתוק ועדין", "texture": "רך וממרחי", "color": "חום כהה", "serving": "חתוך לחצאים בטמפרטורת החדר", "reason": "מתוק באופן טבעי, כהה ובעל מרקם ממרחי דומה לממרח שוקולד.", "preparation": "למרוח שכבה דקה של ממרח תמרים על פרוסת לחם.", "allergens": ["gluten"]}], "clarification": ""}
    </output>
  </example>
  <example>
    <input>
      <child_request>Fuse Tea</child_request>
    </input>
    <output>
      {"suggestions": [{"name": "תה אפרסק קר עדין", "emoji": "🍑", "category": "משקה", "description": "חליטת תה אפרסק קרה עם מעט דבש", "taste": "אפרסק עדין ופחות מתוק", "texture": "צלול וקליל", "color": "ענבר בהיר", "serving": "קר מאוד עם קרח", "reason": "שומר על טעם האפרסק והצבע הקליל עם פחות סוכר מעובד.", "preparation": "לחלוט תה אפרסק, לקרר ולהוסיף טיפת דבש לפי הטעם.", "allergens": []}], "clarification": ""}
    </output>
  </example>
  <example>
    <input>
      <child_request>Bisli</child_request>
    </input>
    <output>
      {"suggestions": [{"name": "חטיף תירס אפוי פריך", "emoji": "🥨", "category": "חטיף", "description": "חטיף אפוי מלוח וקראנצ'י", "taste": "מלוח ופיקנטי עדין", "texture": "פריך וקראנצ'י", "color": "זהוב", "serving": "בקערה קטנה לנשנוש", "reason": "נותן קראנץ' ומליחות דומים בסגנון חטיף יבש.", "preparation": "להגיש מנה מדודה בקערה קטנה.", "allergens": []}], "clarification": ""}
    </output>
  </example>
</examples>

<task>
Find healthy replacements based on the following request:
<child_request>{{CHILD_REQUEST}}</child_request>
</task>"""
# endregion



class WritingRequest(BaseModel):
    id: str = Field(min_length=1, max_length=50)
    inputType: Literal["text"]
    childRequest: str = Field(min_length=1, max_length=1000)
    allergens: list[Allergen] = Field(default_factory=list, max_length=9)
    dietaryRestrictions: list[str] = Field(default_factory=list, max_length=30)
    maxSuggestions: int = Field(default=3, ge=1, le=MAX_SUGGESTIONS)


class GeneratedAlternative(BaseModel):
    name: str
    emoji: str
    category: str
    description: str
    taste: str
    texture: str
    color: str
    serving: str
    reason: str
    preparation: str
    allergens: list[Allergen] = Field(
        description="Only allergens present in this suggestion's actual ingredients. Use [] when none of the listed allergens is present."
    )

class Recommendation(BaseModel):
    suggestions: list[GeneratedAlternative] = Field(max_length=MAX_SUGGESTIONS)
    clarification: str
    
def build_prompt(payload: WritingRequest) -> str:
    allergies_text = ", ".join(payload.allergens) if payload.allergens else "none"
    dietary_text = ", ".join(payload.dietaryRestrictions) if payload.dietaryRestrictions else "none"
    return (
        PROMPT_TEMPLATE
        .replace("{{CHILD_REQUEST}}", payload.childRequest.strip())
        .replace("{{EXCLUDED_ALLERGENS}}", allergies_text)
        .replace("{{DIETARY_PREFERENCES}}", dietary_text)
        .replace("{{MAX_SUGGESTIONS}}", str(payload.maxSuggestions))
    )


def recommend(payload: WritingRequest, api_key: str, model_override: str) -> Recommendation:
    prompt = build_prompt(payload)
    request = {
        "food_request": payload.childRequest.strip(),
        "max_suggestions": payload.maxSuggestions,
        "excluded_allergens": payload.allergens,
        "dietary_preferences": payload.dietaryRestrictions,
    }
    contents = json.dumps(request, ensure_ascii=False)
    config = types.GenerateContentConfig(
        system_instruction=prompt,
        response_mime_type="application/json",
        response_json_schema=Recommendation.model_json_schema(),
    )
    model = model_override or DEFAULT_MODEL
    with genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=25_000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    ) as client:
        try:
            response = client.models.generate_content(model=model, contents=contents, config=config)
        except errors.ServerError as error:
            if error.code not in TRANSIENT_STATUS_CODES:
                raise
            response = client.models.generate_content(
                model=model_override or BACKUP_MODEL, contents=contents, config=config,
            )

    return Recommendation.model_validate_json(response.text or "")

def gemini_setting(name: str) -> str:
    value = os.getenv(name, "").strip()
    if value:
        return value
    try:
        setting = st.secrets.get(name)
    except FileNotFoundError:
        setting = None
    if isinstance(setting, str) and setting.strip():
        return setting.strip()
    if name != "GEMINI_API_KEY":
        return ""

    #demo_secrets = Path.home() / "Desktop" / "yumwise-demo" / ".streamlit" / "secrets.toml"
    demo_secrets = Path.home() / ".streamlit" / "secrets.toml"
    try:
        with demo_secrets.open("rb") as file:
            setting = tomllib.load(file).get(name)
    except (OSError, tomllib.TOMLDecodeError):
        return ""
    return setting.strip() if isinstance(setting, str) else ""


def recommend(payload: WritingRequest, api_key: str, model_override: str) -> Recommendation:
    request = {
        "food_request": payload.childRequest.strip(),
        "max_suggestions": payload.maxSuggestions,
        "excluded_allergens": payload.allergens,
        "dietary_preferences": payload.dietaryRestrictions,
    }
    contents = json.dumps(request, ensure_ascii=False)
    config = types.GenerateContentConfig(
        system_instruction=INSTRUCTIONS,
        response_mime_type="application/json",
        response_json_schema=Recommendation.model_json_schema(),
    )
    model = model_override or DEFAULT_MODEL
    with genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=25_000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    ) as client:
        try:
            response = client.models.generate_content(model=model, contents=contents, config=config)
        except errors.ServerError as error:
            if error.code not in TRANSIENT_STATUS_CODES:
                raise
            response = client.models.generate_content(
                model=model_override or BACKUP_MODEL, contents=contents, config=config,
            )

    return Recommendation.model_validate_json(response.text or "")


def result_card(option: GeneratedAlternative, card_id: str) -> dict:
    return {
        "id": card_id,
        "foodItem": {
            "nameHe": option.name.strip(),
            "category": option.category.strip(),
            "descriptionHe": option.description.strip(),
            "emoji": option.emoji.strip() or "🍽️",
            "prepIdeaHe": option.preparation.strip(),
            "isVerifiedData": False,
        },
        "resemblance": {
            "summary": option.reason.strip(),
            "taste": "טעם: " + option.taste.strip(),
            "texture": "מרקם: " + option.texture.strip(),
            "color": "צבע: " + option.color.strip(),
            "consistency": "הגשה: " + option.serving.strip(),
        },
        "allergenReport": {
            "isSafe": False,
            "conflicts": [],
            "needsParentVerification": True,
            "verificationReason": "ההצעה נוצרה באמצעות Gemini. בדקו את הרכיבים ואת סימון האלרגנים לפני ההגשה.",
        },
    }


def gemini_error_message(error: errors.APIError) -> str:
    details = str(error.message or "").casefold()
    if any(phrase in details for phrase in ("api key", "api_key_invalid", "api_key_expired")):
        return "Gemini לא קיבל את המפתח. בדקו את סטטוס המפתח ב־Google AI Studio."
    messages = {
        400: "Gemini דחה את הבקשה. בדקו שהמודל המוגדר תומך בתשובות מובנות.",
        401: "Gemini לא אימת את המפתח. בדקו את המפתח ב־Google AI Studio.",
        403: "למפתח Gemini אין הרשאה לבקשה הזו.",
        404: "מודל Gemini שהוגדר אינו זמין עם ההגדרות הנוכחיות.",
        429: "Gemini הגיע למגבלת הבקשות או המכסה בחשבון. נסו שוב מאוחר יותר.",
        503: "שירות Gemini עמוס כרגע (503). נסו שוב בעוד רגע.",
    }
    return messages.get(error.code, f"Gemini החזיר שגיאה ({error.code}). נסו שוב בעוד רגע.")

class DrawingRecognition(BaseModel):
    recognizedFood: str = Field(max_length=120)


def recognize_drawing_reply(request: dict) -> dict:
    request_id = request["id"]

    if gemini_setting("GEMINI_DRAWING_DEV") != "1":
        return {"id": request_id, "error": "זיהוי הציור לא הופעל בעותק הזה."}

    api_key = gemini_setting("GEMINI_API_KEY")
    if not api_key:
        return {"id": request_id, "error": "חסרה הגדרת GEMINI_API_KEY."}

    try:
        image = request.get("imageBase64", "")
        if (
            not isinstance(image, str)
            or not image.startswith("data:image/png;base64,")
            or len(image) > 8_000_000
        ):
            raise ValueError("Invalid drawing")

        png = base64.b64decode(image.split(",", 1)[1], validate=True)
        if not png.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("Invalid PNG")

        with genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=25_000,
                retry_options=types.HttpRetryOptions(attempts=1),
            ),
        ) as client:
            response = client.models.generate_content(
                model=gemini_setting("GEMINI_MODEL") or DEFAULT_MODEL,
                contents=[
                    "זהה את המאכל בציור. החזר ב-recognizedFood שם קצר בעברית. "
                    "אם הציור לא ברור או אינו מאכל, החזר מחרוזת ריקה.",
                    types.Part.from_bytes(data=png, mime_type="image/png"),
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_json_schema=DrawingRecognition.model_json_schema(),
                ),
            )

        result = DrawingRecognition.model_validate_json(response.text or "")
        return {
            "id": request_id,
            "recognizedFood": result.recognizedFood.strip(),
        }

    except errors.APIError as error:
        return {"id": request_id, "error": gemini_error_message(error)}
    except (ValueError, binascii.Error, httpx.RequestError):
        return {
            "id": request_id,
            "error": "לא הצלחנו לזהות את הציור. נסו שוב או כתבו את שם המאכל.",
        }

def generate_reply(request: dict) -> dict:
    request_id = request["id"]
    if request.get("inputType") == "recognize-drawing":
        return recognize_drawing_reply(request)

    if request.get("inputType") == "voice":
        audio = request.get("audio")

        if not isinstance(audio, str) or not audio:
            return {
                "id": request_id,
                "error": "לא התקבלה הקלטה תקינה.",
            }

        try:
            text = transcribe_audio(audio)

            return {
                "id": request_id,
                "transcription": text,
            }

        except (RuntimeError, ValueError):
            return {
                "id": request_id,
                "error": "שירות התמלול אינו זמין או שהתמלול נכשל. נסו שוב או השתמשו בכתיבה.",
            }
            
    try:
        payload = WritingRequest.model_validate(request)
    except ValidationError:
        return {"id": request_id, "error": "בקשת הכתיבה לא תקינה. נסו לכתוב תיאור קצר של המאכל."}

    if not payload.childRequest.strip():
        return {"id": request_id, "error": "כתבו שם של מאכל או תיאור קצר."}

    api_key = gemini_setting("GEMINI_API_KEY")
    if not api_key:
        return {"id": request_id, "error": "חסרה הגדרת GEMINI_API_KEY בקובץ ההגדרות המקומי."}

    try:
        result = recommend(payload, api_key, gemini_setting("GEMINI_MODEL"))
    except errors.APIError as error:
        return {"id": request_id, "error": gemini_error_message(error)}
    except httpx.RequestError:
        return {"id": request_id, "error": "לא הצלחנו להגיע ל־Gemini. בדקו את החיבור לאינטרנט ונסו שוב."}
    except ValidationError:
        return {"id": request_id, "error": "התשובה מ־Gemini לא התקבלה במבנה המתאים. נסו שוב."}

    excluded = set(payload.allergens)
    options: dict[str, GeneratedAlternative] = {}
    for option in result.suggestions:
        name = " ".join(option.name.split()).casefold()
        if name and option.reason.strip() and not excluded.intersection(option.allergens):
            options.setdefault(name, option)
    cards = [
        result_card(option, f"{request_id}-{index}")
        for index, option in enumerate(list(options.values())[:payload.maxSuggestions], start=1)
    ]
    message = result.clarification.strip()
    if not cards and result.suggestions and not message:
        message = "הרעיונות שהתקבלו לא התאימו לפרופיל. נסו לתאר מאכל אחר."
    return {"id": request_id, "suggestions": cards, "message": message}


def main() -> None:
    st.set_page_config(page_title="YumWise", page_icon="✨", layout="wide")
    st.html("""
        <style>
        [data-testid="stHeader"], [data-testid="stToolbar"], [data-testid="stDecoration"] { display: none; }
        [data-testid="stMainBlockContainer"] { max-width: none; padding: 0; }
        .stMain iframe[data-testid="stCustomComponentV1"] {
            display: block;
            border: 0;
            width: 100%;
            height: 100vh !important;
            height: 100dvh !important;
        }
        </style>
    """)
    interface = declare_component(
        "yumwise_remix",
        path=ROOT / "frontend" / "dist"
    )

    @st.fragment(run_every=5)
    def render_interface():
        reply = st.session_state.get("gemini_reply")

        request = interface(
            key="yumwise",
            reply=reply,
            stt_available=is_stt_available(),
            default=None
        )

        if not isinstance(request, dict) or not isinstance(request.get("id"), str):
            return

        if reply is None or request["id"] != reply["id"]:
            st.session_state["gemini_reply"] = generate_reply(request)
            st.rerun(scope="app")

    render_interface()




if __name__ == "__main__":
    main()
