import { AuthSessionProvider } from '@/util/auth';
import { STORAGE_KEYS } from '@/util/storage';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

export const TEST_USER_ID = 12;

/** Renders a component that reads the session, by default as a logged in user */
export function renderWithSession(
  ui: ReactNode,
  { loggedIn = true }: { loggedIn?: boolean } = {},
) {
  localStorage.clear();
  if (loggedIn) {
    localStorage.setItem(STORAGE_KEYS.USER_ID, String(TEST_USER_ID));
  }
  return render(<AuthSessionProvider>{ui}</AuthSessionProvider>);
}
