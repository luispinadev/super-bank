import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

interface PageSectionProps {
  children: React.ReactNode;
}

export function PageSection({ children }: PageSectionProps) {
  return (
    <Box component="section" sx={{ py: { xs: 4, md: 6 } }}>
      <Container maxWidth={'lg'}>{children}</Container>
    </Box>
  );
}
