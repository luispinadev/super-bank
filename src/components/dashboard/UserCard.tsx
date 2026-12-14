import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

type Currency = 'USD' | 'EUR' | 'GBP';

type Account = {
  id: number;
  ownerId: number;
  currency: Currency;
  balance: number;
};

const ACCOUNTS: Account[] = [
  { id: 1001, ownerId: 2048, currency: 'USD', balance: 18450 },
  { id: 1002, ownerId: 2048, currency: 'EUR', balance: 8200 },
  { id: 1003, ownerId: 3091, currency: 'GBP', balance: 4180 },
];

// Example rates: how many USD one unit of the currency is worth.
const USD_PER_UNIT: Record<Currency, number> = {
  USD: 1,
  EUR: 1.087,
  GBP: 1.27,
};

const TOTAL_BALANCE_USD = ACCOUNTS.reduce(
  (sum, account) => sum + account.balance * USD_PER_UNIT[account.currency],
  0,
);

const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function UserCard() {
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
      <Typography variant="overline" sx={{ letterSpacing: 1, opacity: 0.85 }}>
        Total balance · USD estimate
      </Typography>
      <Typography variant="h2" component="p" sx={{ fontWeight: 700 }}>
        {formatMoney(TOTAL_BALANCE_USD, 'USD')}
      </Typography>
      <Typography variant="body1" sx={{ opacity: 0.85 }}>
        Across {ACCOUNTS.length} accounts
      </Typography>
    </Paper>
  );
}
