import { PageContainer } from '@/design-system/layout/PageContainer';
import PageTitle from '@/design-system/layout/PageTitle';
import TopBar from '@/design-system/navigation/TopBar/TopBar';
import LogoutButton from '@/features/auth/LogoutButton';
import AccountsCard from '@/features/dashboard/bank-accounts/BankAccountsCard';
import CustomerInfo from '@/features/dashboard/CustomerInfo';
import TransfersCard from '@/features/dashboard/fund-transfers/TransfersCard';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';

/**
 * This is where the customer can manage their bank accounts and fund transfers.
 * Note that, given that auth is out of scope, we are not checking for a valid session
 * before loading the page, which will cause an empety skeleton page to be shown.
 */
export default function CustomerDashboard() {
  return (
    <PageContainer>
      <TopBar>
        <LogoutButton />
      </TopBar>
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: 4 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <PageTitle
              title="Account management"
              summary="View your accounts and move funds between them."
            />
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
    </PageContainer>
  );
}
