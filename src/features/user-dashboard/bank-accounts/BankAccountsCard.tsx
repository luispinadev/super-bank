'use client';

import BankAccountsTable from '@/features/user-dashboard/bank-accounts/BankAccountsTable';
import { useGetCustomerBankAccounts } from '@/util/api/hooks';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function BankAccountsCard() {
  const { isLoading, accountDataLoaded, bankAccounts, hasError } =
    useGetCustomerBankAccounts();

  return (
    <Paper variant="outlined" sx={{ p: 3, minHeight: 440 }}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
        Accounts
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Balances by account and currency
      </Typography>

      {isLoading ? (
        <CircularProgress aria-label="Loading…" />
      ) : accountDataLoaded && bankAccounts.length === 0 ? (
        <Typography>No bank accounts</Typography>
      ) : hasError ? (
        <Typography>Error</Typography>
      ) : (
        <BankAccountsTable bankAccounts={bankAccounts} />
      )}
    </Paper>
  );
}
