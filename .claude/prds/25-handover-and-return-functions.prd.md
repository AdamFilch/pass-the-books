# [25]: Handover and return functions

**Roadmap ticket:** [DB8](/.claude/context/roadmap.md#tickets)  
**Depends on:** [4] Database checks in CI, [5] Books and lending tables, [6] Notification and meetup tables

Adds the functions that record a book changing hands. The lender says they handed it over, and the borrower confirms. Only then does the loan start, with its due date in the club's time zone. On the way back the borrower can say they returned it, but only the lender's confirmation closes the loan.

These rules are the promise of the whole app: the record matches where the book really is.

## Read first

| File | Read | For |
|---|---|---|
| [loans.md](/.claude/context/features/loans.md) | "Loan flow at a glance", "Behaviour", "Functions", "Notifications" | Rules and codes |
| [data-model.md](/.claude/context/data-model.md) | "Loan states", "Request states" | Allowed changes |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [notifications.md](/.claude/context/features/notifications.md) | "Types" | Who is told |

## Summary

Adds six functions, the borrow limit, and the locks that keep two actions on one book apart.

## Users

- **Primary**: The two people exchanging a book.
- **Not for**: Admins closing a stuck loan. That is [31].

## Scope

**MVP**
- The six functions listed under [Functions](#functions).
- The borrow limit, checked at the start and again at confirmation.
- Closing other requests when a loan starts, and telling people when a book is back.
- Race cases: a fourth book in hand, and two handovers of one book.

**Out of scope**
- Extensions, loss and admin close: [31].
- Expiry of a handover: [29].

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

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D12 | Handover | Lender starts, borrower confirms, loan period starts then | See [decisions](/.claude/context/decisions.md) | User |
| D13 | Other requests | Close at confirmed handover, with an alert offer | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D14 | Borrow limit | 3, counting active loans and pending handovers; admins can change it | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D15 | Loan period | Set per book by the lender, default 14 days | See [decisions](/.claude/context/decisions.md) | User |
| D17 | Return | Owner's or keeper's confirmation closes the loan | See [decisions](/.claude/context/decisions.md) | User |
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| F11 | Detail | "Not yet" on a return clears the borrower's "I returned it". The borrower is not notified | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **The limit is checked twice.** The borrower may have taken another book between the handover and their confirmation.
2. **The book row is locked first.** A handover and a keeper change can then never start together.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `start_handover` | [loans.md](/.claude/context/features/loans.md#functions) |
| `confirm_handover` | [loans.md](/.claude/context/features/loans.md#functions) |
| `stop_handover` | [loans.md](/.claude/context/features/loans.md#functions) |
| `say_returned` | [loans.md](/.claude/context/features/loans.md#functions) |
| `deny_return` | [loans.md](/.claude/context/features/loans.md#functions) |
| `confirm_return` | [loans.md](/.claude/context/features/loans.md#functions) |

## End-to-End Flow

```
accepted request ─► start_handover ─► awaiting_borrower
                                       ├─► confirm_handover ─► active ─► say_returned (optional)
                                       │                          └─► confirm_return ─► returned
                                       └─► stop_handover ──► cancelled, request gets 7 new days
```

## Blast Radius

| Change | What breaks |
|---|---|
| Letting the borrower close a loan | The central rule of the app is broken (D17). |
| Changing the lock order | Two functions can wait for each other forever. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_handover_functions.sql` | **new** | The functions |
| `supabase/tests/loans.test.sql` | **new** | Paths and refusals |
| `supabase/tests/races/` | from [4] | Two cases |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: No loan becomes active without both confirmations. ([loans](/.claude/context/features/loans.md))
- [ ] AC2: Two people can never have an open loan for the same book, even if actions happen at the same moment. ([loans](/.claude/context/features/loans.md))
- [ ] AC3: A handover is refused when the borrower is at the limit. ([loans](/.claude/context/features/loans.md))
- [ ] AC4: A borrower cannot close their own loan. ([loans](/.claude/context/features/loans.md))
- [ ] AC5: The due date is the club's date at confirmation plus the loan period, also when the server's date differs.
- [ ] AC6: Confirming closes every other open request and tells those people.
- [ ] AC7: A confirmed return tells everyone who asked to know, once.
- [ ] AC8: After Not yet on a handover, the request stays accepted for seven more days.
- [ ] AC9: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC10: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC11: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code, plus two race cases.

## Features Catalog

- **Extends**: [loans](/.claude/context/features/loans.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Does "Not yet" on a handover cancel it? Built as: yes, and the request stays accepted for seven days.
- [ ] Is the borrower told about "Not yet" on a return? Built as: no.

---
*Status: READY — ticket [25]*
