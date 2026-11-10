@echo off
echo ===================================================================
echo   Academic Document Verification - Blockchain Full-Stack Launcher
echo ===================================================================
echo.
echo [1/4] Launching Hardhat Ethereum Node (Port 8545)...
start "1 - Hardhat Blockchain Node" cmd /k "cd /d %~dp0blockchain && npx hardhat node"

echo Waiting 5 seconds for Hardhat node to initialize...
timeout /t 5 /nobreak >nul

echo [2/4] Deploying CertificateRegistry Smart Contract...
cd /d %~dp0blockchain
call npx hardhat run scripts/deploy.js --network localhost

echo [3/4] Seeding Demo Data & Starting Backend API (Port 5000)...
cd /d %~dp0backend
call node scripts/seed.js
start "2 - Express Backend API" cmd /k "cd /d %~dp0backend && npm run dev"

echo Waiting 3 seconds for Backend API to start...
timeout /t 3 /nobreak >nul

echo [4/4] Starting React + Vite Frontend (Port 5173)...
start "3 - React Frontend Client" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ===================================================================
echo   All services launched!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000/api/health
echo   Hardhat:  http://127.0.0.1:8545
echo ===================================================================
pause
