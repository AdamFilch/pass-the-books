# Data model

The planned version 1 database in Supabase Postgres. Names and types are a starting point for the architecture step. Behaviour is in [features.md](features.md).

## Changes from the first draft

- There is no `password` column. Supabase Auth stores passwords (D35).
- A book's owner and the person storing it are separate, so the club can own a book that a member keeps (D7).
- Requests are separate from loans, because several people can be in contact about one available book (D10).
- WhatsApp numbers are in their own table, because access rules apply to whole rows.
- Availability is not stored. It is worked out from loans.

## Tables

### People

| Table | Columns |
|---|---|
| `profiles` | `id`, `auth_user_id` (empty after deletion), `username` (unique), `name`, `photo_path`, `role` (member, admin), `status` (pending, approved, rejected, suspended, deleted), `joined_at` |
| `member_contacts` | `profile_id`, `whatsapp_number` in international format |

`profiles.id` is separate from the login id, so deleting a login does not delete loan history.

### Books

| Table | Columns |
|---|---|
| `books` | `id`, `title`, `author`, `genre`, `language`, `condition` (new, good, worn), `photo_path`, `cover_path`, `owner_type` (member, club), `owner_id` (empty for club books), `keeper_id`, `loan_days` (default 14), `added_at`, `removed_at` |
| `keeper_transfers` | `id`, `book_id`, `from_id`, `to_id`, `from_confirmed_at`, `to_confirmed_at`, `status` (pending, completed, cancelled), `created_by`, `admin_reason` |
| `donations` | `id`, `book_id`, `donor_id`, `status` (offered, accepted, declined, withdrawn), `reviewed_by`, `created_at` |
| `book_alerts` | `book_id`, `profile_id` |

`keeper_id` is always the lender. For a member-owned book it equals `owner_id`.

### Lending

| Table | Columns |
|---|---|
| `contact_requests` | `id`, `book_id`, `requester_id`, `lender_id`, `status` (pending, accepted, declined, cancelled, expired, closed), `created_at`, `answered_at` |
| `loans` | `id`, `book_id`, `lender_id`, `borrower_id`, `status` (awaiting_borrower, active, returned, lost, damaged, cancelled, expired), `created_at`, `handed_over_at`, `due_on`, `borrower_returned_at`, `closed_at`, `closed_by` |
| `loan_notes` | `loan_id`, `note`, `author_id`, `created_at` |
| `loan_extensions` | `id`, `loan_id`, `requested_due_on`, `status` (pending, approved, declined, cancelled) |
| `reviews` | `id`, `loan_id` (unique), `stars` (1 to 5), `comment`, `created_at` |

`loan_notes` is separate because loan history is visible to all approved members, while notes about loss, damage or an admin's reason are not.

### System

| Table | Columns |
|---|---|
| `notifications` | `id`, `profile_id`, `type`, related record ids, `created_at`, `read_at` |
| `push_tokens` | `profile_id`, `token` |
| `app_settings` | One row: `borrow_limit` (default 3), `time_zone` |

## Loan states

| From | To | Who |
|---|---|---|
| (none) | `awaiting_borrower` | Lender, for a requester they accepted |
| `awaiting_borrower` | `active` | Borrower confirms receipt |
| `awaiting_borrower` | `cancelled` | Lender cancels, borrower refuses, or an admin closes it |
| `awaiting_borrower` | `expired` | Scheduled job, after 7 days |
| `active` | `returned` | Lender, or an admin with a reason |
| `active` | `lost` or `damaged` | Lender with a note, or an admin with a reason |

An open loan is `awaiting_borrower` or `active`. "Overdue" is not a state: it means an active loan whose `due_on` has passed.

## Request states

| From | To | Who |
|---|---|---|
| `pending` | `accepted` or `declined` | Lender |
| `pending` or `accepted` | `cancelled` | Requester |
| `pending` or `accepted` | `closed` | System, when a handover is confirmed, the book is removed or its keeper changes |
| `pending` or `accepted` | `expired` | Scheduled job, 7 days after creation or acceptance |

An accepted request does not expire while its own handover awaits confirmation.

## Rules enforced in the database

1. **One open loan per book:** a partial unique index on `loans.book_id` for open states.
2. **One open request per member per book:** a partial unique index for pending and accepted states.
3. **Borrow limit:** checked when a handover starts and again when it is confirmed, with the borrower's row locked so two handovers cannot both pass.
4. **Availability:** a book is available when `removed_at` is empty and it has no active loan.
5. **State changes:** requests, loans, extensions, transfers, donations, approvals and roles change only through Postgres functions. Each checks the caller and the current state.
6. **Confirming a handover** starts the loan, sets the due date and closes the book's other requests in one transaction.
7. **Marking a book lost** closes the loan and sets `books.removed_at` in one transaction.
8. **Transfers and donations** cannot start or complete while the book has an open loan. A handover cannot start while a transfer is pending.
9. **Account deletion** runs on the server. It refuses while the member has an open loan or keeps a club book. Otherwise it removes their own books from browsing, closes their open requests, withdraws open donation offers, deletes their contact, tokens, alerts, notifications and profile photo, replaces their name and username, and deletes the login.

## Access rules

Row Level Security is on for every table. "Approved" means `profiles.status = approved`.

| Data | Who can read it |
|---|---|
| Own profile | The person, in any status |
| Other profiles, books, loans, reviews | Approved members |
| `member_contacts` | The person, admins, and the other person in an accepted request or an open loan |
| `contact_requests` | Requester, lender, admins |
| `loan_notes`, `loan_extensions` | Lender, borrower, admins |
| `keeper_transfers`, `donations` | People involved, admins |
| `notifications`, `push_tokens`, `book_alerts` | The person only |
| `app_settings` | Approved members read, admins change |

Book photos and profile photos are in private storage buckets that approved members can read. A member can upload only to their own folder.

## Scheduled jobs

One daily job, safe to run twice, does the following:

- Reminds people about requests and handovers close to expiry, then expires them at 7 days.
- Sends due-soon and overdue reminders.

The proposed timing is a reminder on day 5 for requests and handovers, 3 days before and on the due date for loans, then every 3 days while overdue. The PTS team can adjust this before launch.

## Setup note

The first admin (Adam) is set by hand in the Supabase dashboard. After that, admins approve members and promote other admins in the app.
