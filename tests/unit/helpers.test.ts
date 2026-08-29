import { sleep, truncateText, chunkArray, retry } from '@/lib/utils/helpers';

describe('helpers', () => {
  test('sleep resolves after given ms', async () => {
    const start = Date.now();
    await sleep(10);
    const end = Date.now();
    expect(end - start).toBeGreaterThanOrEqual(10);
  });

  test('truncateText cuts text and adds suffix', () => {
    const text = 'Hello world';
    expect(truncateText(text, 5)).toBe('Hello...');
    expect(truncateText(text, 20)).toBe('Hello world');
  });

  test('chunkArray splits array into chunks', () => {
    const arr = [1,2,3,4,5];
    expect(chunkArray(arr, 2)).toEqual([[1,2],[3,4],[5]]);
    expect(chunkArray(arr, 10)).toEqual([[1,2,3,4,5]]);
    expect(chunkArray([], 3)).toEqual([]);
  });

  test('retry retries until success', async () => {
    let attempts = 0;
    const fn = () => {
      attempts++;
      if (attempts < 3) {
        throw new Error('fail');
      }
      return 'success';
    };
    const result = await retry(fn, 5, 10, 1);
    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });

  test('retry throws after max retries', async () => {
    const fn = () => {
      throw new Error('always fail');
    };
    await expect(retry(fn, 2, 10, 1)).rejects.toThrow('always fail');
  });
});