@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Smart Bogcha
echo.
echo   Smart Bogcha ishga tushirilmoqda...
echo   Ikki oyna ochiladi: SERVER va SAYT. Ishlab turganda ularni yopmang.
echo   To'xtatish uchun ikkala oynani yoping.
echo.
start "Smart Bogcha - SERVER (yopmang)" cmd /k "npm run dev:api"
start "Smart Bogcha - SAYT (yopmang)" cmd /k "npm run dev"
echo   Sayt tayyorlanmoqda, 15 soniya kuting...
timeout /t 15 /nobreak >nul
start "" http://localhost:3000
exit
