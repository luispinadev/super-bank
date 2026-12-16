# Reviewer Guide

This document details decisions that I have made in terms of requirements, scope, tech stack and approach to the challenge (this could be a "Long" PR description if we were doing Pull request reviews rather than a repo handover).
It is meant to give a deeper context to the reviewer regarding the solution presented in this repo.

While I have used LLM assistance to fix typos in this document, it was entirely hand written ;)

## Interpretation of Requirements


### Customers and homepage

- app is for private customers: no multi-user/tenant
- tried to stick to the core requirements. Added a mock homepage with an account creation / login flow to make it easier to try out mutation features at runtime
- made a dummy homepage that allows you to create a new user account or select one of the existing ones

### Bank accounts

- there are no shared bank accounts
- all accounts are simple debit accounts
- account creation and fund transfers take effect immediately and are saved to the mock database: there are no pending or approval states
- expanded the schema a bit: Added `IBAN` and `name` fields to the bank accounts, and a `reference` field to fund transfers. Created a Customer table, which contains first and last name of the customer.

### Fund transfers

- fund transfers can be done between a customer's own accounts, or towards external IBANs (but the external IBANs must exist in the database tied to another customer account). This makes it possible to simulate the error situation where an IBAN does not work.
- no concern about checking the target account owner's name etc., like one would have in a real banking app currently
- no real IBAN validation, only a length check
- we are not applying upper limits to fund transfers. In the real world, there would be regulatory concerns and business rules depending on the value.
- no "address book": would have been nice to improve UX to be able to easily select previously used external fund destinations, but no time

### Money and currency conversion

- we are using a static currency conversion table for simplicity. In the real world, currency conversion rates are dynamic: we would need to fetch conversion rates in real time and log the applied currency rates for each inter-currency fund transfer
- money values will have at most 2 decimals. In the real world we would probably need to dig into the rounding math as we have some currency conversion calculations, and validation rules that would probably not hold up in reality, and check whether the data types used to store the data are suited to all cases (more of a BE concern but worth mentioning IMO)

### Application-wide

#### Functional

- white label vs in-house (theming, modularity, etc.): it's an in-house app
- no document or report generation features
- tables are not filterable/sortable, nor optimized for a very large number of elements (no windowing or other rendering performance adjustments, although I'm happy to get into it in a review :) )

#### Non-functional

- no concerns about real-time data sync across devices or tabs
- no internationalization/translation concerns: copy text is inline
- desktop-first app, responsive but not focused nor tested on mobile browser.
- no analytics or logging
- did not optimise app for performance in any way (in the real world we would check bundle size, page load metrics like "core web vitals", collect analytics, etc.)
- accessibility is a concern, tried to properly label components and have functioning keyboard navigation. In the real world, following WCAG guidelines, doing some accessibility testing with axe tools and testing with real users would be relevant, especially for a banking app.
- UX design is a concern: tried to use appropriate UI blocks, sensible alignment and spacing to group features together, clearly marked points of interactions, etc.

## Technical Stack

Whenever I do this type of exercise, I try to pick a couple of tech tools that I am not very familiar with and would like to learn a bit, to get a bit more out of the experience. In this case, I picked Next.js, Material UI and Playwright, since these were mentioned as relevant techs, and tanstack react query as I have used it briefly and find it interesting.

The main techs of note are:

- Next.js: project framework and router
- Material UI (and a sprinkling of CSS modules): styles
- Playwright: E2E tests
- jest + testing library for unit and compoennt tests
- React 19 (turned the new compiler on, which should make it no longer required to manually memoize functions and removes most typical component-level performance concerns!)
- TanStack Form + zod: form state and validation
- TanStack Query: data fetching, shared cache and cache invalidation, behind small custom hooks (`src/util/api/hooks.ts`)
- eslint + prettier formatter

One thing that I skipped for brevity was setting up Storybook, which is something I would normally want to have at least for the design system pure UI components (great for doing UI work in isolation, self-documenting, visual testing and integration with design software like Figma).
I have also not set up any CI in the GitHub repo.

## LLM Usage

An LLM (Claude) was used primarily for these types of tasks:

- generated the mock API (`app/api/` routes) and mock DB used to support the application. This was a fast way to have a functional mock REST API to run the app against, with local persistence
- generated most test code, both E2E and component tests: while I would have appreciated spending some time working on tests as a matter of personal development (particularly Playwright), the limited time I have available to do this exercise made me decide to go this route: I acted in this case as a code reviewer for the test code, and later on adjusted tests as I made some changes to the code / fixed bugs. In general, I find test code generation and maintenance a very useful use case for LLM usage in the software devleopment lifecycle.
- small assists here and there, and a lot of rubber ducking and saving me time I would otherwise have spent digging into the Material UI and Next.js docs.
- a couple last minute refactors on code that I found subpar when reviewing my solution, but would not otherwise have had enough time available to work on.

(Not sure if it's very useful, but I did have the LLM assistant log the code changes it made in the `LLM_USAGE_LOG.md` file, by adding a note for that purpose in the `AGENTS.md` file.)

## App architecture

### Intent

The boilerplate Next.js project scaffold enforces a separation between the `app` folder where the file-system routing code goes, and the rest of the `src` folder for everything else.

While the basic functional requirements of this exercise would not necessarily force us to move into a more sophisticated project structure, the non-functional requirements of the solution being "readable" and "maintainable" did encourage me to put a bit of thought into it, proposing a reasonably scalable structure from the get go.

So, the idea for this implementation is to structure the app into feature-based folders, which in my experience scales quite well when adding many features for an application maintained by a small team (in opposition, for example, to micro frontends, which would make sense for large teams needing more independence in terms of CI/CD and dev isolation, or other structures more tied to the "technical type"/layer of code modules, which end up creating a lot of cross dependencies and become hard to maintain). A more robust and formal implementation of this idea would be what is called "Feature Sliced Design", something that could be explored in the future.

A short, high level description: the gist of it is to use the concept of a "product feature" rather than business model domains to group our code, given that FE features often significantly spread out across multiple business domains. For example, displaying a bank account's information may touch on bank account, fund transfer, customer and other entities that would most likely constitute separate domains on the BE, but can be grouped into a "display bank account information" feature.

The UI structure of an application will generally be grouped around features or user flows, and this idea tends to accompany the expansion of the app well, given that "adding a feature" is a very common step/unit of measurement in terms of project management for product development.

### Application code folder structure

The source code is thus split into these folders:

- `app`: the Next.js file-system routes, pages containing top-level structure

- `design-system`: purely presentational, feature-agnostic UI components. Since this was kind of improvised, it is more the skeleton of an incomplete design system, but the good intention is there..

- `features`: component code grouped by feature. Interdependencies are to be avoided.

The specific feature names and groupings I've chosen in this case are sub-optimal as this is a first iteration and I literally made up the domain knowledge and requirements, but I hope it's enough to present the concept. This should be expanded upon and refined in the future.

- `util`: the "infamous" util folder contains various shared utilities that are carefully named so that their purpose is explicit, thus avoiding chaos. These could also be small libraries in a `lib` folder, for example.

### Folders related to tests/util

Unit/component-level tests are co-located; E2E test suites (Playwright) are placed in the top-level `e2e` folder.

# TODOs (so many...)

- there are too many inline styles, unnecessarily so, because I made up the design system as I coded the solution
- look into making reusable form input components for the various input types, as current  implementation inline in forms is quite verbose and repetitive
- Remove imports of types from "mockDb": we often need to typecast string->Currency, proper API typings or some other form of shared schema would be used real life rather than this solution.
- Error boundaries / fallback UI or similar when data fetching fails
- would have been great to have sort/filter features, even though typically in this type of app, these would mostly be done on the BE
- individual "account details" and "new fund transfer" actions in the individual bank account rows: currently just a dummy alert message
- properly work on the E2E test suites and integrate them into CI
- improve UX for fund transfer creation, e.g. allow the user to repeat a previous transfer, schedule transfers, have an address book, etc.
- bank account detail page, with the account's fund transfers listed as well as more account information, option to delete bank account, etc.
- complete accessibility review: just skimmed this, although most components should be solid
- set up Fallow and other static code quality tooling: IME these are really nice-to-haves to integrate into CI, especially for small teams with tight developer capacity
- make the app really mobile accessible: did not really dig into this
- extensive error and loading states, given that this is a mock app with a local API and mock network
