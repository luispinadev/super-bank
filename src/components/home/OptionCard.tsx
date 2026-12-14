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
    <Paper component="section">
      <Container>
        <Typography>{label}</Typography>
        <Button.Primary onClick={onClick}>{action}</Button.Primary>
      </Container>
    </Paper>
  );
}
