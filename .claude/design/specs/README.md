# Design specs

Specs for the whole-app redesign. Shared colours, type, components, states and wording are in [design.md](../../context/design.md).

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), 119 frames ([source](../mockups/pass-the-books-redesign/index.html))

| Spec | Covers | Mockup board groups |
|---|---|---|
| [joining.md](joining.md) | Sign in, sign up, reset, find or start a club, library card, waiting, welcome, bring your books, not approved, paused | Joining |
| [explore.md](explore.md) | Explore, Needs you, notifications, meetups, club notice, approving members | Explore; Explore loading, offline and large text |
| [library.md](library.md) | Shelves, search, filter, Mine, adding and editing a book | Library; Adding a book; Library loading, offline and large text |
| [book.md](book.md) | Book page, checkout card, requests, handover, return, extension, lost or damaged, reviews | The checkout card; Book page; Sheets |
| [profile.md](profile.md) | Profile, edit, notification settings, leaving a club, account deletion, other members | Profile |
| [club-desk.md](club-desk.md) | Members, admin slots, changing the owner, club code, loans, club books, offers, borrow limit, limits, subscription | Owner and admin |

## Where the specs differ from the mockup

| Topic | Mockup | Spec | Why |
|---|---|---|---|
| Subscription | A Subscribe button and sheet | Designed, but not shown in version 1 | D55 |
| Member and book limits | No screens | "The club is full" and "The library is full" sheets | D56 |
| Lost books | Still on the community shelves | Hidden from everyone except the lender, admins and the borrower who had it | [loans](../../context/features/loans.md): a lost book is removed from browsing |
| Keeper of a club book | Can remove the book | Can edit the cover and loan period only | [books](../../context/features/books.md): only an admin removes a club book |
| New password and "check your email" | Missing | Added | Sign-up and reset cannot work without them |
| Notification wording | Three toasts say "alert" | "notification" | Matches the rest of the mockup |
| Share code | Copies the code | Opens the phone's share sheet | A web page cannot open it |

## Roles

| Role | Adds |
|---|---|
| Member | Everything in the app except the club desk |
| Admin | Approve and pause members, manage books and loans, set the borrow limit, post notices, remove reviews and meetups. Free clubs have 3 admin slots |
| Owner | Everything an admin can do, plus giving and taking admin slots, pausing admins and making someone else the owner. One per club, and not counted in the slots |

"Lender" means the owner of a member's book, or the keeper of a club book.
