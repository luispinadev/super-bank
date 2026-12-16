import type { BankAccount, User } from '@/mock-db/types';
import { test as base, expect, type Page } from '@playwright/test';

type AccountValues = Pick<BankAccount, 'name' | 'currency' | 'balance'>;

interface TestCustomer {
  userId: number;
  /** in the order they were passed to `createCustomer` */
  accounts: BankAccount[];
}

interface Fixtures {
  /** Creates a customer that only this test knows about, through the mock API */
  createCustomer: (accounts?: AccountValues[]) => Promise<TestCustomer>;
  /**
   * Stores past transfers, dated Dec 1, Dec 2... with the references "Ref 1",
   * "Ref 2"... This only adds the records: balances don't change
   */
  addPastTransfers: (
    from: BankAccount,
    to: BankAccount,
    count: number,
  ) => Promise<void>;
  /** Opens the dashboard with the customer logged in, skipping the login screen */
  openDashboard: (customer: TestCustomer) => Promise<void>;
}

// IBANs must be unique, as transfers use them to look up the account
const randomIban = () =>
  `DK${Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('')}`;

export const test = base.extend<Fixtures>({
  createCustomer: async ({ request }, provide) => {
    const post = async <T>(resource: string, data: object): Promise<T> => {
      const response = await request.post(`/api/${resource}`, { data });
      expect(response.ok()).toBeTruthy();
      return response.json();
    };

    await provide(async (accountValues = []) => {
      const { id: userId } = await post<User>('users', {
        creationDate: new Date().toISOString(),
      });
      await post('customers', { userId, firstName: 'Test', lastName: 'User' });

      const accounts: BankAccount[] = [];
      for (const values of accountValues) {
        accounts.push(
          await post<BankAccount>('accounts', {
            ...values,
            ownerId: userId,
            iban: randomIban(),
          }),
        );
      }
      return { userId, accounts };
    });
  },

  addPastTransfers: async ({ request }, provide) => {
    await provide(async (from, to, count) => {
      for (let n = 1; n <= count; n++) {
        const response = await request.post('/api/transactions', {
          data: {
            originAccountIBAN: from.iban,
            destinationAccountIBAN: to.iban,
            date: new Date(Date.UTC(2026, 11, n, 12)).toISOString(),
            amount: n * 10,
            currency: from.currency,
            reference: `Ref ${n}`,
            externalTransfer: false,
          },
        });
        expect(response.ok()).toBeTruthy();
      }
    });
  },

  openDashboard: async ({ page }, provide) => {
    await provide(async ({ userId }) => {
      // same key as STORAGE_KEYS.USER_ID
      await page.addInitScript(
        (id) => localStorage.setItem('USER_ID', id),
        String(userId),
      );
      await page.goto('/customer-dashboard');
    });
  },
});

export { expect };

/*
 * Locators shared by the specs
 */

export const accountRow = (page: Page, name: string) =>
  page
    .getByRole('table', { name: 'Accounts' })
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name, exact: true }) });

/** rows of the transfers table, without the header */
export const transferRows = (page: Page) =>
  page
    .getByRole('table', { name: 'Latest transactions' })
    .getByRole('row')
    .filter({ has: page.getByRole('cell') });
