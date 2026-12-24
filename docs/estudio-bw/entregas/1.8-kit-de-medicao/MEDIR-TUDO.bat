@echo off
title BW - medicao completa (3h30) - NAO FECHE
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rodar.ps1" -Modo completo
echo.
pause
