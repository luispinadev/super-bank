import { formatMoney, type Currency } from '@/util/currency';

interface AccountLabelProps {
  currency: Currency;
  balance: number;
  name: string;
}

/** text of an account in the account selects */
export default function AccountLabel({
  name,
  balance,
  currency,
}: AccountLabelProps) {
  return `${name} · ${formatMoney(balance, currency)}`;
}
