@echo off
echo Pushing Mission Control to GitHub...
echo.

cd C:\Projects\mission-control-react

echo Initializing git repository...
git init

echo.
echo Adding all files...
git add .

echo.
echo Creating commit...
git commit -m "Mission Control v1.0 - 54 agents, Review column working, approval workflow ready for interaction layer"

echo.
echo Adding remote origin...
git remote add origin https://github.com/ryang14/mission-control.git

echo.
echo Pushing to main branch...
git push -u origin main

echo.
echo ========================================
echo Push complete! Mission Control is now on GitHub.
echo ========================================
pause
