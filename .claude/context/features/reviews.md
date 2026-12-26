# History and reviews

**Status:** Not built  
**Screens:** [book page and checkout card](../../design/specs/book.md)  
**Tables:** `loans`, `reviews`, `loan_notes`, `profiles`  
**Related:** [loans](loans.md), `useBookCard` in [reads](../app.md#reads)

## Behaviour

- All approved members can see a book's current and past borrowers with dates. Notes on lost or damaged books are visible only to the two people involved and admins.
- After a return, the borrower can give the book 1 to 5 stars and an optional comment.
- The checkout card on each book shows these loans as stamps, and the number of open requests as a waiting list, without names.
- There is one review per loan. The author can edit or delete it, and an admin can remove it.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `save_review(p_loan_id, p_stars, p_comment)` | The borrower of a `returned` loan | Creates or replaces | `review_not_allowed`, `value_invalid` |
| `delete_review(p_loan_id)` | The author, admins | | `not_allowed` |

## Acceptance criteria

- [ ] Only the borrower of a returned loan can review it.
- [ ] Former members appear as "Former member" in history and reviews.
