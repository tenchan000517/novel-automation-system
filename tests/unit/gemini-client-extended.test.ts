import { GeminiClient } from '@/lib/generation/gemini-client';

describe('GeminiClient Extended Tests', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, GEMINI_API_KEY: 'test-api-key' };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('環境変数が正しく設定されている場合に初期化できる', () => {
    const client = new GeminiClient();
    const info = client.getModelInfo();

    expect(info).toBeDefined();
    expect(info.defaultModel).toBe('gemini-2.0-flash-lite');
    expect(info.maxRetries).toBe(3);
  });

  test('APIキー未設定時はコンストラクタでエラーを投げる', () => {
    delete process.env.GEMINI_API_KEY;
    expect(() => new GeminiClient()).toThrow('GEMINI_API_KEY is required');
  });

  test('用途別モデルマッピングを設定・反映できる', () => {
    const client = new GeminiClient();
    client.setModelMap({
      content: 'gemini-2.0-flash',
      analysis: 'gemini-2.0-pro',
    });

    const info = client.getModelInfo();
    expect(info.modelMap.content).toBe('gemini-2.0-flash');
    expect(info.modelMap.analysis).toBe('gemini-2.0-pro');
  });

  test('空のプロンプトを渡した場合はエラーを投げる', async () => {
    const client = new GeminiClient();
    await expect(client.generateText('')).rejects.toThrow('Empty prompt provided');
    await expect(client.generateText('   ')).rejects.toThrow('Empty prompt provided');
  });
});
