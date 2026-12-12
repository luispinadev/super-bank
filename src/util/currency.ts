// Supported currencies
export type Currency = 'USD' | 'EUR' | 'GBP';

// Dummy exchange rates: TODO: user API service
export const USD_PER_UNIT: Record<Currency, number> = {
  USD: 1,
  EUR: 1.087,
  GBP: 1.27,
};

export const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
