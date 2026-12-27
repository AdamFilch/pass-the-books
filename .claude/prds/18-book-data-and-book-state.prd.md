# [18]: Book data and book state

**Roadmap ticket:** [APP10](/.claude/context/roadmap.md#tickets)  
**Depends on:** [3] Supabase client, errors and dates, [5] Books and lending tables

Loads the club's books and members once, and works out from the loan records what is going on with each book for the person looking. The same answer feeds the shelf, the book page and the task cards, so they can never disagree.

Nothing new appears on screen. The ticket also measures whether loading 500 books at once is quick enough, because the whole design rests on it.

## Read first

| File | Read | For |
|---|---|---|
| [app.md](/.claude/context/app.md) | "Folders", "Book state", "Reads", "Data fetching", "Tests" | The shape of everything here |
| [browse.md](/.claude/context/features/browse.md) | Whole file | Shelves and search rules |
| [book.md](/.claude/design/specs/book.md) | "4. Screens" | The 13 states |
| [library.md](/.claude/design/specs/library.md) | "4. Screens" | Captions, letters and search |
| [explore.md](/.claude/design/specs/explore.md) | "4. Screens" | The seven tasks |
| [data-model.md](/.claude/context/data-model.md) | "Books", "Lending", "Availability" | The records read |

## Summary

Adds `useBooks` and `useMembers`, and three pure pieces of logic with tests: book state, shelves and search.

## Users

- **Primary**: The developer of every screen that shows a book.
- **Not for**: Members directly.

## Scope

**MVP**
- The two hooks, with everything embedded that `app.md` lists.
- `situation`, `pageFor`, `tasksFor` and `waitingFor`.
- Sorting by letter, places on the shelf, and search with typing mistakes.
- A measurement with the 500-book seed from [5], written into `scaling.md`.

**Out of scope**
- Any screen: [19], [21], [22] and [37].
- The history of one book: [21].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Blast Radius](#blast-radius)
4. [File Reference](#file-reference)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Required Changes](#required-changes)
7. [Features Catalog](#features-catalog)
8. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D13 | Other requests | Close at confirmed handover, with an alert offer | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D20 | Book on loan | Shows due date, with "Notify me when it is back" | See [decisions](/.claude/context/decisions.md) | User |
| A4 | Architecture | The app loads **all of the club's books** into memory. Search, shelves, filters and counts run on the phone | 100 to 500 rows is small, and "Shelf C, row 1, book 2" needs the whole order anyway | Claude — straightforward |
| A5 | Architecture | One pure TypeScript function works out a book's state, for the book page **and** the task cards | They read the same cached row through the same function, so they cannot disagree | Claude — straightforward |
| P1 | All 13 states and seven tasks are written now | Even those whose buttons come later | It is one function, and testing it whole is easier than growing it | Claude — straightforward |

## Overview

1. **"Today" is passed in.** The logic stays pure, and tests can choose the date.
2. **Rows carry ids, and names come from `useMembers`.** The book list stays small.

## Blast Radius

| Change | What breaks |
|---|---|
| Changing `situation` | The book page, the shelf captions and the task cards at once, which is the point. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/data/books.ts` | **new** | `useBooks` |
| `src/data/members.ts` | **new** | `useMembers` |
| `src/logic/book-state.ts` | **new** | State, page and tasks |
| `src/logic/shelves.ts` | **new** | Letters and places |
| `src/logic/search.ts` | **new** | Typing mistakes |
| `.claude/context/scaling.md` | exists | The measured numbers |

## Acceptance Criteria

- [ ] AC1: Status always matches the loan records. ([browse](/.claude/context/features/browse.md))
- [ ] AC2: A test covers each of the 13 states and seven task types, for the borrower, lender, another member and an admin.
- [ ] AC3: *The Hobbit* sorts under H, and *1984* under #.
- [ ] AC4: "lion kng" finds *The Lion King*, exact matches come first, and at most six results return.
- [ ] AC5: The place text and the scroll position come from the same result.
- [ ] AC6: Load time and size with 500 books are measured and written into `scaling.md`. If they pass a trigger there, stop and report before [19].
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Data**: Two hooks with keys that include the club id.
- **Logic**: Three pure files with Jest tests.

## Features Catalog

- **Extends**: [browse](/.claude/context/features/browse.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Loading 500 books with access rules is slow | Medium | High | Measure here. The fallback is one function that returns the list, which would be a new database ticket. |

---
*Status: READY — ticket [18]*
