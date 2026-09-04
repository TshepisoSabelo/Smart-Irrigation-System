@echo off
REM Complete setup for Smart Irrigation System (Backend + Frontend)

cd /d "%~dp0"

echo.
echo Smart Irrigation System - Complete Setup
echo ========================================
echo.

REM ============ BACKEND SETUP ============
echo [1/4] Setting up Python Backend...
echo.

if not exist backend\myVenv\ (
    echo Creating Python virtual environment...
    cd backend
    python -m venv myVenv
    if errorlevel 1 (
        echo Failed to create virtual environment.
        cd ..
        exit /b 1
    )
    cd ..
) else (
    echo Virtual environment already exists.
)

echo [2/4] Installing backend dependencies...
call backend\myVenv\Scripts\activate.bat
if errorlevel 1 (
    echo Failed to activate virtual environment.
    exit /b 1
)

REM Install backend requirements
python -m pip install -r backend\requirements.txt
if errorlevel 1 (
    echo Failed to install backend dependencies.
    exit /b 1
)

REM Install root requirements
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo Failed to install root dependencies.
    exit /b 1
)

echo Backend setup complete!
echo.

REM ============ FRONTEND SETUP ============
echo [3/4] Setting up Frontend...

if not exist "C:\Program Files\nodejs\node.exe" if not exist "C:\Program Files (x86)\nodejs\node.exe" (
    echo Warning: Node.js not found. Please install Node.js from https://nodejs.org/
    echo Skipping frontend setup.
echo.
    goto :end
)

echo [4/4] Installing frontend dependencies...
cd frontend\frontend
call npm install
if errorlevel 1 (
    echo Warning: Failed to install frontend dependencies.
    echo Make sure Node.js and npm are installed.
echo.
)

cd ..\.\..

echo.
echo Setup Complete!
echo ========================================
echo.
echo Backend:
echo   - Virtual environment: backend\myVenv
echo   - Activate: backend\myVenv\Scripts\activate.bat
echo.
echo Frontend:
echo   - Location: frontend\frontend
echo   - Dependencies installed via npm
echo.

:end
pause
