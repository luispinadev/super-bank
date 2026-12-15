'use client';

import type { BankAccount, Customer, User } from '@/lib/mock-db/types';
import { type Currency } from '@/util/currency';

/*
 * API UTILS
 *
 * NOTE: In a real app, we use a robust library to handle request auth, batching, caching, state mgmt, etc.
 */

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
    throw new Error(`POST /api/${resource} failed (${response.status})`);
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
 * TODO: colocate with components? organize by domain
 */

/**
 * List all customers (the personal data of each user account)
 */
export function getCustomers() {
  return getJson<Customer[]>('customers');
}

export function getBankAccounts(ownerId: string) {
  return getJson<BankAccount[]>(`accounts?ownerId=${ownerId}`);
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
