import type { BankAccount, Transaction } from '@/lib/mock-db/types';
import { AuthSessionProvider } from '@/util/auth';
import { STORAGE_KEYS } from '@/util/storage';
import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BankAccountsCard from '../bank-accounts/BankAccountsCard';
import TransfersCard from './TransfersCard';

// Next's router is not available outside the app
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const account = (
  id: number,
  name: string,
  currency: string,
  balance: number,
): BankAccount => ({ id, ownerId: 12, name, currency, balance, iban: '' });

const transaction = (
  id: number,
  originAccount: number,
  destinationAccount: number,
  day: number,
): Transaction => ({
  id,
  originAccount,
  destinationAccount,
  date: `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`,
  amount: id * 10,
  currency: 'EUR',
  reference: `Ref ${id}`,
  destinationIban: `DK${String(destinationAccount).padStart(16, '0')}`,
});

// Fake API: POST adds a transaction to the list that GET returns
let accounts: BankAccount[];
let transactions: Transaction[];
let failing: 'none' | 'get' | 'post';
const EXTERNAL_IBAN = 'DK0000000000000007';
const fetchMock = jest.fn();

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEYS.USER_ID, '12');
  accounts = [
    account(1, 'Savings', 'EUR', 500),
    account(2, 'Travel', 'USD', 100),
  ];
  transactions = [];
  failing = 'none';
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    const ok = (body: unknown) => ({ ok: true, json: async () => body });
    if (init?.method === 'POST') {
      if (failing === 'post') return { ok: false, status: 500 };
      const { destinationIban, ...values } = JSON.parse(String(init.body));
      if (destinationIban && destinationIban !== EXTERNAL_IBAN) {
        return { ok: false, status: 404 };
      }
      const created = {
        id: 99,
        destinationAccount: 7,
        destinationIban: EXTERNAL_IBAN,
        currency: 'EUR',
        date: '2026-12-15T12:00:00.000Z',
        ...values,
      };
      transactions.push(created);
      return ok(created);
    }
    if (failing === 'get') return { ok: false, status: 500 };
    if (url === '/api/accounts?ownerId=12') return ok([...accounts]);
    const accountId = Number(url.split('/api/transactions?accountId=')[1]);
    return ok(
      transactions.filter(
        (t) =>
          t.originAccount === accountId || t.destinationAccount === accountId,
      ),
    );
  });
  global.fetch = fetchMock;
});

const postCalls = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

const renderCard = () =>
  render(
    <AuthSessionProvider>
      <TransfersCard />
    </AuthSessionProvider>,
  );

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
      ['Dec 6', 'Account 7', 'Savings', 'Ref 3', '€30.00'],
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
    failing = 'get';
    renderCard();
    expect(await screen.findByText('Error')).toBeVisible();
  });
});

describe('CreateTransferDialog', () => {
  // Rendered through the card, to cover the refresh of the list as well
  async function openDialog() {
    const user = userEvent.setup();
    renderCard();
    await screen.findByText('No transactions');
    await user.click(screen.getByRole('button', { name: /create transfer/i }));
    const dialog = within(
      screen.getByRole('dialog', { name: /transfer funds/i }),
    );
    const select = async (label: RegExp, option: RegExp) => {
      await user.click(await dialog.findByRole('combobox', { name: label }));
      await user.click(screen.getByRole('option', { name: option }));
    };
    const submit = () =>
      user.click(dialog.getByRole('button', { name: /transfer funds/i }));
    const fillValidForm = async () => {
      await select(/from account/i, /savings/i);
      await select(/to account/i, /travel/i);
      await user.type(dialog.getByLabelText(/amount/i), '100');
    };
    return { user, dialog, select, submit, fillValidForm };
  }

  it('makes the transfer, closes with a success message and refreshes the list', async () => {
    const { user, dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    await user.type(dialog.getByLabelText(/reference/i), 'Rent');

    expect(dialog.getByLabelText(/amount \(EUR\)/i)).toHaveValue(100);
    expect(dialog.getByText('$108.70')).toBeVisible();
    expect(dialog.getByText(/1 EUR = 1.087 USD/)).toBeVisible();

    await submit();
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(await screen.findByRole('cell', { name: '€100.00' })).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Rent' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Transfer completed');

    expect(postCalls()).toHaveLength(1);
    const [url, init] = postCalls()[0];
    expect(url).toBe('/api/transfers');
    expect(JSON.parse(init.body)).toEqual({
      originAccount: 1,
      destinationAccount: 2,
      amount: 100,
      reference: 'Rent',
    });
  });

  it('shows the errors and calls no API when submitting an empty form', async () => {
    const { dialog, submit } = await openDialog();
    await dialog.findByRole('combobox', { name: /from account/i });
    await submit();

    expect(dialog.getByText('From account is required')).toBeVisible();
    expect(dialog.getByText('To account is required')).toBeVisible();
    expect(dialog.getByText('Amount is required')).toBeVisible();
    expect(postCalls()).toHaveLength(0);
  });

  it('rejects transferring to the same account', async () => {
    const { dialog, select } = await openDialog();
    await select(/from account/i, /savings/i);
    await select(/to account/i, /savings/i);
    expect(dialog.getByText(/choose a different account/i)).toBeVisible();
  });

  it.each([
    ['0', 'Amount must be greater than 0'],
    ['1.005', 'Amount can have at most 2 decimals'],
    ['500.01', 'Amount exceeds the balance of the account'],
  ])('rejects an amount of %s', async (amount, message) => {
    const { user, dialog, select } = await openDialog();
    await select(/from account/i, /savings/i);
    const input = dialog.getByLabelText(/amount/i);
    await user.type(input, amount);
    expect(input).toHaveAccessibleDescription(message);
  });

  const ibanInput = () => screen.getByLabelText(/destination iban/i);

  it('asks for an IBAN only when transferring to an external account', async () => {
    const { user, dialog, select, submit } = await openDialog();
    await select(/to account/i, /travel/i);
    expect(screen.queryByLabelText(/destination iban/i)).toBeNull();

    await select(/to account/i, /external account/i);
    await submit();
    const message = 'IBAN must have between 15 and 34 characters';
    expect(ibanInput()).toHaveAccessibleDescription(message);
    await user.type(ibanInput(), 'x'.repeat(15));
    expect(dialog.queryByText(message)).toBeNull();
    await user.type(ibanInput(), 'x'.repeat(20));
    expect(ibanInput()).toHaveAccessibleDescription(message);
  });

  it('allows to correct an unknown IBAN and try again', async () => {
    const { user, dialog, select, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    await select(/to account/i, /external account/i);
    await user.type(ibanInput(), 'DK9999999999999999');
    await submit();

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      /could not find the destination account/i,
    );
    expect(dialog.queryByLabelText(/amount/i)).toBeNull();
    const tryAgain = dialog.getByRole('button', { name: /try again/i });
    await user.click(tryAgain);
    // if the element was reused as the submit button, browsers would submit the form again
    expect(tryAgain).not.toBeInTheDocument();

    // the form keeps its values
    expect(dialog.getByLabelText(/amount/i)).toHaveValue(100);
    expect(ibanInput()).toHaveValue('DK9999999999999999');
    await user.clear(ibanInput());
    await user.type(ibanInput(), 'DK00 0000 0000 0000 07');
    await submit();

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(
      await screen.findByRole('cell', { name: EXTERNAL_IBAN }),
    ).toBeVisible();
    expect(JSON.parse(postCalls()[1][1].body)).toEqual({
      originAccount: 1,
      destinationIban: EXTERNAL_IBAN,
      amount: 100,
      reference: '', // optional, left empty
    });
  });

  it('can be cancelled from the error message', async () => {
    failing = 'post';
    const { user, dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    await submit();

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'The transfer could not be completed.',
    );
    await user.click(dialog.getByRole('button', { name: /cancel/i }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(screen.queryByText('Transfer completed')).toBeNull();
  });

  it('refreshes the balances in the accounts card', async () => {
    render(
      <AuthSessionProvider>
        <BankAccountsCard />
      </AuthSessionProvider>,
    );
    expect(await screen.findByRole('cell', { name: '€500.00' })).toBeVisible();
    const { submit, fillValidForm } = await openDialog();
    await fillValidForm();
    accounts = [{ ...accounts[0], balance: 400 }, accounts[1]];
    await submit();
    expect(await screen.findByRole('cell', { name: '€400.00' })).toBeVisible();
  });

  it('offers accounts that were created after the card loaded', async () => {
    accounts = [];
    const { user, dialog } = await openDialog();
    expect(await dialog.findByText(/need a bank account/i)).toBeVisible();
    expect(
      dialog.getByRole('button', { name: /transfer funds/i }),
    ).toBeDisabled();
    await user.click(dialog.getByRole('button', { name: /cancel/i }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

    accounts = [account(3, 'Holiday', 'GBP', 10)];
    await user.click(screen.getByRole('button', { name: /create transfer/i }));
    await user.click(
      await screen.findByRole('combobox', { name: /to account/i }),
    );
    expect(screen.getByRole('option', { name: /holiday/i })).toBeVisible();
  });

  it('cannot be opened without a logged in user', () => {
    localStorage.clear();
    renderCard();
    expect(
      screen.getByRole('button', { name: /create transfer/i }),
    ).toBeDisabled();
  });
});
