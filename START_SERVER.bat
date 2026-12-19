@echo off
title Job Finder - Backend API Server
echo ====================================================
echo Starting Job Finder Backend API Server on Port 5000...
echo ====================================================
cd /d "%~dp0server"
node server.js
pause
