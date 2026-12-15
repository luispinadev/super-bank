import { BankAccount, Customer } from '@/lib/mock-db/types';
import { getBankAccounts, getCustomers } from '@/util/api/crud';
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
