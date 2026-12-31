# Backend

Rules for every migration, access rule and Postgres function. Tables are in [data-model.md](data-model.md). Each function is described in the file of its [feature](features.md).

## How the app and the database talk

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

## How a club is kept separate

Five layers, each enough to stop a different mistake:

1. **Every club-owned row has a `club_id`.**
2. **Links include `club_id`**, so the database refuses a row that mixes two clubs.
3. **Every read rule** starts with `club_id in (select private.my_clubs())`, which returns only clubs where the caller is approved.
4. **Every function** takes the club from the row it changes, or from an argument, and checks the caller's membership of that club before anything else.
5. **Tests** run against two clubs, and fail if a member of one can read or change anything in the other.

## Permissions

- `anon` and `authenticated` have no insert, update or delete permission on any table.
- `authenticated` has `select` on the tables below. `anon` has none.
- Default permissions for new tables and functions are revoked in the first migration, so a forgotten grant fails closed.
- Every function called by the app is `security definer` with `set search_path = ''`, in `public`, and is granted by name to `authenticated`. `anon` can call none.
- Helpers live in a `private` schema that the API does not expose.

| Helper in `private` | Returns |
|---|---|
| `my_profile_id()` | The caller's profile id, or null |
| `my_clubs()` | Clubs where the caller is approved |
| `my_admin_clubs()` | Clubs where the caller is an approved admin or owner |
| `can_see_number(profile_id)` | The WhatsApp rule below |
| `require_member(club_id)`, `require_admin(club_id)`, `require_owner(club_id)` | The caller's profile id, or an error |
| `require_settled(profile_id)` | Nothing, or an error. See [the settle check](features/accounts.md#the-settle-check) |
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

## Read rules for every table

"Me" is the caller. Every club-owned row also needs `club_id` in my approved clubs, unless the row says otherwise.

| Table | Who can read a row |
|---|---|
| `clubs` | Approved members of it, without `join_code` (column permissions) |
| `profiles` | Me in any status. Others: people whose membership in one of my clubs is `approved`, `paused` or `left`. Admins also see `pending` and `rejected` |
| `memberships` | The same as `profiles` |
| `member_contacts` | Me, or `private.can_see_number(profile_id)` |
| `books` | Listed: any member. Lost: the lender, admins, and the person who had it when it was lost. Removed: nobody. Owners get their packed books from `my_packed_books` |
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

## Who can see a WhatsApp number

`can_see_number(other)` is true when, in a club where I am approved, at least one of these holds:

1. I am an admin there, and the other person is approved or paused there (F6).
2. We are the two people in an `accepted` request whose `expires_at` has not passed.
3. We are the lender and borrower of an open loan.
4. We are the two keepers in a `pending` keeper change.

The rule checks `expires_at` itself, so a number disappears at the exact moment, not when the hourly job runs. The app asks for a number only when the WhatsApp sheet opens, and never writes it to the phone's storage.

## Functions

- The app calls `supabase.rpc('name', { p_... })`. All arguments start with `p_`.
- Functions return nothing unless the feature file says so. The app refreshes afterwards.
- A refusal is raised as `P0001`, with a code in `message` and facts in `detail`, for example `borrow_limit` with `{"name":"Omar","limit":3}`. The app turns the code into text. Database text never reaches the screen.
- Every function that takes a club or a row can also raise `not_a_member` and `not_found`. Admin functions can raise `not_admin`, and owner functions `not_owner`. The feature files do not repeat these.

```sql
create function public.cancel_request(p_request_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.my_profile_id();
  requested_book uuid;
begin
  select r.book_id into requested_book
    from public.contact_requests r
   where r.id = p_request_id
     and r.requester_id = me
     and r.club_id in (select private.my_clubs());

  perform 1 from public.books b where b.id = requested_book for no key update;

  if exists (
    select 1 from public.loans l
     where l.book_id = requested_book
       and l.borrower_id = me
       and l.status = 'awaiting_borrower'
  ) then
    raise exception 'handover_open';
  end if;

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

## Limits and simultaneous actions

Two tools cover every case: a unique index where "at most one" is enough, and a row lock where something must be counted.

| Rule | What enforces it |
|---|---|
| One open loan per book | Unique partial index, and the book row lock |
| One open request per person per book | Unique partial index |
| One pending extension, keeper change or offer | Unique partial indexes |
| One owner per club | Unique partial index |
| One club at a time | Unique partial index on the person. `ask_to_join` and `create_club` turn a conflict into `in_a_club` |
| One notice per club | Primary key |
| Card numbers in order, no repeats, no gaps | `update clubs set next_card_no = next_card_no + 1 returning ...` inside `add_book`. A failed save rolls the number back |
| Book limit | The same club row is locked by that update, then listed books are counted. Also in `relist_book` and `shelve_books` |
| Member limit | `answer_join` locks the club row, then counts approved and paused people |
| Admin limit | `give_admin` locks the club row, changes roles, then counts |
| Borrow limit | `start_handover` and `confirm_handover` lock the borrower's membership row, then count open loans in this club |
| A loan never starts during a keeper change, and the reverse | Both lock the book row first |

**Lock order**, to avoid two functions waiting for each other: club, then book, then membership, then the rest. A function that receives a request or loan id reads the book id first, locks the book, then reads the request or loan again.

`leave_club` and `delete_account` lock the club, then the person's books, then their membership, before the settle check. So a handover cannot start, and nobody can be approved into a closing club, while they run. `give_ownership` locks the club too.

Locks use `for no key update`, so ordinary inserts that only refer to a club or book do not wait.

A lower limit never removes anything. It only makes the next check fail.

## Tests and CI

The `api-security` job in `.github/workflows/ci.yml` starts a local database, runs `supabase test db`, fails when `src/lib/database.types.ts` does not match the migrations, runs the simultaneous-action tests, then runs `supabase db lint` and the security advisors.

`supabase/tests/races.sh` runs those tests against the local database with `psql`, which must be on `PATH`. To install it on a Mac, run `brew install libpq`, then add `/opt/homebrew/opt/libpq/bin` to `PATH`, because Homebrew does not do that for this package. Each folder in `supabase/tests/races/` is one case:

| File | Holds |
|---|---|
| `setup.psql` | The rows the case needs, committed before the two sessions start |
| `a.psql`, `b.psql` | The two actions, run at the same moment, each in its own transaction |
| `cleanup.psql` | Removes what setup and the actions added. It runs even when the case fails |
| `a.expect`, `b.expect` | Text that the error must contain when that session loses. A blank or missing file fails the case |

To add a case, add a folder. The files end in `.psql` so that `supabase test db` does not run them as pgTAP tests.

| Test | Where | Covers |
|---|---|---|
| Access rules | pgTAP in `supabase/tests/` | Every table, read as each of: signed out, pending, rejected, paused, member, lender, borrower, admin, owner, and a member of a **second club** |
| No writes | One pgTAP test | `authenticated` and `anon` have no insert, update or delete on any table in `public`, and `anon` can call no function |
| Functions | pgTAP, one file per group | Each allowed path, each refusal code, and who gets notified |
| Simultaneous actions | One shell script with parallel `psql` sessions | The 101st book, the 31st member, a 4th admin, the 4th book in hand, two handovers of one book, one person asking to join two clubs, and leaving while a handover starts. Exactly one of each pair succeeds. pgTAP cannot do this, because it runs in one session |
| Hourly job | pgTAP | Expiry, each reminder day, two time zones, and a second run that sends nothing |

App logic is tested with Jest. See [app.md](app.md#tests).

To load 500 more books into the first seed club for measuring, run `psql postgresql://postgres:postgres@127.0.0.1:55322/postgres -v ON_ERROR_STOP=1 -f supabase/seeds/many-books.sql` after `supabase db reset`.

Test data uses invented names, `example.com` addresses and numbers from the reserved `+1 202 555 01xx` range.

`supabase/config.toml` should use its own port numbers, so this project can run beside other local Supabase projects.

## Releasing

**Releasing a database change:** merge by hand (D51), then `supabase db push` to the live project, then `supabase db advisors --linked`, then the app update. Old builds stay on phones for a while, so a function that a released app uses is never renamed or given a new required argument. Add the new one first and remove the old one later.
