'use client';

import { BankAccount } from '@/lib/mock-db/types';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Alert from '@mui/material/Alert';
import ButtonBase from '@mui/material/ButtonBase';
import Snackbar, { SnackbarCloseReason } from '@mui/material/Snackbar';
import TableCell from '@mui/material/TableCell';
import { SyntheticEvent, useState } from 'react';

/**
 * NOTE: Example of a component more thoughtfully made accesible
 * - check keyboard control
 * - check adequate contrast
 * - check accessibility tab making the action explicit
 */
export default function IbanCell({ account }: { account: BankAccount }) {
  // NOTE: (maintenance) the boilerplate for Snackbar usage would go into the "design-systen/feedback" folder
  // to avoid this verbose implementation and the code duplication
  const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);
  const [copyCount, setCopyCount] = useState(0);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(account.iban);
    setCopyCount((count) => count + 1);
    setIsSnackbarOpen(true);
  };

  const handleClose = (
    _event: SyntheticEvent | Event | null,
    reason: SnackbarCloseReason,
  ) => {
    // only the timeout and the Esc key dismiss the snackbar
    if (reason === 'clickaway') return;
    setIsSnackbarOpen(false);
  };

  return (
    // Table has a header that explains purpose of each column so no need to label the individual cell
    <TableCell sx={{ position: 'relative' }}>
      {/* we use a button inside table for accessibility/keyboard support */}
      <ButtonBase
        aria-label={`Copy IBAN ${account.iban} of ${account.name}`}
        onClick={handleCopy}
        sx={{
          // styled to make button look like a table cell
          position: 'static',
          gap: 1,
          font: 'inherit',

          // LLM powered CSS to stretch the button over the whole cell, so that all of it is clickable
          '&::after': { content: '""', position: 'absolute', inset: 0 },
          '&:hover::after': { bgcolor: 'action.hover' },

          // accessible style for keyboard focus ring
          '&.Mui-focusVisible::after': {
            outline: '2px solid',
            outlineColor: 'primary.main', // chosen for high contrast
            outlineOffset: '-2px', // inwards, so the table container doesn't clip it
          },
        }}
      >
        {account.iban}
        <ContentCopyIcon fontSize="inherit" color="action" />
      </ButtonBase>
      <Snackbar
        key={copyCount} // copying again restarts the timer and the announcement
        open={isSnackbarOpen}
        autoHideDuration={5000}
        onClose={handleClose}
      >
        <Alert severity="success" variant="filled">
          IBAN copied to clipboard
        </Alert>
      </Snackbar>
    </TableCell>
  );
}
