import { RequestQueue } from '@/lib/utils/request-queue';
import { RequestPriority } from '@/lib/utils/api-throttle';

describe('RequestQueue', () => {
  let queue: RequestQueue;

  beforeEach(() => {
    // Reset singleton instance
    (RequestQueue as any).instance = null;
    queue = RequestQueue.getInstance();
    queue.clear();
  });

  test('enqueue returns a promise', () => {
    const promise = queue.enqueue(() => Promise.resolve('ok'));
    expect(promise).toBeInstanceOf(Promise);
  });

  test('processes tasks in priority order', async () => {
    const results: string[] = [];
    queue.enqueue(() => Promise.resolve().then(() => results.push('low')), RequestPriority.LOW);
    queue.enqueue(() => Promise.resolve().then(() => results.push('high')), RequestPriority.HIGH);
    queue.enqueue(() => Promise.resolve().then(() => results.push('medium')), RequestPriority.MEDIUM);

    // Process queue
    await queue.enqueue(() => Promise.resolve(), RequestPriority.LOW); // dummy to trigger processing
    await new Promise(resolve => setTimeout(resolve, 10)); // wait for processing

    expect(results).toEqual(['high', 'medium', 'low']);
  });
});