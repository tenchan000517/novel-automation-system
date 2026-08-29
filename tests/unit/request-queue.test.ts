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

  test('sorts queue by priority correctly', () => {
    // Test the internal sortQueueByPriority method
    // We need to access private method, so we use type assertion
    const privateQueue = queue as any;
    
    // Add items with different priorities
    privateQueue.queue.push(
      { priority: RequestPriority.LOW, timestamp: 1000 },
      { priority: RequestPriority.HIGH, timestamp: 1001 },
      { priority: RequestPriority.MEDIUM, timestamp: 1002 }
    );
    
    privateQueue.sortQueueByPriority();
    
    // Should be sorted: HIGH, MEDIUM, LOW
    expect(privateQueue.queue[0].priority).toBe(RequestPriority.HIGH);
    expect(privateQueue.queue[1].priority).toBe(RequestPriority.MEDIUM);
    expect(privateQueue.queue[2].priority).toBe(RequestPriority.LOW);
  });

  test('configureBatching enables and disables batching', () => {
    expect(queue.getStats().batchingEnabled).toBe(false);
    
    queue.configureBatching(true, 5, 1000);
    expect(queue.getStats().batchingEnabled).toBe(true);
    expect(queue.getStats().batchSize).toBe(5);
    expect(queue.getStats().batchInterval).toBe(1000);
    
    queue.configureBatching(false);
    expect(queue.getStats().batchingEnabled).toBe(false);
  });

  test('pause and resume work correctly', () => {
    expect(queue.getStats().isPaused).toBe(false);
    
    queue.pause();
    expect(queue.getStats().isPaused).toBe(true);
    
    queue.resume();
    expect(queue.getStats().isPaused).toBe(false);
  });

  test('getStats returns correct statistics', () => {
    const stats = queue.getStats();
    expect(stats.queueLength).toBe(0);
    expect(stats.isProcessing).toBe(false);
    expect(stats.isPaused).toBe(false);
    expect(stats.batchingEnabled).toBe(false);
    expect(stats.priorityBreakdown).toEqual({ high: 0, medium: 0, low: 0 });
  });
});