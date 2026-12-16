import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IbanCell from './IbanCell';

const account = {
  id: 1,
  ownerId: 12,
  name: 'Savings',
  iban: 'DK1111111111111111',
  balance: 250,
  currency: 'GBP',
};

describe('IbanCell', () => {
  it('copies the IBAN with the keyboard and confirms it until dismissed', async () => {
    const user = userEvent.setup(); // also provides a fake clipboard
    render(
      <table>
        <tbody>
          <tr>
            <IbanCell account={account} />
          </tr>
        </tbody>
      </table>,
    );
    expect(screen.queryByRole('alert')).toBeNull();

    await user.tab();
    expect(
      screen.getByRole('button', {
        name: 'Copy IBAN DK1111111111111111 of Savings',
      }),
    ).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'IBAN copied to clipboard',
    );
    expect(await navigator.clipboard.readText()).toBe(account.iban);

    await user.click(document.body); // clicking elsewhere keeps it open
    expect(screen.getByRole('alert')).toBeVisible();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
});
