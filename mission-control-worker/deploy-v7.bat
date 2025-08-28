@echo off
echo ========================================
echo Mission Control Worker Deployment
echo Version 7.0 - Model Mappings Fixed
echo ========================================
echo.
echo Deploying worker with corrected OpenRouter models...
echo.

cd /d C:\Projects\mission-control-react\mission-control-worker

echo Deploying to Cloudflare...
wrangler deploy

echo.
echo ========================================
echo Deployment Complete!
echo ========================================
echo.
echo Changes in v7.0:
echo - Fixed model mappings for all agents
echo - Added proper OpenRouter model IDs
echo - Synced with agents.ts configuration
echo - Added /agents endpoint to list all agents
echo - Better error messages with model info
echo.
echo Test endpoints:
echo - https://mission-control-worker.ryan-glomboske.workers.dev/health
echo - https://mission-control-worker.ryan-glomboske.workers.dev/agents
echo.
pause
