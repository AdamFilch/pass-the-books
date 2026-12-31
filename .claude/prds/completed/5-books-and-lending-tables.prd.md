# [5]: Books and lending tables

**Roadmap ticket:** [DB3](/.claude/context/roadmap.md#tickets)  
**Depends on:** [1] Clubs and people tables

Creates the tables behind the core of the app: books, requests, loans with their notes, extensions and reviews, keeper changes, offers to the club, and "tell me when it is back". It also decides who can see each row, including the one rule that protects WhatsApp numbers.

No function changes this data yet. The ticket is about shape and privacy: what the database refuses to store, and what it refuses to show.

## Read first

| File | Read | For |
|---|---|---|
| [data-model.md](/.claude/context/data-model.md) | "Conventions", "Books", "Lending", "Availability" | Columns, states and indexes |
| [backend.md](/.claude/context/backend.md) | "How a club is kept separate", "Permissions", "Read rules for every table", "Who can see a WhatsApp number", "Tests and CI" | Rules and helpers |
| [requests.md](/.claude/context/features/requests.md) | "Functions" | `open_request_count` |

## Summary

Adds nine tables with their constraints and read rules, `private.can_see_number`, and `open_request_count`. The read rule on `member_contacts` from [1] is widened to use `can_see_number`.

## Users

- **Primary**: Approved members, whose reads these rules filter.
- **Not for**: Pending, rejected and paused people, who read none of it.

## Scope

**MVP**
- The nine tables with links that include `club_id`.
- Unique partial indexes for one open loan, request, extension, keeper change and offer.
- The check that allows only the image hosts of Open Library and Google Books in `cover_url`.
- Read rules for each table, and `can_see_number`.
- Seed data that covers every loan and request state.
- A separate 500-book seed for the measurement in [18].

**Out of scope**
- Functions that write: [17], [24], [25], [31], [32] and [33].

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
10. [Open Questions](#open-questions)
11. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D7 | Club books | Club owns, a member keeps and handles loans | See [decisions](/.claude/context/decisions.md) | User |
| D10 | Requests | WhatsApp connection request; several can be accepted; both numbers shared on acceptance | See [decisions](/.claude/context/decisions.md) | User |
| D11 | Availability | Available until both confirm the handover | See [decisions](/.claude/context/decisions.md) | User |
| D23 | History | All approved members see current and past borrowers | See [decisions](/.claude/context/decisions.md) | User |
| D42 | Genres | Fixed list: Fiction, Fantasy and Sci-Fi, Mystery and Thriller, Romance, Biography, History, Self-Help, Business, Children and Young Adult, Comics, Religion, Other | See [decisions](/.claude/context/decisions.md) | User |
| F2 | Detail | A lost book is removed from browsing and can be listed again. A damaged book stays listed | Filled in while writing the documents | Claude — straightforward |
| F3 | Detail | Notes about loss, damage or an admin's reason are visible only to the people involved and admins, although history itself is open (D23) | Filled in while writing the documents | Claude — straightforward |
| F6 | Detail | Admins can read members' WhatsApp numbers | Filled in while writing the documents | Claude — straightforward |
| F10 | Detail | The borrower who had a lost book can still open its page and read the note | Filled in while writing the documents | Claude — straightforward |
| A7 | Architecture | `lost_at` and `removed_at` are separate columns | A lost book can be seen by some people and relisted. A removed one cannot | Claude — straightforward |
| A8 | Architecture | Cover images are stored as a **link** in one column | A saved copy later only changes what the link points to | Claude — straightforward |
| P1 | The 500-book seed is its own file | `supabase/seeds/many-books.sql`, loaded only on request | Everyday work stays quick, and [18] stays an app-only ticket | Claude — straightforward |

## Overview

1. **Availability is not a column.** A book is available when it is listed and has no active loan. A stored flag could disagree with the loans (D11).
2. **`can_see_number` checks `expires_at` itself.** The number disappears at the exact moment, not when the hourly job runs.
3. **Loan notes are a separate table.** Access rules apply to whole rows, and loans are visible to the whole club while notes are not (F3).

## Data Model

Every column, check and index is in [data-model.md](/.claude/context/data-model.md). Every read rule is in [backend.md](/.claude/context/backend.md#read-rules-for-every-table). All of these tables are **new**:

- `books`
- `keeper_transfers`
- `donations`
- `book_alerts`
- `contact_requests`
- `loans`
- `loan_notes`
- `loan_extensions`
- `reviews`

**Reset needed:** yes, `supabase db reset` on the local database. The online database only ever changes through the same migration.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `open_request_count` | [requests.md](/.claude/context/features/requests.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing `can_see_number` | Phone numbers may be exposed. This is the most sensitive line in the database. |
| Dropping `club_id` from a link | A loan could mix two clubs. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_books_and_lending.sql` | **new** | Tables, rules, helpers |
| `supabase/seed.sql` | from [1] | Books and loans in every state |
| `supabase/seeds/many-books.sql` | **new** | 500 books for measuring |
| `supabase/tests/access.test.sql` | from [1] | A block for each new table |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [x] AC1: A pending person cannot read any book, member or loan, including by calling the API directly. ([accounts](/.claude/context/features/accounts.md))
- [x] AC2: A person in one club cannot read or change anything in another, including by calling the API directly. ([club-desk](/.claude/context/features/club-desk.md))
- [x] AC3: The database refuses a loan between a book and a person of different clubs.
- [x] AC4: A second open loan for one book is refused, and so is a second open request by the same person.
- [x] AC5: A number is readable in each of the four cases of `can_see_number`, and in no other. It stops being readable the moment an accepted request expires.
- [x] AC6: A lost book is readable only by the lender, admins and the person who had it. A removed book is readable by nobody.
- [x] AC7: `loan_notes` are readable only by the lender, the borrower and admins.
- [x] AC8: `open_request_count` returns only a number, and refuses someone from another club.
- [x] AC9: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [x] AC10: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write the migration and replace the `member_contacts` rule.
- **Tests**: Read every table as each role in `backend.md`.

## Features Catalog

- **Extends**: [books](/.claude/context/features/books.md), [requests](/.claude/context/features/requests.md), [loans](/.claude/context/features/loans.md), [reviews](/.claude/context/features/reviews.md), [club-books](/.claude/context/features/club-books.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [x] Which host serves Google Books images: `books.google.com`. The evidence and its limits are in [books](/.claude/context/features/books.md#covers).

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| A mistake in a rule exposes phone numbers | Low | High | Test the four cases and their opposites, from two clubs. |

---
*Status: COMPLETED — PR #PRNUM*
