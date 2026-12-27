# [24]: Request functions

**Roadmap ticket:** [DB7](/.claude/context/roadmap.md#tickets)  
**Depends on:** [5] Books and lending tables, [6] Notification and meetup tables

Adds the functions behind "I'm interested". A member asks for a book, the lender accepts or declines, and the member can take the request back. Accepting shares both WhatsApp numbers and nothing else: the book stays available, and the lender may accept several people.

This is the ticket where phone numbers first become visible to another member, so its tests are as important as its code.

## Read first

| File | Read | For |
|---|---|---|
| [requests.md](/.claude/context/features/requests.md) | Whole file | Rules, codes and notifications |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [data-model.md](/.claude/context/data-model.md) | "Request states" | Allowed changes |
| [notifications.md](/.claude/context/features/notifications.md) | "Types" | Who is told |

## Summary

Adds three functions with their checks and notifications.

## Users

- **Primary**: Members asking for a book, and the lenders who answer.
- **Not for**: Paused members and people in other clubs, who are refused.

## Scope

**MVP**
- The three functions listed under [Functions](#functions).
- Seven days to answer, and seven new days after acceptance.

**Out of scope**
- Closing requests when a loan starts: [25].
- Expiry and reminders: [29].
- "Tell me when it is back": already in [17].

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
9. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D10 | Requests | WhatsApp connection request; several can be accepted; both numbers shared on acceptance | See [decisions](/.claude/context/decisions.md) | User |
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D19 | Stale requests | Expire after 7 days, following a reminder | See [decisions](/.claude/context/decisions.md) | User |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| F1 | Detail | An accepted request expires 7 days after acceptance if no handover starts (extends D19) | Filled in while writing the documents | Claude — straightforward |
| F13 | Detail | A paused member's books stay listed, and requests for them are refused | Filled in while writing the documents | Claude — straightforward |

## Overview

1. **Accepting does not reserve the book.** Several people can be in contact at once, and the first confirmed handover wins (D10, D11).

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `request_book` | [requests.md](/.claude/context/features/requests.md#functions) |
| `answer_request` | [requests.md](/.claude/context/features/requests.md#functions) |
| `cancel_request` | [requests.md](/.claude/context/features/requests.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Setting `expires_at` wrongly | A phone number stays visible too long. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_request_functions.sql` | **new** | The functions |
| `supabase/tests/requests.test.sql` | **new** | Paths, refusals and numbers |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: A number cannot be read before acceptance, including by calling the API directly. ([requests](/.claude/context/features/requests.md))
- [ ] AC2: A lender can have several accepted requests for one book while it stays available. ([requests](/.claude/context/features/requests.md))
- [ ] AC3: A declined requester gets a polite notice and never sees the number. ([requests](/.claude/context/features/requests.md))
- [ ] AC4: A request is refused for each documented reason, including a paused lender and a book on loan.
- [ ] AC5: A request that expired can no longer be accepted, even before the hourly job has run.
- [ ] AC6: Cancelling is refused while a handover to that person is waiting.
- [ ] AC7: The lender is notified of a request, and the requester of the answer.
- [ ] AC8: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC9: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC10: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions. `backend.md` already shows `cancel_request`.
- **Tests**: pgTAP, reading `member_contacts` before and after each step.

## Features Catalog

- **Extends**: [requests](/.claude/context/features/requests.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| A number is visible to the wrong person | Low | High | Test as requester, lender, another member, an admin and a member of the second club. |

---
*Status: READY — ticket [24]*
