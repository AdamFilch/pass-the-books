# [16]: Apple and Google sign-in

**Roadmap ticket:** [APP9](/.claude/context/roadmap.md#tickets)  
**Depends on:** [10] App builds and updates, [13] Email sign-in

Adds one-tap sign-in with Apple and Google. New people skip the confirmation email and go straight to Find your club, with their name filled in when the provider sends one.

Apple requires a private alternative wherever Google sign-in is offered, so both arrive together.

## Read first

| File | Read | For |
|---|---|---|
| [accounts.md](/.claude/context/features/accounts.md) | "Sign-in" | The method for each platform |
| [joining.md](/.claude/design/specs/joining.md) | "4. Screens", "7. States" | Buttons and cancelling |
| [tech-stack.md](/.claude/context/tech-stack.md) | "Packages to add", "Limits that affect the design" | Packages and Apple's rule |
| [roadmap.md](/.claude/context/roadmap.md) | "Needed from Adam" | Consoles to set up |

## Summary

Adds the two buttons to Sign in. Apple uses the iPhone's own sheet, and Google, and Apple on Android, open the system browser.

## Users

- **Primary**: People who do not want another password.
- **Not for**: People without either account. Email stays.

## Scope

**MVP**
- Continue with Apple and Continue with Google.
- The return from the browser through `auth/callback`.
- The provider's name on Your library card.

**Out of scope**
- Linking two sign-in methods to one account: not designed for version 1.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Blast Radius](#blast-radius)
3. [File Reference](#file-reference)
4. [Acceptance Criteria](#acceptance-criteria)
5. [Required Changes](#required-changes)
6. [Features Catalog](#features-catalog)
7. [Open Questions](#open-questions)
8. [Risks](#risks)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D6 | Sign-in | Google, Apple, email and password | See [decisions](/.claude/context/decisions.md) | User |
| P1 | No native Google package | One web path serves Google and Apple on Android | Less native code to keep up to date, as `accounts.md` sets out | Claude — straightforward |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the callback address | It is also written in both consoles and in Supabase. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/app/(auth)/sign-in.tsx` | **new** | The two buttons |
| `src/data/me.ts` | from [12] | The two calls |
| `supabase/config.toml` | from [1] | Both providers for local use, reading secrets from the environment |
| `app.json` | exists | The Apple sign-in capability |

## Acceptance Criteria

- [ ] AC1: A person can sign up and sign in with each of the three methods. ([accounts](/.claude/context/features/accounts.md))
- [ ] AC2: A person can sign up and sign in with email, Apple and Google. ([joining](/.claude/design/specs/joining.md))
- [ ] AC3: Cancelling either one returns to Sign in without an error.
- [ ] AC4: The buttons follow Apple's and Google's rules for logo and wording.
- [ ] AC5: No client secret is in the repository or the app.
- [ ] AC6: The screens match the spec and the mockup at normal and 1.35 text size, and each control has a label for screen readers.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator against the local database with its seed data.

## Required Changes

- **Packages**: Add `expo-apple-authentication` and `expo-web-browser`.
- **Setup**: Adam sets up both consoles and the providers in Supabase.

## Features Catalog

- **Extends**: [accounts](/.claude/context/features/accounts.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

## Open Questions

- [ ] Is Apple sign-in needed on Android? Built as: yes, through the browser.
- [ ] How often the Apple web secret needs renewing. TBD — needs validation via Apple's developer documentation.
- [ ] The current wording of Apple's rule on sign-in options. TBD — needs validation via guideline 4.8.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The consoles are not set up in time | Medium | Medium | Email sign-in from [13] already works, so nothing else waits. |

---
*Status: READY — ticket [16]*
