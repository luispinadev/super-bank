/** @jest-environment node */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The store reads this path when it is imported, hence the dynamic imports below
const dir = mkdtempSync(path.join(tmpdir(), 'mock-db-'));
process.env.MOCK_DB_PATH = path.join(dir, 'db.json');
afterAll(() => rmSync(dir, { recursive: true }));

const load = async () => ({
  ...(await import('./store')),
  ...(await import('./transfers')),
});

const balances = async () => {
  const { readDb } = await load();
  return (await readDb()).accounts.map(({ balance }) => balance);
};

beforeEach(async () => {
  await (await load()).resetDb();
});

describe('createTransfer', () => {
  it('moves and converts the money, and stores the transaction', async () => {
    const { createTransfer, list } = await load();
    const transaction = await createTransfer({
      originAccount: 1, // EUR
      destinationAccount: 2, // USD
      amount: 100,
    });

    expect(await balances()).toEqual([12400.5, 3308.7, 870.25]);
    expect(transaction).toMatchObject({ id: 4, amount: 100, currency: 'EUR' });
    expect((await list('transactions')).at(-1)).toEqual({
      ...transaction,
      destinationIban: 'DK3200400440116244',
    });
  });

  it('finds the destination by IBAN, ignoring spaces and case', async () => {
    const { createTransfer } = await load();
    const transaction = await createTransfer({
      originAccount: 1,
      destinationIban: 'gb29 NWBK 6016 1331 9268 19',
      amount: 1,
    });
    expect(transaction.destinationAccount).toBe(3);
  });

  it.each([
    ['an unknown IBAN', 404, { destinationIban: 'DK9999999999999999' }, 1],
    ['the origin account', 422, { destinationIban: 'DK5000400440116243' }, 1],
    ['more than the balance', 422, { destinationAccount: 2 }, 99999],
    ['a negative amount', 422, { destinationAccount: 2 }, -1],
  ])(
    'rejects %s and changes nothing',
    async (_, status, destination, amount) => {
      const { createTransfer, readDb } = await load();
      const before = await readDb();
      await expect(
        createTransfer({ originAccount: 1, amount, ...destination }),
      ).rejects.toMatchObject({ status });
      expect(await readDb()).toEqual(before);
    },
  );
});
