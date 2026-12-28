# [46]: Manage loans and club books

**Roadmap ticket:** [APP26](/.claude/context/roadmap.md#tickets)  
**Depends on:** [20] Add and edit a book, [31] Extension, loss and admin close functions, [33] Keeper and offer functions, [38] Admin and owner functions, [42] Profile and members, [45] Members, admins and club code

Adds the second half of the club desk: the books. Admins see every open loan, most overdue first, and can close one that is stuck. They see each club book and who keeps it, add new ones, move a book to another keeper, and answer offers from members.

Anything that overrides another person asks for a reason, which both people can see was given by an admin.

## Read first

| File | Read | For |
|---|---|---|
| [club-desk.md](/.claude/design/specs/club-desk.md) | "4. Screens", "5. Components", "7. States", "8. Accessibility" | Tabs, sheets and copy |
| [library.md](/.claude/design/specs/library.md) | "4. Screens" | The Keeper field |
| [club-books.md](/.claude/context/features/club-books.md) | Whole file | Keepers and offers |
| [loans.md](/.claude/context/features/loans.md) | "Functions" | `admin_close_loan` |
| [books.md](/.claude/context/features/books.md) | "Functions" | Club books in `add_book` |
| [app.md](/.claude/context/app.md) | "Routes", "Refused actions" | `?club=1` and codes |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds Manage books with its three tabs, the club version of the book form, and Borrow limit.

## Users

- **Primary**: Admins acting on a message from a member.
- **Not for**: Lenders. They close their own loans on the book page.

## Scope

**MVP**
- Loans, club books and Offers.
- Adding a club book with its keeper.
- Changing, completing and cancelling a keeper change.
- Borrow limit, saved after each tap.

**Out of scope**
- The subscription: D55.
- Confirming a keeper change as a keeper: already in [37].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Components](#components)
4. [Routes](#routes)
5. [Blast Radius](#blast-radius)
6. [File Reference](#file-reference)
7. [Acceptance Criteria](#acceptance-criteria)
8. [Required Changes](#required-changes)
9. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D7 | Club books | Club owns, a member keeps and handles loans | See [decisions](/.claude/context/decisions.md) | User |
| D14 | Borrow limit | 3, counting active loans and pending handovers; admins can change it | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D24 | Changing keeper | Admin assigns, both keepers confirm | See [decisions](/.claude/context/decisions.md) | User |
| D25 | Donations | Member offers, admin accepts and picks a keeper | See [decisions](/.claude/context/decisions.md) | User |
| D55 | Subscription | Built in a later phase. Version 1 has the Owner role and the limits, enforced on the server | See [decisions](/.claude/context/decisions.md) | User |
| F4 | Detail | An admin can close a stuck loan, but must give a reason | Filled in while writing the documents | Claude — straightforward |
| F12 | Detail | A keeper needs a WhatsApp number | Filled in while writing the documents | Claude — straightforward |
| P1 | The donor is in the keeper list | Chosen at first | The spec asks for it, although the mockup's sample list leaves them out | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `admin_close_loan` | [loans.md](/.claude/context/features/loans.md#functions) | [31] |
| `add_book` | [books.md](/.claude/context/features/books.md#functions) | [17] |
| `answer_offer` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |
| `start_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |
| `cancel_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |
| `complete_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |
| `set_borrow_limit` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |

## Components

| New component | Described in |
|---|---|
| `Stepper` | [club-desk.md](/.claude/design/specs/club-desk.md) |

## Routes

New in this ticket: `club/books`, `club/borrow-limit`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Hiding a keeper without a number instead of disabling them | An admin does not learn why the person cannot be picked. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/club/books.tsx` | **new** | Three tabs |
| `src/app/(app)/club/borrow-limit.tsx` | **new** | The stepper |
| `src/components/stepper.tsx` | **new** | Minus, number and plus |
| `src/components/close-loan-sheet.tsx` | **new** | With a reason |
| `src/components/keeper-sheet.tsx` | **new** | Free, on loan or moving |
| `src/app/(app)/book-form.tsx` | from [20] | Keeper field with `?club=1` |
| `src/data/club.ts` | from [23] | The calls |
| `src/app/(app)/(tabs)/profile.tsx` | from [42] | Two more rows |

## Acceptance Criteria

- [ ] AC1: Closing a loan or completing a keeper change needs a reason, which is stored. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC2: The borrow limit stays between 1 and 10 and applies to the next handover. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC3: No subscription button is visible in version 1. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC4: The second tab is named after the club's short name.
- [ ] AC5: Loans are sorted most overdue first, and a closed one shows CLOSED on its card.
- [ ] AC6: A club book on loan or moving opens its own sheet, not the keeper list.
- [ ] AC7: People without a number are disabled, with the reason.
- [ ] AC8: A tap on an offer another admin answered says what happened.
- [ ] AC9: The stepper reads the new number aloud.
- [ ] AC10: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC11: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Two screens and their sheets.
- **Form**: Add the club version to [20].

## Features Catalog

- **Extends**: [club-books](/.claude/context/features/club-books.md), [club-desk](/.claude/context/features/club-desk.md), [loans](/.claude/context/features/loans.md), [books](/.claude/context/features/books.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [46]*
