'use client';

import Button from '@/design-system/input/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

interface OptionCardProps {
  label: string;
  action: string;
  onClick: VoidFunction;
}

export default function OptionCard({
  label,
  action,
  onClick,
}: OptionCardProps) {
  return (
    <Paper sx={{ display: 'flex', width: '100%', maxWidth: 600 }}>
      <Container
        sx={{ m: 2, p: 1, display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Typography variant="h6" component="h2">
          {label}
        </Typography>
        <Button.Primary onClick={onClick}>{action}</Button.Primary>
      </Container>
    </Paper>
  );
}
