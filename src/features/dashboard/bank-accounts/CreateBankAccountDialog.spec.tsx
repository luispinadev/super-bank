import type { BankAccount } from '@/mock-db/types';
import { renderWithSession } from '@/test-util/renderWithSession';
import {
  screen,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BankAccountsCard from './BankAccountsCard';

// Fake API: POST adds an account to the list that GET returns
let accounts: BankAccount[];
let postFails: boolean;
const fetchMock = jest.fn();

beforeEach(() => {
  accounts = [];
  postFails = false;
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (_url: string, init?: RequestInit) => {
    if (init?.method !== 'POST') {
      return { ok: true, status: 200, json: async () => [...accounts] };
    }
    if (postFails) return { ok: false, status: 500 };
    const account = { id: 77, ...JSON.parse(String(init.body)) };
    accounts.push(account);
    return { ok: true, status: 201, json: async () => account };
  });
  global.fetch = fetchMock;
});

const postCalls = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

// Rendered through the card, to cover the refresh of the list as well
async function openDialog() {
  const user = userEvent.setup();
  renderWithSession(<BankAccountsCard />);
  await screen.findByText('No bank accounts');
  await user.click(screen.getByRole('button', { name: /create account/i }));
  const dialog = within(
    screen.getByRole('dialog', { name: /create bank account/i }),
  );
  const submit = () =>
    user.click(dialog.getByRole('button', { name: /create account/i }));
  const fillValidForm = async () => {
    await user.type(dialog.getByLabelText(/account name/i), 'Savings');
    await user.type(dialog.getByLabelText(/initial balance/i), '250');
  };
  return { user, dialog, submit, fillValidForm };
}

describe('CreateBankAccountDialog', () => {
  it('creates the account for the current user, closes and refreshes the list', async () => {
    const { user, dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();

    // pick a currency with the keyboard only: Tab from the balance input,
    // open the list, move to the next option and select it
    await user.tab();
    const currency = dialog.getByRole('combobox', { name: /currency/i });
    expect(currency).toHaveFocus();
    expect(currency).toHaveTextContent('Euro (EUR)');
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(currency).toHaveTextContent('British pound (GBP)');

    await submit();

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(await screen.findByRole('cell', { name: '£250.00' })).toBeVisible();

    expect(postCalls()).toHaveLength(1);
    const [url, init] = postCalls()[0];
    expect(url).toBe('/api/accounts');
    expect(JSON.parse(init.body)).toMatchObject({
      ownerId: 12,
      name: 'Savings',
      balance: 250,
      currency: 'GBP',
      iban: expect.stringMatching(/^DK\d{16}$/),
    });
  });

  it('cannot be submitted twice while the dialog closes after a success', async () => {
    const { user, dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    const submitButton = dialog.getByRole('button', {
      name: /create account/i,
    });
    await submit();

    await screen.findByText('€250.00');
    // still mounted, as MUI plays an exit transition
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
    expect(postCalls()).toHaveLength(1);

    // and it is enabled again for the next account
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: /create account/i,
      }),
    ).toBeEnabled();
  });

  it('shows the errors and calls no API when submitting an empty form', async () => {
    const { dialog, submit } = await openDialog();
    await submit();

    expect(dialog.getByText('Account name is required')).toBeVisible();
    expect(dialog.getByText('Initial balance is required')).toBeVisible();
    expect(postCalls()).toHaveLength(0);
  });

  it.each([
    ['0', 'Initial balance must be at least 1'],
    ['10.999', 'Initial balance can have at most 2 decimals'],
    ['1000001', 'Initial balance can be at most 1,000,000'],
  ])('rejects an initial balance of %s', async (value, message) => {
    const { user, dialog } = await openDialog();
    const balance = dialog.getByLabelText(/initial balance/i);

    await user.type(balance, value);
    expect(balance).toHaveAccessibleDescription(message);
  });

  it('stays open with an error alert and the values when the API fails', async () => {
    postFails = true;
    const { dialog, submit, fillValidForm } = await openDialog();
    await fillValidForm();
    await submit();

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Error creating bank account',
    );
    expect(dialog.getByLabelText(/account name/i)).toHaveValue('Savings');
  });

  it('opens empty again after being cancelled', async () => {
    const { user, dialog, fillValidForm } = await openDialog();
    await fillValidForm();
    await user.click(dialog.getByRole('button', { name: /cancel/i }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByLabelText(/account name/i)).toHaveValue('');
  });

  it('cannot be opened without a logged in user', () => {
    renderWithSession(<BankAccountsCard />, { loggedIn: false });
    expect(
      screen.getByRole('button', { name: /create account/i }),
    ).toBeDisabled();
  });
});
