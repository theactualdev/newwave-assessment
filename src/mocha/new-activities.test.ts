import { MockActivityEnvironment } from '@temporalio/testing';
import { describe, it, beforeEach } from 'mocha';
import * as activities from '../activities';
import assert from 'assert';

describe('Data Processing Activities', () => {
  beforeEach(() => {
    // Reset API attempts before each test
    activities.resetApiAttempts();
  });

  describe('fetchData activity', () => {
    it('fails on first attempt', async () => {
      const env = new MockActivityEnvironment();

      try {
        await env.run(activities.fetchData, 'https://api.example.com/data');
        assert.fail('Should have thrown an error');
      } catch (error: any) {
        assert.ok(error.message.includes('API temporarily unavailable'));
      }
    });

    it('succeeds on second attempt', async () => {
      const env = new MockActivityEnvironment();

      // First attempt - should fail
      try {
        await env.run(activities.fetchData, 'https://api.example.com/data');
      } catch (error) {
        // Expected failure
      }

      // Second attempt - should succeed
      const result = await env.run(activities.fetchData, 'https://api.example.com/data');

      assert.ok(result.id);
      assert.ok(result.timestamp);
      assert.ok(Array.isArray(result.values));
      assert.strictEqual(result.values.length, 5);
      assert.deepStrictEqual(result.values, [10, 20, 30, 40, 50]);
    });
  });

  describe('transformData activity', () => {
    it('correctly transforms data', async () => {
      const env = new MockActivityEnvironment();

      const inputData: activities.ApiData = {
        id: 'test-123',
        timestamp: 1234567890,
        values: [10, 20, 30, 40, 50],
      };

      const result = await env.run(activities.transformData, inputData);

      assert.strictEqual(result.id, 'test-123');
      assert.strictEqual(result.timestamp, 1234567890);
      assert.strictEqual(result.sum, 150);
      assert.strictEqual(result.average, 30);
      assert.strictEqual(result.count, 5);
    });

    it('handles single value', async () => {
      const env = new MockActivityEnvironment();

      const inputData: activities.ApiData = {
        id: 'test-single',
        timestamp: Date.now(),
        values: [42],
      };

      const result = await env.run(activities.transformData, inputData);

      assert.strictEqual(result.sum, 42);
      assert.strictEqual(result.average, 42);
      assert.strictEqual(result.count, 1);
    });

    it('handles empty array', async () => {
      const env = new MockActivityEnvironment();

      const inputData: activities.ApiData = {
        id: 'test-empty',
        timestamp: Date.now(),
        values: [],
      };

      const result = await env.run(activities.transformData, inputData);

      assert.strictEqual(result.sum, 0);
      assert.ok(isNaN(result.average));
      assert.strictEqual(result.count, 0);
    });
  });

  describe('saveData activity', () => {
    it('successfully saves data and returns ID', async () => {
      const env = new MockActivityEnvironment();

      const dataToSave: activities.TransformedData = {
        id: 'save-test-123',
        timestamp: Date.now(),
        sum: 100,
        average: 20,
        count: 5,
      };

      const result = await env.run(activities.saveData, dataToSave);

      assert.strictEqual(result, 'save-test-123');
    });

    it('stores data in memory', async () => {
      const env = new MockActivityEnvironment();

      const dataToSave: activities.TransformedData = {
        id: 'memory-test',
        timestamp: Date.now(),
        sum: 50,
        average: 10,
        count: 5,
      };

      await env.run(activities.saveData, dataToSave);

      const storedData = activities.getStoredData();
      assert.ok(storedData.has('memory-test'));
      assert.deepStrictEqual(storedData.get('memory-test'), dataToSave);
    });
  });
});
