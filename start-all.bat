@echo off
chcp 65001 >nul
echo ==========================================
echo   🏥 MEDICARE - Iniciar Sistemas Locales
echo ==========================================
echo.

echo ⚠️  Este script inicia todas las aplicaciones en ventanas separadas
echo.
echo Presiona cualquier tecla para continuar...
pause >nul

:: Backend (Puerto 3001)
echo 🚀 Iniciando BACKEND en http://localhost:3001
start "Backend - Medicare API" cmd /c "cd /d %~dp0 && pnpm --filter backend dev"
timeout /t 5 /nobreak >nul

:: Web Admin (Puerto 3000)
echo 🚀 Iniciando WEB ADMIN en http://localhost:3000
start "Web Admin - SASSC" cmd /c "cd /d %~dp0 && pnpm --filter web-admin dev"
timeout /t 3 /nobreak >nul

:: App Paciente (Puerto 3002)
echo 🚀 Iniciando APP PACIENTE en http://localhost:3002
start "App Paciente" cmd /c "cd /d %~dp0 && pnpm --filter app-paciente dev"
timeout /t 3 /nobreak >nul

:: App Doctor (Puerto 3003)
echo 🚀 Iniciando APP DOCTOR en http://localhost:3003
start "App Doctor" cmd /c "cd /d %~dp0 && pnpm --filter app-doctor dev"

echo.
echo ==========================================
echo ✅ Todos los servicios iniciados!
echo.
echo 📋 URLs:
echo    Backend:      http://localhost:3001
echo    Web Admin:    http://localhost:3000
echo    App Paciente: http://localhost:3002
echo    App Doctor:   http://localhost:3003
echo.
echo ⚠️  Cierra cada ventana para detener el servicio
echo ==========================================
pause
