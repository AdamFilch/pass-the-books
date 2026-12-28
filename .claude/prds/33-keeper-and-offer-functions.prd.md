# [33]: Keeper and offer functions

**Roadmap ticket:** [DB11](/.claude/context/roadmap.md#tickets)  
**Depends on:** [5] Books and lending tables, [6] Notification and meetup tables

Adds the rules for books the club owns. A member can offer one of their books to the club, and an admin accepts it and picks who keeps it. An admin can also move a club book to another keeper, which counts only once both keepers confirm.

Until then the old keeper stays responsible, so the club always knows whose home each of its books is in.

## Read first

| File | Read | For |
|---|---|---|
| [club-books.md](/.claude/context/features/club-books.md) | Whole file | Rules and codes |
| [data-model.md](/.claude/context/data-model.md) | "Books" | `keeper_transfers` and `donations` |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [notifications.md](/.claude/context/features/notifications.md) | "Types" | Who is told |

## Summary

Adds six functions with their checks and notifications.

## Users

- **Primary**: Admins, keepers, and members who give a book away.
- **Not for**: A keeper acting alone. They cannot remove a club book or give it on.

## Scope

**MVP**
- The six functions listed under [Functions](#functions).

**Out of scope**
- Giving a book to another member: not in version 1.
- Adding a club book: already in [17].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions](#functions)
4. [End-to-End Flow](#end-to-end-flow)
5. [Blast Radius](#blast-radius)
6. [File Reference](#file-reference)
7. [Acceptance Criteria](#acceptance-criteria)
8. [Required Changes](#required-changes)
9. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D7 | Club books | Club owns, a member keeps and handles loans | See [decisions](/.claude/context/decisions.md) | User |
| D24 | Changing keeper | Admin assigns, both keepers confirm | See [decisions](/.claude/context/decisions.md) | User |
| D25 | Donations | Member offers, admin accepts and picks a keeper | See [decisions](/.claude/context/decisions.md) | User |
| F12 | Detail | A keeper needs a WhatsApp number | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **The donor stays keeper after acceptance.** The book is still in their home. Picking someone else starts a normal keeper change.
2. **The book row is locked first.** A loan and a keeper change can never start together.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `offer_book` | [club-books.md](/.claude/context/features/club-books.md#functions) |
| `answer_offer` | [club-books.md](/.claude/context/features/club-books.md#functions) |
| `start_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) |
| `confirm_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) |
| `cancel_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) |
| `complete_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) |

## End-to-End Flow

```
offer_book ─► offered ─► answer_offer ─┬─► declined
                                        └─► accepted: the club owns it, the donor keeps it
                                              └─► another keeper picked ─► start_transfer
start_transfer ─► pending ─► both confirm_transfer ─► new keeper
                          ├─► complete_transfer, with a reason
                          └─► cancel_transfer
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the keeper before both confirm | The app names someone who does not have the book. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_club_book_functions.sql` | **new** | The functions |
| `supabase/tests/club_books.test.sql` | **new** | Paths and refusals |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: The app always names exactly one keeper for each club book. ([club-books](/.claude/context/features/club-books.md))
- [ ] AC2: A member cannot make a book club-owned without an admin. ([club-books](/.claude/context/features/club-books.md))
- [ ] AC3: An offer or keeper change cannot start or finish while the book has an open loan. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC4: The second confirmation changes the keeper and closes open requests. The first changes nothing.
- [ ] AC5: A keeper without a WhatsApp number is refused.
- [ ] AC6: Completing a change for them needs a reason, which is stored.
- [ ] AC7: A handover is refused while a keeper change is open.
- [ ] AC8: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC9: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC10: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code.

## Features Catalog

- **Extends**: [club-books](/.claude/context/features/club-books.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [33]*
