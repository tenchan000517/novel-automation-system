import { APIThrottler, RequestPriority } from '@/lib/utils/api-throttle';

describe('APIThrottler extended behavior', () => {
  let throttler: APIThrottler;

  beforeEach(() => {
    // Reset singleton instance
    (APIThrottler as any).instance = null;
    throttler = APIThrottler.getInstance();
  });

  test('updateLimits changes max requests per minute', () => {
    throttler.updateLimits(5);
    expect((throttler as any).maxRequestsPerMinute).toBe(5);
  });


  test('getStats returns expected structure', () => {
    const stats = throttler.getStats();
    expect(stats).toMatchObject({
      requestsInWindow: expect.any(Number),
      maxRequestsPerMinute: expect.any(Number),
      remainingRequests: expect.any(Number),
      remainingWindowTime: expect.any(Number),
      queuedRequests: expect.any(Number),
      backoffTime: expect.any(Number),
      isPaused: expect.any(Boolean),
      isProcessing: expect.any(Boolean),
      errorCount: expect.any(Number),
      queueBreakdown: {
        high: expect.any(Number),
        medium: expect.any(Number),
        low: expect.any(Number),
      },
    });
  });

  test('getQueueStatus returns a string containing pending count', () => {
    const status = throttler.getQueueStatus();
    expect(typeof status).toBe('string');
    expect(status).toMatch(/Queue: \d+ pending/);
  });

  test('forceProcessQueue processes a queued request', async () => {
    // Force queuing by setting limit to 0
    (throttler as any).maxRequestsPerMinute = 0;

    const mockFn = jest.fn(async () => 'forced');
    const promise = throttler.throttledRequest(mockFn, RequestPriority.HIGH);

    // Allow processing
    (throttler as any).maxRequestsPerMinute = 1;
    throttler.forceProcessQueue();

    const result = await promise;
    expect(result).toBe('forced');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});
