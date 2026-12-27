@echo off
title YumWise - Streamlit
cd /d "%~dp0"

echo Starting YumWise...
".venv\Scripts\python.exe" -m streamlit run app.py

pause