@echo off
title VOLUNTRA - Local Server
cd /d "%~dp0"
echo Starting VOLUNTRA and opening your browser...
"C:\Program Files\nodejs\node.exe" node_modules\vite\bin\vite.js --open
pause
