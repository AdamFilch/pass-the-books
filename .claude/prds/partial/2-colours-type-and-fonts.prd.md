# [2]: Colours, type and fonts

**Roadmap ticket:** [APP1](/.claude/context/roadmap.md#tickets)  
**Depends on:** nothing

Gives the app its look: the warm paper background, forest green and serif titles of the approved redesign. After this ticket every component can name a colour or a text role instead of writing a value.

Only the light theme exists in version 1, but colours are named by purpose so a dark theme can be added later without touching screens.

## Read first

| File | Read | For |
|---|---|---|
| [design.md](/.claude/context/design.md) | "Principles", "Colour", "Type", "Space and shape", "Accessibility" | Every value this ticket adds |
| [tech-stack.md](/.claude/context/tech-stack.md) | "Choices", "Packages to add" | The pinned styling pair and the font |

## Summary

Replaces the Gluestack starter colours in `src/global.css` with the tokens in the design system, adds the text roles, and bundles Source Serif 4 for Android. The placeholder screen stays, in the new look.

## Users

- **Primary**: Every member, on every screen.
- **Not for**: People who want a dark theme, which is not in version 1.

## Scope

**MVP**
- All colour tokens, status pill colours and the four cloth colours.
- The text roles in the Type table, with their size, line height and weight.
- New York on iPhone and bundled Source Serif 4 on Android, under one font name.
- Removal of the dark colour block.

**Out of scope**
- Dark theme: D43 leaves it for later.
- Components: they follow in [7], [8] and [9].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Blast Radius](#blast-radius)
4. [File Reference](#file-reference)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Required Changes](#required-changes)
7. [Features Catalog](#features-catalog)
8. [Open Questions](#open-questions)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D30 | Language, name, look | English, "Pass The Books", warm community bookshelf | See [decisions](/.claude/context/decisions.md) | User |
| D43 | Dark mode | Light only in version 1, with colours set up so dark can be added | See [decisions](/.claude/context/decisions.md) | User |
| D48 | SDK versions | Expo SDK 57 with Gluestack UI v5 and NativeWind v5, a release candidate pinned to an exact version. SDK 57 is the only one NativeWind v5 is tested on | See [decisions](/.claude/context/decisions.md) | Claude, approved by user |
| P1 | Token names | Keep the names from the design system, and point the names Gluestack components already use at them | One source for each colour, and added Gluestack components work without edits | Claude — straightforward |
| P2 | Splash screen | Keep `canvas` and recolour the placeholder splash logo to `primary`, keeping its transparency | The white logo cannot be seen on `canvas` | User |
| P3 | Android check | Moves to [10]. This ticket stays in `partial/` until then | It needs a real Android build | User |
| P4 | Android criterion | [10] gets an acceptance criterion for the Android checks left from this ticket | So they are not lost | User |
| P5 | `accent` clash | The design token `accent` is renamed to `terracotta`. Gluestack's `accent` points at `track`, with `ink` as `accent-foreground` | So Gluestack components work without edits, and both P1 and AC1 hold | User chose the rename, Claude chose `track` |

## Overview

1. **The app follows the light theme even on a phone set to dark.** `userInterfaceStyle` is already `light`. The dark block in `global.css` would only be a second set of values to keep correct.

## Blast Radius

| Change | What breaks |
|---|---|
| Changing a token's value | Every screen, and the measured contrast in the design system. |
| Upgrading NativeWind without `react-native-css` | Styling breaks. They are a tested pair. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/global.css` | exists | Tokens and text roles |
| `src/app/_layout.tsx` | exists | Loads the font before the splash screen hides |
| `assets/fonts/` | **new** | Source Serif 4 files and their licence |
| `app.json` | exists | Font plugin and splash colour |

## Acceptance Criteria

- [x] AC1: Every token in the Colour tables exists in code under the same name and value.
- [ ] AC2: A serif title renders in New York on iPhone and Source Serif 4 on Android.
- [ ] AC3: The app looks the same with the phone set to light and to dark.
- [ ] AC4: Text grows with the phone's text size, and the placeholder screen is not cut off at 2 times.
- [x] AC5: The font's licence file is in the repository.
- [ ] AC6: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.

## Required Changes

- **Styles**: Replace the starter tokens and delete the dark block.
- **Fonts**: Bundle the needed weights of Source Serif 4, including the italic used for card names.

## Features Catalog

- Groundwork. No feature file changes.

## Open Questions

- [ ] Whether `ui-serif` or another name selects New York in React Native. TBD — needs validation via a test on an iPhone simulator.

---
*Status: PARTIAL — PR #12*

## Implementation Status
| AC | Status | Evidence / notes |
|---|---|---|
| AC1 | ✅ done | 30 values in the Colour section of design.md compared with `src/global.css`, no mismatches. All colour names rendered on the iPhone simulator before the `accent` rename, which was then checked in the compiled CSS |
| AC2 | ⚠️ unverified | iPhone: `ui-serif` renders New York. Android: the generated project registers Source Serif 4 as `ui-serif`, but it was not run |
| AC3 | ⚠️ unverified | iPhone: light and dark screenshots differ only in the status bar clock. Android not run |
| AC4 | ⚠️ unverified | iPhone: nothing cut off at 2.14 times or at the largest size. Android not run |
| AC5 | ✅ done | `assets/fonts/OFL.txt` |
| AC6 | ⚠️ unverified | The four commands pass and the change was checked on an iPhone simulator. No Android SDK or Java on this machine, so no emulator check |

Open question answered: `ui-serif` selects New York. The name `New York` falls back to the system sans.

### Needs attention
- The Android checks moved to [10] (AC6 there): Source Serif 4 titles, the same look in light and dark, and nothing cut off at 2 times text size, on a real build and not Expo Go. Once they pass, tick AC2, AC3, AC4 and AC6 here and move this PRD to `completed/`.
