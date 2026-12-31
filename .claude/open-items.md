# Open items

## Approved guardrails

### Links between club-owned rows must include the club id

- **Status:** approved by Adam on 2026-12-31, added with ticket [5]
- **From:** code review of PR #10, ticket [1]
- **Bug class:** a link from a club-owned row to a person or another club-owned row leaves out `club_id`, so the database can mix two clubs.
- **Check:** a pgTAP `is_empty` test over `pg_constraint`. For every `public` table with a `club_id` column, list the foreign keys that point to `profiles` or to another table with `club_id`, and whose own columns do not include `club_id`. Exempt only `memberships.profile_id`.
- **Where:** a new file, `supabase/tests/club_links.test.sql`. The `api-security` job already runs that folder.
- **Existing violations:** the only one was `memberships.decided_by`, fixed in PR #10.

## Decisions needed

### Names of people who ask to rejoin a club

- **Status:** waiting for Adam's decision, before ticket [11]
- **From:** code review of PR #10
- **Problem:** when someone who left asks the same club again, their membership goes from `left` to `pending`. Ordinary members then stop seeing their name on past loans and reviews, permanently if the request is rejected.
- **Option:** let members also read people whose `joined_at` is not null, changed in `backend.md` and the read policy together.
