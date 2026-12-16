'use client';

import Button from '@/design-system/input/Button';
import { useAuthSession } from '@/util/auth';
import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useState } from 'react';
import CreateBankAccountForm, {
  useCreateBankAccountFormState,
} from './CreateBankAccountForm';

interface CreateBankAccountDialogProps {
  onSuccess: () => void;
}

export default function CreateBankAccountDialog({
  onSuccess,
}: CreateBankAccountDialogProps) {
  const { userId } = useAuthSession();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleCreated = () => {
    setDialogVisible(false);
    onSuccess();
  };

  const createBankAccountForm = useCreateBankAccountFormState({
    userId: Number(userId),
    setIsCreated: handleCreated,
    setIsSubmitting,
    setHasError,
  });

  const handleClickOpen = () => {
    // reset here rather than on close, so the form doesn't visibly clear during the exit transition
    createBankAccountForm.reset();
    setIsSubmitting(false);
    setHasError(false);
    setDialogVisible(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setDialogVisible(false);
  };

  return (
    <>
      <Button.Primary
        startIcon={<AddIcon />}
        disabled={!userId}
        onClick={handleClickOpen}
      >
        Create account
      </Button.Primary>
      <Dialog open={dialogVisible} onClose={handleClose}>
        <DialogTitle>Create bank account</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Choose a name, currency and initial balance for your new account
          </DialogContentText>
          {hasError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Error creating bank account
            </Alert>
          )}
          <CreateBankAccountForm form={createBankAccountForm} />
        </DialogContent>
        <DialogActions>
          <Button.Neutral disabled={isSubmitting} onClick={handleClose}>
            Cancel
          </Button.Neutral>
          <Button.Neutral
            loading={isSubmitting}
            type="submit"
            form="subscription-form"
          >
            Create account
          </Button.Neutral>
        </DialogActions>
      </Dialog>
    </>
  );
}
