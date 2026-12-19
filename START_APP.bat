@echo off
title Job Finder - Development Server
echo ====================================================
echo Starting Job Finder Development Server...
echo ====================================================
echo.
echo Opening Chrome Browser at http://localhost:5173 ...
start "" "http://localhost:5173"
echo.
echo Starting Vite Frontend Server...
cd /d "%~dp0client"
npm run dev
pause
