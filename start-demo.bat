@echo off
cd /d "%~dp0"
echo Starting WomenSafe (Calculator) demo server on http://127.0.0.1:3000 ...
echo Keep this window open while using the app. Press Ctrl+C to stop.
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://127.0.0.1:3000"
call "%~dp0node_modules\.bin\next.cmd" start -H 127.0.0.1 -p 3000
pause
