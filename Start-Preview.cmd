@echo off
setlocal
cd /d "%~dp0"
set "CAMPO_NODE=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1118-904-0_26.1118.904.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if exist "C:\Program Files\nodejs\node.exe" set "CAMPO_NODE=C:\Program Files\nodejs\node.exe"
if not exist "%CAMPO_NODE%" (
  echo The bundled Node runtime was not found. Install Node.js 22 or newer, then run npm run dev in this folder.
  pause
  exit /b 1
)
if not exist ".local" mkdir ".local"
echo Checking Node runtime...
"%CAMPO_NODE%" --version
if errorlevel 1 (
  echo Node could not run. Copy the error above and share it with ChatGPT.
  pause
  exit /b 1
)
echo Starting Campo MMA preview. Keep this window open.
echo Open http://127.0.0.1:3000/member after the Ready message.
"%CAMPO_NODE%" "%~dp0node_modules\next\dist\bin\next" dev --hostname 127.0.0.1 --port 3000 2>".local\preview-launch-error.log"
if errorlevel 1 (
  echo Preview stopped with an error:
  type ".local\preview-launch-error.log"
  echo Share this message with ChatGPT.
)
pause
endlocal
