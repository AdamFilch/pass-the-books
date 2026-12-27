# [45]: Members, admins and club code

**Roadmap ticket:** [APP25](/.claude/context/roadmap.md#tickets)  
**Depends on:** [18] Book data and book state, [23] At the door, [38] Admin and owner functions, [42] Profile and members, [44] Leave club and delete account

Gives the people who run a club their desk, inside Profile. They see everyone in the club, pause or restore a member, and share the club's code. The owner also decides who has an admin slot, and can pass the whole club to someone else.

Members never see any of it.

## Read first

| File | Read | For |
|---|---|---|
| [club-desk.md](/.claude/design/specs/club-desk.md) | "2. User and situation", "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility" | Screens, sheets and copy |
| [club-desk.md](/.claude/context/features/club-desk.md) | Whole file | Rules and codes |
| [app.md](/.claude/context/app.md) | "Routes", "The status gate", "Refused actions" | Protecting `club/` |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds the Club desk section with Members, Admins and Club code, and the sheets for slots and ownership.

## Users

- **Primary**: The owner and up to three admins, with a spare minute.
- **Not for**: Members. The section is hidden and the database refuses them.

## Scope

**MVP**
- Members with their options, Admins with its slots, and Club code.
- Make owner, from a member and from the blocked list of [44].
- Admin options on a member's page.
- The club desk disappearing when the role is lost.

**Out of scope**
- Manage books and Borrow limit: [46].
- The subscription: D55.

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

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D55 | Subscription | Built in a later phase. Version 1 has the Owner role and the limits, enforced on the server | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D58 | Roles | Owner, Admin, Member. One owner per club, who alone gives and takes admin slots. Changes D28 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| D66 | Owner leaving | Makes another member the owner first. If they are the only member, the club closes | See [decisions](/.claude/context/decisions.md) | User |
| F6 | Detail | Admins can read members' WhatsApp numbers | Filled in while writing the documents | Claude — straightforward |
| F16 | Detail | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once | Filled in while writing the documents | Claude — straightforward |
| F25 | Detail | After giving the club away, the old owner is a member, without an admin slot | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **With every slot used, + opens the list to give one away.** The mockup opens the subscription there, which is not in version 1.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `set_paused` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |
| `give_admin` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |
| `remove_admin` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |
| `give_ownership` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |
| `new_join_code` | [club-desk.md](/.claude/context/features/club-desk.md#functions) | [38] |

## Components

| New component | Described in |
|---|---|
| `SlotRow` | [club-desk.md](/.claude/design/specs/club-desk.md) |
| `MemberPicker` | [club-desk.md](/.claude/design/specs/club-desk.md) |

## Routes

New in this ticket: `club/_layout`, `club/members`, `club/admins`, `club/code`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Keeping `joinCode` in the cache after losing the role | A former admin still sees the code. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/club/_layout.tsx` | **new** | Admins and owner only |
| `src/app/(app)/club/members.tsx` | **new** | Three groups |
| `src/app/(app)/club/admins.tsx` | **new** | Slots |
| `src/app/(app)/club/code.tsx` | **new** | Share and replace |
| `src/components/slot-row.tsx` | **new** | Filled or free |
| `src/components/member-picker.tsx` | **new** | Reused by [46] |
| `src/data/club.ts` | from [23] | The calls |
| `src/app/(app)/(tabs)/profile.tsx` | from [42] | Club desk rows |
| `src/components/blocked-list.tsx` | from [44] | Choose a new owner |

## Acceptance Criteria

- [ ] AC1: Members cannot see these screens or perform these actions, including by calling the API directly. ([club-desk](/.claude/context/features/club-desk.md))
- [ ] AC2: Club desk is shown only to admins and the owner. ([profile](/.claude/design/specs/profile.md))
- [ ] AC3: A member never sees the club code in the app. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC4: An admin cannot pause another admin or the owner. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC5: Each option appears only for the people and on the people in the spec's table.
- [ ] AC6: Giving, moving and removing a slot each show their toast and take effect at once.
- [ ] AC7: After passing the club on, the old owner is a member and the desk disappears.
- [ ] AC8: A new code replaces the old one on screen, and the old one no longer works.
- [ ] AC9: An admin who lost the role sees "You are no longer an admin."
- [ ] AC10: Members shows its use, such as "28 of 30".
- [ ] AC11: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC12: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Three screens and their sheets.
- **Tests**: Jest for who sees which option.

## Features Catalog

- **Extends**: [club-desk](/.claude/context/features/club-desk.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [45]*
