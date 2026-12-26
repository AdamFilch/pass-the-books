# Handover, loan, extension and return

**Status:** Not built  
**Screens:** [book page](../../design/specs/book.md)  
**Tables:** `loans`, `loan_extensions`, `loan_notes`, `books`  
**Related:** [requests](requests.md), [reviews](reviews.md), [loan states](../data-model.md#loan-states), [locks](../backend.md#limits-and-simultaneous-actions)

## Loan flow at a glance

1. A member taps "I'm interested" on an available book.
2. The lender accepts or declines. Accepting shares both WhatsApp numbers and does not reserve the book. The lender can accept several people.
3. They arrange the exchange on WhatsApp.
4. The lender taps "Hand over to Sam". Sam confirms receiving the book. The loan starts.
5. Other open requests for the book close, and those members can ask to be alerted when it is back.
6. The borrower returns the book. The lender confirms, and the loan closes.

## Behaviour

**Handover**
- The lender starts a handover with someone whose request they accepted. The borrower confirms receipt.
- The loan starts at that confirmation. The due date is that day plus the book's loan period, in the club's time zone.
- Other open requests then close, with an offer to be alerted later.
- Only one handover per book can await confirmation. The lender can cancel it, and the borrower can refuse it. It expires after 7 days.

**Limit**
- A member can hold 3 books. Active loans and handovers awaiting their confirmation both count. Requests do not.

**Extension**
- The borrower proposes a later date, and the lender approves or declines it. One extension request can be open at a time.

**Return**
- The borrower can tap "I returned it", which alerts the lender but does not close the loan.
- The lender's confirmation closes the loan, with or without the borrower's tap.
- An admin can close a stuck loan and must give a reason.

**Overdue**
- The borrower gets reminders before and after the due date. Both people see an overdue badge. There is no penalty.

**Due date:** `due_on = club_today(club_id) + loan_days`, worked out when the borrower confirms.

## Lost or damaged books

- During an active loan, the lender can mark the book as lost or damaged with a note. This closes the loan.
- A lost book is removed from browsing. The borrower who had it can still open its page and read the note. The owner, keeper or an admin can list it again if it turns up.
- A damaged book stays listed, and its checkout card shows what happened, unless the lender removes it.
- The people involved settle repayment or replacement themselves.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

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
| `relist_book(p_book_id)` | The lender, admins | Clears `lost_at`, checks the book limit, notifies people who asked | `library_full`, `not_allowed` |

## The stamp moment

Shown once to each person. The person who taps sees it from the function's result. For the other person, the book page looks for an unread `handover_confirmed` or `return_confirmed` notification for that book. If there is one, it shows the stamp sheet and marks it read. This works from a push, from the list, and when both have the page open in the cafe. A notification of these two types is marked read by the sheet, not by the tap.

## Notifications

`handover_to_confirm`, `handover_reminder`, `handover_confirmed`, `handover_refused`, `handover_expired`, `due_soon`, `due_today`, `overdue`, `extension_asked`, `extension_approved`, `extension_declined`, `return_said`, `return_confirmed`, `loan_lost`, `loan_damaged`, `loan_closed`, `book_back`. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] No loan becomes active without both confirmations.
- [ ] Two people can never have an open loan for the same book, even if actions happen at the same moment.
- [ ] A handover is refused when the borrower is at the limit.
- [ ] A borrower cannot close their own loan.
- [ ] Approving an extension updates the due date and its reminders.
- [ ] The borrower is notified and can see the note.
- [ ] A lost book cannot be requested.
- [ ] The history keeps the outcome.

## Known gaps

- After a book is lost, the two people settle it privately, but the number disappears when the loan closes. Built this way because they already have the WhatsApp chat.
