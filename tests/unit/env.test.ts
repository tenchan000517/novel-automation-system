import { getNumberEnv, getStringEnv, getBooleanEnv } from '@/lib/config/env';

describe('env helper', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getNumberEnv', () => {
    test('returns fallback when env var not set', () => {
      delete process.env.TEST_NUM;
      expect(getNumberEnv('TEST_NUM', 42)).toBe(42);
    });

    test('returns parsed number when env var set', () => {
      process.env.TEST_NUM = '123';
      expect(getNumberEnv('TEST_NUM', 0)).toBe(123);
    });

    test('returns fallback when env var is not a number', () => {
      process.env.TEST_NUM = 'abc';
      expect(getNumberEnv('TEST_NUM', 99)).toBe(99);
    });
  });

  describe('getStringEnv', () => {
    test('returns fallback when env var not set', () => {
      delete process.env.TEST_STR;
      expect(getStringEnv('TEST_STR', 'default')).toBe('default');
    });

    test('returns value when env var set', () => {
      process.env.TEST_STR = 'hello';
      expect(getStringEnv('TEST_STR', 'default')).toBe('hello');
    });
  });

  describe('getBooleanEnv', () => {
    test('returns fallback when env var not set', () => {
      delete process.env.TEST_BOOL;
      expect(getBooleanEnv('TEST_BOOL', false)).toBe(false);
    });

    test('returns true for true-like values', () => {
      process.env.TEST_BOOL = 'true';
      expect(getBooleanEnv('TEST_BOOL', false)).toBe(true);
      process.env.TEST_BOOL = 'TRUE';
      expect(getBooleanEnv('TEST_BOOL', false)).toBe(true);
      process.env.TEST_BOOL = '1';
      expect(getBooleanEnv('TEST_BOOL', false)).toBe(true);
    });

    test('returns false for false-like values', () => {
      process.env.TEST_BOOL = 'false';
      expect(getBooleanEnv('TEST_BOOL', true)).toBe(false);
      process.env.TEST_BOOL = 'FALSE';
      expect(getBooleanEnv('TEST_BOOL', true)).toBe(false);
      process.env.TEST_BOOL = '0';
      expect(getBooleanEnv('TEST_BOOL', true)).toBe(false);
    });

    test('returns fallback when env var is not a boolean', () => {
      process.env.TEST_BOOL = 'yes';
      expect(getBooleanEnv('TEST_BOOL', false)).toBe(false);
    });
  });
});