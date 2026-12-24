# Features

Version 1 behaviour. Tables and states are defined in [data-model.md](data-model.md), and decision numbers in [decisions.md](decisions.md). "Lender" means the owner of a member-owned book, or the keeper of a club-owned book.

## Loan flow at a glance

1. A member taps "I'm interested" on an available book.
2. The lender accepts or declines. Accepting shares both WhatsApp numbers and does not reserve the book. The lender can accept several people.
3. They arrange the exchange on WhatsApp.
4. The lender taps "Hand over to Sam". Sam confirms receiving the book. The loan starts.
5. Other open requests for the book close, and those members can ask to be alerted when it is back.
6. The borrower returns the book. The lender confirms, and the loan closes.

## 1. Accounts

**Tables:** `profiles`, `member_contacts`

- Sign in with Google, Apple, or email and password.
- New accounts are pending until an admin approves them. Pending, rejected and suspended people see only a status screen.
- A profile has a username, name and optional photo.
- A WhatsApp number is required before requesting or listing a book. It is typed in and not verified, so the app asks the member to check it.
- Members can delete their account in the app.

**Edge cases**
- Deletion is blocked while the member has an open loan as lender or borrower, or keeps a club book. The app lists what must be finished first.
- The last remaining admin cannot delete their account or give up the admin role.
- A suspended member's open loans stay open, and an admin can close them.

**Acceptance criteria**
- [ ] A person can sign up and sign in with each of the three methods.
- [ ] A pending person cannot read any book, member or loan, including by calling the API directly.
- [ ] An approved member without a WhatsApp number is asked for one before their first request or listing.
- [ ] Deletion is refused while a loan is open, and says why.
- [ ] After deletion, the name, username, photo, number and login are gone, the member's own books no longer appear in browsing, and history shows "Former member".

## 2. Add, edit and remove books

**Tables:** `books`

- Required: title, author, genre, condition, language and a photo of the actual book.
- Genre comes from the fixed list in [decisions.md](decisions.md) (D42). Condition is new, good or worn.
- After the title and author are typed, the app suggests covers from an online source. Choosing one is optional. Without one, the member's photo is used.
- The lender sets the loan period, with 14 days filled in.
- Each physical copy is its own record.

**Edge cases**
- No cover found, or the service is down: the member can still save the book.
- A book cannot be removed while it has an open loan. Removing it closes its open requests.
- Changing the loan period affects future loans only.

**Acceptance criteria**
- [ ] A book cannot be saved without every required field and a photo.
- [ ] A book can be saved when the cover service is unavailable.
- [ ] Photos are compressed on the phone before upload.
- [ ] Only the owner can edit or remove a member-owned book. The keeper can edit a club book's condition, photo and loan period, and admins can edit everything or remove it.

## 3. Browse and search

**Tables:** `books`, `loans`

- Search by title or author. Filter by genre, language and availability.
- Each book shows its cover, title, author, lender and status.
- A book on loan shows who has it, its due date and "Notify me when it is back".

**Edge cases**
- A book with a handover awaiting confirmation still shows as available, because nobody has confirmed receiving it.

**Acceptance criteria**
- [ ] Status always matches the loan records.
- [ ] Removed books do not appear.
- [ ] The interest button is not shown for a book on loan, or to the person who lends it.

## 4. WhatsApp connection requests

**Tables:** `contact_requests`, `member_contacts`, `book_alerts`

- Before sending, the app explains that acceptance shares both numbers.
- Before a member's first request, it also explains that approved members can see borrowing history.
- The lender sees requests oldest first and can accept or decline each one.
- After acceptance, both people get a button that opens WhatsApp with a message naming the book.
- The requester can cancel at any time.

**Edge cases**
- One open request per member per book.
- An unanswered request expires after 7 days. An accepted request with no handover started also expires 7 days after acceptance. Both follow one reminder.
- Once a request expires or closes, the app stops showing the number, but it cannot remove it from WhatsApp.
- If WhatsApp is not installed, the link opens in the browser and the number can be copied.

**Acceptance criteria**
- [ ] A number cannot be read before acceptance, including by calling the API directly.
- [ ] A lender can have several accepted requests for one book while it stays available.
- [ ] A declined requester gets a polite notice and never sees the number.

## 5. Handover, loan, extension and return

**Tables:** `loans`, `loan_extensions`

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

**Acceptance criteria**
- [ ] No loan becomes active without both confirmations.
- [ ] Two people can never have an open loan for the same book, even if actions happen at the same moment.
- [ ] A handover is refused when the borrower is at the limit.
- [ ] A borrower cannot close their own loan.
- [ ] Approving an extension updates the due date and its reminders.

## 6. My Books

**Tables:** `books`, `loans`, `contact_requests`

- **Borrowing:** current books, due dates, handovers to confirm and sent requests.
- **Lending:** the member's own books and any club books they keep, with status, incoming requests and returns to confirm.

**Acceptance criteria**
- [ ] Anything waiting for the member's action appears at the top.
- [ ] Club books that a member keeps are labelled as club-owned.

## 7. History and reviews

**Tables:** `loans`, `reviews`, `profiles`

- All approved members can see a book's current and past borrowers with dates. Notes on lost or damaged books are visible only to the two people involved and admins.
- After a return, the borrower can give the book 1 to 5 stars and an optional comment.
- There is one review per loan. The author can edit or delete it, and an admin can remove it.

**Acceptance criteria**
- [ ] Only the borrower of a returned loan can review it.
- [ ] Former members appear as "Former member" in history and reviews.

## 8. Lost or damaged books

**Tables:** `loans`, `books`

- During an active loan, the lender can mark the book as lost or damaged with a note. This closes the loan.
- A lost book is removed from browsing. The owner, keeper or an admin can list it again if it turns up.
- A damaged book stays listed with its condition updated, unless the lender removes it.
- The people involved settle repayment or replacement themselves.

**Acceptance criteria**
- [ ] The borrower is notified and can see the note.
- [ ] A lost book cannot be requested.
- [ ] The history keeps the outcome.

## 9. Club books

**Tables:** `books`, `keeper_transfers`, `donations`

- Admins can add club books and choose each one's keeper.
- **Changing keeper:** an admin picks the new keeper, then both keepers confirm the handover. Until both confirm, the old keeper stays responsible.
- **Donating:** a member offers a book they own. An admin accepts and picks a keeper, or declines. Acceptance makes the club the owner. The donor remains keeper until any handover to a different keeper is confirmed.

**Edge cases**
- Neither a transfer nor a donation can start or complete during an open loan. An open transfer blocks new handovers of that book.
- An admin can cancel a transfer that never happens. If a keeper cannot be reached, an admin can complete it with a reason.

**Acceptance criteria**
- [ ] The app always names exactly one keeper for each club book.
- [ ] A member cannot make a book club-owned without an admin.

## 10. Alerts

**Tables:** `notifications`, `push_tokens`, `book_alerts`

Every alert appears in the in-app list and is also sent as a push notification if allowed.

| Event | Who is told |
|---|---|
| Account approved or rejected | The person who signed up |
| New sign-up or donation offer | Admins |
| New request | Lender |
| Request accepted, declined, closed or expired | Requester |
| Handover to confirm | Borrower |
| Handover confirmed, refused or expired | Lender |
| Due soon or overdue | Borrower, and the lender once overdue |
| Extension requested | Lender |
| Extension approved or declined | Borrower |
| Borrower says the book is returned | Lender |
| Return confirmed, or book marked lost or damaged | Borrower |
| Book is back | Everyone who asked for an alert on that book, once |
| Keeper change to confirm | Both keepers |
| Donation accepted or declined | Donor |

**Acceptance criteria**
- [ ] Turning off push does not remove anything from the in-app list.
- [ ] Tapping an alert opens the related book, loan or request.
- [ ] Push text never includes a phone number.

## 11. Admin section

**Tables:** `profiles`, `books`, `loans`, `keeper_transfers`, `donations`, `reviews`, `app_settings`

- Approve, reject, suspend and restore members, and give or remove the admin role.
- Manage club books, keepers and donations.
- See overdue and stuck loans, and close them with a reason.
- Remove a book or review that breaks club rules.
- Change the borrow limit.

**Acceptance criteria**
- [ ] Members cannot see these screens or perform these actions, including by calling the API directly.
- [ ] An admin's reason for closing a loan is stored with it.

## Later versions

**Version 2, open meetups.** Any member can create an outing with a name, place, date and leader, and other members can join it.

**Version 3, groups.** Members create and join groups and plan outings within them.

Both need their own planning round before any tables or screens are designed.
