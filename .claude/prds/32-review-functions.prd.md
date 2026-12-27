# [32]: Review functions

**Roadmap ticket:** [DB10](/.claude/context/roadmap.md#tickets)  
**Depends on:** [5] Books and lending tables

Lets a reader rate a book after returning it, from one to five stars, with a comment if they like. They can change or delete their review later, and an admin can remove one that breaks the club's rules.

Reviews are about books. Nobody can rate a borrower or a lender.

## Read first

| File | Read | For |
|---|---|---|
| [reviews.md](/.claude/context/features/reviews.md) | Whole file | Rules and codes |
| [data-model.md](/.claude/context/data-model.md) | "Notes, extensions and reviews" | Columns |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Tests and CI" | Conventions |

## Summary

Adds two functions with their checks.

## Users

- **Primary**: Someone who has returned a book.
- **Not for**: Anyone whose loan ended another way, or is still open.

## Scope

**MVP**
- The two functions listed under [Functions](#functions).

**Out of scope**
- Ratings of people: not in version 1.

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

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md).

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D22 | Reviews | Stars and comment on the book after return | See [decisions](/.claude/context/decisions.md) | User |

## Overview

1. **The loan is the key.** One review per loan needs no extra rule, and the reader and book come from the loan.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `save_review` | [reviews.md](/.claude/context/features/reviews.md#functions) |
| `delete_review` | [reviews.md](/.claude/context/features/reviews.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Allowing other endings | Someone who lost a book could review it. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_review_functions.sql` | **new** | The functions |
| `supabase/tests/reviews.test.sql` | **new** | Paths and refusals |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: Only the borrower of a returned loan can review it. ([reviews](/.claude/context/features/reviews.md))
- [ ] AC2: Saving twice changes the same review.
- [ ] AC3: Stars outside 1 to 5 and a comment above 1,000 characters are refused.
- [ ] AC4: The author and an admin can delete a review, and nobody else can. An admin cannot change its text.
- [ ] AC5: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC6: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC7: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code.

## Features Catalog

- **Extends**: [reviews](/.claude/context/features/reviews.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: READY — ticket [32]*
