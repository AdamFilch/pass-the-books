# Pass The Books

A mobile app for book clubs. The first one is Pass The Story (PTS). People join a club with its code, or start their own. Members lend and borrow books directly from each other, so the club does not have to store every book. The app shows what is available, who has each book and when it is due back.

**Status (2026-12-24):** the Expo app is an empty shell with one placeholder screen. There is no Supabase project yet.

**Stack:** React Native with Expo and TypeScript, Gluestack UI, Supabase backend, Android and iPhone.

## What to read

Read only the row that fits. Do not load the whole context folder. [.claude/context/README.md](.claude/context/README.md) says what every file holds. Paths below are in `.claude/context/`.

| Working on | Read |
|---|---|
| A ticket | The files in its "Read first" list. Open others only when blocked |
| Database | `data-model.md`, `backend.md`, the feature file |
| Screens | `app.md`, `design.md`, the feature file, its [design spec](.claude/design/specs/README.md) |
| Setup, builds, packages | `tech-stack.md` |
| Planning or splitting tickets | `product.md`, `features.md`, `roadmap.md`, `risks.md`, then the Database or Screens row for each ticket you write |
| Architecture for something new | `product.md`, `features.md`, `risks.md`, `data-model.md`, `backend.md`, `app.md`, `scaling.md`, and the feature files it touches |
| A decision number (D, F or A) | Search for it in `decisions.md` |

- `features.md` is the index. Each feature has its own file in `features/`.
- Every PRD must have a **Read first** section under its intro, whichever agent or command writes it. It names the exact files, and the headings to read in a long spec. Build it from the table above and the Tickets column in `features.md`.
- A change in behaviour updates the feature file in the same PR. Each fact lives in one file, and others link to it.
- `.claude/architecture/` holds only proposals for new features. Once a proposal is approved and split into tickets, move its content into the context files and delete it.
- If two documents disagree, `decisions.md` wins. Fix the other document in the same change.

## Commands

| Command | Does |
|---|---|
| `npm run lint` | ESLint, warnings fail |
| `npm run typecheck` | TypeScript |
| `npm test` | Jest |
| `npm run build:check` | Bundles the app for iOS and Android |
| `.github/automerge.test.sh` | Tests the auto-merge rules |

- Add a UI component with `npx gluestack-ui@latest add <name> -y --use-npm`. It lands in `src/components/ui/`. Delete its `index.web.tsx`: the app has no web version.
- Add packages with `npx expo install <name>`, so versions match the Expo SDK.
- Keep `nativewind` and `react-native-css` pinned to an exact tested pair, and upgrade them together.

## Pull requests

- CI must pass on every PR. The `gate` job sums up all the others.
- A PR merges by itself once `gate`, `code-review` and `verifier` all succeed on its latest commit.
- The "Merge status" comment on each PR lists what is missing and who acts. When the verifier leaves only ⚠️ rows, it shows a box that Adam ticks to approve them. Agents never tick it.
- A docs-only PR needs `gate` alone. Docs are `README.md`, `docs/`, `.claude/context/` and `.claude/prds/`. This file is not docs.
- A PR that touches `.github/`, gitleaks config, Claude settings and hooks, or Supabase files other than migrations and tests gets the `needs human` label. Adam merges it.
- A database PR merges by itself when `.github/safe-migration.py` finds only additions: new tables with row level security, types, indexes, optional or defaulted columns, functions, and rules or grants on tables and functions from the same file. Each new table needs a test that names it. Each new `public` function needs a `throws_ok` test that expects `42501` or `P0001`.
- Everything else in a migration waits for Adam, and so does any mention of `member_contacts`, any existing migration that was edited, and any line removed from a test.
- Keep a PR as a draft to stop it from merging.

## Core rules

- An accepted request shares WhatsApp numbers. It never reserves the book.
- A book stays available until both people confirm the handover.
- Only the lender's confirmation (the owner, or the keeper of a club book) closes a return. An admin can close a stuck loan.
- Availability is worked out from the loans table. Never store it on the book.
- Every change goes through a Postgres function that checks the caller. The app has no write permission on any table.
- Row Level Security is on for every table. WhatsApp numbers stay in `member_contacts`, never in `profiles`.
- Every club-owned row carries a club id, and access rules check it. There are many clubs, and a person is in one at a time.
- Nobody leaves a club or deletes their account with an open loan or handover, or while keeping a club book. The owner passes the club on first, unless they are its only member.
- A member's own books go with them when they leave.
- Admin, member and book limits are checked in the database, not only in the app.
- This repository is public. Never commit keys, `.env` files, member data or real phone numbers.
- Groups and the club subscription are not part of version 1. Meetups and the club notice are.
