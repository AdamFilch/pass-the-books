# [3]: Supabase client, errors and dates

**Roadmap ticket:** [APP2](/.claude/context/roadmap.md#tickets)  
**Depends on:** [1] Clubs and people tables

Connects the app to its database and sets the rules every later screen relies on: how data is fetched and refreshed, how a refused action becomes a sentence a member understands, and how "today" is worked out in the club's time zone.

Members see nothing new. The ticket exists so that no screen has to invent its own error handling or date arithmetic.

## Read first

| File | Read | For |
|---|---|---|
| [app.md](/.claude/context/app.md) | "Folders", "Data fetching", "Refused actions", "Types", "Tests" | All rules built here |
| [tech-stack.md](/.claude/context/tech-stack.md) | "Packages to add", "Settings", "Security basics" | Packages and environment variables |
| [design.md](/.claude/context/design.md) | "Words", "States every screen handles" | Date formats and the general messages |
| [backend.md](/.claude/context/backend.md) | "Functions" | How a refusal is raised |

## Summary

Adds the Supabase client with a stored session, the TanStack Query client with one refresh rule, the error texts, the club date helpers and `.env.example`. No screen changes.

## Users

- **Primary**: The developer of every screen ticket.
- **Not for**: Members directly. They notice it only through clear messages.

## Scope

**MVP**
- `lib/supabase` typed with the generated types, session in AsyncStorage.
- `lib/query-client` with 30 seconds fresh, one retry for queries, none for actions, and one handler for refused actions.
- `lib/errors` with the full code table.
- `lib/dates` with the club's today, days until due, and the short, sentence and planning formats.
- `.env.example`.

**Out of scope**
- `useMe` and the status gate: [12].
- Showing a toast: [7] builds the component, and [12] connects it to the handler.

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

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D41 | Time zone | One club time zone for all due dates and reminders | See [decisions](/.claude/context/decisions.md) | User |
| D47 | Repository | Public on GitHub, including these documents | See [decisions](/.claude/context/decisions.md) | User |
| A3 | Architecture | The app has **no write permission on any table** | One rule to test, one error path, and no way around a check | Claude — straightforward |
| A6 | Architecture | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection | Claude — straightforward |
| P1 | Refresh rule | After any action, refused or not, every active query is marked stale | One rule in one place, as `app.md` sets out | Claude — straightforward |

## Overview

1. **Database text never reaches the screen.** Unknown failures show "That did not work. Try again.", so an internal message cannot leak.

## End-to-End Flow

```
action called
  ├─► no network ─────────► offline text
  ├─► P0001, known code ──► its text, filled from detail
  └─► anything else ──────► general text
  then ─► every active query is marked stale
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing an error code in the database | The text table here, and any form that handles that code itself. |
| Changing the refresh rule | Every screen's data after an action. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/lib/supabase.ts` | **new** | The one client |
| `src/lib/query-client.ts` | **new** | Query settings and the action handler |
| `src/lib/errors.ts` | **new** | Code to text |
| `src/lib/dates.ts` | **new** | Club dates and formats |
| `src/app/_layout.tsx` | exists | Wraps the app in the query provider |
| `.env.example` | **new** | The two public settings, without values |

## Acceptance Criteria

- [x] AC1: Every code in the Refused actions table returns its text, with names and numbers filled in from `detail`.
- [x] AC2: No network returns the offline text, and an unknown code returns the general text.
- [x] AC3: "Today" is right for a club whose date differs from the phone's, in both directions.
- [x] AC4: Dates print as "30 Dec", "30 December" and "Wednesday 30 December", and times as "3:00 pm".
- [x] AC5: After an action, only queries on screen are fetched again.
- [x] AC6: The app starts with the two variables from `.env.example` set to the local project, and no key is committed.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Packages**: Add `@supabase/supabase-js`, `@tanstack/react-query` and `@react-native-async-storage/async-storage`.
- **Tests**: Jest for errors and dates.

## Features Catalog

- Groundwork. No feature file changes.

## Open Questions

- [ ] Whether Hermes supports the `timeZone` option of `Intl.DateTimeFormat` on both platforms. TBD — needs validation via a test on both platforms. If it does not, choose a replacement before [19] shows due dates.

---
*Status: PARTIAL — PR #PRNUM*

## Implementation Status
| AC | Status | Evidence / notes |
|---|---|---|
| AC1 | ✅ done | `errors-test.ts` covers every code in the table |
| AC2 | ✅ done | `errors-test.ts`; on the iPhone simulator an unreachable server gave the offline text and a refused read gave the general text |
| AC3 | ✅ done | `dates-test.ts` with the phone ahead of and behind the club; the same results in the running iPhone app |
| AC4 | ✅ done | `dates-test.ts` and Hermes output on the iPhone simulator |
| AC5 | ✅ done | `query-client-test.ts`, and a run in the iPhone app |
| AC6 | ✅ done | Started against the local project with a git-ignored `.env`; no key in the diff |
| AC7 | ⚠️ unverified | The four commands pass and the iPhone simulator was checked. No Android emulator: there is no Android SDK on this Mac |

### Needs attention
- Check the app and every `lib/dates.ts` function on an Android emulator, including the `timeZone` option under Hermes.
