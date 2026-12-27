# Context directory

Where everything about Pass The Books is written down. Read only what your task needs: [CLAUDE.md](../../CLAUDE.md) says which files go with which kind of work.

| File | What it holds | Read it when |
|---|---|---|
| [product.md](product.md) | Problem, solution, audience, roles, scope, non-goals, later versions | You need to know what the app is and is not |
| [features.md](features.md) | Index of features, with status, screens and tickets | You need to find the right feature file |
| [features/](features/) | One file per feature: behaviour, functions, notifications, acceptance criteria | You work on that feature |
| [design.md](design.md) | Colours, type, shared components, wording, accessibility | You build or change a screen |
| [app.md](app.md) | Routes, status gate, folders, book state, data fetching, error texts | You write app code |
| [data-model.md](data-model.md) | Every table, with loan and request states | You touch the database or need a column |
| [backend.md](backend.md) | Club isolation, permissions, read rules, function conventions, locks, database tests | You write a migration, access rule or function |
| [tech-stack.md](tech-stack.md) | Libraries, packages, environments, costs, plan limits | You add a package or set something up |
| [roadmap.md](roadmap.md) | Manual setup, tickets and their order | You plan or split work |
| [risks.md](risks.md) | Risks, spikes, things to verify, open questions | You plan work, or meet something undecided |
| [decisions.md](decisions.md) | Decisions D, F and A, and who made them | You look up a number, or two files disagree |
| [scaling.md](scaling.md) | What version 1 is sized for, and when that stops being enough | You do architecture work, or a limit is close |

Outside this folder:

| Place | What it holds |
|---|---|
| [design specs](../design/specs/README.md) | Every screen, state and piece of copy |
| [mockups](../design/mockups.md) | The clickable designs. Large source files, so open the spec first |
| `.claude/prds/` | Tickets. [roadmap.md](roadmap.md) lists their numbers and order |
| `.claude/architecture/` | Proposals for new features only. Empty most of the time |
