import { accountRow, expect, test } from './fixtures';

test('shows the attributes and controls of each bank account', async ({
  page,
  createCustomer,
  openDashboard,
}) => {
  const customer = await createCustomer([
    { name: 'Main account', currency: 'EUR', balance: 1250.5 },
    { name: 'Travel', currency: 'USD', balance: 300 },
  ]);
  await openDashboard(customer);

  const balances = ['€1,250.50', '$300.00'];
  for (const [i, { name, iban, currency }] of customer.accounts.entries()) {
    const row = accountRow(page, name);
    await expect(row.getByRole('cell')).toHaveText([
      name,
      iban,
      balances[i],
      currency,
      '', // controls, they only contain icons
    ]);
    // the controls are placeholders for now, so only their presence is tested
    await expect(
      row.getByRole('button', { name: `Account details for ${name}` }),
    ).toBeVisible();
    await expect(
      row.getByRole('button', { name: `New fund transfer from ${name}` }),
    ).toBeVisible();
  }
});

test('creates a bank account', async ({
  page,
  createCustomer,
  openDashboard,
}) => {
  await openDashboard(await createCustomer());
  await expect(page.getByText('No bank accounts')).toBeVisible();

  await page.getByRole('button', { name: 'Create account' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create bank account' });
  await dialog.getByLabel('Account name').fill('Holiday');
  await dialog.getByLabel('Initial balance').fill('250');
  await dialog.getByRole('combobox', { name: 'Currency' }).click();
  await page.getByRole('option', { name: 'British pound (GBP)' }).click();
  await dialog.getByRole('button', { name: 'Create account' }).click();
  await expect(dialog).toBeHidden();

  const expectedCells = ['Holiday', /^DK\d{16}$/, '£250.00', 'GBP', ''];
  const cells = accountRow(page, 'Holiday').getByRole('cell');
  await expect(cells).toHaveText(expectedCells);

  await page.reload();
  await expect(cells).toHaveText(expectedCells);
});

test('explains what is missing instead of creating an invalid bank account', async ({
  page,
  createCustomer,
  openDashboard,
}) => {
  await openDashboard(await createCustomer());

  await page.getByRole('button', { name: 'Create account' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create bank account' });
  await dialog.getByRole('button', { name: 'Create account' }).click();
  await expect(dialog.getByText('Account name is required')).toBeVisible();
  await expect(dialog.getByText('Initial balance is required')).toBeVisible();

  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await page.reload();
  await expect(page.getByText('No bank accounts')).toBeVisible();
});
