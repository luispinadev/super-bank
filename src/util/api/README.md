# API utils

Interaction with our mock REST API, using [TanStack Query](https://tanstack.com/query).

- `crud.ts`: the plain requests
- `hooks.ts`: the queries and mutations that components use. Each mutation invalidates the queries whose data it changes
- `QueryProvider.tsx`: provides the cache to the app, and holds the default settings (retries, offline behaviour)
