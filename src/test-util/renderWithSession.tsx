import { createQueryClient } from '@/util/api/QueryProvider';
import { AuthSessionProvider } from '@/util/auth';
import { STORAGE_KEYS } from '@/util/storage';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

export const TEST_USER_ID = 12;

/**
 * Renders a component that reads the session or uses the API, by default as a logged in user.
 * Each call has its own API cache: to test components that share data, render them together
 */
export function renderWithSession(
  ui: ReactNode,
  { loggedIn = true }: { loggedIn?: boolean } = {},
) {
  localStorage.clear();
  if (loggedIn) {
    localStorage.setItem(STORAGE_KEYS.USER_ID, String(TEST_USER_ID));
  }

  // the settings of the app, except for what would slow the tests down
  const queryClient = createQueryClient();
  const { queries, ...defaults } = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({
    ...defaults,
    queries: { ...queries, retry: false, gcTime: Infinity },
  });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider>{ui}</AuthSessionProvider>
    </QueryClientProvider>,
  );
  return { ...result, queryClient };
}
