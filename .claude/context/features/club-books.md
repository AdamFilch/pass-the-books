# Club books, keepers and donations

**Status:** Not built  
**Screens:** [club desk](../../design/specs/club-desk.md), [book page](../../design/specs/book.md)  
**Tables:** `books`, `keeper_transfers`, `donations`  
**Related:** [books](books.md), [loans](loans.md)

## Behaviour

- Admins can add club books and choose each one's keeper.
- **Changing keeper:** an admin picks the new keeper, then both keepers confirm the handover. Until both confirm, the old keeper stays responsible.
- **Donating:** a member offers a book they own. An admin accepts and picks a keeper, or declines. Acceptance makes the club the owner. The donor remains keeper until any handover to a different keeper is confirmed.

## Edge cases

- Neither a transfer nor a donation can start or complete during an open loan. An open transfer blocks new handovers of that book.
- An admin can cancel a transfer that never happens. If a keeper cannot be reached, an admin can complete it with a reason.
- A keeper needs a WhatsApp number (F12). The function refuses someone without one, and the picker shows them disabled.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `offer_book(p_book_id)` | The owner of a member's book | No open loan, no offer yet. Notifies admins | `book_on_loan`, `handover_open`, `offer_open`, `not_allowed` |
| `answer_offer(p_donation_id, p_accept, p_keeper_id)` | Admin | Accept makes the club the owner. The donor stays keeper. If another keeper was picked, a keeper change starts. Notifies the donor | `offer_closed`, `book_on_loan`, `handover_open`, `keeper_has_no_number`, `member_unavailable` |
| `start_transfer(p_book_id, p_to_id)` | Admin | Club book, listed, no open loan, no open change. Notifies both keepers | `book_on_loan`, `handover_open`, `transfer_open`, `keeper_has_no_number`, `member_unavailable` |
| `confirm_transfer(p_transfer_id)` | Either keeper | The second confirmation changes the keeper and closes open requests | `transfer_closed` |
| `cancel_transfer(p_transfer_id)` | Admin | | `transfer_closed` |
| `complete_transfer(p_transfer_id, p_reason)` | Admin | Completes it for both, with a stored reason | `transfer_closed`, `reason_required` |

## Notifications

`keeper_change`, `offer_new`, `offer_accepted`, `offer_declined`. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] The app always names exactly one keeper for each club book.
- [ ] A member cannot make a book club-owned without an admin.
