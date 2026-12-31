begin;

with club as (
  select id, next_card_no from public.clubs where id = '00000000-0000-4000-c000-000000000001' for update
), people as (
  select array_agg(profile_id order by profile_id) as ids
    from public.memberships
   where club_id = (select id from club) and status = 'approved'
)
insert into public.books (
  club_id, card_no, title, author, genre, language, cloth, owner_id, keeper_id
)
select
  club.id, club.next_card_no + n - 1,
  'Measured Book ' || lpad(n::text, 3, '0'),
  'Author ' || (n % 60 + 1),
  (enum_range(null::public.book_genre))[n % 12 + 1],
  (array['English', 'Malay', 'Chinese', 'Tamil'])[n % 4 + 1],
  n % 4,
  people.ids[n % cardinality(people.ids) + 1],
  people.ids[n % cardinality(people.ids) + 1]
from club, people, generate_series(1, 500) n;

update public.clubs
   set next_card_no = next_card_no + 500, book_limit = book_limit + 500
 where id = '00000000-0000-4000-c000-000000000001';

commit;
