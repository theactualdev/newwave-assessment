import { WorkflowInterceptorsFactory, WorkflowInboundCallsInterceptor, Next } from '@temporalio/workflow';

class MetricsWorkflowInterceptor implements WorkflowInboundCallsInterceptor {
  async execute(input: any, next: Next<any, any>): Promise<any> {
    const workflowType = input.workflowType || 'unknown';
    const startTime = Date.now();

    console.log(`🚀 [Workflow] Starting: ${workflowType}`);

    try {
      const result = await next(input);
      const duration = (Date.now() - startTime) / 1000;
      console.log(`✅ [Workflow] Completed successfully: ${workflowType} (${duration}s)`);
      return result;
    } catch (error) {
      const duration = (Date.now() - startTime) / 1000;
      console.log(`❌ [Workflow] Failed: ${workflowType} (${duration}s)`, error);
      throw error;
    }
  }
}

export const interceptors: WorkflowInterceptorsFactory = () => ({
  inbound: [new MetricsWorkflowInterceptor()],
  outbound: [],
});
