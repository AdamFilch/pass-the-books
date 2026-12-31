# Risks and open questions

Everything not yet proven, checked or decided. When an item is settled, move the answer to [decisions.md](decisions.md) or its feature file and delete it here.

## Product risks

| Risk | How version 1 handles it |
|---|---|
| Members do not record handovers, so the data becomes wrong | Few taps, reminders, and an admin who can close stuck loans |
| A book is lost or damaged | The lender records it with a note, and the people involved settle it privately |
| WhatsApp numbers are misused | Admin approval, and numbers are shared only after a request is accepted. A number already seen cannot be taken back |
| Some members dislike others seeing what they borrow | The app states before the first request that approved members can see borrowing history (D23) |
| Borrowers request a book held far away, because the app shows no location | Members ask on WhatsApp before agreeing. Revisit if it happens often |
| Test builds expire and members lose access | Regular new builds. See [tech-stack.md](tech-stack.md) |

## Technical risks and spikes

| Risk | Effect | Handling |
|---|---|---|
| **Spike:** push sent from Postgres is refused or unreliable | No push | Test on a real phone before the other push work. Fallback: an Edge Function behind the same trigger |
| **Spike:** deleting a login from a Postgres function is not permitted | Deletion is incomplete | Test locally first. Fallback: an Edge Function for the last step |
| **Spike:** the embedded book query is slow with 500 books and access rules | Slow Library | Seed 500 books and measure in the books query ticket. Fallback: one function that returns the list |
| A mistake in an access rule exposes phone numbers | Loss of trust, not reversible | Two-club tests, the no-writes test, and `can_see_number` in one place |
| Sign-up emails do not arrive | Nobody can join by email | Settle the mail service before testers are invited |
| Strangers get a club code and flood "At the door" | Extra work for admins | They see nothing until approved, and an admin can replace the code. `TBD, needs validation via Supabase's Auth rate limit settings` for a sensible sign-up limit |
| Someone guesses club codes | They learn a club's name, and can ask to join | About a billion codes, signed-in people only, and approval is still needed. `TBD, needs validation via Supabase's API rate limit settings` for a limit on calls |
| Many empty or test clubs are started | Clutter, and shared free quotas used up | One club per person. Closed clubs keep only a few rows. Clean up by hand if it happens |
| Several clubs share one free Supabase project | The monthly download quota is reached sooner | Watch the usage page. See [scaling.md](scaling.md) |
| NativeWind v5 is a release candidate | Styling breaks on an update | Exact versions, upgraded as a pair (already in `CLAUDE.md`) |
| The free plan pauses in a quiet week | The app stops and reminders are missed | `TBD, needs validation via Supabase's pausing policy` whether the hourly job counts as activity. Otherwise move to Pro |
| No backups on the free plan | Lost loan records | `TBD, needs validation via the pricing page`. Until known, export before each `db push`. The export holds phone numbers, so never keep it in this repository |
| A lender or keeper is paused with a book out | A loan nobody can confirm | An admin closes the loan, or completes a keeper change |
| Free text such as a loss note names someone who later leaves | The name stays | Accepted. Only the people involved and admins can read it |

## Verify before building

- [ ] Current Apple guideline text on sign-in options (4.8) and in-app account deletion (5.1.1)
- [ ] Whether saving a chosen cover is allowed under the Open Library and Google Books terms. Version 1 stores the link, so it works with either answer
- [ ] Google Books daily quota, whether credit must be shown, and which host serves its images
- [ ] Supabase's built-in email limits, and whether sign-up and password reset emails need a separate mail provider
- [ ] Whether the hourly job counts as activity on the Supabase free plan
- [x] Which Expo SDK version Gluestack UI v5 and NativeWind v5 support: SDK 57. NativeWind v5 is still a release candidate, so check for a stable version before the first release to testers
- [ ] Supabase free plan limits for downloads, database size and backups, and sign-up rate limits
- [ ] Whether Apple tokens must be revoked when an account is deleted, and how often the Apple web secret needs renewing
- [ ] Time zone support in the app's JavaScript engine (Hermes) on Android. It works on iPhone: checked on 2026-12-28 on the iOS 26.1 simulator
- [ ] TestFlight and Google Play tester limits against the expected number of members

Anything marked `TBD` in another file has not been confirmed either, and must be checked the way it says before it is relied on.

## Open questions

The middle column is what will be built if nobody answers. Every one of them can change later at little cost.

### About the club

| Question | Built as | If the answer differs |
|---|---|---|
| Can a club change its time zone, name or short name later? | By hand in the database | One admin function and a screen |
| D4 expects up to 200 members, but D56 allows 30 in a free club and 100 in a subscribed one. Are Pass The Story's own limits raised by hand? | The free limits | One row |
| How many people use the app at the same moment? | Room for more than 100 | Update [scaling.md](scaling.md) |
| Who are the other admins, besides Adam? | Given by the owner in the app | |

### About behaviour

| Question | Built as | If the answer differs |
|---|---|---|
| Can a rejected person ask the same club again? A mistaken tap on Decline has no way back on screen | No. `answer_join` already accepts a rejected person, so an admin list could undo it | A button, or one condition in `ask_to_join` |
| What happens to a club whose owner stops using the app? | Nothing. Adam changes the owner by hand | A rule that lets admins take over |
| Should people without a club, and pending, rejected and paused people be able to delete their account? `TBD, needs validation via Apple's guideline 5.1.1` | The function allows it, no link is shown | A link |
| Does Not approved show a way to contact the club? | No | One column on `clubs` and a button |
| What happens to a paused member's books? | They stay listed, and requests are refused | Hide them with one filter |
| "Not yet" on a handover: cancel, or keep it open? | Cancels. The request stays accepted for seven more days | The button does nothing on the server |
| "Not yet" on a return: is the borrower told? | No | One notification type |
| Where does a lender answer a request for more time? The `extension_asked` notification opens the book page, which has no Approve or Decline in the design | Only on the card in Needs you | Two buttons on the book page, or the notification opens Needs you |
| How does a paused person see which books block leaving? They cannot read books, so the app has no list to show beforehand | They tap Leave club, and the refusal names the books | One function that returns the list |
| A WhatsApp button during a loan? | Access already allows it. Not drawn | A button |
| Do meetups need a guest limit? | None | One column, and a lock in `set_going` |
| Do meetups use the club's time zone? | Yes | |
| Is language free text or a fixed list? | Free text, tidied, with languages already in use offered first | An enum and a small clean-up |
| Is Apple sign-in needed on Android? | Yes, through the browser | Hide the button there |

### About the later subscription

Nothing in version 1 depends on these.

- How many admin slots does it give at most?
- What does "Your own look" let a club change?

### Other

- Does the PTS team agree with the success measures in [product.md](product.md)?
- Which mail service and sender domain send the sign-up and reset emails?
- D50 lists the paths that count as docs. `.claude/architecture/` and `.claude/design/` are not among them, so a PR that changes them needs Code Review and Verifier. Should they be?
