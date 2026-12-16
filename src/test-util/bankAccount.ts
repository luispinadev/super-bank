import type { BankAccount } from '@/mock-db/types';
import { TEST_USER_ID } from './renderWithSession';

export const ibanOf = (accountId: number) =>
  `DK${String(accountId).padStart(16, '0')}`;

/** A bank account of the logged in test user */
export const bankAccount = (
  id: number,
  name: string,
  currency: string,
  balance: number,
): BankAccount => ({
  id,
  ownerId: TEST_USER_ID,
  name,
  currency,
  balance,
  iban: ibanOf(id),
});
