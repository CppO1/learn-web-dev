@echo off
chcp 65001 >nul
title Запуск OfficeLibrary (folio.)

echo [1/3] Инициализация базы данных...
cd Backend
call .venv\Scripts\activate.bat
python seed.py
cd ..

echo [2/3] Запуск Backend (FastAPI) на порту 8000...
start "OfficeLibrary Backend" cmd /k "chcp 65001 >nul && cd Backend && call .venv\Scripts\activate.bat && python -m uvicorn main:app --reload --port 8000"

echo [3/3] Запуск Frontend (React Vite) на порту 5173...
start "OfficeLibrary Frontend" cmd /k "chcp 65001 >nul && cd folio && npm run dev"

timeout /t 3 /nobreak >nul
start http://localhost:5173
