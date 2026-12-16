'use client';

import type { BankAccount, Transaction } from '@/lib/mock-db/types';
import { Currency, formatMoney } from '@/util/currency';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(isoDate),
  );

interface TransfersTableProps {
  transactions: Transaction[];
  /** accounts of the current user, used to show names instead of ids */
  bankAccounts: BankAccount[];
}

export default function TransfersTable({
  transactions,
  bankAccounts,
}: TransfersTableProps) {
  // we only know the names of the user's own accounts
  const getAccountName = (id: number) =>
    bankAccounts.find((account) => account.id === id)?.name;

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
                {getAccountName(transaction.originAccount) ??
                  `Account ${transaction.originAccount}`}
              </TableCell>
              <TableCell>
                {getAccountName(transaction.destinationAccount) ?? (
                  // Style to accomodate IBAN
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-block',
                      minWidth: 88,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {transaction.destinationIban ??
                      `Account ${transaction.destinationAccount}`}
                  </Box>
                )}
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
