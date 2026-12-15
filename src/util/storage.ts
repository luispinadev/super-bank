'use client';

import { useSyncExternalStore } from 'react';

/*
 * A simple subscription api to allow our app to subscribe to local storage, where we shall
 * store, for example, to store our current mock user session (given that authentication is not a requirement)
 * We are using react's useSyncExternalStore (https://react.dev/reference/react/useSyncExternalStore),
 * a recently introduced hook, rather than a library, because it's fun to learn.
 * In a real app, a library would probably be a better solution as this is a veyr copmmon problem
 * and it would save us the maintenance cost and probably be more robust.
 *
 */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener); // changes from other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** String value synced to localStorage. Returns '' on the server and when unset. */
export function useStoredString(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? '',
    () => '',
  );

  const setValue = (next: string) => {
    if (next) localStorage.setItem(key, next);
    else localStorage.removeItem(key);
    // 'storage' doesn't fire in the tab that made the change
    listeners.forEach((listener) => listener());
  };

  return [value, setValue] as const;
}

export enum STORAGE_KEYS {
  USER_ID = 'USER_ID',
}
