# [17]: Book functions

**Roadmap ticket:** [DB6](/.claude/context/roadmap.md#tickets)  
**Depends on:** [4] Database checks in CI, [5] Books and lending tables, [6] Notification and meetup tables

Adds the functions for putting a book on the shelf, correcting it, taking it off, and listing a lost one again. Each book gets the next number on its checkout card, without gaps or repeats, and a club can never go over its book limit.

It also covers "Tell me when it is back", the switch a member uses on a book that is out.

## Read first

| File | Read | For |
|---|---|---|
| [books.md](/.claude/context/features/books.md) | Whole file | Checks, codes and covers |
| [loans.md](/.claude/context/features/loans.md) | "Lost or damaged books", "Functions" | `relist_book` |
| [requests.md](/.claude/context/features/requests.md) | "Functions" | `set_book_alert` |
| [backend.md](/.claude/context/backend.md) | "Permissions", "Functions", "Limits and simultaneous actions", "Tests and CI" | Function conventions, locks and tests |
| [data-model.md](/.claude/context/data-model.md) | "Books" | Columns |

## Summary

Adds five functions with their checks. The club row is locked while a number is taken and the books are counted, so two people adding the last book cannot both succeed.

## Users

- **Primary**: Members who lend their own books, and admins who manage the club's.
- **Not for**: Keepers. They may change only the cover, cloth and loan period of a club book.

## Scope

**MVP**
- The five functions listed under [Functions](#functions).
- A race case for the 101st book.

**Out of scope**
- Offering a book to the club: [33].
- Books that travel with their owner: [41].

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

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D8 | Book entry | Manual, with author, genre, condition, language | See [decisions](/.claude/context/decisions.md) | User |
| D15 | Loan period | Set per book by the lender, default 14 days | See [decisions](/.claude/context/decisions.md) | User |
| D25 | Donations | Member offers, admin accepts and picks a keeper | See [decisions](/.claude/context/decisions.md) | User |
| D36 | Copies | One record per physical book | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| D42 | Genres | Fixed list: Fiction, Fantasy and Sci-Fi, Mystery and Thriller, Romance, Biography, History, Self-Help, Business, Children and Young Adult, Comics, Religion, Other | See [decisions](/.claude/context/decisions.md) | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | See [decisions](/.claude/context/decisions.md) | User |
| D59 | Covers | Looked up, or a plain binding. No book photo and no condition field. Replaces D9 and changes D8 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| F2 | Detail | A lost book is removed from browsing and can be listed again. A damaged book stays listed | Filled in while writing the documents | Claude — straightforward |
| F8 | Detail | The member limit counts approved and paused people. The book limit counts listed books, not lost or removed ones | Filled in while writing the documents | Claude — straightforward |
| F9 | Detail | The keeper of a club book can change its cover and loan period only | Filled in while writing the documents | Claude — straightforward |
| F12 | Detail | A keeper needs a WhatsApp number | Filled in while writing the documents | Claude — straightforward |
| P1 | Language is tidied when saved | Trimmed, first letter in capitals | "english" and "English" would otherwise become two filters | Claude — straightforward |

## Overview

1. **One update does two jobs.** Raising `next_card_no` both takes the number and locks the club row, so the count that follows is safe. A failed save rolls the number back.

## Functions

The linked tables hold each signature, check, effect and refusal code. They are the contract for the app, so change them there first if one has to differ.

| New function | Contract |
|---|---|
| `add_book` | [books.md](/.claude/context/features/books.md#functions) |
| `edit_book` | [books.md](/.claude/context/features/books.md#functions) |
| `remove_book` | [books.md](/.claude/context/features/books.md#functions) |
| `relist_book` | [loans.md](/.claude/context/features/loans.md#functions) |
| `set_book_alert` | [requests.md](/.claude/context/features/requests.md#functions) |

## Blast Radius

| Change | What breaks |
|---|---|
| Counting removed or lost books | Clubs reach their limit too early. |
| Changing the arguments of `add_book` | Installed builds can no longer add books. |

## File Reference

| File | State | Role |
|---|---|---|
| `supabase/migrations/*_books_functions.sql` | **new** | The functions |
| `supabase/tests/books.test.sql` | **new** | Paths and refusals |
| `supabase/tests/races/` | from [4] | The 101st book |
| `src/lib/database.types.ts` | from [1] | Regenerated |

## Acceptance Criteria

- [ ] AC1: A book cannot be saved without every required field. ([books](/.claude/context/features/books.md))
- [ ] AC2: A book cannot be added past the club's limit. ([books](/.claude/context/features/books.md))
- [ ] AC3: Only the owner can edit or remove a member-owned book. The keeper can edit a club book's cover and loan period, and admins can edit everything or remove it. ([books](/.claude/context/features/books.md))
- [ ] AC4: A new book gets the next checkout card number in the club, and the number never changes or repeats. ([library](/.claude/design/specs/library.md))
- [ ] AC5: A book cannot be added past the club's limit, including by two people at the same moment. ([library](/.claude/design/specs/library.md))
- [ ] AC6: A 31st member and a 101st book are refused in a free club, including at the same moment. ([club-desk](/.claude/design/specs/club-desk.md))
- [ ] AC7: Removing a book closes its open requests, withdraws an offer, cancels a keeper change and is refused during an open loan.
- [ ] AC8: An address outside the allowed image hosts is refused.
- [ ] AC9: Listing a lost book again tells the people who asked, and is refused when the library is full.
- [ ] AC10: Every function here has a test for each allowed path, each refusal code and each person who is notified. Signed-out people are refused, and nobody can act in a club they do not belong to.
- [ ] AC11: `supabase db reset`, `supabase test db` and `supabase db lint` succeed, and `src/lib/database.types.ts` matches the migrations.
- [ ] AC12: `npm run lint`, `npm run typecheck` and `npm test` pass.

## Required Changes

- **Database**: Write and grant the functions.
- **Tests**: pgTAP for each path and code, plus the race case.

## Features Catalog

- **Extends**: [books](/.claude/context/features/books.md), [loans](/.claude/context/features/loans.md), [requests](/.claude/context/features/requests.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Is language free text or a fixed list? Built as: free text, tidied.

---
*Status: READY — ticket [17]*
