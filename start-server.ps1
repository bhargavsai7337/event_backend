# Backend Server Startup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Event Booking Plus - Backend Server  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set environment variables
$env:NODE_ENV = "development"
$env:PORT = "3000"

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
    Write-Host "Using default database configuration..." -ForegroundColor Yellow
    Write-Host ""
}

# Check dependencies
Write-Host "Checking dependencies..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "Starting server..." -ForegroundColor Green
Write-Host ""

# Start the server
npm run dev