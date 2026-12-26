# Pass The Books

A mobile app for the book club Pass The Story (PTS). Members lend and borrow books directly from each other, so the club does not have to store every book. The app shows what is available, who has each book and when it is due back.

**Status (2026-12-24):** the Expo app is an empty shell with one placeholder screen. There is no Supabase project yet.

**Stack:** React Native with Expo and TypeScript, Gluestack UI, Supabase backend, Android and iPhone.

## Read before working

| Document | Read it for |
|---|---|
| [product.md](.claude/context/product.md) | Problem, roles, version 1 scope, non-goals, roadmap |
| [features.md](.claude/context/features.md) | Behaviour, edge cases and acceptance criteria |
| [design.md](.claude/context/design.md) | Colours, type, shared components, wording |
| [Design specs](.claude/design/specs/README.md) | Every screen, state and piece of copy |
| [Architecture](.claude/architecture/pass-the-books.md) | Tables, access rules, every function, app structure, ticket order |
| [data-model.md](.claude/context/data-model.md) | Tables, states, access rules, scheduled jobs |
| [tech-stack.md](.claude/context/tech-stack.md) | Libraries, services, limits, items to verify |
| [decisions.md](.claude/context/decisions.md) | What was decided and by whom, plus open questions |

If two documents disagree, `decisions.md` wins. Fix the other document in the same change.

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
- A docs-only PR needs `gate` alone. Docs are `README.md`, `docs/`, `.claude/context/` and `.claude/prds/`. This file is not docs.
- A PR that touches `.github/`, `supabase/`, gitleaks config, or Claude settings and hooks gets the `needs human` label. Adam merges it.
- Keep a PR as a draft to stop it from merging.

## Core rules

- An accepted request shares WhatsApp numbers. It never reserves the book.
- A book stays available until both people confirm the handover.
- Only the lender's confirmation (the owner, or the keeper of a club book) closes a return. An admin can close a stuck loan.
- Availability is worked out from the loans table. Never store it on the book.
- Every change goes through a Postgres function that checks the caller. The app has no write permission on any table.
- Row Level Security is on for every table. WhatsApp numbers stay in `member_contacts`, never in `profiles`.
- Every club-owned row carries a club id, and access rules check it. Version 1 has one club.
- Admin, member and book limits are checked in the database, not only in the app.
- This repository is public. Never commit keys, `.env` files, member data or real phone numbers.
- Groups, the club subscription and creating more clubs are not part of version 1. Meetups and the club notice are.
