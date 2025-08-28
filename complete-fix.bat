@echo off
echo Checking git status and fixing...
echo.

cd C:\Projects\mission-control-react

echo Current status:
git status

echo.
echo Checking for existing commits:
git log --oneline -1

echo.
echo If no commits shown above, creating initial commit:
git add .
git commit -m "Mission Control v1.0 - 54 agents, Review column working, approval workflow ready"

echo.
echo Setting branch to main:
git branch -M main

echo.
echo Pushing to GitHub:
git push -u origin main

echo.
echo ========================================
echo Done!
echo ========================================
pause
