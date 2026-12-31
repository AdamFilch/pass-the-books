begin;
create extension if not exists pgtap with schema extensions;
select plan(35);

create function pg_temp.sign_in(p_username text) returns void language plpgsql as $$
declare
  user_id uuid;
begin
  reset role;
  select auth_user_id into strict user_id from public.profiles where username = p_username;
  perform set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
create function pg_temp.id(p_kind text, p_club text, p_n integer) returns uuid language sql as $$
  select ('00000000-0000-4000-' || p_kind || '000-000000000' || p_club || lpad(p_n::text, 2, '0'))::uuid
$$;
create function pg_temp.uid(p_username text) returns uuid language sql security definer as $$
  select id from public.profiles where username = p_username
$$;
grant execute on function pg_temp.sign_in(text), pg_temp.id(text, text, integer), pg_temp.uid(text)
  to authenticated, anon;

create function pg_temp.tell(p_who text, p_key text) returns void language sql as $$
  select private.notify('00000000-0000-4000-c000-000000000001', pg_temp.uid(p_who), 'due_today',
    'Due today', 'Return it today.', p_dedupe_key => p_key)
$$;

select private.notify('00000000-0000-4000-c000-000000000001', pg_temp.uid('mabel'), 'loan_closed',
  'Loan closed', 'An admin closed it.', pg_temp.uid('arthur'), pg_temp.id('d', '1', 2), pg_temp.id('e', '1', 2),
  pg_temp.id('9', '1', 1), 'all-fields');
select results_eq(
  $$select type::text, title, body, actor_id, book_id, loan_id, meetup_id, read_at
      from public.notifications where dedupe_key = 'all-fields'$$,
  $$values ('loan_closed', 'Loan closed', 'An admin closed it.', pg_temp.uid('arthur'), pg_temp.id('d', '1', 2),
    pg_temp.id('e', '1', 2), pg_temp.id('9', '1', 1), null::timestamptz)$$,
  'notify stores what it is given');

select pg_temp.tell('mabel', 'once');
select lives_ok($$select pg_temp.tell('mabel', 'once')$$, 'a repeated dedupe_key raises no error');
select is((select count(*) from public.notifications where dedupe_key = 'once'), 1::bigint,
  'a repeated dedupe_key is not stored');
select pg_temp.tell('arthur', 'once');
select is((select count(*) from public.notifications where dedupe_key = 'once'), 2::bigint,
  'another person can have the same dedupe_key');
select pg_temp.tell('mabel', null);
select pg_temp.tell('mabel', null);
select is((select count(*) from public.notifications where type = 'due_today' and dedupe_key is null), 2::bigint,
  'without a dedupe_key nothing is dropped');
select throws_ok($$select pg_temp.tell('milo', null)$$, '23503', null,
  'nobody is notified in a club they do not belong to');

select pg_temp.sign_in('mabel');
select throws_ok(
  $$select private.notify('00000000-0000-4000-c000-000000000001', pg_temp.uid('mabel'), 'due_today', 'a', 'b')$$,
  '42501', null, 'the app cannot call notify');

select lives_ok($$select public.read_notification(pg_temp.id('8', '1', 1))$$, 'the receiver reads a notification');
reset role;
select isnt((select read_at from public.notifications where id = pg_temp.id('8', '1', 1)), null,
  'read_at is set');
update public.notifications set read_at = '2020-01-01Z' where id = pg_temp.id('8', '1', 1);
select pg_temp.sign_in('mabel');
select lives_ok($$select public.read_notification(pg_temp.id('8', '1', 1))$$, 'reading again is accepted');
reset role;
select is((select read_at from public.notifications where id = pg_temp.id('8', '1', 1)), '2020-01-01Z'::timestamptz,
  'read_at is set only once');

create function pg_temp.refused(p_who text, p_id uuid, p_label text) returns setof text language plpgsql as $$
begin
  perform pg_temp.sign_in(p_who);
  return next throws_ok(format('select public.read_notification(%L)', p_id), 'P0001', 'not_found', p_label);
  reset role;
end $$;
select pg_temp.refused('arthur', pg_temp.id('8', '1', 2), 'an admin cannot read a member''s notification');
select pg_temp.refused('milo', pg_temp.id('8', '1', 2), 'another club cannot read it');
select pg_temp.refused('mabel', gen_random_uuid(), 'an unknown notification is refused');
select is((select read_at from public.notifications where id = pg_temp.id('8', '1', 2)), null,
  'a refused read changes nothing');
select pg_temp.sign_in('paula');
select lives_ok($$select public.read_notification(pg_temp.id('8', '1', 5))$$, 'a paused person reads their own');

select pg_temp.sign_in('penny');
select public.save_notification_settings(false, true, false, true);
reset role;
select results_eq(
  $$select username from public.profiles
     where (push_enabled, push_due, push_requests, push_meetups) = (false, true, false, true)$$,
  array['penny'], 'the four switches are saved for the caller only');

select pg_temp.sign_in('mabel');
select public.register_push_token('phone-1');
reset role;
select results_eq('select token, profile_id from public.push_tokens',
  $$values ('phone-1', pg_temp.uid('mabel'))$$, 'a token is registered to the caller');
update public.push_tokens set last_seen_at = '2020-01-01Z';
select pg_temp.sign_in('mabel');
select public.register_push_token('phone-1');
reset role;
select is((select last_seen_at from public.push_tokens), now(), 'registering again updates last_seen_at');
select pg_temp.sign_in('milo');
select public.register_push_token('phone-1');
reset role;
select results_eq('select token, profile_id from public.push_tokens',
  $$values ('phone-1', pg_temp.uid('milo'))$$, 'a known token moves to the new account');

select pg_temp.sign_in('mabel');
select lives_ok($$select public.remove_push_token('phone-1')$$, 'removing another person''s token is accepted');
reset role;
select is((select count(*) from public.push_tokens), 1::bigint, 'but removes nothing');
select pg_temp.sign_in('milo');
select public.remove_push_token('phone-1');
reset role;
select is_empty('select token from public.push_tokens', 'a person removes their own token');

select pg_temp.sign_in('milo');
select public.register_push_token('phone-1');
reset role;
insert into auth.users (id, email) values ('00000000-0000-4000-a000-000000000099', 'new@example.com');
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-4000-a000-000000000099", "role": "authenticated"}', true);
set local role authenticated;
select lives_ok($$select public.register_push_token('phone-1')$$, 'a phone can register before its account has a profile');
reset role;
select is_empty('select token from public.push_tokens', 'and then stops belonging to the old account');

select pg_temp.sign_in('mabel');
select throws_ok('select * from public.push_tokens', '42501', null, 'push_tokens cannot be read');

set local role anon;
select throws_ok(call, '42501', null, 'signed out: ' || call)
  from unnest(array[
    'select public.read_notification(gen_random_uuid())',
    'select public.save_notification_settings(true, true, true, true)',
    $$select public.register_push_token('phone-2')$$,
    $$select public.remove_push_token('phone-2')$$]) call;
reset role;

delete from public.meetups where id = pg_temp.id('9', '1', 1);
select results_eq(
  $$select count(*), count(meetup_id) from public.notifications
     where dedupe_key = 'all-fields' or id = pg_temp.id('8', '1', 4)$$,
  $$values (2::bigint, 0::bigint)$$,
  'deleting a meetup keeps its notifications, without the meetup');
select is_empty($$select 1 from public.meetup_guests where meetup_id = pg_temp.id('9', '1', 1)$$,
  'deleting a meetup removes its guests');

select throws_ok(
  $$insert into public.club_notices (club_id, message, posted_by)
    values ('00000000-0000-4000-c000-000000000001', 'Another one', pg_temp.uid('olive'))$$,
  '23505', null, 'a club has one notice');
select throws_ok($$update public.club_notices set message = repeat('a', 281)$$, '23514', null,
  'a notice has at most 280 characters');

select private.notify('00000000-0000-4000-c000-000000000001', pg_temp.uid('olive'), 'join_asked', 'a', 'b',
  pg_temp.uid('penny'), p_dedupe_key => 'asked');
delete from public.notifications where profile_id = pg_temp.uid('penny');
delete from public.memberships where profile_id = pg_temp.uid('penny');
select results_eq($$select actor_id from public.notifications where dedupe_key = 'asked'$$,
  $$values (null::uuid)$$, 'withdrawing a join request keeps the admins'' notification');

select * from finish();
rollback;
