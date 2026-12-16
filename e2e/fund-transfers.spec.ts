import type { Page } from '@playwright/test';
import { accountRow, expect, test, transferRows } from './fixtures';

const MAIN = { name: 'Main account', currency: 'EUR', balance: 1000 };
const SAVINGS = { name: 'Savings', currency: 'EUR', balance: 50 };
const TRAVEL = { name: 'Travel', currency: 'USD', balance: 500 };

const transferDialog = (page: Page) =>
  page.getByRole('dialog', { name: 'Transfer funds' });

async function fillTransfer(
  page: Page,
  { from, to, amount }: { from: string; to: string; amount: string },
) {
  await page.getByRole('button', { name: 'Create transfer' }).click();
  const dialog = transferDialog(page);
  const select = async (label: string, option: string) => {
    await dialog.getByRole('combobox', { name: label }).click();
    await page.getByRole('option', { name: option }).click();
  };
  await select('From account', from);
  await select('To account', to);
  await dialog.getByLabel('Amount').fill(amount);
}

const submitTransfer = (page: Page) =>
  transferDialog(page).getByRole('button', { name: 'Transfer funds' }).click();

async function expectBalance(page: Page, account: string, balance: string) {
  await expect(
    accountRow(page, account).getByRole('cell', { name: balance, exact: true }),
  ).toBeVisible();
}

test('shows the latest transfers, and all of them on request', async ({
  page,
  createCustomer,
  addPastTransfers,
  openDashboard,
}) => {
  const customer = await createCustomer([MAIN, TRAVEL]);
  const [main, travel] = customer.accounts;
  await addPastTransfers(main, travel, 7);
  await openDashboard(customer);

  const rows = transferRows(page);
  const latest = [/Ref 7/, /Ref 6/, /Ref 5/, /Ref 4/, /Ref 3/];
  await expect(rows).toHaveText(latest);
  await expect(rows.first().getByRole('cell')).toHaveText([
    'Dec 7',
    'Main account',
    'Travel',
    'Ref 7',
    '€70.00',
  ]);

  await page.getByRole('button', { name: 'See all transactions' }).click();
  await expect(rows).toHaveText([...latest, /Ref 2/, /Ref 1/]);

  await page.getByRole('button', { name: 'Show less transactions' }).click();
  await expect(rows).toHaveText(latest);
});

test('makes the first transfer, between accounts of the same currency', async ({
  page,
  createCustomer,
  openDashboard,
}) => {
  await openDashboard(await createCustomer([MAIN, SAVINGS]));
  await expect(page.getByText('No fund transfers')).toBeVisible();

  await fillTransfer(page, {
    from: 'Main account',
    to: 'Savings',
    amount: '400',
  });
  await transferDialog(page).getByLabel('Reference').fill('Rainy days');
  await submitTransfer(page);

  await expect(page.getByText('Transfer completed')).toBeVisible();
  await expect(transferDialog(page)).toBeHidden();
  await expect(transferRows(page)).toHaveCount(1);
  await expect(transferRows(page).getByRole('cell')).toHaveText([
    /./, // today
    'Main account',
    'Savings',
    'Rainy days',
    '€400.00',
  ]);
  await expectBalance(page, 'Main account', '€600.00');
  await expectBalance(page, 'Savings', '€450.00');
});

test('converts the amount between accounts of different currencies', async ({
  page,
  createCustomer,
  openDashboard,
}) => {
  await openDashboard(await createCustomer([MAIN, TRAVEL]));

  await fillTransfer(page, {
    from: 'Main account',
    to: 'Travel',
    amount: '100',
  });
  await expect(transferDialog(page).getByText('$108.70')).toBeVisible();
  await submitTransfer(page);

  await expect(transferDialog(page)).toBeHidden();
  await expectBalance(page, 'Main account', '€900.00');
  await expectBalance(page, 'Travel', '$608.70');
});

test('transfers to the account of another customer by IBAN', async ({
  page,
  request,
  createCustomer,
  openDashboard,
}) => {
  const recipient = (await createCustomer([SAVINGS])).accounts[0];
  await openDashboard(await createCustomer([MAIN]));

  await fillTransfer(page, {
    from: 'Main account',
    to: 'External account',
    amount: '25',
  });
  await transferDialog(page)
    .getByLabel('Destination IBAN')
    .fill(recipient.iban);
  await submitTransfer(page);

  await expect(
    transferRows(page).getByRole('cell', { name: recipient.iban }),
  ).toBeVisible();
  await expectBalance(page, 'Main account', '€975.00');
  const received = await request.get(`/api/accounts/${recipient.id}`);
  expect((await received.json()).balance).toBe(75);
});

const INVALID_TRANSFERS = [
  {
    title: 'to the same account',
    transfer: { from: 'Main account', to: 'Main account', amount: '10' },
    error: 'Choose a different account than the one you transfer from',
  },
  {
    title: 'of more than the balance',
    transfer: { from: 'Main account', to: 'Travel', amount: '1000.01' },
    error: 'Amount exceeds the balance of the account',
  },
];

for (const { title, transfer, error } of INVALID_TRANSFERS) {
  test(`rejects a transfer ${title}`, async ({
    page,
    createCustomer,
    openDashboard,
  }) => {
    await openDashboard(await createCustomer([MAIN, TRAVEL]));
    await fillTransfer(page, transfer);
    await submitTransfer(page);
    await expect(transferDialog(page).getByText(error)).toBeVisible();

    // reload, to check what was stored
    await page.reload();
    await expect(page.getByText('No fund transfers')).toBeVisible();
    await expectBalance(page, 'Main account', '€1,000.00');
    await expectBalance(page, 'Travel', '$500.00');
  });
}
