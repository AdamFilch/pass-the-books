begin;
create extension if not exists pgtap with schema extensions;
select plan(1);

select is_empty(
  $$select c.conrelid::regclass, c.conname
      from pg_constraint c
      join pg_attribute own on own.attrelid = c.conrelid and own.attname = 'club_id' and not own.attisdropped
     where c.contype = 'f' and c.connamespace = 'public'::regnamespace
       and (c.confrelid = 'public.profiles'::regclass or exists (
         select 1 from pg_attribute target
          where target.attrelid = c.confrelid and target.attname = 'club_id' and not target.attisdropped))
       and own.attnum <> all (c.conkey)
       and not (c.conrelid = 'public.memberships'::regclass and c.conkey = array[(
         select attnum from pg_attribute where attrelid = c.conrelid and attname = 'profile_id')])$$,
  'every link between club-owned rows includes club_id');

select * from finish();
rollback;
