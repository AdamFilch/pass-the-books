# [47]: Bring your books

**Roadmap ticket:** [APP30](/.claude/context/roadmap.md#tickets)  
**Depends on:** [14] Join a club, [15] Start a club, [19] Library shelves and Mine, [20] Add and edit a book, [41] Packed books functions

Completes the move to a new club. After the welcome, or after opening a new club, a person with books from an earlier one picks which to share here. Everything is chosen at first, so sharing all of them takes one tap.

The rest waits in Mine under "Not on a shelf", where only they can see it, and can be added any time.

## Read first

| File | Read | For |
|---|---|---|
| [joining.md](/.claude/design/specs/joining.md) | "3. Flow", "4. Screens", "5. Components" | The screen, and where it opens |
| [library.md](/.claude/design/specs/library.md) | "4. Screens" | Not on a shelf |
| [accounts.md](/.claude/context/features/accounts.md) | "Books that follow" | Rules |
| [app.md](/.claude/context/app.md) | "Routes", "Reads" | `usePackedBooks` |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds Bring your books and the "Not on a shelf" section, on the functions of [41], and connects both to the joining screens.

## Users

- **Primary**: Someone who left a club with books of their own.
- **Not for**: New people without packed books. They never see it.

## Scope

**MVP**
- The screen, opened from Welcome, Your club is open, and Mine.
- "Not on a shelf" in Mine.
- The note about packed books on Find your club.

**Out of scope**
- Deleting a packed book: not designed. It stays unseen by others.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Components](#components)
4. [Routes](#routes)
5. [End-to-End Flow](#end-to-end-flow)
6. [Blast Radius](#blast-radius)
7. [File Reference](#file-reference)
8. [Acceptance Criteria](#acceptance-criteria)
9. [Required Changes](#required-changes)
10. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D64 | Books that follow | A member's own books go with them. In the next club they pick which ones to share | See [decisions](/.claude/context/decisions.md) | User |
| F23 | Detail | A book gets a new card in a new club. If it returns to the same club without being shared elsewhere in between, its old card number and history come back | Filled in while writing the documents | Claude — straightforward |
| F24 | Detail | Books not picked wait in Mine under "Not on a shelf", and only their owner sees them | Filled in while writing the documents | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `my_packed_books` | [accounts.md](/.claude/context/features/accounts.md#functions) | [41] |
| `shelve_books` | [accounts.md](/.claude/context/features/accounts.md#functions) | [41] |

## Components

| New component | Described in |
|---|---|
| `CheckRow` | [design.md](/.claude/context/design.md) |

## Routes

New in this ticket: `bring-books`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
Welcome or Your club is open ─► packed books? ─► Bring your books ─┬─► Add 5 books ─► Explore
                                                                    └─► Not now ─────► Explore
Mine, Not on a shelf ─► Bring your books ─► Mine
```

## Blast Radius

| Change | What breaks |
|---|---|
| Forgetting to refresh after adding | The books stay under Not on a shelf. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/bring-books.tsx` | **new** | The choice |
| `src/components/check-row.tsx` | **new** | A book with a checkbox |
| `src/data/books.ts` | from [18] | `usePackedBooks`, `shelveBooks` |
| `src/app/(app)/mine.tsx` | from [19] | Not on a shelf |
| `src/app/welcome.tsx` | from [14] | The other button |
| `src/app/club-open.tsx` | from [15] | The other button |
| `src/app/club-code.tsx` | from [14] | The note |

## Acceptance Criteria

- [ ] AC1: Bring your books adds only the checked books. ([joining](/.claude/design/specs/joining.md))
- [ ] AC2: After leaving, only the owner sees their packed books. Those they pick appear in the next club, and the others do not. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC3: With nothing checked, the button reads "Pick a book" and is disabled.
- [ ] AC4: Without a WhatsApp number, the number sheet opens first and the choice is kept.
- [ ] AC5: When too many are chosen, the sheet says how many fit, and nothing is added.
- [ ] AC6: "Not on a shelf" is hidden when empty, and its rows do not open.
- [ ] AC7: "See all" on the Mine band also shows when these are the only books.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: The new screen, and changes to four others.
- **Tests**: Jest for the count on the button.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md), [books](/.claude/context/features/books.md), [browse](/.claude/context/features/browse.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [47]*
