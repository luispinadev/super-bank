import LoginForm from '@/features/app-entrypoint/login/LoginForm';
import { CreateAccountCard } from '@/features/app-entrypoint/user-account-creation';
import { PageSection } from '@/design-system/layout/PageSection';
import TopBar from '@/design-system/navigation/TopBar/TopBar';
import LogoutButton from '@/features/auth/LogoutButton';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

/**
 * A mock homepage that facilitates access to the customer dashboard.
 * Allows for user account creation or login as existing user
 */
export default function Home() {
  return (
    <Box>
      <TopBar>
        <LogoutButton />
      </TopBar>
      <PageSection>
        <Stack spacing={4} sx={{ mx: 10 }}>
          <LoginForm />
          <CreateAccountCard />
        </Stack>
      </PageSection>
    </Box>
  );
}
