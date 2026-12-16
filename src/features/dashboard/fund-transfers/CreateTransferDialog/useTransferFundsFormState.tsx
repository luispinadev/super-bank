'use client';

import type { BankAccount } from '@/mock-db/types';
import { ApiError } from '@/util/api/crud';
import { useCreateTransfer } from '@/util/api/hooks';
import { normalizeIban } from '@/util/iban';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

/*
 * Form schema
 */

/** option of the "To account" select, the IBAN is then typed in by the user */
export const EXTERNAL_ACCOUNT = 'external';

// length range of IBANs, the shortest and longest among all countries
const IBAN_MIN_LENGTH = 15;
const IBAN_MAX_LENGTH = 34;

interface TransferFundsValues {
  toAccountIban: string; // or EXTERNAL_ACCOUNT, '' = nothing selected
  externalIban: string; // only used for external accounts
  amount: number;
  reference: string; // optional
}

const defaultValues: TransferFundsValues = {
  toAccountIban: '',
  externalIban: '',
  // NaN = empty number input; fails the schema with the "required" message
  amount: NaN,
  reference: '',
};

// By default zod skips object level checks while any field is invalid.
// We want them to run always, so that their errors show as soon as they apply
const always = () => true;

const createTransferFundsSchema = (fromAccount: BankAccount) =>
  z
    .object({
      toAccountIban: z.string().min(1, 'To account is required'),
      externalIban: z.string(),
      amount: z
        .number({ error: 'Amount is required' })
        .positive('Amount must be greater than 0')
        .max(fromAccount.balance, 'Amount exceeds the balance of the account')
        .multipleOf(0.01, 'Amount can have at most 2 decimals'),
      reference: z.string(),
    })
    .refine(
      ({ toAccountIban, externalIban }) => {
        const { length } = normalizeIban(externalIban);
        return (
          toAccountIban !== EXTERNAL_ACCOUNT ||
          (length >= IBAN_MIN_LENGTH && length <= IBAN_MAX_LENGTH)
        );
      },
      {
        path: ['externalIban'],
        error: `IBAN must have between ${IBAN_MIN_LENGTH} and ${IBAN_MAX_LENGTH} characters`,
        when: always,
      },
    )
    .refine(
      ({ toAccountIban, externalIban }) =>
        toAccountIban !== EXTERNAL_ACCOUNT ||
        normalizeIban(externalIban) !== normalizeIban(fromAccount.iban),
      {
        path: ['externalIban'],
        error:
          'This is the account you are transferring from. Enter a different IBAN',
        when: always,
      },
    );

/*
 * Form state hook (so that it can be hoisted)
 */

export default function useTransferFundsFormState({
  fromAccount,
  onCreated,
  setIsSubmitting,
  setErrorMessage,
}: {
  fromAccount: BankAccount;
  onCreated: () => void;
  setIsSubmitting: (v: boolean) => void;
  setErrorMessage: (v: string | undefined) => void;
}) {
  const { mutateAsync: createTransfer } = useCreateTransfer();
  const form = useForm({
    defaultValues,
    validators: { onChange: createTransferFundsSchema(fromAccount) },
    onSubmit: async ({ value }) => {
      // TODO: small bug: If someone picks "External account" and types the IBAN of one of their own accounts, it's still marked as external"
      // in reality, this external flag would best be set by the BE, by checking wether the IBAN belongs to bank..
      const externalTransfer = value.toAccountIban === EXTERNAL_ACCOUNT;

      setIsSubmitting(true);
      try {
        await createTransfer({
          originAccountIBAN: fromAccount.iban,
          destinationAccountIBAN: externalTransfer
            ? normalizeIban(value.externalIban)
            : value.toAccountIban,
          amount: value.amount,
          reference: value.reference.trim(),
          externalTransfer,
        });
        onCreated();
      } catch (error) {
        setErrorMessage(
          error instanceof ApiError && error.status === 404
            ? 'We could not find the destination account. Check the IBAN and try again.'
            : 'The transfer could not be completed.',
        );
        setIsSubmitting(false);
      }
      // not reset on success: the dialog stays clickable while it closes, and a
      // double click would submit again. It is reset when the dialog opens
    },
  });
  return form;
}
