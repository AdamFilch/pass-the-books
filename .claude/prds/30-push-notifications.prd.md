# [30]: Push notifications

**Roadmap ticket:** [DB15](/.claude/context/roadmap.md#tickets)  
**Depends on:** [6] Notification and meetup tables, [10] App builds and updates

Makes phones buzz. Whenever the database records a notification, it also sends it to the person's phones, if they allow that kind. The request goes straight from the database to Expo's push service, with no server in between.

This way of sending has not been proven yet, so the ticket starts with a test on one real phone and stops if it fails.

## Read first

| File | Read | For |
|---|---|---|
| [notifications.md](/.claude/context/features/notifications.md) | Whole file | Switches, content and sending |
| [risks.md](/.claude/context/risks.md) | "Technical risks and spikes" | The spike and its fallback |
| [data-model.md](/.claude/context/data-model.md) | "People and clubs", "Meetups, notice, notifications" | Switches and tokens |
| [backend.md](/.claude/context/backend.md) | "How the app and the database talk", "Permissions", "Tests and CI" | Conventions |

## Summary

Adds a trigger on `notifications` that sends the push, after a spike.

## Users

- **Primary**: Members with push turned on.
- **Not for**: Members who turned a group off. Their list still fills up.

## Scope

**MVP**
- The spike: one push from the local database to one phone.
- The trigger, with the four switches.
- Sending to every phone of the person.

**Out of scope**
- Trying again after a failure: the in-app list is the reliable record.
- The switches on screen: [42].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [End-to-End Flow](#end-to-end-flow)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)
9. [Open Questions](#open-questions)
10. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D27 | Alerts | Push plus in-app list | See [decisions](/.claude/context/decisions.md) | User |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |

## Overview

1. **The trigger catches its own errors.** A push problem can never undo a loan.
2. **The request leaves after the transaction commits.** A refused action never sends a push.

## End-to-End Flow

```
function ─► private.notify ─► row in notifications
                                └─► trigger: switch on? phones?
                                      └─► pg_net ─► Expo push service ─► phone
```

## Blast Radius

| Change | What breaks |
|---|---|
| Adding data to the push | It could carry a phone number out of the database. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_push.sql` | **new** | The trigger |
| `supabase/tests/push.test.sql` | **new** | Which switches let a type through, and the content |

## Acceptance Criteria

- [ ] AC1: The spike's result is written in the pull request: a push sent from Postgres arrives on a real phone.
- [ ] AC2: Turning off push does not remove anything from the in-app list. ([notifications](/.claude/context/features/notifications.md))
- [ ] AC3: Push text never includes a phone number. ([notifications](/.claude/context/features/notifications.md))
- [ ] AC4: Turning a group off stops its push notifications, and the in-app list still gets them. ([profile](/.claude/design/specs/profile.md))
- [ ] AC5: Each type follows its switch in the Types table, and the Account group follows only the first switch.
- [ ] AC6: A failure while sending leaves the notification and the loan in place.
- [ ] AC7: A person with two phones gets the push on both.
- [ ] AC8: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC9: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Spike**: Send one push with `pg_net`. If it is refused, stop and report.
- **Database**: Write the trigger.

## Features Catalog

- **Extends**: [notifications](/.claude/context/features/notifications.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Whether Expo accepts the format `pg_net` sends, and whether an access token is needed. TBD — needs validation via the spike.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Expo refuses the request | Medium | High | An Edge Function behind the same trigger. Nothing else changes, but it needs Adam's agreement first. |

---
*Status: READY — ticket [30]*
