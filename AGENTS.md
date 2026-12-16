<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Super Bank: guide for coding agents

A small in-house banking app: customers view and create bank accounts, and transfer
funds between them. It is a time-scoped exercise with a mocked backend, so prefer the
simplest solution that is correct and readable. Scope decisions are in `REVIEW_NOTES.md`:
don't add features it rules out, and ask before adding a dependency.

## Commands

Use pnpm only: `npm install` fails. Run these before calling a change done:

- `pnpm lint` and `pnpm format:check`
- `pnpm test`: unit and component tests
- `pnpm test:e2e:quick`: API tests and Chromium. Required when you change a user flow,
  or any text or label, as the tests find elements by their accessible name

## Architecture

| Folder              | Contains                                                                    |
| ------------------- | --------------------------------------------------------------------------- |
| `src/app`           | Routes. Pages only compose features and layout. `api/` is the mock REST API |
| `src/features`      | UI and form logic, grouped by product feature                               |
| `src/design-system` | Presentational components and theme, with no knowledge of any feature       |
| `src/util`          | Shared code, in files named after their purpose                             |
| `src/mock-db`       | Mock persistence and transfer rules. Runs on the server only                |

- `app` may import from `features`, and `features` from `design-system` and `util`.
  Never the other way around.
- A feature doesn't import from another feature. Move shared code to `design-system`
  or `util`.
- UI code may only import **types** from `mock-db`. It gets data through `src/util/api`:
  requests go in `crud.ts`, hooks in `hooks.ts`. Never call `fetch` in a component.
- `hooks.ts` uses TanStack Query. Components use its queries and mutations, and never call
  the functions in `crud.ts` directly.
- A mutation invalidates every query whose data it changes, in its `onSuccess` in `hooks.ts`.
  Queries for user data have the `userId` in their key.
- Never retry a mutation automatically: it could send money twice.
- Styling: follow `src/design-system/README.md`. No raw colors outside `colors.ts`.

## Money

- Amounts have at most 2 decimals. Validate this in every form that takes an amount.
- Display amounts with `formatMoney`, and convert with `getExampleRate`.
- `createTransfer` in `src/mock-db/transfers.ts` is the source of truth for transfer rules.
  It checks everything before changing anything, and writes once. Form validation is there
  to help the user and doesn't replace it.

## Forms

Use TanStack Form with a zod schema. Follow `TransferFundsForm.tsx` and
`CreateTransferDialog.tsx`:

- The form file holds the schema, the default values, a `use…FormState` hook and the fields.
  The dialog calls the hook and owns the submitting and error state.
- Each rule has its own message, saying what is wrong in the user's terms.
- Show a field's error once it is touched, through `error` and `helperText`, so that it is
  linked to the input for screen readers.
- When a request fails, keep the values and show an `Alert` saying what failed.
- **Prevent double submits.** After a success, keep the submit button locked and reset it when
  the dialog next opens. The dialog stays clickable while it closes, so unlocking it earlier
  lets a double click send the money twice.

## Testing

- Component tests: `<Component>.spec.tsx`, next to the component. Cover each validation rule
  and error state here. Patterns are in `README.md`.
- Render components with `renderWithSession`, which provides the session and an API cache. Components
  that share data must be rendered together, in a single call.
- E2E tests: `e2e/`, for complete user flows only. Read `e2e/README.md` first. Each test
  creates its own customer.
- Find elements by role and label. Mock only `fetch` and `next/navigation`.
- For a bug fix, first write a test that fails because of the bug.
- Never weaken or delete a test to make it pass. If a behavior changed on purpose, say so.

## Accessibility

- Everything works with the keyboard, and icon buttons have an `aria-label` that names the
  item they act on (e.g. "New fund transfer from Savings").
- Keep headings in order, with one `h1` per page.

## Documentation

- **LLM usage log:** every time an LLM/agent generates or changes code, append a short entry
  (date, tool, and one or two sentences on what it was used for) to `LLM_USAGE_LOG.md`.
- **README:** when a change affects how to set up or run the project (tools, versions,
  scripts, ports, environment variables, mock data), update `README.md` in the same change.
  Also update `e2e/README.md` if it concerns the E2E tests.
- **Comments** explain why, not what.