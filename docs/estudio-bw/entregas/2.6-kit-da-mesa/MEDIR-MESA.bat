@echo off
title BW - medicao da mesa (55 min) - NAO MEXA NO MOUSE
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0medir-mesa.ps1"
echo.
echo Terminou. Pode fechar esta janela.
pause
