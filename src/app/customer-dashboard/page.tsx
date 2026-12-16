import TopBar from '@/design-system/navigation/TopBar/TopBar';
import AccountsCard from '@/features/dashboard/bank-accounts/BankAccountsCard';
import CustomerInfo from '@/features/dashboard/bank-accounts/CustomerInfo';
import TransfersCard from '@/features/dashboard/bank-transfer-display/TransfersCard';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function CustomerDashboard() {
  return (
    <Container>
      <TopBar />
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: 4 }}>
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

        <CustomerInfo />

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
