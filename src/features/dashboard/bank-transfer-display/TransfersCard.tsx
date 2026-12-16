'use client';

import { Loading } from '@/design-system/feedback/Loading';
import Button from '@/design-system/input/Button';
import { useGetCustomerTransactions } from '@/util/api/hooks';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CreateTransactionDialog from './CreateTransferDialog';
import TransfersTable from './TransfersTable';

const LATEST_COUNT = 5;

export default function TransfersCard() {
  const {
    bankAccounts,
    hasError,
    isLoading,
    refetch,
    transactionDataLoaded,
    transactions,
  } = useGetCustomerTransactions();

  // TODO: open the "see all" dialog or display full list in table + add filtering options
  const handleSeeAll = () => {
    alert('See all transactions');
  };

  return (
    <Paper variant="outlined" sx={{ p: 3, minHeight: 440 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap', // the button goes below the title when the card is narrow
          justifyContent: 'space-between',
          alignItems: 'center',
          columnGap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ mb: 1 }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
            Transactions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Latest transfers from and to your accounts
          </Typography>
        </Box>
        <CreateTransactionDialog onSuccess={refetch} />
      </Box>
      {isLoading ? (
        <Loading />
      ) : hasError ? (
        <Typography>Error</Typography>
      ) : transactionDataLoaded && transactions.length === 0 ? (
        <Typography>No transactions</Typography>
      ) : transactionDataLoaded ? (
        <>
          <TransfersTable
            transactions={transactions.slice(0, LATEST_COUNT)}
            bankAccounts={bankAccounts}
          />
          <Button.Neutral
            aria-label="See all transactions"
            onClick={handleSeeAll}
            sx={{ mt: 1 }}
          >
            See all
          </Button.Neutral>
        </>
      ) : null}
    </Paper>
  );
}
