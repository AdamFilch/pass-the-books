# [41]: Packed books functions

**Roadmap ticket:** [DB17](/.claude/context/roadmap.md#tickets)  
**Depends on:** [11] Joining and profile functions, [17] Book functions, [40] Leave and delete functions

Lets a person's books follow them to their next club. After leaving, their books are packed: only they can see them. In a new club they choose which ones to share, and each gets a new card there. If they return to the same club, the old card comes back with its history.

## Read first

| File | Read | For |
|---|---|---|
| [accounts.md](/.claude/context/features/accounts.md) | "Books that follow", "Functions", "Shelving packed books", "Known gaps" | Rules and both cases |
| [data-model.md](/.claude/context/data-model.md) | "Books" | `packed_at` |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |

## Summary

Adds two functions: one lists packed books, and one puts chosen ones on a shelf.

## Users

- **Primary**: Someone who left one club and joined or started another.
- **Not for**: Anyone else. Nobody sees another person's packed books.

## Scope

**MVP**
- The two functions listed under [Functions](#functions).

**Out of scope**
- Moving loan history to a new club: history stays with the club it happened in.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions](#functions)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D64 | Books that follow | A member's own books go with them. In the next club they pick which ones to share | See [decisions](/.claude/context/decisions.md) | User |
| F8 | Detail | The member limit counts approved and paused people. The book limit counts listed books, not lost or removed ones | Filled in while writing the documents | Claude — straightforward |
| F22 | Detail | A lost book does not follow its owner | Filled in while writing the documents | Claude — straightforward |
| F23 | Detail | A book gets a new card in a new club. If it returns to the same club without being shared elsewhere in between, its old card number and history come back | Filled in while writing the documents | Claude — straightforward |
| F24 | Detail | Books not picked wait in Mine under "Not on a shelf", and only their owner sees them | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **A book row cannot move between clubs.** Links between tables include the club, so a new club means a new row.
2. **All or none.** If only some of the chosen books fit, nothing is added, and the person picks again.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `my_packed_books` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `shelve_books` | [accounts.md](/.claude/context/features/accounts.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Adding books one by one | A full library would leave the choice half done. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_packed_books.sql` | **new** | The functions |
| `supabase/tests/packed_books.test.sql` | **new** | Same club, other club, limit |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: After leaving, only the owner sees their packed books. Those they pick appear in the next club, and the others do not. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC2: In the same club, the book returns with its old card number and history.
- [ ] AC3: In another club, it gets the next card number and an empty card.
- [ ] AC4: Choosing more books than fit is refused with `library_full`, and none is added.
- [ ] AC5: A person without a WhatsApp number is refused.
- [ ] AC6: Someone else's packed book, or one that is not packed, is refused with `not_found`.
- [ ] AC7: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC8: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC9: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP that leaves with [40] and shelves in both clubs.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md), [books](/.claude/context/features/books.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [41]*
