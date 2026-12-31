# Add, edit and remove books

**Status:** Partial  
**Screens:** [library](../../design/specs/library.md)  
**Tables:** `books`  
**Related:** [lost books and listing again](loans.md#lost-or-damaged-books), [club books](club-books.md), [club limits](club-desk.md#clubs-and-limits)

## Behaviour

- Required: title, author, genre and language.
- Genre comes from the fixed list in [decisions.md](../decisions.md) (D42).
- After the title and author are typed, the app suggests covers from an online source. Without one, the book gets a plain cloth binding with its title and author (D59).
- The lender sets the loan period, with 14 days filled in.
- A member's own books go with them when they leave the club. See [books that follow](accounts.md#books-that-follow).
- Each physical copy is its own record, with its own checkout card number in the club.

## Edge cases

- No cover found, or the service is down: the member can still save the book.
- A book cannot be removed while it has an open loan. Removing it closes its open requests.
- Changing the loan period affects future loans only.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `add_book(p_club_id, p_title, p_author, p_genre, p_language, p_loan_days, p_cover_url, p_cloth, p_club_owned, p_keeper_id)` → `id, card_no` | Member. `p_club_owned` needs an admin | Locks the club, takes the next card number, checks the book limit. The lender needs a number | `library_full`, `whatsapp_required`, `keeper_has_no_number`, `member_unavailable`, `value_invalid` |
| `edit_book(p_book_id, p_title, p_author, p_genre, p_language, p_loan_days, p_cover_url, p_cloth)` | The owner, the keeper, admins | A keeper who is not an admin may change only the cover, cloth and loan period | `not_allowed`, `value_invalid` |
| `remove_book(p_book_id)` | The owner, admins | Refused during an open loan. Closes open requests, withdraws an offer, cancels a keeper change, deletes alerts | `not_allowed`, `book_on_loan`, `handover_open` |

## Covers

```
title and author ─► Open Library search ─► covers? ─► yes ─► pick
                                                    └► no ─► Google Books ─► pick, or plain binding
                     5 seconds in total, then the "No cover found" step
```

- The phone asks both services directly. Open Library counts requests per IP address, so this spreads the use instead of concentrating it on one server. No key is needed in the app.
- A lookup happens only when a book is added or its title changes.
- `books.cover_url` holds the image's address. A database check allows only null, or `https://` followed by `covers.openlibrary.org/` or `books.google.com/`, so nobody can store an address that tracks everyone who opens the shelf.
- Google Books returns cover addresses starting with `http://`, so the cover ticket (PRD 20) must change them to `https://` before saving. The database refuses them otherwise.
- The Open Library host was confirmed by a live lookup. It redirects to `archive.org`, and only the stored address is checked. For Google, a request to a `books.google.com` cover address returned `200 image/jpeg`, but the Books API was over its daily quota without a key, so the host in its responses comes from third-party sample responses. PRD 20 should confirm it against a real response.
- `expo-image` keeps loaded covers on the phone. If one fails, the plain binding shows.

`TBD, needs validation via the Open Library and Google Books terms:`

| If the answer is | Then |
|---|---|
| Only linking is allowed | Nothing changes. This is how version 1 is built |
| Saving a copy is allowed, and wanted | Add a public `covers` bucket and one Edge Function that copies the image, allow that host in the check, and update `cover_url`. The app does not change |

Also `TBD`: Google Books' daily quota without a key (via its documentation), and whether either requires visible credit (via a test lookup in the cover ticket).

## Acceptance criteria

- [ ] A book cannot be saved without every required field.
- [ ] A book can be saved when the cover service is unavailable.
- [ ] A book cannot be added past the club's limit.
- [ ] Only the owner can edit or remove a member-owned book. The keeper can edit a club book's cover and loan period, and admins can edit everything or remove it.
