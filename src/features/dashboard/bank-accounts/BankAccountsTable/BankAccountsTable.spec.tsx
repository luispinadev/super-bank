import type { BankAccount } from '@/lib/mock-db/types';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BankAccountsTable from './BankAccountsTable';

const bankAccounts: BankAccount[] = [
  {
    id: 1,
    ownerId: 12,
    name: 'Savings',
    iban: 'DK1111111111111111',
    balance: 250,
    currency: 'GBP',
  },
  {
    id: 2,
    ownerId: 12,
    name: 'Travel',
    iban: 'DK2222222222222222',
    balance: 1200.5,
    currency: 'EUR',
  },
];

const alertMock = jest.fn();
beforeEach(() => {
  alertMock.mockReset();
  window.alert = alertMock;
});

describe('BankAccountsTable', () => {
  it('shows name, IBAN, balance and currency of each account', () => {
    render(<BankAccountsTable bankAccounts={bankAccounts} />);

    const rowTexts = screen
      .getAllByRole('row')
      .slice(1) // header
      .map((row) =>
        within(row)
          .getAllByRole('cell')
          .slice(0, 4) // the last cell holds the actions
          .map((cell) => cell.textContent),
      );
    expect(rowTexts).toEqual([
      ['Savings', 'DK1111111111111111', '£250.00', 'GBP'],
      ['Travel', 'DK2222222222222222', '€1,200.50', 'EUR'],
    ]);
  });

  // TODO: replace the alert checks once the dialogs exist
  it('triggers the actions for the account of the clicked row', async () => {
    const user = userEvent.setup();
    render(<BankAccountsTable bankAccounts={bankAccounts} />);

    await user.click(
      screen.getByRole('button', { name: 'Account details for Travel' }),
    );
    expect(alertMock).toHaveBeenLastCalledWith('Account details: Travel');

    await user.click(
      screen.getByRole('button', { name: 'New transaction from Savings' }),
    );
    expect(alertMock).toHaveBeenLastCalledWith('New transaction: Savings');
  });
});
