import { renderWithSession } from '@/test-util/renderWithSession';
import { STORAGE_KEYS } from '@/util/storage';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogoutButton from './LogoutButton';

// Next's router is not available outside the app: replace it with a spy
const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

describe('LogoutButton', () => {
  it('logs the user out and goes to the homepage', async () => {
    renderWithSession(<LogoutButton />);

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(localStorage.getItem(STORAGE_KEYS.USER_ID)).toBeNull();
    expect(push).toHaveBeenCalledWith('/');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('clears the cached data of the user', async () => {
    const { queryClient } = renderWithSession(<LogoutButton />);
    queryClient.setQueryData(['accounts', '12'], [{ balance: 500 }]);

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    expect(queryClient.getQueryCache().getAll()).toEqual([]);
  });

  it('is not shown when nobody is logged in', () => {
    renderWithSession(<LogoutButton />, { loggedIn: false });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
