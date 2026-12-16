'use client';

import {
  useGetCustomerBankAccounts,
  useGetCustomerInfo,
  useOnBalancesChanged,
} from '@/util/api/hooks';
import { formatMoney, getExampleRate, type Currency } from '@/util/currency';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

export default function CustomerInfo() {
  const { customerInfo } = useGetCustomerInfo();
  const { accountDataLoaded, bankAccounts, hasError, refetch } =
    useGetCustomerBankAccounts();
  useOnBalancesChanged(refetch);

  const totalBalance = bankAccounts.reduce(
    (total, { balance, currency }) =>
      total + balance * getExampleRate(currency as Currency, 'EUR'),
    0,
  );

  return (
    <Paper
      elevation={0}
      sx={{
        p: 4.5,
        mb: 3,
        color: 'common.white',
        bgcolor: 'primary.main',
      }}
    >
      {customerInfo && (
        // given that all the accounts have the same Owner ID; I'm showing the ID
        // here rather than next ot the individual accounts (the ID is in the requirements)
        <Typography variant="overline" sx={{ letterSpacing: 1, opacity: 0.85 }}>
          Welcome {customerInfo.firstName} {customerInfo.lastName} (ID:
          {customerInfo.userId})
        </Typography>
      )}
      {hasError ? (
        <Typography>Error loading your balance</Typography>
      ) : (
        <>
          <Typography variant="h2" component="p" sx={{ fontWeight: 700 }}>
            {accountDataLoaded ? (
              formatMoney(totalBalance, 'EUR')
            ) : (
              <Skeleton width={300} />
            )}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.85 }}>
            {accountDataLoaded ? (
              `Across ${bankAccounts.length} ${bankAccounts.length === 1 ? 'account' : 'accounts'}`
            ) : (
              <Skeleton width={140} />
            )}
          </Typography>
        </>
      )}
    </Paper>
  );
}
