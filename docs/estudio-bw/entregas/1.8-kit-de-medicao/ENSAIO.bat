@echo off
title BW - ensaio da medicao
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rodar.ps1" -Modo ensaio
echo.
pause
