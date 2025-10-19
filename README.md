# Temporal Data Processing Workflow with Retries & Metrics

A production-ready demonstration of workflow orchestration using **Temporal.io** (CNCF) with automatic retries, comprehensive Prometheus metrics, and Kubernetes deployment.

## 🎯 Features

- **Three-Step Data Processing Workflow**
  - 📥 Fetch data from API (with simulated failure)
  - 🔄 Transform data (calculate sum, average, count)
  - 💾 Save results to in-memory storage

- **Automatic Retry Logic**
  - Configurable retry policies
  - Exponential backoff
  - Simulated API failure on first attempt to demonstrate retries

- **Prometheus Metrics**
  - Workflow execution counts
  - Success/failure rates
  - Activity retry tracking
  - Workflow duration histograms
  - Active workflow gauges

- **Kubernetes Ready**
  - Complete deployment manifests
  - Health checks and readiness probes
  - Resource limits and requests
  - ServiceMonitor for Prometheus integration

## 📋 Prerequisites

- Node.js 22+ and npm
- [Temporal CLI](https://docs.temporal.io/cli) or Docker
- (Optional) Kubernetes cluster (minikube, kind, or cloud provider)
- (Optional) kubectl for Kubernetes deployment

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Temporal Server

**Option A: Using Temporal CLI (Recommended)**

```bash
temporal server start-dev
```

**Option B: Using Docker**

```bash
docker run -p 7233:7233 -p 8233:8233 temporalio/auto-setup:latest
```

Access Temporal Web UI at: http://localhost:8233

### 3. Start the Worker

The worker processes workflows and exposes Prometheus metrics on port 9090.

```bash
npm run start
```

You should see:

```
📊 Metrics server listening on http://localhost:9090/metrics
❤️  Health check available at http://localhost:9090/health
✅ Worker started successfully
📋 Task Queue: hello-world
🔗 Temporal Server: localhost:7233
```

### 4. Run the Data Processing Workflow

In a new terminal:

```bash
npm run workflow
```

**Expected Output:**

```
🚀 Starting Data Processing Workflow
   Workflow ID: data-processing-xyz123
   Task Queue: hello-world
✅ Workflow started: data-processing-xyz123
⏳ Waiting for result...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 WORKFLOW RESULT:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  "savedDataId": "data-1234567890",
  "transformedData": {
    "id": "data-1234567890",
    "timestamp": 1234567890,
    "sum": 150,
    "average": 30,
    "count": 5
  },
  "success": true,
  "message": "Data processing completed successfully"
}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Workflow completed successfully!
⏱️  Duration: 1.23s

📊 View metrics at: http://localhost:9090/metrics
```

**In the worker logs, you'll see:**

```
[Activity] fetchData attempt 1 for URL: https://api.example.com/data
[Activity] Simulating API failure on first attempt
🔄 Activity retry detected: fetchData (attempt 2)
[Activity] fetchData attempt 2 for URL: https://api.example.com/data
[Activity] Successfully fetched data: {...}
[Activity] Transforming data: {...}
[Activity] Transformation complete: {...}
[Activity] Saving data: {...}
[Activity] Data saved successfully. Total records: 1
```

### 5. View Prometheus Metrics

Open http://localhost:9090/metrics in your browser or:

```bash
curl http://localhost:9090/metrics
```

**Key Metrics:**

- `temporal_workflow_executions_total` - Total workflows started
- `temporal_workflow_completions_total` - Workflows completed (by status)
- `temporal_activity_retries_total` - Activity retry counts
- `temporal_workflow_duration_seconds` - Workflow duration histogram
- `temporal_active_workflows` - Currently running workflows

### 6. Monitor in Temporal Web UI

Visit http://localhost:8233 to see:

- Workflow execution history
- Activity details and retries
- Event timelines
- Stack traces

## 🧪 Running Tests

```bash
npm test
```

Tests include:

- Activity unit tests
- Workflow integration tests with real activities
- Workflow tests with mocked activities

## 🐳 Docker Build

Build the Docker image:

```bash
docker build -t temporal-data-processing-worker:latest .
```

Run locally with Docker:

```bash
docker run -p 9090:9090 \
  -e TEMPORAL_ADDRESS=host.docker.internal:7233 \
  temporal-data-processing-worker:latest
```

## ☸️ Kubernetes Deployment

### Prerequisites

- Running Kubernetes cluster
- kubectl configured to access your cluster

### Deploy Temporal Server (for demo purposes)

```bash
kubectl apply -f k8s/temporal-server.yaml
```

This deploys a simple Temporal server in the `temporal` namespace.

**For production**, use the official [Temporal Helm charts](https://github.com/temporalio/helm-charts):

```bash
helm repo add temporalio https://go.temporal.io/helm-charts
helm install temporal temporalio/temporal
```

### Deploy the Worker

```bash
# Build and load image into cluster (for minikube/kind)
docker build -t temporal-data-processing-worker:latest .

# For minikube:
minikube image load temporal-data-processing-worker:latest

# For kind:
kind load docker-image temporal-data-processing-worker:latest

# Deploy using kustomize
kubectl apply -k k8s/

# Or deploy individually
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/servicemonitor.yaml
```

### Verify Deployment

```bash
# Check pod status
kubectl get pods -n temporal-workflows

# Check logs
kubectl logs -n temporal-workflows deployment/temporal-worker -f

# Check metrics endpoint
kubectl port-forward -n temporal-workflows service/temporal-worker-metrics 9090:9090

# Visit http://localhost:9090/metrics
```

### Run Workflow in Kubernetes

```bash
# Port forward to Temporal server
kubectl port-forward -n temporal service/temporal 7233:7233

# In another terminal, run the workflow client
npm run workflow
```

### Access Temporal UI

```bash
kubectl port-forward -n temporal service/temporal-ui 8080:8080
```

Visit http://localhost:8080

### Scale Workers

```bash
kubectl scale deployment/temporal-worker -n temporal-workflows --replicas=5
```

## 📊 Prometheus Integration

### Scrape Configuration

If you have Prometheus installed with the Prometheus Operator, the `ServiceMonitor` resource will automatically configure scraping.

**Manual Prometheus configuration:**

```yaml
scrape_configs:
  - job_name: 'temporal-worker'
    kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
            - temporal-workflows
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        target_label: __address__
        regex: ([^:]+)(?::\d+)?;(\d+)
        replacement: $1:$2
```

### Example Queries

**Workflow success rate:**

```promql
rate(temporal_workflow_completions_total{status="success"}[5m]) /
rate(temporal_workflow_completions_total[5m]) * 100
```

**Activity retry rate:**

```promql
rate(temporal_activity_retries_total[5m])
```

**Average workflow duration:**

```promql
histogram_quantile(0.95, rate(temporal_workflow_duration_seconds_bucket[5m]))
```

## 📁 Project Structure

```
.
├── src/
│   ├── activities.ts          # Activity implementations
│   ├── workflows.ts           # Workflow definitions
│   ├── worker.ts              # Worker setup
│   ├── client.ts              # Workflow execution client
│   ├── metrics.ts             # Prometheus metrics
│   ├── metrics-server.ts      # HTTP metrics endpoint
│   ├── workflow-interceptor.ts # Workflow interceptor for tracking
│   └── mocha/                 # Test files
│       ├── activities.test.ts
│       ├── workflows.test.ts
│       └── workflows-mocks.test.ts
├── k8s/                       # Kubernetes manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── servicemonitor.yaml
│   ├── temporal-server.yaml
│   └── kustomization.yaml
├── Dockerfile
├── package.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

| Variable              | Description             | Default          |
| --------------------- | ----------------------- | ---------------- |
| `TEMPORAL_ADDRESS`    | Temporal server address | `localhost:7233` |
| `TEMPORAL_NAMESPACE`  | Temporal namespace      | `default`        |
| `TEMPORAL_TASK_QUEUE` | Task queue name         | `hello-world`    |
| `METRICS_PORT`        | Metrics server port     | `9090`           |

### Retry Policy

Configured in `src/workflows.ts`:

```typescript
retry: {
  initialInterval: '1s',      // Initial retry delay
  backoffCoefficient: 2,      // Exponential backoff multiplier
  maximumAttempts: 3,         // Max retry attempts
  maximumInterval: '10s',     // Max delay between retries
}
```

## 🎭 Workflow Behavior

1. **First Execution**: API call fails (simulated)
2. **First Retry**: API call succeeds
3. **Transform**: Data is transformed (sum, average, count)
4. **Save**: Result is saved to in-memory storage
5. **Return**: Success result with saved data ID

The simulated failure demonstrates Temporal's automatic retry mechanism in action.

## 🔍 Troubleshooting

### Worker can't connect to Temporal

```bash
# Check Temporal is running
temporal server status

# Or check Docker container
docker ps | grep temporal
```

### Metrics not appearing

```bash
# Check metrics endpoint
curl http://localhost:9090/metrics

# Check worker logs for errors
npm run start
```

### Kubernetes pods not starting

```bash
# Check pod status
kubectl describe pod -n temporal-workflows -l app=temporal-worker

# Check logs
kubectl logs -n temporal-workflows -l app=temporal-worker --tail=50
```

## 📚 Additional Resources

- [Temporal Documentation](https://docs.temporal.io/)
- [TypeScript SDK](https://typescript.temporal.io/)
- [Prometheus Node Client](https://github.com/siimon/prom-client)
- [Temporal Helm Charts](https://github.com/temporalio/helm-charts)

## 📝 License

MIT

---

**Built with ❤️ using Temporal.io - The CNCF Workflow Orchestration Platform**
