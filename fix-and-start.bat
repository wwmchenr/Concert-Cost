@echo off
cd /d "%~dp0"
title Concert Cost Tracker - Fresh Start

set "NODE_DIR=%~dp0.tools\node"
set "PATH=%NODE_DIR%;%PATH%"

if not exist "%NODE_DIR%\node.exe" (
  echo Node not found in .tools\node. Run setup-node.ps1 first.
  pause
  exit /b 1
)

echo Stopping old servers and clearing broken cache...
if exist .next rmdir /s /q .next

echo.
echo Starting fresh at http://127.0.0.1:3000
echo Keep this window open!
echo.

start "" "http://127.0.0.1:3000"
call "%NODE_DIR%\npm.cmd" run dev
pause
