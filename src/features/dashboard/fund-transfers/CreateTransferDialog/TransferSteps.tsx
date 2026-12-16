'use client';

import type { BankAccount } from '@/mock-db/types';
import { useGetCustomerBankAccounts } from '@/util/api/hooks';
import { useState } from 'react';
import SelectAccountStep from './SelectAccountStep';
import TransferDetailsStep from './TransferDetailsStep';

interface TransferStepsProps {
  /** skips step 1, the user can still go back to it */
  initialFromAccount: BankAccount | undefined;
  isSubmitting: boolean;
  onCancel: () => void;
  onCreated: () => void;
  setIsSubmitting: (v: boolean) => void;
}

/** The steps of a transfer, and the account chosen in the first one */
export default function TransferSteps({
  initialFromAccount,
  isSubmitting,
  onCancel,
  onCreated,
  setIsSubmitting,
}: TransferStepsProps) {
  const {
    data: bankAccounts = [],
    isError,
    isSuccess,
  } = useGetCustomerBankAccounts();
  const [fromAccountIban, setFromAccountIban] = useState(
    initialFromAccount?.iban ?? '',
  );
  const [isAccountConfirmed, setIsAccountConfirmed] = useState(
    initialFromAccount !== undefined,
  );
  // looked up by IBAN, so that the balance is always the latest one
  const fromAccount = bankAccounts.find(({ iban }) => iban === fromAccountIban);

  return isAccountConfirmed && fromAccount ? (
    <TransferDetailsStep
      bankAccounts={bankAccounts}
      fromAccount={fromAccount}
      isSubmitting={isSubmitting}
      onBack={() => setIsAccountConfirmed(false)}
      onCancel={onCancel}
      onCreated={onCreated}
      setIsSubmitting={setIsSubmitting}
    />
  ) : (
    <SelectAccountStep
      accountsLoaded={isSuccess}
      bankAccounts={bankAccounts}
      hasError={isError}
      onCancel={onCancel}
      onConfirm={() => setIsAccountConfirmed(true)}
      onSelect={setFromAccountIban}
      selectedAccount={fromAccount}
    />
  );
}
