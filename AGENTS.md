<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## LLM usage log

Every time an LLM/agent generates or changes code in this project, append a short entry (date, tool, and one or two sentences on what it was used for) to `LLM_USAGE_LOG.md` at the repository root.

## Keep the README up to date

Whenever a change affects information that is relevant to set up or run the project (required tools and versions, dependencies that need extra steps, `package.json` scripts, ports, environment variables, mock data), update `README.md` in the same change. Also update `e2e/README.md` if it concerns the E2E tests.
