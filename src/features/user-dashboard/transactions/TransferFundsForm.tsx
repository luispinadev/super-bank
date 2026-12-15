'use client';

import type { BankAccount } from '@/lib/mock-db/types';
import { ApiError, createTransfer } from '@/util/api/crud';
import { formatMoney, getExampleRate, type Currency } from '@/util/currency';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useForm } from '@tanstack/react-form';
import * as React from 'react';
import { z } from 'zod';

export const TRANSFER_FUNDS_FORM_ID = 'transfer-funds-form';

/*
 * Form schema
 */

/** option of the "To account" select, the account is then identified by its IBAN */
const EXTERNAL_ACCOUNT = 'external';

// length range of IBANs, the shortest and longest among all countries
const IBAN_MIN_LENGTH = 15;
const IBAN_MAX_LENGTH = 34;

// IBANs are commonly written in groups separated by spaces
const removeSpaces = (value: string) => value.replace(/\s/g, '');

interface TransferFundsValues {
  // account ids as strings, '' = nothing selected
  fromAccountId: string;
  toAccountId: string; // or EXTERNAL_ACCOUNT
  toIban: string; // only used for external accounts
  amount: number;
}

const defaultValues: TransferFundsValues = {
  fromAccountId: '',
  toAccountId: '',
  toIban: '',
  // NaN = empty number input; fails the schema with the "required" message
  amount: NaN,
};

const findAccount = (bankAccounts: BankAccount[], id: string) =>
  bankAccounts.find((account) => String(account.id) === id);

// By default zod skips object level checks while any field is invalid.
// We want them to run always, so that their errors show as soon as they apply
const always = () => true;

const createTransferFundsSchema = (bankAccounts: BankAccount[]) =>
  z
    .object({
      fromAccountId: z.string().min(1, 'From account is required'),
      toAccountId: z.string().min(1, 'To account is required'),
      toIban: z.string(),
      amount: z
        .number({ error: 'Amount is required' })
        .positive('Amount must be greater than 0')
        .multipleOf(0.01, 'Amount can have at most 2 decimals'),
    })
    .refine(
      ({ fromAccountId, toAccountId }) =>
        !fromAccountId || fromAccountId !== toAccountId,
      {
        path: ['toAccountId'],
        error: 'Choose a different account than the one you transfer from',
        when: always,
      },
    )
    .refine(
      ({ toAccountId, toIban }) => {
        const { length } = removeSpaces(toIban);
        return (
          toAccountId !== EXTERNAL_ACCOUNT ||
          (length >= IBAN_MIN_LENGTH && length <= IBAN_MAX_LENGTH)
        );
      },
      {
        path: ['toIban'],
        error: `IBAN must have between ${IBAN_MIN_LENGTH} and ${IBAN_MAX_LENGTH} characters`,
        when: always,
      },
    )
    .refine(
      ({ fromAccountId, amount }) => {
        const fromAccount = findAccount(bankAccounts, fromAccountId);
        // negated, so that an empty amount (NaN) only gets the "required" error
        return !fromAccount || !(amount > fromAccount.balance);
      },
      {
        path: ['amount'],
        error: 'Amount exceeds the balance of the account',
        when: always,
      },
    );

/*
 * Form state hook (so that it can be hoisted)
 */

export const useTransferFundsFormState = ({
  bankAccounts,
  onCreated,
  setIsSubmitting,
  setErrorMessage,
}: {
  bankAccounts: BankAccount[];
  onCreated: () => void;
  setIsSubmitting: (v: boolean) => void;
  setErrorMessage: (v: string | undefined) => void;
}) => {
  const form = useForm({
    defaultValues,
    validators: { onChange: createTransferFundsSchema(bankAccounts) },
    onSubmit: async ({ value }) => {
      const fromAccount = findAccount(bankAccounts, value.fromAccountId);
      if (!fromAccount) return; // not reachable, the options are these accounts

      setIsSubmitting(true);
      try {
        await createTransfer({
          originAccount: fromAccount.id,
          amount: value.amount,
          ...(value.toAccountId === EXTERNAL_ACCOUNT
            ? { destinationIban: removeSpaces(value.toIban) }
            : { destinationAccount: Number(value.toAccountId) }),
        });
        onCreated();
      } catch (error) {
        setErrorMessage(
          error instanceof ApiError && error.status === 404
            ? 'We could not find the destination account. Check the IBAN and try again.'
            : 'The transfer could not be completed.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });
  return form;
};

/*
 * Main component
 */

interface TransferFundsFormProps {
  form: ReturnType<typeof useTransferFundsFormState>;
  bankAccounts: BankAccount[];
}

const ACCOUNT_FIELDS = [
  { name: 'fromAccountId', label: 'From account' },
  { name: 'toAccountId', label: 'To account' },
] as const;

export default function TransferFundsForm({
  form,
  bankAccounts,
}: TransferFundsFormProps) {
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} id={TRANSFER_FUNDS_FORM_ID} noValidate>
      {/* the padding keeps the label of the first input from being cut off by the dialog */}
      <Stack spacing={2} sx={{ pt: 1 }}>
        {ACCOUNT_FIELDS.map(({ name, label }) => (
          <form.Field key={name} name={name}>
            {(field) => {
              const error = field.state.meta.isTouched
                ? field.state.meta.errors[0]?.message
                : undefined;
              return (
                <TextField
                  id={field.name}
                  name={field.name}
                  label={label}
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
                    <MenuItem key={account.id} value={String(account.id)}>
                      {account.name} ·{' '}
                      {formatMoney(
                        account.balance,
                        account.currency as Currency,
                      )}
                    </MenuItem>
                  ))}
                  {name === 'toAccountId' && (
                    <MenuItem value={EXTERNAL_ACCOUNT}>
                      External account
                    </MenuItem>
                  )}
                </TextField>
              );
            }}
          </form.Field>
        ))}

        <form.Subscribe selector={(state) => state.values}>
          {({ fromAccountId, toAccountId, amount }) => {
            const from = findAccount(bankAccounts, fromAccountId);
            const to = findAccount(bankAccounts, toAccountId);
            const fromCurrency = from?.currency as Currency | undefined;
            const toCurrency = to?.currency as Currency | undefined;
            const rate =
              fromCurrency && toCurrency
                ? getExampleRate(fromCurrency, toCurrency)
                : undefined;
            return (
              <>
                {toAccountId === EXTERNAL_ACCOUNT && (
                  <form.Field name="toIban">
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
                )}

                <form.Field name="amount">
                  {(field) => {
                    const error = field.state.meta.isTouched
                      ? field.state.meta.errors[0]?.message
                      : undefined;
                    return (
                      <TextField
                        id={field.name}
                        name={field.name}
                        label={
                          fromCurrency ? `Amount (${fromCurrency})` : 'Amount'
                        }
                        type="number"
                        required
                        fullWidth
                        slotProps={{ htmlInput: { min: 0.01, step: 'any' } }}
                        value={
                          Number.isNaN(field.state.value)
                            ? ''
                            : field.state.value
                        }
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

                {rate !== undefined && toCurrency && amount > 0 && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      bgcolor: 'grey.100',
                      borderColor: 'transparent',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Estimated recipient gets
                    </Typography>
                    <Typography
                      variant="h5"
                      component="p"
                      sx={{ fontWeight: 700 }}
                    >
                      {formatMoney(amount * rate, toCurrency)}
                    </Typography>
                    {fromCurrency !== toCurrency && (
                      <Typography variant="body2" color="text.secondary">
                        1 {fromCurrency} = {Number(rate.toFixed(4))}{' '}
                        {toCurrency} · Example rate
                      </Typography>
                    )}
                  </Paper>
                )}
              </>
            );
          }}
        </form.Subscribe>
      </Stack>
    </form>
  );
}
