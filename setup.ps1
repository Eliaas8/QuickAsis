$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "        CONFIGURADOR QUICKASIS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js no esta instalado o no esta en PATH." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "npm no esta instalado o no esta en PATH." -ForegroundColor Red
    exit 1
}

$dbPasswordSecure = Read-Host "Escribe la clave del usuario root de MySQL" -AsSecureString
$dbPassword = [System.Net.NetworkCredential]::new("", $dbPasswordSecure).Password

$jwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_})

@"
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=$dbPassword
DB_NAME=quickasis
JWT_SECRET=$jwtSecret
QR_MINUTES=10
"@ | Set-Content -Path ".env" -Encoding UTF8

Write-Host "`nInstalando dependencias..." -ForegroundColor Yellow
npm install

Write-Host "`nCreando base de datos y datos de prueba..." -ForegroundColor Yellow
npm run setup-db

Write-Host "`nConfiguracion completada." -ForegroundColor Green
Write-Host "Ejecuta: npm run dev" -ForegroundColor Green
Write-Host "Luego abre: http://localhost:3000" -ForegroundColor Green
