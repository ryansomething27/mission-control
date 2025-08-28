@echo off
echo =====================================
echo Mission Control Worker v10.0 Deployment
echo Role-Based Governance with Testing Phase
echo =====================================
echo.

cd /d C:\Projects\mission-control-react\mission-control-worker

echo Deploying Worker v10.0 with role-based system and testing phase...
wrangler deploy worker-v10.js --name mission-control-production --compatibility-date 2024-01-01

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ SUCCESS: Worker v10.0 deployed!
    echo.
    echo New Features:
    echo - Role-based assignments (not person-specific)
    echo - Testing phase after manager approval
    echo - 3-rejection auto-fix requirement
    echo - 3-test-failure escalation to department head
    echo - Complete audit trails with roles
    echo.
    echo Test Endpoints:
    echo - POST /tasks/{taskId}/submit
    echo - POST /tasks/{taskId}/approve
    echo - POST /tasks/{taskId}/reject
    echo - POST /tasks/{taskId}/test
    echo - GET /tasks/my-reviews?reviewer={agentId}
    echo.
    echo Ready for testing!
    echo.
) else (
    echo.
    echo ❌ ERROR: Deployment failed!
    echo Please check the error message above.
)

pause