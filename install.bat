@echo off
REM Install/Update dependencies for Smart Irrigation System (Backend + Frontend)

setlocal
cd /d "%~dp0"

echo.
echo Installing/Updating Dependencies...
echo.

REM ============ BACKEND DEPENDENCIES ============
echo [1/2] Updating backend Python dependencies...

if exist backend\myVenv\Scripts\python.exe (
    call backend\myVenv\Scripts\activate.bat
    python -m pip install -r backend\requirements.txt
    python -m pip install -r requirements.txt
    if errorlevel 1 (
        echo Warning: Some backend dependencies may not have installed correctly.
    )
) else (
    echo Error: Backend virtual environment not found at backend\myVenv
    echo Please run setup.bat first to create the virtual environment.
    exit /b 1
)

echo.

REM ============ FRONTEND DEPENDENCIES ============
echo [2/2] Updating frontend dependencies...

if exist frontend\frontend\package.json (
    cd frontend\frontend
    call npm install
    if errorlevel 1 (
        echo Warning: Some frontend dependencies may not have installed correctly.
    )
    cd ..\.\..
) else (
    echo Warning: Frontend package.json not found.
)

echo.
echo Dependency update complete!
pause
