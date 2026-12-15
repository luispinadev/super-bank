'use client';

import { CURRENCY_OPTIONS, type Currency } from '@/util/currency';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import * as React from 'react';
import { createUserWithAccount } from '@/util/api/crud';

/*
 * Form schema
 */

const createAccountSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  accountName: z.string().trim().min(1, 'Account name is required'),
  initialBalance: z
    .number({ error: 'Initial balance is required' })
    .min(1, 'Initial balance must be at least 1'),
  currency: z.enum(['EUR', 'GBP', 'USD']),
});

type CreateAccountValues = z.infer<typeof createAccountSchema>;

const defaultValues: CreateAccountValues = {
  firstName: '',
  lastName: '',
  accountName: '',
  // NaN = empty number input; fails the schema with the "required" message
  initialBalance: NaN,
  currency: 'EUR',
};

/*
 * Form state hook (so that it cna be hoisted)
 */

export const useCreateAccountFormState = ({
  setIsSubmitting,
  setIsCreated,
  setHasError,
}: {
  setIsSubmitting: (v: boolean) => void;
  setIsCreated: (v: boolean) => void;
  setHasError: (v: boolean) => void;
}) => {
  const form = useForm({
    defaultValues,
    validators: { onChange: createAccountSchema },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setHasError(false);
      try {
        await createUserWithAccount(createAccountSchema.parse(value));
        setIsCreated(true);
      } catch {
        // NOTE: real world, we would process error and display different messages (or even have different UI state) depending on the specific error
        setHasError(true);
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

interface CreateAccountFormProps {
  form: ReturnType<typeof useCreateAccountFormState>;
}

export default function CreateAccountForm({ form }: CreateAccountFormProps) {
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.handleSubmit();
  };

  return (
    <form onSubmit={handleSubmit} id="subscription-form" noValidate>
      <FormControl component="fieldset" fullWidth margin="normal">
        <FormLabel component="legend">Customer data</FormLabel>
        <form.Field name="firstName">
          {(field) => {
            const error = field.state.meta.isTouched
              ? field.state.meta.errors[0]?.message
              : undefined;
            return (
              <TextField
                id={field.name}
                name={field.name}
                label="First name"
                autoComplete="given-name"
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
        <form.Field name="lastName">
          {(field) => {
            const error = field.state.meta.isTouched
              ? field.state.meta.errors[0]?.message
              : undefined;
            return (
              <TextField
                id={field.name}
                name={field.name}
                label="Last name"
                autoComplete="family-name"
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
      </FormControl>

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
