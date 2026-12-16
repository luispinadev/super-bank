import type { BankAccount } from '@/lib/mock-db/types';
import { notifyBalancesChanged } from '@/util/api/hooks';
import { AuthSessionProvider } from '@/util/auth';
import { STORAGE_KEYS } from '@/util/storage';
import { act, render, screen } from '@testing-library/react';
import CustomerInfo from './CustomerInfo';

// Next's router is not available outside the app
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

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
  localStorage.clear();
  localStorage.setItem(STORAGE_KEYS.USER_ID, '12');
  accounts = [];
  accountsFail = false;
  global.fetch = jest.fn(async (url: string) => {
    if (url.startsWith('/api/customers')) {
      const customer = { id: 1, userId: 12, firstName: 'Ada', lastName: 'Doe' };
      return { ok: true, status: 200, json: async () => [customer] };
    }
    return accountsFail
      ? { ok: false, status: 500 }
      : { ok: true, status: 200, json: async () => [...accounts] };
  }) as jest.Mock;
});

const renderInfo = () =>
  render(
    <AuthSessionProvider>
      <CustomerInfo />
    </AuthSessionProvider>,
  );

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
    expect(await screen.findByText('Welcome Ada Doe')).toBeVisible();
  });

  it('updates when the balances change', async () => {
    renderInfo();
    expect(await screen.findByText('€0.00')).toBeVisible();

    accounts = [account(1, 'EUR', 50)];
    act(() => notifyBalancesChanged());

    expect(await screen.findByText('€50.00')).toBeVisible();
    expect(screen.getByText('Across 1 account')).toBeVisible();
  });

  it('shows an error rather than a zero balance when loading fails', async () => {
    accountsFail = true;
    renderInfo();

    expect(await screen.findByText('Error loading your balance')).toBeVisible();
    expect(screen.queryByText('€0.00')).not.toBeInTheDocument();
  });
});
