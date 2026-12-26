# Data model

The version 1 database in Supabase Postgres, in short. The [architecture](../architecture/pass-the-books.md) has the types, checks, indexes, every function and the reasons. Behaviour is in [features.md](features.md).

## Main ideas

- Every club-owned row has a `club_id`, and links between rows include it, so the database refuses to mix clubs. Version 1 has one club (D57).
- Role and status belong to a **membership**, which is one person in one club. Username and WhatsApp number belong to the person.
- A book's owner and its keeper are separate, so the club can own a book that a member keeps (D7).
- Requests are separate from loans, because several people can be in contact about one available book (D10).
- WhatsApp numbers are in their own table, because access rules apply to whole rows.
- Availability is worked out from loans and never stored.
- The app has no write permission on any table. Every change goes through a Postgres function.
- Supabase Auth stores passwords (D35). There are no uploaded files (D59, D60).

## Tables

### People and clubs

| Table | Columns |
|---|---|
| `clubs` | `id`, `name`, `short_name`, `time_zone`, `borrow_limit` (default 3), `admin_limit` (3), `member_limit` (30), `book_limit` (100), `next_card_no`, `created_at` |
| `profiles` | `id`, `auth_user_id` (empty after deletion), `username` (unique), `name`, four notification switches (`push_enabled`, `push_due`, `push_requests`, `push_meetups`), `created_at`, `deleted_at` |
| `member_contacts` | `profile_id`, `whatsapp_number` in international format, `updated_at` |
| `memberships` | `club_id`, `profile_id`, `role` (owner, admin, member), `status` (pending, approved, rejected, paused, left), `asked_at`, `joined_at`, `decided_by` |

`profiles.id` is separate from the login id, so deleting a login does not delete loan history.

### Books

| Table | Columns |
|---|---|
| `books` | `id`, `club_id`, `card_no` (unique in the club, never changes), `title`, `author`, `genre`, `language`, `loan_days` (default 14), `cover_url` (empty for a plain binding), `cloth` (0 to 3), `owner_id` (empty for club books), `keeper_id`, `added_at`, `lost_at`, `removed_at` |
| `keeper_transfers` | `id`, `club_id`, `book_id`, `from_id`, `to_id`, `from_confirmed_at`, `to_confirmed_at`, `status` (pending, completed, cancelled), `created_by`, `admin_reason`, `created_at` |
| `donations` | `id`, `club_id`, `book_id`, `donor_id`, `status` (offered, accepted, declined, withdrawn), `reviewed_by`, `created_at` |
| `book_alerts` | `book_id`, `profile_id`, `club_id` |

`keeper_id` is always the lender. For a member-owned book it equals `owner_id`. A book is **listed** when `lost_at` and `removed_at` are both empty.

### Lending

| Table | Columns |
|---|---|
| `contact_requests` | `id`, `club_id`, `book_id`, `requester_id`, `lender_id`, `status` (pending, accepted, declined, cancelled, expired, closed), `created_at`, `answered_at`, `expires_at` |
| `loans` | `id`, `club_id`, `book_id`, `lender_id`, `borrower_id`, `status` (awaiting_borrower, active, returned, lost, damaged, closed, cancelled, expired), `created_at`, `handed_over_at`, `due_on`, `borrower_returned_at`, `closed_at`, `closed_by` |
| `loan_notes` | `loan_id`, `club_id`, `note`, `author_id`, `created_at` |
| `loan_extensions` | `id`, `club_id`, `loan_id`, `requested_due_on`, `status` (pending, approved, declined, cancelled), `created_at` |
| `reviews` | `loan_id`, `club_id`, `stars` (1 to 5), `comment`, `created_at`, `updated_at` |

`loan_notes` is separate because loan history is visible to all approved members, while notes about loss, damage or an admin's reason are not.

### Meetups, notice, notifications

| Table | Columns |
|---|---|
| `meetups` | `id`, `club_id`, `host_id`, `title`, `place`, `meets_on`, `meets_at`, `note`, `created_at` |
| `meetup_guests` | `meetup_id`, `profile_id`, `club_id`. The host is not in this table |
| `club_notices` | `club_id` (key, so one per club), `message`, `posted_by`, `posted_at` |
| `notifications` | `id`, `club_id`, `profile_id`, `type`, `title`, `body`, `actor_id`, related record ids, `dedupe_key`, `created_at`, `read_at` |
| `push_tokens` | `token`, `profile_id`, `last_seen_at` |

## Loan states

| From | To | Who |
|---|---|---|
| (none) | `awaiting_borrower` | Lender, for a requester they accepted |
| `awaiting_borrower` | `active` | Borrower confirms receipt |
| `awaiting_borrower` | `cancelled` | Lender cancels or borrower refuses |
| `awaiting_borrower` | `expired` | Hourly job, after 7 days |
| `active` | `returned` | Lender |
| `active` | `lost` or `damaged` | Lender, with a note |
| `active` | `closed` | Admin, with a reason |

An open loan is `awaiting_borrower` or `active`. "Overdue" is not a state: it means an active loan whose `due_on` has passed. Only a `returned` loan can be reviewed.

## Request states

| From | To | Who |
|---|---|---|
| `pending` | `accepted` or `declined` | Lender |
| `pending` or `accepted` | `cancelled` | Requester |
| `pending` or `accepted` | `closed` | System, when a handover is confirmed, the book is removed or its keeper changes |
| `pending` or `accepted` | `expired` | Hourly job, 7 days after creation or acceptance |

An accepted request does not expire while its own handover awaits confirmation.

## Rules enforced in the database

1. **One open loan per book**, and **one open request per member per book**, by partial unique indexes.
2. **Borrow limit:** checked when a handover starts and again when it is confirmed, with the borrower's row locked.
3. **Club limits:** admins, members and books are counted with the club's row locked, so two actions cannot both take the last place. The owner is not counted as an admin. Approved and paused people count as members. Only listed books count.
4. **Availability:** a book is available when it is listed and has no active loan.
5. **State changes:** each function checks the caller and the current state.
6. **Confirming a handover** starts the loan, sets the due date and closes the book's other requests in one transaction.
7. **Marking a book lost** closes the loan and sets `books.lost_at` in one transaction.
8. **Transfers and donations** cannot start or complete while the book has an open loan. A handover cannot start while a transfer is pending.
9. **Account deletion** runs on the server. It refuses for a club's owner, and while the member has an open loan or keeps a listed club book. Otherwise it removes their own books, closes their open requests, withdraws offers, cancels meetups they host, moves lost club books to the owner, deletes their contact, tokens, alerts and every notification to or about them, replaces their name, clears their username and deletes the login.

## Access rules

Row Level Security is on for every table. "Member" means an approved membership in the club that the row belongs to.

| Data | Who can read it |
|---|---|
| Own profile and membership | The person, in any status |
| Other profiles and memberships | Members of the same club. Pending and rejected people are visible only to admins |
| `clubs`, `reviews`, `meetups`, `meetup_guests`, `club_notices` | Members |
| `books` | Listed: members. Lost: the lender, admins, and the borrower who had it. Removed: nobody |
| `loans` | Members, except cancelled and expired handovers, which only the two people and admins see |
| `member_contacts` | The person, admins, and the other person in an accepted request, an open loan or a pending keeper change |
| `contact_requests` | Requester, lender, admins. Other members get only a count, from a function |
| `loan_notes`, `loan_extensions` | Lender, borrower, admins |
| `keeper_transfers` | Members while pending, then the two keepers and admins |
| `donations` | Donor, admins |
| `notifications`, `book_alerts` | The person only |
| `push_tokens` | Nobody through the API |

## Scheduled job

One hourly job, safe to run twice, does the following:

- Expires requests and handovers at 7 days, with a reminder on day 5.
- Sends due-date reminders from 9:00 in each club's time zone: 3 days before, on the due date, then every 3 days while overdue. The PTS team can adjust this before launch.
- Deletes push tokens not seen for 60 days.

## Setup note

The first owner (Adam) is set by hand in the Supabase dashboard. After that, admins approve members and the owner gives admin slots in the app.
