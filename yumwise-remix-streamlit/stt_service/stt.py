import io
import os
import threading

import av
import numpy as np
import torch
from transformers import pipeline


MODEL_ID = "ivrit-ai/whisper-large-v3"
SAMPLE_RATE = 16000

ALLOW_CPU = os.getenv("STT_ALLOW_CPU", "false").lower() == "true"

_model = None
_lock = threading.Lock()


def load_model():
    global _model

    if _model is not None:
        return

    cuda_available = torch.cuda.is_available()

    if not cuda_available and not ALLOW_CPU:
        raise RuntimeError(
            "CUDA is unavailable and CPU transcription is disabled."
        )

    device = 0 if cuda_available else -1
    dtype = torch.float16 if cuda_available else torch.float32

    print(f"Loading STT model: {MODEL_ID}")
    print(f"Device: {'CUDA' if cuda_available else 'CPU'}")

    _model = pipeline(
        "automatic-speech-recognition",
        model=MODEL_ID,
        dtype=dtype,
        device=device,
        chunk_length_s=30,
        batch_size=1,
    )

    print("STT model loaded successfully.")


def is_ready():
    return _model is not None


def decode_audio(audio_bytes: bytes) -> np.ndarray:
    chunks = []

    with av.open(io.BytesIO(audio_bytes)) as container:
        resampler = av.AudioResampler(
            format="flt",
            layout="mono",
            rate=SAMPLE_RATE,
        )

        for frame in container.decode(audio=0):
            for resampled_frame in resampler.resample(frame):
                chunks.append(
                    resampled_frame.to_ndarray().flatten()
                )

        for resampled_frame in resampler.resample(None):
            chunks.append(
                resampled_frame.to_ndarray().flatten()
            )

    if not chunks:
        raise ValueError("No audio samples found.")

    audio = np.concatenate(chunks).astype(np.float32)

    if not np.all(np.isfinite(audio)):
        raise ValueError("Invalid audio samples.")

    if np.max(np.abs(audio)) < 0.001:
        raise ValueError("No audible speech detected.")

    return audio


def transcribe(audio_bytes: bytes) -> str:
    if not is_ready():
        raise RuntimeError("STT model is unavailable.")

    audio = decode_audio(audio_bytes)

    with _lock:
        result = _model(
            {
                "raw": audio,
                "sampling_rate": SAMPLE_RATE,
            },
            generate_kwargs={
                "language": "hebrew",
                "task": "transcribe",
            },
        )

    return result["text"].strip()
