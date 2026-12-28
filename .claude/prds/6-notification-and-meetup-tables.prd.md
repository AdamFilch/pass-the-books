# [6]: Notification and meetup tables

**Roadmap ticket:** [DB4](/.claude/context/roadmap.md#tickets)  
**Depends on:** [1] Clubs and people tables, [5] Books and lending tables

Creates the tables for notifications, phones that receive push, meetups with their guests, and the club notice. It also adds the one helper that every later function calls to tell somebody something.

Members can read their own notifications and mark them as read, and save which kinds they want pushed. Sending push comes later, in [30].

## Read first

| File | Read | For |
|---|---|---|
| [data-model.md](/.claude/context/data-model.md) | "Conventions", "Meetups, notice, notifications" | Columns and keys |
| [notifications.md](/.claude/context/features/notifications.md) | "Types", "Functions" | The enum and the four functions |
| [meetups.md](/.claude/context/features/meetups.md) | "Meetups", "Club notice" | What the tables are for |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Read rules for every table", "Functions", "Tests and CI" | Rules and conventions |

## Summary

Adds five tables with read rules, `private.notify`, and the four functions about a person's own notifications. Nothing is pushed yet.

## Users

- **Primary**: Every signed-in person, for their own notifications.
- **Not for**: Other people, who can never read them.

## Scope

**MVP**
- The five tables, and the notification type enum with every type listed.
- `private.notify`, with `dedupe_key`.
- `read_notification`, `save_notification_settings`, `register_push_token` and `remove_push_token`.
- Seed notifications, meetups and a notice.

**Out of scope**
- Sending push: [30], after a test on a real phone.
- Functions for meetups and the notice: [39].
- Reminders: [29].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Data Model](#data-model)
4. [Functions](#functions)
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
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| D54 | Meetups and notice | In version 1, as drawn in the redesign: members host and join, admins post one club notice. Replaces D5. Groups stay in version 3 | See [decisions](/.claude/context/decisions.md) | User |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |
| P1 | The four notification functions belong here | The roadmap did not assign them | [14] needs `read_notification` for the Welcome screen, and they only touch these tables and the four switches | Claude — straightforward |
| P2 | Runs after [5], not beside it | `notifications` links to books and loans | Those tables must exist first | Claude — straightforward |

## Overview

1. **The text is written once, by the database.** The list and the push then always say the same thing.
2. **The push token is the key.** A phone that changes hands moves to the new account, so the old owner's notifications stop there.
3. **The notice's key is the club.** A second notice is impossible, not just hidden.

## Data Model

Every column, check and index is in [data-model.md](/.claude/context/data-model.md). Every read rule is in [backend.md](/.claude/context/backend.md#read-rules-for-every-table). All of these tables are **new**:

- `notifications`
- `push_tokens`
- `meetups`
- `meetup_guests`
- `club_notices`

**Reset needed:** yes, `supabase db reset` on the local database. The online database only ever changes through the same migration.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `read_notification` | [notifications.md](/.claude/context/features/notifications.md#functions) |
| `save_notification_settings` | [notifications.md](/.claude/context/features/notifications.md#functions) |
| `register_push_token` | [notifications.md](/.claude/context/features/notifications.md#functions) |
| `remove_push_token` | [notifications.md](/.claude/context/features/notifications.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Renaming a notification type | The icon, the switch and what a tap opens, in the app. |
| Changing `notify` | Every function that tells someone something. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_notifications_and_meetups.sql` | **new** | Tables, rules, functions |
| `supabase/seed.sql` | from [1] | Notifications, meetups, a notice |
| `supabase/tests/access.test.sql` | from [1] | A block for each new table |
| `supabase/tests/notifications.test.sql` | **new** | The four functions and `notify` |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: A person reads their own notifications in any status, and nobody else's.
- [ ] AC2: `read_notification` sets `read_at` once, and refuses another person's notification.
- [ ] AC3: A second notification with the same `dedupe_key` for the same person is not stored, and raises no error.
- [ ] AC4: Registering a known token from another account moves it.
- [ ] AC5: `push_tokens` cannot be read through the API.
- [ ] AC6: Deleting a meetup keeps its notifications, with an empty `meetup_id`.
- [ ] AC7: A second notice for one club is refused.
- [ ] AC8: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC9: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC10: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write the migration and seed.
- **Tests**: One file for the functions.

## Features Catalog

- **Extends**: [notifications](/.claude/context/features/notifications.md), [meetups](/.claude/context/features/meetups.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [6]*
