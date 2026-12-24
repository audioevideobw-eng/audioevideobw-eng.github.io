@echo off
title BW - teste do relatorio
set "PATH=%~dp0..\ffmpeg\ffmpeg-master-latest-win64-gpl\bin;%PATH%"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp03-relatorio.ps1" -Pasta "%~dp0..\resultados" -Quadros 30 > "%~dp0..\resultados\teste-relatorio.txt" 2>&1
echo fim >> "%~dp0..\resultados\teste-relatorio.txt"
