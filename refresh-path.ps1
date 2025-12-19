# Refresh PATH environment variable to include Node.js
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Verify installation
Write-Host "Checking Node.js and npm installation..." -ForegroundColor Green
Write-Host ""

if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js is not found in PATH" -ForegroundColor Red
}

if (Get-Command npm -ErrorAction SilentlyContinue) {
    $npmVersion = npm --version
    Write-Host "✓ npm is installed: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "✗ npm is not found in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Trying to add Node.js to PATH manually..." -ForegroundColor Yellow
    $nodePath = "C:\Program Files\nodejs"
    if (Test-Path $nodePath) {
        $env:Path += ";$nodePath"
        Write-Host "Added $nodePath to PATH for this session" -ForegroundColor Yellow
        if (Get-Command npm -ErrorAction SilentlyContinue) {
            $npmVersion = npm --version
            Write-Host "✓ npm is now available: $npmVersion" -ForegroundColor Green
        }
    }
}

Write-Host ""
Write-Host "Note: If npm still doesn't work, please:" -ForegroundColor Yellow
Write-Host "1. Close and reopen your terminal/IDE" -ForegroundColor Yellow
Write-Host "2. Or restart your computer" -ForegroundColor Yellow

