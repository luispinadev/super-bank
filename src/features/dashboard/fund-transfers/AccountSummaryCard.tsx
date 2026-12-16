'use client';

import type { BankAccount } from '@/mock-db/types';
import { formatMoney, type Currency } from '@/util/currency';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function AccountSummaryCard({
  account,
}: {
  account: BankAccount;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography sx={{ fontWeight: 700 }}>{account.name}</Typography>
      <Typography variant="body2" color="text.secondary">
        {account.iban}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Balance: {formatMoney(account.balance, account.currency as Currency)}
      </Typography>
    </Paper>
  );
}
