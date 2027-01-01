# [7]: Base components

**Roadmap ticket:** [APP3](/.claude/context/roadmap.md#tickets)  
**Depends on:** [2] Colours, type and fonts

Builds the plain parts that every screen is made of: buttons, fields, headers, the fixed button area at the bottom, sheets, short messages, lists and empty states. Each follows the design system once, so screens only arrange them.

They are shown together on a gallery screen that exists only in development, so they can be checked before any real screen does.

## Read first

| File | Read | For |
|---|---|---|
| [design.md](/.claude/context/design.md) | "Colour", "Type", "Space and shape", "Shared components", "Navigation and motion", "Words", "States every screen handles", "Accessibility" | Names, variants and behaviour |
| [app.md](/.claude/context/app.md) | "Folders" | Where they live |
| [tech-stack.md](/.claude/context/tech-stack.md) | "Packages to add" | The date picker |

## Summary

Adds the shared components that do not know about books or people. Gluestack supplies the ones it has, and small app components cover the rest.

## Users

- **Primary**: The developer of every screen ticket, and members who rely on large text or a screen reader.
- **Not for**: Members directly. The gallery never appears in a release.

## Scope

**MVP**
- The components listed under [Components](#components).
- Icons drawn with `react-native-svg`, 24 by 24.
- Loading blocks in the shape of the content.
- The development gallery.

**Out of scope**
- Components that show a book or person: [8] and [9].
- The tab bar: [12], with the routes it needs.
- Components used on one screen only: the ticket of that screen.

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Overview](#overview)
3. [Components](#components)
4. [Blast Radius](#blast-radius)
5. [File Reference](#file-reference)
6. [Acceptance Criteria](#acceptance-criteria)
7. [Required Changes](#required-changes)
8. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D38 | UI library | Gluestack UI | See [decisions](/.claude/context/decisions.md) | User |
| P1 | A gallery route for development | `src/app/gallery.tsx`, which redirects to the home screen outside development. The last of [7], [8], [9] and [12] to merge deletes it | These parts have to be checked on a phone, and no screen uses them yet | Claude — straightforward |

## Overview

1. **One primary button in each area.** The variants exist so a screen can show rank without inventing a colour.

## Components

| New component | Described in |
|---|---|
| `Button` | [design.md](/.claude/context/design.md) |
| `TextLink` | [design.md](/.claude/context/design.md) |
| `IconButton` | [design.md](/.claude/context/design.md) |
| `RootHeader` | [design.md](/.claude/context/design.md) |
| `NavHeader` | [design.md](/.claude/context/design.md) |
| `Dock` | [design.md](/.claude/context/design.md) |
| `Sheet` | [design.md](/.claude/context/design.md) |
| `Toast` | [design.md](/.claude/context/design.md) |
| `Pill` | [design.md](/.claude/context/design.md) |
| `Field` | [design.md](/.claude/context/design.md) |
| `Segmented` | [design.md](/.claude/context/design.md) |
| `ListGroup` | [design.md](/.claude/context/design.md) |
| `ListRow` | [design.md](/.claude/context/design.md) |
| `EmptyState` | [design.md](/.claude/context/design.md) |
| `Note` | [design.md](/.claude/context/design.md) |

## Blast Radius

| Change | What breaks |
|---|---|
| Renaming a variant or prop | Every screen that uses it. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/components/ui/` | exists | Gluestack Button, Input, Textarea, Select, Switch, Actionsheet and Toast |
| `src/components/` | exists | One file for each app component |
| `src/app/gallery.tsx` | **new** | Development only |

## Acceptance Criteria

- [x] AC1: Every component and variant in the list is on the gallery and matches the mockup.
- [ ] AC2: A sheet closes by swipe, backdrop, Close and the Android back button. It moves focus to itself and returns it.
- [ ] AC3: A field's error replaces its hint and is read aloud.
- [x] AC4: A button that is loading cannot be tapped twice.
- [ ] AC5: A toast is read aloud and leaves after 3.8 seconds.
- [x] AC6: Every touch target is at least 44 by 44, and every icon button has a label.
- [x] AC7: Nothing is cut off at 2 times text size, and dock buttons stack at large text.
- [x] AC8: With Reduce Motion on, the toast appears without movement.
- [x] AC9: The gallery cannot be opened in a release build.
- [ ] AC10: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.

## Required Changes

- **Gluestack**: Add each part with the command in `CLAUDE.md` and delete its `index.web.tsx`.
- **Tests**: Jest for the sheet, field and button states.

## Features Catalog

- Groundwork. No feature file changes.

---
*Status: PARTIAL — PR #20*

## Implementation Status
| AC | Status | Evidence / notes |
|---|---|---|
| AC1 | ✅ done | Every listed component and variant seen on the gallery on an iPhone 17 simulator and compared with the mockup. Code review found that four font weights did not apply and the verifier found that a long title wrapped; both are fixed and were seen again on the simulator |
| AC2 | ⚠️ unverified | Close, backdrop and swipe closed the sheet on the simulator. Android back and moving and returning focus are covered by Jest only |
| AC3 | ⚠️ unverified | The error replaced the hint on the simulator, and Jest shows it is sent to the screen reader. Not heard with a screen reader |
| AC4 | ✅ done | Three quick taps on a loading button counted one press. Jest covers the loading state |
| AC5 | ⚠️ unverified | A screen recording shows the toast leaving about 3.8 seconds after it appeared, and Jest shows it is sent to the screen reader. Not heard with a screen reader |
| AC6 | ✅ done | Every button, link, field, segment and row on the gallery measured at least 44 by 44, and every icon button has a label |
| AC7 | ✅ done | At 2.14 times text size the genre list scrolls to all 12 genres, a long genre wraps, the date field opens as wheels that fit, a long title stays on one line and the dock buttons stack |
| AC8 | ✅ done | With Reduce Motion on, a screen recording shows the toast appearing without the slide |
| AC9 | ✅ done | In a `--no-dev --minify` bundle the gallery link opened the home screen |
| AC10 | ⚠️ unverified | The four commands pass and the change was checked on an iPhone simulator. No Android SDK on this machine, so no emulator check |

### Needs attention
- Check the gallery on Android: the look, the Android back button on the sheet, the date and time pickers, a field low on the screen with the keyboard open, and 2 times text size. Ticket [10] can carry this, as it does for ticket [2].
- The Android check for ticket [8] was also deferred to ticket [10]: on the gallery, Source Serif 4 on bindings and the library card, the grey cover on loan (also on Android 9 or older), one TalkBack stop for each book on a shelf spot and a book row, the search glow and 1.35 times text size.
- Turn on VoiceOver or TalkBack on a real phone and check that the field error and toast are read, and that the sheet moves and returns focus.

