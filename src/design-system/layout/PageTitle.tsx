import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface PageTitleProps {
  title: string;
  summary: string;
}
export default function PageTitle({ title, summary }: PageTitleProps) {
  return (
    <Box
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
      }}
    >
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary">
        {summary}
      </Typography>
    </Box>
  );
}
