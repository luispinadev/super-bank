'use client';

import type { TransferRequest } from '@/mock-db/transfers';
import type { BankAccount, Customer, Transaction, User } from '@/mock-db/types';
import { type Currency } from '@/util/currency';

/*
 * API UTILS
 *
 * Plain requests. Components use them through the hooks in `hooks.ts`, which
 * take care of caching and request state
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function getJson<T>(resource: string): Promise<T> {
  const response = await fetch(`/api/${resource}`);
  if (!response.ok) {
    throw new Error(`GET /api/${resource} failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

async function postJson<T>(resource: string, body: unknown): Promise<T> {
  const response = await fetch(`/api/${resource}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ApiError(
      `POST /api/${resource} failed (${response.status})`,
      response.status,
    );
  }
  return response.json() as Promise<T>;
}

// Fake IBAN, not valid in reality, this is all mock data. Normally this would be defined by the bank's back office
function randomIban(): string {
  const digits = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 10),
  ).join('');
  return `DK${digits}`;
}

/*
 * API OPERATIONS:
 * TODO: organize by domain as code grows
 */

export function getCustomers() {
  return getJson<Customer[]>('customers');
}

export function getCustomerByUserId(userId: string) {
  return getJson<Customer[]>(`customers?userId=${userId}`);
}

export function getBankAccounts(ownerId: string) {
  return getJson<BankAccount[]>(`accounts?ownerId=${ownerId}`);
}

/**
 * List the transactions from or to any of the given accounts, newest first
 */
export async function getTransactions(accountIBANs: string[]) {
  const results = await Promise.all(
    accountIBANs.map((iban) =>
      getJson<Transaction[]>(
        `transactions?accountIBAN=${encodeURIComponent(iban)}`,
      ),
    ),
  );
  // a transfer between two of the accounts is returned once for each of them
  const uniqueById = new Map(results.flat().map((t) => [t.id, t]));
  return [...uniqueById.values()].sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date),
  );
}

/**
 * Create a user account
 */
export async function createUser(values: {
  firstName: string;
  lastName: string;
}) {
  const user = await postJson<User>('users', {
    creationDate: new Date().toISOString(),
  });
  const customer = await postJson<Customer>('customers', {
    userId: user.id,
    firstName: values.firstName,
    lastName: values.lastName,
  });

  return { user, customer };
}

/**
 * Create a bank account
 */
export async function createBankAccount(values: {
  userId: number;
  accountName: string;
  initialBalance: number;
  currency: Currency;
}) {
  const account = await postJson<BankAccount>('accounts', {
    ownerId: values.userId,
    name: values.accountName,
    balance: values.initialBalance,
    currency: values.currency,
    iban: randomIban(),
  });
  return { account };
}

/**
 * Transfer money from an account of the user to another account, both identified
 * by their IBAN. The amount is in the currency of the origin account.
 * The reference is optional, and stored as an empty string if not provided.
 * Throws an ApiError with status 404 if the destination account doesn't exist
 */
export async function createTransfer(values: TransferRequest) {
  const transaction = await postJson<Transaction>('transfers', values);
  return { transaction };
}
