# Library and adding a book

**Mockup:** [Pass The Books redesign](https://claude.ai/artifact/XuStsoHCG2m1s5XxRh3KfT), groups "Library" (11 frames) and "Adding a book" (5 frames), plus Library loading, offline and large text
**Behaviour:** [books](../../context/features/books.md), [browse](../../context/features/browse.md). **Shared parts:** [design.md](../../context/design.md)

## 1. Problem and goal

Members need to see what the club has and whether it is free, without asking anyone. The Library looks like real shelves, so finding a book feels like walking up to one.

## 2. User and situation

A member at home choosing their next read, or at a meetup checking for one title. The first person browses and the second searches, so both work from the same screen.

## 3. Flow

```
Library ─┬─► search ─► pick another member's book ─► it glows on its shelf ─► Book page
         │          └► pick my own book ─► Book page
         ├─► Filter sheet ─► filtered shelves
         ├─► Mine: See all ─► Borrowed | My books
         ├─► any cover ─► Book page
         └─► + ─► WhatsApp number, if missing ─► Step 1 ─► Step 2 ─► Step 3 ─► Book page
```

## 4. Screens

### Library
```
 Library                              (+)
 (🔍 Title or author            ) (filter 2)
 [Available ×] [Fiction ×]
 ┌ tint band ─────────────────────────────┐
 │ Mine                          See all  │
 │ [Pachinko][Dune]▌[Educated][Kindred][+]│  scrolls sideways
 └────────────────────────────────────────┘
 Community                       48 books
 [A]                              6 books  A
 [Alchemist][All the Light][Americanah]    B
 ═══════════════ plank ═══════════════     C
  @mira      @theo          Back 2 Jan     ⋮
```

**Mine.** Books I borrow come first, sorted by due date. A green bookend separates them from books I lend, newest first. The last spot is "Add a book". Empty spots fill the shelf to at least three. With filters on, the Add spot goes away, and the whole band is hidden when nothing in it matches.

**Community.** Every book I do not lend, on shelves by first letter. "The", "A" and "An" at the start are ignored, so *The Hobbit* is under H. Titles starting with a number are under # at the end.

**Text under a cover**

| Situation | Text |
|---|---|
| I borrowed it | From Ana. Due pill on the cover: Tomorrow, Due 2 Jan, 4 days late |
| On loan | Back 2 Jan. Grey cover with an On loan pill |
| Club book | PTS, @leo or PTS, with you |
| Mine, people waiting | 2 asking |
| Mine, handover open | Being handed over |
| Mine, free | Free to lend |
| Someone else's, free | @mira |

**A to Z index.** It appears at the right edge once the community shelves reach the top. Tap or drag to jump, with a large letter beside the finger. Letters with no books are pale, and choosing one goes to the nearest earlier shelf.

**Search.** The search field and filter button stay at the top while scrolling. Results replace the shelves while typing: up to six rows with cover, title, author and place, such as "Shelf C, row 1, book 2, on loan". Small typing mistakes still match ("lion kng" finds *The Lion King*). Exact matches come first. Search ignores filters.

**Search glow.** Picking someone else's book clears the filters and returns to the shelves. The view scrolls to the book, which glows while the others fade. A row under the search field repeats its place and opens it. Clearing the search ends the glow.

### Filter sheet
- Switch: Available now, "Hide books that are on loan". A book waiting for a handover to be confirmed counts as available.
- Genre: All, plus the genres in use. Language: All, plus the languages in use. One choice in each.
- The button shows the result as you choose: "Show 12 books", "Show 1 book" or "No books match". Clear appears when a filter is on.
- Active filters appear as green chips under the search field. Tapping one removes it.

### Mine
Two tabs, "Borrowed 2" and "My books 8", each with shelves of three. The plus button adds a book.

Under My books, **Not on a shelf** lists books that came along from an earlier club and are not shared here: "Only you see these. Nobody in Riverside Readers can ask for them." Add to the shelf opens Bring your books, described in [joining.md](joining.md). The rows do not open. The section is hidden when there are none. "See all" in the Mine band also shows when these are the only books.

### Add a book

| Step | Title | Content | Button |
|---|---|---|---|
| 1 of 3 | Tell me the book (or Add a club book) | Title, Author | Find covers |
| 2 of 3 | Pick the cover, or No cover found | Large preview on a shelf, up to four found covers, and plain bindings: one if covers were found, four if not | Use this cover |
| 3 of 3 | Its card is ready | Small cover beside the new checkout card, then Genre, Language and Loan period in days. Club books also ask for a Keeper | Put it on the shelf |

- A progress bar shows the step. Back keeps what was typed.
- The first found cover is selected. With none found, the first cloth is selected.
- Step 2 without covers reads "So we bound it ourselves. Pick a cloth."
- After saving, open the book page with the toast "On your shelf. Checkout card No. 57." A club book returns to Manage books with "Dune is with Mira."

| Field | Rule | Error |
|---|---|---|
| Title | Required, up to 200 characters | Enter the title. |
| Author | Required, up to 120 characters | Enter the author. |
| Genre | One from the fixed list (D42) | Pick a genre. |
| Language | Required, starts as English | Enter the language. |
| Loan period | Whole number from 1 to 90, starts at 14 | Use 1 to 90 days. |
| Keeper (club books) | An approved member with a WhatsApp number | Others are shown disabled |

### Edit the book
The same three steps with the values filled in. The titles are "Edit the book" and "Check the details", and the last button is Save. Changing the title looks up covers again, and the current cover stays selected until another is picked. A keeper who is not an admin starts at step 2 and can change only the cover and loan period.

### The library is full (added)
Tapping + when the club has reached its book limit opens a sheet: "The library is full" / "This club has room for 100 books. Remove one to add another." with OK. The server checks again on save.

## 5. Components

Reuse `RootHeader`, `IconButton`, `Shelf`, `ShelfSpot`, `Cover`, `BookRow`, `Field`, `Segmented`, `Sheet`, `EmptyState`, `CheckoutCard`. New: `SearchField`, `FilterChip`, `AlphabetIndex` (letters in use, current, onJump), `CoverPicker` (covers, cloths, selected), `StepHeader`.

## 6. Visual details

- Shelf: three equal columns, 14 between them, 22 between rows. The plank is 11 high and reaches both screen edges. Covers stand on it at slightly different heights, between 1:1.44 and 1:1.56.
- Mine: covers 104 wide on `tint`.
- Shelf letter: 34 square, `terracotta`, white serif 20 bold.
- Real covers keep their own proportions, cropped to fit that range.

## 7. States

| State | Behaviour |
|---|---|
| Loading | "Straightening the shelves" with grey covers on planks |
| Offline, nothing loaded | "You are offline" / "The shelves will fill up again when you are back." |
| No community books | "An empty shelf, for now" / "Books other members add will stand here." |
| No search result | "No book like “zzgarden”" / "Check the spelling, or try the author." |
| No filter match | "Nothing matches" / "Try fewer filters." with Clear filters |
| Nothing borrowed | "Nothing borrowed" / "Your next read may be one shelf away." with Browse the library |
| No own books | "Your shelf is empty" / "Add a book you are happy to lend." with Add a book |
| Cover search slow or down | After 5 seconds, show the No cover found step. Saving still works |
| Cover image fails to load | Show the plain binding |
| Long title | Two lines under a cover, full title on the book page |

## 8. Accessibility

Each cover is one button that includes its caption. The result count and Community count are announced when they change. The A to Z index is an adjustable control: "Jump to a shelf, Shelf C". The glow is also given in words: "the book you searched for". At 1.35 text the shelf stays at three columns, and captions keep two lines.

## 9. Acceptance criteria

- [ ] Community shows every listed book I do not lend, under the right letter, and no lost or removed books.
- [ ] My own lost book stays on my Mine shelf with a Lost pill, so I can list it again.
- [ ] Covers and captions match the loan records.
- [ ] Search finds a title or author with one or two wrong letters and shows at most six results.
- [ ] Picking a result scrolls to the book and makes it glow. My own book opens directly.
- [ ] Filters combine, show the live count and can be removed one at a time.
- [ ] A member without a WhatsApp number is asked for one before Step 1, then continues.
- [ ] A book can be added when no cover is found or the cover service is down.
- [ ] A new book gets the next checkout card number in the club, and the number never changes or repeats.
- [ ] A book cannot be added past the club's limit, including by two people at the same moment.
- [ ] Scrolling stays smooth with 500 books.

## 10. Open questions

- Language is free text, so "english" and "English" would become two filters. The spec suggests tidying capitals and offering the languages already in use. Is a fixed list better?

## 11. Proposed design-system changes

None.
