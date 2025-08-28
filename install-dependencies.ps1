# PowerShell script to install Phase 2 dependencies
Write-Host "Installing Mission Control Phase 2 Dependencies..." -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

Set-Location -Path "C:\Projects\mission-control-react"

Write-Host "`nInstalling Monaco Editor..." -ForegroundColor Yellow
npm install @monaco-editor/react@^4.6.0

Write-Host "`nInstalling React Beautiful DnD..." -ForegroundColor Yellow
npm install react-beautiful-dnd@^13.1.1

Write-Host "`nInstalling TypeScript definitions..." -ForegroundColor Yellow
npm install --save-dev @types/react-beautiful-dnd@^13.1.4

Write-Host "`n✅ All dependencies installed!" -ForegroundColor Green
Write-Host "`nStarting development server..." -ForegroundColor Cyan
npm run dev
