// Supported currencies
export type Currency = 'USD' | 'EUR' | 'GBP';

export const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: 'EUR', label: 'Euro (EUR)' },
  { value: 'GBP', label: 'British pound (GBP)' },
  { value: 'USD', label: 'US dollar (USD)' },
];

export const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
