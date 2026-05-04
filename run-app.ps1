# Smart Banking - Startup Script

Write-Host "🚀 Starting Smart Banking Application..." -ForegroundColor Cyan

# 1. Start Infrastructure
Write-Host "🐳 Starting Docker containers (Postgres & Redis)..." -ForegroundColor Yellow
docker-compose up -d postgres redis

# 2. Start Backend Services in new windows
Write-Host "Backend services are starting in separate windows..." -ForegroundColor Yellow

Write-Host "  -> Starting User Service (8081)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/user-service; mvn spring-boot:run" -WindowStyle Normal

Write-Host "  -> Starting Account Service (8082)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/account-service; mvn spring-boot:run" -WindowStyle Normal

Write-Host "  -> Starting Transaction Service (8083)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/transaction-service; mvn spring-boot:run" -WindowStyle Normal

# 3. Start Frontend
Write-Host "💻 Starting Frontend (3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm start" -WindowStyle Normal

Write-Host "✅ All services triggered! Please wait for them to initialize." -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Blue
