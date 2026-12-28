# [21]: Book page and checkout card

**Roadmap ticket:** [APP14](/.claude/context/roadmap.md#tickets)  
**Depends on:** [8] Book and member components, [9] Checkout card, stamp and stars, [12] Routes, tab bar and status gate, [18] Book data and book state

Builds the page of a single book. Its cover stands on a shelf with the checkout card peeking out behind it. Below are its status, who lends it, a few facts, and what other readers thought.

Tapping the card opens it in full: everyone who had the book, with their stamps. The page explains the state of the book in words, and later tickets add the buttons that change it.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility" | Layout, states and card rows |
| [reviews.md](/.claude/context/features/reviews.md) | "Behaviour" | History and notes |
| [requests.md](/.claude/context/features/requests.md) | "The waiting list count" | The number without names |
| [app.md](/.claude/context/app.md) | "Book state", "Reads" | `pageFor` and `useBookCard` |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds the book page, the full card and the list of reviews, all read-only, and connects every cover in the app to it.

## Users

- **Primary**: A member deciding whether to borrow a book.
- **Not for**: People outside the club, who cannot read any of it.

## Scope

**MVP**
- The page with pill and note for each state, without dock buttons.
- The checkout card as a sheet, with real loans.
- Reviews with the average and count.
- Book options with Edit book.
- Opening a book from Library and Mine.

**Out of scope**
- Requests, handover and return: [27] and [28].
- Extension, lost and relisting: [34].
- Writing a review: [35].
- Remove, and give to the club: [36].
- Opening the lender's page: [42], which connects the owner row.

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
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D20 | Book on loan | Shows due date, with "Notify me when it is back" | See [decisions](/.claude/context/decisions.md) | User |
| D23 | History | All approved members see current and past borrowers | See [decisions](/.claude/context/decisions.md) | User |
| F3 | Detail | Notes about loss, damage or an admin's reason are visible only to the people involved and admins, although history itself is open (D23) | Filled in while writing the documents | Claude — straightforward |
| F10 | Detail | The borrower who had a lost book can still open its page and read the note | Filled in while writing the documents | Claude — straightforward |
| A5 | Architecture | One pure TypeScript function works out a book's state, for the book page **and** the task cards | They read the same cached row through the same function, so they cannot disagree | Claude — straightforward |
| P1 | Notes come from `pageFor`, not from the screen | The page only draws what the logic returns | [37] shows the same text on the cards | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `open_request_count` | [requests.md](/.claude/context/features/requests.md#functions) | [5] |

## Components

| New component | Described in |
|---|---|
| `BookStage` | [book.md](/.claude/design/specs/book.md) |
| `FactRow` | [book.md](/.claude/design/specs/book.md) |

## Routes

New in this ticket: `book/[id]`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Reading `loan_notes` into the card | Private notes would appear on a card the whole club can open. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book/[id].tsx` | **new** | The page |
| `src/components/book-stage.tsx` | **new** | Cover, card and reader count |
| `src/components/book-options-sheet.tsx` | **new** | Grows in [36] |
| `src/data/books.ts` | from [18] | `useBookCard` |

## Acceptance Criteria

- [ ] AC1: The card lists every loan in order with the right ending, and never shows loss notes. ([book](/.claude/design/specs/book.md))
- [ ] AC2: The waiting list shows a number and never names. ([book](/.claude/design/specs/book.md))
- [ ] AC3: Former members appear as "Former member" in history and reviews. ([reviews](/.claude/context/features/reviews.md))
- [ ] AC4: Each of the 13 states shows its pill and note, for the borrower, lender, another member and an admin.
- [ ] AC5: A lost book shows its note only to the lender, the borrower who had it and admins.
- [ ] AC6: A book removed while its page is open shows "This book left the shelf." and Back.
- [ ] AC7: The known cover and title appear at once while the rest loads.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: The page and the card sheet.
- **Links**: Covers in Library and Mine open the page.

## Features Catalog

- **Extends**: [reviews](/.claude/context/features/reviews.md), [browse](/.claude/context/features/browse.md), [loans](/.claude/context/features/loans.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [21]*
