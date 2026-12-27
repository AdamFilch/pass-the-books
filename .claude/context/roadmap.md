# Roadmap for version 1

What has to be set up by hand, and the suggested tickets in build order. Later versions are in [product.md](product.md#roadmap).

## Needed from Adam

| Item | Blocks |
|---|---|
| Live Supabase project | First release |
| A mail service and a sender domain for sign-up and reset emails. `TBD, needs validation via Supabase's Auth email documentation` whether the built-in service can send to members at all | Email sign-up outside development |
| Apple and Google sign-in set up in both consoles and in Supabase | Apple and Google sign-in |
| Expo project, Apple push key, Android push credentials | Push and builds |

Adam starts Pass The Story in the app, which makes him its owner. Nothing is set by hand in Supabase, except a club's own limits if they must be raised.

## Tickets

"DB" tickets touch `supabase/` or `.github/` and are merged by hand (D51). Each ticket carries its own tests. All tables come before the functions, so function tickets do not rewrite each other and can run side by side. [features.md](features.md) shows which feature files each ticket needs.

The PRD column gives the number of the written ticket in `.claude/prds/`, or in its `completed/` folder once it is done. PRD numbers follow a build order in which nothing needs a higher number.

When one screen links to another that does not exist yet, the later of the two tickets adds the link.

### Database

| # | PRD | Ticket | Needs | Alongside |
|---|---|---|---|---|
| DB1 | 1 | Supabase project folder, `private` schema, default permissions, `clubs`, `profiles`, `member_contacts`, `memberships`, read rules, one club at a time, `join_code`, two-club test data, generated types | | APP1, APP2 |
| DB2 | 4 | CI: type check against migrations, and the simultaneous-action script | DB1 | DB3, DB4 |
| DB3 | 5 | Tables and read rules for books and lending, with `can_see_number` and `open_request_count` | DB1 | DB2 |
| DB4 | 6 | Tables and read rules for notifications, push tokens, meetups and notice, with `private.notify`, and the functions for reading notifications, push tokens and notification settings | DB1, DB3 | DB2 |
| DB5 | 11 | Club code, joining, starting a club and profile functions, with the member limit | DB2, DB3, DB4 | DB6 to DB14 |
| DB6 | 17 | Book functions: add, edit, remove, relist, alerts. Card number and book limit | DB2, DB3, DB4 | DB5, DB7 to DB14 |
| DB7 | 24 | Request functions | DB3, DB4 | Same |
| DB8 | 25 | Handover and return functions, with the borrow limit | DB2, DB3, DB4 | Same |
| DB9 | 31 | Extension, lost or damaged, admin close | DB3, DB4 | Same |
| DB10 | 32 | Review functions | DB3 | Same |
| DB11 | 33 | Keeper change and offer functions | DB3, DB4 | Same |
| DB12 | 38 | Admin slots, changing the owner, pause, borrow limit, new club code | DB2, DB3, DB4 | Same |
| DB13 | 39 | Meetup and notice functions | DB4 | Same |
| DB14 | 29 | Hourly job | DB3, DB4 | Same |
| DB15 | 30 | Push from Postgres. **Spike first**, with the token of one test phone. The full check follows APP15 | DB4, APP27 | DB5 to DB14 |
| DB16 | 40 | Settle check, leaving a club, account deletion. **Spike first**, locally | DB2, DB3, DB4, DB8 | DB5 to DB7, DB9 to DB14 |
| DB17 | 41 | Packed books: `my_packed_books`, `shelve_books` | DB5, DB6, DB16 | DB7 to DB14 |

### App

| # | PRD | Ticket | Needs | Alongside |
|---|---|---|---|---|
| APP1 | 2 | Colours, type and fonts from `design.md`, light only | | DB1 |
| APP2 | 3 | Supabase client, query client, error texts, club dates, `.env.example` | DB1 | APP1 |
| APP3 | 7 | Base components: buttons, fields, headers, dock, sheet, toast, lists, empty state | APP1 | APP2 |
| APP4 | 8 | Book components: cover, shelf, book row, library card, avatar | APP1 | APP3 |
| APP5 | 9 | Checkout card, stamp and stars | APP1 | APP3, APP4 |
| APP6 | 12 | Route skeleton, tab bar and status gate | APP2, APP3, DB5 | |
| APP7 | 13 | Email sign-in, sign-up, reset and new password | APP6 | APP8, APP10 |
| APP8 | 14 | Find your club, library card, status screens and Welcome | APP4, APP6 | APP7 |
| APP9 | 16 | Apple and Google sign-in | APP7, APP27 | |
| APP10 | 18 | Books and members queries, `book-state`, shelves and search as pure functions. **Measure with 500 books** | APP2, DB3 | APP7, APP8 |
| APP11 | 19 | Library shelves, Mine, A to Z index | APP4, APP6, APP10 | APP12 to APP20 |
| APP12 | 22 | Search, glow and filters | APP11 | |
| APP13 | 20 | Add and edit a book, with cover lookup and the "Add your WhatsApp number" sheet | APP4, APP5, APP6, APP10, DB5, DB6 | APP11, APP14, APP15 |
| APP14 | 21 | Book page, checkout card sheet and reviews list, without actions | APP4, APP5, APP6, APP10 | APP11, APP13 |
| APP15 | 26 | Notifications list, phone permission, token, opening from a tap | APP6, APP8, APP14, APP27, DB4, DB5 | APP11 to APP13 |
| APP16 | 27 | Request and message sheets. Reuses the number sheet from APP13 | APP13, APP14, DB7 | APP11, APP15 |
| APP17 | 28 | Handover, return and stamp moments | APP15, APP16, DB8 | |
| APP18 | 34 | Extension, lost or damaged, relist | APP17, DB6, DB9 | APP19 |
| APP19 | 35 | Write, edit and delete a review | APP14, APP17, DB10 | APP18 |
| APP20 | 36 | Remove a book, and offer it to the club | APP14, DB6, DB11 | APP18, APP19 |
| APP21 | 37 | Explore: Needs you and Waiting on others | APP17, APP18, APP28, DB11 | APP23 |
| APP22 | 43 | Meetups and club notice | APP6, APP10, APP15, APP21, APP28, DB13 | APP23 to APP26 |
| APP23 | 42 | Profile, edit profile, notification settings, another member | APP4, APP6, APP8, APP10, DB4, DB5 | APP11 to APP21 |
| APP24 | 44 | Leave club and Delete account, with one blocked list | APP8, APP23, DB16 | |
| APP25 | 45 | Club desk: members, admin slots, Make owner and the club code | APP10, APP23, APP24, APP28, DB12 | APP22 |
| APP26 | 46 | Club desk: loans, club books, offers, borrow limit | APP13, APP23, APP25, DB9, DB11, DB12 | APP22 |
| APP27 | 10 | EAS builds and over-the-air updates. Do it early: push and Apple sign-in need the app's own build on a phone. `TBD, needs validation via the Expo SDK 57 docs` for exactly what Expo Go still supports | APP2 | APP3 to APP8 |
| APP28 | 23 | Explore: At the door, with approve and decline | APP6, APP10, DB5 | APP11 to APP20 |
| APP29 | 15 | Start a club and Your club is open | APP8, DB5 | APP9 to APP28 |
| APP30 | 47 | Bring your books, and Not on a shelf in Mine | APP8, APP11, APP13, APP29, DB17 | APP12, APP14 to APP28 |

**Shortest path to something usable:** DB1 to DB8, APP1 to APP8, APP10, APP11, APP13 to APP17, and APP27 to APP29. That is a club that can start, join, list, request, hand over and return, with every open step on the book page.

```
DB1 ─► DB2, DB3 ─► DB4 ─► DB5 … DB16 (parallel) ─► DB17
  └─► APP2 ─► APP27 ─► DB15, APP9, APP15
        └───► APP6 ─► APP7, APP8
APP1 ─► APP3, APP4, APP5 ─┘
        APP10 ─► APP11, APP28, APP13, APP14 ─► APP16 ─► APP17 ─► APP18 ─► APP21
```

The later subscription and groups build on `clubs` and `memberships`.
