@echo off
echo Copying video portraits to React public folder...
echo.

xcopy "C:\Projects\MissionControl-v2\portraits\*.mp4" "C:\Projects\mission-control-react\public\portraits\" /Y

echo.
echo Done! Video portraits copied.
echo.
echo You can now restart the dev server if needed.
pause
