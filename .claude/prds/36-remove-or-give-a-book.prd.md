# [36]: Remove or give a book

**Roadmap ticket:** [APP20](/.claude/context/roadmap.md#tickets)  
**Depends on:** [17] Book functions, [21] Book page and checkout card, [33] Keeper and offer functions

Lets a member take their book off the shelf, or give it to the club for good. Both are in the book's options, away from the everyday buttons, and both explain what will happen before asking for a yes.

Giving is an offer. The book stays theirs until an admin accepts it.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "4. Screens" | Options and both sheets |
| [README.md](/.claude/design/specs/README.md) | "Where the specs differ from the mockup" | Keepers may not remove |
| [books.md](/.claude/context/features/books.md) | "Edge cases", "Functions" | `remove_book` |
| [club-books.md](/.claude/context/features/club-books.md) | "Behaviour", "Functions" | `offer_book` |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds two actions and their sheets to Book options.

## Users

- **Primary**: Owners of a book, and admins for club books.
- **Not for**: Keepers. They can neither remove a club book nor offer it.

## Scope

**MVP**
- Remove from the shelf.
- Give it to the club.

**Out of scope**
- Accepting an offer: [46].
- Withdrawing an offer on screen: not designed. Leaving the club or removing the book withdraws it.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Blast Radius](#blast-radius)
4. [File Reference](#file-reference)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Required Changes](#required-changes)
7. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D25 | Donations | Member offers, admin accepts and picks a keeper | See [decisions](/.claude/context/decisions.md) | User |
| F9 | Detail | The keeper of a club book can change its cover and loan period only | Filled in while writing the documents | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `remove_book` | [books.md](/.claude/context/features/books.md#functions) | [17] |
| `offer_book` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |

## Blast Radius

| Change | What breaks |
|---|---|
| Showing Remove to a keeper | The database refuses, and the keeper sees an error. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/components/book-options-sheet.tsx` | from [21] | Two new options |
| `src/components/remove-sheet.tsx` | **new** | Remove it? |
| `src/components/offer-sheet.tsx` | **new** | Give it to the club? |
| `src/data/books.ts` | from [18] | The calls |

## Acceptance Criteria

- [ ] AC1: A keeper cannot remove a club book or offer it to the club. ([book](/.claude/design/specs/book.md))
- [ ] AC2: During a loan, Remove is replaced by "You can remove it once it is returned."
- [ ] AC3: After removing, the member returns to where they came from, and the book is on no shelf.
- [ ] AC4: After offering, the toast says "Offer sent to the club.", and a second offer is not possible while one is open.
- [ ] AC5: An admin can remove another member's book.
- [ ] AC6: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Sheets**: Extend Book options from [21].
- **Tests**: Jest for who sees which option.

## Features Catalog

- **Extends**: [books](/.claude/context/features/books.md), [club-books](/.claude/context/features/club-books.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [36]*
