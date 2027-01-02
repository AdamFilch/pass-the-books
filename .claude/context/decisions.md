# Decisions

Settled with Adam on 2026-12-24 in a question round. "Interpreted and confirmed" means two answers were combined into one rule, which Adam then approved. "Claude, straightforward" marks a conventional choice that Adam can overturn. Look up a number here instead of reading the whole file.

| # | Decision | Choice | Decided by |
|---|---|---|---|
| D1 | Platform | React Native, Android and iPhone | User |
| D2 | Backend | Supabase | User |
| D3 | Joining | Sign up, then admin approval. D61 adds the club code | User |
| D4 | Year-one scale | Under 200 members | User |
| D5 | Version 1 scope | Book lending only | User |
| D6 | Sign-in | Google, Apple, email and password | User |
| D7 | Club books | Club owns, a member keeps and handles loans | User |
| D8 | Book entry | Manual, with author, genre, condition, language | User |
| D9 | Covers | Own photo required, looked-up cover optional | User |
| D10 | Requests | WhatsApp connection request; several can be accepted; both numbers shared on acceptance | User |
| D11 | Availability | Available until both confirm the handover | User |
| D12 | Handover | Lender starts, borrower confirms, loan period starts then | User |
| D13 | Other requests | Close at confirmed handover, with an alert offer | User, interpreted and confirmed |
| D14 | Borrow limit | 3, counting active loans and pending handovers; admins can change it | User, interpreted and confirmed |
| D15 | Loan period | Set per book by the lender, default 14 days | User |
| D16 | Extensions | Borrower asks, lender approves | User |
| D17 | Return | Owner's or keeper's confirmation closes the loan | User |
| D18 | Overdue | Reminders and a badge, no penalty | User |
| D19 | Stale requests | Expire after 7 days, following a reminder | User |
| D20 | Book on loan | Shows due date, with "Notify me when it is back" | User |
| D21 | Lost or damaged | Owner marks it with a note; settled privately | User |
| D22 | Reviews | Stars and comment on the book after return | User |
| D23 | History | All approved members see current and past borrowers | User |
| D24 | Changing keeper | Admin assigns, both keepers confirm | User |
| D25 | Donations | Member offers, admin accepts and picks a keeper | User |
| D26 | Location | None in the app | User |
| D27 | Alerts | Push plus in-app list | User |
| D28 | Admin tools | Admin section in the app | User |
| D29 | Deleting an account | Blocked until loans close, then anonymised. Leaving a club is D65 | User |
| D30 | Language, name, look | English, "Pass The Books", warm community bookshelf | User |
| D31 | Release and budget | Private testing only; store fees plus free Supabase | User |
| D32 | Roadmap | Version 2 open meetups, version 3 groups | User |
| D33 | Documents | Context docs plus CLAUDE.md, no app code | User |
| D34 | App framework | Expo with TypeScript | Claude, straightforward |
| D35 | Passwords | Held by Supabase Auth | Claude, straightforward |
| D36 | Copies | One record per physical book | Claude, straightforward |
| D37 | WhatsApp number | Required before requesting or listing; typed in, not verified | Claude, straightforward |
| D38 | UI library | Gluestack UI | User |
| D39 | Development and deployment | Expo | User |
| D40 | Databases | Local Supabase for development, one online project for members | User |
| D41 | Time zone | One club time zone for all due dates and reminders | User |
| D42 | Genres | Fixed list: Fiction, Fantasy and Sci-Fi, Mystery and Thriller, Romance, Biography, History, Self-Help, Business, Children and Young Adult, Comics, Religion, Other | User |
| D43 | Dark mode | Light only in version 1, with colours set up so dark can be added | User |
| D44 | Account ownership | Adam owns the Apple, Google Play, Expo and Supabase accounts | User |
| D45 | First admin | Adam, who is on the PTS team | User |
| D46 | Updates | Over-the-air updates for small fixes, new builds for native changes | User |
| D47 | Repository | Public on GitHub, including these documents | User |
| D48 | SDK versions | Expo SDK 57 with Gluestack UI v5 and NativeWind v5, a release candidate pinned to an exact version. SDK 57 is the only one NativeWind v5 is tested on | Claude, approved by user |
| D49 | Merging | A PR merges by itself once CI, Code Review and Verifier pass on its latest commit | User |
| D50 | Docs-only PRs | Need CI only. Docs are `README.md`, `docs/`, `.claude/context/` and `.claude/prds/`. `CLAUDE.md` and other `.claude/` files need review | User |
| D51 | Sensitive files | PRs touching workflows, `supabase/`, secret-scan config, or Claude settings and hooks wait for Adam | User |
| D52 | API security checks | Access-rule tests, database lint, Supabase security advisors and CodeQL. No OWASP ZAP scan | User |
| D53 | Redesign mockup | The approved design. Where it differs from an earlier decision, the mockup wins | User |
| D54 | Meetups and notice | In version 1, as drawn in the redesign: members host and join, admins post one club notice. Replaces D5. Groups stay in version 3 | User |
| D55 | Subscription | Built in a later phase. Version 1 has the Owner role and the limits, enforced on the server | User |
| D56 | Club limits | Free: 3 admins, 30 members, 100 books. Subscribed: 100 members, 500 books | User |
| D57 | Many clubs | One club for now. The database is ready for many clubs from the start. Replaced by D61 to D63 | User |
| D58 | Roles | Owner, Admin, Member. One owner per club, who alone gives and takes admin slots. Changes D28 | User, through the mockup |
| D59 | Covers | Looked up, or a plain binding. No book photo and no condition field. Replaces D9 and changes D8 | User, through the mockup |
| D60 | Profile photo | None. Members have an initial on a colour | User, through the mockup |
| D61 | Joining a club | Enter the club's code, wait for an admin's approval, then see a welcome screen | User |
| D62 | Clubs per person | One at a time. Leave a club before joining another | User |
| D63 | New clubs | Anyone can start one in the app and becomes its owner. In version 1, so it replaces D57 | User |
| D64 | Books that follow | A member's own books go with them. In the next club they pick which ones to share | User |
| D65 | Leaving a club | Leaving and deleting are both blocked until every borrowed and lent book is back with its owner. Any book meant for the club is handed over first | User |
| D66 | Owner leaving | Makes another member the owner first. If they are the only member, the club closes | User |
| D67 | Verifier warnings | Adam approves them by ticking a box in the PR's "Merge status" comment. The PR then merges by itself under D49, unless D51 applies | User |

Settled on 2026-12-26: D53 to D60. Settled on 2026-12-27: D61 to D66.

## Details filled in while writing

These follow from the decisions above but were not asked about directly. Change them freely.

| # | Detail |
|---|---|
| F1 | An accepted request expires 7 days after acceptance if no handover starts (extends D19) |
| F2 | A lost book is removed from browsing and can be listed again. A damaged book stays listed |
| F3 | Notes about loss, damage or an admin's reason are visible only to the people involved and admins, although history itself is open (D23) |
| F4 | An admin can close a stuck loan, but must give a reason |
| F5 | A member who keeps a club book must hand it to another keeper before deleting their account |
| F6 | Admins can read members' WhatsApp numbers |
| F7 | Reminder timing is proposed in [notifications.md](features/notifications.md#hourly-job) |
| F8 | The member limit counts approved and paused people. The book limit counts listed books, not lost or removed ones |
| F9 | The keeper of a club book can change its cover and loan period only |
| F10 | The borrower who had a lost book can still open its page and read the note |
| F11 | "Not yet" on a return clears the borrower's "I returned it". The borrower is not notified |
| F12 | A keeper needs a WhatsApp number |
| F13 | A paused member's books stay listed, and requests for them are refused |
| F14 | When someone deletes their account, lost club books they kept move to the club's owner (the same happens on leaving), and future meetups they host are cancelled |
| F15 | An extension on an overdue book is counted from today |
| F16 | A club code has 6 letters and numbers, without 0, O, 1 and I. Admins see, share and replace it. A replaced code stops working at once |
| F17 | A handover awaiting confirmation blocks leaving and deleting, like a loan does |
| F18 | Leaving closes the person's open requests, withdraws their book offers and cancels future meetups they host |
| F19 | Someone waiting or not approved can enter another code. Asking again withdraws the first request |
| F20 | A paused person can leave once their books are settled. Coming back needs approval again |
| F21 | After leaving, history in the old club keeps the person's name. Only deletion changes it to "Former member" |
| F22 | A lost book does not follow its owner |
| F23 | A book gets a new card in a new club. If it returns to the same club without being shared elsewhere in between, its old card number and history come back |
| F24 | Books not picked wait in Mine under "Not on a shelf", and only their owner sees them |
| F25 | After giving the club away, the old owner is a member, without an admin slot |

F8 to F15 were added on 2026-12-26 with the design specs and the architecture. F16 to F25 were added on 2026-12-27 with D61 to D66.

## Architecture decisions

The choices that shape the rest of the design, made on 2026-12-26.

| # | Decision | Why |
|---|---|---|
| A1 | Role and status live on a **membership**, one per person per club | They describe a person in a club, not a person |
| A2 | Username and WhatsApp number belong to the **person** and are the same in every club | One phone, one number. Access to the number is still decided per club |
| A3 | The app has **no write permission on any table** | One rule to test, one error path, and no way around a check |
| A4 | The app loads **all of the club's books** into memory. Search, shelves, filters and counts run on the phone | 100 to 500 rows is small, and "Shelf C, row 1, book 2" needs the whole order anyway |
| A5 | One pure TypeScript function works out a book's state, for the book page **and** the task cards | They read the same cached row through the same function, so they cannot disagree |
| A6 | No realtime. Push, refresh on return, and a short poll on two screens | Two waiting moments do not justify a live connection |
| A7 | `lost_at` and `removed_at` are separate columns | A lost book can be seen by some people and relisted. A removed one cannot |
| A8 | Cover images are stored as a **link** in one column | A saved copy later only changes what the link points to |

Open questions are in [risks.md](risks.md#open-questions).
