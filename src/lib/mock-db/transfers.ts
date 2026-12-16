import { getExampleRate, type Currency } from '@/util/currency';
import { mutate } from './store';
import type { BankAccount, Id, Transaction } from './types';

/** Who receives the transfer: an account id, or the IBAN when only that is known */
export type TransferDestination =
  | { destinationAccount: Id; destinationIban?: undefined }
  | { destinationIban: string; destinationAccount?: undefined };

export type TransferRequest = TransferDestination & {
  originAccount: Id;
  /** in the currency of the origin account */
  amount: number;
  /** free text, defaults to '' */
  reference?: string;
};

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

const findDestination = (accounts: BankAccount[], request: TransferRequest) => {
  if (request.destinationIban === undefined) {
    return accounts.find(({ id }) => id === request.destinationAccount);
  }
  const iban = normalizeIban(String(request.destinationIban));
  return accounts.find((account) => normalizeIban(account.iban) === iban);
};

/**
 * Moves the money and stores the transaction in a single write, so that a
 * transfer is never half applied. Throws before changing anything if invalid.
 */
export function createTransfer(request: TransferRequest): Promise<Transaction> {
  return mutate((db) => {
    const { originAccount, amount, reference = '' } = request;
    const origin = db.accounts.find(({ id }) => id === originAccount);
    if (!origin) throw new TransferError(422, 'Unknown origin account');

    const destination = findDestination(db.accounts, request);
    if (!destination) {
      throw new TransferError(404, 'Destination account not found');
    }
    if (destination.id === origin.id) {
      throw new TransferError(422, 'Origin and destination are the same');
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new TransferError(422, 'Invalid amount');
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
      originAccount: origin.id,
      destinationAccount: destination.id,
      date: new Date().toISOString(),
      amount,
      currency: origin.currency,
      reference,
    };
    db.transactions.push(transaction);
    return transaction;
  });
}
