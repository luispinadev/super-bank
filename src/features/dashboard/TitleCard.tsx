import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function TitleCard() {
  return (
    <Box
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
      }}
    >
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        Account management
      </Typography>
      <Typography variant="subtitle1" color="text.secondary">
        View your accounts and move funds between them.
      </Typography>
    </Box>
  );
}
