@echo off
cd /d "%~dp0"
title Concert Cost Tracker - Dev Server

set "NODE_DIR=%~dp0.tools\node"
set "PATH=%NODE_DIR%;%PATH%"

if not exist "%NODE_DIR%\node.exe" (
  echo.
  echo  Node.js was not found in .tools\node
  echo  Run: powershell -ExecutionPolicy Bypass -File setup-node.ps1
  echo  Or install Node.js from https://nodejs.org
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing packages...
  call "%NODE_DIR%\npm.cmd" install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

if not exist .env.local (
  echo.
  echo  Missing .env.local - copy .env.local.example and add your Supabase keys.
  echo.
  pause
  exit /b 1
)

echo Stopping any broken server on port 3000 or 3001...
powershell -NoProfile -Command "3000,3001 | ForEach-Object { Get-NetTCPConnection -LocalPort $_ -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }"

echo Clearing build cache (fixes missing module errors)...
if exist .next rmdir /s /q .next
if exist node_modules\.cache rmdir /s /q node_modules\.cache

echo.
echo  ============================================
echo   Concert Cost Tracker is starting...
echo   When you see READY, open:
echo   http://127.0.0.1:3000
echo  ============================================
echo.
echo  KEEP THIS WINDOW OPEN while you use the app.
echo  Press Ctrl+C to stop.
echo.
echo  IMPORTANT: After you see READY, wait 1-2 minutes before
echo  opening the browser the first time (the app is still compiling).
echo  Then go to: http://127.0.0.1:3000
echo.

call "%NODE_DIR%\npm.cmd" run dev

pause
