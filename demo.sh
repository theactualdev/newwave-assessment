#!/bin/bash

# Demo script to run multiple workflow executions
# This generates metrics data for demonstration purposes

echo "🎬 Running Data Processing Workflow Demo"
echo "========================================"
echo ""
echo "This will execute the workflow 5 times to generate metrics."
echo "Make sure:"
echo "  1. Temporal server is running (temporal server start-dev)"
echo "  2. Worker is running (npm run start)"
echo ""
read -p "Press Enter to continue..."

echo ""
echo "Starting workflow executions..."
echo ""

for i in {1..5}
do
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "🚀 Execution #$i"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  npm run workflow
  echo ""
  sleep 2
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Demo Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 View metrics at: http://localhost:9090/metrics"
echo "🔍 View Temporal UI at: http://localhost:8233"
echo ""
echo "Key metrics to check:"
echo "  - temporal_workflow_executions_total"
echo "  - temporal_workflow_completions_total"
echo "  - temporal_activity_retries_total"
echo "  - temporal_workflow_duration_seconds"
echo ""

