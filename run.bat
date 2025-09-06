@echo off
echo 🏥 Healthcare Management System - Windows Launcher
echo ================================================

echo.
echo Starting Django Backend...
start "Django Backend" cmd /k "venv\Scripts\activate && python manage.py runserver"

timeout /t 3 /nobreak >nul

echo.
echo Starting Node.js Frontend...
start "Node.js Frontend" cmd /k "cd frontend && npm start"

echo.
echo ✅ Both services are starting...
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:8000
echo.
echo Press any key to exit...
pause >nul
