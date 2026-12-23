import os
import base64
import binascii

import httpx


STT_URL = os.getenv(
    "STT_SERVICE_URL",
    "http://127.0.0.1:8001"
).rstrip("/")

MAX_AUDIO_SIZE = 10 * 1024 * 1024


def is_stt_available() -> bool:
    try:
        response = httpx.get(
            f"{STT_URL}/health",
            timeout=1.0,
        )
        response.raise_for_status()

        return response.json().get("status") == "ready"

    except (httpx.HTTPError, ValueError):
        return False


def transcribe_audio(audio_base64: str) -> str:
    if len(audio_base64) > 4 * ((MAX_AUDIO_SIZE + 2) // 3):
        raise ValueError("Audio file is too large.")

    try:
        audio_bytes = base64.b64decode(
            audio_base64,
            validate=True,
        )
    except (ValueError, binascii.Error) as exc:
        raise ValueError("Invalid audio data.") from exc

    if not audio_bytes:
        raise ValueError("Empty audio recording.")

    if len(audio_bytes) > MAX_AUDIO_SIZE:
        raise ValueError("Audio file is too large.")

    try:
        response = httpx.post(
            f"{STT_URL}/transcribe",
            files={
                "file": (
                    "recording",
                    audio_bytes,
                    "application/octet-stream",
                )
            },
            timeout=httpx.Timeout(120.0, connect=2.0),
        )

        response.raise_for_status()

        text = response.json().get("text")

        if not isinstance(text, str) or not text.strip():
            raise ValueError("No transcription was returned.")

        return text.strip()

    except httpx.TimeoutException as exc:
        raise RuntimeError(
            "STT service timed out."
        ) from exc

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            "Audio transcription failed."
        ) from exc

    except httpx.RequestError as exc:
        raise RuntimeError(
            "STT service is unavailable."
        ) from exc
