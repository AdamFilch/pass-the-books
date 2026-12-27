# [12]: Routes, tab bar and status gate

**Roadmap ticket:** [APP6](/.claude/context/roadmap.md#tickets)  
**Depends on:** [3] Supabase client, errors and dates, [7] Base components, [11] Joining and profile functions

Gives the app its frame: three tabs with a floating bar, and a gate that decides at launch where a person belongs. Someone signed out goes to Sign in, someone without a club to Find your club, someone waiting to their status screen, and a member to Explore.

The gate runs before anything is drawn, so nobody sees the wrong screen flash past. It cannot be passed by a link either.

## Read first

| File | Read | For |
|---|---|---|
| [app.md](/.claude/context/app.md) | "Routes", "The status gate", "The current club", "Folders", "Reads", "What updates an open screen" | Layouts, order and rules |
| [design.md](/.claude/context/design.md) | "Shared components", "Navigation and motion", "States every screen handles" | The tab bar and offline state |
| [accounts.md](/.claude/context/features/accounts.md) | "get_me", "Notifications" | The data the gate reads |

## Summary

Replaces the placeholder home screen with the route layouts, `useMe`, and the gate. Screens behind the gate are simple stand-ins until their own tickets.

## Users

- **Primary**: Everyone who opens the app.
- **Not for**: Nobody. Each status has its own way through.

## Scope

**MVP**
- Root, app and tab layouts, and stand-ins for Sign in, Find your club, status and Welcome.
- `useMe`, and `useNotifications` with `readNotification`, because the gate looks for an unread `join_approved`.
- The floating tab bar, hidden on pushed screens.
- The error handler of [3] connected to the toast of [7].
- `signOut`, which also clears cached data.

**Out of scope**
- The real sign-in and joining screens: [13], [14] and [15].
- The notification list: [26].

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

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | See [decisions](/.claude/context/decisions.md) | User |
| D62 | Clubs per person | One at a time. Leave a club before joining another | See [decisions](/.claude/context/decisions.md) | User |
| A3 | Architecture | The app has **no write permission on any table** | One rule to test, one error path, and no way around a check | Claude — straightforward |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |
| P1 | A route file is added by the ticket that builds its screen | A link between two screens is added by whichever ticket comes second | Typed routes make a link to a missing screen fail the type check | Claude — straightforward |

## Overview

1. **The gate is for comfort.** The database refuses the same things on its own, so a mistake here shows an empty screen and leaks nothing.
2. **One stack over the tabs.** The tab bar is hidden on pushed screens, so a stack for each tab would behave the same with more code.

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `get_me` | [accounts.md](/.claude/context/features/accounts.md#functions) | [11] |
| `read_notification` | [notifications.md](/.claude/context/features/notifications.md#functions) | [6] |

## Components

| New component | Described in |
|---|---|
| `TabBar` | [design.md](/.claude/context/design.md) |

## Routes

New in this ticket: `_layout`, `(app)/_layout`, `(tabs)/_layout`, `(tabs)/index`, `(tabs)/library`, `(tabs)/profile`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
launch ─► splash stays ─► session?
  no  ─► Sign in
  yes ─► get_me ─┬─► failed ─► "You are offline", Try again
                 ├─► no membership ─► Find your club
                 ├─► pending, rejected, paused ─► status
                 ├─► approved, join_approved unread ─► Welcome
                 └─► approved ─► tabs
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the order of the gate's checks | People land on the wrong screen after sign-in. |
| Forgetting to clear the cache on sign-out | The next person on the phone sees old data. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/_layout.tsx` | exists | Providers and the gate |
| `src/app/(app)/_layout.tsx` | **new** | Stack over the tabs |
| `src/app/(app)/(tabs)/` | **new** | Tab layout and three tabs |
| `src/data/me.ts` | **new** | `useMe`, `signOut` and the `Me` type |
| `src/data/notifications.ts` | **new** | `useNotifications`, `readNotification` |
| `src/components/tab-bar.tsx` | **new** | Floating bar |
| `src/app/index.tsx` | exists | Removed, with its test |

## Acceptance Criteria

- [ ] AC1: Each seeded person lands on the right screen: signed out, no club, pending, rejected, paused, just approved, and member.
- [ ] AC2: The splash screen stays until the answer is known. Sign in never flashes first.
- [ ] AC3: A link to a tab screen does not open it for a person who is not approved.
- [ ] AC4: Without a network, a cold start shows "You are offline" with Try again, which works once the network is back.
- [ ] AC5: After signing out and in as someone else, nothing of the first person is shown.
- [ ] AC6: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Routes**: Add the layouts and stand-ins, and remove the placeholder.
- **Tests**: Jest for the gate with each status.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [12]*
