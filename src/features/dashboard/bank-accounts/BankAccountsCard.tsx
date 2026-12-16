'use client';

import { Loading } from '@/design-system/feedback/Loading';
import type { BankAccount } from '@/mock-db/types';
import { useGetCustomerBankAccounts } from '@/util/api/hooks';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import CreateBankAccountDialog from './CreateBankAccountDialog';
import BankAccountsTable from '@/features/dashboard/bank-accounts/BankAccountsTable';
import CreateTransferDialog from '@/features/dashboard/fund-transfers/CreateTransferDialog';

export default function BankAccountsCard() {
  const {
    data: bankAccounts = [],
    isError,
    isLoading,
    isSuccess,
  } = useGetCustomerBankAccounts();
  const [transferFrom, setTransferFrom] = useState<BankAccount>();

  return (
    <Paper variant="outlined" sx={{ p: 3, minHeight: 440 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap', // the button moves below the title on phones
          justifyContent: 'space-between', // Pushes sibling left and button right
          alignItems: 'center',
          gap: 2, // Prevents elements from touching on smaller screens
        }}
      >
        <Box>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
            Accounts
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Balances by account and currency
          </Typography>
        </Box>
        <CreateBankAccountDialog />
      </Box>
      {isLoading ? (
        <Loading />
      ) : isSuccess && bankAccounts.length === 0 ? (
        <Typography>No bank accounts</Typography>
      ) : isError ? (
        <Typography>Error fetching customer data</Typography>
      ) : (
        <BankAccountsTable
          bankAccounts={bankAccounts}
          onNewTransfer={setTransferFrom}
        />
      )}
      <CreateTransferDialog
        open={transferFrom !== undefined}
        fromAccount={transferFrom}
        onClose={() => setTransferFrom(undefined)}
      />
    </Paper>
  );
}
