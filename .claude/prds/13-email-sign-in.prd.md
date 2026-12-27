# [13]: Email sign-in

**Roadmap ticket:** [APP7](/.claude/context/roadmap.md#tickets)  
**Depends on:** [12] Routes, tab bar and status gate

Lets people create an account and sign in with an email address and password. After signing up they confirm their email from a link on the same phone, and carry on to Find your club. A forgotten password is replaced through a link in the same way.

No message ever tells whether an address already has an account, because that would reveal who is a member.

## Read first

| File | Read | For |
|---|---|---|
| [joining.md](/.claude/design/specs/joining.md) | "3. Flow", "4. Screens", "6. Visual details", "7. States", "8. Accessibility" | Screens and copy |
| [accounts.md](/.claude/context/features/accounts.md) | "Sign-in" | Method and link address |
| [app.md](/.claude/context/app.md) | "Routes", "The status gate", "Refused actions" | Where the links lead |
| [design.md](/.claude/context/design.md) | "Shared components", "Words", "States every screen handles", "Accessibility" | Shared parts |

## Summary

Builds Sign in, Create an account, Check your email, Reset password and New password, and handles the links that open the app.

## Users

- **Primary**: New people, and members on a new phone.
- **Not for**: People who prefer Apple or Google. [16] adds those buttons.

## Scope

**MVP**
- The five screens.
- The email links, including expired ones.
- Sending the confirmation again after 60 seconds.

**Out of scope**
- Apple and Google: [16].
- Changing an email address: not designed for version 1.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Routes](#routes)
3. [End-to-End Flow](#end-to-end-flow)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)
9. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D6 | Sign-in | Google, Apple, email and password | See [decisions](/.claude/context/decisions.md) | User |
| D35 | Passwords | Held by Supabase Auth | See [decisions](/.claude/context/decisions.md) | Claude, straightforward |
| P1 | The covers on Sign in ship with the app | Four plain bindings | A signed-out person cannot read books | Claude — straightforward |

## Routes

New in this ticket: `(auth)/sign-in`, `(auth)/sign-up`, `(auth)/check-email`, `(auth)/reset-password`, `auth/callback`, `new-password`. See [routes](/.claude/context/app.md#routes).

## End-to-End Flow

```
Create an account ─► Check your email ─► link ─► auth/callback ─► gate
Forgot password ─► link ─► new-password ─► gate
```

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the app's link scheme | Every email link already sent, and web sign-in. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(auth)/` | **new** | The four signed-out screens |
| `src/app/auth/callback.tsx` | **new** | Receives email links |
| `src/app/new-password.tsx` | **new** | Opened by a reset link |
| `src/data/me.ts` | from [12] | Sign-in, sign-up and reset calls |

## Acceptance Criteria

- [ ] AC1: A person can sign up with email, confirm from the link and reach Find your club.
- [ ] AC2: The reset link sets a new password, and an expired link offers a new one. ([joining](/.claude/design/specs/joining.md))
- [ ] AC3: Sign-up and reset never reveal whether an email is registered. ([joining](/.claude/design/specs/joining.md))
- [ ] AC4: Wrong details show "That email and password do not match.", without saying which one is wrong.
- [ ] AC5: "Send it again" becomes available after 60 seconds.
- [ ] AC6: Offline, a toast appears and the typed text stays.
- [ ] AC7: The fields offer saved passwords and the right keyboard.
- [ ] AC8: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC9: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Screens**: Build the five screens on the shared components.
- **Local email**: Read test emails in the local Supabase mail viewer.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Which mail service and sender domain send the real emails, and whether Supabase's own service can reach members. TBD — needs validation via Supabase's Auth email documentation. It blocks inviting testers, not this ticket.

---
*Status: READY — ticket [13]*
