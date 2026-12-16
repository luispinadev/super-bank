'use client';

import AccountLabel from '@/features/dashboard/fund-transfers/AccountLabel';
import type { BankAccount } from '@/mock-db/types';
import { getExampleRate, type Currency } from '@/util/currency';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import * as React from 'react';
import CurrencyConversionWidget from './CurrencyConversionWidget';
import useTransferFundsFormState, {
  EXTERNAL_ACCOUNT,
} from './useTransferFundsFormState';

export const TRANSFER_FUNDS_FORM_ID = 'transfer-funds-form';

interface TransferFundsFormProps {
  form: ReturnType<typeof useTransferFundsFormState>;
  fromAccount: BankAccount;
  bankAccounts: BankAccount[];
}

export default function TransferFundsForm({
  form,
  fromAccount,
  bankAccounts,
}: TransferFundsFormProps) {
  const fromCurrency = fromAccount.currency as Currency;

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} id={TRANSFER_FUNDS_FORM_ID} noValidate>
      <Stack spacing={2}>
        <form.Field name="toAccountIban">
          {(field) => {
            const error = field.state.meta.isTouched
              ? field.state.meta.errors[0]?.message
              : undefined;
            return (
              <TextField
                id={field.name}
                name={field.name}
                label="To account"
                select
                required
                fullWidth
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={Boolean(error)}
                helperText={error}
              >
                {bankAccounts.map((account) => (
                  <MenuItem
                    key={account.id}
                    value={account.iban}
                    disabled={account.iban === fromAccount.iban}
                  >
                    <AccountLabel
                      name={account.name}
                      currency={account.currency as Currency}
                      balance={account.balance}
                    />
                  </MenuItem>
                ))}
                <MenuItem value={EXTERNAL_ACCOUNT}>External account</MenuItem>
              </TextField>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.toAccountIban}>
          {(toAccountIban) =>
            toAccountIban === EXTERNAL_ACCOUNT && (
              <form.Field name="externalIban">
                {(field) => {
                  const error = field.state.meta.isTouched
                    ? field.state.meta.errors[0]?.message
                    : undefined;
                  return (
                    <TextField
                      id={field.name}
                      name={field.name}
                      label="Destination IBAN"
                      required
                      fullWidth
                      autoComplete="off"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      error={Boolean(error)}
                      helperText={error}
                    />
                  );
                }}
              </form.Field>
            )
          }
        </form.Subscribe>

        <form.Field name="amount">
          {(field) => {
            const error = field.state.meta.isTouched
              ? field.state.meta.errors[0]?.message
              : undefined;
            return (
              <TextField
                id={field.name}
                name={field.name}
                label={`Amount (${fromCurrency})`}
                type="number"
                required
                fullWidth
                slotProps={{ htmlInput: { min: 0.01, step: 'any' } }}
                value={Number.isNaN(field.state.value) ? '' : field.state.value}
                onChange={(e) =>
                  field.handleChange(
                    (e.target as HTMLInputElement).valueAsNumber,
                  )
                }
                onBlur={field.handleBlur}
                error={Boolean(error)}
                helperText={error}
              />
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.values}>
          {({ toAccountIban, amount }) => {
            // undefined for external accounts, as their currency is not known
            const toAccount = bankAccounts.find(
              ({ iban }) => iban === toAccountIban,
            );
            if (!toAccount || !(amount > 0)) return null;
            const toCurrency = toAccount.currency as Currency;
            return (
              <CurrencyConversionWidget
                fromCurrency={fromCurrency}
                toCurrency={toCurrency}
                rate={getExampleRate(fromCurrency, toCurrency)}
                amount={amount}
              />
            );
          }}
        </form.Subscribe>

        <form.Field name="reference">
          {(field) => (
            <TextField
              id={field.name}
              name={field.name}
              label="Reference (optional)"
              fullWidth
              autoComplete="off"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      </Stack>
    </form>
  );
}
