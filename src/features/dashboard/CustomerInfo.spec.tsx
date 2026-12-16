import type { BankAccount } from '@/mock-db/types';
import { renderWithSession } from '@/test-util/renderWithSession';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BankAccountsCard from './bank-accounts/BankAccountsCard';
import CustomerInfo from './CustomerInfo';

const account = (id: number, currency: string, balance: number) => ({
  id,
  ownerId: 12,
  currency,
  balance,
  iban: `DK${id}`,
  name: `Account ${id}`,
});

let accounts: BankAccount[];
let accountsFail: boolean;

beforeEach(() => {
  accounts = [];
  accountsFail = false;
  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      const created = { id: 1, ...JSON.parse(String(init.body)) };
      accounts.push(created);
      return { ok: true, status: 201, json: async () => created };
    }
    if (url.startsWith('/api/customers')) {
      const customer = { id: 1, userId: 12, firstName: 'Ada', lastName: 'Doe' };
      return { ok: true, status: 200, json: async () => [customer] };
    }
    return accountsFail
      ? { ok: false, status: 500 }
      : { ok: true, status: 200, json: async () => [...accounts] };
  }) as jest.Mock;
});

const renderInfo = () => renderWithSession(<CustomerInfo />);

describe('CustomerInfo', () => {
  it('shows the sum of all balances in EUR and the number of accounts', async () => {
    // 100 + 108.7 / 1.087 + 100 * 1.27 / 1.087 = 100 + 100 + 116.84
    accounts = [
      account(1, 'EUR', 100),
      account(2, 'USD', 108.7),
      account(3, 'GBP', 100),
    ];
    renderInfo();

    expect(await screen.findByText('€316.84')).toBeVisible();
    expect(screen.getByText('Across 3 accounts')).toBeVisible();
  });

  it('shows the name and user ID of the customer', async () => {
    renderInfo();

    // the user ID (12), which owns the accounts, rather than the customer ID (1)
    expect(
      await screen.findByText(/^Welcome Ada Doe \(ID:\s*12\)$/),
    ).toBeVisible();
  });

  it('shares the accounts with the accounts card, and updates when the balances change', async () => {
    const user = userEvent.setup();
    renderWithSession(
      <>
        <CustomerInfo />
        <BankAccountsCard />
      </>,
    );
    expect(await screen.findByText('€0.00')).toBeVisible();
    const accountRequests = jest
      .mocked(global.fetch)
      .mock.calls.filter(([url]) => String(url).startsWith('/api/accounts'));
    expect(accountRequests).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /create account/i }));
    await user.type(screen.getByLabelText(/account name/i), 'Savings');
    await user.type(screen.getByLabelText(/initial balance/i), '50');
    // the rest of the page is hidden from queries by role while the dialog is open
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Across 1 account')).toBeVisible();
    // the total, and the balance in the table
    expect(screen.getAllByText('€50.00')).toHaveLength(2);
  });

  it('shows an error rather than a zero balance when loading fails', async () => {
    accountsFail = true;
    renderInfo();

    expect(await screen.findByText('Error loading your balance')).toBeVisible();
    expect(screen.queryByText('€0.00')).not.toBeInTheDocument();
  });
});
