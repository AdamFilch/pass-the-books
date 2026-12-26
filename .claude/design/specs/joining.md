# Joining

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), group "Joining" (7 frames)
**Behaviour:** [features.md](../../context/features.md) section 1. **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

Only people the club knows may see its books and members. Joining must be quick for the person, and nothing may be visible until an admin says yes.

## 2. User and situation

Someone who heard about the club at an event, on their own phone, often standing up. They want in, and they do not know yet that an admin has to approve them. So the wait is explained before they finish.

## 3. Flow

```
Sign in ─┬─► approved ──────────────► Explore
         ├─► no profile yet ────────► Your library card
         ├─► pending ───────────────► Waiting
         ├─► rejected ──────────────► Not approved
         └─► paused ────────────────► Paused
Create an account ─► Check your email ─► Your library card ─► Waiting ─► Explore
Forgot password ─► email link ─► New password ─► Sign in result above
```

- Apple and Google sign-in skip "Check your email".
- The first screen after sign-in depends only on the member's status in the club. A person in any state other than approved cannot reach a tab.
- When an admin approves someone, their Waiting screen changes to Explore without signing in again.
- In version 1 everyone who signs up asks to join Pass The Story. There is no screen for choosing a club.

## 4. Screens

### Sign in
```
 [cover][cover][cover][cover]
 ═══════════ plank ══════════
 Pass The Books
 Lend and borrow with the Pass The Story club.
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
- Text: "An admin approves every new member before they can see books." Dock: Continue.
- If the email is already used, show the same "Check your email" screen, so the app does not reveal who is a member.

### Check your email (added)
- "Check your email" / "We sent a link to nadia@example.com. Open it on this phone to carry on." Buttons: Send it again (after 60 seconds), Use another email.

### Reset password
- Email with the hint "We send a link to set a new password." Dock: Send link. Toast: "Link sent. Check your email." The toast is the same when the email is unknown.

### New password (added)
- Opens from the link. One password field, dock: Save password. An expired link shows "This link has expired" and Send a new one.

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
- The card updates while the person types. Name is filled in from Apple or Google when they send one.
- Username: 3 to 20 characters, lowercase letters, numbers and underscore, unique. Errors: "Someone already uses this username." and "Use 3 to 20 letters, numbers or underscores."

### Waiting, Not approved, Paused

| Screen | Title | Text | Buttons |
|---|---|---|---|
| Waiting | Your card is being made | An admin is checking your request. We will tell you as soon as you are in. | Edit profile, Sign out |
| Not approved | Request not approved | An admin did not approve this account. If you think this is a mistake, ask the club on WhatsApp. | Sign out |
| Paused | Account paused | You cannot browse or borrow for now. Books you already have still need to go back. Contact a club admin. | Sign out |

Covers above the title are grey on Not approved and Paused. Waiting asks for notification permission once, because the answer arrives as a notification.

## 5. Components

Reuse `Field`, `Button`, `TextLink`, `NavHeader`, `Dock`, `LibraryCard`, `Shelf`. New: `StatusScreen` with title, text, buttons and `muted`.

## 6. Visual details

App name on Sign in: title serif 38. Everything else follows `design.md`.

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
- [ ] A new account with no profile always lands on Your library card.
- [ ] A taken or invalid username shows its error and keeps the typed text.
- [ ] Pending, rejected and paused people see only their status screen, including after a restart and through a deep link.
- [ ] Approval moves an open Waiting screen to Explore.
- [ ] The reset link sets a new password, and an expired link offers a new one.
- [ ] Sign-up and reset never reveal whether an email is registered.

## 10. Open questions

- Not approved says to ask the club on WhatsApp, but gives no number or link. Should the club have a contact link?
- Can a rejected person ask again? The mockup has no way to.

## 11. Proposed design-system changes

None.
