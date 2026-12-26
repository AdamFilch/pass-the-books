# Profile and members

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), group "Profile" (7 frames)
**Behaviour:** [accounts](../../context/features/accounts.md), [notifications](../../context/features/notifications.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

Members need one place for their details, notifications and account. It also shows other members as people with a shelf, which helps when lending to someone new.

## 2. User and situation

Rarely visited, usually to fix one thing. The library card makes it feel like belonging to a club rather than a settings screen.

## 3. Flow

```
Profile ─┬─► Edit profile
         ├─► Notification settings
         ├─► Club desk (admins and owner) ─► club-desk.md
         ├─► Sign out ─► Sign in
         └─► Delete account ─► blocked list | confirm ─► Sign in
Book page, meetup or member list ─► Another member ─► their books
```

## 4. Screens

### Profile
```
 Profile
 ┌ green card ───────────────┐
 │ Pass The Story     Member │
 │ Nadia Rahman              │
 │ @nadia, since September   │
 │ 2 of 3 books out     ▮▮▯  │
 └───────────────────────────┘
 Edit profile                 ›
 Notification settings        ›
 Club desk                          admins and owner only
 Members                    8 ›
 Admins          2 of 3 slots ›
 Manage books                 ›
 Borrow limit         3 books ›
 Sign out                     ›
 Delete account                     in danger
```
- The card shows one spine for each book the limit allows. A borrowed book takes a colour from its cover, and free spots are outlines.
- "Books out" counts active loans and handovers waiting for me, like the limit does.
- "Since September" adds the year when it is not this year.
- Sign out happens at once and stops notifications on this phone.

### Edit profile
Name (required, up to 60 characters), Username (same rules as joining) and WhatsApp number, with the hint "Only shared with someone after a request is accepted. Check it is right, we do not test it." Dock: Save. Toast: "Profile saved." The number can be changed but not cleared while the member has an open request, open loan or listed book.

### Notification settings

| Switch | Covers | Text |
|---|---|---|
| Push notifications | Everything | Turn all of them on or off |
| Due dates | Due soon, due today, overdue | Before and after a book is due |
| Requests and handovers | Requests, handovers, extensions, returns, keeper changes, offers, "it is back" | When someone asks or confirms |
| Meetups | Changed or cancelled | Changes to ones you joined |

- With the first switch off, the others are disabled and shown as off, but keep their values.
- Under the list: "Everything still shows under the bell in Explore."
- Account and member approval notifications follow only the first switch.
- If the phone blocks notifications, show a note above the list: "Notifications are off for this app in your phone settings." with Open settings. The mockup does not have this.

### Delete account
- **Blocked:** "A few books need to go home first." and a list of books, each with "Return it to Theo", "Get it back from Leo" or "Pass it to another keeper". Delete account is disabled.
- **Allowed:** "This removes your name, number and login for good." and "Your books leave the shelves. Past loans and reviews stay, shown as “Former member”."
- **Last check:** "Delete your account?" / "This cannot be undone." with Delete for good and Keep my account.
- **Owner:** blocked with "You own this club. Someone else has to own it first." The mockup does not have this.

### Another member
Their library card, then "On Mira's shelf" with a count and their books on shelves. Admins get an options button, described in [club-desk.md](club-desk.md). The WhatsApp number is never on this screen.

## 5. Components

Reuse `LibraryCard`, `ListGroup`, `Field`, `Dock`, `Sheet`, `BookRow`, `Shelf`, `Note`. New: `SwitchRow` (title, text, on, disabled).

## 6. Visual details

Library card: `primary`, corner 12, at least 206 high, name in serif 28, secondary text `#D5E4DC` (7.2 contrast). Spines are 14 wide on a `sand` line.

## 7. States

| State | Behaviour |
|---|---|
| Username taken | "Someone already uses this username." |
| Empty name | "Enter your name." |
| Invalid number | "Enter a full number with the country code." |
| No books on a member's shelf | "Nothing to lend right now." |
| Member left the club | "Former member" and no link |
| Limit up to 10 | Ten spines still fit on the card |

## 8. Accessibility

The library card is one element: "Nadia Rahman, member, 2 of 3 books out". Switches report on, off and disabled. Delete for good is not the first focused button.

## 9. Acceptance criteria

- [ ] Club desk is shown only to admins and the owner.
- [ ] Turning a group off stops its push notifications, and the in-app list still gets them.
- [ ] Deletion is blocked for each of the listed reasons and names the books.
- [ ] After deletion the person is signed out, their books leave the shelves and their history reads "Former member".
- [ ] No member screen shows a WhatsApp number to a member.
- [ ] After signing out, the phone gets no more notifications for that account.

## 10. Open questions

None.

## 11. Proposed design-system changes

None.
