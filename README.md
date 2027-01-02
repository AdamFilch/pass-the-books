# Pass The Books

A mobile app for book clubs, first built for Pass The Story. People join a club with its code, or start their own. Members lend and borrow books directly from each other, so the club does not have to store every book. The app shows what is available, who has each book and when it is due back.

**Status:** early. The app is an empty shell with one placeholder screen, and there is no backend yet. The product design, clickable mockups and delivery pipeline are in place.

## Delivery pipeline

Every pull request goes through these checks. One required job, `gate`, passes only if none of them failed.

| Check | What it catches |
|---|---|
| gitleaks | Keys and passwords in any commit |
| zizmor and actionlint | Unsafe or broken GitHub Actions workflows |
| Dependency review | New packages with known high-severity vulnerabilities |
| CodeQL | Security bugs in the TypeScript code |
| Lint, typecheck, Jest | Code errors |
| Expo bundle | Builds that break on iOS or Android |

- Actions are pinned to commit hashes, scanner images are pinned to digests, and each job gets only the permissions it needs.
- A pull request merges by itself once the gate, code review and verification pass. Changes to workflows, the database or security settings always wait for a person.
- A comment on each pull request shows what it is waiting for. Checks that only a person can do are approved there with a tick box.
- The merge rules have [their own tests](.github/automerge.test.sh).
- Database access tests are already in the workflow. They start running when the Supabase project is added.

## Planned access rules

- Row-level security on every table
- WhatsApp numbers kept in a separate table from public profiles, and shared only when a request is accepted
- Loans, requests and approvals changed only through database functions that check the caller

See the [context directory](.claude/context/README.md), the [data model](.claude/context/data-model.md) and the [decisions](.claude/context/decisions.md).

## Run it

You need Node.js 24 and an iOS simulator or Android emulator.

```sh
git clone https://github.com/AdamFilch/pass-the-books.git
cd pass-the-books
npm ci
npm run ios      # or: npm run android
```

Checks you can run locally:

```sh
npm run lint
npm run typecheck
npm test
npm run build:check
.github/automerge.test.sh
```

## Built with

Expo, React Native, TypeScript, Gluestack UI and NativeWind. Supabase is the planned backend.
