## Interpretation of Requirements

### Functional requirements
### Non-Functional requirements

## Technical Stack 

## LLM Usage

## Code practices / conventions

## App architecture

### Intent
The boilerplate NextJS project scaffold enforces a separation between the `app` folder where the file system routing code goes, and the rest of the `src` folder for everything else.

While the basic functional requirements of this exercise would not necessarily force us to move into a more sophisticated project structure, the non functional requirements of the solution being "readable" and "maintainable" did encourage me to put a bit of though into it proposing a reasonably scalable structure from the get go.

So, the idea for this implementation is to structure the app into what is known as a "Feature-Sliced Design" architecture: which in my experience scales quite well to add many features for an application maintained by a small team. (in opposition, for example to micro frontends, which would make sense for large teams needing more independence in terms or CI/CD and dev isolation, or other structures more tied to the "technical type"/layer of code modules which end up creating a lot of cross dependencies and become hard to maintain).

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

## Some example app TODOs
