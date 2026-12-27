@echo off
title YumWise - STT Server
cd /d "%~dp0stt_service"

echo Starting YumWise STT server...
".venv\Scripts\python.exe" -m uvicorn server:app --host 127.0.0.1 --port 8001

pause