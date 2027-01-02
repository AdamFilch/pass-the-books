# Open items

## Approved guardrails

### Links between club-owned rows must include the club id

- **Status:** approved by Adam on 2026-12-31, added with ticket [5]
- **From:** code review of PR #10, ticket [1]
- **Bug class:** a link from a club-owned row to a person or another club-owned row leaves out `club_id`, so the database can mix two clubs.
- **Check:** a pgTAP `is_empty` test over `pg_constraint`. For every `public` table with a `club_id` column, list the foreign keys that point to `profiles` or to another table with `club_id`, and whose own columns do not include `club_id`. Exempt only `memberships.profile_id`.
- **Where:** a new file, `supabase/tests/club_links.test.sql`. The `api-security` job already runs that folder.
- **Existing violations:** the only one was `memberships.decided_by`, fixed in PR #10.

### Screen-reader elements must not be nested

- **Status:** approved by Adam on 2027-01-01
- **From:** code review of PR #22, ticket [9]. The same bug was fixed on ticket [8] in `dd858a6`
- **Bug class:** a screen-reader element inside another one gives TalkBack extra stops, which iPhone hides.
- **Check:** a Jest test that renders the gallery and fails when an element with `accessible` true, or a `Pressable`, has a descendant that is also one and is not inside an `aria-hidden` box.
- **Where:** `src/__tests__/nested-accessible-test.tsx`.
- **Existing violations:** none on main, and none in a trial merge of PR #21 and PR #22.

### The important mark goes in front of a class

- **Status:** approved by Adam on 2027-01-01
- **From:** fix-up and code review of PR #22, ticket [9]
- **Bug class:** the installed `tailwind-merge` 1.14 does not understand a trailing `!`, so `text-[15px]!` is dropped when a text colour follows.
- **Check:** ESLint `no-restricted-syntax` on every string and template, for `text-`, `font-`, `bg-`, `border-`, `fill-` and `stroke-` classes that end in `!`. The message says to write `!text-sm`.
- **Where:** `eslint.config.js`. Remove the rule once `tailwind-merge` supports Tailwind 4.
- **Existing violations:** 4 on main, in `field.tsx`, `icon-button.tsx`, `segmented.tsx` and `text-link.tsx`, fixed with the rule. PR #22 adds one in `checkout-card.tsx`, to fix once it merges.

## Decisions needed

### Names of people who ask to rejoin a club

- **Status:** waiting for Adam's decision, before ticket [11]
- **From:** code review of PR #10
- **Problem:** when someone who left asks the same club again, their membership goes from `left` to `pending`. Ordinary members then stop seeing their name on past loans and reviews, permanently if the request is rejected.
- **Option:** let members also read people whose `joined_at` is not null, changed in `backend.md` and the read policy together.

## Follow-ups for later tickets

### An earlier borrower can read a book that was lost again

- **Status:** open, for tickets [17] and [31]
- **From:** code review of PR #18, ticket [5]
- **Problem:** if a book is lost, listed again, then lost by someone else, the first borrower can still read it. `books_read` accepts any `lost` loan of the caller, and so does the sample SQL in `backend.md`. The table in `backend.md` allows only the person who had it when it was lost.
- **Fix:** before relisting ships, tie the check to the current loss. For example, compare `loans.closed_at` with `books.lost_at`, and have `report_loss` set both to the same value. Change the sample SQL in `backend.md` too.

### A title or author can be only spaces

- **Status:** open, for ticket [17]
- **From:** verifier on PR #18
- **Problem:** the `books` table accepts a title or author made only of spaces.
- **Fix:** `add_book` and `edit_book` trim both and refuse an empty result.

### The Google Books cover host is not confirmed by a live API response

- **Status:** open, for ticket [20]
- **From:** ticket [5]
- **Problem:** the daily quota without a key was used up, so `books.google.com` comes from a direct request to a cover address and from sample responses. Those samples use `http://`, which the `cover_url` check refuses.
- **Fix:** confirm the host with a live lookup, and save the address as `https://`.

### Closed loans have no index by book

- **Status:** open, for ticket [21]
- **From:** code review of PR #18, ticket [5]
- **Problem:** `loans (book_id)` is indexed only for open loans, so reading a book's history scans the whole table, across all clubs.
- **Fix:** add the index to `data-model.md` and in a migration, at the latest with the checkout card.

### A returning member's join request stays with the admins after they withdraw it

- **Status:** open, for ticket [11]
- **From:** code review of PR #19, ticket [6]
- **Problem:** for someone who was approved there before, `cancel_join` sets the membership back to `left` instead of deleting it (`accounts.md`), so the cascade does not remove the admins' `join_asked` notifications. The joining spec says the admins no longer see a withdrawn request.
- **Fix:** `cancel_join` deletes that club's `join_asked` notifications about the person itself.

### A push token is not checked

- **Status:** open, for ticket [30]
- **From:** code review of PR #19, ticket [6]
- **Problem:** `register_push_token` accepts any text, including an empty or whitespace-only token.
- **Fix:** check the Expo token format before push is sent.

### A club notice can be only spaces

- **Status:** open, for ticket [39]
- **From:** verifier on PR #19, ticket [6]
- **Problem:** the `club_notices` table accepts a message made only of spaces.
- **Fix:** `post_notice` trims it and refuses an empty result.

### Notifications have no index by meetup or actor

- **Status:** open, for ticket [39]
- **From:** code review of PR #19, ticket [6]
- **Problem:** `notifications.meetup_id` and `actor_id` are not indexed, so deleting a meetup or a membership scans every notification.
- **Fix:** add the indexes to `data-model.md` and in a migration if it matters by then.

### The landing stamp always goes to the last loan on the card

- **Status:** open, for ticket [28]
- **From:** code review of PR #22, ticket [9]
- **Problem:** `CheckoutCard` lands the stamp on the last loan shown. If a newer loan started before someone opens an older confirmation, the wrong stamp lands, or none does.
- **Fix:** pass rows that end at the confirmed loan, or let `landing` name the loan.
