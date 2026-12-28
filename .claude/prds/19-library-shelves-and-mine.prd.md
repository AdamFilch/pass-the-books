# [19]: Library shelves and Mine

**Roadmap ticket:** [APP11](/.claude/context/roadmap.md#tickets)  
**Depends on:** [8] Book and member components, [12] Routes, tab bar and status gate, [18] Book data and book state

Builds the Library tab: the club's books standing on wooden shelves, sorted by letter, with each caption saying who lends a book or when it is due back. At the top, a green band holds the member's own part: what they borrowed, then what they lend.

A letter index at the edge jumps to a shelf, so browsing 500 books still feels like walking along them.

## Read first

| File | Read | For |
|---|---|---|
| [library.md](/.claude/design/specs/library.md) | "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility" | Layout, captions and states |
| [browse.md](/.claude/context/features/browse.md) | Whole file | Sorting and row height |
| [app.md](/.claude/context/app.md) | "Book state", "Reads" | The source of each caption |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds Library and the Mine screen on the data of [18]. Search and filters follow in [22].

## Users

- **Primary**: A member at home choosing their next read.
- **Not for**: A member looking for one title. Search is [22].

## Scope

**MVP**
- The Mine band, the Community shelves and the letter index.
- The Mine screen with Borrowed and My books.
- Loading, empty and offline states.

**Out of scope**
- The plus button and Add a book: [20].
- Opening a book: [21], which connects the covers.
- Search and filters: [22].
- "Not on a shelf": [47].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Components](#components)
4. [Routes](#routes)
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
| D7 | Club books | Club owns, a member keeps and handles loans | See [decisions](/.claude/context/decisions.md) | User |
| D20 | Book on loan | Shows due date, with "Notify me when it is back" | See [decisions](/.claude/context/decisions.md) | User |
| F2 | Detail | A lost book is removed from browsing and can be listed again. A damaged book stays listed | Filled in while writing the documents | Claude — straightforward |
| A4 | Architecture | The app loads **all of the club's books** into memory. Search, shelves, filters and counts run on the phone | 100 to 500 rows is small, and "Shelf C, row 1, book 2" needs the whole order anyway | Claude — straightforward |

## Overview

1. **No list package is added.** Every row has the same height, so the built-in list can jump to a letter without measuring.

## Components

| New component | Described in |
|---|---|
| `AlphabetIndex` | [library.md](/.claude/design/specs/library.md) |

## Routes

New in this ticket: `mine`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Captions with a third line | The letter index jumps to the wrong place. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/library.tsx` | **new** | Band and shelves |
| `src/app/(app)/mine.tsx` | **new** | Two tabs |
| `src/components/alphabet-index.tsx` | **new** | The letters |

## Acceptance Criteria

- [ ] AC1: Community shows every listed book I do not lend, under the right letter, and no lost or removed books. ([library](/.claude/design/specs/library.md))
- [ ] AC2: My own lost book stays on my Mine shelf with a Lost pill, so I can list it again. ([library](/.claude/design/specs/library.md))
- [ ] AC3: Covers and captions match the loan records. ([library](/.claude/design/specs/library.md))
- [ ] AC4: Scrolling stays smooth with 500 books. ([library](/.claude/design/specs/library.md))
- [ ] AC5: Removed books do not appear. Packed books appear only to their owner. ([browse](/.claude/context/features/browse.md))
- [ ] AC6: Club books that a member keeps are labelled as club-owned. ([browse](/.claude/context/features/browse.md))
- [ ] AC7: Tapping or dragging the index jumps to the shelf. A letter without books goes to the nearest earlier shelf.
- [ ] AC8: The index works as one adjustable control for a screen reader.
- [ ] AC9: Three columns and two caption lines hold at 1.35 text size.
- [ ] AC10: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC11: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Two screens on the shared shelf components.
- **Tests**: Jest for the captions.

## Features Catalog

- **Extends**: [browse](/.claude/context/features/browse.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [19]*
