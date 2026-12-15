// Supported currencies
export type Currency = 'USD' | 'EUR' | 'GBP';

export const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: 'EUR', label: 'Euro (EUR)' },
  { value: 'GBP', label: 'British pound (GBP)' },
  { value: 'USD', label: 'US dollar (USD)' },
];

export const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);

// Example rates: how many USD one unit of the currency is worth.
export const USD_PER_UNIT: Record<Currency, number> = {
  USD: 1,
  EUR: 1.087,
  GBP: 1.27,
};

/** Example rate: how many units of `to` one unit of `from` is worth */
export const getExampleRate = (from: Currency, to: Currency) =>
  USD_PER_UNIT[from] / USD_PER_UNIT[to];
