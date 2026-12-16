'use client';

import { Loading } from '@/design-system/feedback/Loading';
import Button from '@/design-system/input/Button';
import type { BankAccount } from '@/mock-db/types';
import Alert from '@mui/material/Alert';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import AccountSummaryCard from '../AccountSummaryCard';
import AccountLabel from '@/features/dashboard/fund-transfers/AccountLabel';
import { Currency } from '@/util/currency';

interface SelectAccountStepProps {
  accountsLoaded: boolean;
  bankAccounts: BankAccount[];
  hasError: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onSelect: (iban: string) => void;
  selectedAccount: BankAccount | undefined;
}

/** Step 1 of a transfer: choose the account to transfer from */
export default function SelectAccountStep({
  accountsLoaded,
  bankAccounts,
  hasError,
  onCancel,
  onConfirm,
  onSelect,
  selectedAccount,
}: SelectAccountStepProps) {
  return (
    <>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Choose the account to transfer from
        </DialogContentText>
        {hasError ? (
          <Alert severity="error">Error loading your accounts</Alert>
        ) : !accountsLoaded ? (
          <Loading />
        ) : bankAccounts.length === 0 ? (
          <Alert severity="info">
            You need a bank account to make a transfer
          </Alert>
        ) : (
          // the padding keeps the label of the input from being cut off by the dialog
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              id="fromAccountIban"
              label="From account"
              select
              required
              fullWidth
              value={selectedAccount?.iban ?? ''}
              onChange={(e) => onSelect(e.target.value)}
            >
              {bankAccounts.map((account) => (
                <MenuItem key={account.id} value={account.iban}>
                  <AccountLabel
                    name={account.name}
                    currency={account.currency as Currency}
                    balance={account.balance}
                  />
                </MenuItem>
              ))}
            </TextField>
            {selectedAccount && (
              <AccountSummaryCard account={selectedAccount} />
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button.Neutral onClick={onCancel}>Cancel</Button.Neutral>
        <Button.Neutral disabled={!selectedAccount} onClick={onConfirm}>
          Confirm selection
        </Button.Neutral>
      </DialogActions>
    </>
  );
}
