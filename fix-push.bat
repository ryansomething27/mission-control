@echo off
echo Fixing git branch and pushing...
echo.

cd C:\Projects\mission-control-react

echo Checking current branch...
git branch

echo.
echo Creating and switching to main branch...
git checkout -b main

echo.
echo Pushing to GitHub...
git push -u origin main

echo.
echo ========================================
echo Push complete!
echo ========================================
pause
