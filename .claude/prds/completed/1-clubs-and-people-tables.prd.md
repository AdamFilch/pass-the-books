# [1]: Clubs and people tables

**Roadmap ticket:** [DB1](/.claude/context/roadmap.md#tickets)  
**Depends on:** nothing

The first database ticket. It creates the Supabase project folder, the closed-by-default permissions, and the four tables that say who a person is and which club they are in: `clubs`, `profiles`, `member_contacts` and `memberships`. Nothing in the app uses it yet, but every later ticket builds on it.

The database refuses to let one person be in two clubs, or one club have two owners. It also ships sample data for two clubs, so every later access test can prove that a member of one club sees nothing of the other.

## Read first

| File | Read | For |
|---|---|---|
| [data-model.md](/.claude/context/data-model.md) | "Main ideas", "Conventions", "People and clubs" | The columns, checks and indexes |
| [backend.md](/.claude/context/backend.md) | "How a club is kept separate", "Permissions", "Read rules for every table", "Tests and CI" | Helpers, grants and tests |
| [tech-stack.md](/.claude/context/tech-stack.md) | "Environments", "Security basics" | Local setup and what may never be committed |

## Summary

Adds `supabase/` with its configuration, first migration, seed data and tests, plus the generated TypeScript types. The app itself does not change. Adding `supabase/config.toml` switches on the `api-security` job in CI.

## Users

- **Primary**: The developer of every later ticket, and through it each member whose data is protected.
- **Not for**: Anyone signed out. They can read nothing and call nothing.

## Scope

**MVP**
- `supabase/config.toml` with its own port numbers, email confirmation on, a minimum password length of 8, and `passthebooks://auth/callback` as an allowed redirect.
- The `private` schema, revoked default permissions, and the helpers `my_profile_id`, `my_clubs`, `my_admin_clubs`, `require_member`, `require_admin`, `require_owner` and `club_today`.
- The four tables with their enums, checks, indexes, column permissions and read rules.
- Seed data: two clubs with an owner, admin, member, pending, rejected and paused person each, able to sign in locally.
- Generated types in `src/lib/database.types.ts`.

**Out of scope**
- Functions that write: they come with [11].
- Reading another person's WhatsApp number: it depends on requests and loans, so [5] adds `can_see_number` and widens the rule.
- The online Supabase project: Adam creates it before the first release.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Data Model](#data-model)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)
9. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D2 | Backend | Supabase | See [decisions](/.claude/context/decisions.md) | User |
| D40 | Databases | Local Supabase for development, one online project for members | See [decisions](/.claude/context/decisions.md) | User |
| D47 | Repository | Public on GitHub, including these documents | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D58 | Roles | Owner, Admin, Member. One owner per club, who alone gives and takes admin slots. Changes D28 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| D62 | Clubs per person | One at a time. Leave a club before joining another | See [decisions](/.claude/context/decisions.md) | User |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| A1 | Architecture | Role and status live on a **membership**, one per person per club | They describe a person in a club, not a person | Claude — straightforward |
| A2 | Architecture | Username and WhatsApp number belong to the **person** and are the same in every club | One phone, one number. Access to the number is still decided per club | Claude — straightforward |
| A3 | Architecture | The app has **no write permission on any table** | One rule to test, one error path, and no way around a check | Claude — straightforward |
| P1 | `member_contacts` read rule | Only the person themselves for now | The other cases need tables that [5] creates | Claude — straightforward |
| P2 | Seed logins | Invented names, `example.com` addresses, `+1 202 555 01xx` numbers and one throwaway local password | The repository is public, and the developer and verifier need accounts to sign in with | Claude — straightforward |
| P3 | Own membership row when pending, rejected or paused | Readable | Follows [backend.md](/.claude/context/backend.md#read-rules-for-every-table), and exposes only their own row | User |

## Overview

1. **One club at a time is an index, not a check in code.** A unique partial index on `profile_id` covers `pending`, `approved` and `paused`, so two requests at the same moment cannot both succeed (D62).
2. **`join_code` has no column permission.** A member who calls the API directly cannot read it. Admins get it from `get_me` in [11].
3. **Everything is revoked first.** A forgotten grant then fails closed instead of exposing a table.

## Data Model

Every column, check and index is in [data-model.md](/.claude/context/data-model.md). Every read rule is in [backend.md](/.claude/context/backend.md#read-rules-for-every-table). All of these tables are **new**:

- `clubs`
- `profiles`
- `member_contacts`
- `memberships`

**Reset needed:** yes, `supabase db reset` on the local database. The online database only ever changes through the same migration.

## Blast Radius

| Change | What breaks |
|---|---|
| Renaming a helper in `private` | Every read rule and function that calls it. |
| Loosening the default permissions | A later table without a rule becomes readable. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/config.toml` | **new** | Local project settings |
| `supabase/migrations/*_clubs_and_people.sql` | **new** | Schema, helpers, tables, rules |
| `supabase/seed.sql` | **new** | Two-club sample data |
| `supabase/tests/access.test.sql` | **new** | Read rules, one block per table |
| `supabase/tests/no_writes.test.sql` | **new** | No write permission anywhere, and nothing for `anon` |
| `src/lib/database.types.ts` | **new** | Generated, never edited |

## Acceptance Criteria

- [x] AC1: A second `pending`, `approved` or `paused` membership for one person is refused by the database, and so is a second owner in one club.
- [x] AC2: An owner whose status is not `approved` is refused.
- [x] AC3: A member of club A reads no row of club B from any of the four tables.
- [x] AC4: Pending, rejected and paused people read only their own profile, contact and membership rows, and no club.
- [x] AC5: A member cannot select `clubs.join_code`, or any profile column besides `id`, `username`, `name` and `deleted_at`.
- [x] AC6: `authenticated` and `anon` have no insert, update or delete permission on any table in `public`.
- [x] AC7: The `api-security` job runs on the pull request and passes.
- [x] AC8: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [x] AC9: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Run `supabase init`, then write the migration, seed and tests.
- **Types**: Generate `src/lib/database.types.ts` and commit it.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md), [club-desk](/.claude/context/features/club-desk.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The seed looks like real people's data | Low | High | Use only the reserved names, addresses and numbers. |

---
*Status: COMPLETED — PR #10*
