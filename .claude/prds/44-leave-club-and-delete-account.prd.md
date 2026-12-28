# [44]: Leave club and delete account

**Roadmap ticket:** [APP24](/.claude/context/roadmap.md#tickets)  
**Depends on:** [14] Join a club, [40] Leave and delete functions, [42] Profile and members

Gives members the way out, at the bottom of Profile. Both screens first show what still has to happen: each book to return, get back or pass on, by name. Once the list is empty, they explain what is kept and what is lost, and ask one last time.

After leaving, a person is still signed in and can enter another club's code. After deleting, they are signed out for good.

## Read first

| File | Read | For |
|---|---|---|
| [profile.md](/.claude/design/specs/profile.md) | "3. Flow", "4. Screens", "8. Accessibility" | The list, both screens and copy |
| [accounts.md](/.claude/context/features/accounts.md) | "Leaving and deleting", "Edge cases" | Rules |
| [app.md](/.claude/context/app.md) | "The status gate", "Reads", "Refused actions" | Leaving from both sides of the gate |
| [joining.md](/.claude/design/specs/joining.md) | "4. Screens" | The Paused screen |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts and wording |

## Summary

Builds both screens around one shared list, on the functions of [40].

## Users

- **Primary**: Members who move to another club or stop.
- **Not for**: People who only want a break. Turning notifications off is enough.

## Scope

**MVP**
- The blocked list, shared by both screens.
- Leave club, also for a paused person.
- Delete account.
- The words for an only member, whose club closes.

**Out of scope**
- Choosing a new owner: [45] connects the row.
- Deleting from the screens before the tabs: an open question.
- Bringing books to the next club: [47].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Functions used](#functions-used)
3. [Routes](#routes)
4. [End-to-End Flow](#end-to-end-flow)
5. [Blast Radius](#blast-radius)
6. [File Reference](#file-reference)
7. [Acceptance Criteria](#acceptance-criteria)
8. [Required Changes](#required-changes)
9. [Features Catalog](#features-catalog)
10. [Open Questions](#open-questions)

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
| F17 | Detail | A handover awaiting confirmation blocks leaving and deleting, like a loan does | Filled in while writing the documents | Claude — straightforward |
| F18 | Detail | Leaving closes the person's open requests, withdraws their book offers and cancels future meetups they host | Filled in while writing the documents | Claude — straightforward |
| F20 | Detail | A paused person can leave once their books are settled. Coming back needs approval again | Filled in while writing the documents | Claude — straightforward |
| F21 | Detail | After leaving, history in the old club keeps the person's name. Only deletion changes it to "Former member" | Filled in while writing the documents | Claude — straightforward |
| P1 | How a paused person sees the list | Their Leave button is enabled, and the list is filled from the refusal's `detail` | They cannot read books through the API, so the app cannot build the list beforehand | Claude — straightforward |

## Functions used

The app calls these and adds none.

| Function | Contract | Built in |
|---|---|---|
| `leave_club` | [accounts.md](/.claude/context/features/accounts.md#functions) | [40] |
| `delete_account` | [accounts.md](/.claude/context/features/accounts.md#functions) | [40] |

## Routes

New in this ticket: `leave-club`, `delete-account`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
Leave club ─┬─► something open ─► list, button disabled
            └─► nothing open ─► what happens ─► Leave Pass The Story? ─► Find your club
Delete account ─► the same list ─► Delete your account? ─► Sign in
```

## Blast Radius

| Change | What breaks |
|---|---|
| Keeping cached data after leaving | The old club's books stay visible until a restart. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(app)/(tabs)/profile.tsx` | from [42] | Two rows in danger |
| `src/app/leave-club.tsx` | **new** | Reachable when paused |
| `src/app/(app)/delete-account.tsx` | **new** | Members only |
| `src/components/blocked-list.tsx` | **new** | Shared by both |
| `src/app/status.tsx` | from [14] | Leave club on Paused |
| `src/data/me.ts` | from [12] | The two calls |

## Acceptance Criteria

- [ ] AC1: Leaving and deletion are blocked for each of the listed reasons and name the books. ([profile](/.claude/design/specs/profile.md))
- [ ] AC2: After leaving, the person is on Find your club, still signed in, and their books are off the old club's shelves. ([profile](/.claude/design/specs/profile.md))
- [ ] AC3: After deletion the person is signed out, their books leave the shelves and their history reads "Former member". ([profile](/.claude/design/specs/profile.md))
- [ ] AC4: Leaving and deletion are refused for each reason in the table above, and the app names the books. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC5: Each kind of open book shows its own text, and tapping a row opens the book. For a paused person rows do not open.
- [ ] AC6: An only member reads that the club closes, and the toast says so.
- [ ] AC7: If something opened in the meantime, the refusal refreshes the list.
- [ ] AC8: "Delete for good" is not the first focused button.
- [ ] AC9: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC10: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Both screens and the shared list.
- **Tests**: Jest for each row's text.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Should people without a club, and waiting, rejected or paused people, be able to delete their account? Built as: no link. TBD — needs validation via Apple's guideline 5.1.1, before the first TestFlight build.
- [ ] The list for a paused person is a detail filled in here. Adam can overturn it.

---
*Status: READY — ticket [44]*
