@echo off
chcp 65001 >nul
echo ==========================================
echo   🏥 MEDICARE - Iniciar 3 Sistemas
echo ==========================================
echo.

echo Iniciando Web Admin, App Paciente y App Doctor...
echo.

:: Web Admin (Puerto 3000)
echo 🚀 Web Admin: http://localhost:3000
start "Web Admin" cmd /c "cd /d %~dp0 && pnpm --filter web-admin dev"
timeout /t 3 /nobreak >nul

:: App Paciente (Puerto 3002)
echo 🚀 App Paciente: http://localhost:3002
start "App Paciente" cmd /c "cd /d %~dp0 && pnpm --filter app-paciente dev"
timeout /t 3 /nobreak >nul

:: App Doctor (Puerto 3003)
echo 🚀 App Doctor: http://localhost:3003
start "App Doctor" cmd /c "cd /d %~dp0 && pnpm --filter app-doctor dev"

echo.
echo ==========================================
echo ✅ Los 3 sistemas iniciados!
echo.
echo 📋 URLs:
echo    Web Admin:    http://localhost:3000
echo    App Paciente: http://localhost:3002
echo    App Doctor:   http://localhost:3003
echo.
echo ⚠️  Cierra cada ventana negra para detener
echo ==========================================
pause
