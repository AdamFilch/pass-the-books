create type public.book_genre as enum (
  'Fiction', 'Fantasy and Sci-Fi', 'Mystery and Thriller', 'Romance', 'Biography', 'History',
  'Self-Help', 'Business', 'Children and Young Adult', 'Comics', 'Religion', 'Other'
);
create type public.transfer_status as enum ('pending', 'completed', 'cancelled');
create type public.donation_status as enum ('offered', 'accepted', 'declined', 'withdrawn');
create type public.request_status as enum ('pending', 'accepted', 'declined', 'cancelled', 'expired', 'closed');
create type public.loan_status as enum (
  'awaiting_borrower', 'active', 'returned', 'cancelled', 'expired', 'lost', 'damaged', 'closed'
);
create type public.extension_status as enum ('pending', 'approved', 'declined', 'cancelled');

create table public.books (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  card_no integer not null,
  title text not null check (char_length(title) between 1 and 200),
  author text not null check (char_length(author) between 1 and 120),
  genre public.book_genre not null,
  language text not null,
  loan_days smallint not null default 14 check (loan_days between 1 and 90),
  cover_url text check (cover_url ~ '^https://(covers\.openlibrary\.org|books\.google\.com)/'),
  cloth smallint not null check (cloth between 0 and 3),
  owner_id uuid,
  keeper_id uuid not null,
  added_at timestamptz not null default now(),
  lost_at timestamptz,
  removed_at timestamptz,
  packed_at timestamptz,
  unique (id, club_id),
  unique (club_id, card_no),
  foreign key (club_id, owner_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, keeper_id) references public.memberships (club_id, profile_id),
  constraint owner_keeps_own_book check (owner_id is null or owner_id = keeper_id),
  constraint packed_is_removed_member_book
    check (packed_at is null or (removed_at is not null and owner_id is not null))
);

create table public.keeper_transfers (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  book_id uuid not null,
  from_id uuid not null,
  to_id uuid not null,
  from_confirmed_at timestamptz,
  to_confirmed_at timestamptz,
  status public.transfer_status not null default 'pending',
  created_by uuid not null,
  admin_reason text,
  created_at timestamptz not null default now(),
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (club_id, from_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, to_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, created_by) references public.memberships (club_id, profile_id)
);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  book_id uuid not null,
  donor_id uuid not null,
  status public.donation_status not null default 'offered',
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (club_id, donor_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, reviewed_by) references public.memberships (club_id, profile_id)
);

create table public.book_alerts (
  club_id uuid not null,
  book_id uuid not null,
  profile_id uuid not null,
  primary key (book_id, profile_id),
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (club_id, profile_id) references public.memberships (club_id, profile_id)
);

create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  book_id uuid not null,
  requester_id uuid not null,
  lender_id uuid not null,
  status public.request_status not null default 'pending',
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  expires_at timestamptz not null default now() + interval '7 days',
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (club_id, requester_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, lender_id) references public.memberships (club_id, profile_id)
);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  book_id uuid not null,
  lender_id uuid not null,
  borrower_id uuid not null,
  status public.loan_status not null default 'awaiting_borrower',
  created_at timestamptz not null default now(),
  handed_over_at timestamptz,
  due_on date,
  borrower_returned_at timestamptz,
  closed_at timestamptz,
  closed_by uuid,
  unique (id, club_id),
  foreign key (book_id, club_id) references public.books (id, club_id),
  foreign key (club_id, lender_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, borrower_id) references public.memberships (club_id, profile_id),
  foreign key (club_id, closed_by) references public.memberships (club_id, profile_id)
);

create table public.loan_notes (
  loan_id uuid primary key,
  club_id uuid not null,
  note text not null,
  author_id uuid not null,
  created_at timestamptz not null default now(),
  foreign key (loan_id, club_id) references public.loans (id, club_id),
  foreign key (club_id, author_id) references public.memberships (club_id, profile_id)
);

create table public.loan_extensions (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  loan_id uuid not null,
  requested_due_on date not null,
  status public.extension_status not null default 'pending',
  created_at timestamptz not null default now(),
  foreign key (loan_id, club_id) references public.loans (id, club_id)
);

create table public.reviews (
  loan_id uuid primary key,
  club_id uuid not null,
  stars smallint not null check (stars between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (loan_id, club_id) references public.loans (id, club_id)
);

create unique index one_open_loan_per_book on public.loans (book_id)
  where status in ('awaiting_borrower', 'active');
create index open_loans_borrower_id on public.loans (borrower_id)
  where status in ('awaiting_borrower', 'active');
create unique index one_open_request_per_person on public.contact_requests (book_id, requester_id)
  where status in ('pending', 'accepted');
create unique index one_pending_extension_per_loan on public.loan_extensions (loan_id)
  where status = 'pending';
create unique index one_pending_transfer_per_book on public.keeper_transfers (book_id)
  where status = 'pending';
create unique index one_offer_per_book on public.donations (book_id) where status = 'offered';

create function private.can_see_number(p_profile_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
     where m.profile_id = p_profile_id and m.status in ('approved', 'paused')
       and m.club_id in (select private.my_admin_clubs())
  ) or exists (
    select 1 from public.contact_requests r
     where r.club_id in (select private.my_clubs())
       and r.status = 'accepted' and r.expires_at > now()
       and (r.requester_id, r.lender_id) in (
         (private.my_profile_id(), p_profile_id), (p_profile_id, private.my_profile_id()))
  ) or exists (
    select 1 from public.loans l
     where l.club_id in (select private.my_clubs())
       and l.status in ('awaiting_borrower', 'active')
       and (l.lender_id, l.borrower_id) in (
         (private.my_profile_id(), p_profile_id), (p_profile_id, private.my_profile_id()))
  ) or exists (
    select 1 from public.keeper_transfers t
     where t.club_id in (select private.my_clubs())
       and t.status = 'pending'
       and (t.from_id, t.to_id) in (
         (private.my_profile_id(), p_profile_id), (p_profile_id, private.my_profile_id()))
  )
$$;

create function public.open_request_count(p_book_id uuid) returns integer
language plpgsql stable security definer set search_path = '' as $$
declare
  book_club uuid;
begin
  select club_id into book_club from public.books where id = p_book_id;
  if not found then
    raise exception 'not_found';
  end if;
  perform private.require_member(book_club);
  return (
    select count(*) from public.contact_requests r
     where r.book_id = p_book_id and r.status in ('pending', 'accepted')
  );
end $$;

grant execute on function private.can_see_number(uuid), public.open_request_count(uuid) to authenticated;

alter table public.books enable row level security;
alter table public.keeper_transfers enable row level security;
alter table public.donations enable row level security;
alter table public.book_alerts enable row level security;
alter table public.contact_requests enable row level security;
alter table public.loans enable row level security;
alter table public.loan_notes enable row level security;
alter table public.loan_extensions enable row level security;
alter table public.reviews enable row level security;

grant select on
  public.books, public.keeper_transfers, public.donations, public.book_alerts,
  public.contact_requests, public.loans, public.loan_notes, public.loan_extensions, public.reviews
to authenticated;

create policy books_read on public.books for select to authenticated
using (
  removed_at is null
  and club_id in (select private.my_clubs())
  and (
    lost_at is null
    or keeper_id = (select private.my_profile_id())
    or club_id in (select private.my_admin_clubs())
    or exists (
      select 1 from public.loans l
      where l.book_id = books.id and l.status = 'lost'
        and l.borrower_id = (select private.my_profile_id())
    )
  )
);

create policy keeper_transfers_read on public.keeper_transfers for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    status = 'pending'
    or (select private.my_profile_id()) in (from_id, to_id)
    or club_id in (select private.my_admin_clubs())
  )
);

create policy donations_read on public.donations for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    donor_id = (select private.my_profile_id())
    or club_id in (select private.my_admin_clubs())
  )
);

create policy book_alerts_read on public.book_alerts for select to authenticated
using (
  club_id in (select private.my_clubs())
  and profile_id = (select private.my_profile_id())
);

create policy contact_requests_read on public.contact_requests for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    (select private.my_profile_id()) in (requester_id, lender_id)
    or club_id in (select private.my_admin_clubs())
  )
);

create policy loans_read on public.loans for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    status not in ('cancelled', 'expired')
    or (select private.my_profile_id()) in (lender_id, borrower_id)
    or club_id in (select private.my_admin_clubs())
  )
);

create policy loan_notes_read on public.loan_notes for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    club_id in (select private.my_admin_clubs())
    or exists (
      select 1 from public.loans l
      where l.id = loan_notes.loan_id
        and (select private.my_profile_id()) in (l.lender_id, l.borrower_id)
    )
  )
);

create policy loan_extensions_read on public.loan_extensions for select to authenticated
using (
  club_id in (select private.my_clubs())
  and (
    club_id in (select private.my_admin_clubs())
    or exists (
      select 1 from public.loans l
      where l.id = loan_extensions.loan_id
        and (select private.my_profile_id()) in (l.lender_id, l.borrower_id)
    )
  )
);

create policy reviews_read on public.reviews for select to authenticated
using (club_id in (select private.my_clubs()));

drop policy member_contacts_read on public.member_contacts;
create policy member_contacts_read on public.member_contacts for select to authenticated
using (
  profile_id = (select private.my_profile_id())
  or private.can_see_number(profile_id)
);
