# Scaling and lifespan

What version 1 is sized for, and what to change when it grows. Read this only for architecture work or when a limit is close.

## Baseline

| | Designed for | Source |
|---|---|---|
| Clubs | A few in one project. `TBD, needs an answer from Adam` on how many are expected in the first year | D63 |
| Members | 30 now, 100 at most | D56. `product.md` expects fewer than 200 in the first year |
| Books | 100 now, 500 at most | D56 |
| Loans | 2 per member per month | Assumption |
| Notifications | 15 per member per month | Assumption |
| People using it at the same moment | `TBD, needs an answer from Adam`. The design has room for far more than 100 | Not in `product.md` |

## Growth

Sizes per row and per request are estimates. `TBD, needs validation via measuring the list with 500 seeded books.`

| Resource | Formula | 30 members, 100 books | 100 members, 500 books |
|---|---|---|---|
| Book list, one load | `books × 0.6 KB`, before compression | 60 KB | 300 KB |
| Downloads per month | `members × 3 opens a day × 4 loads × 30 × list size` | 0.65 GB | 10.8 GB before compression |
| Notifications per year | `members × 15 × 12 × 0.5 KB` | 3 MB | 9 MB |
| Loans per year | `members × 2 × 12 × 0.5 KB` | 0.4 MB | 1.2 MB |
| Files | 0 | 0 | 0 |

## Triggers

| Change | Why | Trigger (measurable) | Expected at | Effort | Watch |
|---|---|---|---|---|---|
| Raise the club's own limits | The 31st person is refused | 25 of 30 members, or 85 of 100 books | Within the first year, if `product.md` is right | S, one row | Members and Manage books headers |
| Move to Supabase Pro | The free plan pauses after a week without use, and may lack backups | Any pause that members notice, or 70% of any free quota | Free quotas are `TBD, needs validation via the pricing page` | S | Supabase usage page |
| Split the book list into a short list and details | It is loaded again after every action | List over 300 KB compressed, over 1 second on mobile data, or 60% of the monthly download quota | About 500 books with 100 active members | M | Usage page, a timing check at 500 books |
| Search on the server | The phone holds every book | More than 2,000 books in one club | Not with today's limits | M | Largest club's book count |
| Refresh only what changed | Same cause as the list split | Same trigger | Same | S | |
| Realtime for waiting screens | Polling stops being cheap | More than 200 people on a polled screen at once | Not expected | M | API request count |
| Push through a queue, with retries | One request per notification, no retry | One event reaching more than 100 people, or reports of missed pushes | A club above 100 members | M | `net._http_response` errors |
| Delete old notifications | Rows are never removed | Over 1 million rows, or 25% of the database quota | Many clubs | S | Table size |
| Club switcher | A person wants to be in two clubs | A real request for it. D62 allows one | Unknown | M, **no migration of existing rows** | |
| Subscription | Limits come from a purchase | Version 2 starts | Version 2 | L | |
| Different username or number per club | A person wants two identities | A real request for it | Unknown | L, **hard-to-reverse migration** of `profiles` | |

## Verdict

This design supports about **100 members and 500 books in a club**, and several such clubs in one project. Three things give way, in this order:

1. The product's own limit of 30 members. Raising it is a change to one row.
2. The free plan: the pause after a quiet week, then monthly downloads once a club nears 500 books and 100 active members.
3. Loading the whole book list, somewhere above 1,000 books in one club.

The database itself is nowhere near a limit.

## Cheap now, expensive later

| Decision | What it saves |
|---|---|
| `club_id` on every club-owned row, and in the links | A migration of every table for each new way of using clubs |
| Memberships instead of roles on the profile | The same |
| Limits as columns on the club | Plan logic spread through functions |
| Profile id separate from the login id | Lost history when an account is deleted |
| Random ids, with the card number only for display | Renumbering, and guessable addresses |
| Club id as an argument of functions that create things | Changing functions that released apps already use |
| Cover as an address in one column | A change to the app if covers are saved later |
