# Book page, checkout card and lending

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), groups "The checkout card" (8 frames), "Book page" (12 frames) and "Sheets" (12 frames), plus two large text frames
**Behaviour:** [requests](../../context/features/requests.md), [loans](../../context/features/loans.md), [reviews](../../context/features/reviews.md), [club books](../../context/features/club-books.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

The club loses track of books when a handover is not recorded. The book page always shows one clear next step, and the checkout card makes recording it feel like the stamp in an old library book.

## 2. User and situation

Two people meeting in a cafe, one phone each, handing over a book. It has to work in a few taps, with one hand, and both must see the same thing afterwards.

## 3. Flow

```
Borrower                          Lender
I'm interested ─► Send request ─► Accept (shares both numbers) | Decline
Open WhatsApp  ◄──── arrange ───► WhatsApp
                                  Hand over ─► pick the person
Yes, I have it ─► stamp OUT  ───► stamp OUT
  Ask for longer ───────────────► Approve | Decline
  I returned it ────────────────► Confirm it is back ─► stamp BACK
Write a review ◄── stamp BACK
```

Back returns to where the book was opened. After adding a book or finishing a loan step from a notification, Back goes to Library.

## 4. Screens

### Book page
```
 ‹            (Circe)              (•••)
 ┌ tint stage ───────────────────────────┐
 │        ┌ 2 readers   ⌃ ┐              │  card peeks out behind the cover
 │        [     cover     ]              │
 ════════════════ plank ══════════════════
                 Circe
            Madeline Miller
     (Available) (PTS book) ★★★★½ (2)
 [ note or requests, depending on state ]
 ┌ (M) Mira Santos          Owner, @mira ┐
 If Mira accepts, you both see each other's WhatsApp number.
 Genre              Language    Loan period
 Fantasy and Sci-Fi English     14 days
 Checkout card                See it all
 ┌ Reader      Out       Back  ┐   last two readers
 Reviews                       Write one
 Theo  ★★★★★ / text
 ┌ dock: the next step ─────────────────┐
```
- Tapping the peeking card, or "See it all", opens the full checkout card.
- The owner row opens that member. It reads "Keeps this PTS book" for a club book.
- The options button is for the lender and admins.
- "Write one" appears after I have returned the book and not reviewed that loan.

### The next step, by state

Rows are checked from the top. "Me" is the signed-in person.

| State | Pill | Note | Dock |
|---|---|---|---|
| Lost | Lost | Marked as lost. The lender and the borrower who had it also see the note | Lender: It turned up, list it again |
| I lend it, on loan | Due | Leo is reading it. / Leo says they returned it. | Confirm it is back; Lost or damaged |
| I lend it, handover open | Available | Waiting for Omar to confirm. The book stays available until then. | Cancel handover |
| I lend it, open requests | Available | "3 people are interested", each with Accept and Decline, or WhatsApp once accepted | Hand over, once one is accepted |
| I lend it, no requests | Available | Nobody has asked for this one yet. | |
| I hold it, said returned | Due | You said you returned it. Theo still needs to confirm. | |
| I hold it, asked for longer | Due | You asked to keep it until 1 Jan. Theo has not answered yet. | I returned it |
| I hold it | Due | | I returned it; Ask for longer |
| Handed to me | Available | Mira says they handed it to you. Your 14 days start when you confirm. | Yes, I have it; Not yet |
| On loan to someone else | On loan | Sam is reading it. Due back Saturday 2 January. | Tell me when it is back (a toggle) |
| I asked | Available | You asked Mira. Requests close after 7 days without an answer. | Cancel request |
| I was accepted | Available | Mira said yes. Arrange when to meet, then you both confirm the handover. | Open WhatsApp; Cancel request |
| Free | Available | | I'm interested |

- Requests are listed oldest first. The heading is "One person is interested", then "2 people are interested". The mockup always says "Two" for more than one.
- "Tell me when it is back" changes to "We will tell you" with a check.
- An admin who is not the lender sees the member's view, plus the options button.
- A book with an open keeper change is not free to hand over. Hand over is disabled with the note "Moving to a new keeper."

### Checkout card
```
 ┌───────────── ○ ─────────────┐
 │ Circe               No. 11  │
 │ Madeline Miller             │
 │ ═══════════════════════════ │  double rule in terracotta
 │ Reader        Out     Back  │
 │ Ana         [3 OCT] [17 OCT]│
 │ Theo        [2 NOV] [14 NOV]│
 │ 2 on the waiting list  Ask Mira │
 └─────────────────────────────┘
 On the shelf since 28 September. Approved members can see this card.
```

| Row | When | Shown as |
|---|---|---|
| Past loan | Returned | Name, green Out stamp, rust Back stamp |
| Lost, damaged or closed by an admin | Ended another way | Red stamp LOST, DAMAGED or CLOSED in place of Back |
| Current loan | Active | Name, Out stamp, "due 2 Jan" in pencil, or "4 days late" in red |
| Handover open | Awaiting the borrower | Name in pencil, "in pencil for now" |
| My request | Pending or accepted | My name in pencil, "in pencil, asked" or "in pencil, accepted" |
| Waiting list | Free, and I have no request | "2 on the waiting list" or "No one on the waiting list", with "Ask Mira" |

- The waiting list count is the number of open requests. It never shows who they are, and there is no order.
- A person whose account is gone appears as "Former member".
- Stamps tilt by up to 3 degrees, and each keeps its tilt.
- An empty card says "Nobody has borrowed this one yet. Someone has to be first."

### Sheets

| Sheet | Text and fields | Button, then toast |
|---|---|---|
| Ask to borrow | "Ask Mira for *Circe*?" "If Mira says yes, you both see each other's WhatsApp number. Asking does not reserve the book." First time only: "Your name goes on the checkout card. Approved members can see who borrowed a book, and when." | Send request. "Request sent to Mira. Your name is on the card in pencil." |
| Add your WhatsApp number | "You need one to borrow or lend. It stays hidden until a request is accepted." One phone field. Error: "Enter a full number with the country code." | Save number, then carries on |
| Message Sam | Message preview: "Hi Sam, it's Nadia from Pass The Story. When could we meet about Educated?" The number with Copy | Open WhatsApp |
| Who is getting it? | Accepted people, each with "Holds 1 of 3 books". At the limit: "Omar already holds 3 books. They need to return one first." and the button is disabled | Hand over to Omar. "Omar needs to confirm." |
| Did you give it back? | "Theo gets a notification. The loan closes when Theo confirms." | Yes, I returned it. "Theo needs to confirm." |
| Ask for more time | Due date, then 3, 7 or 14 days later as dates, with 7 chosen. For an overdue book, count from today | Ask for 1 Jan. "Theo will answer your request." |
| What happened? | Lost or Damaged, and a required note. "Only you, Leo and admins see this." Error: "Add a short note." | Mark as lost or Mark as damaged |
| How was it? | 1 to 5 stars, "Comment, if you like" up to 1,000 characters | Post review, disabled until a star is chosen |
| Book options | Edit book; Give it to the club (own books); Remove from the shelf (own books, or admin). On loan: "You can remove it once it is returned." | |
| Give it to the club? | "If an admin accepts, the club owns it. You keep it at home until they pick another keeper." | Offer to the club. "Offer sent to the club." |
| Remove it? | "It leaves the shelf, and open requests close. Its card is kept." | Remove book; Keep it |

After Accept, the Message sheet opens at once so the lender can write first.

### Stamp moments
A sheet with the card (last four rows). The new stamp lands with a light vibration.

| Moment | Title | Text |
|---|---|---|
| I confirmed receiving it | Yours until 7 January | Enjoy *Circe*. Mira knows it reached you. |
| My book went out | Omar has it until 7 January | *Normal People* is out in the world. |
| My book came back | *Kindred* is home | Free to lend to the next reader. |
| My return was confirmed | Back where it belongs | Theo has *Dune* again. Thanks for looking after it. Buttons: Write a review; Done |

The person who taps sees the sheet at once. The other person sees it once, when they open the notification or the book page.

### Reviews
Newest first, with name, stars and comment. My own has Edit and Delete. Admins see Remove review on others. Empty: "No reviews yet. Readers can add one after returning it." The average shows beside the status, with the count.

## 5. Components

Reuse `Cover`, `Pill`, `Note`, `ListRow`, `Avatar`, `Dock`, `Sheet`, `Field`, `Segmented`, `Button`. New: `BookStage` (cover, reader count), `CheckoutCard` (rows, limit, landing), `Stamp` (`out`, `back`, `ended`; date; tilt), `Stars` (value, size, editable), `RequestRow`, `FactRow`.

## 6. Visual details

- Cover on the stage: 176 wide on `tint`. The card behind it is 140 wide, tilted 2.5 degrees.
- Checkout card: white, `sand-dark` border, corner 12, double rule in `terracotta`.
- Two dock buttons sit side by side. At large text they stack.
- A lost book's cover is grey.

## 7. States

| State | Behaviour |
|---|---|
| Loading | Known cover and title at once, grey blocks for the rest |
| Book removed while open | "This book left the shelf." and Back |
| Lender's account is paused | "I'm interested" is refused: "Mira cannot do this right now." |
| Someone acted first | Refresh the page and say what changed |
| At my limit when confirming | "You already hold 3 books." The handover stays open |
| WhatsApp not installed | The link opens in the browser. Copy still works. Toast: "Number copied." |
| Request expired or closed | The WhatsApp sheet no longer opens, and the number is gone |
| Long title | Wraps on the page, one line in the small header |

## 8. Accessibility

The card reads as a table, one row at a time: "Ana, out 3 October, back 17 October". Stars are buttons named "1 star" to "5 stars". Sheet choices are radio groups. The landing stamp is announced by the sheet title. Pencil text keeps 5.1 contrast.

## 9. Acceptance criteria

- [ ] Each of the 13 states shows its pill, note and dock, for the borrower, lender, other member and admin.
- [ ] No number is visible before acceptance, or after a request expires or closes, unless the two people have an open loan.
- [ ] The first request shows the history notice once per member.
- [ ] A loan starts only after both confirmations, and its due date is that day plus the loan period in the club's time zone.
- [ ] A handover to someone at the limit is blocked on screen and on the server.
- [ ] Both people see the stamp moment once.
- [ ] The card lists every loan in order with the right ending, and never shows loss notes.
- [ ] The waiting list shows a number and never names.
- [ ] Lost and Damaged need a note, which only the lender, borrower and admins can read.
- [ ] Only someone who returned the book can review it, once per loan.
- [ ] A keeper cannot remove a club book or offer it to the club.

## 10. Open questions

- During a loan the mockup gives neither person a WhatsApp button, although they need to arrange the return. The access rules already allow it. Should the owner row have one?
- "Not yet" on a handover cancels it, so the lender must start again. Is that right, or should it stay open?

## 11. Proposed design-system changes

None.
