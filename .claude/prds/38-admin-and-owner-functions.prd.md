# [38]: Admin and owner functions

**Roadmap ticket:** [DB12](/.claude/context/roadmap.md#tickets)  
**Depends on:** [4] Database checks in CI, [5] Books and lending tables, [6] Notification and meetup tables

Adds what the owner and admins need to run a club: pausing someone, giving and moving admin slots, passing the whole club to another person, setting how many books a member may hold, and replacing a club code that reached the wrong people.

The owner alone decides who is an admin. Moving a slot or the club changes both people in one step, so a club never ends up with two owners or none.

## Read first

| File | Read | For |
|---|---|---|
| [club-desk.md](/.claude/context/features/club-desk.md) | Whole file | Rules, limits and codes |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [data-model.md](/.claude/context/data-model.md) | "People and clubs" | Indexes that guard the owner |
| [notifications.md](/.claude/context/features/notifications.md) | "Types" | Who is told |

## Summary

Adds six functions with their checks, locks and notifications.

## Users

- **Primary**: The owner and admins of a club.
- **Not for**: Members, and admins trying to do what only the owner may.

## Scope

**MVP**
- The six functions listed under [Functions](#functions).
- A race case for a fourth admin.

**Out of scope**
- Approving people: already in [11].
- Raising a club's limits: by hand in the database, or with the later subscription.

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
| D14 | Borrow limit | 3, counting active loans and pending handovers; admins can change it | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D55 | Subscription | Built in a later phase. Version 1 has the Owner role and the limits, enforced on the server | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D58 | Roles | Owner, Admin, Member. One owner per club, who alone gives and takes admin slots. Changes D28 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| D66 | Owner leaving | Makes another member the owner first. If they are the only member, the club closes | See [decisions](/.claude/context/decisions.md) | User |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| F25 | Detail | After giving the club away, the old owner is a member, without an admin slot | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **The slot count is checked after the change.** The club row is locked first, so moving a slot when all are used works in one step.
2. **Restoring is never blocked by the limit.** A paused member already counts.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `set_paused` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |
| `give_admin` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |
| `remove_admin` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |
| `give_ownership` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |
| `new_join_code` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |
| `set_borrow_limit` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Swapping the two roles in the wrong order | The one-owner index refuses the change. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_admin_functions.sql` | **new** | The functions |
| `supabase/tests/admin.test.sql` | **new** | Paths and refusals |
| `supabase/tests/races/` | from [4] | A fourth admin |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: Members cannot see these screens or perform these actions, including by calling the API directly. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC2: A club with members always has exactly one owner. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC3: No limit can be passed by two actions at the same moment. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC4: The server refuses every action here from a member, and every slot action from an admin. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC5: A club never has more admins than slots, even when two are added at the same moment. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC6: Moving a slot changes both people or neither. So does making someone the owner. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC7: An admin cannot pause another admin or the owner. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC8: The old code stops working at once, and people already waiting stay waiting.
- [ ] AC9: Pausing closes the person's own open requests and keeps their open loans.
- [ ] AC10: The former owner is a member without a slot, and the new owner is told.
- [ ] AC11: A borrow limit outside 1 to 10 is refused.
- [ ] AC12: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC13: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC14: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP as owner, admin and member, plus the race case.

## Features Catalog

- **Extends**: [club-desk](/.claude/context/features/club-desk.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [38]*
