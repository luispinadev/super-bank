import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface PageTitleProps {
  centered?: boolean;
  title: string;
  summary: string;
}
export default function PageTitle({
  centered,
  title,
  summary,
}: PageTitleProps) {
  return (
    <Box
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
      }}
    >
      <Typography
        align={centered ? 'center' : undefined}
        variant="h4"
        component="h1"
        sx={{ fontWeight: 700 }}
      >
        {title}
      </Typography>
      <Typography
        align={centered ? 'center' : undefined}
        variant="subtitle1"
        component="p" // an h6 by default
        color="text.secondary"
      >
        {summary}
      </Typography>
    </Box>
  );
}
