import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

interface PageSectionProps {
  children: React.ReactNode;
}

/**
 * Outwardmost container for pages
 */
export function PageContainer({ children }: PageSectionProps) {
  return (
    // Note: dvh (dynamic viewport height) adjusts based on the visible area of the viewport, accounting for changes like browser UI elements appearing or disappearing, while vh (viewport height) is a fixed percentage of the viewport height that does not adapt to these changes
    <Box sx={{ minHeight: '100dvh' }}>
      <Container maxWidth={'xl'}>{children}</Container>
    </Box>
  );
}
