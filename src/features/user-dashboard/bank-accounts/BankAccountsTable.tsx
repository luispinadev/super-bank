import { BankAccount } from '@/lib/mock-db/types';
import { Currency, formatMoney } from '@/util/currency';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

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
  return (
    <TableContainer>
      <Table aria-label="Accounts">
        <TableHead>
          <TableRow>
            <TableCell>Account</TableCell>
            <TableCell>Owner ID</TableCell>
            <TableCell>Currency</TableCell>
            <TableCell align="right">Balance</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bankAccounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell>{account.id}</TableCell>
              <TableCell>{account.ownerId}</TableCell>
              <TableCell>
                <Chip
                  label={account.currency}
                  size="small"
                  color={CURRENCY_CHIP_COLOR[account.currency as Currency]}
                  variant="outlined"
                />
              </TableCell>
              <TableCell align="right">
                {formatMoney(account.balance, account.currency as Currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
