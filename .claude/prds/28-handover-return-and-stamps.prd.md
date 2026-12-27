# [28]: Handover, return and stamps

**Roadmap ticket:** [APP17](/.claude/context/roadmap.md#tickets)  
**Depends on:** [25] Handover and return functions, [26] Notification list and permission, [27] Ask for a book

Builds the moment the app exists for. Two people meet, the lender taps "Hand over", and the borrower taps "Yes, I have it". Both phones show the checkout card as a new stamp lands on it. The way back works the same: the borrower says they returned it, the lender confirms, and the BACK stamp lands.

It must work with one hand, in a noisy cafe, on two phones that agree with each other.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "2. User and situation", "3. Flow", "4. Screens", "7. States", "8. Accessibility" | Steps, sheets and stamp moments |
| [loans.md](/.claude/context/features/loans.md) | "Behaviour", "Functions", "The stamp moment" | Rules, and showing it once |
| [app.md](/.claude/context/app.md) | "Book state", "What updates an open screen", "Refused actions" | Polling and codes |
| [design.md](/.claude/context/design.md) | "Navigation and motion", "Accessibility" | Timing and reduced motion |

## Summary

Adds handover and return to the book page, with their sheets and the four stamp moments.

## Users

- **Primary**: Two members meeting in person.
- **Not for**: Admins. They see the member's view.

## Scope

**MVP**
- Hand over, Cancel handover, Yes, I have it, and Not yet.
- I returned it, and Confirm it is back.
- The four stamp moments with a light vibration.
- Asking for the books every 10 seconds while a two-person step is open.

**Out of scope**
- "Not yet" on a return: it exists only on the task card in [37].
- "Write a review" on the last stamp: [35].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions used](#functions-used)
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
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D12 | Handover | Lender starts, borrower confirms, loan period starts then | See [decisions](/.claude/context/decisions.md) | User |
| D14 | Borrow limit | 3, counting active loans and pending handovers; admins can change it | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D17 | Return | Owner's or keeper's confirmation closes the loan | See [decisions](/.claude/context/decisions.md) | User |
| F11 | Detail | "Not yet" on a return clears the borrower's "I returned it". The borrower is not notified | Filled in while writing the documents | Claude — straightforward |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |

## Overview

1. **The other person's stamp comes from an unread notification.** The sheet shows it and marks it read, so it works from a push, from the list, and with both pages open.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `start_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `confirm_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `stop_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `say_returned` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `confirm_return` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `read_notification` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |

## End-to-End Flow

```
Lender: Hand over ─► pick the person ─► waiting
Borrower: Yes, I have it ─► stamp OUT ─► lender sees stamp OUT
Borrower: I returned it ─► waiting
Lender: Confirm it is back ─► stamp BACK ─► borrower sees stamp BACK
```

## Blast Radius

| Change | What breaks |
|---|---|
| Marking the two confirmation types read elsewhere | The second person never sees their stamp. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book/[id].tsx` | from [21] | The dock and polling |
| `src/components/handover-sheet.tsx` | **new** | Who is getting it? |
| `src/components/return-sheet.tsx` | **new** | Did you give it back? |
| `src/components/stamp-sheet.tsx` | **new** | The four moments |
| `src/data/books.ts` | from [18] | The calls |

## Acceptance Criteria

- [ ] AC1: A loan starts only after both confirmations, and its due date is that day plus the loan period in the club's time zone. ([book](/.claude/design/specs/book.md))
- [ ] AC2: A handover to someone at the limit is blocked on screen and on the server. ([book](/.claude/design/specs/book.md))
- [ ] AC3: Both people see the stamp moment once. ([book](/.claude/design/specs/book.md))
- [ ] AC4: With two phones on the same book, a confirmation on one appears on the other within about 10 seconds.
- [ ] AC5: Cancel handover and Not yet both return the book to its earlier state.
- [ ] AC6: A borrower at the limit sees "You already hold 3 books.", and the handover stays open.
- [ ] AC7: The stamp lands once, without movement when Reduce Motion is on, and the sheet's title is read aloud.
- [ ] AC8: After finishing a step from a notification, Back goes to Library.
- [ ] AC9: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC10: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Add the loan states to the book page.
- **Packages**: Add `expo-haptics`.
- **Tests**: Jest for which stamp shows to whom.

## Features Catalog

- **Extends**: [loans](/.claude/context/features/loans.md), [notifications](/.claude/context/features/notifications.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [28]*
