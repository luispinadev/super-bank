/**
 * Tiny JSON-file "database" for the mock API.
 *
 * - Seed data lives in `src/mock-db/seed.json` (committed).
 * - Runtime data lives in `.mock-db/db.json` (git-ignored, override with
 *   MOCK_DB_PATH). It is created from the seed on first access.
 * - Writes are serialized through a promise queue and written atomically
 *   (tmp file + rename).
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import seed from '@/mock-db/seed.json';
import type { Collection, Db, Entity, Id } from './types';

const DB_PATH = path.resolve(
  process.env.MOCK_DB_PATH ?? path.join(process.cwd(), '.mock-db', 'db.json'),
);

const clone = <T>(value: T): T => structuredClone(value);

async function writeDb(db: Db): Promise<void> {
  await mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2));
  await rename(tmp, DB_PATH);
}

export async function readDb(): Promise<Db> {
  try {
    const db = JSON.parse(await readFile(DB_PATH, 'utf8')) as Db;
    // optional when creating, and missing in files written before the field existed
    for (const transaction of db.transactions) transaction.reference ??= '';
    return db;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    const db = clone(seed) as Db;
    await writeDb(db);
    return db;
  }
}

// All mutations go through this queue so concurrent requests don't clobber
// each other's writes.
let queue: Promise<unknown> = Promise.resolve();

export function mutate<T>(fn: (db: Db) => T): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDb();
    const result = fn(db);
    await writeDb(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function resetDb(): Promise<Db> {
  return mutate((db) => Object.assign(db, clone(seed) as Db));
}

type Filters = Record<string, string>;

export async function list(collection: Collection, filters: Filters = {}) {
  const db = await readDb();
  const items: Entity[] =
    collection === 'transactions'
      ? db.transactions.map((transaction) => ({
          ...transaction,
          destinationIban: db.accounts.find(
            ({ id }) => id === transaction.destinationAccount,
          )?.iban,
        }))
      : db[collection];
  const { accountId, ...rest } = filters;
  return items.filter((item) => {
    const record = item as unknown as Record<string, unknown>;
    if (
      accountId !== undefined &&
      collection === 'transactions' &&
      String(record.originAccount) !== accountId &&
      String(record.destinationAccount) !== accountId
    ) {
      return false;
    }
    return Object.entries(rest).every(
      ([key, value]) => String(record[key]) === value,
    );
  });
}

export async function get(collection: Collection, id: Id) {
  return (await readDb())[collection].find((item) => item.id === id);
}

export function create(collection: Collection, data: Record<string, unknown>) {
  return mutate((db) => {
    const items = db[collection] as Entity[];
    const id = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const entity = { id, ...data } as Entity;
    items.push(entity);
    return entity;
  });
}

export function update(
  collection: Collection,
  id: Id,
  data: Record<string, unknown>,
  { merge }: { merge: boolean },
) {
  return mutate((db) => {
    const items = db[collection] as Entity[];
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    const entity = (
      merge ? { ...items[index], ...data, id } : { ...data, id }
    ) as Entity;
    items[index] = entity;
    return entity;
  });
}

export function remove(collection: Collection, id: Id) {
  return mutate((db) => {
    const items = db[collection] as Entity[];
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    return items.splice(index, 1)[0];
  });
}
