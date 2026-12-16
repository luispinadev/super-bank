export type Id = number;

export interface User {
  id: Id;
  creationDate: string; // ISO date string
}

export interface Customer {
  id: Id;
  userId: Id; // -> User.id
  firstName: string;
  lastName: string;
}

export interface BankAccount {
  id: Id;
  ownerId: Id; // -> User.id
  currency: string;
  balance: number;
  iban: string;
  name: string;
}

export interface Transaction {
  id: Id;
  originAccount: Id; // -> BankAccount.id
  destinationAccount: Id; // -> BankAccount.id
  date: string; // ISO date string
  amount: number;
  currency: string;
  reference: string; // free text, '' = none
  // not stored: added when listing, to identify accounts of other customers
  destinationIban?: string;
}

export interface Db {
  users: User[];
  customers: Customer[];
  accounts: BankAccount[];
  transactions: Transaction[];
}

export type Collection = keyof Db;
export type Entity = Db[Collection][number];

export const COLLECTIONS: readonly Collection[] = [
  'users',
  'customers',
  'accounts',
  'transactions',
];

export const isCollection = (name: string): name is Collection =>
  (COLLECTIONS as readonly string[]).includes(name);
