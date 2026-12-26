# Product context

Decision numbers (D1, D2 and so on) refer to [decisions.md](decisions.md).

## Problem

Pass The Story (PTS) runs a community bookshelf. Members borrow a book, read it for a fixed period and return it. The team stores every book itself, which causes two problems:

- Storage does not scale. Thousands of books would need a dedicated space.
- Tracking does not scale. It is hard to know which books exist, who has them and when they are due back.

## Solution

Pass The Books is an app for Android and iPhone where books stay with the people who own or look after them. Members list books, find books to borrow, connect on WhatsApp to arrange the exchange, and confirm each handover in the app. The app is the shared record of where every book is.

## Audience

Members of the PTS community, with fewer than 200 expected in the first year (D4). The app is in English (D30).

## Roles

| Role | Who | What they can do |
|---|---|---|
| Pending | Has signed up, not yet approved | Sees only a waiting screen and their own profile |
| Member | Approved by an admin | Browse, list, request, borrow, lend, review, offer donations |
| Keeper | A member who stores a club-owned book | Acts as the lender for that book |
| Admin | PTS team, up to 3 in a free club | Everything a member can do, plus approve and pause members, manage club books, keepers and donations, close stuck loans, set the borrow limit and post the club notice |
| Owner | One person per club | Everything an admin can do, plus give and take admin slots |

"Lender" means the owner of a member-owned book, or the keeper of a club-owned book.

## Version 1 goals

1. Every shared book has a visible owner, holder and status.
2. Members can lend their own books without giving them to the club.
3. A borrower knows whether a book is available without asking the lender.
4. The club can spread its own books across members' homes and still know where each one is.

## Version 1 scope

1. Sign-up, admin approval, profile, account deletion
2. Add, edit and remove a book
3. Browse, search and filter
4. WhatsApp connection requests
5. Handover, loan, extension and return
6. My Books
7. Book history and reviews
8. Lost or damaged books
9. Club books: keeper changes and donations
10. Push notifications and an in-app list
11. Club desk for the owner and admins
12. Meetups that any member can host or join
13. One club notice
14. Limits on admins, members and books (D56)

Details are in [features.md](features.md).

## Not in version 1

- In-app chat. WhatsApp covers it.
- Location, distance or area filters (D26)
- Payments, deposits or fines
- Barcode scanning
- Ratings of borrowers or lenders
- An ordered waitlist
- Translations
- A separate admin website
- Public App Store and Google Play listings (D31)
- Groups
- The club subscription and store payments (D55)
- Creating or choosing a club. There is one club, but the database is ready for more (D57)
- Book photos, book condition and profile photos (D59, D60)

## Roadmap

| Version | Focus |
|---|---|
| 1 | Book lending, simple meetups and a club notice |
| 2 | Club subscription, and more than one club |
| 3 | Groups with their own members and outings, so the PTS team does not have to plan every outing |

## Proposed success measures

These are suggestions for the team to confirm after the private test begins.

- At least half of approved members have listed or borrowed a book within two months.
- Most loans are closed by the lender rather than by an admin.
- The PTS team can say where every club-owned book is from the app alone.

## Look and feel

A warm community bookshelf: cosy, friendly and led by book covers, like a neighbourhood library. Version 1 has a light theme only. The design system is in [design.md](design.md) and the screens are in the [design specs](../design/specs/README.md).

## Risks

| Risk | How version 1 handles it |
|---|---|
| Members do not record handovers, so the data becomes wrong | Few taps, reminders, and an admin who can close stuck loans |
| A book is lost or damaged | The lender records it with a note, and the people involved settle it privately |
| WhatsApp numbers are misused | Admin approval, and numbers are shared only after a request is accepted. A number already seen cannot be taken back |
| Some members dislike others seeing what they borrow | The app states before the first request that approved members can see borrowing history (D23) |
| Borrowers request a book held far away, because the app shows no location | Members ask on WhatsApp before agreeing. Revisit if it happens often |
| Test builds expire and members lose access | Regular new builds. See [tech-stack.md](tech-stack.md) |
