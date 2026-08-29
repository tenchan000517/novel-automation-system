import { LocalStorageProvider } from '@/lib/storage/local-storage';
import { LocalStorageOptions } from '@/lib/storage/types';
import { join, tmpdir } from 'path';
import { promises as fs } from 'fs';

describe('Storage flow integration', () => {
  let storage: LocalStorageProvider;
  const testDir = join(tmpdir(), 'novel-automation-system-integration-test-' + Date.now());

  beforeEach(() => {
    storage = new LocalStorageProvider({ baseDir: testDir });
  });

  afterEach(async () => {
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (_) {}
  });

  test('write then read then exists', async () => {
    const filePath = 'chapter/1.txt';
    const content = 'Chapter one content';

    await storage.writeFile(filePath, content);
    const read = await storage.readFile(filePath);
    expect(read).toBe(content);

    const exists = await storage.fileExists(filePath);
    expect(exists).toBe(true);
  });
});