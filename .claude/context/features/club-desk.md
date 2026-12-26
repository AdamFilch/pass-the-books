# Club desk

**Status:** Not built  
**Screens:** [club desk](../../design/specs/club-desk.md), [explore](../../design/specs/explore.md) (At the door)  
**Tables:** `memberships`, `clubs`, `books`, `loans`, `keeper_transfers`, `donations`, `reviews`  
**Related:** [club books](club-books.md), [closing a loan](loans.md#functions), [removing a book](books.md#functions), [removing a review](reviews.md#functions), [meetups and notice](meetups.md)

## Behaviour

- Approve, reject, pause and restore members. Only the owner can pause an admin.
- The owner gives, moves and removes admin slots. A free club has 3 (D56).
- Manage club books, keepers and donations.
- See overdue and stuck loans, and close them with a reason.
- Remove a book, review or meetup that breaks club rules.
- Change the borrow limit.

A paused admin keeps their slot.

## Clubs and limits

- Every member, book, loan, meetup and notice belongs to a club. Version 1 has one, Pass The Story.
- A free club has room for 3 admins, 30 members and 100 books. The limits are stored with the club (D56).
- Reaching a limit stops new additions and removes nothing.
- The owner is not counted as an admin. Approved and paused people count as members. Only listed books count.
- How the limits are locked is in [backend.md](../backend.md#limits-and-simultaneous-actions).

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `answer_join(p_club_id, p_profile_id, p_approve)` | Admin | Approve checks the member limit and sets `joined_at`. It also accepts someone who was rejected, which nothing on screen uses yet. Notifies the person | `club_full`, `already_decided` |
| `set_paused(p_club_id, p_profile_id, p_paused)` | Admin for members, owner for admins | Pausing closes the person's own open requests. Open loans stay. Restoring is never blocked by the limit | `not_owner`, `not_allowed` |
| `give_admin(p_club_id, p_to_id, p_from_id)` | Owner | With `p_from_id`, moves the slot in one step. Notifies both | `slots_full`, `member_unavailable` |
| `remove_admin(p_club_id, p_profile_id)` | Owner | Notifies the person | |
| `set_borrow_limit(p_club_id, p_limit)` | Admin | 1 to 10 | `value_invalid` |

## Notifications

`join_approved`, `join_rejected`, `admin_given`, `admin_removed`. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] Members cannot see these screens or perform these actions, including by calling the API directly.
- [ ] An admin's reason for closing a loan is stored with it.
- [ ] A person in one club cannot read or change anything in another, including by calling the API directly.
- [ ] No limit can be passed by two actions at the same moment.
