'use client';

import { CURRENCY_OPTIONS, type Currency } from '@/util/currency';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

import { useCreateBankAccount } from '@/util/api/hooks';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import * as React from 'react';

/*
 * Form schema
 */

const createAccountSchema = z.object({
  accountName: z.string().trim().min(1, 'Account name is required'),
  initialBalance: z
    .number({ error: 'Initial balance is required' })
    .min(1, 'Initial balance must be at least 1')
    .max(1_000_000, 'Initial balance can be at most 1,000,000')
    .multipleOf(0.01, 'Initial balance can have at most 2 decimals'),
  currency: z.enum(['EUR', 'GBP', 'USD']),
});

type CreateBankAccountValues = z.infer<typeof createAccountSchema>;

const defaultValues: CreateBankAccountValues = {
  accountName: '',
  // NaN = empty number input; fails the schema with the "required" message
  initialBalance: NaN,
  currency: 'EUR',
};

/*
 * Form state hook (so that it cna be hoisted)
 */

export const useCreateBankAccountFormState = ({
  setIsSubmitting,
  onCreated,
  setHasError,
  userId,
}: {
  userId: number;
  setIsSubmitting: (v: boolean) => void;
  onCreated: () => void;
  setHasError: (v: boolean) => void;
}) => {
  const { mutateAsync: createBankAccount } = useCreateBankAccount();
  const form = useForm({
    defaultValues,
    validators: { onChange: createAccountSchema },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setHasError(false);
      try {
        await createBankAccount({
          ...createAccountSchema.parse(value),
          userId,
        });
        onCreated();
      } catch {
        // NOTE: real world, we would process error and display different messages (or even have different UI state) depending on the specific error
        setHasError(true);
        setIsSubmitting(false);
      }
      // not reset on success: the dialog stays clickable while it closes, and a
      // double click would submit again. It is reset when the dialog opens
    },
  });
  return form;
};

/*
 * Main component
 */

interface CreateBankAccountFormProps {
  form: ReturnType<typeof useCreateBankAccountFormState>;
}

export default function CreateBankAccountForm({
  form,
}: CreateBankAccountFormProps) {
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} id="subscription-form" noValidate>
      <FormControl component="fieldset" fullWidth margin="normal">
        <FormLabel component="legend">Bank account</FormLabel>
        <form.Field name="accountName">
          {(field) => {
            const error = field.state.meta.isTouched
              ? field.state.meta.errors[0]?.message
              : undefined;
            return (
              <TextField
                id={field.name}
                name={field.name}
                label="Account name"
                required
                fullWidth
                margin="dense"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={Boolean(error)}
                helperText={error}
              />
            );
          }}
        </form.Field>
        <Stack direction="row" spacing={2}>
          <form.Field name="initialBalance">
            {(field) => {
              const error = field.state.meta.isTouched
                ? field.state.meta.errors[0]?.message
                : undefined;
              return (
                <TextField
                  id={field.name}
                  name={field.name}
                  label="Initial balance"
                  type="number"
                  required
                  fullWidth
                  margin="dense"
                  slotProps={{ htmlInput: { min: 1, step: 'any' } }}
                  value={
                    Number.isNaN(field.state.value) ? '' : field.state.value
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

          {/* TODO:
              this field in particular should be made reusable and be enhanced
              with a masking behaviour to only allow valid input rather than having
              a validation rule for decimals.
          */}
          <form.Field name="currency">
            {(field) => (
              <TextField
                id={field.name}
                name={field.name}
                label="Currency"
                select
                required
                margin="dense"
                sx={{ minWidth: 200 }}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value as Currency)}
                onBlur={field.handleBlur}
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </form.Field>
        </Stack>
      </FormControl>
    </form>
  );
}
