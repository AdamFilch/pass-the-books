begin;
create extension if not exists pgtap with schema extensions;
select plan(52);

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
  'select whatsapp_number from public.member_contacts', array['+12025550103'],
  'member_contacts: a member reads only their own number');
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
  'select whatsapp_number from public.member_contacts', array['+12025550102'],
  'member_contacts: an admin reads only their own number for now');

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
  'select whatsapp_number from public.member_contacts', array['+12025550101'],
  'member_contacts: the owner reads only their own number for now');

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

select * from finish();
rollback;
