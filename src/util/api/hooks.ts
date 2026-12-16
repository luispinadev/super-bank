import { BankAccount, Customer, Transaction } from '@/mock-db/types';
import {
  getBankAccounts,
  getCustomers,
  getCustomerByUserId,
  getTransactions,
} from '@/util/api/crud';
import { useAuthSession } from '@/util/auth';
import { useEffect, useState } from 'react';

/**
 * This is a naive implementation of stateful react hooks to interact with the API.
 * Note the lack of a global cache.
 * In a real app, we would instead use a robust data fetching library to handle the
 * inherent complexities of data fecthing request management, state, cache mgmt and cache invalidation, race conditions etc.
 */

export function useGetCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  /**
   * imperative method to load data. Called "lazy" so that it contrasts with
   * the mroe conventional behaviour of auto loading the query.
   */
  const lazyGetCustomers = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const result = await getCustomers();
      setCustomers(result);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    customers,
    hasError,
    isLoading,
    lazyGetCustomers,
  };
}

export function useGetCustomerInfo() {
  const [isLoading, setIsLoading] = useState(false);
  const [accountDataLoaded, setAccountDataLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<Customer | undefined>(
    undefined,
  );
  const { userId } = useAuthSession();

  useEffect(() => {
    // ensure that user session is available
    if (!userId) {
      return;
    }

    const loadCustomerInfo = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const result = await getCustomerByUserId(userId);
        if (!result[0]) {
          throw 'Customer info not found';
        }
        setCustomerInfo(result[0]);
        setAccountDataLoaded(true);
      } catch {
        setHasError(true);
        setAccountDataLoaded(false);
      } finally {
        setIsLoading(false);
      }

      return () => {
        // TODO: here we would abort the call if in flight
      };
    };

    if (!hasError && !isLoading && !accountDataLoaded) {
      loadCustomerInfo();
    }

    // here we could also have some retry logic in case of HasError
  }, [accountDataLoaded, hasError, isLoading, userId]);

  /** mark the current data as stale, so that the effect above loads it again */
  const refetch = () => {
    setHasError(false);
    setAccountDataLoaded(false);
  };

  return {
    accountDataLoaded,
    customerInfo,
    hasError,
    isLoading,
    refetch,
  };
}

export function useGetCustomerBankAccounts() {
  const [isLoading, setIsLoading] = useState(false);
  const [accountDataLoaded, setAccountDataLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const { userId } = useAuthSession();

  useEffect(() => {
    // ensure that user session is available
    if (!userId) {
      return;
    }

    const loadBankAccounts = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const result = await getBankAccounts(userId);

        setBankAccounts(result);
        setAccountDataLoaded(true);
      } catch {
        setHasError(true);
        setAccountDataLoaded(false);
      } finally {
        setIsLoading(false);
      }

      return () => {
        // TODO: here we would abort the call if in flight
      };
    };

    if (!hasError && !isLoading && !accountDataLoaded) {
      loadBankAccounts();
    }

    // here we could also have some retry logic in case of HasError
  }, [accountDataLoaded, hasError, isLoading, userId]);

  /** mark the current data as stale, so that the effect above loads it again */
  const refetch = () => {
    setHasError(false);
    setAccountDataLoaded(false);
  };

  return {
    accountDataLoaded,
    bankAccounts,
    hasError,
    isLoading,
    refetch,
  };
}

/**
 * Transactions from or to any account of the current user, newest first.
 * The accounts are returned as well, as transactions only hold account IBANs
 */
export function useGetCustomerTransactions() {
  const [isLoading, setIsLoading] = useState(false);
  const [transactionDataLoaded, setTransactionDataLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const { userId } = useAuthSession();

  useEffect(() => {
    // ensure that user session is available
    if (!userId) {
      return;
    }

    const loadTransactions = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const accounts = await getBankAccounts(userId);
        const result = await getTransactions(accounts.map(({ iban }) => iban));

        setBankAccounts(accounts);
        setTransactions(result);
        setTransactionDataLoaded(true);
      } catch {
        setHasError(true);
        setTransactionDataLoaded(false);
      } finally {
        setIsLoading(false);
      }
    };

    if (!hasError && !isLoading && !transactionDataLoaded) {
      loadTransactions();
    }
  }, [transactionDataLoaded, hasError, isLoading, userId]);

  /** mark the current data as stale, so that the effect above loads it again */
  const refetch = () => {
    setHasError(false);
    setTransactionDataLoaded(false);
  };

  return {
    bankAccounts,
    hasError,
    isLoading,
    refetch,
    transactionDataLoaded,
    transactions,
  };
}

/*
 * Each hook above holds its own copy of the data, so a component that changes
 * account balances has to tell the others. A data fetching library would do
 * this through cache invalidation.
 */
const balanceListeners = new Set<() => void>();

/** to be called after an operation that creates an account or changes the balance of any account */
export function notifyBalancesChanged() {
  balanceListeners.forEach((listener) => listener());
}

export function useOnBalancesChanged(listener: () => void) {
  useEffect(() => {
    balanceListeners.add(listener);
    return () => {
      balanceListeners.delete(listener);
    };
  }, [listener]);
}
