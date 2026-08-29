import { validate } from '@/lib/validation/validate-config';
import { z } from 'zod';

describe('validation', () => {
  const schema = z.object({
    name: z.string(),
    age: z.number().int().nonnegative(),
  });

  test('valid data passes', () => {
    const data = { name: 'Test', age: 25 };
    const result = validate(schema, data);
    expect(result).toEqual(data);
  });

  test('invalid data throws', () => {
    const data = { name: 123, age: -5 };
    expect(() => validate(schema, data)).toThrow();
  });

  test('error message includes details', () => {
    const schema = z.object({
      required: z.string()
    });
    try {
      validate(schema, {});
    } catch (e) {
      expect(String(e)).toContain('Configuration validation failed');
      expect(String(e)).toContain('required');
    }
  });
});