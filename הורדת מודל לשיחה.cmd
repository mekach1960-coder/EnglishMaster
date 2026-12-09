@echo off
rem  NY English Master - downloads the AI model for the voice conversation (one time, about 2.5GB).
rem  Needs Ollama installed first: https://ollama.com/download
chcp 65001 >nul
where ollama >nul 2>nul
if errorlevel 1 if not exist "%LOCALAPPDATA%\Programs\Ollama\ollama.exe" (
  echo.
  echo  Ollama is not installed.
  echo  Install it from https://ollama.com/download and run this file again.
  echo.
  start "" "https://ollama.com/download"
  pause
  exit /b 1
)
set "OLLAMA=ollama"
where ollama >nul 2>nul || set "OLLAMA=%LOCALAPPDATA%\Programs\Ollama\ollama.exe"
echo.
echo  Downloading the conversation model (qwen3:4b-instruct). This can take a while...
echo.
"%OLLAMA%" pull qwen3:4b-instruct
if errorlevel 1 (
  echo.
  echo  The download failed. Check the internet connection and try again.
  pause
  exit /b 1
)
echo.
echo  Done. Open NY English Master and go to the conversation tab.
pause
