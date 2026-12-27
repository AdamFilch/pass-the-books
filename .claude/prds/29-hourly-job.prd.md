# [29]: Hourly job

**Roadmap ticket:** [DB14](/.claude/context/roadmap.md#tickets)  
**Depends on:** [5] Books and lending tables, [6] Notification and meetup tables

Adds the job that keeps things moving when people forget. Every hour it closes requests and handovers that waited too long, and reminds people two days before that happens. Once a day, in the morning of each club's own time zone, it reminds borrowers about due dates.

Running it twice sends nothing twice, and a missed hour is caught up by the next one.

## Read first

| File | Read | For |
|---|---|---|
| [notifications.md](/.claude/context/features/notifications.md) | "Types", "Hourly job" | Every step and its timing |
| [requests.md](/.claude/context/features/requests.md) | "Edge cases" | Expiry |
| [loans.md](/.claude/context/features/loans.md) | "Behaviour" | Handovers and overdue books |
| [data-model.md](/.claude/context/data-model.md) | "Loan states", "Request states" | Allowed changes |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Limits and simultaneous actions", "Tests and CI" | Locks and tests |

## Summary

Adds `private.hourly_job` and its schedule.

## Users

- **Primary**: Borrowers and lenders who have not answered.
- **Not for**: People who turned push off. The reminder still appears in the list.

## Scope

**MVP**
- Expiry of requests and handovers.
- Reminders on day 5.
- Reminders 3 days before, on the day, and every 3 days while overdue.
- Deleting phones not seen for 60 days.

**Out of scope**
- Sending push: [30].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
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
| D18 | Overdue | Reminders and a badge, no penalty | See [decisions](/.claude/context/decisions.md) | User |
| D19 | Stale requests | Expire after 7 days, following a reminder | See [decisions](/.claude/context/decisions.md) | User |
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| F1 | Detail | An accepted request expires 7 days after acceptance if no handover starts (extends D19) | Filled in while writing the documents | Claude — straightforward |
| F7 | Detail | Reminder timing is proposed in notifications.md | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **The date is part of `dedupe_key`.** A second run finds the key and sends nothing, so the job needs no memory of its own.
2. **Hourly, not daily.** Each club gets its reminders at its own 9:00.

## Blast Radius

| Change | What breaks |
|---|---|
| Changing how `dedupe_key` is built | Everyone may get a reminder twice. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_hourly_job.sql` | **new** | The job and its schedule |
| `supabase/tests/hourly_job.test.sql` | **new** | Expiry, reminder days, time zones, second run |

## Acceptance Criteria

- [ ] AC1: A request expires seven days after it was made, or after it was accepted. An accepted one with its own handover open does not.
- [ ] AC2: A handover expires after seven days, and the lender is told.
- [ ] AC3: Reminders go out on exactly the documented days, and the lender gets `overdue` once.
- [ ] AC4: Two clubs in different time zones each get theirs once their own time is 9:00 or later.
- [ ] AC5: A second run in the same hour sends nothing.
- [ ] AC6: A run after a missed hour sends what was missed.
- [ ] AC7: The app cannot call the job.
- [ ] AC8: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC9: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write the job and schedule it with `pg_cron`.
- **Tests**: pgTAP with fixed times.

## Features Catalog

- **Extends**: [notifications](/.claude/context/features/notifications.md), [loans](/.claude/context/features/loans.md), [requests](/.claude/context/features/requests.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] The reminder days are a proposal. Adam can change them before launch.
- [ ] Whether this job counts as activity on Supabase's free plan. TBD — needs validation via Supabase's pausing policy.

---
*Status: READY — ticket [29]*
