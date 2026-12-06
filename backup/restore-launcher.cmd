@echo off
rem ============================================================
rem  English Master - restore the launcher
rem  Use this if Windows Defender deleted "English Master.vbs"
rem  and the app stopped opening (blank page / nothing happens).
rem  Just double-click this file. The app starts by itself.
rem ============================================================
copy /y "%~dp0launcher.txt" "%~dp0..\English Master.vbs" >nul
if errorlevel 1 goto failed
if not exist "%~dp0..\English Master.vbs" goto failed
start "" "%SystemRoot%\System32\wscript.exe" "%~dp0..\English Master.vbs"
exit /b 0

:failed
echo.
echo  Could not restore the launcher.
echo  The backup copy is missing too:
echo  %~dp0launcher.txt
echo.
pause
exit /b 1
