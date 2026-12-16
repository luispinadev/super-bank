'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // the default of 3 would delay the error messages by about 7 seconds
        retry: 1,
        networkMode: 'always',
      },
      mutations: {
        // a request can fail after the server processed it, so trying again could
        // send the money twice
        retry: false,
        // by default, requests made while offline are paused and sent on reconnect.
        // A transfer must fail right away instead of happening at a later time
        networkMode: 'always',
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  // never share a client between requests on the server, as it holds user data
  if (typeof window === 'undefined') return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}
