# Pass The Books

A mobile app for the book club Pass The Story (PTS). Members lend and borrow books directly from each other, so the club does not have to store every book. The app shows what is available, who has each book and when it is due back.

**Status (2026-12-24):** planning. The context documents exist. There is no app code or Supabase project yet.

**Stack:** React Native with Expo and TypeScript, Gluestack UI, Supabase backend, Android and iPhone.

## Read before working

| Document | Read it for |
|---|---|
| [product.md](.claude/context/product.md) | Problem, roles, version 1 scope, non-goals, roadmap |
| [features.md](.claude/context/features.md) | Behaviour, edge cases and acceptance criteria |
| [data-model.md](.claude/context/data-model.md) | Tables, states, access rules, scheduled jobs |
| [tech-stack.md](.claude/context/tech-stack.md) | Libraries, services, limits, items to verify |
| [decisions.md](.claude/context/decisions.md) | What was decided and by whom, plus open questions |

If two documents disagree, `decisions.md` wins. Fix the other document in the same change.

## Core rules

- An accepted request shares WhatsApp numbers. It never reserves the book.
- A book stays available until both people confirm the handover.
- Only the lender's confirmation (the owner, or the keeper of a club book) closes a return. An admin can close a stuck loan.
- Availability is worked out from the loans table. Never store it on the book.
- Loan, request, transfer, donation and approval changes go through Postgres functions that check the caller. The app never writes those rows directly.
- Row Level Security is on for every table. WhatsApp numbers stay in `member_contacts`, never in `profiles`.
- This repository is public. Never commit keys, `.env` files, member data or real phone numbers.
- Meetups and groups are not part of version 1.
