-- Family paths on content (migration 20261220000100_family_paths).
-- Run with: npm run db:test. Everything runs in one transaction and is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

-- ---------------------------------------------------------------- helpers
create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.mk_user(p_email text) returns uuid language plpgsql as $$
declare v uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', v, 'authenticated', 'authenticated', p_email, '',
          now(), '{}', '{}', now(), now());
  return v;
end $$;

create table tests.who (name text primary key, id uuid, email text);
grant select on tests.who to anon, authenticated;

insert into tests.who values
  ('editor', tests.mk_user('paths-editor@test.local'), 'paths-editor@test.local'),
  ('member', tests.mk_user('paths-member@test.local'), 'paths-member@test.local');
insert into public.admin_roles (user_id, role) select id, 'editor' from tests.who where name = 'editor';

create function tests.become(p_name text) returns void language plpgsql as $$
declare r record;
begin
  reset role;
  select * into r from tests.who where name = p_name;
  perform set_config('request.jwt.claims',
    json_build_object('sub', r.id, 'role', 'authenticated', 'email', r.email)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

create function tests.become_anon() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('role', 'anon', true);
end $$;

-- ---------------------------------------------------------------- the column and the mapping
select has_column('public', 'content_items', 'paths', 'content items have family paths');
select is(private.default_paths('music'), array['music'], 'music items start on the music path');
select is(private.default_paths('family'), array['family'], 'family items start on the family path');
select is(private.default_paths('voice'), '{}'::text[], 'voice items start untagged');
select ok(not has_function_privilege('authenticated', 'private.default_paths(text)', 'execute'),
          'members cannot call the mapping directly');
select ok(not has_function_privilege('anon', 'private.content_items_default_paths()', 'execute'),
          'visitors cannot call the trigger function');

-- ---------------------------------------------------------------- seeded content
select is((select count(*)::int from public.content_items where category = 'story' and paths <> array['stories']), 0,
          'every story is on the stories path');
select is((select count(*)::int from public.content_items
            where category in ('voice', 'learn', 'reflect') and cardinality(paths) > 0), 0,
          'voice, learn and reflect items are untagged');

-- ---------------------------------------------------------------- editors
select tests.become('editor');
select lives_ok($$ insert into public.content_items (slug, kind, category) values ('paths-new-song', 'activity', 'music') $$,
                'an editor adds an item');
select is((select paths from public.content_items where slug = 'paths-new-song'), array['music'],
          'a new item starts on its category''s path');
insert into public.content_items (slug, kind, category, paths)
  values ('paths-walk-story', 'story', 'story', array['nature', 'languages']);
select is((select paths from public.content_items where slug = 'paths-walk-story'), array['nature', 'languages'],
          'paths chosen on insert are kept');
select lives_ok($$ update public.content_items set paths = array['music', 'languages'] where slug = 'paths-new-song' $$,
                'an editor retags an item');
select is((select paths from public.content_items where slug = 'paths-new-song'), array['music', 'languages'],
          'the new tags are saved');
select throws_ok($$ update public.content_items set paths = array['maths'] where slug = 'paths-new-song' $$,
                 '23514', null, 'an unknown path is rejected');

-- ---------------------------------------------------------------- members and visitors
select tests.become('member');
select lives_ok($$ select public.create_family() $$, 'a member starts a family');
select is((select count(*)::int from public.content_items where slug = 'sing-a-song'), 1,
          'a member can read a published item');
update public.content_items set paths = array['nature'] where slug = 'sing-a-song';
reset role;
select is((select paths from public.content_items where slug = 'sing-a-song'), array['music'],
          'a member cannot retag it');

select tests.become_anon();
select is((select paths from public.content_items where slug = 'first-story'), array['stories'],
          'visitors see the paths of a published sample');

select * from finish();
rollback;
