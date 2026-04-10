# Medicare - Script para iniciar todos los sistemas en local
param(
    [switch]$SkipBackend,
    [switch]$SkipWebAdmin,
    [switch]$SkipAppPaciente,
    [switch]$SkipAppDoctor
)

$ports = @{ Backend = 3001; WebAdmin = 3000; AppPaciente = 3002; AppDoctor = 3003 }

function Wait-ForPort($Port, $ServiceName, $Timeout = 60) {
    Write-Host "Esperando a $ServiceName en puerto $Port..." -ForegroundColor Yellow
    for ($i = 0; $i -lt $Timeout; $i++) {
        try {
            $client = New-Object System.Net.Sockets.TcpClient
            $client.Connect("localhost", $Port)
            $client.Close()
            Write-Host "$ServiceName listo en http://localhost:$Port" -ForegroundColor Green
            return $true
        } catch {
            Start-Sleep -Seconds 1
        }
    }
    Write-Host "Timeout esperando a $ServiceName" -ForegroundColor Red
    return $false
}

$jobs = @()

# 1. Backend
if (-not $SkipBackend) {
    Write-Host "`n🚀 Iniciando BACKEND (puerto 3001)..." -ForegroundColor Cyan
    $backendJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        pnpm --filter backend dev
    }
    $jobs += $backendJob
    Wait-ForPort $ports.Backend "Backend" | Out-Null
}

# 2. Web Admin
if (-not $SkipWebAdmin) {
    Write-Host "`n🚀 Iniciando WEB ADMIN (puerto 3000)..." -ForegroundColor Blue
    $webJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        pnpm --filter web-admin dev
    }
    $jobs += $webJob
    Wait-ForPort $ports.WebAdmin "Web Admin" | Out-Null
}

# 3. App Paciente
if (-not $SkipAppPaciente) {
    Write-Host "`n🚀 Iniciando APP PACIENTE (puerto 3002)..." -ForegroundColor Magenta
    $patientJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        pnpm --filter app-paciente dev
    }
    $jobs += $patientJob
    Wait-ForPort $ports.AppPaciente "App Paciente" | Out-Null
}

# 4. App Doctor
if (-not $SkipAppDoctor) {
    Write-Host "`n🚀 Iniciando APP DOCTOR (puerto 3003)..." -ForegroundColor Green
    $doctorJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD
        pnpm --filter app-doctor dev
    }
    $jobs += $doctorJob
    Wait-ForPort $ports.AppDoctor "App Doctor" | Out-Null
}

Write-Host "`n✅ Todos los servicios iniciados!" -ForegroundColor Green
Write-Host "`n📋 URLs disponibles:" -ForegroundColor White
Write-Host "   Backend:      http://localhost:3001" -ForegroundColor Cyan
Write-Host "   Web Admin:    http://localhost:3000" -ForegroundColor Blue
Write-Host "   App Paciente: http://localhost:3002" -ForegroundColor Magenta
Write-Host "   App Doctor:   http://localhost:3003" -ForegroundColor Green

Write-Host "`n⚠️  Presiona Ctrl+C para detener todos los servicios" -ForegroundColor Yellow

# Mantener vivo y mostrar logs
try {
    while ($true) {
        foreach ($job in $jobs) {
            $output = Receive-Job -Job $job -ErrorAction SilentlyContinue
            if ($output) { Write-Host $output }
        }
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host "`n🛑 Deteniendo servicios..." -ForegroundColor Red
    $jobs | Stop-Job -ErrorAction SilentlyContinue
    $jobs | Remove-Job -ErrorAction SilentlyContinue
}
