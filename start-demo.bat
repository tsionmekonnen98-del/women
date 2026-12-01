@echo off
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo Starting WomenSafe (Calculator) demo server on http://127.0.0.1:3000 ...
echo Keep this console window open while using the app.
start "" /b node "%~dp0scripts\wait-and-open.mjs"
call "%~dp0node_modules\.bin\next.cmd" start -H 127.0.0.1 -p 3000
echo.
echo Server stopped or failed to start. See any error above.
pause
