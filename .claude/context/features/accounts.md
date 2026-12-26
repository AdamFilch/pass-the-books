# Accounts

**Status:** Not built  
**Screens:** [joining](../../design/specs/joining.md), [profile](../../design/specs/profile.md)  
**Tables:** `profiles`, `memberships`, `member_contacts`  
**Related:** [club desk](club-desk.md) (approving people), [status gate](../app.md#the-status-gate)

## Behaviour

- Sign in with Google, Apple, or email and password.
- New accounts are pending until an admin approves them. Pending, rejected and paused people see only a status screen.
- A profile has a username and name. There is no photo (D60).
- A WhatsApp number is required before requesting or listing a book. It is typed in and not verified, so the app asks the member to check it.
- Members can delete their account in the app.

## Edge cases

- Deletion is blocked while the member has an open loan as lender or borrower, or keeps a club book. The app lists what must be finished first.
- The owner cannot delete their account while they own the club.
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
| `club_to_join()` → `id, name, short_name` | Anyone, signed in or not | Returns the one club. Replaced by an invitation or a picker when there are more | |
| `get_me()` → JSON, shape below | Signed in, any status | | `not_signed_in` |
| `ask_to_join(p_club_id, p_name, p_username)` | Signed in, not in that club | Creates the profile if needed and a `pending` membership. Notifies admins | `username_taken`, `username_invalid`, `name_invalid`, `already_asked` |
| `save_profile(p_name, p_username, p_whatsapp)` | Signed in, any status | A null argument leaves that value alone. An empty number clears it, unless the person has an open request, an open loan, or a book they lend | `username_taken`, `username_invalid`, `name_invalid`, `number_invalid`, `number_in_use` |
| `delete_account()` | Signed in, any status | See [Account deletion](#account-deletion) | `open_loans`, `keeps_club_book`, `owner_cannot_leave` |

### `get_me`

`get_me()` returns null when the person has no profile yet. Otherwise:

```ts
type Me = {
  profile: {
    id: string; name: string; username: string; whatsappNumber: string | null;
    pushEnabled: boolean; pushDue: boolean; pushRequests: boolean; pushMeetups: boolean;
    hasRequested: boolean;
  };
  memberships: {
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'approved' | 'rejected' | 'paused';
    joinedAt: string | null;
    club: {
      id: string; name: string; shortName: string; timeZone: string;
      borrowLimit: number; adminLimit: number; memberLimit: number; bookLimit: number;
    };
  }[];
};
```

`hasRequested` is worked out from past requests. It decides whether to show the first-time history notice, so no extra column is needed.

### Account deletion

One Postgres function, in one transaction:

```
delete_account()
 ├─► refuse: owner of a club, any open loan, keeps a listed club book
 ├─► own books ─► removed_at set, open requests on them closed
 ├─► lost club books still in their name ─► the club owner becomes keeper
 ├─► my open requests closed, offers withdrawn, incoming keeper changes cancelled
 ├─► hosted future meetups cancelled (guests notified), guest rows deleted
 ├─► contact, push tokens, alerts deleted
 ├─► notifications to me, and about me (actor_id), deleted
 ├─► profile: name = 'Former member', username = null, deleted_at = now()
 ├─► memberships: status = 'left'
 └─► delete from auth.users
```

- Deleting notifications by `actor_id` matters because their text contains the person's first name.
- `TBD, needs validation via a local spike:` that a function owned by `postgres` may delete from `auth.users`. If not, the last step moves to a small Edge Function.
- `TBD, needs validation via Apple's account deletion guidance:` whether Sign in with Apple tokens must be revoked on deletion. If so, that call also needs an Edge Function.

## Notifications

`join_asked`, `join_approved`, `join_rejected`. See [notifications](notifications.md#types).

## Acceptance criteria

- [ ] A person can sign up and sign in with each of the three methods.
- [ ] A pending person cannot read any book, member or loan, including by calling the API directly.
- [ ] An approved member without a WhatsApp number is asked for one before their first request or listing.
- [ ] Deletion is refused while a loan is open, and says why.
- [ ] After deletion, the name, username, number and login are gone, the member's own books no longer appear in browsing, and history shows "Former member".

## Known gaps

- `delete_account` works in every status, but the Not approved, Paused and Waiting screens have no link to it. See the [open questions](../risks.md#about-behaviour).
