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
| P1 | A gallery route for development | `src/app/gallery.tsx`, which shows nothing outside development. The last of [7], [8], [9] and [12] to merge deletes it | These parts have to be checked on a phone, and no screen uses them yet | Claude — straightforward |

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

- [ ] AC1: Every component and variant in the list is on the gallery and matches the mockup.
- [ ] AC2: A sheet closes by swipe, backdrop, Close and the Android back button. It moves focus to itself and returns it.
- [ ] AC3: A field's error replaces its hint and is read aloud.
- [ ] AC4: A button that is loading cannot be tapped twice.
- [ ] AC5: A toast is read aloud and leaves after 3.8 seconds.
- [ ] AC6: Every touch target is at least 44 by 44, and every icon button has a label.
- [ ] AC7: Nothing is cut off at 2 times text size, and dock buttons stack at large text.
- [ ] AC8: With Reduce Motion on, the toast appears without movement.
- [ ] AC9: The gallery cannot be opened in a release build.
- [ ] AC10: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.

## Required Changes

- **Gluestack**: Add each part with the command in `CLAUDE.md` and delete its `index.web.tsx`.
- **Tests**: Jest for the sheet, field and button states.

## Features Catalog

- Groundwork. No feature file changes.

---
*Status: READY — ticket [7]*
