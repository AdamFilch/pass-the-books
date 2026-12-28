# [22]: Search and filters

**Roadmap ticket:** [APP12](/.claude/context/roadmap.md#tickets)  
**Depends on:** [19] Library shelves and Mine

Lets a member find one book among hundreds. Typing part of a title or author shows up to six results, even with a wrong letter or two. Picking one returns to the shelves, scrolls to the book and makes it glow, so the member also learns where it stands.

Filters narrow the shelves by availability, genre and language, and the button counts the result while choosing.

## Read first

| File | Read | For |
|---|---|---|
| [library.md](/.claude/design/specs/library.md) | "3. Flow", "4. Screens", "5. Components", "7. States", "8. Accessibility" | Search, glow and filters |
| [browse.md](/.claude/context/features/browse.md) | "Browse and search", "Library on the phone" | Rules |
| [design.md](/.claude/context/design.md) | "Navigation and motion", "Accessibility" | Pulse and reduced motion |

## Summary

Adds the search field, its results, the glow and the filter sheet to Library.

## Users

- **Primary**: A member at a meetup checking for one title.
- **Not for**: A member who is only browsing. The shelves stay as they were.

## Scope

**MVP**
- Search that stays at the top while scrolling.
- The glow, with the place in words.
- The filter sheet and its chips.

**Out of scope**
- Searching on the server: only above 2,000 books, see `scaling.md`.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Components](#components)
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
| A4 | Architecture | The app loads **all of the club's books** into memory. Search, shelves, filters and counts run on the phone | 100 to 500 rows is small, and "Shelf C, row 1, book 2" needs the whole order anyway | Claude — straightforward |

## Overview

1. **Search ignores filters.** Someone looking for a title should find it even when a filter would hide it.

## Components

| New component | Described in |
|---|---|
| `SearchField` | [library.md](/.claude/design/specs/library.md) |
| `FilterChip` | [library.md](/.claude/design/specs/library.md) |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing how shelves are built | The place in words and the scroll position. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/library.tsx` | from [19] | Search and filter states |
| `src/components/search-field.tsx` | **new** | The field |
| `src/components/filter-chip.tsx` | **new** | An active filter |
| `src/components/filter-sheet.tsx` | **new** | The choices |

## Acceptance Criteria

- [ ] AC1: Search finds a title or author with one or two wrong letters and shows at most six results. ([library](/.claude/design/specs/library.md))
- [ ] AC2: Picking a result scrolls to the book and makes it glow. My own book opens directly. ([library](/.claude/design/specs/library.md))
- [ ] AC3: Filters combine, show the live count and can be removed one at a time. ([library](/.claude/design/specs/library.md))
- [ ] AC4: No result and no match show their own text, the second with Clear filters.
- [ ] AC5: The number of results is read aloud when it changes.
- [ ] AC6: The glow does not pulse when Reduce Motion is on, and is also given in words.
- [ ] AC7: With filters on, the Mine band is hidden when nothing in it matches.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Extend Library.
- **Tests**: Jest for combined filters and their count.

## Features Catalog

- **Extends**: [browse](/.claude/context/features/browse.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [22]*
