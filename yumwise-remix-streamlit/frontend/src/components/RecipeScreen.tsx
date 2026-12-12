import React from 'react';
import {
  ArrowRight,
  Home,
  Clock,
  ChefHat,
  CheckCircle2,
  ThumbsUp,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { SuggestionItem } from '../types';

interface RecipeScreenProps {
  suggestion: SuggestionItem;
  childRequest: string;
  isApproved: boolean;
  onToggleApproval: (suggestionId: string) => void;
  onBackToSuggestions: () => void;
  onGoHome: () => void;
}

interface ShortRecipeData {
  prepTime: string;
  ingredients: string[];
  steps: string[];
}

function buildShortRecipe(item: SuggestionItem['foodItem']): ShortRecipeData {
  const title = item.nameHe || '';
  const prepHint = item.prepIdeaHe?.trim();

  if (title.includes('חמאת בוטנים')) {
    return {
      prepTime: '3 דקות הכנה',
      ingredients: [
        'פרוסת לחם מחיטה מלאה או כוסמין',
        '1 כף גדושה חמאת בוטנים טבעית (100% בוטנים)',
        'חצי בננה פרוסה לעיגולים או פרוסות תפוח דקות',
        'קורט קינמון (לא חובה)',
      ],
      steps: [
        'מורחים שכבה אחידה וקרמית של חמאת בוטנים על פרוסת הלחם.',
        'מסדרים מעל את פרוסות הבננה או התפוח בצורת סמיילי או פרח.',
        'מפזרים מעט קינמון ונהנים מביס מתוק ומשביע!',
      ],
    };
  }

  if (title.includes('ריבה')) {
    return {
      prepTime: '3 דקות הכנה',
      ingredients: [
        'פרוסת לחם מלא רך או קלוי קלות',
        '1 כפית גדושה ממרח 100% פרי (תות או פירות יער)',
        '2–3 תותים טריים חתוכים לפרוסות',
      ],
      steps: [
        'קולים קלות את הפרוסה בטוסטר אם אוהבים קריספי.',
        'מורחים בעדינות את ממרח הפרי הטבעי על כל הפרוסה.',
        'מקשטים בפרוסות תות טרי מעל ונותנים ביס מרענן!',
      ],
    };
  }

  if (title.includes('סילאן')) {
    return {
      prepTime: '3 דקות הכנה',
      ingredients: [
        'פרוסת לחם מלא טרי',
        '1 כפית סילאן תמרים טבעי (100% תמרים)',
        '1 כפית טחינה גולמית מלאה (ליצירת טעם חלבה עשיר)',
      ],
      steps: [
        'מערבבים בקערית קטנה את הסילאן והטחינה עד לקבלת ממרח חלק.',
        'מורחים בנדיבות על פרוסת הלחם.',
        'אפשר לחתוך למשולשים קטנים ולהגיש מיד!',
      ],
    };
  }

  // Dynamic short recipe tailored to any Gemini-generated food suggestion
  return {
    prepTime: '5 דקות הכנה',
    ingredients: [
      `מרכיב עיקרי: ${item.nameHe}`,
      'תוספת טרייה לבחירה (פירות חתוכים, ירקות פריכים או יוגורט טבעי)',
      'קערית או צלחת הגשה צבעונית',
    ],
    steps: [
      `מכינים מראש את כל המצרכים עבור ${item.nameHe} על השיש.`,
      prepHint
        ? prepHint
        : `מסדרים את ${item.nameHe} בצלחת בצורה כיפית ומזמינה.`,
      'בודקים עם ההורים שהכל מוכן, ונהנים מנשנוש בריא וטעים!',
    ],
  };
}

export const RecipeScreen: React.FC<RecipeScreenProps> = ({
  suggestion,
  childRequest,
  isApproved,
  onToggleApproval,
  onBackToSuggestions,
  onGoHome,
}) => {
  const item = suggestion.foodItem;
  const recipe = buildShortRecipe(item);

  return (
    <div className="space-y-5 text-right animate-in fade-in duration-200" dir="rtl">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToSuggestions}
          className="flex items-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs sm:text-sm font-black border-2 border-indigo-400/40 shadow-sm bubbly-button cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-amber-300" />
          <span>חזרה להצעות</span>
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs sm:text-sm font-black border-2 border-indigo-400/40 shadow-sm bubbly-button cursor-pointer"
        >
          <Home className="w-4 h-4 text-teal-300" />
          <span>דף הבית</span>
        </button>
      </div>

      {/* Main Short Recipe Card */}
      <div className="bg-white rounded-[32px] border-3 border-emerald-400 shadow-2xl overflow-hidden">
        {/* Recipe Hero Banner */}
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 p-5 sm:p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-4xl sm:text-5xl shadow-inner shrink-0">
              {item.emoji}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>מתכון קצר ומהיר • במקום "{childRequest}"</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black leading-tight">
                {item.nameHe}
              </h1>
              <div className="flex items-center gap-3 text-xs font-bold text-emerald-50 pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {recipe.prepTime}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5" />
                  קל להכנה
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Ingredients Box */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2.5">
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-600" />
              <span>מה צריך? (מצרכים)</span>
            </h2>
            <ul className="space-y-1.5 text-xs sm:text-sm font-bold text-slate-800">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Step-by-Step Short Instructions */}
          <div className="space-y-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-teal-600" />
              <span>איך מכינים?</span>
            </h2>
            <ol className="space-y-2.5">
              {recipe.steps.map((step, idx) => (
                <li
                  key={idx}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="animate-stagger-in flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border-2 border-slate-200"
                >
                  <span className="w-7 h-7 rounded-xl bg-teal-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleApproval(suggestion.id)}
              className={`flex-1 py-3.5 px-4 min-h-[54px] rounded-2xl font-black text-sm flex items-center justify-center gap-2 bubbly-button cursor-pointer ${
                isApproved
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-2 border-slate-300'
              }`}
            >
              {isApproved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>אושר ע״י הורה! ✓</span>
                </>
              ) : (
                <>
                  <ThumbsUp className="w-4 h-4" />
                  <span>אישור הורה למתכון</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="py-3.5 px-5 min-h-[54px] rounded-2xl bg-gradient-to-r from-[#FF6B4A] to-orange-500 hover:from-orange-600 hover:to-[#FF6B4A] text-white font-black text-sm shadow-md shadow-orange-200 flex items-center justify-center gap-2 bubbly-button cursor-pointer"
            >
              <span>סיימתי! חזרה לבית 😋</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};