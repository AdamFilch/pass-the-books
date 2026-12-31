# Notifications

**Status:** Partial  
**Screens:** [explore](../../design/specs/explore.md), [profile](../../design/specs/profile.md) (settings)  
**Tables:** `notifications`, `push_tokens`, `book_alerts`  
**Related:** every feature that sends one, [what updates an open screen](../app.md#what-updates-an-open-screen)

## Behaviour

Every notification appears in the in-app list and is also sent as a push notification if allowed.

## Types

| Type | To | Switch | Icon | Opens |
|---|---|---|---|---|
| `join_asked` | Admins | Account | `ask` | Explore |
| `join_approved`, `join_rejected` | The person | Account | `ok` | The welcome screen the first time, then Explore. Otherwise their status screen |
| `admin_given`, `admin_removed`, `owner_given` | The person | Account | `ok` | Profile |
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

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `save_notification_settings(p_push, p_due, p_requests, p_meetups)` | Signed in | | |
| `register_push_token(p_token)`, `remove_push_token(p_token)` | Signed in | Register moves the token to the caller and updates `last_seen_at`. A caller with no profile yet only takes the token away from the old account. Remove deletes the caller's own token and ignores anyone else's | |
| `read_notification(p_id)` | The receiver, in any membership status | Sets `read_at` once. Anyone else's notification is `not_found` | |

## Sending a push

```
function changes data ─► private.notify() ─► row in notifications
                                              └─► trigger: switches on? tokens?
                                                   └─► pg_net ─► Expo push service
```

- The trigger posts straight to Expo's push service. This needs no extra deployment, no shared secret and no second language.
- The request is queued after the transaction commits. The trigger catches its own errors, so a push problem can never undo a loan.
- The push carries the title, the text, the notification id, the type and the related ids. It never carries a phone number.
- Tokens not seen for 60 days are deleted by the hourly job. The app refreshes its token at every start.
- `TBD, needs validation via a spike on a real phone:` that Expo accepts the request format `pg_net` sends, and whether an access token is needed. If it fails, the trigger calls an Edge Function instead, and nothing else changes.
- Shortcut taken: failed deliveries are not retried, and an uninstalled app keeps its token for up to 60 days. The in-app list is the reliable record.

## Hourly job

`pg_cron` runs `private.hourly_job()`. Running it twice does no harm.

| Step | When |
|---|---|
| Expire requests past `expires_at` | Every hour. Skips an accepted request whose own handover is open |
| Expire handovers after 7 days | Every hour |
| Remind about a request or handover on day 5 | Every hour, once each through `dedupe_key` |
| Due-date reminders: 3 days before, on the day, then every 3 days while overdue | For each club, once its local time is 9:00 or later. The key contains the date, so each is sent once, and a missed hour is caught up |
| Delete push tokens not seen for 60 days | Every hour |

Hourly rather than daily lets each club use its own time zone, and closes requests close to their real expiry. Functions also check `expires_at`, so nobody can act on an expired request in between.

Adam can adjust the reminder days before launch.

## Acceptance criteria

- [ ] Turning off push does not remove anything from the in-app list.
- [ ] Tapping a notification opens the related book or meetup.
- [ ] Push text never includes a phone number.
