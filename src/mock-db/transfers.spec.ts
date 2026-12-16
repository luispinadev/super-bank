/** @jest-environment node */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The store reads this path when it is imported, hence the dynamic imports below
const dir = mkdtempSync(path.join(tmpdir(), 'mock-db-'));
process.env.MOCK_DB_PATH = path.join(dir, 'db.json');
afterAll(() => rmSync(dir, { recursive: true }));

// accounts of the seed data
const EUR_IBAN = 'DK5000400440116243';
const USD_IBAN = 'DK3200400440116244';
const GBP_IBAN = 'GB29NWBK60161331926819';
const UNKNOWN_IBAN = 'DK9999999999999999';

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
      originAccountIBAN: EUR_IBAN,
      destinationAccountIBAN: USD_IBAN,
      amount: 100,
      reference: 'Rent',
      externalTransfer: false,
    });

    expect(await balances()).toEqual([12400.5, 3308.7, 870.25]);
    expect(transaction).toMatchObject({
      id: 8,
      originAccountIBAN: EUR_IBAN,
      destinationAccountIBAN: USD_IBAN,
      amount: 100,
      currency: 'EUR',
      reference: 'Rent',
      externalTransfer: false,
    });
    expect((await list('transactions')).at(-1)).toEqual(transaction);
  });

  it('defaults the reference to an empty string', async () => {
    const { create, createTransfer, list } = await load();
    const transfer = {
      originAccountIBAN: EUR_IBAN,
      destinationAccountIBAN: USD_IBAN,
      amount: 1,
      externalTransfer: false,
    };
    expect((await createTransfer(transfer)).reference).toBe('');

    // also for records stored without it
    await create('transactions', transfer);
    expect((await list('transactions')).at(-1)).toMatchObject({
      reference: '',
    });
  });

  it('stores whether the transfer is external', async () => {
    const { create, createTransfer, list } = await load();
    const transfer = {
      originAccountIBAN: EUR_IBAN,
      destinationAccountIBAN: GBP_IBAN,
      amount: 1,
    };
    await createTransfer({ ...transfer, externalTransfer: true });
    expect((await list('transactions')).at(-1)).toMatchObject({
      externalTransfer: true,
    });

    // false for records stored without it
    await create('transactions', transfer);
    expect((await list('transactions')).at(-1)).toMatchObject({
      externalTransfer: false,
    });
  });

  it('finds the accounts by IBAN, ignoring spaces and case', async () => {
    const { createTransfer } = await load();
    const transaction = await createTransfer({
      originAccountIBAN: 'dk50 0040 0440 1162 43',
      destinationAccountIBAN: 'gb29 NWBK 6016 1331 9268 19',
      amount: 1,
      externalTransfer: true,
    });
    // stored as written in the accounts
    expect(transaction).toMatchObject({
      originAccountIBAN: EUR_IBAN,
      destinationAccountIBAN: GBP_IBAN,
    });
  });

  it.each([
    ['an unknown origin', 422, UNKNOWN_IBAN, USD_IBAN, 1],
    ['an unknown destination', 404, EUR_IBAN, UNKNOWN_IBAN, 1],
    ['the origin account', 422, EUR_IBAN, EUR_IBAN, 1],
    ['more than the balance', 422, EUR_IBAN, USD_IBAN, 99999],
    ['a negative amount', 422, EUR_IBAN, USD_IBAN, -1],
    ['a fraction of a cent', 422, EUR_IBAN, USD_IBAN, 0.004],
    ['more than 2 decimals', 422, EUR_IBAN, USD_IBAN, 10.005],
  ])(
    'rejects %s and changes nothing',
    async (_, status, originAccountIBAN, destinationAccountIBAN, amount) => {
      const { createTransfer, readDb } = await load();
      const before = await readDb();
      await expect(
        createTransfer({
          originAccountIBAN,
          destinationAccountIBAN,
          amount,
          externalTransfer: false,
        }),
      ).rejects.toMatchObject({ status });
      expect(await readDb()).toEqual(before);
    },
  );
});
