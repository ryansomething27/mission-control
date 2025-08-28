@echo off
echo Mission Control React - Phase 2 Sprint 1 Installation
echo =====================================================
echo.

echo Installing new dependencies...
cd /d C:\Projects\mission-control-react
call npm install @monaco-editor/react@^4.6.0 react-beautiful-dnd@^13.1.1 @types/react-beautiful-dnd@^13.1.4

echo.
echo Starting development server...
npm run dev

pause
