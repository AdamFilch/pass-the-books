# [8]: Book and member components

**Roadmap ticket:** [APP4](/.claude/context/roadmap.md#tickets)  
**Depends on:** [2] Colours, type and fonts

Builds the parts that make the app look like a bookshelf: covers standing on a wooden plank, rows with a small cover, the green library card, and the initial on a colour that stands for a person.

A cover always has something to show. When no picture was found, or it does not load, the book appears in a plain cloth binding with its title and author on a label.

## Read first

| File | Read | For |
|---|---|---|
| [design.md](/.claude/context/design.md) | "Colour", "Type", "Shared components", "Accessibility", "Design decisions" | Look and labels |
| [library.md](/.claude/design/specs/library.md) | "4. Screens", "6. Visual details", "7. States" | Shelf sizes, captions and bindings |
| [profile.md](/.claude/design/specs/profile.md) | "4. Screens", "6. Visual details", "8. Accessibility" | The library card |

## Summary

Adds six components that take a book or a member as plain props. They fetch nothing.

## Users

- **Primary**: Members browsing books and looking at each other's cards.
- **Not for**: Nobody is excluded. Decorative parts are hidden from screen readers.

## Scope

**MVP**
- The components listed under [Components](#components).
- The plain binding in its four cloth colours, also used when a picture fails.
- Keeping pictures on the phone with `expo-image`.

**Out of scope**
- The index at the side of the shelves: [19].
- The checkout card: [9].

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
| D59 | Covers | Looked up, or a plain binding. No book photo and no condition field. Replaces D9 and changes D8 | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| D60 | Profile photo | None. Members have an initial on a colour | See [decisions](/.claude/context/decisions.md) | User, through the mockup |
| P1 | Components take props, not ids | No data is loaded inside them | They can be shown in the gallery and tested without a database | Claude — straightforward |

## Overview

1. **The card draws one spine for each book the limit allows.** It works for any limit from 1 to 10 without a second layout.

## Components

| New component | Described in |
|---|---|
| `Cover` | [design.md](/.claude/context/design.md) |
| `Shelf` | [design.md](/.claude/context/design.md) |
| `ShelfSpot` | [design.md](/.claude/context/design.md) |
| `BookRow` | [design.md](/.claude/context/design.md) |
| `LibraryCard` | [design.md](/.claude/context/design.md) |
| `Avatar` | [design.md](/.claude/context/design.md) |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the caption height | Jumping to a letter in [19], which relies on rows of equal height. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/components/` | exists | One file for each component |
| `src/app/gallery.tsx` | from [7] | A section for each |

## Acceptance Criteria

- [x] AC1: A book without a picture, and one whose picture fails, show the plain binding in the stored cloth.
- [x] AC2: A shelf keeps three columns and two caption lines at 1.35 text size.
- [ ] AC3: A cover on loan is grey with an "On loan" pill, and reads as "Circe by Madeline Miller, on loan".
- [ ] AC4: The library card reads as one element, and fits ten spines.
- [x] AC5: The same member always gets the same avatar colour.
- [ ] AC6: Planks, spines and avatars are hidden from screen readers.
- [ ] AC7: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.

## Required Changes

- **Packages**: Add `expo-image`.
- **Tests**: Jest for the binding fallback and the labels.

## Features Catalog

- Groundwork. No feature file changes.

---
*Status: PARTIAL — PR #21*

## Implementation Status
| AC | Status | Evidence / notes |
|---|---|---|
| AC1 | ✅ done | On an iPhone 17 simulator a book without a picture and one whose picture returns 404 both showed the binding in the stored cloth. Jest covers both |
| AC2 | ✅ done | At 1.35 text size on the iPhone simulator the shelf kept three columns, and captions kept two title lines and one cue line |
| AC3 | ⚠️ unverified | The grey cover and "On loan" pill were seen on the simulator, and Jest checks the label. Not heard with a screen reader |
| AC4 | ⚠️ unverified | Ten spines fit on the card on the simulator, and Jest checks the single label. Not heard with a screen reader |
| AC5 | ✅ done | The colour is worked out from the member's id alone, and Jest checks that the same id gives the same colour |
| AC6 | ⚠️ unverified | Jest shows planks, spines and avatars are left out of the accessibility tree. Not checked with a screen reader |
| AC7 | ⚠️ unverified | The four commands pass and the change was checked on an iPhone simulator. No Android SDK on this machine, so no emulator check |

### Needs attention
- The Android check is deferred to ticket [10] and recorded with the Android follow-up in [7](7-base-components.prd.md): Source Serif 4 on bindings and the card, grey covers on loan (also on Android 9 or older), one TalkBack stop for each book, the search glow and 1.35 text size. Nothing has been run on Android.
- Turn on VoiceOver or TalkBack and check the labels of a cover on loan and the library card, and that planks, spines and avatars are skipped.
