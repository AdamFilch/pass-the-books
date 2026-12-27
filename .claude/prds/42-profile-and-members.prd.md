# [42]: Profile and members

**Roadmap ticket:** [APP23](/.claude/context/roadmap.md#tickets)  
**Depends on:** [6] Notification and meetup tables, [8] Book and member components, [11] Joining and profile functions, [12] Routes, tab bar and status gate, [14] Join a club, [18] Book data and book state

Builds the Profile tab: the member's green library card, with a spine for each book they hold, and the way to their details, notification settings and sign-out. It also builds the page of another member, with their card and the books on their shelf.

A WhatsApp number can be changed here, and it never appears on another person's page.

## Read first

| File | Read | For |
|---|---|---|
| [profile.md](/.claude/design/specs/profile.md) | "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility" | Screens and copy |
| [accounts.md](/.claude/context/features/accounts.md) | "Behaviour", "Functions" | `save_profile` |
| [notifications.md](/.claude/context/features/notifications.md) | "Types", "Functions" | The four switches |
| [app.md](/.claude/context/app.md) | "Routes", "Reads" | Who may open Edit profile |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds Profile, Edit profile, Notification settings and Another member, and connects names across the app to that page.

## Users

- **Primary**: Members fixing one thing, or looking up a lender.
- **Not for**: Admins' tools, which are [45] and [46].

## Scope

**MVP**
- The four screens.
- Edit profile on Waiting, for people not yet approved.
- A note when the phone blocks notifications.
- Opening a member from the book page and the lists.

**Out of scope**
- Club desk rows: [45] and [46].
- Leave club and Delete account: [44].
- Admin options on a member: [45].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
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
| D27 | Alerts | Push plus in-app list | See [decisions](/.claude/context/decisions.md) | User |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| D60 | Profile photo | None. Members have an initial on a colour | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| F21 | Detail | After leaving, history in the old club keeps the person's name. Only deletion changes it to "Former member" | Filled in while writing the documents | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `save_profile` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |
| `save_notification_settings` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |

## Components

| New component | Described in |
|---|---|
| `SwitchRow` | [profile.md](/.claude/design/specs/profile.md) |

## Routes

New in this ticket: `edit-profile`, `notification-settings`, `member/[id]`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Showing a number on a member's page | It breaks the promise made when the number is asked for. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/profile.tsx` | **new** | Card and rows |
| `src/app/edit-profile.tsx` | **new** | Reachable while waiting |
| `src/app/(app)/notification-settings.tsx` | **new** | Four switches |
| `src/app/(app)/member/[id].tsx` | **new** | Card and shelf |
| `src/components/switch-row.tsx` | **new** | Title, text and switch |
| `src/data/me.ts` | from [12] | The two calls |
| `src/app/status.tsx` | from [14] | The Edit profile button |

## Acceptance Criteria

- [ ] AC1: No member screen shows a WhatsApp number to a member. ([profile](/.claude/design/specs/profile.md))
- [ ] AC2: "Books out" counts active loans and handovers waiting for me.
- [ ] AC3: A taken or invalid username, an empty name and an invalid number each show their message.
- [ ] AC4: The number cannot be cleared while the member has an open request, an open loan or a listed book.
- [ ] AC5: With the first switch off, the others are off and disabled, and keep their values.
- [ ] AC6: A member who left has a name and no link. A deleted one reads "Former member".
- [ ] AC7: Sign out happens at once.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Build the four screens.
- **Links**: Owner row, reviews and lists open the member.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md), [notifications](/.claude/context/features/notifications.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [42]*
