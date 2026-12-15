import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateAccountCard from './CreateAccountCard';

// Next's router is not available outside the app: replace it with a spy
const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

// Fake fetch: resolves each POST with the body it received plus an id
const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockImplementation(async (_url: string, init: RequestInit) => ({
    ok: true,
    status: 201,
    json: async () => ({ id: 42, ...JSON.parse(String(init.body)) }),
  }));
  global.fetch = fetchMock;
});

/*
 * Helpers
 */

async function openDialog() {
  const user = userEvent.setup();
  render(<CreateAccountCard />);
  await user.click(screen.getByRole('button', { name: /create account/i }));
  const dialog = screen.getByRole('dialog', { name: /create account/i });
  return { user, dialog };
}

async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
) {
  const inDialog = within(dialog);
  await user.type(inDialog.getByLabelText(/first name/i), 'Grace');
  await user.type(inDialog.getByLabelText(/last name/i), 'Hopper');
  await user.type(inDialog.getByLabelText(/account name/i), 'Savings');
  await user.type(inDialog.getByLabelText(/initial balance/i), '250');
}

const postedBody = (callIndex: number) =>
  JSON.parse(String(fetchMock.mock.calls[callIndex][1].body));

/*
 * Tests
 */

describe('CreateAccountCard (account creation flow)', () => {
  // NOTE: for presence of visual elements, I would if possible go for visual snapshots
  // because it's easier to maintain (quick look at visual diff + no tech expertise needed)
  it('opens a dialog with the form grouped in labelled sections', async () => {
    const { dialog } = await openDialog();
    const inDialog = within(dialog);

    const customer = inDialog.getByRole('group', { name: /customer data/i });
    expect(within(customer).getByLabelText(/first name/i)).toBeRequired();
    expect(within(customer).getByLabelText(/last name/i)).toBeRequired();

    const account = inDialog.getByRole('group', { name: /bank account/i });
    expect(within(account).getByLabelText(/account name/i)).toBeRequired();
    expect(within(account).getByLabelText(/initial balance/i)).toHaveAttribute(
      'type',
      'number',
    );
    expect(
      within(account).getByRole('combobox', { name: /currency/i }),
    ).toHaveTextContent('Euro (EUR)');
  });

  it('validates on change and links the message to the input', async () => {
    const { user, dialog } = await openDialog();
    const firstName = within(dialog).getByLabelText(/first name/i);

    await user.type(firstName, 'G');
    expect(firstName).toHaveAttribute('aria-invalid', 'false');

    await user.clear(firstName);
    expect(firstName).toHaveAttribute('aria-invalid', 'true');
    expect(firstName).toHaveAccessibleDescription('First name is required');
  });

  it('rejects an initial balance below 1', async () => {
    const { user, dialog } = await openDialog();
    const balance = within(dialog).getByLabelText(/initial balance/i);

    await user.type(balance, '0');
    expect(balance).toHaveAccessibleDescription(
      'Initial balance must be at least 1',
    );
  });

  it('shows every error and calls no API when submitting an empty form', async () => {
    const { user, dialog } = await openDialog();

    await user.click(
      within(dialog).getByRole('button', { name: /create account/i }),
    );

    expect(within(dialog).getByText('First name is required')).toBeVisible();
    expect(within(dialog).getByText('Last name is required')).toBeVisible();
    expect(within(dialog).getByText('Account name is required')).toBeVisible();
    expect(
      within(dialog).getByText('Initial balance is required'),
    ).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates user, customer and account, then shows the success view', async () => {
    const { user, dialog } = await openDialog();
    await fillValidForm(user, dialog);

    // pick a currency with the keyboard only: Tab from the balance input,
    // open the list, move to the next option and select it
    await user.tab();
    expect(
      within(dialog).getByRole('combobox', { name: /currency/i }),
    ).toHaveFocus();
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(
      within(dialog).getByRole('combobox', { name: /currency/i }),
    ).toHaveTextContent('British pound (GBP)');

    await user.click(
      within(dialog).getByRole('button', { name: /create account/i }),
    );

    expect(
      await screen.findByText(/user and bank account were created/i),
    ).toBeVisible();

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/users',
      '/api/customers',
      '/api/accounts',
    ]);
    expect(postedBody(1)).toEqual({
      userId: 42,
      firstName: 'Grace',
      lastName: 'Hopper',
    });
    expect(postedBody(2)).toMatchObject({
      ownerId: 42,
      name: 'Savings',
      balance: 250,
      currency: 'GBP',
      iban: expect.stringMatching(/^DK\d{16}$/),
    });
  });

  it('shows an error alert when the API fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const { user, dialog } = await openDialog();
    await fillValidForm(user, dialog);

    await user.click(
      within(dialog).getByRole('button', { name: /create account/i }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Error creating user',
    );
  });

  describe('success view actions', () => {
    async function createAccount() {
      const opened = await openDialog();
      await fillValidForm(opened.user, opened.dialog);
      await opened.user.click(
        within(opened.dialog).getByRole('button', { name: /create account/i }),
      );
      await screen.findByText(/user and bank account were created/i);
      return opened;
    }

    it('"Go to your new account" navigates to the dashboard', async () => {
      const { user } = await createAccount();
      await user.click(
        screen.getByRole('button', { name: /go to your new account/i }),
      );
      expect(push).toHaveBeenCalledWith('/customer-dashboard');
    });

    it('"Create another user" shows an empty form again', async () => {
      const { user } = await createAccount();
      await user.click(
        screen.getByRole('button', { name: /create another user/i }),
      );
      expect(screen.getByLabelText(/first name/i)).toHaveValue('');
    });

    it('"Navigate to home screen" closes the dialog', async () => {
      const { user } = await createAccount();
      await user.click(
        screen.getByRole('button', { name: /navigate to home screen/i }),
      );
      // MUI keeps the dialog mounted until its exit transition finishes
      await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    });
  });
});
