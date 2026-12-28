# [15]: Start a club

**Roadmap ticket:** [APP29](/.claude/context/roadmap.md#tickets)  
**Depends on:** [11] Joining and profile functions, [14] Join a club

Lets anyone without a club start one. They give it a name and a short name, fill in their library card as its owner, and get a code to send to the people they want in.

This is also how Pass The Story itself begins: Adam starts it in the app, like any other club.

## Read first

| File | Read | For |
|---|---|---|
| [joining.md](/.claude/design/specs/joining.md) | "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States" | Screens and copy |
| [accounts.md](/.claude/context/features/accounts.md) | "Behaviour", "Functions" | `create_club` |
| [app.md](/.claude/context/app.md) | "Routes", "The status gate" | Why Your club is open stays on screen |
| [design.md](/.claude/context/design.md) | "Shared components", "Words" | Shared parts |

## Summary

Builds Start a club and Your club is open, and adds the owner version of Your library card.

## Users

- **Primary**: Someone who runs a book club and wants to use the app for it.
- **Not for**: Members of a club. They leave it before starting another.

## Scope

**MVP**
- The "Start a club" link on Find your club.
- Both screens, and the owner's library card with "Open the club".
- Sharing the code through the phone's share sheet.

**Out of scope**
- Changing the club's name later: by hand in the database, see the open questions.
- The Club code screen for admins: [45].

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

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D45 | First admin | Adam, who is on the PTS team | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D63 | New clubs | Anyone can start one in the app and becomes its owner. In version 1, so it replaces D57 | See [decisions](/.claude/context/decisions.md) | User |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| P1 | One call at the end | The club's name is kept on the phone until "Open the club" | Going back leaves no empty club behind | Claude — straightforward |

## Overview

1. **The gate would jump to Explore at once.** Your club is open therefore stays until the owner taps its button.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `create_club` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |

## Components

| New component | Described in |
|---|---|
| `CodeText` | [design.md](/.claude/context/design.md) |

## Routes

New in this ticket: `start-club`, `club-open`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Sending a time zone the database does not know | The club cannot be created. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/start-club.tsx` | **new** | Name and short name |
| `src/app/club-open.tsx` | **new** | The code, once |
| `src/app/library-card.tsx` | from [14] | Owner version, with `?new=1` |
| `src/components/code-text.tsx` | **new** | The large code |
| `src/data/me.ts` | from [12] | `createClub` |

## Acceptance Criteria

- [ ] AC1: Starting a club ends on its code, and the person is its owner. ([joining](/.claude/design/specs/joining.md))
- [ ] AC2: An empty name, an empty short name and a short name of the wrong length each show their message.
- [ ] AC3: Share code opens the phone's share sheet with the code.
- [ ] AC4: The code is read aloud letter by letter.
- [ ] AC5: A second person can join the new club with that code and appears as waiting.
- [ ] AC6: Leaving the flow before "Open the club" creates nothing.
- [ ] AC7: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC8: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Two new screens and the link.
- **Data**: Send the phone's time zone with `create_club`.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Can a club change its name, short name or time zone later? Built as: by hand in the database.

---
*Status: READY — ticket [15]*
