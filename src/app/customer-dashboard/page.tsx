import TopBar from '@/design-system/navigation/TopBar/TopBar';
import AccountsCard from '@/features/dashboard/bank-accounts/BankAccountsCard';
import CustomerInfo from '@/features/dashboard/bank-accounts/CustomerInfo';
import TransfersCard from '@/features/dashboard/bank-transfer-display/TransfersCard';
import TitleCard from '@/features/dashboard/TitleCard';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';

export default function CustomerDashboard() {
  return (
    <Container maxWidth="xl">
      <TopBar />
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: 4 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TitleCard />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <CustomerInfo />
          </Grid>
          <Grid size={{ xs: 12, md: 12, xl: 6 }}>
            <AccountsCard />
          </Grid>
          <Grid size={{ xs: 12, md: 12, xl: 6 }}>
            <TransfersCard />
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
}
