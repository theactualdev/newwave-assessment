const dataStore: Map<string, any> = new Map();
let apiAttempts = 0;

export async function greet(name: string): Promise<string> {
  return `Hello, ${name}!`;
}

export interface ApiData {
  id: string;
  timestamp: number;
  values: number[];
}

export interface TransformedData {
  id: string;
  timestamp: number;
  sum: number;
  average: number;
  count: number;
}

export async function fetchData(apiUrl: string): Promise<ApiData> {
  apiAttempts++;
  console.log(`[Activity] fetchData attempt ${apiAttempts} for URL: ${apiUrl}`);

  if (apiAttempts === 1) {
    console.log('[Activity] Simulating API failure on first attempt');
    throw new Error('API temporarily unavailable - simulated failure');
  }

  await new Promise((resolve) => setTimeout(resolve, 100));

  const data: ApiData = {
    id: `data-${Date.now()}`,
    timestamp: Date.now(),
    values: [10, 20, 30, 40, 50],
  };

  console.log('[Activity] Successfully fetched data:', data);
  return data;
}

export async function transformData(data: ApiData): Promise<TransformedData> {
  console.log('[Activity] Transforming data:', data);

  const sum = data.values.reduce((acc, val) => acc + val, 0);
  const count = data.values.length;
  const average = sum / count;

  const transformed: TransformedData = {
    id: data.id,
    timestamp: data.timestamp,
    sum,
    average,
    count,
  };

  console.log('[Activity] Transformation complete:', transformed);
  return transformed;
}

export async function saveData(data: TransformedData): Promise<string> {
  console.log('[Activity] Saving data:', data);

  dataStore.set(data.id, data);

  console.log(`[Activity] Data saved successfully. Total records: ${dataStore.size}`);
  return data.id;
}

export function resetApiAttempts(): void {
  apiAttempts = 0;
}

export function getStoredData(): Map<string, any> {
  return dataStore;
}
