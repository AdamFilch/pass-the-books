# [23]: At the door

**Roadmap ticket:** [APP28](/.claude/context/roadmap.md#tickets)  
**Depends on:** [11] Joining and profile functions, [12] Routes, tab bar and status gate, [18] Book data and book state

Shows admins who is waiting to join, at the very top of Explore. Each person appears with their name, username and when they signed up, and two buttons: Approve and Decline.

When nobody is waiting, or the viewer is not an admin, the section is not there at all.

## Read first

| File | Read | For |
|---|---|---|
| [explore.md](/.claude/design/specs/explore.md) | "4. Screens", "7. States" | The section and its messages |
| [club-desk.md](/.claude/design/specs/club-desk.md) | "4. Screens" | The club is full |
| [club-desk.md](/.claude/context/features/club-desk.md) | "Behaviour", "Clubs and limits", "Functions" | `answer_join` |
| [app.md](/.claude/context/app.md) | "Reads", "Refused actions" | Members and codes |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds the first real section to Explore, on `answer_join`.

## Users

- **Primary**: The owner and admins, often seconds after a notification.
- **Not for**: Members. They never see it, and the database refuses them.

## Scope

**MVP**
- The section, with a card for each person.
- The sheet The club is full.
- Explore's loading and offline states.

**Out of scope**
- A list of rejected people, or undoing a decline: an open question.
- The rest of Explore: [26], [37] and [43].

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
| D3 | Joining | Sign up, then admin approval. D61 adds the club code | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| F8 | Detail | The member limit counts approved and paused people. The book limit counts listed books, not lost or removed ones | Filled in while writing the documents | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `answer_join` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [11] |

## Blast Radius

| Change | What breaks |
|---|---|
| Reading pending people for members | The access rules return none, so the section would stay empty. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/index.tsx` | **new** | Explore |
| `src/components/door-card.tsx` | **new** | One waiting person |
| `src/components/club-full-sheet.tsx` | **new** | The limit message |
| `src/data/club.ts` | **new** | `answerJoin` |

## Acceptance Criteria

- [ ] AC1: An admin sees everyone waiting, and a member sees no section.
- [ ] AC2: Approve lets the person in, and their Waiting screen changes to Welcome.
- [ ] AC3: Decline moves them to Not approved.
- [ ] AC4: If another admin answered first, the card leaves with "June already let Priya in."
- [ ] AC5: At 30 members, Approve opens The club is full and the person stays at the door.
- [ ] AC6: The two buttons stack at large text.
- [ ] AC7: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC8: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screen**: Add the section to Explore.
- **Data**: New file for club actions.

## Features Catalog

- **Extends**: [club-desk](/.claude/context/features/club-desk.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] A mistaken tap on Decline has no way back on screen. Built as: no undo.

---
*Status: READY — ticket [23]*
