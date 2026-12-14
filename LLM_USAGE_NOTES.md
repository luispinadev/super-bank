# LLM Usage Notes

A short log of every time an LLM was used to generate code in this project, one entry per use.

- **2026-12-12 (Claude Code):** Generated the mock banking REST API. This covers the Next.js Route Handlers under `src/app/api`, a JSON-file persistence layer in `src/lib/mock-db`, seed data, and Playwright API tests in `e2e/api.spec.ts`. The same session also created this log and the matching rule in `AGENTS.md`.
- **2026-12-13 (Claude Code):** Set up the styling split between Server and Client Components. It turned on MUI CSS theme variables (`cssVariables: true`) and `enableCssLayer` on `AppRouterCacheProvider`, switched to the `v16-appRouter` import, cut `src/app/page.module.css` down to the rules actually used, and documented the conventions in `src/design-system/README.md`.
