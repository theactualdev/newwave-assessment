import { proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';

const { greet } = proxyActivities<typeof activities>({
  startToCloseTimeout: '1 minute',
});

export async function example(name: string): Promise<string> {
  return await greet(name);
}

const { fetchData, transformData, saveData } = proxyActivities<typeof activities>({
  startToCloseTimeout: '2 minutes',
  retry: {
    initialInterval: '1s',
    backoffCoefficient: 2,
    maximumAttempts: 3,
    maximumInterval: '10s',
  },
});

export interface DataProcessingResult {
  savedDataId: string;
  transformedData: activities.TransformedData;
  success: boolean;
  message: string;
}

export async function dataProcessingWorkflow(apiUrl: string): Promise<DataProcessingResult> {
  try {
    const rawData = await fetchData(apiUrl);
    const transformedData = await transformData(rawData);
    const savedDataId = await saveData(transformedData);

    return {
      savedDataId,
      transformedData,
      success: true,
      message: 'Data processing completed successfully',
    };
  } catch (error) {
    return {
      savedDataId: '',
      transformedData: {} as activities.TransformedData,
      success: false,
      message: `Data processing failed: ${error}`,
    };
  }
}
