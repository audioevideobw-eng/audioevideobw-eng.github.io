@echo off
title BW - conferindo sincronia (pode usar o PC)
start "" /b /belownormal /wait powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp04-sincronia.ps1"
