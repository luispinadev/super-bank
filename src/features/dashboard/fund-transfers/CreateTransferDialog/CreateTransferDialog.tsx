'use client';

import type { BankAccount } from '@/mock-db/types';
import { useGetCustomerBankAccounts } from '@/util/api/hooks';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import Snackbar from '@mui/material/Snackbar';
import { useState } from 'react';
import TransferSteps from './TransferSteps';

interface CreateTransferDialogProps {
  /** Account to transfer from. When set, the dialog starts at step 2 */
  fromAccount?: BankAccount;
  onClose: () => void;
  open: boolean;
}

export default function CreateTransferDialog({
  fromAccount,
  onClose,
  open,
}: CreateTransferDialogProps) {
  const { refetch: refetchAccounts } = useGetCustomerBankAccounts();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openCount, setOpenCount] = useState(0);

  // NOTE: (maintenance) the boilerplate for Snackbar usage (in this case toggled by `SuccessVisible`) would go into the "design-systen/feedback" folder
  // to avoid this verbose implementation and the code duplication
  const [successVisible, setSuccessVisible] = useState(false);

  const handleCreated = () => {
    onClose();
    setSuccessVisible(true);
  };

  // reset here rather than on close, so the dialog doesn't visibly change during the exit transition
  const handleEnter = () => {
    setOpenCount((count) => count + 1);
    setIsSubmitting(false);
    setSuccessVisible(false);
    // the cached accounts and balances may be outdated, e.g. after a transfer from someone else
    refetchAccounts();
  };

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
        aria-labelledby="create-transfer-title"
        slotProps={{ transition: { onEnter: handleEnter } }}
      >
        <DialogTitle id="create-transfer-title">Transfer funds</DialogTitle>
        <TransferSteps
          key={openCount} // every transfer starts with a clean state
          initialFromAccount={fromAccount}
          isSubmitting={isSubmitting}
          onCancel={handleClose}
          onCreated={handleCreated}
          setIsSubmitting={setIsSubmitting}
        />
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
