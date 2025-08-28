@echo off
echo ========================================
echo Starting Mission Control Dev Server
echo ========================================
echo.

cd /d C:\Projects\mission-control-react

echo Installing dependencies (just in case)...
call npm install

echo.
echo Starting development server...
call npm run dev

pause
