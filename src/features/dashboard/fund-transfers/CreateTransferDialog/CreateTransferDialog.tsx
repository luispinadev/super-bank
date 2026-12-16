'use client';

import Button from '@/design-system/input/Button';
import {
  notifyBalancesChanged,
  useGetCustomerBankAccounts,
} from '@/util/api/hooks';
import { useAuthSession } from '@/util/auth';
import AddIcon from '@mui/icons-material/Add';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import Snackbar from '@mui/material/Snackbar';
import { useState } from 'react';
import SelectAccountStep from './SelectAccountStep';
import TransferDetailsStep from './TransferDetailsStep';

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
  const [fromAccountIban, setFromAccountIban] = useState('');
  const [isAccountConfirmed, setIsAccountConfirmed] = useState(false);
  const fromAccount = bankAccounts.find(({ iban }) => iban === fromAccountIban);

  // NOTE: (maintenance) the boilerplate for Snackbar usage (in this case toggled by `SuccessVisible`) would go into the "design-systen/feedback" folder
  // to avoid this verbose implementation and the code duplication
  const [successVisible, setSuccessVisible] = useState(false);

  const handleCreated = () => {
    setDialogVisible(false);
    setSuccessVisible(true);
    notifyBalancesChanged();
    onSuccess();
  };

  const handleClickOpen = () => {
    // reset here rather than on close, so the dialog doesn't visibly jump to step 1 during the exit transition
    setFromAccountIban('');
    setIsAccountConfirmed(false);
    setIsSubmitting(false);
    setSuccessVisible(false);
    // accounts may have been created since the last load
    refetchAccounts();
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
        {isAccountConfirmed && fromAccount ? (
          <TransferDetailsStep
            bankAccounts={bankAccounts}
            fromAccount={fromAccount}
            isSubmitting={isSubmitting}
            onBack={() => setIsAccountConfirmed(false)}
            onCancel={handleClose}
            onCreated={handleCreated}
            setIsSubmitting={setIsSubmitting}
          />
        ) : (
          <SelectAccountStep
            accountsLoaded={accountDataLoaded}
            bankAccounts={bankAccounts}
            hasError={hasAccountsError}
            onCancel={handleClose}
            onConfirm={() => setIsAccountConfirmed(true)}
            onSelect={setFromAccountIban}
            selectedAccount={fromAccount}
          />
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
