# [43]: Meetups and club notice

**Roadmap ticket:** [APP22](/.claude/context/roadmap.md#tickets)  
**Depends on:** [12] Routes, tab bar and status gate, [18] Book data and book state, [23] At the door, [26] Notification list and permission, [37] Needs you, [39] Meetup and notice functions

Completes Explore with what is going on in the club: a short notice from the admins, and meetups anyone can host. A member joins with one tap, and hears about it if the plan changes.

It stays small on purpose. A meetup is a title, a place, a date, a time and a note.

## Read first

| File | Read | For |
|---|---|---|
| [explore.md](/.claude/design/specs/explore.md) | "3. Flow", "4. Screens", "5. Components", "6. Visual details", "7. States", "8. Accessibility", "9. Acceptance criteria" | Screens and copy |
| [meetups.md](/.claude/context/features/meetups.md) | Whole file | Rules and codes |
| [app.md](/.claude/context/app.md) | "Routes", "Reads", "Refused actions" | Hooks and codes |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Adds two sections to Explore, and the screens for a meetup, hosting one and posting the notice.

## Users

- **Primary**: Members who want to meet, and admins with news.
- **Not for**: Groups and their outings, which are version 3.

## Scope

**MVP**
- The notice, with posting and removing for admins.
- Meetups on Explore, with Join and Going.
- Meetup page, Host a meetup and Edit meetup.
- Opening a meetup from a notification.

**Out of scope**
- A guest limit: an open question.
- Adding a meetup to the phone's calendar: not designed.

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
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| D54 | Meetups and notice | In version 1, as drawn in the redesign: members host and join, admins post one club notice. Replaces D5. Groups stay in version 3 | See [decisions](/.claude/context/decisions.md) | User |

## Overview

1. **The admin's words differ from the host's.** The mockup reuses the host's text. The spec asks for "Remove this meetup?".

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `save_meetup` | [meetups.md](/.claude/context/features/meetups.md#functions) | [39] |
| `cancel_meetup` | [meetups.md](/.claude/context/features/meetups.md#functions) | [39] |
| `set_going` | [meetups.md](/.claude/context/features/meetups.md#functions) | [39] |
| `post_notice` | [meetups.md](/.claude/context/features/meetups.md#functions) | [39] |
| `remove_notice` | [meetups.md](/.claude/context/features/meetups.md#functions) | [39] |

## Components

| New component | Described in |
|---|---|
| `MeetupCard` | [explore.md](/.claude/design/specs/explore.md) |
| `DateTile` | [explore.md](/.claude/design/specs/explore.md) |
| `AvatarStack` | [explore.md](/.claude/design/specs/explore.md) |
| `NoticeCard` | [explore.md](/.claude/design/specs/explore.md) |

## Routes

New in this ticket: `notice`, `meetup/[id]`, `meetup-form`. See [routes](/.claude/context/app.md#routes).

## Blast Radius

| Change | What breaks |
|---|---|
| Converting dates to the phone's time zone | A travelling member sees the wrong day. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/index.tsx` | from [23] | Two sections |
| `src/app/(app)/meetup/[id].tsx` | **new** | One meetup |
| `src/app/(app)/meetup-form.tsx` | **new** | Host and edit |
| `src/app/(app)/notice.tsx` | **new** | Admins only |
| `src/data/meetups.ts` | **new** | Hooks and calls |
| `src/components/` | exists | The four components |

## Acceptance Criteria

- [ ] AC1: "At the door", "Post notice" and Remove meetup are not shown to members, and the server refuses them. ([explore](/.claude/design/specs/explore.md))
- [ ] AC2: A meetup cannot be posted in the past or without its required fields. ([explore](/.claude/design/specs/explore.md))
- [ ] AC3: Guests, but not the host, are notified when the place, date or time changes or the meetup is cancelled. ([explore](/.claude/design/specs/explore.md))
- [ ] AC4: Posting a notice replaces the old one for everyone. ([explore](/.claude/design/specs/explore.md))
- [ ] AC5: Loading, empty and offline match the table above. ([explore](/.claude/design/specs/explore.md))
- [ ] AC6: A meetup leaves Explore the day after it happens, by the club's date.
- [ ] AC7: Each required field shows its message. A time earlier today shows "Pick a later time."
- [ ] AC8: The number of guests in the cancel question leaves out the host.
- [ ] AC9: A notification about a cancelled meetup shows "This is no longer available."
- [ ] AC10: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC11: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Packages**: `@react-native-community/datetimepicker`, if [7] did not add it.
- **Tests**: Jest for the going count and the date rules.

## Features Catalog

- **Extends**: [meetups](/.claude/context/features/meetups.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [43]*
