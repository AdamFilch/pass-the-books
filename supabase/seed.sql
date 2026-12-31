create temporary table seed_people (
  n text, username text, name text, club text,
  role public.membership_role, status public.membership_status
);

insert into seed_people values
  ('01', 'olive', 'Olive Owner', '1', 'owner', 'approved'),
  ('02', 'arthur', 'Arthur Admin', '1', 'admin', 'approved'),
  ('03', 'mabel', 'Mabel Member', '1', 'member', 'approved'),
  ('04', 'penny', 'Penny Pending', '1', 'member', 'pending'),
  ('05', 'rex', 'Rex Rejected', '1', 'member', 'rejected'),
  ('06', 'paula', 'Paula Paused', '1', 'member', 'paused'),
  ('07', 'oscar', 'Oscar Owner', '2', 'owner', 'approved'),
  ('08', 'ada', 'Ada Admin', '2', 'admin', 'approved'),
  ('09', 'milo', 'Milo Member', '2', 'member', 'approved'),
  ('10', 'priya', 'Priya Pending', '2', 'member', 'pending'),
  ('11', 'rosa', 'Rosa Rejected', '2', 'member', 'rejected'),
  ('12', 'pablo', 'Pablo Paused', '2', 'member', 'paused');

insert into public.clubs (id, name, short_name, join_code, time_zone) values
  ('00000000-0000-4000-c000-000000000001', 'Maple Street Readers', 'MSR', 'MAPLE2', 'Asia/Kuala_Lumpur'),
  ('00000000-0000-4000-c000-000000000002', 'Harbour Book Circle', 'HBC', 'HARB34', 'Europe/London');

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000000' || n)::uuid,
  'authenticated', 'authenticated', username || '@example.com',
  extensions.crypt('local-only-password', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{}', now(), now(), '', '', '', ''
from seed_people;

insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
select
  id, id, jsonb_build_object('sub', id, 'email', email, 'email_verified', true), 'email', now(), now()
from auth.users
where email in (select username || '@example.com' from seed_people);

insert into public.profiles (id, auth_user_id, username, name)
select
  ('00000000-0000-4000-b000-0000000000' || n)::uuid,
  ('00000000-0000-4000-a000-0000000000' || n)::uuid,
  username, name
from seed_people;

insert into public.member_contacts (profile_id, whatsapp_number)
select ('00000000-0000-4000-b000-0000000000' || n)::uuid, '+120255501' || n
from seed_people;

insert into public.memberships (club_id, profile_id, role, status, joined_at, decided_by)
select
  ('00000000-0000-4000-c000-00000000000' || club)::uuid,
  ('00000000-0000-4000-b000-0000000000' || n)::uuid,
  role, status,
  case when status in ('approved', 'paused') then now() end,
  case when status <> 'pending' and role <> 'owner'
    then ('00000000-0000-4000-b000-0000000000' || case club when '1' then '01' else '07' end)::uuid
  end
from seed_people;

drop table seed_people;

create function pg_temp.id(p_kind text, p_club text, p_n integer) returns uuid language sql as $$
  select ('00000000-0000-4000-' || p_kind || '000-000000000' || p_club || lpad(p_n::text, 2, '0'))::uuid
$$;

create function pg_temp.person(p_club text, p_role text) returns uuid language sql as $$
  select ('00000000-0000-4000-b000-0000000000' || case p_club || p_role
    when '1O' then '01' when '1A' then '02' when '1M' then '03' when '1P' then '06'
    when '2O' then '07' when '2A' then '08' when '2M' then '09' when '2P' then '12'
  end)::uuid
$$;

insert into public.books (
  id, club_id, card_no, title, author, genre, language, cloth, owner_id, keeper_id, lost_at, removed_at
)
select
  pg_temp.id('d', club, n), ('00000000-0000-4000-c000-00000000000' || club)::uuid, n,
  title, author, genre::public.book_genre, 'English', n % 4,
  pg_temp.person(club, owner), pg_temp.person(club, keeper),
  case when n = 5 then now() end, case when n = 6 then now() end
from unnest(array['1', '2']) club, (values
  (1, 'The Paper Lantern', 'Nora Vale', 'Fiction', 'O', 'O'),
  (2, 'Salt and Cinder', 'Idris Kane', 'Fantasy and Sci-Fi', 'M', 'M'),
  (3, 'The Quiet Ledger', 'Hana Brook', 'Mystery and Thriller', 'A', 'A'),
  (4, 'Letters to June', 'Carlos Reyes', 'Romance', 'O', 'O'),
  (5, 'A Map of Small Rivers', 'Ines Duarte', 'History', 'M', 'M'),
  (6, 'Monday Habits', 'Theo Lind', 'Self-Help', 'M', 'M'),
  (7, 'The Orchard Year', 'Mina Sato', 'Biography', null, 'M'),
  (8, 'Pocket Comets', 'Ravi Menon', 'Children and Young Adult', 'M', 'M')
) as b (n, title, author, genre, owner, keeper);

update public.clubs set next_card_no = 9;

insert into public.loans (
  id, club_id, book_id, lender_id, borrower_id, status, handed_over_at, due_on, closed_at, closed_by
)
select
  pg_temp.id('e', club, n), ('00000000-0000-4000-c000-00000000000' || club)::uuid,
  pg_temp.id('d', club, book), pg_temp.person(club, lender), pg_temp.person(club, borrower),
  status::public.loan_status,
  case when status not in ('awaiting_borrower', 'cancelled', 'expired') then now() - interval '10 days' end,
  case when status not in ('awaiting_borrower', 'cancelled', 'expired') then current_date + 4 end,
  case when status not in ('awaiting_borrower', 'active') then now() end,
  pg_temp.person(club, closer)
from unnest(array['1', '2']) club, (values
  (1, 1, 'O', 'M', 'awaiting_borrower', null),
  (2, 2, 'M', 'A', 'active', null),
  (3, 3, 'A', 'M', 'returned', 'A'),
  (4, 4, 'O', 'A', 'damaged', 'O'),
  (5, 5, 'M', 'O', 'lost', 'M'),
  (6, 7, 'M', 'O', 'closed', 'A'),
  (7, 3, 'A', 'O', 'cancelled', 'A'),
  (8, 4, 'O', 'M', 'expired', null)
) as l (n, book, lender, borrower, status, closer);

insert into public.loan_notes (loan_id, club_id, note, author_id)
select
  pg_temp.id('e', club, n), ('00000000-0000-4000-c000-00000000000' || club)::uuid, note,
  pg_temp.person(club, author)
from unnest(array['1', '2']) club, (values
  (4, 'Coffee on the last chapter', 'O'),
  (5, 'Left on a train', 'M'),
  (6, 'Borrower moved away', 'A')
) as x (n, note, author);

insert into public.loan_extensions (club_id, loan_id, requested_due_on)
select ('00000000-0000-4000-c000-00000000000' || club)::uuid, pg_temp.id('e', club, 2), current_date + 11
from unnest(array['1', '2']) club;

insert into public.reviews (loan_id, club_id, stars, comment)
select pg_temp.id('e', club, 3), ('00000000-0000-4000-c000-00000000000' || club)::uuid, 4, 'Loved the ending.'
from unnest(array['1', '2']) club;

insert into public.contact_requests (
  id, club_id, book_id, requester_id, lender_id, status, answered_at, expires_at
)
select
  pg_temp.id('f', club, n), ('00000000-0000-4000-c000-00000000000' || club)::uuid,
  pg_temp.id('d', club, book), pg_temp.person(club, requester), pg_temp.person(club, lender),
  status::public.request_status,
  case when status in ('accepted', 'declined', 'closed') then now() end,
  now() + case status when 'expired' then interval '-1 day' else interval '7 days' end
from unnest(array['1', '2']) club, (values
  (1, 8, 'A', 'M', 'pending'),
  (2, 8, 'O', 'M', 'accepted'),
  (3, 3, 'O', 'A', 'declined'),
  (4, 3, 'M', 'A', 'cancelled'),
  (5, 4, 'M', 'O', 'expired'),
  (6, 2, 'A', 'M', 'closed'),
  (7, 1, 'M', 'O', 'accepted')
) as r (n, book, requester, lender, status);

insert into public.keeper_transfers (club_id, book_id, from_id, to_id, created_by)
select
  ('00000000-0000-4000-c000-00000000000' || club)::uuid, pg_temp.id('d', club, 7),
  pg_temp.person(club, 'M'), pg_temp.person(club, 'A'), pg_temp.person(club, 'O')
from unnest(array['1', '2']) club;

insert into public.donations (club_id, book_id, donor_id)
select ('00000000-0000-4000-c000-00000000000' || club)::uuid, pg_temp.id('d', club, 8), pg_temp.person(club, 'M')
from unnest(array['1', '2']) club;

insert into public.book_alerts (club_id, book_id, profile_id)
select ('00000000-0000-4000-c000-00000000000' || club)::uuid, pg_temp.id('d', club, 2), pg_temp.person(club, 'O')
from unnest(array['1', '2']) club;

insert into public.meetups (id, club_id, host_id, title, place, meets_on, meets_at, note)
select
  pg_temp.id('9', club, 1), ('00000000-0000-4000-c000-00000000000' || club)::uuid,
  pg_temp.person(club, 'M'), 'Sunday book swap', 'Corner Cafe', current_date + 6, '10:30', 'Bring one to lend.'
from unnest(array['1', '2']) club;

insert into public.meetup_guests (club_id, meetup_id, profile_id)
select ('00000000-0000-4000-c000-00000000000' || club)::uuid, pg_temp.id('9', club, 1), pg_temp.person(club, who)
from unnest(array['1', '2']) club, unnest(array['O', 'A']) who;

insert into public.club_notices (club_id, message, posted_by)
select
  ('00000000-0000-4000-c000-00000000000' || club)::uuid, 'The shelf is open again from Monday.',
  pg_temp.person(club, 'A')
from unnest(array['1', '2']) club;

insert into public.notifications (
  id, club_id, profile_id, type, title, body, actor_id, book_id, loan_id, meetup_id, read_at
)
select
  pg_temp.id('8', club, n), ('00000000-0000-4000-c000-00000000000' || club)::uuid,
  pg_temp.person(club, receiver), type::public.notification_type, title, body,
  pg_temp.person(club, actor), pg_temp.id('d', club, book), pg_temp.id('e', club, loan),
  pg_temp.id('9', club, meetup), case when was_read then now() end
from unnest(array['1', '2']) club, (values
  (1, 'M', 'request_new', 'New request', 'Someone asked for Pocket Comets.', 'A', 8, null::int, null::int, false),
  (2, 'M', 'handover_to_confirm', 'Confirm the handover', 'Did you get The Paper Lantern?', 'O', 1, 1, null, false),
  (3, 'A', 'due_soon', 'Due soon', 'Salt and Cinder is due in a few days.', null, 2, 2, null, true),
  (4, 'O', 'meetup_changed', 'Meetup changed', 'Sunday book swap has a new time.', 'M', null, null, 1, false),
  (5, 'P', 'admin_removed', 'Admin role removed', 'You are now a member.', 'O', null, null, null, false)
) as x (n, receiver, type, title, body, actor, book, loan, meetup, was_read);
