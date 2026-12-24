@echo off
title BW - medicao em 60 quadros (3h30) - NAO FECHE
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rodar.ps1" -Modo ensaio -Quadros 60
if not exist "%~dp0..\resultados-60\FIM-ensaio.txt" goto fim
findstr /c:"ENSAIO OK" "%~dp0..\resultados-60\andamento-ensaio.txt" >nul || goto fim
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0rodar.ps1" -Modo completo -Quadros 60
:fim
echo.
pause
