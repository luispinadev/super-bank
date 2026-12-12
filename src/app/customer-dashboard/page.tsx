import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddIcon from '@mui/icons-material/Add';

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

const APP_NAME = 'Super Bank';

const NAV_ITEMS = [
  { label: 'Accounts', href: '/customer-dashboard', active: true },
];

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

const CURRENCY_CHIP_COLOR: Record<
  Currency,
  'primary' | 'secondary' | 'success'
> = {
  USD: 'primary',
  EUR: 'secondary',
  GBP: 'success',
};

const TRANSFER_FORM = {
  fromAccountId: 1001,
  toAccountId: 1002,
  amount: '250.00',
  // Example rate shown in the design: 1 USD = 0.92 EUR
  exampleRate: 0.92,
};

const TOTAL_BALANCE_USD = ACCOUNTS.reduce(
  (sum, account) => sum + account.balance * USD_PER_UNIT[account.currency],
  0,
);

const fromAccount = ACCOUNTS.find((a) => a.id === TRANSFER_FORM.fromAccountId)!;
const toAccount = ACCOUNTS.find((a) => a.id === TRANSFER_FORM.toAccountId)!;
const ESTIMATED_RECIPIENT_AMOUNT =
  Number(TRANSFER_FORM.amount) * TRANSFER_FORM.exampleRate;

const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function CustomerDashboard() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Sidebar */}
      <Box
        component="aside"
        sx={{
          width: 240,
          flexShrink: 0,
          bgcolor: 'grey.900',
          color: 'common.white',
          p: 2,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', px: 1, py: 1.5, mb: 2 }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
            }}
          >
            L
          </Box>
          <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
            {APP_NAME}
          </Typography>
        </Stack>

        <Stack component="nav" spacing={0.5}>
          {NAV_ITEMS.map((item) => (
            <Button
              key={item.label}
              href={item.href}
              startIcon={<AccountBalanceIcon />}
              variant={item.active ? 'contained' : 'text'}
              color={item.active ? 'primary' : 'inherit'}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1.25,
                px: 2,
              }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      </Box>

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
          <Button
            href="/create-account"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ textTransform: 'none' }}
          >
            Create account
          </Button>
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
          {/* Accounts table */}
          <Paper variant="outlined" sx={{ p: 3, minHeight: 440 }}>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
              Accounts
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Balances by account and currency
            </Typography>

            <TableContainer>
              <Table aria-label="Accounts">
                <TableHead>
                  <TableRow>
                    <TableCell>Account</TableCell>
                    <TableCell>Owner ID</TableCell>
                    <TableCell>Currency</TableCell>
                    <TableCell align="right">Balance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ACCOUNTS.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.id}</TableCell>
                      <TableCell>{account.ownerId}</TableCell>
                      <TableCell>
                        <Chip
                          label={account.currency}
                          size="small"
                          color={CURRENCY_CHIP_COLOR[account.currency]}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        {formatMoney(account.balance, account.currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Transfer funds */}
          <Paper variant="outlined" component="section" sx={{ p: 3 }}>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
              Transfer funds
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Move money between two accounts.
            </Typography>

            <Stack spacing={2}>
              <TextField
                select
                label="From account"
                defaultValue={TRANSFER_FORM.fromAccountId}
                fullWidth
              >
                {ACCOUNTS.map((account) => (
                  <MenuItem key={account.id} value={account.id}>
                    {account.id} · {account.currency}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="To account"
                defaultValue={TRANSFER_FORM.toAccountId}
                fullWidth
              >
                {ACCOUNTS.map((account) => (
                  <MenuItem key={account.id} value={account.id}>
                    {account.id} · {account.currency}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label={`Amount (${fromAccount.currency})`}
                defaultValue={TRANSFER_FORM.amount}
                fullWidth
                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              />

              <Paper
                variant="outlined"
                sx={{ p: 2, bgcolor: 'grey.100', borderColor: 'transparent' }}
              >
                <Typography variant="body2" color="text.secondary">
                  Estimated recipient gets
                </Typography>
                <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
                  {formatMoney(ESTIMATED_RECIPIENT_AMOUNT, toAccount.currency)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  1 {fromAccount.currency} = {TRANSFER_FORM.exampleRate}{' '}
                  {toAccount.currency} · Example rate
                </Typography>
              </Paper>

              <Button
                variant="contained"
                size="large"
                fullWidth
                sx={{ textTransform: 'none' }}
              >
                Review transfer
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
