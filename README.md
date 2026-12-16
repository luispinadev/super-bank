## SUper Bank demo app

Dear Reviewer, please make sure to consult the co-located [Review Notes document](./REVIEW_NOTES.md).

Given that this is an oflfine exercise, I wrote down some hopefully relevant contextual information to support your review (requirements refinement, technical decisions etc.) that would normally be established in other stages or a project's development prior to a code review.

The rest of this file contains the boilerplate README note frmo the Next.js project generator.

--------------------
Generated project README
--------------------


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## E2E Tests

Playwright Test project.

Inside that directory, you can run several commands:

  ```pnpm exec playwright test```
    Runs the end-to-end tests.

  ```pnpm exec playwright test --ui```
    Starts the interactive UI mode.

  ```pnpm exec playwright test --project=chromium```
    Runs the tests only on Desktop Chrome.

  ```pnpm exec playwright test example```
    Runs the tests in a specific file.

  ```pnpm exec playwright test --debug```
    Runs the tests in debug mode.

  ```pnpm exec playwright codegen```
    Auto generate tests with Codegen.

We suggest that you begin by typing:

    pnpm exec playwright test

And check out the following files:
  - ./e2e/example.spec.ts - Example end-to-end test
  - ./playwright.config.ts - Playwright Test configuration

Visit https://playwright.dev/docs/intro for more information
## Component Tests (Jest + React Testing Library)

Component tests live next to the component they test, named `<Component>.spec.tsx`
(e.g. `src/features/account-creation/CreateAccountCard.spec.tsx`). Run them with:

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
