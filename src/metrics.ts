import { Registry, Counter, Histogram, Gauge } from 'prom-client';

export const register = new Registry();

register.setDefaultLabels({
  app: 'temporal-data-processing',
});

export const workflowExecutionsTotal = new Counter({
  name: 'temporal_workflow_executions_total',
  help: 'Total number of workflow executions started',
  labelNames: ['workflow_type'],
  registers: [register],
});

export const workflowCompletionsTotal = new Counter({
  name: 'temporal_workflow_completions_total',
  help: 'Total number of workflow completions',
  labelNames: ['workflow_type', 'status'],
  registers: [register],
});

export const activityRetriesTotal = new Counter({
  name: 'temporal_activity_retries_total',
  help: 'Total number of activity retries',
  labelNames: ['activity_name'],
  registers: [register],
});

export const workflowDurationSeconds = new Histogram({
  name: 'temporal_workflow_duration_seconds',
  help: 'Workflow execution duration in seconds',
  labelNames: ['workflow_type', 'status'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60],
  registers: [register],
});

export const activeWorkflows = new Gauge({
  name: 'temporal_active_workflows',
  help: 'Number of currently active workflows',
  labelNames: ['workflow_type'],
  registers: [register],
});

export const activityExecutionsTotal = new Counter({
  name: 'temporal_activity_executions_total',
  help: 'Total number of activity executions',
  labelNames: ['activity_name', 'status'],
  registers: [register],
});

export function recordWorkflowStart(workflowType: string): void {
  workflowExecutionsTotal.inc({ workflow_type: workflowType });
  activeWorkflows.inc({ workflow_type: workflowType });
}

export function recordWorkflowCompletion(
  workflowType: string,
  status: 'success' | 'failure',
  durationSeconds: number,
): void {
  workflowCompletionsTotal.inc({ workflow_type: workflowType, status });
  workflowDurationSeconds.observe({ workflow_type: workflowType, status }, durationSeconds);
  activeWorkflows.dec({ workflow_type: workflowType });
}

export function recordActivityExecution(activityName: string, status: 'success' | 'failure'): void {
  activityExecutionsTotal.inc({ activity_name: activityName, status });
}

export function recordActivityRetry(activityName: string): void {
  activityRetriesTotal.inc({ activity_name: activityName });
}

import { collectDefaultMetrics } from 'prom-client';
collectDefaultMetrics({ register });
