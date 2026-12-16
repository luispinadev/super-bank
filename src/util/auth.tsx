'use client';

import { STORAGE_KEYS, useStoredString } from '@/util/storage';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createContext, useContext, type ReactNode } from 'react';

/*
 * Auth session Context:
 * a very basic state to persist which of our mock users is logged in.
 * This is deliberatly not a proper implementation, just a utility to have persist a mock userId
 * to facilitate runtime testing of the customer dashbaord page in the context of this exercise
 */

interface AuthSessionState {
  userId: string | undefined;
}

interface AuthSessionContextValue extends AuthSessionState {
  setUserId: (userId: string) => void;
}

const AuthSession = createContext<AuthSessionContextValue | undefined>(
  undefined,
);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [storedUserId, setStoredUserId] = useStoredString(STORAGE_KEYS.USER_ID);

  // Note: use undefined as falback for when storedUserId is unset, as we do want to have the
  // "not logged in" case checkable via type rather than string comparison for practicality
  const userId = storedUserId || undefined;
  return (
    <AuthSession.Provider value={{ userId, setUserId: setStoredUserId }}>
      {children}
    </AuthSession.Provider>
  );
}

/**
 * provides data of current user
 */
export function useAuthSession(): AuthSessionContextValue {
  const context = useContext(AuthSession);
  if (!context) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
}

/**
 * returns a function that sets the current user, to be called from an event handler
 */
export function useLogin() {
  const { setUserId } = useAuthSession();
  return (userId: string) => setUserId(userId);
}

/**
 * clear current user
 */
export function useLogout() {
  const authSession = useAuthSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    authSession.setUserId('');
    // the cached API data is private to the user
    // NOTE: real world, we would also clear any other thing possibly containing user data here,
    // like session cache / analytics meta
    queryClient.clear();
    // NOTE: this is a naive implementation vulnerable to race condition given
    // the assumption that authSession would have fully updated before the navigation event.
    // in a real app, we would likely be listening to changes to auth state to manage this redirect
    // , or use a sync update method, or a promise chain, etc.
    router.push('/');
  };
}
