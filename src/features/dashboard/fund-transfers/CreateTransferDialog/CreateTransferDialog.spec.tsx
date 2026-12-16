import BankAccountsCard from '@/features/dashboard/bank-accounts/BankAccountsCard';
import type { BankAccount, Transaction } from '@/mock-db/types';
import { bankAccount, ibanOf } from '@/test-util/bankAccount';
import { renderWithSession } from '@/test-util/renderWithSession';
import { screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import TransfersCard from '../TransfersCard';

// Fake API: POST adds a transaction to the list that GET returns
let accounts: BankAccount[];
let transactions: Transaction[];
let postFails: boolean;
const EXTERNAL_IBAN = ibanOf(7);
const fetchMock = jest.fn();
let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  accounts = [
    bankAccount(1, 'Savings', 'EUR', 500),
    bankAccount(2, 'Travel', 'USD', 100),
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
const postedTransfers = () =>
  postCalls().map(([, init]) => JSON.parse(init.body));

// The rest of the page is hidden from these queries by role while the dialog is open
const button = (name: RegExp) => screen.getByRole('button', { name });
const input = (label: RegExp) => screen.getByLabelText(label);
const click = (name: RegExp) => user.click(button(name));

const openDialog = () => click(/create transfer/i);
const dialogClosed = () =>
  waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

async function select(label: RegExp, option: RegExp) {
  await user.click(await screen.findByRole('combobox', { name: label }));
  await user.click(screen.getByRole('option', { name: option }));
}

async function confirmAccount(option: RegExp) {
  await select(/from account/i, option);
  await click(/confirm selection/i);
}

async function fillValidForm() {
  await confirmAccount(/savings/i);
  await select(/to account/i, /travel/i);
  await user.type(input(/amount/i), '100');
}

const submit = () => click(/transfer funds/i);

describe('CreateTransferDialog', () => {
  // Rendered through the card, to cover the refresh of the list as well
  async function renderAndOpen() {
    renderWithSession(<TransfersCard />);
    await screen.findByText('No fund transfers');
    await openDialog();
  }

  it('makes the transfer, closes with a success message and refreshes the list', async () => {
    await renderAndOpen();
    await fillValidForm();
    await user.type(input(/reference/i), 'Rent');

    expect(input(/amount \(EUR\)/i)).toHaveValue(100);
    expect(screen.getByText('$108.70')).toBeVisible();
    expect(screen.getByText(/1 EUR = 1.087 USD/)).toBeVisible();

    await submit();
    await dialogClosed();
    expect(await screen.findByRole('cell', { name: '€100.00' })).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Rent' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Transfer completed');

    expect(postCalls()[0][0]).toBe('/api/transfers');
    expect(postedTransfers()).toEqual([
      {
        originAccountIBAN: ibanOf(1),
        destinationAccountIBAN: ibanOf(2),
        amount: 100,
        reference: 'Rent',
        externalTransfer: false,
      },
    ]);
  });

  it('cannot be submitted twice while the dialog closes after a success', async () => {
    await renderAndOpen();
    await fillValidForm();
    const submitButton = button(/transfer funds/i);
    await submit();

    await screen.findByText('Transfer completed');
    // still mounted, as MUI plays an exit transition
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
    expect(postCalls()).toHaveLength(1);

    // and it is enabled again for the next transfer, which starts at step 1
    await dialogClosed();
    await openDialog();
    await confirmAccount(/savings/i);
    expect(button(/transfer funds/i)).toBeEnabled();
  });

  it('asks for the account to transfer from first, and shows its details', async () => {
    await renderAndOpen();
    await screen.findByRole('combobox', { name: /from account/i });
    expect(button(/confirm selection/i)).toBeDisabled();
    expect(screen.queryByLabelText(/to account|amount/i)).toBeNull();
    expect(
      screen.queryByRole('button', { name: /transfer funds/i }),
    ).toBeNull();

    await select(/from account/i, /savings/i);
    expect(screen.getByText('Savings')).toBeVisible();
    expect(screen.getByText(ibanOf(1))).toBeVisible();
    expect(screen.getByText('Balance: €500.00')).toBeVisible();

    await click(/confirm selection/i);
    // the account is fixed now, but still shown
    expect(screen.queryByLabelText(/from account/i)).toBeNull();
    expect(screen.getByText(ibanOf(1))).toBeVisible();
    expect(screen.queryByRole('button', { name: /cancel/i })).toBeNull();

    // and it can't be the destination
    await user.click(screen.getByRole('combobox', { name: /to account/i }));
    const option = (name: RegExp) => screen.getByRole('option', { name });
    expect(option(/savings/i)).toHaveAttribute('aria-disabled', 'true');
    expect(option(/travel/i)).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('resets the form when going back, and checks the balance of the new account', async () => {
    await renderAndOpen();
    await fillValidForm();
    await user.type(input(/reference/i), 'Rent');

    await click(/back/i);
    // the selection is kept
    expect(
      screen.getByRole('combobox', { name: /from account/i }),
    ).toHaveTextContent(/savings/i);

    await confirmAccount(/travel/i);
    expect(
      screen.getByRole('combobox', { name: /to account/i }),
    ).not.toHaveTextContent(/travel/i);
    expect(input(/reference/i)).toHaveValue('');
    const amount = input(/amount \(USD\)/i);
    expect(amount).toHaveValue(null);

    await user.type(amount, '300'); // Savings has enough for it, Travel doesn't
    expect(amount).toHaveAccessibleDescription(
      'Amount exceeds the balance of the account',
    );
  });

  it('shows the errors and calls no API when submitting an empty form', async () => {
    await renderAndOpen();
    await confirmAccount(/savings/i);
    await submit();

    expect(screen.getByText('To account is required')).toBeVisible();
    expect(screen.getByText('Amount is required')).toBeVisible();
    expect(postCalls()).toHaveLength(0);
  });

  it.each([
    ['0', 'Amount must be greater than 0'],
    ['1.005', 'Amount can have at most 2 decimals'],
    ['500.01', 'Amount exceeds the balance of the account'],
  ])('rejects an amount of %s', async (amount, message) => {
    await renderAndOpen();
    await confirmAccount(/savings/i);
    await user.type(input(/amount/i), amount);
    expect(input(/amount/i)).toHaveAccessibleDescription(message);
  });

  it('asks for an IBAN only when transferring to an external account', async () => {
    await renderAndOpen();
    await confirmAccount(/savings/i);
    await select(/to account/i, /travel/i);
    expect(screen.queryByLabelText(/destination iban/i)).toBeNull();

    await select(/to account/i, /external account/i);
    await submit();
    const iban = input(/destination iban/i);
    const message = 'IBAN must have between 15 and 34 characters';
    expect(iban).toHaveAccessibleDescription(message);
    await user.type(iban, 'x'.repeat(15));
    expect(iban).not.toHaveAccessibleDescription();
    await user.type(iban, 'x'.repeat(20));
    expect(iban).toHaveAccessibleDescription(message);
  });

  it.each([
    ['as displayed', ibanOf(1)],
    ['with spaces and in lower case', 'dk00 0000 0000 0000 01'],
  ])(
    'rejects the IBAN of the account to transfer from, %s',
    async (_, originIban) => {
      await renderAndOpen();
      await fillValidForm();
      await select(/to account/i, /external account/i);
      const iban = input(/destination iban/i);
      await user.type(iban, originIban);
      await submit();

      expect(iban).toHaveAccessibleDescription(
        'This is the account you are transferring from. Enter a different IBAN',
      );
      expect(postCalls()).toHaveLength(0);
    },
  );

  it('allows to correct an unknown IBAN and try again', async () => {
    await renderAndOpen();
    await fillValidForm();
    await select(/to account/i, /external account/i);
    await user.type(input(/destination iban/i), 'DK9999999999999999');
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not find the destination account/i,
    );
    expect(screen.queryByLabelText(/amount/i)).toBeNull();
    const tryAgain = button(/try again/i);
    await user.click(tryAgain);
    // if the element was reused as the submit button, browsers would submit the form again
    expect(tryAgain).not.toBeInTheDocument();

    // the form keeps its values
    expect(input(/amount/i)).toHaveValue(100);
    const iban = input(/destination iban/i);
    expect(iban).toHaveValue('DK9999999999999999');
    await user.clear(iban);
    await user.type(iban, 'DK00 0000 0000 0000 07');
    await submit();

    await dialogClosed();
    expect(
      await screen.findByRole('cell', { name: EXTERNAL_IBAN }),
    ).toBeVisible();
    expect(postedTransfers()[1]).toEqual({
      originAccountIBAN: ibanOf(1),
      destinationAccountIBAN: EXTERNAL_IBAN,
      amount: 100,
      reference: '', // optional, left empty
      externalTransfer: true,
    });
  });

  it('can be cancelled from the error message', async () => {
    postFails = true;
    await renderAndOpen();
    await fillValidForm();
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The transfer could not be completed.',
    );
    // never sent again automatically, as the server may have processed it
    expect(postCalls()).toHaveLength(1);
    await click(/cancel/i);
    await dialogClosed();
    expect(screen.queryByText('Transfer completed')).toBeNull();
  });

  it('refreshes the balances in the accounts card', async () => {
    renderWithSession(
      <>
        <BankAccountsCard />
        <TransfersCard />
      </>,
    );
    expect(await screen.findByRole('cell', { name: '€500.00' })).toBeVisible();
    await openDialog();
    await fillValidForm();
    accounts = [{ ...accounts[0], balance: 400 }, accounts[1]];
    await submit();
    expect(await screen.findByRole('cell', { name: '€400.00' })).toBeVisible();
  });

  it('starts with the account chosen when opened from its row', async () => {
    renderWithSession(<BankAccountsCard />);
    await user.click(
      await screen.findByRole('button', {
        name: 'New fund transfer from Travel',
      }),
    );
    expect(screen.queryByLabelText(/from account/i)).toBeNull();
    await select(/to account/i, /savings/i);
    await user.type(input(/amount \(USD\)/i), '40');
    await submit();

    await dialogClosed();
    expect(screen.getByText('Transfer completed')).toBeVisible();
    expect(postedTransfers()).toMatchObject([
      {
        originAccountIBAN: ibanOf(2),
        destinationAccountIBAN: ibanOf(1),
        amount: 40,
      },
    ]);
  });

  it('can still change the account when opened from a row', async () => {
    renderWithSession(<BankAccountsCard />);
    await user.click(
      await screen.findByRole('button', {
        name: 'New fund transfer from Travel',
      }),
    );
    await click(/back/i);
    expect(
      screen.getByRole('combobox', { name: /from account/i }),
    ).toHaveTextContent(/travel/i);
    await confirmAccount(/savings/i);
    expect(input(/amount \(EUR\)/i)).toBeVisible();
  });

  it('offers accounts that were created after the card loaded', async () => {
    accounts = [];
    await renderAndOpen();
    expect(await screen.findByText(/need a bank account/i)).toBeVisible();
    expect(button(/confirm selection/i)).toBeDisabled();
    await click(/cancel/i);
    await dialogClosed();

    accounts = [bankAccount(3, 'Holiday', 'GBP', 10)];
    await openDialog();
    await select(/from account/i, /holiday/i);
    expect(button(/confirm selection/i)).toBeEnabled();
  });

  it('cannot be opened without a logged in user', () => {
    renderWithSession(<TransfersCard />, { loggedIn: false });
    expect(button(/create transfer/i)).toBeDisabled();
  });
});
