# Explore, notifications and meetups

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), group "Explore" (12 frames), plus Explore loading, offline and large text
**Behaviour:** [browse](../../context/features/browse.md), [notifications](../../context/features/notifications.md), [meetups](../../context/features/meetups.md), [club desk](../../context/features/club-desk.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

Loan records go wrong when people forget to answer. Explore is the first tab, and it puts anything waiting for the member first, then club news and meetups.

## 2. User and situation

A member opening the app from a notification or out of habit, often for under a minute and with one hand. The main job is to answer what is waiting.

## 3. Flow

```
Explore ─┬─► bell ─► Notifications ─► book or meetup
         ├─► Needs you card ─► book page, or its sheet
         ├─► See all ─► Needs you (full list, Waiting on others)
         ├─► Meetup ─► Join / I can't make it / Edit / Cancel
         ├─► Host one ─► Host a meetup ─► Explore
         └─► Post notice (admin) ─► Explore
```

## 4. Screens

### Explore
```
 Explore                          (bell•)
 At the door            2 waiting to join     admins only
 ┌ P  Priya Nair                          ┐
 │    @priya. Signed up today             │
 │ [ Approve ]            [ Decline ]     │
 Needs you                     See all 5
 ┌ [cover] Dune is due home tomorrow      ┐
 │         Back to Theo, Friday 25 December│
 │ [ I returned it ]   [ Ask for longer ] │
 From the club                Post notice     link for admins
 ┌ tint: notice text / Adam, 22 December  ┐
 Meetups                         Host one
 ┌ JAN 9  January shelf swap              ┐
 │        Saturday, 3:00 pm / Rosewood Cafe│
 │        (M)(T)(A)+5          [✓ Going]  │
 (Explore)(Library)(Profile)
```
- "At the door" appears only for admins and the owner, and only when someone is waiting.
- "Needs you" shows two cards at most. The link reads "See all 5" when there are more than two, "See all" when there are one or two or only items under "Waiting on others", and is hidden when there is nothing.
- The dot on the bell means at least one unread notification.

### What appears in Needs you

Cards are sorted by the order number, lowest first. An overdue book has a negative number, so it comes first.

| Order | When | Title | Second line | Buttons |
|---|---|---|---|---|
| Days until due | I hold a book due in 3 days or less and have not said I returned it | *Dune* is due home tomorrow / is due home today / is 4 days late | Back to Theo, Friday 25 December | I returned it; Ask for longer (disabled as "Waiting for an answer" while one is open) |
| 2 | A lender handed me a book | Did *Circe* reach you? | Mira says they handed it over. | Yes, I have it; Not yet |
| 3 | My borrower says it is returned | Is *Kindred* home again? | Leo says they returned it. | Yes, it is back; Not yet |
| 4 | My borrower wants longer | Leo would like *Kindred* a little longer | Until Wednesday 6 January | Approve; Decline |
| 5 | Someone asked for my book, and it is not on loan | Sam would like to borrow *Educated* | Accepting shares both WhatsApp numbers. | Accept; Decline |
| 6 | I accepted someone and have not started a handover | Ready to hand *Normal People* to Omar? | You are in touch on WhatsApp. | Hand over; WhatsApp |
| 7 | A keeper change waits for me | Take over *Atomic Habits* from Ana, or Pass *Atomic Habits* to Leo | A PTS book. Confirm once it has changed hands. | Confirm; WhatsApp |

"Not yet" on a return keeps the loan open, clears the borrower's "I returned it" so the card leaves, and shows "The loan stays open for now." The borrower can say it again.

### Needs you (full list)
All cards, then **Waiting on others**, a list of books with one line each:
- "Mira has not answered yet"
- "Arrange the handover with Mira"
- "Omar needs to confirm they have it"
- "Theo needs to confirm the return"
- "Theo is deciding on 1 Jan"

### Notifications
Two groups, **New** and **Earlier**. Each row has an icon, a title and a second line. New rows are bold with a dot. Tapping marks the row read and opens its book or meetup. If the target is gone, open Notifications with the toast "This is no longer available."

| Icon | Used for |
|---|---|
| `due` | Due soon, due today, overdue |
| `ask` | Requests and extension questions |
| `ok` | Something was confirmed or approved |
| `shelf` | Keeper changes, book is back, offers to the club |
| `meet` | Meetup changed or cancelled |

### Meetup
- Large date tile, title, "Saturday 9 January, 3:00 pm", place, the host's note in a `tint` box, then "8 going" with the host labelled.
- Dock: **Join**, or **I can't make it** (outline) when going, or **Edit meetup** for the host.
- The options button is for the host (Edit meetup, Cancel meetup) and admins (Remove meetup).
- Cancelling asks "Cancel this meetup?" / "4 guests get a notification." with Cancel meetup and Keep it. The number leaves out the host.
- For an admin removing someone else's meetup, use "Remove this meetup?" and "Remove meetup". The mockup reuses the host's words here.

### Host a meetup, Edit meetup

| Field | Rule | Error |
|---|---|---|
| Title | Required, up to 80 characters | Give it a title. |
| Place | Required, up to 120 characters | Say where to meet. |
| Date | Today or later | Pick a date. / Pick a day from today on. |
| Time | Required | Pick a time. |
| Note, if you like | Up to 500 characters | |

- If the date is today, the time must be later than now: "Pick a later time."
- The host is going from the start and cannot leave, only cancel.
- New: "All members can see this and join." Dock: Post meetup. Toast: "Your meetup is on Explore."
- Edit: "Guests get a notification if the place or time changes." Dock: Save changes. Toast: "Saved. Guests get a notification." when the place, date or time changed, otherwise "Saved."
- Meetups are sorted by date and leave Explore the day after they happen.

### Club notice (admins)
One message field, "What should everyone know?", up to 280 characters, with the hint "This replaces the notice on Explore." Dock: Post notice, and Remove current notice when there is one. A club has one notice at a time. The notice shows the admin's first name and the date.

## 5. Components

Reuse `RootHeader`, `NavHeader`, `IconButton`, `Avatar`, `ListGroup`, `Field`, `Dock`, `Sheet`, `EmptyState`, `BookRow`, `Pill`. New: `TaskCard`, `MeetupCard` (meetup, going, host), `DateTile`, `AvatarStack` (up to 3, then "+5"), `NoticeCard`.

## 6. Visual details

Task buttons share the row equally. "Ask for longer" is `warm`, Decline is `danger`, other second buttons are `outline`. Join is a small `primary` pill and Going is a `tint` pill with a check.

## 7. States

| State | Behaviour |
|---|---|
| Loading | "Getting your books" and four grey blocks |
| Offline, nothing loaded | "You are offline" / "Your books and meetups will be here when you are back." |
| Nothing needed | "All quiet on the shelf" / "Handovers, requests and due dates will show up here." |
| Full list empty | "All caught up" / "Nothing is waiting for you." |
| No notice | "No news. Good time to read." |
| No meetups | "Nothing planned. Pick a place and a time, and see who comes." |
| No notifications | "Nothing yet" / "We tell you here when something happens with your books." |
| Someone else already approved the person | Remove the row, toast "June already let Priya in." |
| Club is full | Approve opens "The club is full". See [club-desk.md](club-desk.md) |

Pull down to refresh. The screen also refreshes when the app returns to the front.

## 8. Accessibility

The bell reads "Notifications, 3 unread". The Join button reports whether it is on. Date tiles are read as part of the meetup title. At large text the two task buttons stack.

## 9. Acceptance criteria

- [ ] Each of the seven task types appears under its condition, in the stated order, and leaves once answered.
- [ ] "At the door", "Post notice" and Remove meetup are not shown to members, and the server refuses them.
- [ ] Every button on a card has the same result as the same button on the book page.
- [ ] Opening a notification marks it read and clears the bell dot when none are left.
- [ ] A meetup cannot be posted in the past or without its required fields.
- [ ] Guests, but not the host, are notified when the place, date or time changes or the meetup is cancelled.
- [ ] Posting a notice replaces the old one for everyone.
- [ ] Loading, empty and offline match the table above.

## 10. Open questions

- Meetups have no guest limit in the mockup. Is that right for small places?
- Which time zone do meetups use? The spec assumes the club's time zone, like due dates.

## 11. Proposed design-system changes

None.
