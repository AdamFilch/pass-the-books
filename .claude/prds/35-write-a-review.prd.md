# [35]: Write a review

**Roadmap ticket:** [APP19](/.claude/context/roadmap.md#tickets)  
**Depends on:** [21] Book page and checkout card, [28] Handover, return and stamps, [32] Review functions

Lets a reader say what they thought of a book they returned. The app offers it at the right moment, on the stamp that confirms the return, and on the book page until they have written one.

It takes one tap for the stars. The comment is optional.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "4. Screens", "8. Accessibility" | The sheet, the list and the stamp |
| [reviews.md](/.claude/context/features/reviews.md) | Whole file | Rules |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds the review sheet, and Edit, Delete and Remove on the list from [21].

## Users

- **Primary**: Someone who just gave a book back.
- **Not for**: Members who have not borrowed it.

## Scope

**MVP**
- "Write one" on the book page, and "Write a review" on the stamp.
- Editing and deleting my own review.
- Remove review, for admins.

**Out of scope**
- Ratings of people: not in version 1.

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

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D22 | Reviews | Stars and comment on the book after return | See [decisions](/.claude/context/decisions.md) | User |
| P1 | Deleting asks once | A small sheet, like Remove it? | The text cannot be brought back | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `save_review` | [reviews.md](/.claude/context/features/reviews.md#functions) | [32] |
| `delete_review` | [reviews.md](/.claude/context/features/reviews.md#functions) | [32] |

## Blast Radius

| Change | What breaks |
|---|---|
| Offering it after a lost loan | The database refuses the review. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book/[id].tsx` | from [21] | The buttons |
| `src/components/review-sheet.tsx` | **new** | Stars and comment |
| `src/components/stamp-sheet.tsx` | from [28] | "Write a review" |
| `src/data/books.ts` | from [18] | The calls |

## Acceptance Criteria

- [ ] AC1: Only someone who returned the book can review it, once per loan. ([book](/.claude/design/specs/book.md))
- [ ] AC2: Post review is disabled until a star is chosen.
- [ ] AC3: My review shows Edit and Delete. An admin sees Remove review on others.
- [ ] AC4: The average and count change at once after posting.
- [ ] AC5: Typed text survives a failed save.
- [ ] AC6: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Extend the reviews section.
- **Sheet**: One sheet for writing and editing.

## Features Catalog

- **Extends**: [reviews](/.claude/context/features/reviews.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [35]*
