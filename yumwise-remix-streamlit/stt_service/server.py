import logging
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, File, UploadFile, HTTPException
from starlette.concurrency import run_in_threadpool

from stt import load_model, is_ready, transcribe


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MAX_AUDIO_SIZE = 10 * 1024 * 1024


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await run_in_threadpool(load_model)
    except Exception:
        logger.exception("STT model initialization failed.")

    yield


app = FastAPI(
    title="YumWise STT Service",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/health")
def health():
    return {
        "status": "ready" if is_ready() else "unavailable",
        "model_loaded": is_ready(),
        "cuda_available": torch.cuda.is_available(),
    }


@app.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    if not is_ready():
        raise HTTPException(
            status_code=503,
            detail="STT service is unavailable.",
        )

    try:
        audio_bytes = await file.read(MAX_AUDIO_SIZE + 1)

        if not audio_bytes:
            raise HTTPException(
                status_code=400,
                detail="Empty audio file.",
            )

        if len(audio_bytes) > MAX_AUDIO_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Audio file is too large.",
            )

        text = await run_in_threadpool(
            transcribe,
            audio_bytes,
        )

        return {"text": text}

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        logger.exception("Transcription failed.")

        raise HTTPException(
            status_code=500,
            detail="Audio transcription failed.",
        ) from exc

    finally:
        await file.close()
