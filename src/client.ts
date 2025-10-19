import { Connection, Client } from '@temporalio/client';
import { example, dataProcessingWorkflow } from './workflows';
import { nanoid } from 'nanoid';
import { recordWorkflowStart, recordWorkflowCompletion } from './metrics';
import { register } from './metrics';

async function runDataProcessingWorkflow() {
  const connection = await Connection.connect({
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  });

  const client = new Client({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE || 'default',
  });

  const workflowId = 'data-processing-' + nanoid();
  const taskQueue = process.env.TEMPORAL_TASK_QUEUE || 'hello-world';

  console.log('🚀 Starting Data Processing Workflow');
  console.log(`   Workflow ID: ${workflowId}`);
  console.log(`   Task Queue: ${taskQueue}`);

  recordWorkflowStart('dataProcessingWorkflow');
  const startTime = Date.now();

  try {
    const handle = await client.workflow.start(dataProcessingWorkflow, {
      taskQueue,
      args: ['https://api.example.com/data'],
      workflowId,
    });

    console.log(`✅ Workflow started: ${handle.workflowId}`);
    console.log('⏳ Waiting for result...\n');

    const result = await handle.result();
    const duration = (Date.now() - startTime) / 1000;

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 WORKFLOW RESULT:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(JSON.stringify(result, null, 2));
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (result.success) {
      console.log('✅ Workflow completed successfully!');
      recordWorkflowCompletion('dataProcessingWorkflow', 'success', duration);
    } else {
      console.log('❌ Workflow completed with errors');
      recordWorkflowCompletion('dataProcessingWorkflow', 'failure', duration);
    }

    console.log(`⏱️  Duration: ${duration.toFixed(2)}s`);
    console.log(`\n📊 View metrics at: http://localhost:9090/metrics\n`);
  } catch (err) {
    const duration = (Date.now() - startTime) / 1000;
    console.error('❌ Workflow execution failed:', err);
    recordWorkflowCompletion('dataProcessingWorkflow', 'failure', duration);
    throw err;
  } finally {
    await connection.close();
  }
}

async function runHelloWorldWorkflow() {
  const connection = await Connection.connect({
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  });

  const client = new Client({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE || 'default',
  });

  const handle = await client.workflow.start(example, {
    taskQueue: process.env.TEMPORAL_TASK_QUEUE || 'hello-world',
    args: ['Temporal'],
    workflowId: 'workflow-' + nanoid(),
  });

  console.log(`Started workflow ${handle.workflowId}`);
  console.log(await handle.result());

  await connection.close();
}

async function run() {
  const workflowType = process.argv[2] || 'data-processing';

  if (workflowType === 'hello') {
    await runHelloWorldWorkflow();
  } else {
    await runDataProcessingWorkflow();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
