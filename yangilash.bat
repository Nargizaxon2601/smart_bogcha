@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Smart Bogcha - yangilash
echo.
echo   Yangi kod GitHub'dan olinmoqda...
git pull
echo.
echo   Kutubxonalar tekshirilmoqda...
call npm install
echo.
echo   Tayyor. Endi "ishga-tushirish.bat" faylini oching.
echo   (Agar ma'lumotlar bazasi o'zgargan bo'lsa, sizga alohida aytiladi.)
pause
