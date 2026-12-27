# [31]: Extension, loss and admin close functions

**Roadmap ticket:** [DB9](/.claude/context/roadmap.md#tickets)  
**Depends on:** [5] Books and lending tables, [6] Notification and meetup tables

Adds what happens when a loan does not go to plan. A borrower can ask for more time, and the lender decides. A lender can record that a book was lost or came back damaged, with a note only the people involved can read. An admin can close a loan that nobody else can, and has to say why.

Every one of these endings stays on the checkout card.

## Read first

| File | Read | For |
|---|---|---|
| [loans.md](/.claude/context/features/loans.md) | "Behaviour", "Lost or damaged books", "Functions", "Notifications" | Rules and codes |
| [data-model.md](/.claude/context/data-model.md) | "Loan states", "Notes, extensions and reviews" | Endings and columns |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [notifications.md](/.claude/context/features/notifications.md) | "Types" | Who is told |

## Summary

Adds four functions with their checks and notifications.

## Users

- **Primary**: Borrowers, lenders, and admins unsticking a loan.
- **Not for**: Other members. They see the ending, never the note.

## Scope

**MVP**
- The four functions listed under [Functions](#functions).

**Out of scope**
- Listing a lost book again: already in [17].
- Repayment or replacement: people settle it themselves (D21).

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
| D16 | Extensions | Borrower asks, lender approves | See [decisions](/.claude/context/decisions.md) | User |
| D21 | Lost or damaged | Owner marks it with a note; settled privately | See [decisions](/.claude/context/decisions.md) | User |
| F2 | Detail | A lost book is removed from browsing and can be listed again. A damaged book stays listed | Filled in while writing the documents | Claude — straightforward |
| F3 | Detail | Notes about loss, damage or an admin's reason are visible only to the people involved and admins, although history itself is open (D23) | Filled in while writing the documents | Claude — straightforward |
| F4 | Detail | An admin can close a stuck loan, but must give a reason | Filled in while writing the documents | Claude — straightforward |
| F15 | Detail | An extension on an overdue book is counted from today | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **An admin's close is stored as `closed`, not `returned`.** The card needs its own stamp, and only a returned loan can be reviewed.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `report_loss` | [loans.md](/.claude/context/features/loans.md#functions) |
| `ask_extension` | [loans.md](/.claude/context/features/loans.md#functions) |
| `answer_extension` | [loans.md](/.claude/context/features/loans.md#functions) |
| `admin_close_loan` | [loans.md](/.claude/context/features/loans.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Putting a note on the loan itself | The whole club could read it. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_loan_endings.sql` | **new** | The functions |
| `supabase/tests/loan_endings.test.sql` | **new** | Paths and refusals |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: An admin's reason for closing a loan is stored with it. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC2: Approving an extension updates the due date and its reminders. ([loans](/.claude/context/features/loans.md))
- [ ] AC3: The borrower is notified and can see the note. ([loans](/.claude/context/features/loans.md))
- [ ] AC4: A lost book cannot be requested. ([loans](/.claude/context/features/loans.md))
- [ ] AC5: The history keeps the outcome. ([loans](/.claude/context/features/loans.md))
- [ ] AC6: A new date must be after both the current due date and today, and at most 14 days after the later of them.
- [ ] AC7: Asking for more time after saying it is returned is refused.
- [ ] AC8: Closing without a reason, or marking a loss without a note, is refused.
- [ ] AC9: A damaged book stays listed, and people who asked are told it is back.
- [ ] AC10: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC11: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC12: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code.

## Features Catalog

- **Extends**: [loans](/.claude/context/features/loans.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [31]*
