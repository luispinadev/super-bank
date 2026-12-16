import type { Locator } from '@playwright/test';
import { accountRow, expect, test } from './fixtures';

// The cards are stacked until the `xl` breakpoint of MUI (1536px)
const VIEWPORTS = [
  { device: 'phone', width: 375, height: 812, sideBySide: false },
  { device: 'tablet', width: 768, height: 1024, sideBySide: false },
  { device: 'laptop', width: 1280, height: 800, sideBySide: false },
  { device: 'large screen', width: 1920, height: 1080, sideBySide: true },
];

async function getBox(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('The element is not rendered');
  return { ...box, right: box.x + box.width };
}

// NOTE: toBeVisible() also passes for elements that overflow their container or are
// scrolled out of view, hence the checks of positions and of the visible ratio
for (const { device, width, height, sideBySide } of VIEWPORTS) {
  test(`fits the homepage on a ${device} (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');

    for (const name of ['Login', 'Create account']) {
      await expect(page.getByRole('button', { name })).toBeInViewport({
        ratio: 1,
      });
    }
    const contentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(contentWidth).toBeLessThanOrEqual(width);
  });

  test(`fits the dashboard on a ${device} (${width}px)`, async ({
    page,
    createCustomer,
    addPastTransfers,
    openDashboard,
  }) => {
    await page.setViewportSize({ width, height });
    const customer = await createCustomer([
      { name: 'Main account', currency: 'EUR', balance: 1000 },
      { name: 'Travel', currency: 'USD', balance: 500 },
    ]);
    const [main, travel] = customer.accounts;
    await addPastTransfers(main, travel, 6);
    await openDashboard(customer);

    // cards have no role, so they are found by the class of their MUI Paper
    const card = (heading: string) =>
      page
        .locator('.MuiPaper-outlined')
        .filter({ has: page.getByRole('heading', { name: heading }) });
    const accounts = card('Accounts');
    const transfers = card('Fund Transfers');
    const seeAll = transfers.getByRole('button', { name: /see all/i });
    const rowControl = accountRow(page, 'Main account').getByRole('button', {
      name: /new fund transfer/i,
    });
    await expect(rowControl).toBeVisible();
    await expect(seeAll).toBeVisible();

    await test.step('the page does not scroll sideways', async () => {
      const contentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(contentWidth).toBeLessThanOrEqual(width);
    });

    await test.step('cards are side by side only when there is room', async () => {
      const [first, second] = [await getBox(accounts), await getBox(transfers)];
      expect(second.x >= first.right).toBe(sideBySide);
    });

    await test.step('buttons stay inside their card', async () => {
      for (const [container, button] of [
        [accounts, accounts.getByRole('button', { name: 'Create account' })],
        [transfers, transfers.getByRole('button', { name: 'Create transfer' })],
        [transfers, seeAll],
      ]) {
        const [outer, inner] = [await getBox(container), await getBox(button)];
        expect(inner.x).toBeGreaterThanOrEqual(outer.x);
        expect(inner.right).toBeLessThanOrEqual(outer.right);
      }
    });

    await test.step('account controls can be reached', async () => {
      // TODO: on phones this takes scrolling the table sideways, which is
      // accepted for now. Improve once mobile UX becomes a priority
      await rowControl.scrollIntoViewIfNeeded();
      await expect(rowControl).toBeInViewport({ ratio: 1 });
    });

    await test.step('the transfer dialog fits the screen', async () => {
      await page.getByRole('button', { name: 'Create transfer' }).click();
      const dialog = page.getByRole('dialog', { name: 'Transfer funds' });
      await dialog.getByRole('combobox', { name: 'From account' }).click();
      await page.getByRole('option', { name: 'Main account' }).click();
      const confirm = dialog.getByRole('button', { name: 'Confirm selection' });
      await expect(confirm).toBeEnabled();
      await expect(dialog).toBeInViewport({ ratio: 1 });

      await confirm.click();
      await expect(dialog.getByLabel('Amount')).toBeVisible();
      await expect(dialog).toBeInViewport({ ratio: 1 });
    });
  });
}
