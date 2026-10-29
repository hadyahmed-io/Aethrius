@echo off
title Aetherius Launcher
cd /d "%~dp0"

echo ========================================================
echo        AETHERIUS - THE INFINITE LIVING ARCHIVE
echo ========================================================
echo [1/3] Checking Backend status on port 4002...
netstat -ano | findstr /C:":4002 " | findstr /I "LISTENING" >nul
if errorlevel 1 (
    echo Starting Backend Server on port 4002...
    start "Aetherius Backend (Port 4002)" /min cmd.exe /k "call "%~dp0scripts\start-backend.bat""
) else (
    echo Backend Server is already running on port 4002.
)

echo [2/3] Checking Frontend status on port 3002...
netstat -ano | findstr /C:":3002 " | findstr /I "LISTENING" >nul
if errorlevel 1 (
    echo Starting Frontend Server on port 3002...
    start "Aetherius Frontend (Port 3002)" /min cmd.exe /k "call "%~dp0scripts\start-frontend.bat""
) else (
    echo Frontend Server is already running on port 3002.
)

echo [3/3] Waiting for Aetherius to initialize...
:wait_ready
netstat -ano | findstr /C:":3002 " | findstr /I "LISTENING" >nul
if errorlevel 1 (
    ping 127.0.0.1 -n 2 >nul
    goto wait_ready
)

echo Opening Aetherius at http://localhost:3002 ...
start http://localhost:3002

ping 127.0.0.1 -n 2 >nul
exit
