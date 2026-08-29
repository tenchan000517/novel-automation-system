import { LocalStorageProvider } from '@/lib/storage/local-storage';
import { LocalStorageOptions } from '@/lib/storage/types';
import { join } from 'path';
import { tmpdir } from 'os';
import { promises as fs } from 'fs';

describe('LocalStorageProvider', () => {
  let storage: LocalStorageProvider;
  const testDir = join(tmpdir(), 'novel-automation-system-test-' + Date.now());

  beforeEach(() => {
    storage = new LocalStorageProvider({ baseDir: testDir });
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (_) {}
  });

  test('should write and read a file', async () => {
    const filePath = 'test/hello.txt';
    const content = 'Hello, World!';

    await storage.writeFile(filePath, content);
    const readContent = await storage.readFile(filePath);
    expect(readContent).toBe(content);
  });

  test('should report file existence', async () => {
    const filePath = 'test/exist.txt';
    await storage.writeFile(filePath, 'content');
    const exists = await storage.fileExists(filePath);
    expect(exists).toBe(true);
    const notExists = await storage.fileExists('test/not-exist.txt');
    expect(notExists).toBe(false);
  });
});