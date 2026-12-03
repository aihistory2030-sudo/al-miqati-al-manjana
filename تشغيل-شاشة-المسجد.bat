@echo off
chcp 65001 >nul
title الميقاتي · المنجانة — تشغيل شاشة المسجد
cd /d "%~dp0"

echo ============================================================
echo   المِيقَاتي · المَنجَانة — شاشة مواقيت الصلاة للمساجد الجزائرية
echo ============================================================
echo.
echo [1/2] جاري تشغيل الخادم المحلي وريموت الإمام عبر Wi-Fi...
start /min "" python "%~dp0server.py"
timeout /t 2 /nobreak >nul

echo [2/2] جاري فتح شاشة التلفاز بوضع ملء الشاشة الكامل (Kiosk)...
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --kiosk "http://localhost:8765/" --edge-kiosk-type=fullscreen
) else if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --kiosk "http://localhost:8765/"
) else (
    start "" "http://localhost:8765/"
)

echo.
echo تم التشغيل بنجاح! اضغط Alt+F4 لإغلاق شاشة التلفاز عند الحاجة.
