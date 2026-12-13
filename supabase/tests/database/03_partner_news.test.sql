-- "New from your partner" (migration 20261213000100_partner_news).
-- Run with: npm run db:test. Everything runs in one transaction and is rolled back.
-- now() is fixed for the whole transaction, so "older" times are set by hand below.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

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
create table tests.vals (k text primary key, v text);
grant select on tests.who to anon, authenticated;
grant select, insert, update on tests.vals to anon, authenticated;

insert into tests.who values
  ('owner',   tests.mk_user('news-owner@test.local'),   'news-owner@test.local'),
  ('partner', tests.mk_user('news-partner@test.local'), 'news-partner@test.local');
insert into public.pilot_admissions (email) values ('news-owner@test.local');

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

create function tests.val(p_k text) returns text language sql as $$ select v from tests.vals where k = p_k $$;
create function tests.memory(p_title text) returns uuid language sql as $$
  select id from public.memories where title = p_title $$;
create function tests.shared_at(p_title text) returns timestamptz language sql security definer as $$
  select shared_at from public.memories where title = p_title $$;
create function tests.seen_at(p_name text) returns timestamptz language sql security definer as $$
  select p.memories_seen_at from public.profiles p join tests.who w on w.id = p.user_id where w.name = p_name $$;

-- ---------------------------------------------------------------- setup: owner and partner
select tests.become('owner');
select public.create_family();
insert into tests.vals select 'token', token from public.create_invitation();
select tests.become('partner');
select public.accept_invitation(tests.val('token'));

-- ---------------------------------------------------------------- shared_at follows sharing
select tests.become('owner');
select public.create_text_memory('o-shared', 'Hello.', 'shared', null);
select public.create_text_memory('o-private', 'Just mine.', 'private', null);

select is(tests.shared_at('o-shared'), now(), 'a memory saved as shared records when it was shared');
select is(tests.shared_at('o-private'), null, 'a private memory has no shared time');

select tests.become('partner');
select is((select count(*)::int from public.memories where shared_at is not null), 1,
          'the partner can read when a shared memory was shared');

-- Pretend o-shared was shared last week and o-private was written last week. The trigger
-- guards shared_at even from superusers, so it is switched off for this setup only.
reset role;
set local session_replication_role = replica;
update public.memories set shared_at = now() - interval '7 days' where title = 'o-shared';
update public.memories set created_at = now() - interval '7 days' where title = 'o-private';
set local session_replication_role = origin;

select tests.become('owner');
update public.memories set title = 'o-shared', body = 'Hello again.' where id = tests.memory('o-shared');
select is(tests.shared_at('o-shared'), now() - interval '7 days', 'editing a shared memory is not news');

update public.memories set visibility = 'shared' where id = tests.memory('o-private');
select is(tests.shared_at('o-private'), now(),
          'sharing an older memory counts from the moment it is shared, not when it was written');

update public.memories set visibility = 'private' where id = tests.memory('o-shared');
select is(tests.shared_at('o-shared'), null, 'making a memory private clears its shared time');

-- ---------------------------------------------------------------- clients cannot forge times
select throws_ok($$ update public.memories set shared_at = now() + interval '1 day' where title = 'o-private' $$,
                 '42501', null, 'a member cannot set shared_at directly');
select throws_ok($$ update public.profiles set memories_seen_at = now() + interval '1 day' $$,
                 '42501', null, 'a member cannot set memories_seen_at directly');

-- ---------------------------------------------------------------- mark_memories_seen
reset role;
update public.profiles set memories_seen_at = '2000-01-01' where user_id in (select id from tests.who);

select tests.become('partner');
select is(public.mark_memories_seen(), now(), 'mark_memories_seen returns the server time');
select is(tests.seen_at('partner'), now(), 'it updates the caller''s own profile');
select is(tests.seen_at('owner'), '2000-01-01'::timestamptz, 'and nobody else''s');

select tests.become_anon();
select throws_ok($$ select public.mark_memories_seen() $$, '42501', null, 'signed-out visitors cannot call it');

-- ---------------------------------------------------------------- partner removal
select tests.become('partner');
select public.create_text_memory('p-shared', 'From me.', 'shared', null);
select isnt(tests.shared_at('p-shared'), null, 'the partner''s shared memory has a shared time');

select tests.become('owner');
select public.revoke_partner();
select is(tests.shared_at('p-shared'), null,
          'when a partner is removed their memories turn private and stop being news');

-- New profiles (created by the sign-up trigger) start "seen" now, so a new member is not
-- shown old memories as news.
reset role;
insert into tests.who values ('late', tests.mk_user('news-late@test.local'), 'news-late@test.local');
select is(tests.seen_at('late'), now(), 'a new profile starts with nothing unseen');

select * from finish();
rollback;
