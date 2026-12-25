@echo off
title BW - prova das rotas de som
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rotas.ps1"
echo.
echo Terminou. Pode fechar esta janela.
pause
