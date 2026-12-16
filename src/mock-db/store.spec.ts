/** @jest-environment node */
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import seed from './seed.json';

// The store reads this path when it is imported, hence the dynamic imports below
const dir = mkdtempSync(path.join(tmpdir(), 'mock-db-'));
const dbPath = path.join(dir, 'db.json');
process.env.MOCK_DB_PATH = dbPath;

beforeEach(() => rmSync(dbPath, { force: true }));
afterAll(() => rmSync(dir, { recursive: true }));

describe('store without a database file', () => {
  it('returns the seed data to simultaneous reads', async () => {
    const { list } = await import('./store');
    const reads = Array.from({ length: 10 }, () => list('accounts'));
    expect(await Promise.all(reads)).toEqual(
      Array.from({ length: 10 }, () => seed.accounts),
    );
  });

  it('creates the file on the first change, which simultaneous reads do not undo', async () => {
    const { create, list } = await import('./store');
    await list('users');
    expect(existsSync(dbPath)).toBe(false);

    await Promise.all([
      list('users'),
      create('users', { creationDate: '2026-12-17T12:00:00.000Z' }),
      list('users'),
    ]);
    expect(existsSync(dbPath)).toBe(true);
    expect(await list('users')).toHaveLength(seed.users.length + 1);
  });
});
