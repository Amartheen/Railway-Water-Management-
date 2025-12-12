# Telemetry System Test Script (Windows PowerShell)
# This script sends sample telemetry payloads to the Supabase Edge Function

param(
    [string]$SupabaseUrl = "https://your-project.supabase.co",
    [string]$AnonKey = "your-anon-key"
)

# Configuration
$FunctionUrl = "$SupabaseUrl/functions/v1/telemetry"

Write-Host "=== Railtrack Telemetry Test Suite ===" -ForegroundColor Yellow
Write-Host ""

function Test-NormalWaterLevel {
    Write-Host "Test 1: Normal Water Level (no alert)" -ForegroundColor Yellow
    
    $payload = @{
        coachId = "coach-01"
        trainId = "train-12345"
        waterLevel = 45
        distanceDelta = 5.2
        speed = 85
        avgSpeed = 78
        timeOnTrack = 120
        fuelStatus = "normal"
        timestamp = (Get-Date -AsUTC -Format "yyyy-MM-ddTHH:mm:ssZ")
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri $FunctionUrl -Method Post `
            -Headers @{"Authorization" = "Bearer $AnonKey"; "Content-Type" = "application/json"} `
            -Body $payload
        
        if ($response.success) {
            Write-Host "✓ PASS" -ForegroundColor Green
        } else {
            Write-Host "✗ FAIL - Response: $($response | ConvertTo-Json)" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ FAIL - Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

function Test-LowWaterLevel {
    Write-Host "Test 2: Low Water Level (should trigger LOW_ALERT)" -ForegroundColor Yellow
    
    $payload = @{
        coachId = "coach-01"
        trainId = "train-12345"
        waterLevel = 18
        distanceDelta = 3.2
        speed = 75
        avgSpeed = 70
        timeOnTrack = 90
        fuelStatus = "low"
        timestamp = (Get-Date -AsUTC -Format "yyyy-MM-ddTHH:mm:ssZ")
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri $FunctionUrl -Method Post `
            -Headers @{"Authorization" = "Bearer $AnonKey"; "Content-Type" = "application/json"} `
            -Body $payload
        
        if ($response.success) {
            Write-Host "✓ PASS" -ForegroundColor Green
        } else {
            Write-Host "✗ FAIL - Response: $($response | ConvertTo-Json)" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ FAIL - Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

function Test-CriticalWaterLevel {
    Write-Host "Test 3: Critical Water Level (should trigger CRITICAL_ALERT)" -ForegroundColor Yellow
    
    $payload = @{
        coachId = "coach-01"
        trainId = "train-12345"
        waterLevel = 8
        distanceDelta = 1.5
        speed = 45
        avgSpeed = 50
        timeOnTrack = 60
        fuelStatus = "critical"
        timestamp = (Get-Date -AsUTC -Format "yyyy-MM-ddTHH:mm:ssZ")
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri $FunctionUrl -Method Post `
            -Headers @{"Authorization" = "Bearer $AnonKey"; "Content-Type" = "application/json"} `
            -Body $payload
        
        if ($response.success) {
            Write-Host "✓ PASS" -ForegroundColor Green
        } else {
            Write-Host "✗ FAIL - Response: $($response | ConvertTo-Json)" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ FAIL - Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Write-Host ""
}

function Test-MultipleCoaches {
    Write-Host "Test 4: Multiple Coaches" -ForegroundColor Yellow
    
    for ($i = 1; $i -le 3; $i++) {
        $waterLevel = 20 + ($i * 10)
        $payload = @{
            coachId = "coach-0$i"
            trainId = "train-12345"
            waterLevel = $waterLevel
            distanceDelta = [math]::Round($i * 2.5, 1)
            speed = 80 + ($i * 5)
            avgSpeed = 70 + ($i * 5)
            timeOnTrack = 100 + ($i * 20)
            fuelStatus = "normal"
            timestamp = (Get-Date -AsUTC -Format "yyyy-MM-ddTHH:mm:ssZ")
        } | ConvertTo-Json
        
        try {
            $response = Invoke-RestMethod -Uri $FunctionUrl -Method Post `
                -Headers @{"Authorization" = "Bearer $AnonKey"; "Content-Type" = "application/json"} `
                -Body $payload
            
            if ($response.success) {
                Write-Host "  Coach $i`: " -NoNewline
                Write-Host "✓" -ForegroundColor Green
            } else {
                Write-Host "  Coach $i`: " -NoNewline
                Write-Host "✗" -ForegroundColor Red
            }
        } catch {
            Write-Host "  Coach $i`: " -NoNewline
            Write-Host "✗ - $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    Write-Host ""
}

# Main
if ($AnonKey -eq "your-anon-key" -or $SupabaseUrl -eq "https://your-project.supabase.co") {
    Write-Host "ERROR: Please update SupabaseUrl and AnonKey parameters" -ForegroundColor Red
    Write-Host ""
    Write-Host "Usage: .\test-telemetry.ps1 -SupabaseUrl 'https://your-project.supabase.co' -AnonKey 'your-anon-key'" -ForegroundColor Yellow
    exit 1
}

Test-NormalWaterLevel
Test-LowWaterLevel
Test-CriticalWaterLevel
Test-MultipleCoaches

Write-Host "=== Test Suite Complete ===" -ForegroundColor Yellow
