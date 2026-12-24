# Decisions

Settled with Adam on 2026-12-24 in a question round. "Interpreted and confirmed" means two answers were combined into one rule, which Adam then approved. "Claude, straightforward" marks a conventional choice that Adam can overturn.

| # | Decision | Choice | Decided by |
|---|---|---|---|
| D1 | Platform | React Native, Android and iPhone | User |
| D2 | Backend | Supabase | User |
| D3 | Joining | Sign up, then admin approval | User |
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
| D29 | Leaving | Blocked until loans close, then anonymised | User |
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
| F7 | Reminder timing is proposed in [data-model.md](data-model.md) |

## Open questions

- Which city sets the club time zone?
- Who are the other admins, besides Adam?
- Does the PTS team agree with the proposed success measures in [product.md](product.md)?
