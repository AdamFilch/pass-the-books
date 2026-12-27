# Accounts

**Status:** Not built  
**Screens:** [joining](../../design/specs/joining.md), [profile](../../design/specs/profile.md)  
**Tables:** `profiles`, `memberships`, `member_contacts`, `clubs`, `books` (packed books)  
**Related:** [club desk](club-desk.md) (approving people), [status gate](../app.md#the-status-gate)

## Behaviour

- Sign in with Google, Apple, or email and password.
- After signing in, a person without a club enters a club code or starts a club. They can be in one club at a time (D62).
- **Joining:** the code finds the club, the person fills in their library card and asks to join. They are pending until an admin approves them. Then a welcome screen shows once.
- Pending, rejected and paused people see only a status screen. Pending and rejected people can enter another code, which withdraws a pending request.
- **Starting a club:** anyone without a club gives it a name and a short name. They become its owner, already approved, and get the code to share.
- **Leaving a club:** see [Leaving and deleting](#leaving-and-deleting).
- A profile has a username and name. There is no photo (D60).
- A WhatsApp number is required before requesting or listing a book. It is typed in and not verified, so the app asks the member to check it.
- Members can delete their account in the app.

## Leaving and deleting

Both follow the same rule, so both show the same list of what to finish first.

| Blocked by | The person must |
|---|---|
| A book they borrowed | Return it, and the lender confirms |
| A book they lent | Get it back, and confirm |
| A handover awaiting confirmation, either way | Confirm, refuse or cancel it |
| A club book they keep | Pass it to another keeper, and both confirm. A lone owner removes it |
| Owning a club that has other members | Make someone else the owner. See [club desk](club-desk.md) |

A book the person wants to give to the club must be offered and accepted before they leave. An offer nobody has answered is withdrawn.

| | Leaving | Deleting |
|---|---|---|
| Own books | Leave the shelf and go with the person | Leave the shelf for good |
| Past loans and reviews | Stay, under the person's name | Stay, as "Former member" |
| Name, number and login | Kept | Removed |
| A lone owner's club | Closes. Its code stops working and waiting people are rejected | The same |
| Afterwards | Find your club | Sign in |

## Books that follow

- When a person leaves, their own books are **packed**: off every shelf, and visible only to them. Lost books stay behind.
- After joining or starting a club, the person picks which packed books to share. The rest wait in Mine under "Not on a shelf" and can be added later.
- A book gets a new card and number in a new club, and its history stays with the old one. If it goes back to the club it was packed in, its old card returns (F23).
- The club's book limit and the WhatsApp number rule apply, as for any new book.

## Edge cases

- A replaced code stops working at once. People already pending stay pending.
- If the code is replaced between finding the club and asking to join, the person returns to Find your club.
- A person who was rejected cannot ask the same club again. See the [open questions](../risks.md#about-behaviour).
- Someone who left can ask to join the same club again with its code, and needs approval again.
- If only paused people remain, the owner is not alone. They restore someone and make them the owner.
- A paused member's open loans stay open, and an admin can close them.

## Sign-in

| Method | How |
|---|---|
| Email and password | Supabase Auth, with email confirmation on. Links return to `passthebooks://auth/callback` and must be opened on the same phone |
| Apple on iPhone | `expo-apple-authentication`, then `signInWithIdToken` |
| Google on both, Apple on Android | Supabase web sign-in, in the system browser through `expo-web-browser` |

One web path for both providers avoids a native Google package. `TBD, needs validation via Apple's developer documentation:` how often the Apple web secret has to be renewed.

## Functions

Arguments, refusals and the codes every function shares are explained in [backend.md](../backend.md#functions). The text shown for each code is in [app.md](../app.md#refused-actions).

| Function | Who | Checks and effect | Codes |
|---|---|---|---|
| `find_club(p_code)` → `id, name, short_name` | Signed in | Ignores case and spaces. A club without an approved owner is closed and is not found | `code_unknown` |
| `get_me()` → JSON, shape below | Signed in, any status | | `not_signed_in` |
| `ask_to_join(p_code, p_name, p_username)` | Signed in, in no club | Checks the code again. Creates the profile if needed, and a `pending` membership or sets a `left` one to `pending`. Notifies admins | `code_unknown`, `in_a_club`, `username_taken`, `username_invalid`, `name_invalid`, `already_asked` |
| `cancel_join()` | Pending | Deletes the membership if the person was never approved there, otherwise sets it back to `left` | |
| `create_club(p_name, p_short_name, p_time_zone, p_person_name, p_username)` → `id, join_code` | Signed in, in no club | Creates the profile if needed, the club with a new code and the free limits, and an approved `owner` membership. The phone sends its time zone, which must be a known IANA name | `in_a_club`, `username_taken`, `username_invalid`, `name_invalid`, `value_invalid` |
| `leave_club(p_club_id)` | Approved or paused | See [Leaving a club](#leaving-a-club) | `open_loans`, `keeps_club_book`, `owner_cannot_leave` |
| `my_packed_books()` → `id, title, author, cover_url, cloth` | Signed in | Only the caller's own | |
| `shelve_books(p_club_id, p_book_ids)` | Approved member | Locks the club and checks the book limit for all of them, so all are added or none. See [Shelving packed books](#shelving-packed-books) | `library_full`, `whatsapp_required`, `not_found` |
| `save_profile(p_name, p_username, p_whatsapp)` | Signed in, any status | A null argument leaves that value alone. An empty number clears it, unless the person has an open request, an open loan, or a book they lend | `username_taken`, `username_invalid`, `name_invalid`, `number_invalid`, `number_in_use` |
| `delete_account()` | Signed in, any status | See [Account deletion](#account-deletion) | `open_loans`, `keeps_club_book`, `owner_cannot_leave` |

### `get_me`

`get_me()` returns null when the person has no profile yet. `membership` is the pending, approved or paused one. Without one, it is the latest rejected one, or null. A `left` membership is never returned. `joinCode` is null unless the person is an approved admin or the owner. Otherwise:

```ts
type Me = {
  profile: {
    id: string; name: string; username: string; whatsappNumber: string | null;
    pushEnabled: boolean; pushDue: boolean; pushRequests: boolean; pushMeetups: boolean;
    hasRequested: boolean; packedBooks: number;
  };
  membership: {
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'approved' | 'rejected' | 'paused';
    joinedAt: string | null;
    club: {
      id: string; name: string; shortName: string; timeZone: string; joinCode: string | null;
      borrowLimit: number; adminLimit: number; memberLimit: number; bookLimit: number;
    };
  } | null;
};
```

`hasRequested` is worked out from past requests. It decides whether to show the first-time history notice, so no extra column is needed.

### The settle check

`private.require_settled(profile_id)` raises `owner_cannot_leave`, `open_loans` or `keeps_club_book`. `leave_club` and `delete_account` both call it, so the two rules cannot drift apart. "Open" includes a handover awaiting confirmation. `owner_cannot_leave` is raised only while the club has another approved or paused member.

### Leaving a club

One Postgres function, in one transaction:

```
leave_club(p_club_id)
 ├─► lock the club, my books, my membership
 ├─► require_settled
 ├─► own listed books ─► removed_at and packed_at set, open requests on them closed, alerts deleted
 ├─► lost club books still in my name ─► the club owner becomes keeper
 ├─► my open requests closed, offers withdrawn, keeper changes to me cancelled
 ├─► hosted future meetups cancelled (guests notified), my guest rows and book alerts deleted
 ├─► my notifications from this club deleted
 ├─► lone owner ─► pending people rejected and notified. The club row stays, without an owner
 └─► membership: status = 'left', role = 'member'
```

### Shelving packed books

A book row cannot move to another club, because links between tables include the club id.

| Packed in | What `shelve_books` does |
|---|---|
| This club | Clears `removed_at` and `packed_at` on the same row, so its card returns |
| Another club | Creates a new row in this club with the same details and the next card number, then clears `packed_at` on the old row |

### Account deletion

One Postgres function, in one transaction:

```
delete_account()
 ├─► require_settled
 ├─► own books ─► removed_at set, packed_at cleared, open requests on them closed
 ├─► lone owner ─► the club closes, as in leave_club
 ├─► lost club books still in their name ─► the club owner becomes keeper
 ├─► my open requests closed, offers withdrawn, incoming keeper changes cancelled
 ├─► hosted future meetups cancelled (guests notified), guest rows deleted
 ├─► contact, push tokens, alerts deleted
 ├─► notifications to me, and about me (actor_id), deleted
 ├─► profile: name = 'Former member', username = null, deleted_at = now()
 ├─► memberships in every club: status = 'left', role = 'member'
 └─► delete from auth.users
```

- Deleting notifications by `actor_id` matters because their text contains the person's first name.
- `TBD, needs validation via a local spike:` that a function owned by `postgres` may delete from `auth.users`. If not, the last step moves to a small Edge Function.
- `TBD, needs validation via Apple's account deletion guidance:` whether Sign in with Apple tokens must be revoked on deletion. If so, that call also needs an Edge Function.

## Notifications

`join_asked`, `join_approved`, `join_rejected`. See [notifications](notifications.md#types).

The welcome screen shows while a `join_approved` notification for the current club is unread, and marks it read, the same way as the [stamp moment](loans.md#the-stamp-moment).

## Acceptance criteria

- [ ] A person can sign up and sign in with each of the three methods.
- [ ] A person with the right code can ask to join, and sees the welcome screen once after approval.
- [ ] An unknown or replaced code is refused, and signed-out people cannot look up a code.
- [ ] A person can never be pending, approved or paused in two clubs, even when two requests happen at the same moment.
- [ ] Anyone without a club can start one, and is its only member and its owner.
- [ ] Leaving and deletion are refused for each reason in the table above, and the app names the books.
- [ ] After leaving, the person cannot read anything in the old club, including by calling the API directly.
- [ ] After leaving, only the owner sees their packed books. Those they pick appear in the next club, and the others do not.
- [ ] When a lone owner leaves, the code stops working and nobody stays pending.
- [ ] A pending person cannot read any book, member or loan, including by calling the API directly.
- [ ] An approved member without a WhatsApp number is asked for one before their first request or listing.
- [ ] After deletion, the name, username, number and login are gone, the member's own books no longer appear in browsing, and history shows "Former member".

## Known gaps

- `delete_account` works in every status, but the Find your club, Not approved, Paused and Waiting screens have no link to it. See the [open questions](../risks.md#about-behaviour).
- A book shared in a second club and later taken back to the first gets a new card there. Its old card stays in the database, unseen.
