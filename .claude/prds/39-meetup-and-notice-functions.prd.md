# [39]: Meetup and notice functions

**Roadmap ticket:** [DB13](/.claude/context/roadmap.md#tickets)  
**Depends on:** [6] Notification and meetup tables

Adds simple meetups and the club notice. Any member can host a meetup, and others say whether they are going. Guests hear about it when the place or time changes or it is cancelled. Admins can post one short notice for the whole club, and a new one replaces the old.

## Read first

| File | Read | For |
|---|---|---|
| [meetups.md](/.claude/context/features/meetups.md) | Whole file | Rules and codes |
| [data-model.md](/.claude/context/data-model.md) | "Meetups, notice, notifications" | Tables and time zone |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |

## Summary

Adds five functions with their checks and notifications.

## Users

- **Primary**: Members who host or join, and admins with news.
- **Not for**: Groups with their own members. They are version 3.

## Scope

**MVP**
- The five functions listed under [Functions](#functions).

**Out of scope**
- A guest limit: an open question.
- Notifying people about a notice: the notice is silent by design.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions](#functions)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)
9. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D32 | Roadmap | Version 2 open meetups, version 3 groups | See [decisions](/.claude/context/decisions.md) | User |
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| D54 | Meetups and notice | In version 1, as drawn in the redesign: members host and join, admins post one club notice. Replaces D5. Groups stay in version 3 | See [decisions](/.claude/context/decisions.md) | User |

## Overview

1. **The host is not in the guest table.** "8 going" is guests plus one, and "4 guests get a notification" is the number of rows.
2. **Date and time are kept as typed.** They always mean the club's time zone, so nothing is converted.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `save_meetup` | [meetups.md](/.claude/context/features/meetups.md#functions) |
| `cancel_meetup` | [meetups.md](/.claude/context/features/meetups.md#functions) |
| `set_going` | [meetups.md](/.claude/context/features/meetups.md#functions) |
| `post_notice` | [meetups.md](/.claude/context/features/meetups.md#functions) |
| `remove_notice` | [meetups.md](/.claude/context/features/meetups.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Notifying on every save | Guests are told when only the note changed. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_meetup_functions.sql` | **new** | The functions |
| `supabase/tests/meetups.test.sql` | **new** | Paths and refusals |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: A meetup cannot be created in the past. ([meetups](/.claude/context/features/meetups.md))
- [ ] AC2: Only the host can edit it, and only the host or an admin can cancel or remove it. ([meetups](/.claude/context/features/meetups.md))
- [ ] AC3: A club never shows more than one notice. ([meetups](/.claude/context/features/meetups.md))
- [ ] AC4: Guests are told when the place, date or time changes, and not when only the title or note does. The host is never told.
- [ ] AC5: Cancelling tells the guests, then removes the meetup.
- [ ] AC6: The host cannot leave their own meetup.
- [ ] AC7: A member cannot post or remove a notice.
- [ ] AC8: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC9: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC10: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code, with two time zones.

## Features Catalog

- **Extends**: [meetups](/.claude/context/features/meetups.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Do meetups need a guest limit? Built as: none.
- [ ] Do meetups use the club's time zone? Built as: yes.

---
*Status: READY — ticket [39]*
