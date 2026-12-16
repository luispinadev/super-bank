'use client';

import IbanCell from './IbanCell';
import { BankAccount } from '@/lib/mock-db/types';
import { Currency, formatMoney } from '@/util/currency';
import AddIcon from '@mui/icons-material/Add';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';

const CURRENCY_CHIP_COLOR: Record<
  Currency,
  'primary' | 'secondary' | 'success'
> = {
  USD: 'primary',
  EUR: 'secondary',
  GBP: 'success',
};

interface BankAccountsTableProps {
  bankAccounts: BankAccount[];
}

export default function BankAccountsTable({
  bankAccounts,
}: BankAccountsTableProps) {
  // TODO: open the account details dialog
  const handleShowDetails = (account: BankAccount) => {
    alert(`Account details: ${account.name}`);
  };

  // TODO: open the new transaction dialog
  const handleNewTransaction = (account: BankAccount) => {
    alert(`New transaction: ${account.name}`);
  };

  return (
    <TableContainer>
      <Table aria-label="Accounts">
        <TableHead>
          <TableRow>
            <TableCell>Account</TableCell>
            <TableCell>IBAN</TableCell>
            <TableCell>Balance</TableCell>
            <TableCell>Currency</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bankAccounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell>{account.name}</TableCell>
              <IbanCell account={account} />
              <TableCell>
                {formatMoney(account.balance, account.currency as Currency)}
              </TableCell>
              <TableCell>
                <Chip
                  label={account.currency}
                  size="small"
                  color={CURRENCY_CHIP_COLOR[account.currency as Currency]}
                  variant="outlined"
                />
              </TableCell>
              {/* labels include the account name, so that screen readers can tell the rows apart */}
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Tooltip title="Account details">
                  <IconButton
                    size="small"
                    edge="start" // offsets the button padding, so the icon lines up with the header
                    aria-label={`Account details for ${account.name}`}
                    onClick={() => handleShowDetails(account)}
                  >
                    <InfoOutlinedIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="New transaction">
                  <IconButton
                    size="small"
                    color="primary"
                    aria-label={`New transaction from ${account.name}`}
                    onClick={() => handleNewTransaction(account)}
                  >
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
