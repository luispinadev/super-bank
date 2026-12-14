import OptionCard from '@/components/home/OptionCard';
import { PageSection } from '@/design-system/layout/PageSection';
import TopBar from '@/design-system/navigation/TopBar/TopBar';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';

export default function Home() {
  // login -> display list of existing users, user clicks, go
  // create -> form with name input, account creator with account name + currency + initial balance (reusable for later create/edit account)

  return (
    <Box>
      <TopBar />
      <PageSection>
        <Grid container spacing={4}>
          <Grid size={6}>
            <OptionCard
              label="Login to a previously set up account"
              action="Login"
              onClick={() => alert('login')}
            />
          </Grid>

          <Grid size={6}>
            <OptionCard
              label="Create a new account"
              action="Create Account"
              onClick={() => alert('Create Account')}
            />
          </Grid>
        </Grid>
      </PageSection>
    </Box>
  );
}
