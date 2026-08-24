@echo off
title ah.th — Starting...
color 0D
echo.
echo  ████████╗ █████╗ ███╗   ██╗██╗   ██╗ █████╗
echo     ██╔══╝██╔══██╗████╗  ██║╚██╗ ██╔╝██╔══██╗
echo     ██║   ███████║██╔██╗ ██║ ╚████╔╝ ███████║
echo     ██║   ██╔══██║██║╚██╗██║  ╚██╔╝  ██╔══██║
echo     ██║   ██║  ██║██║ ╚████║   ██║   ██║  ██║
echo     ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝
echo.
echo  ██╗   ██╗██╗  ████████╗██████╗  █████╗
echo  ██║   ██║██║  ╚══██╔══╝██╔══██╗██╔══██╗
echo  ██║   ██║██║     ██║   ██████╔╝███████║
echo  ██║   ██║██║     ██║   ██╔══██╗██╔══██║
echo  ╚██████╔╝███████╗██║   ██║  ██║██║  ██║
echo   ╚═════╝ ╚══════╝╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝
echo.
echo  GPT-4o + DALL-E 3 + Whisper + TTS + Vision + Gemini + Claude
echo  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

cd /d %~dp0backend

echo  [1/3] Checking Node.js...
node --version > nul 2>&1
if errorlevel 1 (
    echo  ERROR: Node.js nahi mila! https://nodejs.org se install karo.
    pause
    exit
)
echo  Node.js OK!

echo.
echo  [2/3] Starting ah.th Backend Server...
echo  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
start /B node server.js

timeout /t 2 /nobreak > nul

echo.
echo  [3/3] Opening ah.th in browser...
echo  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
start "" "http://localhost:3001"

echo.
echo  ╔═══════════════════════════════════════════════╗
echo  ║  ✅  ah.th is running!                  ║
echo  ║                                               ║
echo  ║  🌐  http://localhost:3001                    ║
echo  ║  🔌  WebSocket: ws://localhost:3001           ║
echo  ║                                               ║
echo  ║  API Keys: backend\.env file mein daalo       ║
echo  ║  Ya Settings (⚙️) button se daalo             ║
echo  ║                                               ║
echo  ║  Band karne ke liye: Ctrl+C dabao             ║
echo  ╚═══════════════════════════════════════════════╝
echo.

node server.js
pause
