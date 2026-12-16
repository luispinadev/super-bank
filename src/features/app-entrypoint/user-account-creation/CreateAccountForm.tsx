'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

import { useCreateUser } from '@/util/api/hooks';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import TextField from '@mui/material/TextField';
import * as React from 'react';

/*
 * Form schema
 */

const createAccountSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
});

type CreateAccountValues = z.infer<typeof createAccountSchema>;

const defaultValues: CreateAccountValues = {
  firstName: '',
  lastName: '',
};

/*
 * Form state hook (so that it cna be hoisted)
 */

export const useCreateAccountFormState = ({
  setIsSubmitting,
  onCreated,
  setHasError,
}: {
  setIsSubmitting: (v: boolean) => void;
  onCreated: (userId: number) => void;
  setHasError: (v: boolean) => void;
}) => {
  const { mutateAsync: createUser } = useCreateUser();
  const form = useForm({
    defaultValues,
    validators: { onChange: createAccountSchema },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setHasError(false);
      try {
        const { user } = await createUser(createAccountSchema.parse(value));
        onCreated(user.id);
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
    </form>
  );
}
