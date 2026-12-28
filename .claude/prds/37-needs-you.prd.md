# [37]: Needs you

**Roadmap ticket:** [APP21](/.claude/context/roadmap.md#tickets)  
**Depends on:** [23] At the door, [28] Handover, return and stamps, [33] Keeper and offer functions, [34] Extension and lost books

Puts everything waiting for the member at the top of Explore, as cards with the answer right on them: confirm a book, answer a request, approve more time. Overdue books come first. A second list shows what the member is waiting for from others.

This is what keeps the records true. People answer when the question is the first thing they see.

## Read first

| File | Read | For |
|---|---|---|
| [explore.md](/.claude/design/specs/explore.md) | "1. Problem and goal", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility" | Cards, order and lists |
| [browse.md](/.claude/context/features/browse.md) | "Mine and Needs you" | What belongs here |
| [club-books.md](/.claude/context/features/club-books.md) | "Behaviour", "Functions" | `confirm_transfer` |
| [app.md](/.claude/context/app.md) | "Book state" | Shared actions |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds the Needs you section and its full list, using the tasks from [18] and the actions of [27], [28] and [34].

## Users

- **Primary**: A member opening the app for under a minute, with one hand.
- **Not for**: Admins' work, which is At the door in [23].

## Scope

**MVP**
- Two cards at most on Explore, and the full list.
- Waiting on others.
- "Not yet" on a return, answering an extension, and confirming a keeper change.

**Out of scope**
- Starting or cancelling a keeper change: [46].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions used](#functions-used)
4. [Components](#components)
5. [Routes](#routes)
6. [Blast Radius](#blast-radius)
7. [File Reference](#file-reference)
8. [Acceptance Criteria](#acceptance-criteria)
9. [Required Changes](#required-changes)
10. [Features Catalog](#features-catalog)
11. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D16 | Extensions | Borrower asks, lender approves | See [decisions](/.claude/context/decisions.md) | User |
| D24 | Changing keeper | Admin assigns, both keepers confirm | See [decisions](/.claude/context/decisions.md) | User |
| F11 | Detail | "Not yet" on a return clears the borrower's "I returned it". The borrower is not notified | Filled in while writing the documents | Claude — straightforward |
| A5 | Architecture | One pure TypeScript function works out a book's state, for the book page **and** the task cards | They read the same cached row through the same function, so they cannot disagree | Claude — straightforward |

## Overview

1. **Cards send the same actions as the book page.** A card and its page cannot give different results (A5).

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `deny_return` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `answer_extension` | [loans.md](/.claude/context/features/loans.md#functions) | [31] |
| `confirm_transfer` | [club-books.md](/.claude/context/features/club-books.md#functions) | [33] |
| `answer_request` | [requests.md](/.claude/context/features/requests.md#functions) | [24] |
| `start_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `confirm_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `stop_handover` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `say_returned` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `confirm_return` | [loans.md](/.claude/context/features/loans.md#functions) | [25] |
| `ask_extension` | [loans.md](/.claude/context/features/loans.md#functions) | [31] |

## Components

| New component | Described in |
|---|---|
| `TaskCard` | [design.md](/.claude/context/design.md) |

## Routes

New in this ticket: `needs-you`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Changing a task's order number | Overdue books may no longer come first. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/index.tsx` | from [23] | The section |
| `src/app/(app)/needs-you.tsx` | **new** | Both lists |
| `src/components/task-card.tsx` | **new** | One task |
| `src/data/books.ts` | from [18] | The three new calls |

## Acceptance Criteria

- [ ] AC1: Each of the seven task types appears under its condition, in the stated order, and leaves once answered. ([explore](/.claude/design/specs/explore.md))
- [ ] AC2: Every button on a card has the same result as the same button on the book page. ([explore](/.claude/design/specs/explore.md))
- [ ] AC3: Anything waiting for the member's action appears in Needs you, overdue books first. ([browse](/.claude/context/features/browse.md))
- [ ] AC4: "See all" shows the count, no count, or nothing, as the spec says.
- [ ] AC5: Not yet on a return says "The loan stays open for now.", and the borrower can say it again.
- [ ] AC6: Each "Waiting on others" line appears under its condition.
- [ ] AC7: The two buttons stack at large text.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: The section and the full list.
- **Tests**: The seven tasks are tested in [18]. Test the buttons here.

## Features Catalog

- **Extends**: [browse](/.claude/context/features/browse.md), [loans](/.claude/context/features/loans.md), [club-books](/.claude/context/features/club-books.md), [requests](/.claude/context/features/requests.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] The `extension_asked` notification opens the book page, where the lender cannot answer. See [34].

---
*Status: READY — ticket [37]*
