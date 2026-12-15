import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';

interface CreateAccountSuccessProps {
  onGoToAccount: VoidFunction;
  onCreateAnother: VoidFunction;
  onGoHome: VoidFunction;
}

export default function CreateAccountSuccess({
  onGoToAccount,
  onCreateAnother,
  onGoHome,
}: CreateAccountSuccessProps) {
  return (
    <>
      <DialogContent>
        <DialogContentText role="status">
          Your user and bank account were created successfully.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onGoHome}>Navigate to home screen</Button>
        <Button onClick={onCreateAnother}>Create another user</Button>
        <Button variant="contained" onClick={onGoToAccount}>
          Go to your new account
        </Button>
      </DialogActions>
    </>
  );
}
