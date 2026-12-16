'use client';

import type { BankAccount, Transaction } from '@/mock-db/types';
import { Currency, formatMoney } from '@/util/currency';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

/*
 * TODO: real life we would probably use a library to handle formatting
 * because of locale requirements, and have this in a util
 */
const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(isoDate),
  );

interface TransfersTableProps {
  transactions: Transaction[];
  /** accounts of the current user, used to show names instead of IBANs */
  bankAccounts: BankAccount[];
}

export default function TransfersTable({
  transactions,
  bankAccounts,
}: TransfersTableProps) {
  // we only know the names of the user's own accounts
  const renderAccount = (iban: string) =>
    bankAccounts.find((account) => account.iban === iban)?.name ?? (
      // Style to accomodate IBAN
      <Box
        component="span"
        sx={{
          display: 'inline-block',
          minWidth: 88,
          overflowWrap: 'anywhere',
        }}
      >
        {iban}
      </Box>
    );

  return (
    <TableContainer>
      <Table
        aria-label="Latest transactions"
        size="small"
        sx={{ '& .MuiTableCell-root': { px: 1 } }} // the card is narrow
      >
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>From</TableCell>
            <TableCell>To</TableCell>
            <TableCell>Reference</TableCell>
            <TableCell align="right">Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {formatDate(transaction.date)}
              </TableCell>
              <TableCell>
                {renderAccount(transaction.originAccountIBAN)}
              </TableCell>
              <TableCell>
                {renderAccount(transaction.destinationAccountIBAN)}
              </TableCell>
              <TableCell sx={{ minWidth: 88, overflowWrap: 'anywhere' }}>
                {transaction.reference}
              </TableCell>
              <TableCell align="right">
                {formatMoney(
                  transaction.amount,
                  transaction.currency as Currency,
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
