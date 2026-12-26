# Architecture: Pass The Books, version 1

Written 2026-12-26. Covers the whole app. Behaviour is in [features.md](../context/features.md), screens are in the [design specs](../design/specs/README.md), and decision numbers (D1, F1) refer to [decisions.md](../context/decisions.md).

Everything here is **new** unless marked otherwise. Today the repository holds one placeholder screen, four Gluestack files and the CI workflow. There is no `supabase/` folder.

Anything marked `TBD` has not been confirmed and must be checked the way it says before it is relied on.

## Contents

1. [Summary](#1-summary)
2. [Data model](#2-data-model)
3. [Access rules and club isolation](#3-access-rules-and-club-isolation)
4. [Services and APIs](#4-services-and-apis)
5. [Limits and simultaneous actions](#5-limits-and-simultaneous-actions)
6. [Notifications, push and the hourly job](#6-notifications-push-and-the-hourly-job)
7. [App structure](#7-app-structure)
8. [Covers](#8-covers)
9. [Testing and CI](#9-testing-and-ci)
10. [Dependencies](#10-dependencies)
11. [Scaling and lifespan](#11-scaling-and-lifespan)
12. [Risks and spikes](#12-risks-and-spikes)
13. [Changes needed in other documents](#13-changes-needed-in-other-documents)
14. [Where a spec cannot be built as written](#14-where-a-spec-cannot-be-built-as-written)
15. [Suggested PRD split](#15-suggested-prd-split)
16. [Open questions](#16-open-questions)

## 1. Summary

The app talks to one Supabase project. It **reads** tables directly, filtered by Row Level Security. It **writes** only by calling Postgres functions. There is no separate server, no Edge Function, no file storage and no realtime channel in version 1.

```
Expo app
 ├─► read:  supabase-js select ─► Row Level Security ─► tables
 ├─► write: supabase-js rpc ────► Postgres function ──► checks caller, locks, changes rows
 │                                                    └─► inserts notifications
 ├─► covers: Open Library, then Google Books (straight from the phone)
 └─► wa.me link

Postgres
 ├─► notification inserted ─► pg_net ─► Expo push service ─► phone
 └─► pg_cron, every hour ─► expiry and reminders
```

The decisions that shape the rest:

| # | Decision | Why |
|---|---|---|
| A1 | Role and status live on a **membership**, one per person per club | They describe a person in a club, not a person |
| A2 | Username and WhatsApp number belong to the **person** and are the same in every club | One phone, one number. Access to the number is still decided per club |
| A3 | The app has **no write permission on any table** | One rule to test, one error path, and no way around a check |
| A4 | The app loads **all of the club's books** into memory. Search, shelves, filters and counts run on the phone | 100 to 500 rows is small, and "Shelf C, row 1, book 2" needs the whole order anyway |
| A5 | One pure TypeScript function works out a book's state, for the book page **and** the task cards | They read the same cached row through the same function, so they cannot disagree |
| A6 | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection |
| A7 | `lost_at` and `removed_at` are separate columns | A lost book can be seen by some people and relisted. A removed one cannot |
| A8 | Cover images are stored as a **link** in one column | A saved copy later only changes what the link points to |

## 2. Data model

### Conventions

- Primary keys are `uuid`, default `gen_random_uuid()`, unless a table says otherwise. Card numbers are for people, never used as keys.
- Moments are `timestamptz`. Due dates and meetup dates are plain `date`, in the club's time zone.
- Fixed lists are Postgres enums, so the generated TypeScript types carry the allowed values.
- "Open" loan means `awaiting_borrower` or `active`. "Open" request means `pending` or `accepted`.
- Every club-owned table has `club_id not null`, and links between club-owned rows include it:

```
clubs ─┬─► memberships (club_id, profile_id) ◄─── every "who" column on club-owned rows
       └─► books (id, club_id) ─► loans (id, club_id) ─► loan_notes, loan_extensions, reviews
                               ├► contact_requests
                               ├► keeper_transfers, donations, book_alerts
```

A foreign key such as `(club_id, borrower_id) → memberships (club_id, profile_id)` means the database itself refuses a loan between people or books of different clubs.

### People and clubs

**`clubs`**

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, key | |
| `name`, `short_name` | text | "Pass The Story", "PTS" |
| `time_zone` | text | IANA name. Seeded as `UTC` until the city is decided |
| `borrow_limit` | smallint, default 3 | Check 1 to 10 |
| `admin_limit`, `member_limit`, `book_limit` | integer, default 3, 30, 100 | Raising a club's limits, by hand or by a later subscription, is an update of this row |
| `next_card_no` | integer, default 1 | The next checkout card number |
| `created_at` | timestamptz | |

This replaces `app_settings`. The first migration inserts the one club.

**`profiles`**, one row per person

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, key | Separate from the login id, so history survives deletion |
| `auth_user_id` | uuid, unique, null | References `auth.users`, on delete set null |
| `username` | text, unique, null | Check `^[a-z0-9_]{3,20}$`. Null after deletion |
| `name` | text | 1 to 60 characters. "Former member" after deletion |
| `push_enabled`, `push_due`, `push_requests`, `push_meetups` | boolean, default true | The four switches |
| `created_at`, `deleted_at` | timestamptz | |

The app may select only `id`, `username`, `name` and `deleted_at` (column permissions). A person's own settings come from `get_me`.

**`member_contacts`**: `profile_id` (key), `whatsapp_number` (check `^\+[1-9][0-9]{7,14}$`), `updated_at`. No row means no number.

**`memberships`**, key `(club_id, profile_id)`

| Column | Type | Notes |
|---|---|---|
| `role` | enum `owner`, `admin`, `member` | |
| `status` | enum `pending`, `approved`, `rejected`, `paused`, `left` | `left` is set when an account is deleted |
| `asked_at`, `joined_at` | timestamptz | `joined_at` is the moment of approval |
| `decided_by` | uuid, null | Who approved or rejected, for "June already let Priya in" |

- Unique partial index on `club_id` where `role = 'owner'`: one owner per club.
- Check: an owner is always `approved`, so an owner cannot be paused.
- Index on `(profile_id)`.

### Books

**`books`**

| Column | Type | Notes |
|---|---|---|
| `id`, `club_id` | uuid | Unique `(id, club_id)` as a target for links |
| `card_no` | integer | Unique `(club_id, card_no)`. Never changes |
| `title`, `author` | text | Up to 200 and 120 characters |
| `genre` | enum | The twelve values in D42 |
| `language` | text | Trimmed and capitalised on save |
| `loan_days` | smallint, default 14 | Check 1 to 90 |
| `cover_url` | text, null | Null means a plain binding. See [Covers](#8-covers) |
| `cloth` | smallint | 0 to 3. Always set, so a broken cover still has a binding |
| `owner_id` | uuid, null | Null means the club owns it. No separate owner type is needed |
| `keeper_id` | uuid | Always the lender. Check: `owner_id is null or owner_id = keeper_id` |
| `added_at`, `lost_at`, `removed_at` | timestamptz | Listed means both `lost_at` and `removed_at` are null |

Damage is not a book state. It is the ending of a loan, and the book stays listed. Availability is never stored.

**`keeper_transfers`**: `id`, `club_id`, `book_id`, `from_id`, `to_id`, `from_confirmed_at`, `to_confirmed_at`, `status` (`pending`, `completed`, `cancelled`), `created_by`, `admin_reason`, `created_at`. One pending per book (partial unique index).

**`donations`**: `id`, `club_id`, `book_id`, `donor_id`, `status` (`offered`, `accepted`, `declined`, `withdrawn`), `reviewed_by`, `created_at`. One offered per book.

**`book_alerts`**: key `(book_id, profile_id)`, plus `club_id`.

### Lending

**`contact_requests`**: `id`, `club_id`, `book_id`, `requester_id`, `lender_id`, `status` (`pending`, `accepted`, `declined`, `cancelled`, `expired`, `closed`), `created_at`, `answered_at`, `expires_at`.
- `expires_at` is seven days after creation, and is set again to seven days after acceptance.
- One open request per person per book (partial unique index on `(book_id, requester_id)`).

**`loans`**: `id`, `club_id`, `book_id`, `lender_id`, `borrower_id`, `status`, `created_at`, `handed_over_at`, `due_on` (date), `borrower_returned_at`, `closed_at`, `closed_by`.
- One open loan per book (partial unique index on `book_id`).
- Index on `(borrower_id)` for open loans.

| Loan from | To | Who |
|---|---|---|
| (none) | `awaiting_borrower` | Lender, for someone whose request they accepted |
| `awaiting_borrower` | `active` | Borrower |
| `awaiting_borrower` | `cancelled` | Lender or borrower |
| `awaiting_borrower` | `expired` | Hourly job, after 7 days |
| `active` | `returned` | Lender |
| `active` | `lost`, `damaged` | Lender, with a note |
| `active` | `closed` | Admin, with a reason |

`closed` is a new state. The checkout card needs a CLOSED stamp, and only a `returned` loan can be reviewed, so an admin's close can no longer be stored as `returned`.

**`loan_notes`**: `loan_id` (key), `club_id`, `note`, `author_id`, `created_at`. One per loan. Holds loss and damage notes and the admin's reason.

**`loan_extensions`**: `id`, `club_id`, `loan_id`, `requested_due_on`, `status` (`pending`, `approved`, `declined`, `cancelled`), `created_at`. One pending per loan.

**`reviews`**: `loan_id` (key), `club_id`, `stars` (1 to 5), `comment` (up to 1,000), `created_at`, `updated_at`. The reviewer and the book come from the loan.

### Meetups, notice, notifications

**`meetups`**: `id`, `club_id`, `host_id`, `title`, `place`, `meets_on` (date), `meets_at` (time), `note`, `created_at`. Date and time are stored as the host typed them and always mean the club's time zone, so nothing is converted for display. Cancelling deletes the row.

**`meetup_guests`**: key `(meetup_id, profile_id)`, plus `club_id`. The host is **not** in this table. "8 going" is guests plus one, and "4 guests get a notification" is the number of rows.

**`club_notices`**: `club_id` (key), `message` (up to 280), `posted_by`, `posted_at`. The key makes a second notice impossible.

**`notifications`**

| Column | Notes |
|---|---|
| `id`, `club_id`, `profile_id` | `profile_id` is who receives it |
| `type` | Enum, listed in section 6 |
| `title`, `body` | Written once by the database, used by both the list and the push |
| `actor_id`, `book_id`, `loan_id`, `meetup_id` | Null when not relevant. `meetup_id` is set to null when the meetup is deleted |
| `dedupe_key` | Unique with `profile_id`. Stops a repeated reminder |
| `created_at`, `read_at` | Index on `(profile_id, created_at desc)` |

**`push_tokens`**: `token` (key), `profile_id`, `last_seen_at`. The token is the key, so a phone that changes hands moves to the new account.

### Storage

None. There are no photo uploads (D59, D60), so version 1 has no storage bucket.

## 3. Access rules and club isolation

### How a club is kept separate

Five layers, each enough to stop a different mistake:

1. **Every club-owned row has a `club_id`.**
2. **Links include `club_id`**, so the database refuses a row that mixes two clubs.
3. **Every read rule** starts with `club_id in (select private.my_clubs())`, which returns only clubs where the caller is approved.
4. **Every function** takes the club from the row it changes, or from an argument, and checks the caller's membership of that club before anything else.
5. **Tests** run against two clubs, and fail if a member of one can read or change anything in the other.

### Permissions

- `anon` and `authenticated` have no insert, update or delete permission on any table.
- `authenticated` has `select` on the tables below. `anon` has none.
- Default permissions for new tables and functions are revoked in the first migration, so a forgotten grant fails closed.
- Every function called by the app is `security definer` with `set search_path = ''`, in `public`, and is granted by name to `authenticated`. Only `club_to_join` is granted to `anon`.
- Helpers live in a `private` schema that the API does not expose.

| Helper in `private` | Returns |
|---|---|
| `my_profile_id()` | The caller's profile id, or null |
| `my_clubs()` | Clubs where the caller is approved |
| `my_admin_clubs()` | Clubs where the caller is an approved admin or owner |
| `can_see_number(profile_id)` | The WhatsApp rule below |
| `require_member(club_id)`, `require_admin(club_id)`, `require_owner(club_id)` | The caller's profile id, or an error |
| `club_today(club_id)` | Today's date in the club's time zone |
| `notify(...)` | Inserts one notification |

The first four are also granted to `authenticated`, because read rules run as the caller.

```sql
create policy books_read on public.books for select to authenticated
using (
  removed_at is null
  and club_id in (select private.my_clubs())
  and (
    lost_at is null
    or keeper_id = (select private.my_profile_id())
    or club_id in (select private.my_admin_clubs())
    or exists (
      select 1 from public.loans l
      where l.book_id = books.id and l.status = 'lost'
        and l.borrower_id = (select private.my_profile_id())
    )
  )
);
```

### Read rules for every table

"Me" is the caller. Every club-owned row also needs `club_id` in my approved clubs, unless the row says otherwise.

| Table | Who can read a row |
|---|---|
| `clubs` | Approved members of it |
| `profiles` | Me in any status. Others: people whose membership in one of my clubs is `approved`, `paused` or `left`. Admins also see `pending` and `rejected` |
| `memberships` | The same as `profiles` |
| `member_contacts` | Me, or `private.can_see_number(profile_id)` |
| `books` | Listed: any member. Lost: the lender, admins, and the person who had it when it was lost. Removed: nobody |
| `loans` | Any member, except that `cancelled` and `expired` handovers are visible only to the two people and admins |
| `loan_notes`, `loan_extensions` | The loan's lender and borrower, and admins |
| `reviews` | Any member |
| `contact_requests` | Requester, lender, admins |
| `keeper_transfers` | Any member while `pending`, otherwise the two keepers and admins |
| `donations` | Donor, admins |
| `book_alerts` | Me |
| `meetups`, `meetup_guests`, `club_notices` | Any member |
| `notifications` | Me, in any status |
| `push_tokens` | Nobody through the API |

A pending keeper change is visible to all members because the book page and Manage books show "Moving to Leo". Its reason is stored only when an admin completes it, at which point the row is no longer visible to everyone.

### Who can see a WhatsApp number

`can_see_number(other)` is true when, in a club where I am approved, at least one of these holds:

1. I am an admin there, and the other person is approved or paused there (F6).
2. We are the two people in an `accepted` request whose `expires_at` has not passed.
3. We are the lender and borrower of an open loan.
4. We are the two keepers in a `pending` keeper change. This is the case the old model missed.

The rule checks `expires_at` itself, so a number disappears at the exact moment, not when the hourly job runs. The app asks for a number only when the WhatsApp sheet opens, and never writes it to the phone's storage.

### The waiting list count

`open_request_count(book_id)` returns one number for an approved member of the book's club. It counts open requests and returns no ids or names. Members still cannot read other people's `contact_requests` rows.

## 4. Services and APIs

### Conventions

- The app calls `supabase.rpc('name', { p_... })`. All arguments start with `p_`.
- Functions return nothing unless the tables below say so. The app refreshes afterwards.
- A refusal is raised as `P0001`, with a code in `message` and facts in `detail`, for example `borrow_limit` with `{"name":"Omar","limit":3}`. The app turns the code into text. Database text never reaches the screen.
- Every function that takes a club or a row can also raise `not_a_member` and `not_found`. Admin functions can raise `not_admin`, and owner functions `not_owner`. These are not repeated below.

```sql
create function public.cancel_request(p_request_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.my_profile_id();
begin
  update public.contact_requests r
     set status = 'cancelled'
   where r.id = p_request_id
     and r.requester_id = me
     and r.status in ('pending', 'accepted')
     and r.club_id in (select private.my_clubs());
  if not found then
    raise exception 'request_closed';
  end if;
end $$;
```

### Joining and profile

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `club_to_join()` → `id, name, short_name` | Anyone, signed in or not | Returns the one club. Replaced by an invitation or a picker when there are more | |
| `get_me()` → JSON, shape below | Signed in, any status | | `not_signed_in` |
| `ask_to_join(p_club_id, p_name, p_username)` | Signed in, not in that club | Creates the profile if needed and a `pending` membership. Notifies admins | `username_taken`, `username_invalid`, `name_invalid`, `already_asked` |
| `save_profile(p_name, p_username, p_whatsapp)` | Signed in, any status | A null argument leaves that value alone. An empty number clears it, unless the person has an open request, an open loan, or a book they lend | `username_taken`, `username_invalid`, `name_invalid`, `number_invalid`, `number_in_use` |
| `save_notification_settings(p_push, p_due, p_requests, p_meetups)` | Signed in | | |
| `register_push_token(p_token)`, `remove_push_token(p_token)` | Signed in | Register moves the token to the caller and updates `last_seen_at` | |
| `delete_account()` | Signed in, any status | See [Account deletion](#account-deletion) | `open_loans`, `keeps_club_book`, `owner_cannot_leave` |

`get_me()` returns null when the person has no profile yet. Otherwise:

```ts
type Me = {
  profile: {
    id: string; name: string; username: string; whatsappNumber: string | null;
    pushEnabled: boolean; pushDue: boolean; pushRequests: boolean; pushMeetups: boolean;
    hasRequested: boolean;
  };
  memberships: {
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'approved' | 'rejected' | 'paused';
    joinedAt: string | null;
    club: {
      id: string; name: string; shortName: string; timeZone: string;
      borrowLimit: number; adminLimit: number; memberLimit: number; bookLimit: number;
    };
  }[];
};
```

`hasRequested` is worked out from past requests. It decides whether to show the first-time history notice, so no extra column is needed.

### Books

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `add_book(p_club_id, p_title, p_author, p_genre, p_language, p_loan_days, p_cover_url, p_cloth, p_club_owned, p_keeper_id)` → `id, card_no` | Member. `p_club_owned` needs an admin | Locks the club, takes the next card number, checks the book limit. The lender needs a number | `library_full`, `whatsapp_required`, `keeper_has_no_number`, `member_unavailable`, `value_invalid` |
| `edit_book(p_book_id, p_title, p_author, p_genre, p_language, p_loan_days, p_cover_url, p_cloth)` | The owner, the keeper, admins | A keeper who is not an admin may change only the cover, cloth and loan period | `not_allowed`, `value_invalid` |
| `remove_book(p_book_id)` | The owner, admins | Refused during an open loan. Closes open requests, withdraws an offer, cancels a keeper change, deletes alerts | `not_allowed`, `book_on_loan`, `handover_open` |
| `relist_book(p_book_id)` | The lender, admins | Clears `lost_at`, checks the book limit, notifies people who asked | `library_full`, `not_allowed` |
| `set_book_alert(p_book_id, p_on)` | Member | | |
| `open_request_count(p_book_id)` → integer | Member | A number only | |

### Requests

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `request_book(p_book_id)` | Member, not the lender | Needs a number, a listed book with no active loan, and a lender who is approved. Notifies the lender | `whatsapp_required`, `own_book`, `book_gone`, `book_on_loan`, `already_requested`, `lender_paused` |
| `answer_request(p_request_id, p_accept)` | Lender | Accept restarts the seven days. Notifies the requester | `request_closed`, `book_on_loan` |
| `cancel_request(p_request_id)` | Requester | | `request_closed`, `handover_open` |

### Loans

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `start_handover(p_request_id)` | Lender | Request accepted and not expired, no open loan, no keeper change, borrower approved and below the limit. Notifies the borrower | `request_closed`, `book_on_loan`, `handover_open`, `book_moving`, `borrow_limit`, `member_unavailable` |
| `confirm_handover(p_loan_id)` → `due_on` | Borrower | Checks the limit again without counting this loan. Starts the loan, sets the due date, closes every other open request and notifies those people, notifies the lender | `loan_closed`, `borrow_limit` |
| `stop_handover(p_loan_id)` | Lender or borrower | Status `cancelled`. The request stays accepted and gets seven new days, so the lender can try again. Notifies the lender when the borrower refuses | `loan_closed` |
| `say_returned(p_loan_id)` | Borrower | Sets `borrower_returned_at`, cancels a pending extension, notifies the lender | `loan_closed` |
| `deny_return(p_loan_id)` | Lender | Clears `borrower_returned_at`, so the task card leaves and the borrower can say it again | `loan_closed` |
| `confirm_return(p_loan_id)` | Lender | Status `returned`. Notifies the borrower and everyone with an alert, then deletes the alerts | `loan_closed` |
| `report_loss(p_loan_id, p_kind, p_note)` | Lender | `lost` or `damaged`, note required. `lost` also sets `books.lost_at`. Notifies the borrower. `damaged` also tells people with an alert | `loan_closed`, `note_required` |
| `ask_extension(p_loan_id, p_due_on)` | Borrower | One pending at a time. The date must be after both the current due date and today, and at most 14 days after the later of them | `loan_closed`, `extension_open`, `already_returned`, `value_invalid` |
| `answer_extension(p_extension_id, p_approve)` | Lender | Approve moves `due_on` | `extension_closed` |
| `admin_close_loan(p_loan_id, p_reason)` | Admin | Active loans only. Status `closed`, reason saved in `loan_notes`. Notifies both people and everyone with an alert | `loan_closed`, `reason_required` |
| `save_review(p_loan_id, p_stars, p_comment)` | The borrower of a `returned` loan | Creates or replaces | `review_not_allowed`, `value_invalid` |
| `delete_review(p_loan_id)` | The author, admins | | `not_allowed` |

### Club books

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `offer_book(p_book_id)` | The owner of a member's book | No open loan, no offer yet. Notifies admins | `book_on_loan`, `handover_open`, `offer_open`, `not_allowed` |
| `answer_offer(p_donation_id, p_accept, p_keeper_id)` | Admin | Accept makes the club the owner. The donor stays keeper. If another keeper was picked, a keeper change starts. Notifies the donor | `offer_closed`, `book_on_loan`, `handover_open`, `keeper_has_no_number`, `member_unavailable` |
| `start_transfer(p_book_id, p_to_id)` | Admin | Club book, listed, no open loan, no open change. Notifies both keepers | `book_on_loan`, `handover_open`, `transfer_open`, `keeper_has_no_number`, `member_unavailable` |
| `confirm_transfer(p_transfer_id)` | Either keeper | The second confirmation changes the keeper and closes open requests | `transfer_closed` |
| `cancel_transfer(p_transfer_id)` | Admin | | `transfer_closed` |
| `complete_transfer(p_transfer_id, p_reason)` | Admin | Completes it for both, with a stored reason | `transfer_closed`, `reason_required` |

### Club desk

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `answer_join(p_club_id, p_profile_id, p_approve)` | Admin | Approve checks the member limit and sets `joined_at`. It also accepts someone who was rejected, which nothing on screen uses yet. Notifies the person | `club_full`, `already_decided` |
| `set_paused(p_club_id, p_profile_id, p_paused)` | Admin for members, owner for admins | Pausing closes the person's own open requests. Open loans stay. Restoring is never blocked by the limit | `not_owner`, `not_allowed` |
| `give_admin(p_club_id, p_to_id, p_from_id)` | Owner | With `p_from_id`, moves the slot in one step. Notifies both | `slots_full`, `member_unavailable` |
| `remove_admin(p_club_id, p_profile_id)` | Owner | Notifies the person | |
| `set_borrow_limit(p_club_id, p_limit)` | Admin | 1 to 10 | `value_invalid` |
| `post_notice(p_club_id, p_message)`, `remove_notice(p_club_id)` | Admin | Posting replaces the old one | `value_invalid` |

A paused admin keeps their slot.

### Meetups and notifications

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `save_meetup(p_club_id, p_meetup_id, p_title, p_place, p_meets_on, p_meets_at, p_note)` → `id` | Member to create, host to edit | Must be later than now in the club's time zone. Notifies guests when the place, date or time changed | `meetup_in_past`, `not_allowed`, `value_invalid` |
| `cancel_meetup(p_meetup_id)` | Host, admins | Notifies guests, then deletes it | `not_allowed` |
| `set_going(p_meetup_id, p_going)` | Member, not the host | | `meetup_gone`, `not_allowed` |
| `read_notification(p_id)` | The receiver | Sets `read_at` once | |

### Reads

| Hook | Source | Used by |
|---|---|---|
| `useMe()` | `get_me` | The gate, Profile, limits |
| `useBooks()` | `books`, with open `loans`, pending `loan_extensions`, open `contact_requests`, pending `keeper_transfers`, offered `donations` and my `book_alerts` embedded | Library, Mine, Explore tasks, the state on the book page, Manage books, books out, deletion blockers |
| `useBookCard(id)` | Closed `loans` of one book with their `reviews`, my readable `loan_notes`, and `open_request_count` | Checkout card, reviews, reader count and average on the book page |
| `useMembers()` | `memberships` with `profiles` | Names everywhere, At the door, Members, pickers |
| `useMeetups()`, `useNotice()` | `meetups` with `meetup_guests` from today on, `club_notices` | Explore |
| `useNotifications()` | `notifications`, newest 100 | Bell and list |
| `getNumber(profileId)` | `member_contacts` | WhatsApp sheet only, never cached |

Rows carry ids, and names are looked up in `useMembers()`. This keeps the book list small and avoids several joins to the same table.

### Account deletion

One Postgres function, in one transaction:

```
delete_account()
 ├─► refuse: owner of a club, any open loan, keeps a listed club book
 ├─► own books ─► removed_at set, open requests on them closed
 ├─► lost club books still in their name ─► the club owner becomes keeper
 ├─► my open requests closed, offers withdrawn, incoming keeper changes cancelled
 ├─► hosted future meetups cancelled (guests notified), guest rows deleted
 ├─► contact, push tokens, alerts deleted
 ├─► notifications to me, and about me (actor_id), deleted
 ├─► profile: name = 'Former member', username = null, deleted_at = now()
 ├─► memberships: status = 'left'
 └─► delete from auth.users
```

- Deleting notifications by `actor_id` matters because their text contains the person's first name.
- `TBD, needs validation via a local spike:` that a function owned by `postgres` may delete from `auth.users`. If not, the last step moves to a small Edge Function.
- `TBD, needs validation via Apple's account deletion guidance:` whether Sign in with Apple tokens must be revoked on deletion. If so, that call also needs an Edge Function.

## 5. Limits and simultaneous actions

Two tools cover every case: a unique index where "at most one" is enough, and a row lock where something must be counted.

| Rule | What enforces it |
|---|---|
| One open loan per book | Unique partial index, and the book row lock |
| One open request per person per book | Unique partial index |
| One pending extension, keeper change or offer | Unique partial indexes |
| One owner per club | Unique partial index |
| One notice per club | Primary key |
| Card numbers in order, no repeats, no gaps | `update clubs set next_card_no = next_card_no + 1 returning ...` inside `add_book`. A failed save rolls the number back |
| Book limit | The same club row is locked by that update, then listed books are counted. Also in `relist_book` |
| Member limit | `answer_join` locks the club row, then counts approved and paused people |
| Admin limit | `give_admin` locks the club row, changes roles, then counts |
| Borrow limit | `start_handover` and `confirm_handover` lock the borrower's membership row, then count open loans in this club |
| A loan never starts during a keeper change, and the reverse | Both lock the book row first |

**Lock order**, to avoid two functions waiting for each other: club, then book, then membership, then the rest. A function that receives a request or loan id reads the book id first, locks the book, then reads the request or loan again.

`delete_account` locks the person's books, then their memberships, before it checks for open loans, so a handover cannot start while it runs.

Locks use `for no key update`, so ordinary inserts that only refer to a club or book do not wait.

A lower limit never removes anything. It only makes the next check fail.

**Due date:** `due_on = club_today(club_id) + loan_days`, worked out when the borrower confirms.

## 6. Notifications, push and the hourly job

### Types

| Type | To | Switch | Icon | Opens |
|---|---|---|---|---|
| `join_asked` | Admins | Account | `ask` | Explore |
| `join_approved`, `join_rejected` | The person | Account | `ok` | Explore, or their status screen |
| `admin_given`, `admin_removed` | The person | Account | `ok` | Profile |
| `request_new`, `request_reminder` | Lender | Requests | `ask` | Book |
| `request_accepted`, `request_declined`, `request_closed`, `request_expired` | Requester | Requests | `ok`, `ask` | Book |
| `handover_to_confirm`, `handover_reminder` | Borrower | Requests | `ask` | Book |
| `handover_confirmed` | Lender | Requests | `ok` | Book, stamp moment |
| `handover_refused`, `handover_expired` | Lender | Requests | `ask` | Book |
| `due_soon`, `due_today`, `overdue` | Borrower. The lender gets `overdue` once | Due dates | `due` | Book |
| `extension_asked` | Lender | Requests | `ask` | Book |
| `extension_approved`, `extension_declined` | Borrower | Requests | `ok` | Book |
| `return_said` | Lender | Requests | `ask` | Book |
| `return_confirmed` | Borrower | Requests | `ok` | Book, stamp moment |
| `loan_lost`, `loan_damaged` | Borrower | Requests | `ok` | Book |
| `loan_closed` | Lender and borrower | Requests | `ok` | Book |
| `book_back` | Everyone who asked, once | Requests | `shelf` | Book |
| `keeper_change` | Both keepers | Requests | `shelf` | Book |
| `offer_new` | Admins | Requests | `shelf` | Manage books, Offers |
| `offer_accepted`, `offer_declined` | Donor | Requests | `shelf` | Book |
| `meetup_changed` | Guests | Meetups | `meet` | Meetup |
| `meetup_cancelled` | Guests | Meetups | `meet` | Nothing, shows "This is no longer available." |

The "Account" group follows only the first switch.

### Sending a push

```
function changes data ─► private.notify() ─► row in notifications
                                              └─► trigger: switches on? tokens?
                                                   └─► pg_net ─► Expo push service
```

- The trigger posts straight to Expo's push service. This replaces the Edge Function planned in `tech-stack.md`: no extra deployment, no shared secret and no second language.
- The request is queued after the transaction commits. The trigger catches its own errors, so a push problem can never undo a loan.
- The push carries the title, the text, the notification id, the type and the related ids. It never carries a phone number.
- Tokens not seen for 60 days are deleted by the hourly job. The app refreshes its token at every start.
- `TBD, needs validation via a spike on a real phone:` that Expo accepts the request format `pg_net` sends, and whether an access token is needed. If it fails, the trigger calls an Edge Function instead, and nothing else changes.
- Shortcut taken: failed deliveries are not retried, and an uninstalled app keeps its token for up to 60 days. The in-app list is the reliable record.

### Hourly job

`pg_cron` runs `private.hourly_job()`. Running it twice does no harm.

| Step | When |
|---|---|
| Expire requests past `expires_at` | Every hour. Skips an accepted request whose own handover is open |
| Expire handovers after 7 days | Every hour |
| Remind about a request or handover on day 5 | Every hour, once each through `dedupe_key` |
| Due-date reminders: 3 days before, on the day, then every 3 days while overdue | For each club, once its local time is 9:00 or later. The key contains the date, so each is sent once, and a missed hour is caught up |
| Delete push tokens not seen for 60 days | Every hour |

Hourly rather than daily lets each club use its own time zone, and closes requests close to their real expiry. Functions also check `expires_at`, so nobody can act on an expired request in between.

### What updates an open screen

| Moment | How the other phone learns |
|---|---|
| Anything in the notification table | Push. If the app is open, receiving it refreshes the data |
| Waiting screen, person approved | Polls `get_me` every 15 seconds while the screen is open, and on return to the app |
| Book page during a two-person step: handover to confirm, or return to confirm | Polls the books every 10 seconds while the page is open |
| Everything else | Refresh on return to the app, pull to refresh, and after every action |

Polling two screens covers people who turned notifications off. Realtime is not used.

**The stamp moment, once each.** The person who taps sees it from the function's result. For the other person, the book page looks for an unread `handover_confirmed` or `return_confirmed` notification for that book. If there is one, it shows the stamp sheet and marks it read. This works from a push, from the list, and when both have the page open in the cafe. A notification of these two types is marked read by the sheet, not by the tap.

## 7. App structure

### Routes

```
src/app/
  _layout.tsx              providers and the status gate
  (auth)/sign-in           sign-up  check-email  reset-password
  auth/callback            opened by email links and web sign-in
  new-password
  library-card             signed in, not in a club yet
  status                   waiting, not approved, paused
  edit-profile             approved, or pending from the waiting screen
  (app)/
    _layout.tsx            stack over the tabs, notification taps
    (tabs)/_layout.tsx     custom floating TabBar
    (tabs)/index           Explore
    (tabs)/library
    (tabs)/profile
    needs-you  notifications  notice
    mine  book-form  book/[id]
    meetup/[id]  meetup-form
    member/[id]
    notification-settings  delete-account
    club/_layout.tsx       admins and owner only
    club/members  club/admins  club/books  club/borrow-limit
```

- **One stack over the tabs.** The specs ask for a stack per tab, but the tab bar is hidden on every pushed screen, so nobody can switch tabs while something is pushed. One stack behaves the same with less code.
- "Back goes to Library" after adding a book or finishing a step from a notification uses `router.dismissTo('/library')`, then a push of the book.
- Sheets are components, not routes. The three add-a-book steps are one route holding one form, so Back keeps the text.
- `book-form` takes `?id=` to edit and `?club=1` for a club book. `meetup-form` takes `?id=`.

### The status gate

`Stack.Protected` in the root layout, from the session and `useMe()`:

```
launch ─► splash stays up ─► session?
  no  ─► (auth)
  yes ─► get_me ─┬─► failed ──────────────► "You are offline" / Try again
                 ├─► null, or no membership ► library-card
                 ├─► pending, rejected, paused ► status
                 └─► approved ──────────────► (app)
password recovery link ─► new-password, whatever the status
```

- A protected route that is not allowed cannot be reached by a link either. Expo Router sends the person to the first allowed screen.
- Notification taps are handled inside `(app)`, so they run only after the gate has passed, including when the app was closed.
- `club/` is protected the same way by role. When an admin loses the role, the next refresh removes the section.
- The gate is for comfort. The database refuses the same things on its own.

### Many clubs later

The app uses `memberships[0]`. The club id is passed to queries, is part of every cache key, and is an argument of every function that creates something. A club switcher would only change which membership is current.

### Folders

```
src/
  app/                 routes, one screen each
  components/ui/       Gluestack components
  components/          shared parts named in design.md
  data/                one file per area: me, books, members, meetups, notifications, club
                       each holds its queries and its function calls
  lib/                 supabase, query client, errors, dates, push, whatsapp, covers
  lib/database.types.ts   generated, never edited
  logic/               book-state, shelves, search: pure functions with tests
supabase/
  config.toml  migrations/  tests/
```

No repository layer, state library, form library or dependency injection. A screen uses hooks from `data/`, and `data/` uses `lib/supabase`.

### Book state

`logic/book-state.ts` exports one function that classifies a book for the signed-in person, and three small ones that read the result:

```ts
function situation(book: Book, meId: string, today: string): Situation

function pageFor(s: Situation): { pill: Pill; note: string | null; dock: Action[] }
function tasksFor(s: Situation): Task[]
function waitingFor(s: Situation): string[]
```

`Situation` is one of the 13 states in `book.md`, plus a keeper change that waits for me. The book page and the cards read the same cached row from `useBooks()` through `situation`, and both send the same `Action`, so a button does the same thing in both places. The database repeats every check, so a stale screen is refused, not wrong.

"Today" is the club's date, from the device clock in the club's time zone (`Intl.DateTimeFormat`). `TBD, needs validation via a test on both platforms:` that Hermes supports the `timeZone` option there.

### Data fetching

- TanStack Query, in memory only. Nothing is saved to disk apart from the login session. A cold start without a network shows the offline state the specs describe.
- **One refresh rule:** after any function call, successful or refused, every active query is marked stale. Only the two to four on screen are fetched again. There is no table of which action affects which query to keep up to date.
- Keys: `['me']`, `['books', clubId]`, `['book', id]`, `['members', clubId]`, `['meetups', clubId]`, `['notice', clubId]`, `['notifications']`.
- Data is fresh for 30 seconds. Queries retry once, actions never.
- `AppState` tells the query client when the app returns to the front.
- The session is stored with AsyncStorage. It is protected by the phone's app sandbox only.

### Refused actions

`lib/errors.ts` turns any failure into one of three results:

| Failure | Result |
|---|---|
| No network | Toast: "You are offline. Try again when you are back." |
| `P0001` with a known code | The text for that code, filled from `detail`, and a refresh |
| Anything else | Toast: "That did not work. Try again." |

Forms handle their own field codes (`username_taken`, `number_invalid`) under the field. Everything else goes through one handler on the query client.

| Code | Text or screen |
|---|---|
| `already_decided` | June already let Priya in. |
| `loan_closed`, for an admin | June already closed this loan. |
| `loan_closed`, `request_closed`, `extension_closed`, `transfer_closed`, `offer_closed` | This has already been answered. |
| `book_on_loan` | Theo already lent this book. For club books: You can change the keeper once it is back. |
| `book_gone`, `not_found` | This book left the shelf. |
| `book_moving` | Moving to a new keeper. |
| `borrow_limit` | You already hold 3 books. / Omar already holds 3 books. They need to return one first. |
| `whatsapp_required` | Opens the number sheet, then carries on |
| `keeper_has_no_number` | Theo needs to add a WhatsApp number first. (new text) |
| `lender_paused`, `member_unavailable` | Theo cannot do this right now. (new text) |
| `club_full`, `library_full` | "The club is full" and "The library is full" sheets |
| `slots_full` | All 3 admin slots are used. |
| `username_taken`, `username_invalid`, `number_invalid` | Field errors in the specs |
| `not_admin` | You are no longer an admin. |
| `not_a_member` | Refreshes `get_me`. The gate moves the person to their status screen |
| `owner_cannot_leave`, `open_loans`, `keeps_club_book` | The blocked list on Delete account |
| `meetup_in_past` | Pick a later time. |
| `meetup_gone` | This is no longer available. |

The remaining codes are for things the screens already prevent, and use the general message.

### Types

`supabase gen types typescript --local > src/lib/database.types.ts`, committed. The client is `createClient<Database>`, so table rows, function arguments and enum values are typed. Only `Me` is written by hand, because `get_me` returns JSON. CI fails when the file does not match the migrations.

### Library on the phone

- `logic/shelves.ts` sorts, ignores "The", "A" and "An", groups by letter and gives each book its place. The place text and the scroll position come from the same result.
- `logic/search.ts` uses edit distance per word, as the mockup does: up to one wrong letter in words of 3 to 6 letters, two in longer ones. Six results at most.
- Filters and counts are plain array filters over `useBooks()`.
- The shelves are a `FlatList` of rows with `getItemLayout`. Captions always reserve two lines, so a row's height depends only on the text size. Jumping to a letter or to a glowing book then needs no measuring, and no list package is added.

### Sign-in

| Method | How |
|---|---|
| Email and password | Supabase Auth, with email confirmation on. Links return to `passthebooks://auth/callback` and must be opened on the same phone |
| Apple on iPhone | `expo-apple-authentication`, then `signInWithIdToken` |
| Google on both, Apple on Android | Supabase web sign-in, in the system browser through `expo-web-browser` |

One web path for both providers avoids a native Google package. `TBD, needs validation via Apple's developer documentation:` how often the Apple web secret has to be renewed.

### New packages

`@supabase/supabase-js`, `@tanstack/react-query`, `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`, `expo-image` (keeps covers on the phone), `expo-notifications`, `expo-apple-authentication`, `expo-web-browser`, `expo-haptics`, `expo-clipboard`, `expo-updates`. All but the first two are in Expo SDK 57's version list, so `npx expo install` picks the right version. Source Serif 4 is bundled as font files.

### Settings

`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, in `.env` locally and in EAS for builds, with an `.env.example`. Both are safe to ship in the app. No service key is used anywhere in version 1.

## 8. Covers

```
title and author ─► Open Library search ─► covers? ─► yes ─► pick
                                                    └► no ─► Google Books ─► pick, or plain binding
                     5 seconds in total, then the "No cover found" step
```

- The phone asks both services directly. Open Library counts requests per IP address, so this spreads the use instead of concentrating it on one server. No key is needed in the app.
- A lookup happens only when a book is added or its title changes.
- `books.cover_url` holds the image's address. A database check allows only the image hosts of Open Library and Google Books, so nobody can store an address that tracks everyone who opens the shelf.
- `expo-image` keeps loaded covers on the phone. If one fails, the plain binding shows.

`TBD, needs validation via the Open Library and Google Books terms:`

| If the answer is | Then |
|---|---|
| Only linking is allowed | Nothing changes. This is how version 1 is built |
| Saving a copy is allowed, and wanted | Add a public `covers` bucket and one Edge Function that copies the image, allow that host in the check, and update `cover_url`. The app does not change |

Also `TBD`: Google Books' daily quota without a key (via its documentation), whether either requires visible credit, and which host serves Google's images (both via a test lookup in the cover ticket).

## 9. Testing and CI

**CI is already prepared.** The `api-security` job in `.github/workflows/ci.yml` starts a local database, runs `supabase test db`, `supabase db lint` and the security advisors. It is skipped only because `supabase/config.toml` does not exist. The first database PR switches it on.

Two steps are missing from it, and both need a hand-merged change to `ci.yml`:

1. Fail when `database.types.ts` does not match the migrations.
2. Run the simultaneous-action tests.

| Test | Where | Covers |
|---|---|---|
| Access rules | pgTAP in `supabase/tests/` | Every table, read as each of: signed out, pending, rejected, paused, member, lender, borrower, admin, owner, and a member of a **second club** |
| No writes | One pgTAP test | `authenticated` and `anon` have no insert, update or delete on any table in `public`, and `anon` can call only `club_to_join` |
| Functions | pgTAP, one file per group | Each allowed path, each refusal code, and who gets notified |
| Simultaneous actions | One shell script with parallel `psql` sessions | The 101st book, the 31st member, a 4th admin, the 4th book in hand, and two handovers of one book. Exactly one of each pair succeeds. pgTAP cannot do this, because it runs in one session |
| Hourly job | pgTAP | Expiry, each reminder day, two time zones, and a second run that sends nothing |
| App logic | Jest | The 13 states and seven task types, search, shelves and places, dates, error texts |

Test data uses invented names, `example.com` addresses and numbers from the reserved `+1 202 555 01xx` range.

`supabase/config.toml` should use its own port numbers, so this project can run beside other local Supabase projects.

**Releasing a database change:** merge by hand (D51), then `supabase db push` to the live project, then `supabase db advisors --linked`, then the app update. Old builds stay on phones for a while, so a function that a released app uses is never renamed or given a new required argument. Add the new one first and remove the old one later.

## 10. Dependencies

**Needed first, from Adam**

| Item | Blocks |
|---|---|
| Live Supabase project, and himself set as owner by hand once he has signed up | First release |
| A mail service and a sender domain for sign-up and reset emails. `TBD, needs validation via Supabase's Auth email documentation` whether the built-in service can send to members at all | Email sign-up outside development |
| Apple and Google sign-in set up in both consoles and in Supabase | Apple and Google sign-in |
| Expo project, Apple push key, Android push credentials | Push and builds |
| The club's time zone | First release. Development uses UTC |

**What depends on this document:** every ticket in section 15. The later subscription, more clubs and groups build on `clubs` and `memberships`.

## 11. Scaling and lifespan

### Baseline

| | Designed for | Source |
|---|---|---|
| Clubs | 1 | D57 |
| Members | 30 now, 100 at most | D56. `product.md` expects fewer than 200 in the first year |
| Books | 100 now, 500 at most | D56 |
| Loans | 2 per member per month | Assumption |
| Notifications | 15 per member per month | Assumption |
| People using it at the same moment | `TBD, needs an answer from Adam`. The design has room for far more than 100 | Not in `product.md` |

### Growth

Sizes per row and per request are estimates. `TBD, needs validation via measuring the list with 500 seeded books.`

| Resource | Formula | 30 members, 100 books | 100 members, 500 books |
|---|---|---|---|
| Book list, one load | `books × 0.6 KB`, before compression | 60 KB | 300 KB |
| Downloads per month | `members × 3 opens a day × 4 loads × 30 × list size` | 0.65 GB | 10.8 GB before compression |
| Notifications per year | `members × 15 × 12 × 0.5 KB` | 3 MB | 9 MB |
| Loans per year | `members × 2 × 12 × 0.5 KB` | 0.4 MB | 1.2 MB |
| Files | 0 | 0 | 0 |

### Triggers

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
| Club switcher and invitations | A second club | The second club is created | Version 2 | M, **no migration of existing rows** | |
| Subscription | Limits come from a purchase | Version 2 starts | Version 2 | L | |
| Different username or number per club | A person wants two identities | A real request for it | Unknown | L, **hard-to-reverse migration** of `profiles` | |

### Verdict

This design supports about **100 members and 500 books in a club**, and several such clubs in one project. Three things give way, in this order:

1. The product's own limit of 30 members. Raising it is a change to one row.
2. The free plan: the pause after a quiet week, then monthly downloads once a club nears 500 books and 100 active members.
3. Loading the whole book list, somewhere above 1,000 books in one club.

The database itself is nowhere near a limit.

### Cheap now, expensive later

| Decision | What it saves |
|---|---|
| `club_id` on every club-owned row, and in the links | A migration of every table when the second club arrives |
| Memberships instead of roles on the profile | The same |
| Limits as columns on the club | Plan logic spread through functions |
| Profile id separate from the login id | Lost history when an account is deleted |
| Random ids, with the card number only for display | Renumbering, and guessable addresses |
| Club id as an argument of functions that create things | Changing functions that released apps already use |
| Cover as an address in one column | A change to the app if covers are saved later |

## 12. Risks and spikes

| Risk | Effect | Handling |
|---|---|---|
| **Spike:** push sent from Postgres is refused or unreliable | No push | Test on a real phone before the other push work. Fallback: an Edge Function behind the same trigger |
| **Spike:** deleting a login from a Postgres function is not permitted | Deletion is incomplete | Test locally first. Fallback: an Edge Function for the last step |
| **Spike:** the embedded book query is slow with 500 books and access rules | Slow Library | Seed 500 books and measure in the books query ticket. Fallback: one function that returns the list |
| A mistake in an access rule exposes phone numbers | Loss of trust, not reversible | Two-club tests, the no-writes test, and `can_see_number` in one place |
| Sign-up emails do not arrive | Nobody can join by email | Settle the mail service before testers are invited |
| Strangers sign up with the public key and flood "At the door" | Extra work for admins | They see nothing. `TBD, needs validation via Supabase's Auth rate limit settings` for a sensible sign-up limit |
| NativeWind v5 is a release candidate | Styling breaks on an update | Exact versions, upgraded as a pair (already in `CLAUDE.md`) |
| The free plan pauses in a quiet week | The app stops and reminders are missed | `TBD, needs validation via Supabase's pausing policy` whether the hourly job counts as activity. Otherwise move to Pro |
| No backups on the free plan | Lost loan records | `TBD, needs validation via the pricing page`. Until known, export before each `db push`. The export holds phone numbers, so never keep it in this repository |
| A lender or keeper is paused with a book out | A loan nobody can confirm | An admin closes the loan, or completes a keeper change |
| Free text such as a loss note names someone who later leaves | The name stays | Accepted. Only the people involved and admins can read it |

## 13. Changes needed in other documents

Applied on 2026-12-26, apart from the D50 point under "Smaller mismatches". Kept as a record of what changed from the first plan.

### `data-model.md`

**Remove**
- `books.condition`, `books.photo_path`, `books.owner_type`, `profiles.photo_path`
- `profiles.role`, `profiles.status`, `profiles.joined_at` (moved to `memberships`)
- `app_settings` (replaced by `clubs`)
- The paragraph about photo storage buckets, and "profile photo" in the deletion rule

**Add**
- Tables: `clubs`, `memberships`, `meetups`, `meetup_guests`, `club_notices`
- `club_id` on every club-owned table, and links that include it
- `books`: `card_no`, `cloth`, `lost_at`
- `contact_requests.expires_at`
- `notifications`: `club_id`, `title`, `body`, `actor_id`, `dedupe_key`
- `push_tokens.last_seen_at`, and the four notification switches on `profiles`
- Loan status `closed`, for an admin's close

**Change**

| Now | Becomes |
|---|---|
| Role: member, admin | Owner, admin, member, on the membership |
| Status: pending, approved, rejected, suspended, deleted | Pending, approved, rejected, paused, left, on the membership |
| `books.cover_path` | `books.cover_url` |
| An admin's close sets `returned`, or `cancelled` for a handover | Sets `closed`. An unconfirmed handover is cancelled by either person or expires |
| Rule 4: available when `removed_at` is empty and no active loan | Also requires `lost_at` to be empty |
| Rule 5: some changes go through functions | All changes do. The app has no write permission on any table |
| Rule 7: marking lost sets `removed_at` | Sets `lost_at` |
| Rule 9, deletion | Also: refused for a club owner, moves lost club books to the owner, cancels hosted meetups, deletes notifications about the person |
| "Approved" means the profile status | Means an approved membership in that row's club |
| `member_contacts` rule: accepted request or open loan | Also the two keepers of a pending change |
| `loans` readable by approved members | Except cancelled and expired handovers |
| `keeper_transfers`: people involved, admins | All members while pending |
| `contact_requests` | Unchanged, plus the count function |
| One daily job | One hourly job. Reminders from 9:00 in each club's time zone |
| Setup: first admin set by hand | First **owner** set by hand |
| Limits | Add the admin, member and book limits and how they are locked |

### `tech-stack.md`

| Now | Becomes |
|---|---|
| Backend: Postgres, Auth, Storage, Edge Functions | Postgres and Auth. No Storage or Edge Functions in version 1 |
| "Login, database, photos and access rules" | Remove photos |
| Push sent from an Edge Function | Sent from Postgres with `pg_net`, once the spike passes |
| Scheduled work: "Postgres cron" | Same, hourly |
| Storage limit of 1 GB, "about 5,000 photos", compress on the phone | Remove. Watch monthly downloads instead |
| "Look up a cover only when a member adds or edits a book, and save the chosen one" | Save its address. Saving a copy waits for the terms check |
| "The service key stays in Edge Functions" | No service key is used in version 1 |
| "Access rules and loan functions need automated tests" | CI already has the job. It starts with the first migration |

**Add:** the packages in section 7, AsyncStorage for the session, web sign-in for Google and for Apple on Android, and Source Serif 4.

**Add to "Verify before building":** Supabase's free download, database and backup limits. Whether built-in email reaches people outside the team. Sign-up rate limits. Apple token revocation on account deletion. Apple web secret renewal. Google Books quota, credit and image host. Time zone support in Hermes on both platforms.

### Smaller mismatches

- `features.md` section 11 lists `app_settings` and `profiles`. They become `clubs` and `memberships`.
- `features.md` section 1 needs `memberships`, and sections 12 to 14 have no table line.
- `design.md` says each tab has its own stack. One stack gives the same behaviour (section 7).
- `decisions.md` D50 lists the paths that count as docs. `.claude/architecture/` and `.claude/design/` are not among them, so a PR with this file needs Code Review and Verifier.

## 14. Where a spec cannot be built as written

The specs were updated with these defaults on 2026-12-26 (F10 to F15 in `decisions.md`). The missing Delete account link is still an open question.

Each has a default that this document already uses.

| Spec | Problem | Default |
|---|---|---|
| `README.md`, `library.md` | Lost books are hidden from everyone except the lender and admins, but `features.md` 8 says the borrower is notified and can see the note. The notification would open a book they cannot read | The borrower who had it can also open the page and read the note. It is on nobody's shelf except the lender's |
| `explore.md` | "Not yet" on a return only shows a toast, but every task must leave once answered | It also clears "I returned it", so the card leaves and the borrower can say it again. No notification |
| `club-desk.md` | Any approved member can be picked as keeper, but someone without a WhatsApp number cannot lend or arrange a move | The function refuses, and the picker shows them disabled |
| `book.md` | Both people see the stamp moment once, but the other person sees it only by opening the notification | The book page also shows it when the notification is unread |
| `book.md` | "3, 7 or 14 days later" than the due date can still be in the past for a very late book | Counted from today when the book is overdue |
| `joining.md` | Not approved, Paused and Waiting have no way to delete the account | `delete_account` works in every status. The link is missing. See the open questions |
| `joining.md` | Sign in names the club before anyone is signed in, while the name must come from the club record | `club_to_join()` is readable when signed out |
| `profile.md`, `book.md` | Nothing says what happens to a paused member's books | They stay on the shelf, and a request is refused with a message |
| `features.md` 1 and 9 | Deletion is blocked by a kept club book, but a lost one cannot be handed to anyone | Lost club books do not block. The club's owner becomes their keeper |
| `book.md` | After a book is lost, the two people settle it privately, but the number disappears when the loan closes | Built as written. They already have the WhatsApp chat |

## 15. Suggested PRD split

"DB" tickets touch `supabase/` or `.github/` and are merged by hand (D51). Each ticket carries its own tests. All tables come before the functions, so function tickets do not rewrite each other and can run side by side.

### Database

| # | Ticket | Needs | Alongside |
|---|---|---|---|
| DB1 | Supabase project folder, `private` schema, default permissions, `clubs`, `profiles`, `member_contacts`, `memberships`, read rules, two-club test data, generated types | | APP1, APP2 |
| DB2 | CI: type check against migrations, and the simultaneous-action script | DB1 | All |
| DB3 | Tables and read rules for books and lending, with `can_see_number` and `open_request_count` | DB1 | DB4 |
| DB4 | Tables and read rules for notifications, push tokens, meetups and notice, with `private.notify` | DB1 | DB3 |
| DB5 | Joining and profile functions, with the member limit | DB3, DB4 | DB6 to DB14 |
| DB6 | Book functions: add, edit, remove, relist, alerts. Card number and book limit | DB3, DB4 | DB5, DB7 to DB14 |
| DB7 | Request functions | DB3, DB4 | Same |
| DB8 | Handover and return functions, with the borrow limit | DB3, DB4 | Same |
| DB9 | Extension, lost or damaged, admin close | DB3, DB4 | Same |
| DB10 | Review functions | DB3 | Same |
| DB11 | Keeper change and offer functions | DB3, DB4 | Same |
| DB12 | Admin slots, pause, borrow limit | DB3, DB4 | Same |
| DB13 | Meetup and notice functions | DB4 | Same |
| DB14 | Hourly job | DB3, DB4 | Same |
| DB15 | Push from Postgres. **Spike first**, with the token of one test phone. The full check follows APP15 | DB4, APP27 | DB5 to DB14 |
| DB16 | Account deletion. **Spike first**, locally | DB3, DB4 | DB5 to DB14 |

### App

| # | Ticket | Needs | Alongside |
|---|---|---|---|
| APP1 | Colours, type and fonts from `design.md`, light only | | DB1 |
| APP2 | Supabase client, query client, error texts, club dates, `.env.example` | DB1 | APP1 |
| APP3 | Base components: buttons, fields, headers, dock, sheet, toast, lists, empty state | APP1 | APP2 |
| APP4 | Book components: cover, shelf, book row, library card, avatar | APP1 | APP3 |
| APP5 | Checkout card, stamp and stars | APP1 | APP3, APP4 |
| APP6 | Route skeleton, tab bar and status gate | APP2, APP3, DB5 | |
| APP7 | Email sign-in, sign-up, reset and new password | APP6 | APP8, APP10 |
| APP8 | Library card and status screens | APP4, APP6 | APP7 |
| APP9 | Apple and Google sign-in | APP7, APP27 | |
| APP10 | Books and members queries, `book-state`, shelves and search as pure functions. **Measure with 500 books** | APP2, DB3 | APP7, APP8 |
| APP11 | Library shelves, Mine, A to Z index | APP4, APP6, APP10 | APP12 to APP20 |
| APP12 | Search, glow and filters | APP11 | |
| APP13 | Add and edit a book, with cover lookup and the "Add your WhatsApp number" sheet | APP4, APP5, APP6, APP10, DB5, DB6 | APP11, APP14, APP15 |
| APP14 | Book page, checkout card sheet and reviews list, without actions | APP4, APP5, APP6, APP10 | APP11, APP13 |
| APP15 | Notifications list, phone permission, token, opening from a tap | APP6, APP27, DB4, DB5 | APP11 to APP14 |
| APP16 | Request and message sheets. Reuses the number sheet from APP13 | APP13, APP14, DB7 | APP11, APP15 |
| APP17 | Handover, return and stamp moments | APP15, APP16, DB8 | |
| APP18 | Extension, lost or damaged, relist | APP17, DB6, DB9 | APP19 |
| APP19 | Write, edit and delete a review | APP14, DB10 | APP18 |
| APP20 | Remove a book, and offer it to the club | APP14, DB6, DB11 | APP18, APP19 |
| APP21 | Explore: Needs you and Waiting on others | APP17, APP18, DB11 | APP22, APP23 |
| APP22 | Meetups and club notice | APP6, APP10, DB13 | APP11 to APP21 |
| APP23 | Profile, edit profile, notification settings, another member | APP4, APP10, DB5 | Same |
| APP24 | Delete account | APP23, DB16 | |
| APP25 | Club desk: members and admin slots | APP10, APP23, DB12 | APP26 |
| APP26 | Club desk: loans, club books, offers, borrow limit | APP13, APP23, DB9, DB11, DB12 | APP25 |
| APP27 | EAS builds and over-the-air updates. Do it early: push and Apple sign-in need the app's own build on a phone. `TBD, needs validation via the Expo SDK 57 docs` for exactly what Expo Go still supports | APP2 | APP3 to APP8 |
| APP28 | Explore: At the door, with approve and decline | APP6, APP10, DB5 | APP11 to APP20 |

**Shortest path to something usable:** DB1, DB3 to DB8, APP1 to APP8, APP10, APP11, APP13 to APP17, APP27 and APP28. That is a club that can join, list, request, hand over and return, with every open step on the book page.

```
DB1 ─► DB3, DB4 ─► DB5 … DB16 (parallel)
  └─► APP2 ─► APP27 ─► DB15, APP9, APP15
        └───► APP6 ─► APP7, APP8
APP1 ─► APP3, APP4, APP5 ─┘
        APP10 ─► APP11, APP28, APP13, APP14 ─► APP16 ─► APP17 ─► APP18 ─► APP21
```

## 16. Open questions

The middle column is what will be built if nobody answers. Every one of them can change later at little cost.

**About the club**

| Question | Built as | If the answer differs |
|---|---|---|
| Which city sets the time zone? | `UTC` in development. Must be set before release | One value |
| Pass The Story will pass 30 members. Are its limits raised by hand? | The free limits | One row |
| How many people use the app at the same moment? | Room for more than 100 | Update section 11 |
| How does ownership pass to someone else? | By hand in the database, both rows in one transaction | One owner function and a screen |
| Who are the other admins? | Given by the owner in the app | |

**About behaviour**

| Question | Built as | If the answer differs |
|---|---|---|
| Can a rejected person ask again? A mistaken tap on Decline has no way back on screen | No. `answer_join` already accepts a rejected person, so an admin list could undo it | A button, or one condition in `ask_to_join` |
| Should pending, rejected and paused people be able to delete their account? `TBD, needs validation via Apple's guideline 5.1.1` | The function allows it, no link is shown | A link |
| Does Not approved show a way to contact the club? | No | One column on `clubs` and a button |
| What happens to a paused member's books? | They stay listed, and requests are refused | Hide them with one filter |
| "Not yet" on a handover: cancel, or keep it open? | Cancels. The request stays accepted for seven more days | The button does nothing on the server |
| "Not yet" on a return: is the borrower told? | No | One notification type |
| A WhatsApp button during a loan? | Access already allows it. Not drawn | A button |
| Do meetups need a guest limit? | None | One column, and a lock in `set_going` |
| Do meetups use the club's time zone? | Yes | |
| Is language free text or a fixed list? | Free text, tidied, with languages already in use offered first | An enum and a small clean-up |
| Is Apple sign-in needed on Android? | Yes, through the browser | Hide the button there |

**About the later subscription** (nothing in version 1 depends on these)
- How many admin slots does it give at most?
- What does "Your own look" let a club change?

**From `decisions.md`**
- Does the PTS team agree with the success measures in `product.md`?
