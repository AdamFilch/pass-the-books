# [11]: Joining and profile functions

**Roadmap ticket:** [DB5](/.claude/context/roadmap.md#tickets)  
**Depends on:** [4] Database checks in CI, [5] Books and lending tables, [6] Notification and meetup tables

Adds the functions that take a person from signed in to member. Someone enters a club's code and asks to join, or starts a club and becomes its owner. An admin approves or declines. People can also save their name, username and WhatsApp number.

It includes `get_me`, the one call the app makes at launch to learn who is signed in, which club they are in and what they may see.

## Read first

| File | Read | For |
|---|---|---|
| [accounts.md](/.claude/context/features/accounts.md) | "Behaviour", "Edge cases", "Functions", "Notifications" | Every check and code |
| [club-desk.md](/.claude/context/features/club-desk.md) | "Clubs and limits", "Functions" | `answer_join` |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [data-model.md](/.claude/context/data-model.md) | "People and clubs" | Columns and indexes |

## Summary

Adds seven functions with their checks, locks and notifications. After it, a club can exist and grow through the API alone.

## Users

- **Primary**: Signed-in people without a club, and the admins who let them in.
- **Not for**: Signed-out people, who can call none of these.

## Scope

**MVP**
- The seven functions listed under [Functions](#functions).
- The free limits on a new club: 3 admins, 30 members, 100 books.
- Two race cases: the 31st member, and one person asking to join two clubs.

**Out of scope**
- Replacing the code, admin slots, pausing and passing the club on: [38].
- Leaving and deleting: [40].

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
10. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D3 | Joining | Sign up, then admin approval. D61 adds the club code | See [decisions](/.claude/context/decisions.md) | User |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D58 | Roles | Owner, Admin, Member. One owner per club, who alone gives and takes admin slots. Changes D28 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| D62 | Clubs per person | One at a time. Leave a club before joining another | See [decisions](/.claude/context/decisions.md) | User |
| D63 | New clubs | Anyone can start one in the app and becomes its owner. In version 1, so it replaces D57 | See [decisions](/.claude/context/decisions.md) | User |
| F8 | Detail | The member limit counts approved and paused people. The book limit counts listed books, not lost or removed ones | Filled in while writing the documents | Claude — straightforward |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| F19 | Detail | Someone waiting or not approved can enter another code. Asking again withdraws the first request | Filled in while writing the documents | Claude — straightforward |
| P1 | Codes are made by the database | Random, and tried again when one is already taken | The phone cannot choose a code, and the unique constraint decides | Claude — straightforward |

## Overview

1. **`ask_to_join` checks the code again.** The code may have been replaced since `find_club`.
2. **`get_me` never returns a membership that was left.** The app then shows Find your club without a special case.
3. **A conflict on the one-club index becomes `in_a_club`.** The index stays the only judge, even for two calls at once.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `find_club` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `get_me` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `ask_to_join` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `cancel_join` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `create_club` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `save_profile` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `answer_join` | [club-desk.md](/.claude/context/features/club-desk.md#functions) |

## End-to-End Flow

```
person ─► find_club ─► ask_to_join ─► pending, admins notified
                                        ├─► answer_join(yes) ─► approved, person notified
                                        ├─► answer_join(no) ──► rejected, person notified
                                        └─► cancel_join ──────► may enter another code
person ─► create_club ─► approved owner, with a code to share
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the shape of `get_me` | The status gate, every limit shown in the app, and the hand-written `Me` type. |
| Adding a required argument later | Installed builds stop working. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_joining.sql` | **new** | The functions |
| `supabase/tests/joining.test.sql` | **new** | Paths, refusals, notifications |
| `supabase/tests/races/` | from [4] | Two cases |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: An unknown or replaced code is refused, and signed-out people cannot look up a code. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC2: A person can never be pending, approved or paused in two clubs, even when two requests happen at the same moment. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC3: Anyone without a club can start one, and is its only member and its owner. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC4: Only admins and the owner can read the club code, including by calling the API directly. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC5: `get_me` returns the documented shape in each status, null without a profile, and `joinCode` only for an approved admin or the owner.
- [ ] AC6: Approving the 31st person in a free club is refused with `club_full`, also when two approvals happen at the same moment.
- [ ] AC7: A code is found in lower case and with spaces. A club without an approved owner is not found.
- [ ] AC8: A number cannot be cleared while the person has an open request, an open loan or a book they lend.
- [ ] AC9: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC10: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC11: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write the functions and grant each by name.
- **Tests**: pgTAP for each path and code, plus the two race cases.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md), [club-desk](/.claude/context/features/club-desk.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Can a rejected person ask the same club again? Built as: no, `already_asked`.
- [ ] A sensible limit on sign-ups and on guessing codes. TBD — needs validation via Supabase's rate limit settings.

---
*Status: READY — ticket [11]*
