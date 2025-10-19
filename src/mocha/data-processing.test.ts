import { TestWorkflowEnvironment } from '@temporalio/testing';
import { after, before, describe, it } from 'mocha';
import { Worker } from '@temporalio/worker';
import { dataProcessingWorkflow } from '../workflows';
import * as activities from '../activities';
import assert from 'assert';

describe('Data Processing Workflow', () => {
  let testEnv: TestWorkflowEnvironment;

  before(async () => {
    testEnv = await TestWorkflowEnvironment.createLocal();
  });

  after(async () => {
    await testEnv?.teardown();
  });

  beforeEach(() => {
    // Reset the API attempts counter before each test
    activities.resetApiAttempts();
  });

  it('successfully completes the workflow with retry', async () => {
    const { client, nativeConnection } = testEnv;
    const taskQueue = 'test-data-processing';

    const worker = await Worker.create({
      connection: nativeConnection,
      taskQueue,
      workflowsPath: require.resolve('../workflows'),
      activities,
    });

    const result = await worker.runUntil(
      client.workflow.execute(dataProcessingWorkflow, {
        args: ['https://api.example.com/test-data'],
        workflowId: 'test-workflow-1',
        taskQueue,
      }),
    );

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.message, 'Data processing completed successfully');
    assert.ok(result.savedDataId);
    assert.strictEqual(result.transformedData.sum, 150);
    assert.strictEqual(result.transformedData.average, 30);
    assert.strictEqual(result.transformedData.count, 5);
  });

  it('workflow returns data with correct transformations', async () => {
    const { client, nativeConnection } = testEnv;
    const taskQueue = 'test-data-processing-2';

    const worker = await Worker.create({
      connection: nativeConnection,
      taskQueue,
      workflowsPath: require.resolve('../workflows'),
      activities,
    });

    const result = await worker.runUntil(
      client.workflow.execute(dataProcessingWorkflow, {
        args: ['https://api.example.com/test'],
        workflowId: 'test-workflow-2',
        taskQueue,
      }),
    );

    // Verify transformed data structure
    assert.ok(result.transformedData.id);
    assert.ok(result.transformedData.timestamp);
    assert.strictEqual(typeof result.transformedData.sum, 'number');
    assert.strictEqual(typeof result.transformedData.average, 'number');
    assert.strictEqual(typeof result.transformedData.count, 'number');
  });

  it('workflow with mocked activities that never fail', async () => {
    const { client, nativeConnection } = testEnv;
    const taskQueue = 'test-mocked';

    const mockedActivities = {
      fetchData: async (apiUrl: string) => ({
        id: 'mocked-id',
        timestamp: Date.now(),
        values: [1, 2, 3, 4, 5],
      }),
      transformData: async (data: activities.ApiData) => ({
        id: data.id,
        timestamp: data.timestamp,
        sum: 15,
        average: 3,
        count: 5,
      }),
      saveData: async (data: activities.TransformedData) => data.id,
    };

    const worker = await Worker.create({
      connection: nativeConnection,
      taskQueue,
      workflowsPath: require.resolve('../workflows'),
      activities: mockedActivities,
    });

    const result = await worker.runUntil(
      client.workflow.execute(dataProcessingWorkflow, {
        args: ['https://api.example.com/mocked'],
        workflowId: 'test-workflow-mocked',
        taskQueue,
      }),
    );

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.transformedData.sum, 15);
    assert.strictEqual(result.transformedData.average, 3);
  });
});
