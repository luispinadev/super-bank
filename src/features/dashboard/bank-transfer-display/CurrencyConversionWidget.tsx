'use client';

import { Currency, formatMoney } from '@/util/currency';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export const TRANSFER_FUNDS_FORM_ID = 'transfer-funds-form';

interface CurrencyConversionWidgetProps {
  amount: number;
  fromCurrency: Currency;
  rate: number;
  toCurrency: Currency;
}

export default function CurrencyConversionWidget({
  amount,
  fromCurrency,
  rate,
  toCurrency,
}: CurrencyConversionWidgetProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        bgcolor: 'grey.100',
        borderColor: 'transparent',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Estimated recipient gets
      </Typography>
      <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
        {formatMoney(amount * rate, toCurrency)}
      </Typography>
      {fromCurrency !== toCurrency && (
        <Typography variant="body2" color="text.secondary">
          1 {fromCurrency} = {Number(rate.toFixed(4))} {toCurrency} · Example
          rate
        </Typography>
      )}
    </Paper>
  );
}
