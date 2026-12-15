'use client';

import OptionCard from '@/features/app-entrypoint/OptionCard';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import CreateAccountForm, {
  useCreateAccountFormState,
} from './CreateAccountForm';
import CreateAccountSuccess from './CreateAccountSuccess';

export default function CreateAccountCard() {
  const router = useRouter();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [hasError, setHasError] = useState(false);

  const createAccountForm = useCreateAccountFormState({
    setIsCreated,
    setIsSubmitting,
    setHasError,
  });

  const resetDialog = () => {
    createAccountForm.reset();
    setIsCreated(false);
    setHasError(false);
  };

  const handleClickOpen = () => {
    setDialogVisible(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setDialogVisible(false);
    resetDialog();
  };

  return (
    <>
      <OptionCard
        label="Create new user account"
        action="Create account"
        onClick={handleClickOpen}
      />
      <Dialog open={dialogVisible} onClose={handleClose}>
        <DialogTitle>
          {isCreated ? 'Account created' : 'Create account'}
        </DialogTitle>
        {isCreated ? (
          <CreateAccountSuccess
            onGoToAccount={() => router.push('/customer-dashboard')}
            onCreateAnother={resetDialog}
            onGoHome={handleClose}
          />
        ) : (
          <>
            <DialogContent>
              <DialogContentText>
                Provide some details to create your account at Super Bank
              </DialogContentText>
              {hasError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Error creating user
                </Alert>
              )}
              <CreateAccountForm form={createAccountForm} />
            </DialogContent>
            <DialogActions>
              <Button disabled={isSubmitting} onClick={handleClose}>
                Cancel
              </Button>
              <Button
                loading={isSubmitting}
                type="submit"
                form="subscription-form"
              >
                Create Account
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}
