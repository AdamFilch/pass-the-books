# [4]: Database checks in CI

**Roadmap ticket:** [DB2](/.claude/context/roadmap.md#tickets)  
**Depends on:** [1] Clubs and people tables

Adds the two checks that the prepared `api-security` job is missing. The first fails when the generated TypeScript types do not match the migrations. The second runs actions at the same moment in two sessions, and fails unless exactly one of them wins.

The second check is the only way to prove rules such as "one open loan per book", because ordinary database tests run in a single session.

## Read first

| File | Read | For |
|---|---|---|
| [backend.md](/.claude/context/backend.md) | "Limits and simultaneous actions", "Tests and CI" | The cases, and what is missing from the job |
| [app.md](/.claude/context/app.md) | "Types" | The command that generates the types |

## Summary

Extends the `api-security` job and adds a small shell script that runs pairs of actions in parallel. It starts with one case. Each later function ticket adds its own.

## Users

- **Primary**: The developer and reviewer of every database ticket.
- **Not for**: Members, who never see it.

## Scope

**MVP**
- A CI step that regenerates the types and fails on a difference.
- `supabase/tests/races.sh`, which runs one file per case in two parallel `psql` sessions and checks that exactly one succeeds.
- The first case: one person asking to be in two clubs at once.

**Out of scope**
- Cases for functions that do not exist yet: [11], [17], [25], [38] and [40] add them with their functions.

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
9. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D51 | Sensitive files | PRs touching workflows, `supabase/`, secret-scan config, or Claude settings and hooks wait for Adam | See [decisions](/.claude/context/decisions.md) | User |
| D52 | API security checks | Access-rule tests, database lint, Supabase security advisors and CodeQL. No OWASP ZAP scan | See [decisions](/.claude/context/decisions.md) | User |
| P1 | One script, one file for each case | A case is a pair of SQL files, not new shell code | Five later tickets add cases side by side without editing the same lines | Claude — straightforward |

## Overview

1. **Exactly one winner.** A test that only checks for an error would also pass when both sides fail.

## Blast Radius

| Change | What breaks |
|---|---|
| Renaming the script or its folder | The CI step, and the later tickets that add cases. |

## File Reference

| File | State | Role |
|---|---|---|
| `.github/workflows/ci.yml` | exists | Two new steps in `api-security` |
| `supabase/tests/races.sh` | **new** | Runs the cases |
| `supabase/tests/races/` | **new** | One folder for each case |

## Acceptance Criteria

- [x] AC1: A pull request with a migration but without regenerated types fails.
- [x] AC2: The two-clubs case passes, and it fails when the unique index is removed.
- [x] AC3: The script exits with an error when both sessions succeed, and when both fail.
- [x] AC4: The workflow and script linters in CI pass.
- [x] AC5: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [x] AC6: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **CI**: Add both steps after `supabase test db`.
- **Script**: Use only `bash` and `psql`.

## Features Catalog

- Groundwork. No feature file changes.

## Open Questions

- [x] Who edits `ci.yml`? Adam approved the `developer` agent editing it for this ticket, limited to the two new steps in `api-security` and adding `supabase/tests/*.sh` to the `shellcheck` step. The pull request gets the `needs human` label and Adam merges it.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The `developer` agent may not edit CI workflows | High | Medium | Adam approves this edit first, or makes it. The pull request gets the `needs human` label in any case. |

---
*Status: READY — ticket [4]*
