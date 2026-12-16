## Interpretation of Requirements

Here are a few decisions that I have made in terms of requirements and scope.

### Customers and homepage

- app is for Private customers: no multi user/tenant
- tried to stick to the core requirements. Added a mock homepage with ana ccount creation / login flow to make it easier to try out mutation features runtime
- made a dummy homepage that allows to create a new user account or select from one of the existing ones

### Bank accounts

- there are no shared bank accounts
- all accounts are simple debit accounts
- account creation and fund transfers are stateless
- expanded the schema a bit: Added `IBAN` and `name` fields to the bank accounts, and a `reference` field to fund transfers. Created a Customer table, which contains first and last name of the customer.

### Fund transfers

- fund transfers can be done between customer's own accounts, or towards external IBANs (but the external IBANs must exist in the database tied to another customer account). This allows to simulate error situation where IBAN doe snot work.
- no concern about checking targert account owner name etc, like one would have in a real banking app currently
- no IBAN validation, just mock
- we are not applying upper limits to funds transfer. Real world, there would be regulatory concerns and business rules depending on value.
- no "address book": would have been nice to improve UX to be able to easily select previously used external fund destinations, but no time

### Money and currency conversion

- we are using a static currency conversion table for simplicity. Real world, currency conversion rates are dynamic: we would need to fetch conversion rates real time and to log the applied currency rates for each inter-currency fund transfer
- money values will have at most 2 decimals. Real world we would probably need to dig into the rouding math as we have some currency conversion calculations,and validation rules that would probaly not hold up in reality, and check wether the data types used to store the data are suited to all cases (more of a BE concern but worth mentioning IMO)

### Application-wide

#### Functional

- white label vs in-house (theming, modularity, etc.): it's an in house app
- no document or report generation features
- tables are not filterable/sortable, nor optimized for very large number of elements (no windowing or other rendering performance adjustments, although I'm happy to get into it in a review :) )

#### Non functional

- no concerns about real time data sync multi device or across tabs
- no internationalization/translation concerns: copy text is inline
- desktop first app, responsive
- no analytics or logging
- did not optimise app for performance in any way (real world we would check bundle size, page load metrics like "core web vitals", collect analytics, etc.)
- accessibility is a concern, tried to properly label components and have functionnning keyvboard navigation. Real world, following WCAG guidelines, doing some accesiblity testing with Axe tools and testing with real users would be relevant, specially for a banking app.
- UX design is a concern: tried to use appropriate UI blocks, sensible alignment and spacing to groupd features together, clearly marked points of interactions, etc.


## Technical Stack 

Whenever I do this sype of exercise, I try to pick a couple of tech tools that I am not very familiar with and would like to learn a bit, to get a bit more out of hte experience. In this case, I picked NextJS, MaterialUI and Playwright, since these were mentioned as relevant techs.

The main techs of note are:
- Nextjs: project framework and router
- MaterialUI: (nd a sprinkling of css modules) for styles
- Playwright: mostly E2E test
- React 19 (turned the new compiler on, which should make it no longer required to manually memoize functions and removes most typical component level performance concerns!)
- tanstack/react-form + zod for form state and validation
- tanstack react-query for data fetching

One thing that I skipped for brevity was setting up Storybook, which is something I would normally want to have at least for the design system pure UI components (great for doing UI work in isolation, self documenting, visual testing and integration with design software like Figma).
I have also not setup any CI in the github repo.

## LLM Usage

LLM (Claude) was used primarily for two types of task:
- generated the mock API (`app/api/` routes) and mock DB used to support the application. This was a fast way to have a functional mock REST API to run the app against, with local persistence
- generated most test code, both E2E and component tests: while I would have loved to spend some time working on tests, particularly playwright, the limited time I have available to make this exercise made me decide to go this route. I acted in this case as a code reviewer for the test code, and later on adjusted tests as I made some changes to the code / fixed bugs.
- small assists here and there, and a lot of rubber ducking and saving me time I would otherwise have spend digging into the MaterialUI and NextJS docs.

(Not sure if it's very useful, but I did have the LLM assistant log code changes it did into the `LLM_USAGE_LOG.md` file, by adding a not for that purpose in AGENTS.md file).

## App architecture

### Intent
The boilerplate NextJS project scaffold enforces a separation between the `app` folder where the file system routing code goes, and the rest of the `src` folder for everything else.

While the basic functional requirements of this exercise would not necessarily force us to move into a more sophisticated project structure, the non functional requirements of the solution being "readable" and "maintainable" did encourage me to put a bit of though into it proposing a reasonably scalable structure from the get go.

So, the idea for this implementation is to structure the app into feature-based folders: which in my experience scales quite well to add many features for an application maintained by a small team. (in opposition, for example to micro frontends, which would make sense for large teams needing more independence in terms or CI/CD and dev isolation, or other structures more tied to the "technical type"/layer of code modules which end up creating a lot of cross dependencies and become hard to maintain). A more robust and formal implementation of this idea would be what is called "Feature Sliced Design", something that could be explorer in the future.

I will not go into a lengthy description of the concept: the gist of it is to use the concept of a "product feature" rather than business model domains to group our code. Given that FE features often significantly spread out across multiple business domains, ex: diplaying a bank accounts information may touch on bank account, fund transfer, customer and other entities that would most likely constitue separate domains on the BE.

The UI structure of an application will generally be grouped around features or user flows, and this idea tends to accompany well the e expansion of the app given that "adding a feature" is a very step/unit of measurement in terms of project managemnt for product development.


### Application code folder structure

The source code is thus split into these folders:

- `app`: the NextJS file system routes, pages containing top level structure

- `design-system` purely presentational, feature agnostic UI components

- `features` component code grouped by feature. Interdependencies are to be avoided.

The specific feature names and grouping I've chosen in this case are  sub-optimal as this is a first iteration and I literally made up the domain knowledge and requirements, but I hope it's enough to present the concept. This should be expanded upon and refined in the future.

- `util` the "infamous" util folder contains various shared utilities that are carefully named so that their purpose is explicit, thus avoiding chaos. These could also be small libraries in a lib folder for example.


### Folders related to tests/util
Unit/Component level tests are co-located, E2E test suites (Playwright) are placed in the top level `e2e` folder


# TODOs (so many..)

- Error boundaries / fallback UI or similar when data fetching fails
- would have been great to have sort/filter features, even though typically in this type of app, these would mostly be done BE
- individual "account details" and "new fund transfer" actions in the individual bank account rows, currentyl just a dummy alert msg
- properly work on the E2E test suites and integrate them into
- improve UX for fund transfer creation, ex: allow user to repeat previous transfer, set timed transfers, have an address book, .. 
- bank account detail page, with the acocunt's fund transfger listed as well a more account information, option to delete bank account, etc.
- complete acessibility review, just skimmed this although most components should be solid
- setup fallow and other static code quality tooling, IME these are really nice to haves to integrade into CI, specially for small teams with tight devleoper  capacity
- make the app really mobile accessible, did not really dig into this
- Extensive error and loading states, given that this is a mock app with a local api and mock network
