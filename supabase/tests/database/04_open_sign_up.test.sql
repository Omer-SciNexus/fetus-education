-- Open sign-up (migration 20261216000100_open_sign_up).
-- Run with: npm run db:test. Everything runs in one transaction and is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

-- ---------------------------------------------------------------- helpers
create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.mk_user(p_email text, p_confirmed boolean default true) returns uuid language plpgsql as $$
declare v uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', v, 'authenticated', 'authenticated', p_email, '',
          case when p_confirmed then now() end, '{}', '{}', now(), now());
  return v;
end $$;

create table tests.who (name text primary key, id uuid, email text);
grant select on tests.who to anon, authenticated;

insert into tests.who values
  ('newcomer',    tests.mk_user('open-newcomer@test.local'),           'open-newcomer@test.local'),
  ('unconfirmed', tests.mk_user('open-unconfirmed@test.local', false), 'open-unconfirmed@test.local'),
  ('listed',      tests.mk_user('open-listed@test.local'),             'open-listed@test.local'),
  ('unlisted',    tests.mk_user('open-unlisted@test.local'),           'open-unlisted@test.local'),
  ('late',        tests.mk_user('open-late@test.local'),               'open-late@test.local');
insert into public.pilot_admissions (email) values ('open-listed@test.local');

create function tests.become(p_name text) returns void language plpgsql as $$
declare r record;
begin
  reset role;
  select * into r from tests.who where name = p_name;
  perform set_config('request.jwt.claims',
    json_build_object('sub', r.id, 'role', 'authenticated', 'email', r.email)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- ---------------------------------------------------------------- settings
select is((select value from private.limits where key = 'require_admission'), 0::bigint, 'sign-up is open by default');
select is((select value from private.limits where key = 'max_families'), 50::bigint, 'the family limit is 50');
select ok(not has_function_privilege('authenticated', 'private.may_start_family(text)', 'execute'),
          'members cannot ask whether an email is on the list');
select ok(not has_function_privilege('anon', 'private.may_start_family(text)', 'execute'),
          'visitors cannot ask whether an email is on the list');

-- ---------------------------------------------------------------- open sign-up
select tests.become('newcomer');
select is((public.get_my_context() ->> 'admitted')::boolean, true, 'an unlisted account may start a family');
select is((public.get_my_context() ->> 'sign_up_open')::boolean, true, 'the app is told sign-up is open');
select lives_ok($$ select public.create_family() $$, 'an unlisted account starts a family');
select is((select count(*)::int from public.family_memberships where role = 'owner'), 1, 'and owns it');

select tests.become('unconfirmed');
select throws_ok($$ select public.create_family() $$, 'P0001', 'not_admitted',
                 'an unconfirmed email still cannot start a family');

-- ---------------------------------------------------------------- invitation list switched back on
reset role;
update private.limits set value = 1 where key = 'require_admission';

select tests.become('unlisted');
select is((public.get_my_context() ->> 'sign_up_open')::boolean, false, 'the app is told the list is in use');
select is((public.get_my_context() ->> 'admitted')::boolean, false, 'an unlisted account is not admitted');
select throws_ok($$ select public.create_family() $$, 'P0001', 'not_admitted', 'and cannot start a family');

select tests.become('listed');
select is((public.get_my_context() ->> 'admitted')::boolean, true, 'a listed account is admitted');
select lives_ok($$ select public.create_family() $$, 'and starts a family');

-- ---------------------------------------------------------------- family limit
reset role;
update private.limits set value = 0 where key = 'require_admission';
update private.limits set value = (select count(*) from public.families where status = 'active')
  where key = 'max_families';

select tests.become('late');
select is((public.get_my_context() ->> 'admitted')::boolean, true, 'sign-up is open again');
select throws_ok($$ select public.create_family() $$, 'P0001', 'pilot_full', 'but a full app takes no new families');

select * from finish();
rollback;
