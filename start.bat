@echo off
title Deep World - keep this window open
cd /d "%~dp0"
start "" /b cmd /c "timeout /t 6 /nobreak >nul && start http://localhost:5173/ar/projects"
call npm run dev -- --port 5173 --strictPort
pause
