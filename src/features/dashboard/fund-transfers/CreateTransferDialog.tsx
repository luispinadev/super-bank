'use client';

import { Loading } from '@/design-system/feedback/Loading';
import Button from '@/design-system/input/Button';
import {
  notifyBalancesChanged,
  useGetCustomerBankAccounts,
} from '@/util/api/hooks';
import { useAuthSession } from '@/util/auth';
import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Snackbar from '@mui/material/Snackbar';
import { Fragment, useState } from 'react';
import TransferFundsForm, {
  TRANSFER_FUNDS_FORM_ID,
  useTransferFundsFormState,
} from './TransferFundsForm';

interface CreateTransferDialogProps {
  onSuccess: () => void;
}

export default function CreateTransferDialog({
  onSuccess,
}: CreateTransferDialogProps) {
  const { userId } = useAuthSession();
  const {
    accountDataLoaded,
    bankAccounts,
    hasError: hasAccountsError,
    refetch: refetchAccounts,
  } = useGetCustomerBankAccounts();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  // NOTE: (maintenance) the boilerplate for Snackbar usage (in this case toggled by `SuccessVisible`) would go into the "design-systen/feedback" folder
  // to avoid this verbose implementation and the code duplication
  const [successVisible, setSuccessVisible] = useState(false);

  const handleCreated = () => {
    setDialogVisible(false);
    setSuccessVisible(true);
    notifyBalancesChanged();
    onSuccess();
  };

  const transferFundsForm = useTransferFundsFormState({
    bankAccounts,
    onCreated: handleCreated,
    setIsSubmitting,
    setErrorMessage,
  });

  const handleClickOpen = () => {
    // reset here rather than on close, so the form doesn't visibly clear during the exit transition
    transferFundsForm.reset();
    setIsSubmitting(false);
    setErrorMessage(undefined);
    setSuccessVisible(false);
    // accounts may have been created since the last load
    refetchAccounts();
    setDialogVisible(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setDialogVisible(false);
  };

  // back to the form, which keeps its values
  const handleTryAgain = () => setErrorMessage(undefined);

  const canTransfer = accountDataLoaded && bankAccounts.length > 0;

  return (
    <>
      <Button.Primary
        startIcon={<AddIcon />}
        disabled={!userId}
        onClick={handleClickOpen}
      >
        Create transfer
      </Button.Primary>
      <Dialog
        open={dialogVisible}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
        aria-labelledby="create-transfer-title"
      >
        <DialogTitle id="create-transfer-title">Transfer funds</DialogTitle>
        {/* The keys keep React from reusing the DOM buttons between both views: "Try again"
            would turn into the submit button during its own click, and submit the form */}
        {errorMessage ? (
          <Fragment key="error">
            <DialogContent>
              <Alert severity="error">{errorMessage}</Alert>
            </DialogContent>
            <DialogActions>
              <Button.Neutral onClick={handleClose}>Cancel</Button.Neutral>
              <Button.Neutral onClick={handleTryAgain}>
                Try again
              </Button.Neutral>
            </DialogActions>
          </Fragment>
        ) : (
          <Fragment key="form">
            <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                Move money between your accounts or to an external account
              </DialogContentText>
              {hasAccountsError ? (
                <Alert severity="error">Error loading your accounts</Alert>
              ) : !accountDataLoaded ? (
                <Loading />
              ) : canTransfer ? (
                <TransferFundsForm
                  form={transferFundsForm}
                  bankAccounts={bankAccounts}
                />
              ) : (
                <Alert severity="info">
                  You need a bank account to make a transfer
                </Alert>
              )}
            </DialogContent>
            <DialogActions>
              <Button.Neutral disabled={isSubmitting} onClick={handleClose}>
                Cancel
              </Button.Neutral>
              <Button.Neutral
                loading={isSubmitting}
                disabled={!canTransfer}
                type="submit"
                form={TRANSFER_FUNDS_FORM_ID}
              >
                Transfer funds
              </Button.Neutral>
            </DialogActions>
          </Fragment>
        )}
      </Dialog>
      <Snackbar
        open={successVisible}
        autoHideDuration={5000}
        onClose={() => setSuccessVisible(false)}
      >
        <Alert severity="success" variant="filled">
          Transfer completed
        </Alert>
      </Snackbar>
    </>
  );
}
