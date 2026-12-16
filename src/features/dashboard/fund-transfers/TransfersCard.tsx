'use client';

import { Loading } from '@/design-system/feedback/Loading';
import Button from '@/design-system/input/Button';
import { useGetCustomerTransactions } from '@/util/api/hooks';
import { useAuthSession } from '@/util/auth';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CreateTransferDialog from './CreateTransferDialog';
import TransfersTable from './TransfersTable';
import { useState } from 'react';

const LATEST_COUNT = 5;

export default function TransfersCard() {
  const { userId } = useAuthSession();
  const { bankAccounts, isError, isLoading, isSuccess, transactions } =
    useGetCustomerTransactions();

  const [dialogVisible, setDialogVisible] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const handleToggleShowAll = () => {
    setShowAll(!showAll);
  };
  const transactionTableRows = showAll
    ? transactions
    : transactions.slice(0, LATEST_COUNT);

  return (
    <Paper variant="outlined" sx={{ p: 3, minHeight: 440 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          columnGap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ mb: 1 }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
            Fund Transfers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Latest transfers from and to your accounts
          </Typography>
        </Box>
        <Button.Primary
          startIcon={<AddIcon />}
          disabled={!userId}
          onClick={() => setDialogVisible(true)}
        >
          Create transfer
        </Button.Primary>
        <CreateTransferDialog
          open={dialogVisible}
          onClose={() => setDialogVisible(false)}
        />
      </Box>
      {isLoading ? (
        <Loading />
      ) : isError ? (
        <Typography>Error loading data</Typography>
      ) : isSuccess && transactions.length === 0 ? (
        <Typography>No fund transfers</Typography>
      ) : isSuccess ? (
        <>
          <TransfersTable
            transactions={transactionTableRows}
            bankAccounts={bankAccounts}
          />
          {transactions.length > LATEST_COUNT && (
            <Button.Neutral
              aria-label={
                showAll ? 'Show less transactions' : 'See all transactions'
              }
              onClick={handleToggleShowAll}
              sx={{ mt: 1 }}
            >
              {showAll ? 'Show less' : 'See all'}
            </Button.Neutral>
          )}
        </>
      ) : null}
    </Paper>
  );
}
