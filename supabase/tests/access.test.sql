begin;
create extension if not exists pgtap with schema extensions;
select plan(298);

create function pg_temp.sign_in(p_username text) returns void language plpgsql as $$
declare
  user_id uuid;
begin
  reset role;
  select auth_user_id into strict user_id from public.profiles where username = p_username;
  perform set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
grant execute on function pg_temp.sign_in(text) to authenticated;

select throws_ok(
  $$insert into public.memberships (club_id, profile_id, status)
    values ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000003', 'pending')$$,
  '23505', null, 'an approved member cannot be pending in a second club');
select throws_ok(
  $$insert into public.memberships (club_id, profile_id, status)
    values ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000004', 'approved')$$,
  '23505', null, 'a pending person cannot be approved in a second club');
select throws_ok(
  $$insert into public.memberships (club_id, profile_id, status)
    values ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000006', 'paused')$$,
  '23505', null, 'a paused person cannot be paused in a second club');
select lives_ok(
  $$insert into public.memberships (club_id, profile_id, status)
    values ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000005', 'pending')$$,
  'a rejected person can ask another club');
delete from public.memberships
 where club_id = '00000000-0000-4000-c000-000000000002' and profile_id = '00000000-0000-4000-b000-000000000005';
select throws_ok(
  $$update public.memberships set role = 'owner' where profile_id = '00000000-0000-4000-b000-000000000002'$$,
  '23505', null, 'a club has one owner');
select throws_ok(
  $$update public.memberships set status = 'paused' where profile_id = '00000000-0000-4000-b000-000000000001'$$,
  '23514', null, 'an owner cannot be paused');
select throws_ok(
  $$update public.memberships set status = 'pending' where profile_id = '00000000-0000-4000-b000-000000000001'$$,
  '23514', null, 'an owner cannot be pending');
select throws_ok(
  $$update public.memberships set decided_by = '00000000-0000-4000-b000-000000000007'
     where profile_id = '00000000-0000-4000-b000-000000000004'$$,
  '23503', null, 'a decider from another club is refused');

select pg_temp.sign_in('mabel');
select results_eq('select short_name from public.clubs', array['MSR'], 'clubs: a member reads only their club');
select results_eq(
  'select username from public.profiles order by 1',
  array['arthur', 'mabel', 'olive', 'paula'],
  'profiles: a member reads approved and paused people of their club');
select results_eq(
  'select profile_id::text from public.memberships order by 1',
  array[
    '00000000-0000-4000-b000-000000000001', '00000000-0000-4000-b000-000000000002',
    '00000000-0000-4000-b000-000000000003', '00000000-0000-4000-b000-000000000006'],
  'memberships: a member reads approved and paused people of their club');
select results_eq(
  'select whatsapp_number from public.member_contacts order by 1',
  array['+12025550101', '+12025550102', '+12025550103'],
  'member_contacts: a member reads their own number and those of people they are dealing with');
select throws_ok('select join_code from public.clubs', '42501', null, 'clubs: join_code is hidden');
select throws_ok('select * from public.clubs', '42501', null, 'clubs: select * is refused');
select throws_ok('select auth_user_id from public.profiles', '42501', null, 'profiles: auth_user_id is hidden');
select throws_ok('select push_enabled from public.profiles', '42501', null, 'profiles: push_enabled is hidden');
select throws_ok('select push_due from public.profiles', '42501', null, 'profiles: push_due is hidden');
select throws_ok('select push_requests from public.profiles', '42501', null, 'profiles: push_requests is hidden');
select throws_ok('select push_meetups from public.profiles', '42501', null, 'profiles: push_meetups is hidden');
select throws_ok('select created_at from public.profiles', '42501', null, 'profiles: created_at is hidden');
select lives_ok('select id, username, name, deleted_at from public.profiles', 'profiles: public columns are readable');

select pg_temp.sign_in('milo');
select results_eq('select short_name from public.clubs', array['HBC'], 'clubs: the second club is just as closed');
select results_eq(
  'select username from public.profiles order by 1',
  array['ada', 'milo', 'oscar', 'pablo'],
  'profiles: a member of the second club reads nothing of the first');

select pg_temp.sign_in('arthur');
select results_eq(
  'select username from public.profiles order by 1',
  array['arthur', 'mabel', 'olive', 'paula', 'penny', 'rex'],
  'profiles: an admin also reads pending and rejected people, of their club only');
select is((select count(*) from public.memberships), 6::bigint, 'memberships: an admin reads all of their club');
select results_eq('select short_name from public.clubs', array['MSR'], 'clubs: an admin reads only their club');
select results_eq(
  'select whatsapp_number from public.member_contacts order by 1',
  array['+12025550101', '+12025550102', '+12025550103', '+12025550106'],
  'member_contacts: an admin reads approved and paused people of their club only');

select pg_temp.sign_in('olive');
select results_eq('select short_name from public.clubs', array['MSR'], 'clubs: the owner reads only their club');
select results_eq(
  'select username from public.profiles order by 1',
  array['arthur', 'mabel', 'olive', 'paula', 'penny', 'rex'],
  'profiles: the owner also reads pending and rejected people, of their club only');
select results_eq(
  'select profile_id::text from public.memberships order by 1',
  array(select '00000000-0000-4000-b000-00000000000' || n from generate_series(1, 6) n),
  'memberships: the owner reads all of their club');
select results_eq(
  'select whatsapp_number from public.member_contacts order by 1',
  array['+12025550101', '+12025550102', '+12025550103', '+12025550106'],
  'member_contacts: the owner reads approved and paused people of their club only');

create function pg_temp.shut_out(who text) returns setof text language plpgsql as $$
begin
  perform pg_temp.sign_in(who);
  return next is_empty('select id from public.clubs', who || ' reads no club');
  return next results_eq('select username from public.profiles', array[who], who || ' reads only their profile');
  return next results_eq('select profile_id from public.memberships', 'select id from public.profiles',
    who || ' reads only their membership');
  return next results_eq('select profile_id from public.member_contacts', 'select id from public.profiles',
    who || ' reads only their contact row');
end $$;

reset role;
select pg_temp.shut_out(who) from unnest(array['penny', 'rex', 'paula']) who;

reset role;
update public.memberships set status = 'left' where profile_id = '00000000-0000-4000-b000-000000000006';
select pg_temp.sign_in('mabel');
select ok(exists (select 1 from public.profiles where username = 'paula'), 'profiles: a person who left stays readable');

select pg_temp.sign_in('mabel');
reset role;
select is(private.require_member('00000000-0000-4000-c000-000000000001'),
  '00000000-0000-4000-b000-000000000003'::uuid, 'require_member returns the caller');
select throws_ok($$select private.require_member('00000000-0000-4000-c000-000000000002')$$,
  'P0001', 'not_a_member', 'require_member refuses another club');
select throws_ok($$select private.require_admin('00000000-0000-4000-c000-000000000001')$$,
  'P0001', 'not_admin', 'require_admin refuses a member');
select pg_temp.sign_in('arthur');
reset role;
select lives_ok($$select private.require_admin('00000000-0000-4000-c000-000000000001')$$,
  'require_admin accepts an admin');
select throws_ok($$select private.require_owner('00000000-0000-4000-c000-000000000001')$$,
  'P0001', 'not_owner', 'require_owner refuses an admin');
select pg_temp.sign_in('olive');
reset role;
select lives_ok($$select private.require_admin('00000000-0000-4000-c000-000000000001')$$,
  'require_admin accepts the owner');
select lives_ok($$select private.require_owner('00000000-0000-4000-c000-000000000001')$$,
  'require_owner accepts the owner');
select is(private.club_today('00000000-0000-4000-c000-000000000001'),
  (now() at time zone 'Asia/Kuala_Lumpur')::date, 'club_today uses the club time zone');

create function pg_temp.id(p_kind text, p_club text, p_n integer) returns uuid language sql as $$
  select ('00000000-0000-4000-' || p_kind || '000-000000000' || p_club || lpad(p_n::text, 2, '0'))::uuid
$$;
create function pg_temp.uid(p_username text) returns uuid language sql as $$
  select id from public.profiles where username = p_username
$$;
grant execute on function pg_temp.id(text, text, integer) to authenticated, anon;

reset role;
update public.memberships set status = 'paused' where profile_id = '00000000-0000-4000-b000-000000000006';
insert into auth.users (id, email) values
  ('00000000-0000-4000-a000-000000000013', 'nina@example.com'),
  ('00000000-0000-4000-a000-000000000014', 'nico@example.com');
insert into public.profiles (id, auth_user_id, username, name) values
  ('00000000-0000-4000-b000-000000000013', '00000000-0000-4000-a000-000000000013', 'nina', 'Nina New'),
  ('00000000-0000-4000-b000-000000000014', '00000000-0000-4000-a000-000000000014', 'nico', 'Nico New');
insert into public.member_contacts (profile_id, whatsapp_number) values
  ('00000000-0000-4000-b000-000000000013', '+12025550113'),
  ('00000000-0000-4000-b000-000000000014', '+12025550114');
insert into public.memberships (club_id, profile_id, status, joined_at) values
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-b000-000000000013', 'approved', now()),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000014', 'approved', now());

select throws_ok(
  format($$insert into public.loans (club_id, book_id, lender_id, borrower_id, status)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, 'returned')$$,
    pg_temp.id('d', '1', 1), pg_temp.uid('olive'), pg_temp.uid('milo')),
  '23503', null, 'a borrower from another club is refused');
select throws_ok(
  format($$insert into public.loans (club_id, book_id, lender_id, borrower_id, status)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, 'returned')$$,
    pg_temp.id('d', '1', 1), pg_temp.uid('oscar'), pg_temp.uid('mabel')),
  '23503', null, 'a lender from another club is refused');
select throws_ok(
  format($$insert into public.loans (club_id, book_id, lender_id, borrower_id, status)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, 'returned')$$,
    pg_temp.id('d', '2', 1), pg_temp.uid('olive'), pg_temp.uid('mabel')),
  '23503', null, 'a book from another club is refused');
select throws_ok(
  format($$insert into public.loans (club_id, book_id, lender_id, borrower_id)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L)$$,
    pg_temp.id('d', '1', 1), pg_temp.uid('olive'), pg_temp.uid('nina')),
  '23505', null, 'a second open loan is refused while one awaits the borrower');
select throws_ok(
  format($$insert into public.loans (club_id, book_id, lender_id, borrower_id, status)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, 'active')$$,
    pg_temp.id('d', '1', 2), pg_temp.uid('mabel'), pg_temp.uid('nina')),
  '23505', null, 'a second open loan is refused while one is active');
select throws_ok(
  format($$insert into public.contact_requests (club_id, book_id, requester_id, lender_id)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L)$$,
    pg_temp.id('d', '1', 8), pg_temp.uid('arthur'), pg_temp.uid('mabel')),
  '23505', null, 'a second open request is refused while one is pending');
select throws_ok(
  format($$insert into public.contact_requests (club_id, book_id, requester_id, lender_id)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L)$$,
    pg_temp.id('d', '1', 8), pg_temp.uid('olive'), pg_temp.uid('mabel')),
  '23505', null, 'a second open request is refused while one is accepted');
select lives_ok(
  format($$insert into public.contact_requests (club_id, book_id, requester_id, lender_id, status)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, 'declined')$$,
    pg_temp.id('d', '1', 8), pg_temp.uid('arthur'), pg_temp.uid('mabel')),
  'closed requests can repeat');
delete from public.contact_requests where status = 'declined' and book_id = pg_temp.id('d', '1', 8);
select throws_ok(
  format($$insert into public.loan_extensions (club_id, loan_id, requested_due_on)
    values ('00000000-0000-4000-c000-000000000001', %L, current_date + 20)$$, pg_temp.id('e', '1', 2)),
  '23505', null, 'a loan has one pending extension');
select throws_ok(
  format($$insert into public.keeper_transfers (club_id, book_id, from_id, to_id, created_by)
    values ('00000000-0000-4000-c000-000000000001', %L, %L, %L, %L)$$,
    pg_temp.id('d', '1', 7), pg_temp.uid('mabel'), pg_temp.uid('nina'), pg_temp.uid('olive')),
  '23505', null, 'a book has one pending keeper change');
select throws_ok(
  format($$insert into public.donations (club_id, book_id, donor_id)
    values ('00000000-0000-4000-c000-000000000001', %L, %L)$$,
    pg_temp.id('d', '1', 8), pg_temp.uid('mabel')),
  '23505', null, 'a book has one offer');
select lives_ok(
  $$update public.books set cover_url = 'https://covers.openlibrary.org/b/id/1-M.jpg' where card_no = 1$$,
  'an Open Library cover is allowed');
select lives_ok(
  $$update public.books set cover_url = 'https://books.google.com/books/content?id=a' where card_no = 1$$,
  'a Google Books cover is allowed');
select throws_ok(
  format($$update public.books set cover_url = %L where card_no = 1$$, url), '23514', null, 'refused cover: ' || url)
  from unnest(array[
    'http://books.google.com/books/content?id=a',
    'https://books.google.com.evil.example/a.jpg',
    'https://books.google.com@evil.example/a.jpg',
    'https://evil.example/https://books.google.com/a.jpg',
    'https://openlibrary.org/a.jpg',
    'https://coversXopenlibrary.org/a.jpg',
    'https://books.google.com']) url;
select throws_ok(
  format($$update public.books set keeper_id = %L where id = %L$$, pg_temp.uid('nina'), pg_temp.id('d', '1', 1)),
  '23514', null, 'the owner of a member book keeps it');
select throws_ok(
  format($$update public.books set packed_at = now() where id = %L$$, pg_temp.id('d', '1', 1)),
  '23514', null, 'a listed book cannot be packed');
select throws_ok(
  format($$update public.books set removed_at = now(), packed_at = now() where id = %L$$, pg_temp.id('d', '1', 7)),
  '23514', null, 'a club book cannot be packed');

create function pg_temp.reads(p_who text, p_query text, p_expected text[]) returns setof text language plpgsql as $$
begin
  perform pg_temp.sign_in(p_who);
  return next results_eq(p_query, p_expected, p_who || ': ' || p_query);
  reset role;
end $$;

select pg_temp.reads(who, 'select card_no::text from public.books order by card_no', expected::text[])
  from (values
    ('mabel', '{1,2,3,4,5,7,8}'), ('arthur', '{1,2,3,4,5,7,8}'), ('olive', '{1,2,3,4,5,7,8}'),
    ('nina', '{1,2,3,4,7,8}'), ('milo', '{1,2,3,4,5,7,8}'), ('nico', '{1,2,3,4,7,8}')) v (who, expected);
select pg_temp.reads(who, 'select status::text from public.loans order by 1', expected::text[])
  from (values
    ('arthur', '{active,awaiting_borrower,cancelled,closed,damaged,expired,lost,returned}'),
    ('olive', '{active,awaiting_borrower,cancelled,closed,damaged,expired,lost,returned}'),
    ('mabel', '{active,awaiting_borrower,closed,damaged,expired,lost,returned}'),
    ('nina', '{active,awaiting_borrower,closed,damaged,lost,returned}')) v (who, expected);
select pg_temp.reads(who, 'select note from public.loan_notes order by 1', expected::text[])
  from (values
    ('arthur', '{"Borrower moved away","Coffee on the last chapter","Left on a train"}'),
    ('olive', '{"Borrower moved away","Coffee on the last chapter","Left on a train"}'),
    ('mabel', '{"Borrower moved away","Left on a train"}'),
    ('nina', '{}')) v (who, expected);
select pg_temp.reads(who, 'select status::text from public.loan_extensions', expected::text[])
  from (values ('mabel', '{pending}'), ('arthur', '{pending}'), ('olive', '{pending}'), ('nina', '{}')) v (who, expected);
select pg_temp.reads(who, 'select stars::text from public.reviews', '{4}')
  from unnest(array['mabel', 'arthur', 'olive', 'nina']) who;
select pg_temp.reads(who, 'select status::text from public.contact_requests order by 1', expected::text[])
  from (values
    ('arthur', '{accepted,accepted,cancelled,closed,declined,expired,pending}'),
    ('olive', '{accepted,accepted,cancelled,closed,declined,expired,pending}'),
    ('mabel', '{accepted,accepted,cancelled,closed,expired,pending}'),
    ('nina', '{}')) v (who, expected);
select pg_temp.reads(who, 'select status::text from public.keeper_transfers', '{pending}')
  from unnest(array['mabel', 'arthur', 'olive', 'nina']) who;
select pg_temp.reads(who, 'select status::text from public.donations', expected::text[])
  from (values ('mabel', '{offered}'), ('arthur', '{offered}'), ('olive', '{offered}'), ('nina', '{}')) v (who, expected);
select pg_temp.reads(who, 'select count(*)::text from public.book_alerts', expected::text[])
  from (values ('olive', '{1}'), ('mabel', '{0}'), ('arthur', '{0}'), ('nina', '{0}')) v (who, expected);

update public.keeper_transfers set status = 'completed';
select pg_temp.reads(who, 'select status::text from public.keeper_transfers', expected::text[])
  from (values ('mabel', '{completed}'), ('arthur', '{completed}'), ('olive', '{completed}'), ('nina', '{}')) v (who, expected);
update public.keeper_transfers set status = 'pending';

update public.loans set borrower_id = pg_temp.uid('nina') where id in (pg_temp.id('e', '1', 2), pg_temp.id('e', '1', 5));
select pg_temp.reads('nina', 'select card_no::text from public.books order by card_no', '{1,2,3,4,5,7,8}');
select pg_temp.reads('nina', 'select note from public.loan_notes', '{"Left on a train"}');
select pg_temp.reads('nina', 'select status::text from public.loan_extensions', '{pending}');

create function pg_temp.club_rows(p_club text) returns text language sql as $$
  select string_agg(format('select %L as t from public.%I where club_id = %L', t, t,
      '00000000-0000-4000-c000-00000000000' || p_club), ' union all ')
    from unnest(array['books', 'keeper_transfers', 'donations', 'book_alerts', 'contact_requests',
      'loans', 'loan_notes', 'loan_extensions', 'reviews', 'meetups', 'meetup_guests', 'club_notices']) t
$$;
grant execute on function pg_temp.club_rows(text) to authenticated;

create function pg_temp.reads_nothing(p_who text, p_club text) returns setof text language plpgsql as $$
begin
  perform pg_temp.sign_in(p_who);
  return next is_empty(pg_temp.club_rows(p_club), p_who || ' reads nothing of club ' || p_club);
  reset role;
end $$;

select pg_temp.reads_nothing(who, '1') from unnest(array['milo', 'oscar', 'ada', 'nico']) who;
select pg_temp.reads_nothing(who, '2') from unnest(array['mabel', 'olive', 'arthur', 'nina']) who;

select pg_temp.sign_in('mabel');
select is(public.open_request_count(pg_temp.id('d', '1', 8)), 2, 'open_request_count counts pending and accepted');
select is(public.open_request_count(pg_temp.id('d', '1', 2)), 0, 'open_request_count ignores closed requests');
select throws_ok($$select public.open_request_count(pg_temp.id('d', '2', 8))$$,
  'P0001', 'not_a_member', 'open_request_count refuses another club');
select throws_ok($$select public.open_request_count(gen_random_uuid())$$,
  'P0001', 'not_found', 'open_request_count refuses an unknown book');
select pg_temp.sign_in('nina');
select is(public.open_request_count(pg_temp.id('d', '1', 8)), 2, 'a member counts requests they cannot read');
select pg_temp.sign_in('milo');
select throws_ok($$select public.open_request_count(pg_temp.id('d', '1', 8))$$,
  'P0001', 'not_a_member', 'open_request_count refuses someone from another club');
select pg_temp.sign_in('penny');
select throws_ok($$select public.open_request_count(pg_temp.id('d', '1', 8))$$,
  'P0001', 'not_a_member', 'open_request_count refuses a pending person');
reset role;
select function_returns('public', 'open_request_count', array['uuid'], 'integer',
  'open_request_count returns only a number');

update public.loans set borrower_id = pg_temp.uid('paula') where id = pg_temp.id('e', '1', 3);
update public.contact_requests set requester_id = pg_temp.uid('paula'), status = 'accepted'
 where id = pg_temp.id('f', '1', 4);
select pg_temp.reads_nothing(who, club)
  from unnest(array['penny', 'rex', 'paula']) who, unnest(array['1', '2']) club;
set local role anon;
select throws_ok(format('select * from public.%I', t), '42501', null, 'signed out: ' || t || ' is closed')
  from unnest(array['books', 'keeper_transfers', 'donations', 'book_alerts', 'contact_requests',
    'loans', 'loan_notes', 'loan_extensions', 'reviews', 'meetups', 'meetup_guests', 'club_notices',
    'notifications', 'push_tokens']) t;
reset role;

select pg_temp.reads(who, 'select id::text from public.meetups', array[pg_temp.id('9', club, 1)::text])
  from (values ('mabel', '1'), ('arthur', '1'), ('olive', '1'), ('nina', '1'), ('milo', '2'), ('nico', '2')) v (who, club);
select pg_temp.reads(who, 'select count(*)::text from public.meetup_guests', '{2}')
  from unnest(array['mabel', 'arthur', 'olive', 'nina', 'milo', 'nico']) who;
select pg_temp.reads(who, 'select club_id::text from public.club_notices',
    array['00000000-0000-4000-c000-00000000000' || club])
  from (values ('mabel', '1'), ('arthur', '1'), ('olive', '1'), ('nina', '1'), ('milo', '2'), ('nico', '2')) v (who, club);

select private.notify('00000000-0000-4000-c000-000000000001', pg_temp.uid(who), 'join_rejected', 'Not approved', 'Sorry.')
  from unnest(array['penny', 'rex']) who;
select pg_temp.reads(who, 'select type::text from public.notifications order by 1', expected::text[])
  from (values
    ('penny', '{join_rejected}'), ('rex', '{join_rejected}'), ('paula', '{admin_removed}'),
    ('mabel', '{handover_to_confirm,request_new}'), ('arthur', '{due_soon}'), ('olive', '{meetup_changed}'),
    ('milo', '{handover_to_confirm,request_new}'), ('ada', '{due_soon}'), ('oscar', '{meetup_changed}'),
    ('nina', '{}'), ('nico', '{}')) v (who, expected);
select pg_temp.reads(who, 'select distinct profile_id::text from public.notifications', array[pg_temp.uid(who)::text])
  from unnest(array['mabel', 'arthur', 'olive', 'paula', 'penny', 'rex', 'milo', 'ada', 'oscar']) who;

create function pg_temp.no_tokens(p_who text) returns setof text language plpgsql as $$
begin
  perform pg_temp.sign_in(p_who);
  return next throws_ok('select * from public.push_tokens', '42501', null, p_who || ': push_tokens is closed');
  reset role;
end $$;
select pg_temp.no_tokens(who)
  from unnest(array['penny', 'rex', 'paula', 'mabel', 'nina', 'arthur', 'olive', 'milo']) who;

delete from public.notifications;
delete from public.loan_notes;
delete from public.loan_extensions;
delete from public.reviews;
delete from public.loans;
delete from public.contact_requests;
delete from public.keeper_transfers;

create function pg_temp.sees_number(p_viewer text, p_other text) returns boolean language plpgsql as $$
declare
  other_id uuid := pg_temp.uid(p_other);
  seen boolean;
begin
  perform pg_temp.sign_in(p_viewer);
  seen := exists (select 1 from public.member_contacts where profile_id = other_id);
  reset role;
  return seen;
end $$;

create function pg_temp.pair(a text, b text, expected boolean, label text) returns setof text language plpgsql as $$
begin
  return next is(pg_temp.sees_number(a, b), expected, label || ': ' || a || ' reading ' || b);
  return next is(pg_temp.sees_number(b, a), expected, label || ': ' || b || ' reading ' || a);
end $$;

create function pg_temp.number_cases(a text, b text, club text) returns setof text language plpgsql as $$
declare
  club_id uuid := ('00000000-0000-4000-c000-00000000000' || club)::uuid;
  book uuid := pg_temp.id('d', club, 1);
  s text;
begin
  return query select pg_temp.pair(a, b, false, 'nothing between them');

  insert into public.contact_requests (club_id, book_id, requester_id, lender_id)
  values (club_id, book, pg_temp.uid(a), pg_temp.uid(b));
  return query select pg_temp.pair(a, b, false, 'pending request');
  update public.contact_requests set status = 'accepted';
  return query select pg_temp.pair(a, b, true, 'accepted request');
  update public.contact_requests set expires_at = now();
  return query select pg_temp.pair(a, b, false, 'accepted request at its expiry');
  update public.contact_requests set expires_at = now() - interval '1 second';
  return query select pg_temp.pair(a, b, false, 'accepted request past its expiry');
  update public.contact_requests set expires_at = now() + interval '1 day';
  foreach s in array array['declined', 'cancelled', 'expired', 'closed'] loop
    update public.contact_requests set status = s::public.request_status;
    return query select pg_temp.pair(a, b, false, s || ' request');
  end loop;
  delete from public.contact_requests;

  insert into public.loans (club_id, book_id, lender_id, borrower_id)
  values (club_id, book, pg_temp.uid(a), pg_temp.uid(b));
  foreach s in array array['awaiting_borrower', 'active'] loop
    update public.loans set status = s::public.loan_status;
    return query select pg_temp.pair(a, b, true, s || ' loan');
  end loop;
  foreach s in array array['returned', 'cancelled', 'expired', 'lost', 'damaged', 'closed'] loop
    update public.loans set status = s::public.loan_status;
    return query select pg_temp.pair(a, b, false, s || ' loan');
  end loop;
  delete from public.loans;

  insert into public.keeper_transfers (club_id, book_id, from_id, to_id, created_by)
  values (club_id, book, pg_temp.uid(a), pg_temp.uid(b), pg_temp.uid(a));
  return query select pg_temp.pair(a, b, true, 'pending keeper change');
  foreach s in array array['completed', 'cancelled'] loop
    update public.keeper_transfers set status = s::public.transfer_status;
    return query select pg_temp.pair(a, b, false, s || ' keeper change');
  end loop;
  delete from public.keeper_transfers;
end $$;

select pg_temp.number_cases('nina', 'mabel', '1');
select pg_temp.number_cases('nico', 'milo', '2');

select is(pg_temp.sees_number(viewer, other), expected, viewer || ' reading ' || other)
  from (values
    ('arthur', 'nina', true), ('arthur', 'paula', true), ('olive', 'nina', true),
    ('arthur', 'penny', false), ('arthur', 'rex', false), ('arthur', 'nico', false),
    ('ada', 'nico', true), ('ada', 'pablo', true), ('ada', 'priya', false), ('ada', 'nina', false),
    ('oscar', 'nina', false), ('nina', 'arthur', false), ('nina', 'paula', false),
    ('penny', 'nina', false)) v (viewer, other, expected);

insert into public.contact_requests (club_id, book_id, requester_id, lender_id, status)
values ('00000000-0000-4000-c000-000000000001', pg_temp.id('d', '1', 1), pg_temp.uid('nina'), pg_temp.uid('mabel'), 'accepted');
update public.memberships set status = 'paused' where profile_id = '00000000-0000-4000-b000-000000000013';
select ok(not pg_temp.sees_number('nina', 'mabel'), 'a paused person reads no number from an accepted request');
update public.memberships set status = 'left' where profile_id = '00000000-0000-4000-b000-000000000006';
select ok(not pg_temp.sees_number('arthur', 'paula'), 'an admin loses the number of a person who left');

select * from finish();
rollback;
