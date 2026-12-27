# Club desk: owner and admins

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), group "Owner and admin" (26 frames)
**Behaviour:** [club desk](../../context/features/club-desk.md), [club books](../../context/features/club-books.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

A few volunteers run the club from their phones. They need to let people in, know where club books are and unstick loans, without a separate website.

## 2. User and situation

An admin with a spare minute, acting on a message from a member. Mistakes affect other people, so anything that overrides someone needs a reason.

## 3. Flow

```
Profile, Club desk ─┬─► Members ─► member options
                    ├─► Admins ─► give, move or free a slot (owner)
                    ├─► Manage books ─► Loans | PTS books | Offers
                    ├─► Borrow limit
                    ├─► Club code ─► share, or make a new one
                    └─► Subscription (owner, later phase)
```
Approving new members and posting notices are on Explore. See [explore.md](explore.md).

## 4. Screens

### Members
Three groups: Owner, Admins (with "See slots") and Members (with a count). Rows show name, username and a Paused pill. My own row says "You" and does not open.

**Member options:** name, then "@theo, +1 202 555 0117". Admins may read numbers (F6).

| Option | Who sees it | On whom |
|---|---|---|
| See their books | Admin, owner | Anyone |
| Make admin | Owner | A member |
| Give their admin slot to someone else | Owner | An admin |
| Remove admin role | Owner | An admin |
| Make owner | Owner | An approved member or admin |
| Pause account, Restore account | Admin for members; owner for members and admins | Not the owner |

Text: "Paused members cannot browse or borrow. Their open loans stay open." Toasts: "Theo is paused." and "Theo is back."

### Choose a new owner
- From Member options: "Make Mira the owner?" From the blocked list on Leave club: "Who should own the club?" with a list of approved members and admins.
- Text: "The owner chooses the admins. You become a member, and only the new owner can change this back." Button: "Pick a member", then "Make Mira the owner". Toast: "Mira owns Pass The Story now."
- The club desk disappears at once for the old owner.

### Club code
- The code, large, then "Anyone with this code can ask to join. An admin still approves each person."
- Dock: Share code, which opens the phone's share sheet, and Make a new code.
- **Make a new code?** "The old code stops working at once. People already waiting stay at the door." with Make a new code and Keep this one. Toast: "New code ready. The old one no longer works."

### Admins
```
 Admins                          (+)
 Owner
 (O) Omar Haddad  @omar         You
 Admin slots              2 of 3 used
 (J) June Abara   @june           ›
 (S) Sam Okoro    @sam            ›
 (+) Free slot
     Stays free until you use it  ›
 The free version has 3 admin slots. An unused slot never expires.
```

| Case | Text under the list |
|---|---|
| Owner, a slot is free | The free version has 3 admin slots. An unused slot never expires. |
| Owner, all used | All 3 admin slots are used. Give one to someone else. |
| Admin looking | Only the owner can change who has a slot. |

- **Who should be an admin?** "Admins approve members, manage books and close stuck loans." Approved members only. Button: "Pick a member", then "Make Theo an admin". Toast: "Theo is now an admin."
- **Who gets June's slot?** "June stays in the club as a member." Button: "Give the slot to Mira". Toast: "Mira has June's slot now." Both changes happen together.
- **Remove admin role** acts at once. Toast: "June is a member now. The slot is free."
- An admin tapping + or a free slot sees "Only the owner adds admins" / "Omar Haddad owns this club. Ask Omar to give someone a slot."
- When all slots are used, + opens the slot list to give one away. In the subscription phase it opens the subscribe sheet, as in the mockup.

### Manage books

| Tab | Shows | Tapping a row |
|---|---|---|
| Loans | Every active loan, most overdue first: title, "Sam to Omar", due pill | Close the loan |
| PTS books (the club's short name) | Every club book: title, "Kept by Leo", Available, On loan or Moving to Mira. + adds a club book | Change keeper |
| Offers 1 | "Sam offers *Matilda*", "To give to the club for good." with Accept and Decline | |

**Close a loan:** "Sam lent it to Omar. 4 days late." A required reason: "Only use this when the lender cannot confirm. Both people see that an admin closed it." Error: "Say why you are closing it." Toast: "Loan closed. Both people get a notification." The checkout card shows CLOSED.

**Change keeper**

| Book is | Sheet |
|---|---|
| Free | New keeper list, "Leo stays responsible until both confirm.", Ask both to confirm |
| On loan | It is on loan. You can change the keeper once it is back. |
| Moving | "Moving to Mira. Both keepers need to confirm. 1 of 2 have." A reason field, Complete for them (needs the reason) and Cancel the move |

**Accept an offer:** "The club becomes the owner. Pick who keeps it." The donor is chosen at first. Hint: "Sam stays keeper until a new one confirms." Toast: "Matilda now belongs to the club." Decline acts at once: "Offer declined."

- Keeper lists show approved members only. Someone without a WhatsApp number is shown disabled, with "Needs to add a WhatsApp number first". The mockup's sample lists leave the donor out, but keeping the book with the donor must be possible.

### Borrow limit
"How many books one member can hold at once. Handovers waiting for a yes also count." A large number with minus and plus, from 1 to 10. It saves after each tap. "A lower limit does not affect books already on loan."

### Club limits (added)

| | Free | Subscribed, later phase |
|---|---|---|
| Admins, without the owner | 3 | More, one always free |
| Members | 30 | 100 |
| Books | 100 | 500 |

- Members counts everyone approved or paused, including admins and the owner. Pending people do not count.
- Books counts listed books, both members' and the club's. Removed and lost books do not count.
- Approving someone past the limit opens "The club is full" / "This club has room for 30 members. Theo stays at the door until there is space." with OK. Restoring a paused member is always possible, because they already count.
- Listing a lost book again is refused with "The library is full" when there is no room.
- Members and Manage books show the use in their headers: "28 of 30".
- Lowering a limit never removes anyone or any book. It only stops new ones.

### Subscription (later phase)
Not shown in version 1. The Subscription row, the "Subscribe for more slots" button and the sheet stay hidden until store payments exist. Design, for that phase:

"One subscription covers the whole club." More admin slots, "Always one free for the next admin". A larger club, "Room for more members". More library slots, "Room for more books on the shelves". Your own look, "Make the app feel like your club". Button: Subscribe, with "You see the price before you pay." Once subscribed: "Your club is subscribed" / "Manage or cancel it in your Apple account." On Android the text names Google Play.

## 5. Components

Reuse `ListGroup`, `ListRow`, `Segmented`, `BookRow`, `Pill`, `Field`, `Sheet`, `Avatar`, `Button`, `EmptyState`. New: `SlotRow` (filled or free), `Stepper` (value, min, max), `MemberPicker` (members, selected), used for admins, keepers and donors.

## 6. Visual details

A free slot has a dashed ring with a plus. The borrow limit number is serif 64 in `primary`.

## 7. States

| State | Behaviour |
|---|---|
| No open loans | "No open loans" / "Every book is on its shelf." |
| No offers | "No offers" / "Books members offer the club will show up here." |
| No members in a group | "Nobody yet." |
| Another admin acted first | Refresh and say what happened: "June already closed this loan." |
| My admin role was removed | The next action is refused, the club desk disappears, toast "You are no longer an admin." |

## 8. Accessibility

The stepper announces the new number. Member pickers are radio groups. A free slot reads "Free slot, add an admin".

## 9. Acceptance criteria

- [ ] The server refuses every action here from a member, and every slot action from an admin.
- [ ] A club never has more admins than slots, even when two are added at the same moment.
- [ ] Moving a slot changes both people or neither. So does making someone the owner.
- [ ] A member never sees the club code in the app.
- [ ] An admin cannot pause another admin or the owner.
- [ ] Closing a loan or completing a keeper change needs a reason, which is stored.
- [ ] An offer or keeper change cannot start or finish while the book has an open loan.
- [ ] A 31st member and a 101st book are refused in a free club, including at the same moment.
- [ ] The borrow limit stays between 1 and 10 and applies to the next handover.
- [ ] No subscription button is visible in version 1.

## 10. Open questions

- D4 expects up to 200 members in the first year, but a free club holds 30 and a subscribed one 100. Pass The Story will pass 30 before the subscription exists. Should its own limits be raised by hand?
- How many admin slots does a subscription give at most?
- What does "Your own look" let a club change?

## 11. Proposed design-system changes

None.
