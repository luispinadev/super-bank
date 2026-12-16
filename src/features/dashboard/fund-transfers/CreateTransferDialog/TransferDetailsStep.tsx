'use client';

import Button from '@/design-system/input/Button';
import type { BankAccount } from '@/mock-db/types';
import Alert from '@mui/material/Alert';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import Stack from '@mui/material/Stack';
import { Fragment, useState } from 'react';
import AccountSummaryCard from '../AccountSummaryCard';
import TransferFundsForm, { TRANSFER_FUNDS_FORM_ID } from './TransferFundsForm';
import useTransferFundsFormState from './useTransferFundsFormState';

interface TransferDetailsStepProps {
  bankAccounts: BankAccount[];
  fromAccount: BankAccount;
  isSubmitting: boolean;
  onBack: () => void;
  onCancel: () => void;
  onCreated: () => void;
  setIsSubmitting: (v: boolean) => void;
}

/**
 * Step 2 of a transfer: where to, and how much.
 * Owns the form state, so that going back to step 1 resets it
 */
export default function TransferDetailsStep({
  bankAccounts,
  fromAccount,
  isSubmitting,
  onBack,
  onCancel,
  onCreated,
  setIsSubmitting,
}: TransferDetailsStepProps) {
  const [errorMessage, setErrorMessage] = useState<string>();
  const form = useTransferFundsFormState({
    fromAccount,
    onCreated,
    setIsSubmitting,
    setErrorMessage,
  });

  // back to the form, which keeps its values
  const handleTryAgain = () => setErrorMessage(undefined);

  // The keys keep React from reusing the DOM buttons between both views: "Try again"
  // would turn into the submit button during its own click, and submit the form
  return errorMessage ? (
    <Fragment key="error">
      <DialogContent>
        <Alert severity="error">{errorMessage}</Alert>
      </DialogContent>
      <DialogActions>
        <Button.Neutral onClick={onCancel}>Cancel</Button.Neutral>
        <Button.Neutral onClick={handleTryAgain}>Try again</Button.Neutral>
      </DialogActions>
    </Fragment>
  ) : (
    <Fragment key="form">
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Move money to another of your accounts or to an external account
        </DialogContentText>
        <Stack spacing={2}>
          <AccountSummaryCard account={fromAccount} />
          <TransferFundsForm
            form={form}
            fromAccount={fromAccount}
            bankAccounts={bankAccounts}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button.Neutral disabled={isSubmitting} onClick={onBack}>
          Back
        </Button.Neutral>
        <Button.Neutral
          loading={isSubmitting}
          type="submit"
          form={TRANSFER_FUNDS_FORM_ID}
        >
          Transfer funds
        </Button.Neutral>
      </DialogActions>
    </Fragment>
  );
}
