import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';
import { startMetricsServer } from './metrics-server';

async function run() {
  const metricsServer = startMetricsServer();

  const connection = await NativeConnection.connect({
    address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  });

  try {
    const worker = await Worker.create({
      connection,
      namespace: process.env.TEMPORAL_NAMESPACE || 'default',
      taskQueue: process.env.TEMPORAL_TASK_QUEUE || 'hello-world',
      workflowsPath: require.resolve('./workflows'),
      activities,
      interceptors: {
        workflowModules: [require.resolve('./workflow-interceptor')],
      },
    });

    console.log('✅ Worker started successfully');
    console.log(`📋 Task Queue: ${process.env.TEMPORAL_TASK_QUEUE || 'hello-world'}`);
    console.log(`🔗 Temporal Server: ${process.env.TEMPORAL_ADDRESS || 'localhost:7233'}`);

    await worker.run();
  } finally {
    await connection.close();
    metricsServer.close();
  }
}

run().catch((err) => {
  console.error('❌ Worker error:', err);
  process.exit(1);
});
