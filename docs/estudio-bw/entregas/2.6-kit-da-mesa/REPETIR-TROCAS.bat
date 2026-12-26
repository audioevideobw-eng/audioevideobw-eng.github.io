@echo off
title BW - repetir as trocas de formato (16 min) - NAO MEXA NO MOUSE
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0medir-mesa.ps1" -Rodadas T1,T2
echo.
echo Terminou. Pode fechar esta janela.
pause
