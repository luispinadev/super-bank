'use client';

import OptionCard from '@/features/app-entrypoint/OptionCard';
import { useLogin } from '@/util/auth';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useGetCustomers } from '@/util/api/hooks';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

export default function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');

  // loaded on every open, so that newly created users are listed
  const {
    data: customers = [],
    isError,
    isLoading,
    isSuccess,
  } = useGetCustomers({ enabled: dialogVisible });

  const handleClickOpen = () => {
    setSelectedUserId('');
    setDialogVisible(true);
  };

  const handleClose = () => {
    setDialogVisible(false);
  };

  const handleLogin = () => {
    login(selectedUserId);
    router.push('/customer-dashboard');
  };

  const isEmpty = isSuccess && customers.length === 0;

  return (
    <>
      <OptionCard
        label="Login to an existing user account"
        action="Login"
        onClick={handleClickOpen}
      />

      <Dialog open={dialogVisible} onClose={handleClose}>
        <DialogTitle>Select user account</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Choose the user you want to log in as
          </DialogContentText>
          {isError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              Error loading users
            </Alert>
          ) : (
            <TextField
              id="login-user"
              label="User"
              select
              fullWidth
              margin="normal"
              disabled={isLoading || isEmpty}
              helperText={
                (isLoading && 'Loading users…') ||
                (isEmpty && 'No users yet, create an account first')
              }
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              {customers.map((customer) => (
                <MenuItem key={customer.id} value={String(customer.userId)}>
                  {customer.firstName} {customer.lastName}
                </MenuItem>
              ))}
            </TextField>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button disabled={!selectedUserId} onClick={handleLogin}>
            Select user
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
