# Meetups and club notice

**Status:** Not built  
**Screens:** [explore](../../design/specs/explore.md)  
**Tables:** `meetups`, `meetup_guests`, `club_notices`  
**Related:** [notifications](notifications.md)

## Meetups

- Any member can host a meetup with a title, place, date, time and optional note. The host is going from the start.
- Other members join or leave with one tap. There is no guest limit.
- The host can edit or cancel it. An admin can remove it. Guests are notified when the place, date or time changes, and when it is cancelled.
- A past meetup leaves Explore the next day.

## Club notice

- An admin posts one notice for the whole club. A new one replaces it, and an admin can remove it. It does not send a notification.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `save_meetup(p_club_id, p_meetup_id, p_title, p_place, p_meets_on, p_meets_at, p_note)` → `id` | Member to create, host to edit | Must be later than now in the club's time zone. Notifies guests when the place, date or time changed | `meetup_in_past`, `not_allowed`, `value_invalid` |
| `cancel_meetup(p_meetup_id)` | Host, admins | Notifies guests, then deletes it | `not_allowed` |
| `set_going(p_meetup_id, p_going)` | Member, not the host | | `meetup_gone`, `not_allowed` |
| `post_notice(p_club_id, p_message)`, `remove_notice(p_club_id)` | Admin | Posting replaces the old one | `value_invalid` |

## Notifications

`meetup_changed`, `meetup_cancelled`. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] A meetup cannot be created in the past.
- [ ] Only the host can edit it, and only the host or an admin can cancel or remove it.
- [ ] A club never shows more than one notice.
