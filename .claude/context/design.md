# Design system

The look and shared parts of Pass The Books, taken from the approved [redesign mockup](../design/mockups/pass-the-books-redesign/index.html) ([live page](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT)). The screen specs in [`.claude/design/specs/`](../design/specs/) use the names defined here. If a spec and this file disagree on a shared part, this file wins.

## Principles

1. **The book is the picture.** Covers carry the colour. Everything around them stays quiet.
2. **The checkout card is the record.** Loans look like entries on a library card: pencil for a request, a stamp for a confirmed handover.
3. **What needs you comes first.** Anything waiting for the member is at the top of Explore.
4. **Say who and when.** Text names the person and the date, never "the user" or "soon".
5. **Nothing by colour alone.** Every status has words.

## Colour

Light theme only in version 1 (D43). Use the token names in code so a dark theme can be added later.

| Token | Value | Used for |
|---|---|---|
| `canvas` | `#F9F8F6` | Screen background |
| `surface` | `#FFFFFF` | Cards, lists, sheets, inputs |
| `ink` | `#1C1C1E` | Main text |
| `sub` | `#636366` | Secondary text |
| `line` | `#E5E5EA` | Borders and dividers |
| `primary` | `#1F4E3D` | Main buttons, links, selected items |
| `primary-pressed` | `#163A2D` | Pressed main button |
| `tint` | `#E6EFEA` | Selected tab, notes, the "Mine" band, the book page stage |
| `terracotta` | `#C86B4A` | Shelf letters, stars, unread dot, the double rule on the card. Never small text |
| `rust` | `#A4502F` | Card number and "back" stamps |
| `sand` | `#DFD5C5` | Shelf plank |
| `sand-dark` | `#C9BCAA` | Plank edge, checkout card border |
| `danger` | `#B71C1C` | Destructive text, errors, Decline |
| `warm` | `#F0C04A` | "Ask for longer" only, with `ink` text |
| `pencil` | `#6E6E73` | Pencil entries on the card |
| `disabled` | `#EFEDE8` | Disabled button, with `sub` text |
| `track` | `#ECE9E2` | Segmented control track, skeletons |
| `icon-muted` | `#8E8E93` | Chevrons, switch when off |
| `card-sub` | `#D5E4DC` | Secondary text on the library card |
| `card-line` | `#8FB3A2` | Outline of a free spine on the library card |

| Status pill | Background | Text | Words |
|---|---|---|---|
| `available` | `#E8F5E9` | `#1B5E20` | Available |
| `loan` | `#FFF3E0` | `#8D4E00` | On loan, Due 30 Dec, Moving to Leo |
| `late` | `#FFEBEE` | `#B71C1C` | Due today, Due tomorrow, 4 days late, Lost, Paused |
| `club` | `tint` | `primary` | PTS book |

In code a pill's background is the status name and its text is the name with `-foreground`: `bg-loan`, `text-loan-foreground`.

Measured contrast: `ink` on `canvas` 16.0, `sub` on `canvas` 5.6, white on `primary` 9.5, `pencil` on white 5.1, and all four pills 5.7 or more. `terracotta` with white is only 3.7, so it is for large bold letters and graphics.

Cloth colours for plain bindings: `#1F4E3D`, `#8A4A33`, `#34526A`, `#5B4A7A`. In code they are `cloth-0` to `cloth-3`, in that order. A book stores the number of the one it uses.

Soft colours for avatars: `#F1DFB4`, `#F3D3C6`, `#CFE0D7`, `#D3DCE8`, `#E9D5E4`, `#DDE6C8`. In code they are `avatar-0` to `avatar-5`.

A borrowed book's spine on the library card is `warm`, `terracotta`, `tint` or `sand`, for `cloth-0` to `cloth-3`, because the cloth colours do not show on the green card.

## Type

| Role | Font | Size / line | Weight |
|---|---|---|---|
| Screen title (`h1`) | Title serif | 32 / 38 | 700 |
| Section title (`h2`) | Title serif | 22 / 28 | 600 |
| Card title (`h3`), book title | Title serif | 17 / 22 | 600 |
| Body | System sans | 15 / 20 | 400 |
| Button | System sans | 16 / 20 | 600 |
| Secondary | System sans | 14 / 19 | 400 |
| Shelf caption | System sans | 13 / 17 title, 12 / 16 cue | 500 / 400 |
| Pill, tab label | System sans | 12 / 16 | 500 |
| Card name | Title serif italic | 18 / 23 | 500 |
| Stamp | Monospace, uppercase | 12 / 16 | 700 |

In code each role is a class: `type-h1`, `type-h2`, `type-h3`, `type-body`, `type-button`, `type-secondary`, `type-shelf-title`, `type-shelf-cue`, `type-pill`, `type-card-name` and `type-stamp`.

The title serif is New York on iPhone. Android does not have it, so bundle Source Serif 4 there. Inputs are 16 so iPhone does not zoom.

## Space and shape

- Screen side padding 16. Gaps: 4, 8, 12, 16, 24, 32. Sections are 32 apart and a section title is 12 above its content.
- Corners: buttons and inputs 10, cards and lists 12, sheets 20 at the top, pills and the tab bar fully round, covers 3 on the spine side and 5 on the other.
- Borders are 1 wide in `line`. There are no shadows, apart from the search glow.
- Touch targets are at least 44 by 44. Main buttons are at least 48 high.

## Shared components

| Component | Variants and props | Notes |
|---|---|---|
| `Button` | `primary`, `outline`, `danger-outline`, `danger`, `warm`, `tint`; size `md` 48, `sm` 44; `pill`; `disabled`, `loading` | One primary action per area. Build on Gluestack Button |
| `TextLink` | label | 44 high target, `primary`, weight 600 |
| `IconButton` | icon, label (required), badge dot or count | 44 round, white, `line` border |
| `TabBar` | Explore, Library, Profile | Floating pill, 28 from the sides and 24 from the bottom. Hidden on pushed screens |
| `RootHeader` | title, action | Large title that becomes a small centred title on scroll |
| `NavHeader` | title, right action | Back button. The small title appears once the large one scrolls away |
| `Dock` | one or two buttons | Fixed at the bottom, `line` on top, above the home indicator |
| `Sheet` | title, text, content | Bottom sheet with a grabber and Close. Closes by swipe, backdrop or the Android back button |
| `Toast` | text | Black pill at the top, 3.8 seconds, announced to screen readers |
| `Pill` | the four statuses above | |
| `Avatar` | initial, colour; `md` 40, `xs` 26 | First letter on one of six soft colours, chosen from the member's id. There are no profile photos |
| `Field` | label, value, hint, error; text, multiline, select, date, time, number | The error replaces the hint and is announced |
| `Segmented` | 2 or 3 options | |
| `ListGroup`, `ListRow` | title, subtitle, trailing text or pill, chevron, `danger` | Rows at least 52 high |
| `CodeText` | code | Club code in serif 40, `primary`, spaced letters. Read aloud letter by letter |
| `CheckRow` | book, checked | `BookRow` with a 26 square checkbox at the end, `primary` when checked |
| `EmptyState` | title, text, optional button | Leaning books on a plank |
| `Note` | text, `bad` | `tint` box for a state message |
| `Cover` | book, width | Looked-up cover image, or a plain binding with title and author on a label |
| `Shelf`, `ShelfSpot` | book, borrowed, dimmed, glowing | Three spots a row, covers standing on a plank, caption below. Covers on loan are grey with an "On loan" pill |
| `CheckoutCard` | book, rows shown, landing stamp, compact | See the [book spec](../design/specs/book.md) |
| `LibraryCard` | member | Green card with club, role, name, username and one spine for each book the limit allows |
| `BookRow` | book, subtitle, pill | Cover at 44 wide |
| `TaskCard` | book, title, subtitle, two buttons | |

Gluestack supplies Button, Input, Textarea, Select, Switch, Actionsheet and Toast. The rest are small app components. Icons are 24 by 24 outlines with a 1.7 stroke, drawn with `react-native-svg`. The selected tab uses a solid icon.

## Navigation and motion

- Three tabs. Detail screens push from the right and cover the tab bar. Short decisions open in a `Sheet`.
- A push takes 380 ms and a sheet takes 380 ms to open and 260 ms to close. Use the platform's own transitions where they are close to this.
- A new stamp lands on the card once, 420 ms after its sheet opens. The search glow pulses every 1.6 seconds.
- With Reduce Motion on, the stamp, glow and toast appear without movement.

## Words

- Short, plain sentences in the second person. Buttons say what happens: "Yes, I have it", not "Confirm".
- Say **notification**, never "alert". Say **pause**, never "suspend". Say **request**, not "connection request".
- First names in sentences, full names in lists. "Mira", then "Mira Santos, @mira".
- Dates are "30 Dec" in tight places, "30 December" in sentences and "Wednesday 30 December" when planning. Times are "3:00 pm".
- Book titles are italic inside sentences.
- The club's short name ("PTS") and full name ("Pass The Story") come from the club record, not from fixed text.

## States every screen handles

| State | Rule |
|---|---|
| Loading | Grey blocks in the shape of the content, and one status line that is read aloud. Never a spinner on a blank screen |
| Empty | `EmptyState` with a next step where there is one |
| Offline, nothing loaded | "You are offline" with Try again |
| Offline, content loaded | Keep showing the content. Actions fail with a toast: "You are offline. Try again when you are back." |
| Action running | The tapped button shows progress and cannot be tapped twice |
| Action refused | The data changed on the server. Refresh, and say what happened: "Theo already lent this book." |
| Unknown error | Toast: "That did not work. Try again." Typed text is kept |

The mockup draws loading, empty and offline. The last four rows are additions.

## Accessibility

- Text grows with the phone's text size. Layouts are checked at 1.35 times, as in the mockup, and nothing may be cut off at 2 times. The one exception is the caption under a shelf book: its two title lines and one cue line may end in an ellipsis. A pill on a cover stays on one line: its text grows to at most 1.8 times, and shrinks when it is too wide for the cover.
- Every icon button has a label. A cover reads as "Circe by Madeline Miller, on loan".
- Decorative planks, spines and avatars are hidden from screen readers.
- Stamps read as "Out 24 December" and "Back 7 January".
- A sheet moves focus to itself, traps it, and returns it on close.
- The A to Z index works as an adjustable control with one step per letter.

## Design decisions

| # | Decision |
|---|---|
| G1 | Three tabs: Explore, Library, Profile. "My Books" is the Mine shelf inside Library |
| G2 | Covers are looked up or are a plain binding. Members do not upload photos |
| G3 | No book condition field |
| G4 | No profile photo. Members have an initial on a colour |
| G5 | Source Serif 4 stands in for New York on Android |
| G6 | The club's name and short name are data, so a second club needs no design change |
