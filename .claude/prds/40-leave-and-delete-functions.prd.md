# [40]: Leave and delete functions

**Roadmap ticket:** [DB16](/.claude/context/roadmap.md#tickets)  
**Depends on:** [4] Database checks in CI, [5] Books and lending tables, [6] Notification and meetup tables, [25] Handover and return functions

Adds the way out. A person can leave their club, or delete their account, but only once every borrowed and lent book is back with its owner. When they leave, their own books go with them. When they delete their account, their name, number and login disappear, and history shows "Former member".

An owner passes the club on first. If they are its only member, leaving closes it.

## Read first

| File | Read | For |
|---|---|---|
| [accounts.md](/.claude/context/features/accounts.md) | "Leaving and deleting", "Books that follow", "Edge cases", "Functions", "The settle check", "Leaving a club", "Account deletion" | Every step |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Locks and tests |
| [risks.md](/.claude/context/risks.md) | "Technical risks and spikes" | The spike and its fallback |
| [data-model.md](/.claude/context/data-model.md) | "People and clubs", "Books", "Meetups, notice, notifications" | What is changed or deleted |

## Summary

Adds two functions that share one check. It starts with a spike, because deleting a login from inside the database is not proven.

## Users

- **Primary**: Anyone who wants to stop.
- **Not for**: People with a book still out. They finish that first.

## Scope

**MVP**
- The spike: deleting a login from a function, locally.
- `private.require_settled`, called by both functions.
- Both functions, and closing a club when its last member goes.
- A race case: leaving while a handover starts.

**Out of scope**
- Putting packed books on a new shelf: [41].
- Deleting old clubs: closed clubs keep only a few rows.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Functions](#functions)
4. [End-to-End Flow](#end-to-end-flow)
5. [Blast Radius](#blast-radius)
6. [File Reference](#file-reference)
7. [Acceptance Criteria](#acceptance-criteria)
8. [Required Changes](#required-changes)
9. [Features Catalog](#features-catalog)
10. [Open Questions](#open-questions)
11. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D29 | Deleting an account | Blocked until loans close, then anonymised. Leaving a club is D65 | See [decisions](/.claude/context/decisions.md) | User |
| D64 | Books that follow | A member's own books go with them. In the next club they pick which ones to share | See [decisions](/.claude/context/decisions.md) | User |
| D65 | Leaving a club | Leaving and deleting are both blocked until every borrowed and lent book is back with its owner. Any book meant for the club is handed over first | See [decisions](/.claude/context/decisions.md) | User |
| D66 | Owner leaving | Makes another member the owner first. If they are the only member, the club closes | See [decisions](/.claude/context/decisions.md) | User |
| F5 | Detail | A member who keeps a club book must hand it to another keeper before deleting their account | Filled in while writing the documents | Claude — straightforward |
| F14 | Detail | When someone deletes their account, lost club books they kept move to the club's owner (the same happens on leaving), and future meetups they host are cancelled | Filled in while writing the documents | Claude — straightforward |
| F17 | Detail | A handover awaiting confirmation blocks leaving and deleting, like a loan does | Filled in while writing the documents | Claude — straightforward |
| F18 | Detail | Leaving closes the person's open requests, withdraws their book offers and cancels future meetups they host | Filled in while writing the documents | Claude — straightforward |
| F20 | Detail | A paused person can leave once their books are settled. Coming back needs approval again | Filled in while writing the documents | Claude — straightforward |
| F21 | Detail | After leaving, history in the old club keeps the person's name. Only deletion changes it to "Former member" | Filled in while writing the documents | Claude — straightforward |
| F22 | Detail | A lost book does not follow its owner | Filled in while writing the documents | Claude — straightforward |
| P1 | A refusal names the books | `detail` lists each blocking book with its id, title, reason and the other person's first name | A paused person cannot read books through the API, so the refusal is the only way to tell them what is open | Claude — straightforward |

## Overview

1. **One check for both.** The rules for leaving and for deleting cannot drift apart.
2. **Notifications about the person are deleted too.** Their text contains the person's first name.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `leave_club` | [accounts.md](/.claude/context/features/accounts.md#functions) |
| `delete_account` | [accounts.md](/.claude/context/features/accounts.md#functions) |

## End-to-End Flow

```
leave_club or delete_account
  ├─► lock club, own books, membership
  ├─► require_settled ─► owner_cannot_leave | open_loans | keeps_club_book
  ├─► leave:  own books packed, name kept, status left
  ├─► delete: own books removed, name and number gone, login deleted
  └─► only member ─► waiting people rejected, the code stops working
```

## Blast Radius

| Change | What breaks |
|---|---|
| Skipping a table when deleting | Personal data stays behind. |
| Changing the lock order | A handover could start while the person leaves. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_leave_and_delete.sql` | **new** | The check and both functions |
| `supabase/tests/leaving.test.sql` | **new** | Each reason, each effect |
| `supabase/tests/races/` | from [4] | Leaving during a handover |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: The spike's result is written in the pull request: whether a function may delete from `auth.users`.
- [ ] AC2: Leaving and deletion are refused for each reason in the table above, and the app names the books. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC3: After leaving, the person cannot read anything in the old club, including by calling the API directly. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC4: When a lone owner leaves, the code stops working and nobody stays pending. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC5: After deletion, the name, username, number and login are gone, the member's own books no longer appear in browsing, and history shows "Former member". ([accounts](/.claude/context/features/accounts.md))
- [ ] AC6: A paused person can leave, and is told which books are open.
- [ ] AC7: Nobody can be approved into a club while its last member leaves.
- [ ] AC8: Open requests are closed, offers withdrawn, and hosted future meetups cancelled with their guests told.
- [ ] AC9: A lost club book in the person's name moves to the club's owner.
- [ ] AC10: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC11: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC12: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Spike**: Try the deletion locally. If it is refused, stop and report.
- **Database**: Write the check, then both functions.
- **Tests**: After deletion, search every table for the person's name, username and number.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Whether Sign in with Apple tokens must be revoked on deletion. TBD — needs validation via Apple's account deletion guidance. It would need an Edge Function.
- [ ] A free-text note may still name someone who left. Built as: accepted, because only the people involved and admins read it.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The database may not delete a login | Medium | High | An Edge Function for the last step, after Adam agrees. |

---
*Status: READY — ticket [40]*
