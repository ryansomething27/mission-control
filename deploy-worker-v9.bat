@echo off
echo =====================================
echo Mission Control Worker v9.0 Deployment
echo Approval Workflow System
echo =====================================
echo.

cd /d C:\Projects\mission-control-react\mission-control-worker

echo Deploying worker v9.0 with approval workflow...
wrangler deploy worker-v9.js --name mission-control-production --compatibility-date 2024-01-01

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ SUCCESS: Worker v9.0 deployed with approval workflow!
    echo.
    echo New Endpoints Available:
    echo - POST /tasks/{taskId}/submit   - Submit task for review
    echo - POST /tasks/{taskId}/approve  - Approve or escalate task
    echo - POST /tasks/{taskId}/reject   - Request changes
    echo - GET /tasks/my-reviews         - Get review queue
    echo.
    echo The approval hierarchy is configured and ready to use.
    echo.
) else (
    echo.
    echo ❌ ERROR: Deployment failed!
    echo Please check the error message above.
)

pause