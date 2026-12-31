# Data model

Every table in the version 1 database (Supabase Postgres). Who can read each one is in [backend.md](backend.md#read-rules-for-every-table).

## Main ideas

- Every club-owned row has a `club_id`, and links between rows include it, so the database refuses to mix clubs. There are many clubs, and a person is in one at a time (D62).
- Role and status belong to a **membership**, which is one person in one club. Username and WhatsApp number belong to the person.
- A book's owner and its keeper are separate, so the club can own a book that a member keeps (D7).
- Requests are separate from loans, because several people can be in contact about one available book (D10).
- WhatsApp numbers are in their own table, because access rules apply to whole rows.
- Availability is worked out from loans and never stored.
- Supabase Auth stores passwords (D35). There are no uploaded files (D59, D60).

## Conventions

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

## People and clubs

**`clubs`**

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, key | |
| `name`, `short_name` | text | "Pass The Story", "PTS" |
| `join_code` | text, unique | 6 characters from `A-Z` and `2-9` without `I` and `O`. Not in the column permissions: admins get it from `get_me` |
| `time_zone` | text | IANA name, sent by the phone that started the club |
| `borrow_limit` | smallint, default 3 | Check 1 to 10 |
| `admin_limit`, `member_limit`, `book_limit` | integer, default 3, 30, 100 | Raising a club's limits, by hand or by a later subscription, is an update of this row |
| `next_card_no` | integer, default 1 | The next checkout card number |
| `created_at` | timestamptz | |

No club is inserted by a migration. `create_club` makes every one, Pass The Story included. A club whose last member left keeps its row, without an owner.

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
| `status` | enum `pending`, `approved`, `rejected`, `paused`, `left` | `left` is set when a person leaves the club or deletes their account |
| `asked_at`, `joined_at` | timestamptz | `joined_at` is the moment of approval |
| `decided_by` | uuid, null | Who approved or rejected, for "June already let Priya in" |

- Unique partial index on `club_id` where `role = 'owner'`: one owner per club.
- Unique partial index on `profile_id` where `status in ('pending', 'approved', 'paused')`: one club at a time.
- Check: an owner is always `approved`, so an owner cannot be paused.
- Index on `(profile_id)`.

## Books

**`books`**

| Column | Type | Notes |
|---|---|---|
| `id`, `club_id` | uuid | Unique `(id, club_id)` as a target for links |
| `card_no` | integer | Unique `(club_id, card_no)`. Never changes |
| `title`, `author` | text | Up to 200 and 120 characters |
| `genre` | enum | The twelve values in D42 |
| `language` | text | Trimmed and capitalised on save |
| `loan_days` | smallint, default 14 | Check 1 to 90 |
| `cover_url` | text, null | Null means a plain binding. See [covers](features/books.md#covers) |
| `cloth` | smallint | 0 to 3. Always set, so a broken cover still has a binding |
| `owner_id` | uuid, null | Null means the club owns it. No separate owner type is needed |
| `keeper_id` | uuid | Always the lender. Check: `owner_id is null or owner_id = keeper_id` |
| `added_at`, `lost_at`, `removed_at` | timestamptz | Listed means both `lost_at` and `removed_at` are null |
| `packed_at` | timestamptz, null | Set together with `removed_at` when the owner leaves the club. It means the book waits to be shared in the next one. Check: null unless `removed_at` is set and `owner_id` is not null |

Damage is not a book state. It is the ending of a loan, and the book stays listed. Availability is never stored.

**`keeper_transfers`**: `id`, `club_id`, `book_id`, `from_id`, `to_id`, `from_confirmed_at`, `to_confirmed_at`, `status` (`pending`, `completed`, `cancelled`), `created_by`, `admin_reason`, `created_at`. One pending per book (partial unique index).

**`donations`**: `id`, `club_id`, `book_id`, `donor_id`, `status` (`offered`, `accepted`, `declined`, `withdrawn`), `reviewed_by`, `created_at`. One offered per book.

**`book_alerts`**: key `(book_id, profile_id)`, plus `club_id`.

`keeper_id` is always the lender. For a member-owned book it equals `owner_id`. A book is **listed** when `lost_at` and `removed_at` are both empty.

## Lending

**`contact_requests`**: `id`, `club_id`, `book_id`, `requester_id`, `lender_id`, `status` (`pending`, `accepted`, `declined`, `cancelled`, `expired`, `closed`), `created_at`, `answered_at`, `expires_at`.
- `expires_at` is seven days after creation, and is set again to seven days after acceptance.
- One open request per person per book (partial unique index on `(book_id, requester_id)`).

**`loans`**: `id`, `club_id`, `book_id`, `lender_id`, `borrower_id`, `status`, `created_at`, `handed_over_at`, `due_on` (date), `borrower_returned_at`, `closed_at`, `closed_by`.
- One open loan per book (partial unique index on `book_id`).
- Index on `(borrower_id)` for open loans.

### Loan states

| Loan from | To | Who |
|---|---|---|
| (none) | `awaiting_borrower` | Lender, for someone whose request they accepted |
| `awaiting_borrower` | `active` | Borrower |
| `awaiting_borrower` | `cancelled` | Lender or borrower |
| `awaiting_borrower` | `expired` | Hourly job, after 7 days |
| `active` | `returned` | Lender |
| `active` | `lost`, `damaged` | Lender, with a note |
| `active` | `closed` | Admin, with a reason |

An admin's close is stored as `closed`, not `returned`, because the checkout card needs a CLOSED stamp and only a `returned` loan can be reviewed.

An open loan is `awaiting_borrower` or `active`. "Overdue" is not a state: it means an active loan whose `due_on` has passed. Only a `returned` loan can be reviewed.

### Request states

| From | To | Who |
|---|---|---|
| `pending` | `accepted` or `declined` | Lender |
| `pending` or `accepted` | `cancelled` | Requester |
| `pending` or `accepted` | `closed` | System, when a handover is confirmed, the book is removed or its keeper changes |
| `pending` or `accepted` | `expired` | Hourly job, 7 days after creation or acceptance |

An accepted request does not expire while its own handover awaits confirmation.

### Notes, extensions and reviews

**`loan_notes`**: `loan_id` (key), `club_id`, `note`, `author_id`, `created_at`. One per loan. Holds loss and damage notes and the admin's reason.

`loan_notes` is separate because loan history is visible to all approved members, while notes about loss, damage or an admin's reason are not.

**`loan_extensions`**: `id`, `club_id`, `loan_id`, `requested_due_on`, `status` (`pending`, `approved`, `declined`, `cancelled`), `created_at`. One pending per loan.

**`reviews`**: `loan_id` (key), `club_id`, `stars` (1 to 5), `comment` (up to 1,000), `created_at`, `updated_at`. The reviewer and the book come from the loan.

## Meetups, notice, notifications

**`meetups`**: `id`, `club_id`, `host_id`, `title`, `place`, `meets_on` (date), `meets_at` (time), `note`, `created_at`. Date and time are stored as the host typed them and always mean the club's time zone, so nothing is converted for display. Cancelling deletes the row.

**`meetup_guests`**: key `(meetup_id, profile_id)`, plus `club_id`. The host is **not** in this table. Deleting a meetup deletes its guests. "8 going" is guests plus one, and "4 guests get a notification" is the number of rows.

**`club_notices`**: `club_id` (key), `message` (1 to 280), `posted_by`, `posted_at`. The key makes a second notice impossible.

**`notifications`**

| Column | Notes |
|---|---|
| `id`, `club_id`, `profile_id` | `profile_id` is who receives it |
| `type` | Enum, listed in [notifications.md](features/notifications.md#types) |
| `title`, `body` | Written once by the database, used by both the list and the push |
| `actor_id`, `book_id`, `loan_id`, `meetup_id` | Null when not relevant. `meetup_id` is set to null when the meetup is deleted. A notification is deleted with its actor's membership, which `cancel_join` can delete, because its text names them |
| `dedupe_key` | Unique with `profile_id`. Stops a repeated reminder |
| `created_at`, `read_at` | Index on `(profile_id, created_at desc)` |

**`push_tokens`**: `token` (key), `profile_id`, `last_seen_at`. The token is the key, so a phone that changes hands moves to the new account.

## Availability

A book is available when it is listed and has no active loan.

## Storage

None. There are no photo uploads (D59, D60), so version 1 has no storage bucket.
