import type { BankAccount, Transaction } from '@/mock-db/types';
import { renderWithSession } from '@/test-util/renderWithSession';
import {
  screen,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BankAccountsCard from '../bank-accounts/BankAccountsCard';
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

// Fake API: POST adds a transaction to the list that GET returns
let accounts: BankAccount[];
let transactions: Transaction[];
let postFails: boolean;
const EXTERNAL_IBAN = ibanOf(7);
const fetchMock = jest.fn();

beforeEach(() => {
  accounts = [
    account(1, 'Savings', 'EUR', 500),
    account(2, 'Travel', 'USD', 100),
  ];
  transactions = [];
  postFails = false;
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    const ok = (body: unknown) => ({ ok: true, json: async () => body });
    if (init?.method === 'POST') {
      if (postFails) return { ok: false, status: 500 };
      const values = JSON.parse(String(init.body));
      const knownIbans = [...accounts.map(({ iban }) => iban), EXTERNAL_IBAN];
      if (!knownIbans.includes(values.destinationAccountIBAN)) {
        return { ok: false, status: 404 };
      }
      const created = {
        id: 99,
        currency: 'EUR',
        date: '2026-12-15T12:00:00.000Z',
        ...values,
      };
      transactions.push(created);
      return ok(created);
    }
    return ok(url.startsWith('/api/accounts') ? [...accounts] : transactions);
  });
  global.fetch = fetchMock;
});

const postCalls = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

describe('CreateTransferDialog', () => {
  // Rendered through the card, to cover the refresh of the list as well
  async function openDialog() {
    const user = userEvent.setup();
    renderWithSession(<TransfersCard />);
    await screen.findByText('No fund transfers');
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
      originAccountIBAN: ibanOf(1),
      destinationAccountIBAN: ibanOf(2),
      amount: 100,
      reference: 'Rent',
      externalTransfer: false,
    });
  });

  it('cannot be submitted twice while the dialog closes after a success', async () => {
    const { user, dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    const submitButton = dialog.getByRole('button', {
      name: /transfer funds/i,
    });
    await submit();

    await screen.findByText('Transfer completed');
    // still mounted, as MUI plays an exit transition
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
    expect(postCalls()).toHaveLength(1);

    // and it is enabled again for the next transfer
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    await user.click(screen.getByRole('button', { name: /create transfer/i }));
    await screen.findByRole('combobox', { name: /from account/i });
    expect(
      await screen.findByRole('button', { name: /transfer funds/i }),
    ).toBeEnabled();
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
      originAccountIBAN: ibanOf(1),
      destinationAccountIBAN: EXTERNAL_IBAN,
      amount: 100,
      reference: '', // optional, left empty
      externalTransfer: true,
    });
  });

  it('can be cancelled from the error message', async () => {
    postFails = true;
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
    renderWithSession(<BankAccountsCard />);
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
    renderWithSession(<TransfersCard />, { loggedIn: false });
    expect(
      screen.getByRole('button', { name: /create transfer/i }),
    ).toBeDisabled();
  });
});
