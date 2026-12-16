import type { BankAccount, Transaction } from '@/mock-db/types';
import { renderWithSession } from '@/test-util/renderWithSession';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransfersCard from './TransfersCard';

const ibanOf = (accountId: number) =>
  `DK${String(accountId).padStart(16, '0')}`;

const account = (
  id: number,
  name: string,
  currency: string,
  balance: number,
): BankAccount => ({
  id,
  ownerId: 12,
  name,
  currency,
  balance,
  iban: ibanOf(id),
});

const transaction = (
  id: number,
  originId: number,
  destinationId: number,
  day: number,
): Transaction => ({
  id,
  originAccountIBAN: ibanOf(originId),
  destinationAccountIBAN: ibanOf(destinationId),
  date: `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`,
  amount: id * 10,
  currency: 'EUR',
  reference: `Ref ${id}`,
  externalTransfer: originId === 7 || destinationId === 7,
});

let transactions: Transaction[];
let getFails: boolean;
const EXTERNAL_IBAN = ibanOf(7);

beforeEach(() => {
  const accounts = [
    account(1, 'Savings', 'EUR', 500),
    account(2, 'Travel', 'USD', 100),
  ];
  transactions = [];
  getFails = false;
  global.fetch = jest.fn(async (url: string) => {
    if (getFails) return { ok: false, status: 500 };
    const ok = (body: unknown) => ({ ok: true, json: async () => body });
    if (url === '/api/accounts?ownerId=12') return ok(accounts);
    const iban = url.split('/api/transactions?accountIBAN=')[1];
    return ok(
      transactions.filter(
        (t) =>
          t.originAccountIBAN === iban || t.destinationAccountIBAN === iban,
      ),
    );
  }) as jest.Mock;
});

const renderCard = () => renderWithSession(<TransfersCard />);

const rowTexts = () =>
  screen
    .getAllByRole('row')
    .slice(1) // header
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    );

describe('TransfersCard', () => {
  it('lists the latest 5 transactions, newest first and without duplicates', async () => {
    transactions = [
      transaction(1, 1, 2, 1),
      transaction(2, 1, 2, 2), // between own accounts: returned for both
      transaction(3, 7, 1, 6), // from an account of someone else
      transaction(4, 1, 7, 4), // to an account of someone else
      transaction(5, 2, 1, 5),
      transaction(6, 1, 2, 3),
    ];
    renderCard();

    await screen.findByRole('table', { name: 'Latest transactions' });
    expect(rowTexts()).toEqual([
      ['Dec 6', EXTERNAL_IBAN, 'Savings', 'Ref 3', '€30.00'],
      ['Dec 5', 'Travel', 'Savings', 'Ref 5', '€50.00'],
      ['Dec 4', 'Savings', EXTERNAL_IBAN, 'Ref 4', '€40.00'],
      ['Dec 3', 'Savings', 'Travel', 'Ref 6', '€60.00'],
      ['Dec 2', 'Savings', 'Travel', 'Ref 2', '€20.00'],
    ]);
  });

  it('toggles between the latest 5 and all transactions', async () => {
    transactions = [1, 2, 3, 4, 5, 6, 7].map((n) => transaction(n, 1, 2, n));
    const user = userEvent.setup();
    renderCard();
    const references = () => rowTexts().map((cells) => cells[3]);
    const latest = ['Ref 7', 'Ref 6', 'Ref 5', 'Ref 4', 'Ref 3'];

    const seeAll = await screen.findByRole('button', { name: /see all/i });
    expect(references()).toEqual(latest);

    await user.click(seeAll);
    expect(references()).toEqual([...latest, 'Ref 2', 'Ref 1']);
    expect(screen.queryByRole('button', { name: /see all/i })).toBeNull();

    await user.click(screen.getByRole('button', { name: /show less/i }));
    expect(references()).toEqual(latest);
    expect(screen.getByRole('button', { name: /see all/i })).toBeVisible();
  });

  it('has no toggle when there are only 5 transactions', async () => {
    transactions = [1, 2, 3, 4, 5].map((n) => transaction(n, 1, 2, n));
    renderCard();
    await screen.findByRole('table', { name: 'Latest transactions' });
    expect(rowTexts()).toHaveLength(5);
    expect(
      screen.queryByRole('button', { name: /see all|show less/i }),
    ).toBeNull();
  });

  it('shows an error when the transactions cannot be loaded', async () => {
    getFails = true;
    renderCard();
    expect(await screen.findByText('Error loading data')).toBeVisible();
  });
});
