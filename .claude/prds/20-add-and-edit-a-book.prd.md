# [20]: Add and edit a book

**Roadmap ticket:** [APP13](/.claude/context/roadmap.md#tickets)  
**Depends on:** [8] Book and member components, [9] Checkout card, stamp and stars, [11] Joining and profile functions, [12] Routes, tab bar and status gate, [17] Book functions, [18] Book data and book state

Lets a member put a book on the shelf in three short steps: say which book it is, pick its cover, and check its card. The app looks for covers online while they type nothing more. If it finds none, or the service is down, the book gets a cloth binding and can still be saved.

A member without a WhatsApp number is asked for one first, because borrowers will need to reach them.

## Read first

| File | Read | For |
|---|---|---|
| [library.md](/.claude/design/specs/library.md) | "3. Flow", "4. Screens", "5. Components", "7. States" | Steps, fields and errors |
| [book.md](/.claude/design/specs/book.md) | "4. Screens" | The number sheet |
| [books.md](/.claude/context/features/books.md) | Whole file | Rules and cover lookup |
| [app.md](/.claude/context/app.md) | "Routes", "Refused actions" | One route, and the codes |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds the three-step form for adding and editing, the cover lookup, and two sheets that later tickets reuse: Add your WhatsApp number, and The library is full.

## Users

- **Primary**: A member with a book they are happy to lend.
- **Not for**: Admins adding a club book. [46] adds the keeper field.

## Scope

**MVP**
- The plus button in Library and Mine.
- Adding and editing, where Back keeps what was typed.
- Cover lookup in Open Library, then Google Books, within 5 seconds.
- The two sheets.

**Out of scope**
- The Keeper field and `?club=1`: [46].
- Removing a book: [36].
- Scanning a barcode: not in version 1.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions used](#functions-used)
4. [Components](#components)
5. [Routes](#routes)
6. [End-to-End Flow](#end-to-end-flow)
7. [Blast Radius](#blast-radius)
8. [File Reference](#file-reference)
9. [Acceptance Criteria](#acceptance-criteria)
10. [Required Changes](#required-changes)
11. [Features Catalog](#features-catalog)
12. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D8 | Book entry | Manual, with author, genre, condition, language | See [decisions](/.claude/context/decisions.md) | User |
| D15 | Loan period | Set per book by the lender, default 14 days | See [decisions](/.claude/context/decisions.md) | User |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| D42 | Genres | Fixed list: Fiction, Fantasy and Sci-Fi, Mystery and Thriller, Romance, Biography, History, Self-Help, Business, Children and Young Adult, Comics, Religion, Other | See [decisions](/.claude/context/decisions.md) | User |
| D59 | Covers | Looked up, or a plain binding. No book photo and no condition field. Replaces D9 and changes D8 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| F9 | Detail | The keeper of a club book can change its cover and loan period only | Filled in while writing the documents | Claude — straightforward |
| A8 | Architecture | Cover images are stored as a **link** in one column | A saved copy later only changes what the link points to | Claude — straightforward |
| P1 | Languages already in use are offered first | The field stays free text | Fewer spellings of the same language in the filter | Claude — straightforward |

## Overview

1. **The phone asks the cover services directly.** Their limits count requests for each address, so use is spread over members.
2. **Only the picture's address is saved.** This is allowed whatever the services' terms say about copies.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `add_book` | [books.md](/.claude/context/features/books.md#functions) | [17] |
| `edit_book` | [books.md](/.claude/context/features/books.md#functions) | [17] |
| `save_profile` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |

## Components

| New component | Described in |
|---|---|
| `CoverPicker` | [library.md](/.claude/design/specs/library.md) |
| `StepHeader` | [library.md](/.claude/design/specs/library.md) |

## Routes

New in this ticket: `book-form`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
+ ─► number missing? ─► number sheet
  └─► library full? ──► The library is full
  └─► 1 title, author ─► Open Library ─► Google Books ─► none in 5 s
                         └────────── covers ─────────┘        │
      2 pick a cover ◄──────────────────────────────────── cloths
      3 genre, language, loan period ─► add_book ─► "Checkout card No. 57"
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the image hosts | The check in the database refuses the address. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book-form.tsx` | **new** | One form, three steps |
| `src/lib/covers.ts` | **new** | The lookup |
| `src/components/cover-picker.tsx` | **new** | Covers and cloths |
| `src/components/step-header.tsx` | **new** | Progress |
| `src/components/number-sheet.tsx` | **new** | Reused by [27] and [47] |
| `src/components/library-full-sheet.tsx` | **new** | Reused by [34] and [47] |
| `src/data/books.ts` | from [18] | `addBook`, `editBook` |

## Acceptance Criteria

- [ ] AC1: A book can be saved when the cover service is unavailable. ([books](/.claude/context/features/books.md))
- [ ] AC2: An approved member without a WhatsApp number is asked for one before their first request or listing. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC3: A member without a WhatsApp number is asked for one before Step 1, then continues. ([library](/.claude/design/specs/library.md))
- [ ] AC4: A book can be added when no cover is found or the cover service is down. ([library](/.claude/design/specs/library.md))
- [ ] AC5: Each required field shows its message, and typed text survives Back and a failed save.
- [ ] AC6: Changing the title looks up covers again and keeps the current one selected.
- [ ] AC7: A keeper who is not an admin starts at step 2 and can change only the cover and loan period.
- [ ] AC8: After saving, the toast gives the card number.
- [ ] AC9: A refused save because of the limit opens The library is full.
- [ ] AC10: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC11: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: The form and both sheets.
- **Tests**: Jest for the lookup order and the 5-second limit.

## Features Catalog

- **Extends**: [books](/.claude/context/features/books.md), [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Google Books' daily quota without a key. TBD — needs validation via its documentation.
- [ ] Whether either service requires visible credit. TBD — needs validation via their terms.

---
*Status: READY — ticket [20]*
