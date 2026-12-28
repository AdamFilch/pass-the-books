# [26]: Notification list and permission

**Roadmap ticket:** [APP15](/.claude/context/roadmap.md#tickets)  
**Depends on:** [6] Notification and meetup tables, [10] App builds and updates, [11] Joining and profile functions, [12] Routes, tab bar and status gate, [14] Join a club, [21] Book page and checkout card

Adds the bell on Explore and the list behind it, with new notifications on top. Tapping one marks it read and opens the book it is about.

It also prepares the phone for push. The app asks for permission at a moment that makes sense, registers the phone, and opens the right screen when someone taps a notification, even if the app was closed.

## Read first

| File | Read | For |
|---|---|---|
| [explore.md](/.claude/design/specs/explore.md) | "4. Screens", "7. States", "8. Accessibility" | The bell and the list |
| [notifications.md](/.claude/context/features/notifications.md) | "Types", "Functions", "Sending a push" | Icons and what a tap opens |
| [app.md](/.claude/context/app.md) | "The status gate", "What updates an open screen", "Reads" | Taps after the gate |
| [joining.md](/.claude/design/specs/joining.md) | "4. Screens" | Asking on Waiting |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds the bell, the list, the permission request and the handling of taps. Real push starts with [30].

## Users

- **Primary**: Members who want to know when someone answers.
- **Not for**: People who refuse permission. The list still works.

## Scope

**MVP**
- The bell with its dot, and the list with New and Earlier.
- Permission, asked once on Waiting, and for approved members who were never asked.
- Registering the phone at every start, and removing it on sign-out.
- Refreshing the open screen when a notification arrives.

**Out of scope**
- Sending push: [30].
- The switches: [42].
- Opening a meetup: [43] connects it.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions used](#functions-used)
4. [Routes](#routes)
5. [Blast Radius](#blast-radius)
6. [File Reference](#file-reference)
7. [Acceptance Criteria](#acceptance-criteria)
8. [Required Changes](#required-changes)
9. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D27 | Alerts | Push plus in-app list | See [decisions](/.claude/context/decisions.md) | User |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |
| P1 | When a member is asked | On first arriving at Explore, if the phone was never asked | Owners never pass through Waiting, and would otherwise never be asked | Claude — straightforward |

## Overview

1. **Two types are not marked read by a tap.** `handover_confirmed` and `return_confirmed` are marked by the stamp sheet in [28], or it would never show.
2. **`join_approved` belongs to Welcome.** [14] marks it read.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `read_notification` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |
| `register_push_token` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |
| `remove_push_token` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |

## Routes

New in this ticket: `notifications`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Reading a tap before the gate has passed | A signed-out person lands on a book page. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/notifications.tsx` | **new** | The list |
| `src/lib/push.ts` | **new** | Permission, token and taps |
| `src/app/(app)/_layout.tsx` | from [12] | Handles taps |
| `src/app/status.tsx` | from [14] | Asks on Waiting |
| `src/data/me.ts` | from [12] | Sign-out removes the token |

## Acceptance Criteria

- [ ] AC1: Tapping a notification opens the related book or meetup. ([notifications](/.claude/context/features/notifications.md))
- [ ] AC2: Opening a notification marks it read and clears the bell dot when none are left. ([explore](/.claude/design/specs/explore.md))
- [ ] AC3: After signing out, the phone gets no more notifications for that account. ([profile](/.claude/design/specs/profile.md))
- [ ] AC4: Every type in the Types table has its icon and opens the right place, or shows "This is no longer available."
- [ ] AC5: A tap opens the right book when the app was closed.
- [ ] AC6: Refusing permission breaks nothing, and the app does not ask again.
- [ ] AC7: The bell reads "Notifications, 3 unread".
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Packages**: Add `expo-notifications`.
- **Tests**: Jest for the type table.
- **Testing**: Send a test notification to the phone's token with Expo's push tool, because [30] comes later.

## Features Catalog

- **Extends**: [notifications](/.claude/context/features/notifications.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [26]*
