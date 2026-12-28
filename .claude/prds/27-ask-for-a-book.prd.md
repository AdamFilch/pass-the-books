# [27]: Ask for a book

**Roadmap ticket:** [APP16](/.claude/context/roadmap.md#tickets)  
**Depends on:** [20] Add and edit a book, [21] Book page and checkout card, [24] Request functions

Connects a borrower and a lender. A member taps "I'm interested" and reads what will be shared before sending. The lender sees who is interested, oldest first, and accepts or declines. Once accepted, both get a button that opens WhatsApp with a message about the book already written.

On a book that is out, a member can ask to be told when it is back.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "3. Flow", "4. Screens", "5. Components", "7. States" | States, sheets and copy |
| [requests.md](/.claude/context/features/requests.md) | Whole file | Rules and refusals |
| [backend.md](/.claude/context/backend.md) | "Who can see a WhatsApp number" | When a number may be read |
| [app.md](/.claude/context/app.md) | "Reads", "Refused actions" | `getNumber` |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds the request steps to the book page, with the Ask to borrow and Message sheets.

## Users

- **Primary**: Borrowers and lenders arranging an exchange.
- **Not for**: The lender's own books. Nobody can ask for their own.

## Scope

**MVP**
- I'm interested, Cancel request, Accept, Decline and Open WhatsApp.
- The history notice before a member's first request.
- The number sheet from [20], then carrying on.
- "Tell me when it is back".

**Out of scope**
- Hand over: [28].
- A WhatsApp button during a loan: not drawn, see the open questions.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Components](#components)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)
9. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D10 | Requests | WhatsApp connection request; several can be accepted; both numbers shared on acceptance | See [decisions](/.claude/context/decisions.md) | User |
| D13 | Other requests | Close at confirmed handover, with an alert offer | See [decisions](/.claude/context/decisions.md) | User, interpreted and confirmed |
| D20 | Book on loan | Shows due date, with "Notify me when it is back" | See [decisions](/.claude/context/decisions.md) | User |
| D23 | History | All approved members see current and past borrowers | See [decisions](/.claude/context/decisions.md) | User |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| P1 | The number is fetched when the sheet opens | It is never cached or stored on the phone | It disappears from the app when the request closes | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `request_book` | [requests.md](/.claude/context/features/requests.md#functions) | [24] |
| `answer_request` | [requests.md](/.claude/context/features/requests.md#functions) | [24] |
| `cancel_request` | [requests.md](/.claude/context/features/requests.md#functions) | [24] |
| `set_book_alert` | [requests.md](/.claude/context/features/requests.md#functions) | [17] |
| `save_profile` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |

## Components

| New component | Described in |
|---|---|
| `RequestRow` | [book.md](/.claude/design/specs/book.md) |

## Blast Radius

| Change | What breaks |
|---|---|
| Caching a number | It would stay on the phone after the right to see it ended. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/book/[id].tsx` | from [21] | Requests and dock |
| `src/components/request-row.tsx` | **new** | One interested person |
| `src/components/ask-sheet.tsx` | **new** | Before sending |
| `src/components/message-sheet.tsx` | **new** | Preview, number and WhatsApp |
| `src/lib/whatsapp.ts` | **new** | The link and message |
| `src/data/books.ts` | from [18] | The calls and `getNumber` |

## Acceptance Criteria

- [ ] AC1: No number is visible before acceptance, or after a request expires or closes, unless the two people have an open loan. ([book](/.claude/design/specs/book.md))
- [ ] AC2: The first request shows the history notice once per member. ([book](/.claude/design/specs/book.md))
- [ ] AC3: The interest button is not shown for a book on loan, or to the person who lends it. ([browse](/.claude/context/features/browse.md))
- [ ] AC4: An approved member without a WhatsApp number is asked for one before their first request or listing. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC5: After Accept, the message sheet opens at once for the lender.
- [ ] AC6: Several people can be accepted while the book stays available.
- [ ] AC7: Without WhatsApp, the link opens in the browser and Copy works.
- [ ] AC8: A request to a paused lender is refused with "Mira cannot do this right now."
- [ ] AC9: The heading counts correctly: one person, 2 people.
- [ ] AC10: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC11: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Add the request states to the book page.
- **Packages**: Add `expo-clipboard`.
- **Tests**: Jest for the message text and link.

## Features Catalog

- **Extends**: [requests](/.claude/context/features/requests.md), [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Should the two people get a WhatsApp button during a loan? Built as: no, although the access rules allow it.

---
*Status: READY — ticket [27]*
