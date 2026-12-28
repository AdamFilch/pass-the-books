# [14]: Join a club

**Roadmap ticket:** [APP8](/.claude/context/roadmap.md#tickets)  
**Depends on:** [8] Book and member components, [12] Routes, tab bar and status gate

Takes a signed-in person into a club. They type the code someone gave them, fill in their library card and ask to join. A waiting screen explains that an admin has to approve them, and changes by itself once that happens. Then a welcome screen greets them, once.

People who were not approved, or whose account is paused, see a clear screen of their own.

## Read first

| File | Read | For |
|---|---|---|
| [joining.md](/.claude/design/specs/joining.md) | "2. User and situation", "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility", "9. Acceptance criteria" | Screens and copy |
| [accounts.md](/.claude/context/features/accounts.md) | "Behaviour", "Edge cases", "Functions", "Notifications" | Rules and refusals |
| [app.md](/.claude/context/app.md) | "Routes", "The status gate", "What updates an open screen", "Refused actions" | Moving between screens |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts |

## Summary

Builds Find your club, Your library card, the three status screens and Welcome, on the functions of [11].

## Users

- **Primary**: Someone standing at a club event with the code in hand.
- **Not for**: Members who already have a club. They can be in one at a time.

## Scope

**MVP**
- Find your club, Your library card, Waiting, Not approved, Paused and Welcome.
- Asking `get_me` every 15 seconds while Waiting is open, and on return to the app.
- "Use another code", which withdraws a waiting request.

**Out of scope**
- Start a club: [15]. Its link on Find your club comes with it.
- Edit profile on Waiting: [42].
- Leave club on Paused: [44].
- Asking for notification permission on Waiting: [26].
- "Bring your books" on Welcome, and the note about packed books: [47].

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
| D3 | Joining | Sign up, then admin approval. D61 adds the club code | See [decisions](/.claude/context/decisions.md) | User |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| D62 | Clubs per person | One at a time. Leave a club before joining another | See [decisions](/.claude/context/decisions.md) | User |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| F19 | Detail | Someone waiting or not approved can enter another code. Asking again withdraws the first request | Filled in while writing the documents | Claude — straightforward |
| F20 | Detail | A paused person can leave once their books are settled. Coming back needs approval again | Filled in while writing the documents | Claude — straightforward |
| P1 | Welcome's button | "Find a book" for everyone until [47] | Nobody has packed books before [40] and [41] | Claude — straightforward |

## Overview

1. **Welcome depends on an unread notification.** It shows while `join_approved` is unread and marks it read, so it appears once without a new column.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `find_club` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |
| `ask_to_join` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |
| `cancel_join` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |
| `read_notification` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |

## Components

| New component | Described in |
|---|---|
| `StatusScreen` | [joining.md](/.claude/design/specs/joining.md) |

## Routes

New in this ticket: `club-code`, `library-card`, `status`, `welcome`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
Find your club ─► code ─► Your library card ─► Ask to join ─► Waiting
                                                        ├─► approved ─► Welcome ─► Explore
                                                        └─► declined ─► Not approved ─► Use another code
```

## Blast Radius

| Change | What breaks |
|---|---|
| Marking `join_approved` read anywhere else | The person never sees Welcome. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/club-code.tsx` | **new** | Find your club |
| `src/app/library-card.tsx` | **new** | Name and username, with a live card |
| `src/app/status.tsx` | **new** | Waiting, Not approved, Paused |
| `src/app/welcome.tsx` | **new** | Shown once |
| `src/components/status-screen.tsx` | **new** | Shared layout |
| `src/data/me.ts` | from [12] | The joining calls |

## Acceptance Criteria

- [ ] AC1: A person with the right code can ask to join, and sees the welcome screen once after approval. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC2: A signed-in person with no club always lands on Find your club. ([joining](/.claude/design/specs/joining.md))
- [ ] AC3: A right code opens Your library card with that club's name. A wrong one shows its error and keeps the text. ([joining](/.claude/design/specs/joining.md))
- [ ] AC4: Use another code withdraws the request, and the club's admins no longer see it. ([joining](/.claude/design/specs/joining.md))
- [ ] AC5: A taken or invalid username shows its error and keeps the typed text. ([joining](/.claude/design/specs/joining.md))
- [ ] AC6: Pending, rejected and paused people see only their status screen, including after a restart and through a deep link. ([joining](/.claude/design/specs/joining.md))
- [ ] AC7: Approval moves an open Waiting screen to Welcome, which never shows again. ([joining](/.claude/design/specs/joining.md))
- [ ] AC8: A code pasted in lower case with spaces works.
- [ ] AC9: If the code is replaced before Ask to join, the person returns to Find your club with the message.
- [ ] AC10: Someone who was in a club before finds their name and username filled in.
- [ ] AC11: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC12: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Replace the stand-ins of [12].
- **Tests**: Jest for the code field and username errors.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Can a rejected person ask the same club again? Built as: no, with "This club did not approve your last request."
- [ ] Should people without a club, and waiting, rejected or paused people, be able to delete their account here? Built as: no link. TBD — needs validation via Apple's guideline 5.1.1.
- [ ] Should Not approved show a way to contact the club? Built as: no.

---
*Status: READY — ticket [14]*
