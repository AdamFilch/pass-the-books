alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;

create schema private;
grant usage on schema private to authenticated;

create type public.membership_role as enum ('owner', 'admin', 'member');
create type public.membership_status as enum ('pending', 'approved', 'rejected', 'paused', 'left');

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text not null,
  join_code text not null unique check (join_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  time_zone text not null,
  borrow_limit smallint not null default 3 check (borrow_limit between 1 and 10),
  admin_limit integer not null default 3,
  member_limit integer not null default 30,
  book_limit integer not null default 100,
  next_card_no integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  username text unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(name) between 1 and 60),
  push_enabled boolean not null default true,
  push_due boolean not null default true,
  push_requests boolean not null default true,
  push_meetups boolean not null default true,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.member_contacts (
  profile_id uuid primary key references public.profiles (id),
  whatsapp_number text not null check (whatsapp_number ~ '^\+[1-9][0-9]{7,14}$'),
  updated_at timestamptz not null default now()
);

create table public.memberships (
  club_id uuid not null references public.clubs (id),
  profile_id uuid not null references public.profiles (id),
  role public.membership_role not null default 'member',
  status public.membership_status not null default 'pending',
  asked_at timestamptz not null default now(),
  joined_at timestamptz,
  decided_by uuid,
  primary key (club_id, profile_id),
  foreign key (club_id, decided_by) references public.memberships (club_id, profile_id),
  constraint owner_is_approved check (role <> 'owner' or status = 'approved')
);

create unique index one_owner_per_club on public.memberships (club_id) where role = 'owner';
create unique index one_club_at_a_time on public.memberships (profile_id)
  where status in ('pending', 'approved', 'paused');
create index memberships_profile_id on public.memberships (profile_id);

create function private.my_profile_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.profiles where auth_user_id = auth.uid()
$$;

create function private.my_clubs() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select club_id from public.memberships
   where profile_id = private.my_profile_id() and status = 'approved'
$$;

create function private.my_admin_clubs() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select club_id from public.memberships
   where profile_id = private.my_profile_id() and status = 'approved' and role in ('owner', 'admin')
$$;

create function private.require_member(p_club_id uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if exists (select 1 from private.my_clubs() c where c = p_club_id) then
    return private.my_profile_id();
  end if;
  raise exception 'not_a_member';
end $$;

create function private.require_admin(p_club_id uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := private.require_member(p_club_id);
begin
  if exists (select 1 from private.my_admin_clubs() c where c = p_club_id) then
    return me;
  end if;
  raise exception 'not_admin';
end $$;

create function private.require_owner(p_club_id uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := private.require_member(p_club_id);
begin
  if exists (
    select 1 from public.memberships m
     where m.club_id = p_club_id and m.profile_id = me and m.role = 'owner'
  ) then
    return me;
  end if;
  raise exception 'not_owner';
end $$;

create function private.club_today(p_club_id uuid) returns date
language sql stable security definer set search_path = '' as $$
  select (now() at time zone time_zone)::date from public.clubs where id = p_club_id
$$;

grant execute on function private.my_profile_id(), private.my_clubs(), private.my_admin_clubs()
  to authenticated;

alter table public.clubs enable row level security;
alter table public.profiles enable row level security;
alter table public.member_contacts enable row level security;
alter table public.memberships enable row level security;

grant select (
  id, name, short_name, time_zone, borrow_limit, admin_limit, member_limit, book_limit,
  next_card_no, created_at
) on public.clubs to authenticated;
grant select (id, username, name, deleted_at) on public.profiles to authenticated;
grant select on public.member_contacts, public.memberships to authenticated;

create policy clubs_read on public.clubs for select to authenticated
using (id in (select private.my_clubs()));

create policy memberships_read on public.memberships for select to authenticated
using (
  profile_id = (select private.my_profile_id())
  or (club_id in (select private.my_clubs()) and status in ('approved', 'paused', 'left'))
  or club_id in (select private.my_admin_clubs())
);

create policy profiles_read on public.profiles for select to authenticated
using (
  id = (select private.my_profile_id())
  or exists (select 1 from public.memberships m where m.profile_id = profiles.id)
);

create policy member_contacts_read on public.member_contacts for select to authenticated
using (profile_id = (select private.my_profile_id()));
