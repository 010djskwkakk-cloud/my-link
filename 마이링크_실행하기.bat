@echo off
cd /d "%~dp0mylink"
echo Starting MyLink Dev Server...
start http://localhost:3000
npm run dev
pause
