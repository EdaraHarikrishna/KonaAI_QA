
# ⚡ worker-check.ps1
# Script to verify parallel execution works

Write-Host "🚀 Starting verification of parallel execution..." -ForegroundColor Green

# Run the test and check output for '6 workers' (or 7)
npx playwright test projectCreate.spec.ts --grep "Multi-User"
