# Function to kill process on a specific port
function Stop-PortProcess($port) {
    $procId = (Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue).OwningProcess
    if ($procId) {
        Write-Host "TERMINATING PROCESS ON PORT $port (PID: $procId)..." -ForegroundColor Yellow
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "DELETING LEGACY PORT BINDINGS..." -ForegroundColor Green
Stop-PortProcess 5001
Stop-PortProcess 3000
Stop-PortProcess 3001

Write-Host "STARTING CALMLEARN MISSION INFRASTRUCTURE..." -ForegroundColor Green

Start-Job -ScriptBlock {
    cd D:\claude\project\backend
    npm start
}

Start-Job -ScriptBlock {
    cd D:\claude\project\frontend
    npm run dev
}

Write-Host "WAITING FOR SIGNAL SYNC (10s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "MISSION READY." -ForegroundColor Green
Write-Host "BACKEND: http://localhost:5001/api" -ForegroundColor Cyan
Write-Host "FRONTEND: http://localhost:3000 (Falling back to 3001 if occupied)" -ForegroundColor Cyan

Start-Process "http://localhost:3000"
