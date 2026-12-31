create type public.notification_type as enum (
  'join_asked', 'join_approved', 'join_rejected', 'admin_given', 'admin_removed', 'owner_given',
  'request_new', 'request_reminder', 'request_accepted', 'request_declined', 'request_closed',
  'request_expired', 'handover_to_confirm', 'handover_reminder', 'handover_confirmed',
  'handover_refused', 'handover_expired', 'due_soon', 'due_today', 'overdue', 'extension_asked',
  'extension_approved', 'extension_declined', 'return_said', 'return_confirmed', 'loan_lost',
  'loan_damaged', 'loan_closed', 'book_back', 'keeper_change', 'offer_new', 'offer_accepted',
  'offer_declined', 'meetup_changed', 'meetup_cancelled'
);

create table public.meetups (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  host_id uuid not null,
  title text not null,
  place text not null,
  meets_on date not null,
  meets_at time not null,
  note text,
  created_at timestamptz not null default now(),
  unique (id, club_id),
  foreign key (club_id, host_id) references public.memberships (club_id, profile_id)
);

create table public.meetup_guests (
  club_id uuid not null,
  meetup_id uuid not null,
  profile_id uuid not null,
  primary key (meetup_id, profile_id),
  foreign key (meetup_id, club_id) references public.meetups (id, club_id) on delete cascade,
  foreign key (club_id, profile_id) references public.memberships (club_id, profile_id)
);

create table public.club_notices (
  club_id uuid primary key references public.clubs (id),
  message text not null check (char_length(message) between 1 and 280),
  posted_by uuid not null,
  posted_at timestamptz not null default now(),
  foreign key (club_id, posted_by) references public.memberships (club_id, profile_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  profile_id uuid not null,
  type public.notification_type not null,
  title text not null,
  body text not null,
  actor_id uuid,
  book_id uuid,
  loan_id uuid,
  meetup_id uuid,
  dedupe_key text,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (profile_id, dedupe_key),
  foreign key (club_id, profile_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, actor_id) references public.memberships (club_id, profile_id)
    on delete set null (actor_id),
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (loan_id, club_id) references public.loans (id, club_id),
  foreign key (meetup_id, club_id) references public.meetups (id, club_id)
    on delete set null (meetup_id)
);

create index notifications_newest_first on public.notifications (profile_id, created_at desc);

create table public.push_tokens (
  token text primary key,
  profile_id uuid not null references public.profiles (id),
  last_seen_at timestamptz not null default now()
);

create function private.notify(
  p_club_id uuid,
  p_profile_id uuid,
  p_type public.notification_type,
  p_title text,
  p_body text,
  p_actor_id uuid default null,
  p_book_id uuid default null,
  p_loan_id uuid default null,
  p_meetup_id uuid default null,
  p_dedupe_key text default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (
    club_id, profile_id, type, title, body, actor_id, book_id, loan_id, meetup_id, dedupe_key
  )
  values (
    p_club_id, p_profile_id, p_type, p_title, p_body, p_actor_id, p_book_id, p_loan_id, p_meetup_id,
    p_dedupe_key
  )
  on conflict (profile_id, dedupe_key) do nothing
$$;

create function public.read_notification(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.my_profile_id();
begin
  update public.notifications
     set read_at = coalesce(read_at, now())
   where id = p_id and profile_id = me;
  if not found then
    raise exception 'not_found';
  end if;
end $$;

create function public.save_notification_settings(
  p_push boolean, p_due boolean, p_requests boolean, p_meetups boolean
) returns void
language sql security definer set search_path = '' as $$
  update public.profiles
     set push_enabled = p_push, push_due = p_due, push_requests = p_requests, push_meetups = p_meetups
   where id = private.my_profile_id()
$$;

create function public.register_push_token(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and private.my_profile_id() is null;
  insert into public.push_tokens (token, profile_id)
  select p_token, private.my_profile_id()
   where private.my_profile_id() is not null
  on conflict (token) do update set profile_id = excluded.profile_id, last_seen_at = now();
$$;

create function public.remove_push_token(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and profile_id = private.my_profile_id()
$$;

grant execute on function
  public.read_notification(uuid),
  public.save_notification_settings(boolean, boolean, boolean, boolean),
  public.register_push_token(text),
  public.remove_push_token(text)
to authenticated;

alter table public.meetups enable row level security;
alter table public.meetup_guests enable row level security;
alter table public.club_notices enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;

grant select on
  public.meetups, public.meetup_guests, public.club_notices, public.notifications
to authenticated;

create policy meetups_read on public.meetups for select to authenticated
using (club_id in (select private.my_clubs()));

create policy meetup_guests_read on public.meetup_guests for select to authenticated
using (club_id in (select private.my_clubs()));

create policy club_notices_read on public.club_notices for select to authenticated
using (club_id in (select private.my_clubs()));

create policy notifications_read on public.notifications for select to authenticated
using (profile_id = (select private.my_profile_id()));
