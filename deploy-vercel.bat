@echo off
cd /d "%~dp0"
title Deploy Concert Cost Tracker to Vercel

set "NODE_DIR=%~dp0.tools\node"
set "PATH=%NODE_DIR%;%PATH%"

if not exist "%NODE_DIR%\node.exe" (
  echo Node.js not found in .tools\node
  echo Install Node or run setup-node.ps1 first.
  pause
  exit /b 1
)

if not exist .env.local (
  echo.
  echo  Missing .env.local — create it from .env.local.example first.
  echo  You will also add the same values in the Vercel dashboard.
  echo.
  pause
  exit /b 1
)

echo.
echo  ============================================
echo   Deploy to Vercel
echo  ============================================
echo.
echo  First time: browser opens to log in to Vercel.
echo  When asked for env vars, add:
echo    NEXT_PUBLIC_SUPABASE_URL
echo    NEXT_PUBLIC_SUPABASE_ANON_KEY
echo  (same values as in your .env.local)
echo.
echo  After deploy, update Supabase Auth URLs — see README.
echo.

call "%NODE_DIR%\npx.cmd" vercel --prod

pause
