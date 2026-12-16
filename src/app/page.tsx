import { PageContainer } from '@/design-system/layout/PageContainer';
import { PageSection } from '@/design-system/layout/PageSection';
import TopBar from '@/design-system/navigation/TopBar/TopBar';
import LoginForm from '@/features/app-entrypoint/login/LoginForm';
import { CreateAccountCard } from '@/features/app-entrypoint/user-account-creation';
import LogoutButton from '@/features/auth/LogoutButton';
import Stack from '@mui/material/Stack';

/**
 * A mock homepage that facilitates access to the customer dashboard.
 * Allows for mock user account creation or login as existing user
 */
export default function Home() {
  return (
    <PageContainer>
      <TopBar>
        <LogoutButton />
      </TopBar>
      <PageSection>
        <Stack spacing={4} sx={{ mx: 10 }}>
          <LoginForm />
          <CreateAccountCard />
        </Stack>
      </PageSection>
    </PageContainer>
  );
}
