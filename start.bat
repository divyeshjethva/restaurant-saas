@echo off
title OrderQR SaaS - Starting Backend & Frontend
echo ========================================================
echo   Starting OrderQR Multi-Tenant Restaurant SaaS Platform
echo ========================================================
echo.
echo 1. Starting Backend API on http://localhost:5000 ...
start "OrderQR Backend API (:5000)" cmd /k "cd backend && npm run dev"

echo 2. Starting Frontend Web App on http://localhost:3000 ...
start "OrderQR Frontend App (:3000)" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   Servers launched successfully!
echo   - Frontend: http://localhost:3000
echo   - Backend:  http://localhost:5000
echo ========================================================
pause