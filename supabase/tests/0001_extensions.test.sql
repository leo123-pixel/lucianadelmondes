begin;
create extension if not exists pgtap with schema extensions;

select plan(1);

select ok(
  exists (select 1 from pg_extension where extname = 'btree_gist'),
  'btree_gist is installed'
);

select * from finish();
rollback;
