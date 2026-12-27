# Browse, search, Mine and Needs you

**Status:** Not built  
**Screens:** [library](../../design/specs/library.md), [explore](../../design/specs/explore.md)  
**Tables:** `books`, `loans`, `contact_requests`  
**Related:** [requests](requests.md), [loans](loans.md), [book state](../app.md#book-state), [reads](../app.md#reads)

## Browse and search

- Search by title or author, allowing small typing mistakes. Filter by genre, language and availability.
- Each book shows its cover, title, author, lender and status.
- A book on loan shows who has it, its due date and "Notify me when it is back".

**Edge cases**
- A book with a handover awaiting confirmation still shows as available, because nobody has confirmed receiving it.

## Mine and Needs you

- **Mine**, a shelf in Library, holds the books the member borrows, then their own books and any club books they keep. Its My books tab also lists packed books under "Not on a shelf". See [books that follow](accounts.md#books-that-follow).
- **Needs you**, at the top of Explore, holds everything waiting for the member's action. **Waiting on others** holds what they are waiting for.

## Library on the phone

- `logic/shelves.ts` sorts, ignores "The", "A" and "An", groups by letter and gives each book its place. The place text and the scroll position come from the same result.
- `logic/search.ts` uses edit distance per word, as the mockup does: up to one wrong letter in words of 3 to 6 letters, two in longer ones. Six results at most.
- Filters and counts are plain array filters over `useBooks()`.
- The shelves are a `FlatList` of rows with `getItemLayout`. Captions always reserve two lines, so a row's height depends only on the text size. Jumping to a letter or to a glowing book then needs no measuring, and no list package is added.

## Acceptance criteria

- [ ] Status always matches the loan records.
- [ ] Removed books do not appear. Packed books appear only to their owner.
- [ ] The interest button is not shown for a book on loan, or to the person who lends it.
- [ ] Anything waiting for the member's action appears in Needs you, overdue books first.
- [ ] Club books that a member keeps are labelled as club-owned.
