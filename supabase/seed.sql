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
