# [10]: App builds and updates

**Roadmap ticket:** [APP27](/.claude/context/roadmap.md#tickets)  
**Depends on:** [3] Supabase client, errors and dates

Makes the app installable on real phones, as its own app rather than inside Expo Go. Push notifications and Sign in with Apple need this, so it comes early.

It also sets up over-the-air updates, so a small fix reaches testers without a new build.

## Read first

| File | Read | For |
|---|---|---|
| [tech-stack.md](/.claude/context/tech-stack.md) | "Choices", "Settings", "Environments", "Costs", "Limits that affect the design" | Build service, variables and limits |
| [roadmap.md](/.claude/context/roadmap.md) | "Needed from Adam" | Accounts this ticket waits for |
| [risks.md](/.claude/context/risks.md) | "Verify before building" | Tester limits |

## Summary

Adds the EAS build profiles, app identifiers and update settings, and proves them with one build for each platform.

## Users

- **Primary**: Adam and the private testers.
- **Not for**: The public. The app is not listed in a store in version 1.

## Scope

**MVP**
- `eas.json` with development, preview and production profiles.
- Bundle identifier and Android package name.
- `expo-updates` with a runtime version that changes when native code does.
- A short how-to in `README.md`.

**Out of scope**
- Push credentials in use: [26] and [30].
- Public store listings: D31.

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
| D31 | Release and budget | Private testing only; store fees plus free Supabase | See [decisions](/.claude/context/decisions.md) | User |
| D39 | Development and deployment | Expo | See [decisions](/.claude/context/decisions.md) | User |
| D44 | Account ownership | Adam owns the Apple, Google Play, Expo and Supabase accounts | See [decisions](/.claude/context/decisions.md) | User |
| D46 | Updates | Over-the-air updates for small fixes, new builds for native changes | See [decisions](/.claude/context/decisions.md) | User |
| D47 | Repository | Public on GitHub, including these documents | See [decisions](/.claude/context/decisions.md) | User |
| P1 | Runtime version | Follow the app's native code, not a number typed by hand | An update can then never reach a build that cannot run it | Claude — straightforward |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the bundle identifier or package name | Push, Apple sign-in and store testing all have to be set up again. |

## File Reference

| File | State | Role |
|---|---|---|
| `eas.json` | **new** | Build profiles |
| `app.json` | exists | Identifiers and update settings |
| `README.md` | exists | How to build and update |

## Acceptance Criteria

- [ ] AC1: A development build installs and opens on a real iPhone and a real Android phone.
- [ ] AC2: A text change published as an update appears on an installed preview build without a new build.
- [ ] AC3: A build with changed native code does not receive updates made for the old one.
- [ ] AC4: No credential, key or `.env` file is committed.
- [ ] AC5: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.
- [ ] AC6: The Android checks left from [2] pass on a real build, not Expo Go: serif titles render in Source Serif 4, the app looks the same in light and dark, and nothing is cut off at 2 times text size.
- [ ] AC7: The Android checks left from [7] pass on the gallery, on a real build: the look, the Android back button on the sheet, the date and time pickers, a field low on the screen with the keyboard open, and 2 times text size.
- [ ] AC8: The Android checks left from [8] pass on the gallery, on a real build: Source Serif 4 on bindings and the library card, the grey cover on loan (also on Android 9 or older), one TalkBack stop for each book on a shelf spot and a book row, the search glow, 1.35 times text size, and pills on covers at 2 times text size, each on one line that shrinks to fit inside the cover.

## Required Changes

- **Setup**: Adam signs in to Expo, Apple and Google, then the builds run.
- **Packages**: Add `expo-updates`, and the development client if the docs still require it.

## Features Catalog

- Groundwork. No feature file changes.

## Open Questions

- [ ] What Expo Go still supports in SDK 57. TBD — needs validation via the Expo SDK 57 docs.
- [ ] The bundle identifier and package name. TBD — needs Adam's choice, because it is hard to change later.
- [ ] Whether tester limits fit the expected number of members. TBD — needs validation via the TestFlight and Google Play documentation.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Adam's accounts are not ready | Medium | High | Start this ticket only once the Expo project and the Apple account exist. |

---
*Status: READY — ticket [10]*
