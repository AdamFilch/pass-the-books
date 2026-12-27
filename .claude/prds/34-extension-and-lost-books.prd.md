# [34]: Extension and lost books

**Roadmap ticket:** [APP18](/.claude/context/roadmap.md#tickets)  
**Depends on:** [17] Book functions, [28] Handover, return and stamps, [31] Extension, loss and admin close functions

Adds the less happy steps to the book page. A borrower who needs longer picks a new date and asks. A lender whose book went missing or came back damaged records it with a short note. If a lost book turns up, one tap puts it back on the shelf.

With this ticket the book page covers every state of a loan.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "4. Screens", "7. States" | States and sheets |
| [loans.md](/.claude/context/features/loans.md) | "Behaviour", "Lost or damaged books", "Functions", "Known gaps" | Rules and codes |
| [app.md](/.claude/context/app.md) | "Book state", "Refused actions" | Buttons and codes |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds Ask for longer, Lost or damaged, and It turned up, with their sheets.

## Users

- **Primary**: Borrowers who are not finished, and lenders with a problem.
- **Not for**: Admins closing someone else's loan. That is [46].

## Scope

**MVP**
- The three actions and two sheets.
- The note on a lost book's page, for those who may read it.

**Out of scope**
- Approving or declining more time: the design has it only on the task card in [37].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Blast Radius](#blast-radius)
4. [File Reference](#file-reference)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Required Changes](#required-changes)
7. [Features Catalog](#features-catalog)
8. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D16 | Extensions | Borrower asks, lender approves | See [decisions](/.claude/context/decisions.md) | User |
| D21 | Lost or damaged | Owner marks it with a note; settled privately | See [decisions](/.claude/context/decisions.md) | User |
| F2 | Detail | A lost book is removed from browsing and can be listed again. A damaged book stays listed | Filled in while writing the documents | Claude — straightforward |
| F3 | Detail | Notes about loss, damage or an admin's reason are visible only to the people involved and admins, although history itself is open (D23) | Filled in while writing the documents | Claude — straightforward |
| F10 | Detail | The borrower who had a lost book can still open its page and read the note | Filled in while writing the documents | Claude — straightforward |
| F15 | Detail | An extension on an overdue book is counted from today | Filled in while writing the documents | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `ask_extension` | [loans.md](/.claude/context/features/loans.md#functions) | [31] |
| `report_loss` | [loans.md](/.claude/context/features/loans.md#functions) | [31] |
| `relist_book` | [loans.md](/.claude/context/features/loans.md#functions) | [17] |

## Blast Radius

| Change | What breaks |
|---|---|
| Counting an overdue extension from the due date | The new date could already have passed. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book/[id].tsx` | from [21] | The last states |
| `src/components/extend-sheet.tsx` | **new** | 3, 7 or 14 days |
| `src/components/loss-sheet.tsx` | **new** | Lost or damaged, with a note |
| `src/data/books.ts` | from [18] | The calls |

## Acceptance Criteria

- [ ] AC1: Each of the 13 states shows its pill, note and dock, for the borrower, lender, other member and admin. ([book](/.claude/design/specs/book.md))
- [ ] AC2: Lost and Damaged need a note, which only the lender, borrower and admins can read. ([book](/.claude/design/specs/book.md))
- [ ] AC3: Three dates are offered, with 7 days chosen. For an overdue book they count from today.
- [ ] AC4: While a request for more time is open, the page says so and hides the button.
- [ ] AC5: It turned up puts the book back on the shelf, or opens The library is full.
- [ ] AC6: The damaged book stays on the shelf, and its card shows DAMAGED.
- [ ] AC7: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC8: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Add the last states to the book page.
- **Tests**: Jest for the offered dates.

## Features Catalog

- **Extends**: [loans](/.claude/context/features/loans.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] The `extension_asked` notification opens the book page, which has no Approve or Decline in the design. Built as: the lender answers in Needs you. Should the book page also offer it?

---
*Status: READY — ticket [34]*
