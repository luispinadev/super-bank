# Super Bank demo app

A bank account management app: create accounts, transfer funds between them (also across currencies), and view the transfer history. It is built with Next.js, React and TypeScript, and includes a mock REST API that runs along with the frontend.

Dear Reviewer, please make sure to consult the co-located [Review Notes document](./REVIEW_NOTES.md).

Given that this is an offline exercise, I wrote down some hopefully relevant contextual information to support your review (requirements refinement, technical decisions etc.) that would normally be established in other stages of a project's development prior to a code review.

## Getting started

You need:

- **Node.js 24.15 or newer**
- **pnpm 12** (the exact version is in `package.json`). Please don't use `npm install`: it fails with a dependency conflict, as the overrides that solve it are in `pnpm-workspace.yaml`.

```bash
pnpm install
```

```bash
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000), and either log in as one of the existing users or create a new one. There are no passwords.

### Things to try

- Log in as **Ada Lovelace**, who starts with two accounts (EUR and USD) and some past transfers.
- Transfer to an external account, using the IBAN of Alan Turing's GBP account: `GB29NWBK60161331926819`.
- Use any other IBAN of 15 to 34 characters to see a transfer fail.

### Mock data

The data is stored in `.mock-db/db.json`, which is created from `src/mock-db/seed.json` on the first change. To go back to the initial data, run this while the app is running, then reload the page:

```bash
curl -X POST http://localhost:3000/api/reset
```

### Other commands

| Command             | What it does                                                     |
| ------------------- | ---------------------------------------------------------------- |
| `pnpm build`        | Production build                                                 |
| `pnpm start`        | Serves the production build                                      |
| `pnpm test`         | Component and unit tests                                         |
| `pnpm test:e2e`     | E2E tests, see below. Makes a production build first             |
| `pnpm lint`         | ESLint                                                           |
| `pnpm format:check` | Checks the formatting with Prettier                              |

## E2E Tests (Playwright)

The E2E tests cover the customer dashboard. They build and start the app on their own,
so there is no need to have it running. Install the browsers once:

```bash
pnpm exec playwright install
```

```bash
pnpm test:e2e
```

See [e2e/README.md](./e2e/README.md) for the other commands, how the mock DB is set up for
the tests, and how to add new ones.

## Component Tests (Jest + React Testing Library)

Component tests live next to the component they test, named `<Component>.spec.tsx`
(e.g. `src/features/app-entrypoint/user-account-creation/CreateAccountCard.spec.tsx`). Run them with:

```bash
pnpm test
```

```bash
pnpm test --watch
```

### Setup

- `jest.config.ts` wraps the config with `next/jest`, which compiles TS/TSX with the Next.js compiler (SWC), mocks CSS/image/font imports and loads `.env` files.
- `testEnvironment: 'jsdom'` gives tests a browser-like DOM.
- `moduleNameMapper` maps the `@/` import alias to `src/`.
- `jest.setup.ts` adds the [jest-dom](https://github.com/testing-library/jest-dom) matchers (`toBeVisible`, `toHaveAccessibleDescription`, `toBeRequired`, ...).
- `/e2e/` is excluded: those are Playwright tests (see above).
- `src/test-util/renderWithSession.tsx` renders a component as a logged in user, with its own TanStack Query cache, for components that read the session or use the API. Components that share data must be rendered in the same call.

### What to test here

Only components that have internal state or fetch data. Presentational components are
covered through the components and E2E tests that display them. Details such as each validation rule belong
here, while the E2E tests only cover the ones that support a user flow.

### Best practices and patterns

- **Test behaviour, not implementation.** Render the component as it is used, interact with it the way a user would, and assert on what the user sees. Don't reach into component state, props of children or CSS classes.
- **Query by accessibility first.** Prefer, in order: `getByRole` (with `name`), `getByLabelText`, `getByText`. Use `getByTestId` only as a last resort. If an element is hard to query by role or label, that usually points to an accessibility gap in the component itself.
- **Scope queries with `within`.** For example `within(dialog).getByRole('button', { name: /create account/i })` avoids matching a similar button elsewhere on the page.
- **Use `user-event`, not `fireEvent`.** Create one instance per test with `const user = userEvent.setup()` and `await` every interaction (`user.type`, `user.click`, `user.tab`, `user.keyboard`). It fires the full event sequence a real browser would (focus, keydown, input, ...).
- **Test keyboard access.** Use `user.tab()` and `user.keyboard('{Enter}')` and assert with `toHaveFocus()` to cover WCAG keyboard navigation.
- **Assert accessibility semantics.** For example `toHaveAttribute('aria-invalid', 'true')`, `toHaveAccessibleDescription('...')` for error messages linked to their input, `toBeRequired()`, and `getByRole('group', { name })` for fieldsets with a legend.
- **Pick the right query variant:**
  - `getBy*`: the element must be there now; throws otherwise.
  - `queryBy*`: returns `null` instead of throwing, for asserting absence.
  - `findBy*`: async; waits for the element to appear (after an API call, for example).
  - `waitForElementToBeRemoved`: waits for an element to leave the DOM (e.g. MUI dialogs, which unmount only after their exit transition).
- **Mock at the boundary only.** Mock `fetch` (or the network layer) and framework hooks that don't exist outside the app (for example `useRouter` from `next/navigation`). Render real child components and real MUI.
- **Avoid `act()` warnings.** They usually mean a state update happened outside a user-event call or after the test finished. Drive interactions through `user-event` and wait with `findBy*` / `waitFor` instead of calling DOM methods like `element.focus()` directly.
- **Keep tests independent.** `clearMocks: true` resets mock calls between tests. Set default mock behaviour in `beforeEach`, and override it inside a single test when needed (e.g. a failing API response).
