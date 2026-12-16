# E2E tests

[Playwright](https://playwright.dev/docs/intro) tests for the customer dashboard. The login
and create user screens are mock boilerplate, so they are not covered here.

## Running the tests

Install the browsers once:

```bash
pnpm exec playwright install
```

Then run any of these from the root of the repository:

| Command               | What it runs                                          |
| --------------------- | ----------------------------------------------------- |
| `pnpm test:e2e`       | Everything: API tests, then Chromium, Firefox, WebKit |
| `pnpm test:e2e:quick` | API tests, then Chromium only                         |
| `pnpm test:e2e:ui`    | Interactive mode, to pick, watch and debug tests      |

Playwright's own options can be added to these commands:

```bash
pnpm test:e2e:quick fund-transfers           # a single file
pnpm test:e2e:quick -g "different currencies" # tests with a matching title
pnpm test:e2e:quick --debug                  # step through the tests
```

After a run, `pnpm exec playwright show-report` opens the HTML report. Failed tests include
a trace, with a snapshot of the page at each step.

### Good to know

- There is no need to start the app. Playwright makes a production build, starts it on
  port **3100** and stops it at the end. This works while `pnpm dev` is running.
- Each run makes a new build, so it always tests the current code. In interactive mode the
  build is only made at the start: restart it after changing the app (changes to the tests
  are picked up).
- The build downloads the Roboto font, so it can need an internet connection.
- If port 3100 is taken, the run stops with an error instead of testing whatever runs there.

## What is covered

| File                     | Covers                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bank-accounts.spec.ts`  | Attributes and controls of each account, creating an account, required fields, empty list                                                                            |
| `fund-transfers.spec.ts` | Cropped and expanded list, empty list, transfers in the same currency, between currencies and to an external IBAN, rejected transfers (same account, over the balance) |
| `responsive.spec.ts`     | Layout at 375, 768, 1280 and 1920px, in Chromium only                                                                                                                |
| `api.spec.ts`            | The mock API itself, without a browser                                                                                                                               |

Form validation is only covered as far as it supports these flows. Each rule is tested in the
component tests, next to the components (`pnpm test`).

## Test data: set-up and tear-down

**Each test creates its own customer.** The dashboard only shows data of the logged in user, so
tests can't affect each other and run in parallel. `fixtures.ts` provides:

- `createCustomer(accounts)`: creates a user with the given bank accounts, through the mock API
- `addPastTransfers(from, to, count)`: adds transfers to the history, without changing balances
- `openDashboard(customer)`: opens the dashboard with that customer logged in. It sets the user
  id in local storage, which skips the login screen

```ts
test('shows the balance', async ({ page, createCustomer, openDashboard }) => {
  await openDashboard(
    await createCustomer([{ name: 'Main', currency: 'EUR', balance: 100 }]),
  );
  await expect(page.getByRole('cell', { name: '€100.00' })).toBeVisible();
});
```

**The tests have their own DB file**, `.mock-db/e2e.json` (git-ignored), set with `MOCK_DB_PATH`
in `playwright.config.ts`. The data you see in `pnpm dev` is in `.mock-db/db.json`, and is never
changed by the tests.

**There is no separate seed file.** `src/mock-db/seed.json` is demo data for local development,
and can change without breaking the UI tests. Only `api.spec.ts` and the Jest test
`transfers.spec.ts` rely on its content.

**Nothing is cleaned up after a test**, so the DB file can be inspected when one fails. Instead,
`api.spec.ts` resets it to the seed at the start of each run. This is why the UI tests wait for
the API tests, and are skipped if those fail.

## Adding tests

- Import `test` and `expect` from `./fixtures` rather than from `@playwright/test`.
- Don't call `/api/reset` outside `api.spec.ts`: it deletes the customers of the tests
  running at the same time.
- Find elements by role and label. `toBeVisible()` also passes for elements that are scrolled out
  of view or overflow their container, so for layout use `toBeInViewport()` or compare positions.

## Known limitations

- **TODO, mobile UX:** on phones, the controls of each account are only reachable by scrolling the
  table sideways. This is accepted for now, and `responsive.spec.ts` only checks that they can be
  reached.
- The account controls only show an alert message for now, so just their presence is tested.
