# App structure

How the Expo app is built. Look and shared components are in [design.md](design.md), packages in [tech-stack.md](tech-stack.md), and database rules in [backend.md](backend.md).

## Routes

```
src/app/
  _layout.tsx              providers and the status gate
  (auth)/sign-in           sign-up  check-email  reset-password
  auth/callback            opened by email links and web sign-in
  new-password
  club-code                signed in, not in a club
  start-club
  library-card             after a code, or with ?new=1 after start-club
  club-open                the new club's code, shown once
  status                   waiting, not approved, paused
  welcome                  approved, first time
  edit-profile             approved, or pending from the waiting screen
  leave-club               approved or paused
  (app)/
    _layout.tsx            stack over the tabs, notification taps
    (tabs)/_layout.tsx     custom floating TabBar
    (tabs)/index           Explore
    (tabs)/library
    (tabs)/profile
    needs-you  notifications  notice
    mine  book-form  book/[id]
    meetup/[id]  meetup-form
    member/[id]
    notification-settings  delete-account
    bring-books
    club/_layout.tsx       admins and owner only
    club/members  club/admins  club/books  club/borrow-limit  club/code
```

- **One stack over the tabs.** The specs ask for a stack per tab, but the tab bar is hidden on every pushed screen, so nobody can switch tabs while something is pushed. One stack behaves the same with less code.
- "Back goes to Library" after adding a book or finishing a step from a notification uses `router.dismissTo('/library')`, then a push of the book.
- Sheets are components, not routes. The three add-a-book steps are one route holding one form, so Back keeps the text.
- `book-form` takes `?id=` to edit and `?club=1` for a club book. `meetup-form` takes `?id=`.

## The status gate

`Stack.Protected` in the root layout, from the session and `useMe()`:

```
launch ─► splash stays up ─► session?
  no  ─► (auth)
  yes ─► get_me ─┬─► failed ──────────────► "You are offline" / Try again
                 ├─► null, or no membership ► club-code
                 ├─► pending, rejected, paused ► status
                 ├─► approved, join_approved unread ► welcome
                 └─► approved ──────────────► (app)
password recovery link ─► new-password, whatever the status
```

- A protected route that is not allowed cannot be reached by a link either. Expo Router sends the person to the first allowed screen.
- Notification taps are handled inside `(app)`, so they run only after the gate has passed, including when the app was closed.
- `status` lets a pending or rejected person open `club-code`, and a paused person open `leave-club`. `leave-club` is therefore reachable from both sides of the gate.
- After `create_club` the gate would jump straight to `(app)`, so `club-open` stays until the owner taps its button.
- Leaving a club refreshes `get_me` and clears the query cache, so nothing from the old club stays in memory.
- `club/` is protected the same way by role. When an admin loses the role, the next refresh removes the section.
- The gate is for comfort. The database refuses the same things on its own.

## The current club

`get_me` returns one `membership`, the current one. The club id is passed to queries, is part of every cache key, and is an argument of every function that creates something. Being in several clubs would need a switcher and a list of memberships, but no change to these.

## Folders

```
src/
  app/                 routes, one screen each
  components/ui/       Gluestack components
  components/          shared parts named in design.md
  data/                one file per area: me, books, members, meetups, notifications, club
                       each holds its queries and its function calls
  lib/                 supabase, query client, errors, dates, push, whatsapp, covers
  lib/database.types.ts   generated, never edited
  logic/               book-state, shelves, search: pure functions with tests
supabase/
  config.toml  migrations/  tests/
```

No repository layer, state library, form library or dependency injection. A screen uses hooks from `data/`, and `data/` uses `lib/supabase`.

## Book state

`logic/book-state.ts` exports one function that classifies a book for the signed-in person, and three small ones that read the result:

```ts
function situation(book: Book, meId: string, today: string): Situation

function pageFor(s: Situation): { pill: Pill; note: string | null; dock: Action[] }
function tasksFor(s: Situation): Task[]
function waitingFor(s: Situation): string[]
```

`Situation` is one of the 13 states in `book.md`, plus a keeper change that waits for me. The book page and the cards read the same cached row from `useBooks()` through `situation`, and both send the same `Action`, so a button does the same thing in both places. The database repeats every check, so a stale screen is refused, not wrong.

"Today" is the club's date, from the device clock in the club's time zone (`Intl.DateTimeFormat`). Checked on 2026-12-28 on the iPhone simulator (iOS 26.1, Expo Go, Hermes): the `timeZone` option works, and every function in `lib/dates.ts` prints the expected result. `TBD, needs validation via a test on Android:` that Hermes supports the option there.

## Reads

| Hook | Source | Used by |
|---|---|---|
| `useMe()` | `get_me` | The gate, Profile, limits |
| `useBooks()` | `books`, with open `loans`, pending `loan_extensions`, open `contact_requests`, pending `keeper_transfers`, offered `donations` and my `book_alerts` embedded | Library, Mine, Explore tasks, the state on the book page, Manage books, books out, the blocked list for leaving and deleting |
| `usePackedBooks()` | `my_packed_books` | Bring your books, Mine |
| `useBookCard(id)` | Closed `loans` of one book with their `reviews`, my readable `loan_notes`, and `open_request_count` | Checkout card, reviews, reader count and average on the book page |
| `useMembers()` | `memberships` with `profiles` | Names everywhere, At the door, Members, pickers |
| `useMeetups()`, `useNotice()` | `meetups` with `meetup_guests` from today on, `club_notices` | Explore |
| `useNotifications()` | `notifications`, newest 100 | Bell and list |
| `getNumber(profileId)` | `member_contacts` | WhatsApp sheet only, never cached |

Rows carry ids, and names are looked up in `useMembers()`. This keeps the book list small and avoids several joins to the same table.

## Data fetching

- TanStack Query, in memory only. Nothing is saved to disk apart from the login session. A cold start without a network shows the offline state the specs describe.
- **One refresh rule:** after any function call, successful or refused, every active query is marked stale. Only the two to four on screen are fetched again. There is no table of which action affects which query to keep up to date.
- Keys: `['me']`, `['packed']`, `['books', clubId]`, `['book', id]`, `['members', clubId]`, `['meetups', clubId]`, `['notice', clubId]`, `['notifications']`.
- Data is fresh for 30 seconds. Queries retry once, actions never. The retries built into `supabase-js` are switched off, so a read is sent twice at most.
- `AppState` tells the query client when the app returns to the front.
- The session is stored with AsyncStorage. It is protected by the phone's app sandbox only.

## What updates an open screen

| Moment | How the other phone learns |
|---|---|
| Anything in the notification table | Push. If the app is open, receiving it refreshes the data |
| Waiting screen, person approved | Polls `get_me` every 15 seconds while the screen is open, and on return to the app |
| Book page during a two-person step: handover to confirm, or return to confirm | Polls the books every 10 seconds while the page is open |
| Everything else | Refresh on return to the app, pull to refresh, and after every action |

Polling two screens covers people who turned notifications off. Realtime is not used.

## Refused actions

`lib/errors.ts` turns any failure into one of three results:

| Failure | Result |
|---|---|
| No network | Toast: "You are offline. Try again when you are back." |
| `P0001` with a known code | The text for that code, filled from `detail`, and a refresh |
| Anything else | Toast: "That did not work. Try again." |

Forms handle their own field codes (`username_taken`, `number_invalid`, `code_unknown`) under the field. Everything else goes through one handler on the query client.

`detail` is a JSON object. `name` is the person the message is about, `by` is the person who acted and `limit` is the number, for example `{"name":"Omar","limit":3}`. A database function that raises one of these codes sends the keys in the last column. When a key a text needs is missing or malformed, the app shows a text without facts or the general message. Codes that open a screen return no text, only the code. The exceptions are `club_full` and `library_full`, which return the title of their sheet.

For `book_on_loan`, only a keeper change sends `club`. Every other function sends `by`, even for a club book.

| Code | Text or screen | Keys in `detail` |
|---|---|---|
| `already_decided` | June already let Priya in. | `name`, `by` |
| `loan_closed`, for an admin | June already closed this loan. | `by`, sent only to an admin |
| `loan_closed`, `request_closed`, `extension_closed`, `transfer_closed`, `offer_closed` | This has already been answered. | |
| `book_on_loan` | Theo already lent this book. For club books: You can change the keeper once it is back. | `by`. For the club book text, `club`: `true` |
| `book_gone`, `not_found` | This book left the shelf. | |
| `book_moving` | Moving to a new keeper. | |
| `borrow_limit` | You already hold 3 books. / Omar already holds 3 books. They need to return one first. | `limit`, and `name` when it is someone else |
| `whatsapp_required` | Opens the number sheet, then carries on | |
| `keeper_has_no_number` | Theo needs to add a WhatsApp number first. (new text) | `name` |
| `lender_paused`, `member_unavailable` | Theo cannot do this right now. (new text) | `name` |
| `club_full`, `library_full` | "The club is full" and "The library is full" sheets | |
| `slots_full` | All 3 admin slots are used. | `limit` |
| `username_taken`, `username_invalid`, `number_invalid` | Field errors in the specs | |
| `not_admin` | You are no longer an admin. | |
| `not_a_member` | Refreshes `get_me`. The gate moves the person to their status screen | |
| `owner_cannot_leave`, `open_loans`, `keeps_club_book` | The blocked list on Leave club or Delete account | |
| `code_unknown` | No club has this code. Check it with the person who sent it. | |
| `in_a_club` | Refreshes `get_me`. The gate moves the person on | |
| `already_asked` | This club did not approve your last request. | |
| `meetup_in_past` | Pick a later time. | |
| `meetup_gone` | This is no longer available. | |

The remaining codes are for things the screens already prevent, and use the general message.

## Types

`supabase gen types typescript --local > src/lib/database.types.ts`, committed. The client is `createClient<Database>`, so table rows, function arguments and enum values are typed. Only `Me` is written by hand, because `get_me` returns JSON. CI fails when the file does not match the migrations.

## Tests

Jest covers the app logic: the 13 states and seven task types, search, shelves and places, dates, error texts.
