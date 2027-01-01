# [9]: Checkout card, stamp and stars

**Roadmap ticket:** [APP5](/.claude/context/roadmap.md#tickets)  
**Depends on:** [2] Colours, type and fonts

Builds the checkout card, the record at the heart of the app. It looks like the card in the back of an old library book: names in a column, green and rust stamps for out and back, and pencil for anything not confirmed yet.

A new stamp can land on the card with a small movement, which later tickets use for the moment a book changes hands.

## Read first

| File | Read | For |
|---|---|---|
| [book.md](/.claude/design/specs/book.md) | "4. Screens", "5. Components", "6. Visual details", "8. Accessibility" | Rows, stamps and labels |
| [design.md](/.claude/context/design.md) | "Colour", "Type", "Navigation and motion", "Accessibility" | Stamp type, timing and reduced motion |

## Summary

Adds `CheckoutCard`, `Stamp` and `Stars` as components that take plain rows. The rows come from real loans in [21].

## Users

- **Primary**: Members reading who had a book before them.
- **Not for**: Nobody is excluded. The card reads aloud as a table.

## Scope

**MVP**
- Every row type in the checkout card table.
- A compact card, and a card limited to its last rows.
- The landing stamp, and stars that can be read or set.

**Out of scope**
- The full card as a sheet, and real loans: [21].
- The stamp moments: [28].

---

## Table of Contents

1. [Decision Log](#decision-log)
2. [Components](#components)
3. [Blast Radius](#blast-radius)
4. [File Reference](#file-reference)
5. [Acceptance Criteria](#acceptance-criteria)
6. [Required Changes](#required-changes)
7. [Features Catalog](#features-catalog)

---

## Decision Log

D, F and A numbers come from [decisions.md](/.claude/context/decisions.md). P numbers belong to this ticket, and Adam can overturn them.

| # | Decision | Choice | Why | Decided by |
|---|---|---|---|---|
| D12 | Handover | Lender starts, borrower confirms, loan period starts then | See [decisions](/.claude/context/decisions.md) | User |
| D22 | Reviews | Stars and comment on the book after return | See [decisions](/.claude/context/decisions.md) | User |
| D23 | History | All approved members see current and past borrowers | See [decisions](/.claude/context/decisions.md) | User |
| P1 | A stamp's tilt comes from the loan's id | It is not stored | Each stamp keeps its tilt without a new column | Claude — straightforward |

## Components

| New component | Described in |
|---|---|
| `CheckoutCard` | [design.md](/.claude/context/design.md) |
| `Stamp` | [book.md](/.claude/design/specs/book.md) |
| `Stars` | [book.md](/.claude/design/specs/book.md) |

## Blast Radius

| Change | What breaks |
|---|---|
| Changing the row type | The book page, the stamp moments and step 3 of adding a book. |

## File Reference

| File | State | Role |
|---|---|---|
| `src/components/checkout-card.tsx` | **new** | The card and its rows |
| `src/components/stamp.tsx` | **new** | Out, back and ended |
| `src/components/stars.tsx` | **new** | Read-only and editable |
| `src/app/gallery.tsx` | from [7] | A section for each |

## Acceptance Criteria

- [x] AC1: Each row type in the spec's table renders as described, including LOST, DAMAGED and CLOSED in red.
- [x] AC2: An empty card says "Nobody has borrowed this one yet. Someone has to be first."
- [x] AC3: A screen reader reads one row at a time: "Ana, out 3 October, back 17 October".
- [x] AC4: The new stamp lands once, and appears without movement when Reduce Motion is on.
- [x] AC5: Stars are buttons named "1 star" to "5 stars".
- [ ] AC6: `npm run lint`, `npm run typecheck`, `npm test` and `npm run build:check` pass, and the change is checked on an iPhone simulator and an Android emulator.

## Required Changes

- **Components**: Build all three from the design tokens.
- **Tests**: Jest for the row types and labels.

## Features Catalog

- **Extends**: [reviews](/.claude/context/features/reviews.md)
- Set the status there and in [features.md](/.claude/context/features.md) to Partial, or to Built once no ticket of that feature is left.

---
*Status: PARTIAL — PR #22*

## Implementation Status
| AC | Status | Evidence / notes |
|---|---|---|
| AC1 | ✅ done | Every row type seen on the gallery on an iPhone 17 simulator; Jest covers each |
| AC2 | ✅ done | Seen on the gallery's empty card; Jest covers it |
| AC3 | ✅ done | One element per row with the full sentence in the simulator's accessibility tree. On Android this rests on the code and a Jest check that a row's stamps are hidden from screen readers. Not heard with a screen reader |
| AC4 | ✅ done | Screen recordings show the stamp landing once, and staying still with Reduce Motion on |
| AC5 | ✅ done | Buttons "1 star" to "5 stars" in the accessibility tree, each 52 by 52 |
| AC6 | ⚠️ unverified | The four commands pass and the change was checked on an iPhone simulator. No Android SDK on this machine, so no emulator check |

### Needs attention
- Check the three gallery sections on Android: the look, the stamp font and tilt, the landing, and 2 times text size. Ticket [10] can carry this.
- Turn on VoiceOver or TalkBack and check that the card reads row by row and the chosen star is announced as selected.
