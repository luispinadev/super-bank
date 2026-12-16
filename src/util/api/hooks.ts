import {
  createBankAccount,
  createTransfer,
  createUser,
  getBankAccounts,
  getCustomers,
  getCustomerByUserId,
  getTransactions,
} from '@/util/api/crud';
import { useAuthSession } from '@/util/auth';
import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

/*
 * React hooks to interact with the API, using TanStack Query.
 * Components that use the same query share its data and its request.
 * This could be later on split by domain or feature to improve scalability.
 */

/**
 * First part of the query keys. Invalidating one of these marks all queries that
 * start with it as stale, and loads the ones in use again
 */
const QUERY_KEYS = {
  CUSTOMERS: 'customers',
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions',
} as const;

/*
 * QUERIES
 * The ones for the current user don't run until the user session is available
 */

export function useGetCustomers({ enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: [QUERY_KEYS.CUSTOMERS],
    queryFn: getCustomers,
    enabled,
  });
}

export function useGetCustomerInfo() {
  const { userId } = useAuthSession();
  return useQuery({
    queryKey: [QUERY_KEYS.CUSTOMERS, userId],
    queryFn: userId
      ? async () => {
          const [customer] = await getCustomerByUserId(userId);
          if (!customer) {
            throw new Error('Customer info not found');
          }
          return customer;
        }
      : skipToken,
  });
}

export function useGetCustomerBankAccounts() {
  const { userId } = useAuthSession();
  return useQuery({
    queryKey: [QUERY_KEYS.ACCOUNTS, userId],
    queryFn: userId ? () => getBankAccounts(userId) : skipToken,
  });
}

/**
 * Transactions from or to any account of the current user, newest first.
 * The accounts are returned as well, as transactions only hold account IBANs
 */
export function useGetCustomerTransactions() {
  const { userId } = useAuthSession();
  const accounts = useGetCustomerBankAccounts();
  const ibans = accounts.data?.map(({ iban }) => iban);
  const transactions = useQuery({
    queryKey: [QUERY_KEYS.TRANSACTIONS, userId, ibans],
    queryFn: ibans ? () => getTransactions(ibans) : skipToken,
  });

  return {
    bankAccounts: accounts.data ?? [],
    isError: accounts.isError || transactions.isError,
    isLoading: accounts.isLoading || transactions.isLoading,
    isSuccess: accounts.isSuccess && transactions.isSuccess,
    transactions: transactions.data ?? [],
  };
}

/*
 * MUTATIONS
 * The invalidations are deliberately not returned: a mutation would then only
 * complete after the data is loaded again, which would keep the dialogs open
 */

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CUSTOMERS] });
    },
  });
}

export function useCreateBankAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBankAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ACCOUNTS] });
    },
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ACCOUNTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TRANSACTIONS] });
    },
  });
}
