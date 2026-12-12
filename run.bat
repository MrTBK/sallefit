@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found in PATH. Install Node.js LTS from https://nodejs.org/ and reopen this terminal.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

echo Building SalleFit...
call npm run build
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)

if "%PORT%"=="" set "PORT=4173"
echo Starting SalleFit at http://localhost:%PORT%
echo Press Ctrl+C to stop the server.
call npx vite preview --host localhost --port %PORT% --strictPort
