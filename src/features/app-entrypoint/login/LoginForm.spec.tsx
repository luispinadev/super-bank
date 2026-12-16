import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthSessionProvider } from '@/util/auth';
import { STORAGE_KEYS } from '@/util/storage';
import LoginForm from './LoginForm';

// Next's router is not available outside the app: replace it with a spy
const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

const fetchMock = jest.fn();
beforeEach(() => {
  localStorage.clear();
  // ids differ on purpose: the session must store userId, not the customer id
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => [
      { id: 1, userId: 11, firstName: 'Ada', lastName: 'Lovelace' },
      { id: 2, userId: 12, firstName: 'Alan', lastName: 'Turing' },
    ],
  });
  global.fetch = fetchMock;
});

async function openDialog() {
  const user = userEvent.setup();
  render(
    <AuthSessionProvider>
      <LoginForm />
    </AuthSessionProvider>,
  );
  await user.click(screen.getByRole('button', { name: /login/i }));
  const dialog = screen.getByRole('dialog', { name: /select user account/i });
  return { user, dialog: within(dialog) };
}

describe('LoginForm', () => {
  it('logs in as the selected user and goes to the dashboard', async () => {
    const { user, dialog } = await openDialog();
    const submit = dialog.getByRole('button', { name: /select user/i });
    expect(submit).toBeDisabled();

    await user.click(dialog.getByRole('combobox', { name: /user/i }));
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual(['Ada Lovelace', 'Alan Turing']);
    await user.click(screen.getByRole('option', { name: 'Alan Turing' }));
    expect(localStorage.getItem(STORAGE_KEYS.USER_ID)).toBeNull();

    await user.click(submit);
    expect(fetchMock).toHaveBeenCalledWith('/api/customers');
    expect(localStorage.getItem(STORAGE_KEYS.USER_ID)).toBe('12');
    expect(push).toHaveBeenCalledWith('/customer-dashboard');
  });

  it('shows an error alert when users cannot be loaded', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const { dialog } = await openDialog();

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Error loading users',
    );
    expect(dialog.getByRole('button', { name: /select user/i })).toBeDisabled();
  });

  it('tells the user when there is nobody to log in as', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] });
    const { dialog } = await openDialog();

    expect(await dialog.findByText(/no users yet/i)).toBeVisible();
  });
});
