@echo off
title Smart Hospital System Launcher
cls
echo =====================================================================
echo 🏥 SMART HOSPITAL APPOINTMENT & QUEUE MANAGEMENT SYSTEM
echo =====================================================================
echo [1/2] Starting Backend API Server (Port 5000)...
start "Smart Hospital Backend API" cmd /k "cd /d %~dp0server && npm run dev"

echo [2/2] Starting Frontend Client (Port 5173)...
start "Smart Hospital Frontend Client" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo =====================================================================
echo 🚀 Both services are launching:
echo    • Backend API:      http://localhost:5000
echo    • Health Status:    http://localhost:5000/api/health
echo    • Frontend Client:  http://localhost:5173
echo =====================================================================
echo Keep this window open or close it when done.
pause
