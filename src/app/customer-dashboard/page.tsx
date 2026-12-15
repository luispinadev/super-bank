import TopBar from '@/design-system/navigation/TopBar/TopBar';
import AccountsCard from '@/features/user-dashboard/bank-accounts/BankAccountsCard';
import TransfersCard from '@/features/user-dashboard/transactions/TransfersCard';
import { USD_PER_UNIT } from '@/util/currency';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

/* -------------------------------------------------------------------------- */
/* Mock data (to be replaced by the mock API later)                           */
/* -------------------------------------------------------------------------- */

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

const TOTAL_BALANCE_USD = ACCOUNTS.reduce(
  (sum, account) => sum + account.balance * USD_PER_UNIT[account.currency],
  0,
);

const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function CustomerDashboard() {
  return (
    <Container>
      <TopBar />

      {/* Main content */}
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: 4 }}>
        {/* Header */}
        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
              Account management
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              View your accounts and move funds between them.
            </Typography>
          </Box>
        </Stack>

        {/* Total balance banner */}
        <Paper
          elevation={0}
          sx={{
            p: 4.5,
            mb: 3,
            color: 'common.white',
            bgcolor: 'primary.main',
          }}
        >
          <Typography
            variant="overline"
            sx={{ letterSpacing: 1, opacity: 0.85 }}
          >
            Total balance · USD estimate
          </Typography>
          <Typography variant="h2" component="p" sx={{ fontWeight: 700 }}>
            {formatMoney(TOTAL_BALANCE_USD, 'USD')}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.85 }}>
            Across {ACCOUNTS.length} accounts
          </Typography>
        </Paper>

        {/* Accounts + Transfer */}
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
            alignItems: 'start',
          }}
        >
          <AccountsCard />

          <TransfersCard />
        </Box>
      </Box>
    </Container>
  );
}
