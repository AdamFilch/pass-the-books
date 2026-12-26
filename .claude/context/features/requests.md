# WhatsApp connection requests

**Status:** Not built  
**Screens:** [book page](../../design/specs/book.md)  
**Tables:** `contact_requests`, `member_contacts`, `book_alerts`  
**Related:** [loans](loans.md), [who can see a number](../backend.md#who-can-see-a-whatsapp-number), [request states](../data-model.md#request-states)

## Behaviour

- Before sending, the app explains that acceptance shares both numbers.
- Before a member's first request, it also explains that approved members can see borrowing history.
- The lender sees requests oldest first and can accept or decline each one.
- After acceptance, both people get a button that opens WhatsApp with a message naming the book.
- The requester can cancel at any time.

## Edge cases

- One open request per member per book.
- An unanswered request expires after 7 days. An accepted request with no handover started also expires 7 days after acceptance. Both follow one reminder.
- Once a request expires or closes, the app stops showing the number, but it cannot remove it from WhatsApp.
- If WhatsApp is not installed, the link opens in the browser and the number can be copied.
- A paused member's books stay listed, and requests for them are refused (F13).

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `request_book(p_book_id)` | Member, not the lender | Needs a number, a listed book with no active loan, and a lender who is approved. Notifies the lender | `whatsapp_required`, `own_book`, `book_gone`, `book_on_loan`, `already_requested`, `lender_paused` |
| `answer_request(p_request_id, p_accept)` | Lender | Accept restarts the seven days. Notifies the requester | `request_closed`, `book_on_loan` |
| `cancel_request(p_request_id)` | Requester | | `request_closed`, `handover_open` |
| `set_book_alert(p_book_id, p_on)` | Member | | |
| `open_request_count(p_book_id)` → integer | Member | A number only | |

### The waiting list count

`open_request_count(book_id)` returns one number for an approved member of the book's club. It counts open requests and returns no ids or names. Members still cannot read other people's `contact_requests` rows.

## Notifications

`request_new`, `request_reminder`, `request_accepted`, `request_declined`, `request_closed`, `request_expired`. `book_back` goes to everyone with an alert. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] A number cannot be read before acceptance, including by calling the API directly.
- [ ] A lender can have several accepted requests for one book while it stays available.
- [ ] A declined requester gets a polite notice and never sees the number.
