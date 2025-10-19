# PowerShell demo script for Windows
# Run multiple workflow executions to generate metrics

Write-Host "🎬 Running Data Processing Workflow Demo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will execute the workflow 5 times to generate metrics."
Write-Host "Make sure:"
Write-Host "  1. Temporal server is running (temporal server start-dev)"
Write-Host "  2. Worker is running (npm run start)"
Write-Host ""
Read-Host "Press Enter to continue"

Write-Host ""
Write-Host "Starting workflow executions..." -ForegroundColor Yellow
Write-Host ""

for ($i = 1; $i -le 5; $i++) {
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
    Write-Host "🚀 Execution #$i" -ForegroundColor Green
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
    npm run workflow
    Write-Host ""
    Start-Sleep -Seconds 2
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "✅ Demo Complete!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "📊 View metrics at: http://localhost:9090/metrics" -ForegroundColor Cyan
Write-Host "🔍 View Temporal UI at: http://localhost:8233" -ForegroundColor Cyan
Write-Host ""
Write-Host "Key metrics to check:" -ForegroundColor Yellow
Write-Host "  - temporal_workflow_executions_total"
Write-Host "  - temporal_workflow_completions_total"
Write-Host "  - temporal_activity_retries_total"
Write-Host "  - temporal_workflow_duration_seconds"
Write-Host ""

