import { NextRequest } from 'next/server';
import { requireAdminAuth } from '@/lib/utils/admin-auth';
import { AppError } from '@/lib/utils/error-handler';

describe('requireAdminAuth', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  function createMockRequest(authHeader?: string): NextRequest {
    const headers = new Headers();
    if (authHeader !== undefined) {
      headers.set('authorization', authHeader);
    }
    return {
      headers,
    } as unknown as NextRequest;
  }

  test('ADMIN_API_TOKENが未設定または16文字未満の場合は401エラー', () => {
    delete process.env.ADMIN_API_TOKEN;
    const req = createMockRequest('Bearer valid_token_123456');

    expect(() => requireAdminAuth(req)).toThrow(AppError);
    try {
      requireAdminAuth(req);
    } catch (e: any) {
      expect(e.statusCode).toBe(401);
      expect(e.code).toBe('UNAUTHORIZED');
    }
  });

  test('Authorizationヘッダーが存在しない場合は401エラー', () => {
    process.env.ADMIN_API_TOKEN = 'secret_admin_token_1234567890';
    const req = createMockRequest();

    expect(() => requireAdminAuth(req)).toThrow(AppError);
    try {
      requireAdminAuth(req);
    } catch (e: any) {
      expect(e.statusCode).toBe(401);
    }
  });

  test('Authorizationヘッダーのフォーマットが不正な場合は401エラー', () => {
    process.env.ADMIN_API_TOKEN = 'secret_admin_token_1234567890';
    const req = createMockRequest('Basic dXNlcjpwYXNz');

    expect(() => requireAdminAuth(req)).toThrow(AppError);
    try {
      requireAdminAuth(req);
    } catch (e: any) {
      expect(e.statusCode).toBe(401);
    }
  });

  test('トークンが一致しない場合は403エラー', () => {
    process.env.ADMIN_API_TOKEN = 'secret_admin_token_1234567890';
    const req = createMockRequest('Bearer invalid_token_1234567890');

    expect(() => requireAdminAuth(req)).toThrow(AppError);
    try {
      requireAdminAuth(req);
    } catch (e: any) {
      expect(e.statusCode).toBe(403);
      expect(e.code).toBe('FORBIDDEN');
    }
  });

  test('正しいBearerトークンの場合は認証成功', () => {
    const token = 'secret_admin_token_1234567890';
    process.env.ADMIN_API_TOKEN = token;
    const req = createMockRequest(`Bearer ${token}`);

    const result = requireAdminAuth(req);
    expect(result).toBeDefined();
    expect(result.principal).toBe('admin');
  });
});
