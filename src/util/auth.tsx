import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import { useRouter } from 'next/navigation';

/*
 * User Account Context:
 * state for the currently logged in user's data
 */

interface UserAccountState {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
}

interface UserAccountContextValue {
  userData: UserAccountState;
  setUserData: Dispatch<SetStateAction<UserAccountState>>;
}

const emptyUserAccount: UserAccountState = {
  id: '',
  userName: '',
  firstName: '',
  lastName: '',
};

const UserAccount = createContext<UserAccountContextValue | undefined>(
  undefined,
);

/**
 * Top level wrapper to be used top level.
 * TODO: take prop for "redirect on logout" route
 * TODO: add useEffect to redirect user on a logged-inroute if userData becomes "empty user"
 */
export function UserDataProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserAccountState>(emptyUserAccount);

  return (
    <UserAccount.Provider value={{ userData, setUserData }}>
      {children}
    </UserAccount.Provider>
  );
}

/**
 * provides data of current user
 */
export function useUserData(): UserAccountContextValue {
  const context = useContext(UserAccount);
  if (!context) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
}

/**
 * set current user
 */
export function login() {}

/**
 * clear current user
 */
export function useLogout() {
  const userData = useUserData();
  // TODO: we would also clear anything potentially containing private data here,
  // like session cache / api data cache / analytics meta or any other thing possibly containing user data here
  userData.setUserData(emptyUserAccount);
}
