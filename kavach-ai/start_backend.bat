@echo off
title KavachAI Backend FastAPI Server
echo Starting KavachAI Backend API Server...
cd %~dp0\backend
.venv\Scripts\python -m app.main
pause
