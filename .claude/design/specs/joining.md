# Joining

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), group "Joining" (15 frames)
**Behaviour:** [accounts](../../context/features/accounts.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

The app serves many clubs, and only people a club knows may see its books and members. Joining must be quick for the person, and nothing may be visible until an admin says yes.

## 2. User and situation

Someone who heard about the club at an event, on their own phone, often standing up. Someone there gives them the club's code. They want in, and they do not know yet that an admin has to approve them. So the wait is explained before they finish.

## 3. Flow

```
Sign in ─┬─► approved ──────────────► Explore
         ├─► no club ───────────────► Find your club
         ├─► pending ───────────────► Waiting
         ├─► rejected ──────────────► Not approved
         └─► paused ────────────────► Paused
Create an account ─► Check your email ─► Find your club
Find your club ─┬─► code ─► Your library card ─► Waiting ─► Welcome ─► Explore
                └─► Start a club ─► Your library card ─► Your club is open ─► Explore
Welcome or Your club is open, with books from an earlier club ─► Bring your books ─► Explore
Waiting or Not approved ─► Use another code ─► Find your club
Forgot password ─► email link ─► New password ─► Sign in result above
```

- Apple and Google sign-in skip "Check your email".
- The first screen after sign-in depends only on the member's status in the club. A person in any state other than approved cannot reach a tab.
- When an admin approves someone, their Waiting screen changes to Welcome without signing in again.
- There is no list or search of clubs. A person needs a code.
- Welcome shows once. After that, sign-in goes to Explore.

## 4. Screens

### Sign in
```
 [cover][cover][cover][cover]
 ═══════════ plank ══════════
 Pass The Books
 Lend and borrow with your book club.
 Email      [              ]
 Password   [              ]
 [         Sign in          ]
 Create an account   Forgot password?
 [   Continue with Apple    ]
 [   Continue with Google   ]
```
- The four covers are plain bindings shipped with the app, because a signed-out person cannot read books.
- Wrong details: "That email and password do not match." Do not say which one is wrong.
- Follow Apple's and Google's button rules for logo and wording.

### Create an account
- Email, and password with the hint "At least 8 characters."
- Text: "Next, you enter your club’s code or start a club of your own." Dock: Continue.
- If the email is already used, show the same "Check your email" screen, so the app does not reveal who is a member.

### Check your email (added)
- "Check your email" / "We sent a link to nadia@example.com. Open it on this phone to carry on." Buttons: Send it again (after 60 seconds), Use another email.

### Reset password
- Email with the hint "We send a link to set a new password." Dock: Send link. Toast: "Link sent. Check your email." The toast is the same when the email is unknown.

### New password (added)
- Opens from the link. One password field, dock: Save password. An expired link shows "This link has expired" and Send a new one.

### Find your club
```
 Find your club
 Ask someone in the club for its code.
 Club code  [ K 7 M 4 T Q ]
 6 letters and numbers.
 ┌ tint: Your 7 books come with you. You choose
 │ what to share once you are in.       only after leaving a club
 No club yet?
 Start a club
 [         Continue         ]
 [         Sign out         ]
```
- The first screen after sign-in for anyone without a club. There is no Back.
- The field accepts 6 characters, shows capitals and ignores spaces, so a pasted code works.
- Errors: "Enter the club code." and "No club has this code. Check it with the person who sent it."

### Start a club
- Club name (required, up to 60 characters) and Short name, with the hint "2 to 6 letters. Marks the books your club owns." The short name appears in labels such as "PTS book".
- Text: "You will be the owner. People join with a code, and you approve each one." Dock: Continue, which opens Your library card with the role Owner and the button "Open the club".
- Errors: "Enter a club name.", "Enter a short name." and "Use 2 to 6 letters."
- The phone's time zone becomes the club's. It is not shown.

### Your club is open
- "Riverside Readers is open" / "Send this code to the people you want in. You approve each one on Explore." Then the code, large.
- Buttons: Share code, and Go to Explore, or Bring your books when there are packed books. Share code opens the phone's share sheet. The mockup copies the code instead.

### Welcome
```
 sand background, whole screen
 [cover][cover][cover][cover]
 ═══════════ plank ══════════
   Welcome to Pass The Story
   Your library card is ready.
 ┌ white card ───────────────┐
 │ Pass The Story            │
 │ ═════════════════════════ │
 │ Nadia Rahman   [IN 24 DEC]│
 └───────────────────────────┘
 [       Find a book        ]
```
- Shown once, after approval. The stamp lands like the ones on a checkout card.
- The button reads "Bring your books" when there are packed books.

### Bring your books
- "Pick what you want to lend in Riverside Readers. The rest stays in Mine, off the shelf." Then one row for each book, all checked at first.
- Dock: "Add 5 books" ("Pick a book", disabled, when none are checked) and Not now. Toast: "5 books on the shelf."
- It also opens from Mine, then with a Back button. See [library.md](library.md).
- Without a WhatsApp number, Add opens the number sheet first.
- Not enough room in the club: the sheet "The library is full" / "This club has room for 3 more books. Pick fewer." Nothing is added.

### Your library card
```
 ‹
 Your library card
 ┌ green card ───────────────┐
 │ Pass The Story     Member │
 │ Nadia Rahman              │
 │ @nadia, joining now       │
 │ 0 of 3 books out     ▯▯▯  │
 └───────────────────────────┘
 Name      [Nadia Rahman]
 Username  [nadia       ]
 Members see this on your books.
 [        Ask to join       ]
```
- The card shows the club found by the code. Under the fields: "An admin of Pass The Story approves every new member." Not shown when starting a club.
- Someone who was in a club before finds their name and username filled in.
- The card updates while the person types. Name is filled in from Apple or Google when they send one.
- Username: 3 to 20 characters, lowercase letters, numbers and underscore, unique. Errors: "Someone already uses this username." and "Use 3 to 20 letters, numbers or underscores."

### Waiting, Not approved, Paused

| Screen | Title | Text | Buttons |
|---|---|---|---|
| Waiting | Your card is being made | An admin is checking your request. We will tell you as soon as you are in. | Edit profile, Use another code, Sign out |
| Not approved | Request not approved | An admin did not approve this account. If you think this is a mistake, ask the club on WhatsApp. | Use another code, Sign out |
| Paused | Account paused | You cannot browse or borrow for now. Books you already have still need to go back. Contact a club admin. | Leave club, Sign out |

"Use another code" withdraws a waiting request at once. Leave club opens the screen in [profile.md](profile.md), where a paused person's book rows do not open.

Covers above the title are grey on Not approved and Paused. Waiting asks for notification permission once, because the answer arrives as a notification.

## 5. Components

Reuse `Field`, `Button`, `TextLink`, `NavHeader`, `Dock`, `LibraryCard`, `Shelf`. New: `StatusScreen` with title, text, buttons and `muted`, `CodeText`, and `CheckRow`.

## 6. Visual details

App name on Sign in and the title on Welcome: title serif 38. Code field: 64 high, serif 28, spaced letters. Welcome: `sand` background, planks in `sand-dark`. Everything else follows `design.md`.

## 7. States

| State | Behaviour |
|---|---|
| Checking the session at launch | Keep the splash screen. Never flash Sign in first |
| Empty field | Error under the field, focus moves to the first one |
| Offline | Toast, typed text is kept |
| Apple or Google cancelled | Stay on Sign in, no error |

## 8. Accessibility

Fields use the right keyboard and autofill type (email, current password, new password, name, username). The library card is one element: "Pass The Story, Member, Nadia Rahman". Status screens announce their title on arrival.

## 9. Acceptance criteria

- [ ] A person can sign up and sign in with email, Apple and Google.
- [ ] A signed-in person with no club always lands on Find your club.
- [ ] A right code opens Your library card with that club's name. A wrong one shows its error and keeps the text.
- [ ] Starting a club ends on its code, and the person is its owner.
- [ ] Bring your books adds only the checked books.
- [ ] Use another code withdraws the request, and the club's admins no longer see it.
- [ ] A taken or invalid username shows its error and keeps the typed text.
- [ ] Pending, rejected and paused people see only their status screen, including after a restart and through a deep link.
- [ ] Approval moves an open Waiting screen to Welcome, which never shows again.
- [ ] The reset link sets a new password, and an expired link offers a new one.
- [ ] Sign-up and reset never reveal whether an email is registered.

## 10. Open questions

- Not approved says to ask the club on WhatsApp, but gives no number or link. Should the club have a contact link?
- Can a rejected person ask the same club again? Today they can only join another one.

## 11. Proposed design-system changes

`CodeText` and `CheckRow`, added to design.md.
