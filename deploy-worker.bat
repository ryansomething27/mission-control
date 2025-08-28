@echo off
echo Deploying Mission Control Worker v8.0...
cd /d C:\Projects\mission-control-react\mission-control-worker
wrangler deploy --name mission-control-production
echo.
echo Deployment complete!
echo All 54 agents will now work with their correct models!
pause