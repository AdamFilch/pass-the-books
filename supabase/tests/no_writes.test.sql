begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

select is_empty(
  $$select r, c.relname, p
      from pg_class c, unnest(array['anon', 'authenticated']) r, unnest(array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) p
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')
       and (has_table_privilege(r, c.oid, p)
         or (p in ('INSERT', 'UPDATE') and has_any_column_privilege(r, c.oid, p)))$$,
  'no role of the API can write any table');
select is_empty(
  $$select c.relname from pg_class c
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')
       and (has_table_privilege('anon', c.oid, 'SELECT') or has_any_column_privilege('anon', c.oid, 'SELECT'))$$,
  'anon can read nothing');
select is_empty(
  $$select p.oid::regprocedure from pg_proc p
     where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace)
       and has_function_privilege('anon', p.oid, 'EXECUTE')$$,
  'anon can call nothing');
select is_empty(
  $$select c.relname from pg_class c
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity$$,
  'every table has row level security');

create table public.later_table (id integer);
create function public.later_function() returns void language sql as '';
select ok(
  not has_table_privilege('authenticated', 'public.later_table', 'SELECT, INSERT, UPDATE, DELETE')
    and not has_table_privilege('anon', 'public.later_table', 'SELECT, INSERT, UPDATE, DELETE'),
  'a new table is closed until granted');
select ok(
  not has_function_privilege('authenticated', 'public.later_function()', 'EXECUTE')
    and not has_function_privilege('anon', 'public.later_function()', 'EXECUTE'),
  'a new function is closed until granted');

select * from finish();
rollback;
