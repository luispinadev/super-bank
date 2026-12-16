import type { BankAccount } from '@/mock-db/types';
import { formatMoney, type Currency } from '@/util/currency';

/** text of an account in the account selects */
export const accountLabel = ({ name, balance, currency }: BankAccount) =>
  `${name} · ${formatMoney(balance, currency as Currency)}`;
