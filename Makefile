.PHONY: help install build test start workflow demo metrics docker-build k8s-deploy k8s-clean

help: ## Show this help message
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

build: ## Build TypeScript
	npm run build

test: ## Run tests
	npm test

start: ## Start the worker
	npm run start

workflow: ## Run a workflow
	npm run workflow

demo: ## Run multiple workflows for demo
	@if [ -f demo.sh ]; then chmod +x demo.sh && ./demo.sh; else powershell -File demo.ps1; fi

metrics: ## Open metrics endpoint in browser
	@echo "Opening http://localhost:9090/metrics"
	@which open > /dev/null && open http://localhost:9090/metrics || which xdg-open > /dev/null && xdg-open http://localhost:9090/metrics || start http://localhost:9090/metrics

docker-build: ## Build Docker image
	docker build -t temporal-data-processing-worker:latest .

docker-run: ## Run Docker container locally
	docker run -p 9090:9090 \
		-e TEMPORAL_ADDRESS=host.docker.internal:7233 \
		temporal-data-processing-worker:latest

k8s-deploy: ## Deploy to Kubernetes
	kubectl apply -f k8s/temporal-server.yaml
	kubectl apply -k k8s/

k8s-clean: ## Remove Kubernetes resources
	kubectl delete -k k8s/ || true
	kubectl delete -f k8s/temporal-server.yaml || true

k8s-logs: ## View worker logs in Kubernetes
	kubectl logs -n temporal-workflows deployment/temporal-worker -f

k8s-status: ## Check Kubernetes deployment status
	@echo "=== Temporal Namespace ==="
	kubectl get all -n temporal
	@echo ""
	@echo "=== Worker Namespace ==="
	kubectl get all -n temporal-workflows

temporal-start: ## Start Temporal server (using CLI)
	temporal server start-dev

temporal-ui: ## Open Temporal UI
	@echo "Opening http://localhost:8233"
	@which open > /dev/null && open http://localhost:8233 || which xdg-open > /dev/null && xdg-open http://localhost:8233 || start http://localhost:8233

lint: ## Run linter
	npm run lint

format: ## Format code
	npm run format

clean: ## Clean build artifacts
	rm -rf lib node_modules

