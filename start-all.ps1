# PowerShell one-click launcher for the entire academic document verification system
Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  Starting Blockchain Academic Document Verification System" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Cyan

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Hardhat Node
Write-Host "`n[1/4] Starting Hardhat Node on port 8545..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\blockchain'; npx hardhat node"

Start-Sleep -Seconds 5

# 2. Deploy Smart Contract
Write-Host "`n[2/4] Deploying CertificateRegistry Smart Contract..." -ForegroundColor Green
Set-Location "$rootDir\blockchain"
npx hardhat run scripts/deploy.js --network localhost

# 3. Seed Demo Data & Start Backend
Write-Host "`n[3/4] Seeding Demo Certificates & Starting Backend on port 5000..." -ForegroundColor Green
Set-Location "$rootDir\backend"
node scripts/seed.js
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\backend'; npm run dev"

Start-Sleep -Seconds 3

# 4. Start Frontend
Write-Host "`n[4/4] Starting Vite React Frontend on port 5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\frontend'; npm run dev"

Write-Host "`n===================================================================" -ForegroundColor Cyan
Write-Host " All systems running!" -ForegroundColor Yellow
Write-Host " Frontend Web App: http://localhost:5173" -ForegroundColor White
Write-Host " Backend API:     http://localhost:5000/api/health" -ForegroundColor White
Write-Host " Hardhat Node:    http://127.0.0.1:8545" -ForegroundColor White
Write-Host "===================================================================" -ForegroundColor Cyan
