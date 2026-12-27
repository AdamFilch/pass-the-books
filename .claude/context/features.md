# Features

The index of version 1 features. Open only the files your ticket touches. "Lender" means the owner of a member-owned book, or the keeper of a club-owned book.

| Feature | Status | Covers | Screens | Tickets |
|---|---|---|---|---|
| [Accounts](features/accounts.md) | Not built | Sign-in, joining by code, starting and leaving a club, books that follow, profile, account deletion | [joining](../design/specs/joining.md), [profile](../design/specs/profile.md) | DB1, DB5, DB16, DB17, APP6, APP7, APP8, APP9, APP13, APP16, APP23, APP24, APP29, APP30 |
| [Books](features/books.md) | Not built | Add, edit and remove a book, cover lookup | [library](../design/specs/library.md) | DB6, DB17, APP13, APP20, APP26, APP30 |
| [Browse](features/browse.md) | Not built | Shelves, search, filters, Mine, Needs you | [library](../design/specs/library.md), [explore](../design/specs/explore.md) | APP10, APP11, APP12, APP21, APP30 |
| [Requests](features/requests.md) | Not built | Asking for a book, sharing numbers, alerts, waiting list count | [book](../design/specs/book.md) | DB3, DB6, DB7, APP16, APP21 |
| [Loans](features/loans.md) | Not built | Handover, limit, extension, return, lost or damaged, stamp moment | [book](../design/specs/book.md) | DB6, DB8, DB9, APP17, APP18, APP21, APP26 |
| [Reviews](features/reviews.md) | Not built | Checkout card history, stars and comments | [book](../design/specs/book.md) | DB10, APP14, APP19 |
| [Club books](features/club-books.md) | Not built | Keepers, keeper changes, donations | [club-desk](../design/specs/club-desk.md), [book](../design/specs/book.md) | DB11, APP20, APP21, APP26 |
| [Club desk](features/club-desk.md) | Not built | Club code, approving and pausing members, admin slots, changing the owner, club limits | [club-desk](../design/specs/club-desk.md), [explore](../design/specs/explore.md) | DB5, DB12, APP25, APP26, APP28 |
| [Meetups](features/meetups.md) | Not built | Meetups and the club notice | [explore](../design/specs/explore.md) | DB4, DB13, APP22 |
| [Notifications](features/notifications.md) | Not built | Every type, push, the hourly job, settings | [explore](../design/specs/explore.md), [profile](../design/specs/profile.md) | DB4, DB5, DB14, DB15, APP15, APP17, APP23 |

Ticket numbers refer to [roadmap.md](roadmap.md). DB2, APP1 to APP5 and APP27 are groundwork and need no feature file.

## Keeping these files up to date

- A new feature gets its own file in `features/` with the headings below, and a row in the table above. Features have names, not numbers.
- Status is **Not built**, **Partial** or **Built**. Keep it the same here and in the feature file.
- Headings: Behaviour, Edge cases, Functions, Notifications, Acceptance criteria, Known gaps. Leave out the ones with no content.
- Each fact lives in one file. Link to tables, access rules and shared app code instead of repeating them.
- Once a feature is built, add the paths of its main code files at the top.

## Later versions

**Version 2, subscription.** One subscription per club raises its limits and allows a custom look.

**Version 3, groups.** Members create and join groups and plan outings within them.

Both need their own planning round before any tables or screens are designed.
