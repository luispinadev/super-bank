import { getExampleRate, type Currency } from '@/util/currency';
import { mutate } from './store';
import type { BankAccount, Transaction } from './types';

/** IBANs may contain spaces and lower case letters */
export interface TransferRequest {
  originAccountIBAN: string;
  destinationAccountIBAN: string;
  /** in the currency of the origin account */
  amount: number;
  /** free text, defaults to '' */
  reference?: string;
  /** whether the user chose to transfer to an external account */
  externalTransfer: boolean;
}

export class TransferError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const normalizeIban = (iban: string) => iban.replace(/\s/g, '').toUpperCase();

const roundCents = (value: number) => Math.round(value * 100) / 100;

const findAccount = (accounts: BankAccount[], iban: string) => {
  // the request body is not validated, so the IBAN could be missing
  const normalized = normalizeIban(String(iban));
  return accounts.find((account) => normalizeIban(account.iban) === normalized);
};

/**
 * Moves the money and stores the transaction in a single write, so that a
 * transfer is never half applied. Throws before changing anything if invalid.
 */
export function createTransfer(request: TransferRequest): Promise<Transaction> {
  return mutate((db) => {
    // the request body is not validated, so externalTransfer could be missing
    const { amount, reference = '', externalTransfer = false } = request;
    const origin = findAccount(db.accounts, request.originAccountIBAN);
    if (!origin) throw new TransferError(422, 'Unknown origin account');

    const destination = findAccount(
      db.accounts,
      request.destinationAccountIBAN,
    );
    if (!destination) {
      throw new TransferError(404, 'Destination account not found');
    }
    if (destination.id === origin.id) {
      throw new TransferError(422, 'Origin and destination are the same');
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new TransferError(422, 'Invalid amount');
    }
    if (roundCents(amount) !== amount) {
      throw new TransferError(422, 'Amount has more than 2 decimals');
    }
    if (amount > origin.balance) {
      throw new TransferError(422, 'Insufficient funds');
    }

    const rate = getExampleRate(
      origin.currency as Currency,
      destination.currency as Currency,
    );
    origin.balance = roundCents(origin.balance - amount);
    destination.balance = roundCents(destination.balance + amount * rate);

    const transaction: Transaction = {
      id: db.transactions.reduce((max, { id }) => Math.max(max, id), 0) + 1,
      originAccountIBAN: origin.iban,
      destinationAccountIBAN: destination.iban,
      date: new Date().toISOString(),
      amount,
      currency: origin.currency,
      reference,
      externalTransfer,
    };
    db.transactions.push(transaction);
    return transaction;
  });
}
