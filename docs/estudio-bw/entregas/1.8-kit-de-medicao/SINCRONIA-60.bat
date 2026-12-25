@echo off
title BW - conferindo sincronia 60 quadros (pode usar o PC)
start "" /b /belownormal /wait powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp04-sincronia.ps1" -Pasta resultados-60
