-- Open sign-up: anyone with a confirmed (Google) account can start a family, without being on
-- the invitation list, until the family limit is reached.
--
-- The invitation list (public.pilot_admissions) stays, and can be switched back on:
--   update private.limits set value = 1 where key = 'require_admission';
--
-- The family limit rises from 25 to 50. Each family may store up to 20 MB of recordings
-- (max_family_recording_bytes), so 50 families fit in the 1 GB of the Supabase free plan.
-- Raise it only together with the storage plan (plan section 9: no paid plans).

insert into private.limits (key, value) values ('require_admission', 0)
on conflict (key) do update set value = excluded.value;

update private.limits set value = 50 where key = 'max_families';

-- True when this email may start a family: sign-up is open, or the email is on the list.
create function private.may_start_family(p_email text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(private.limit_value('require_admission'), 1) = 0
      or exists (select 1 from public.pilot_admissions a where a.email = lower(p_email))
$$;
-- Internal only: it would tell a caller whether any email is on the list.
revoke execute on function private.may_start_family(text) from public, anon, authenticated;

create or replace function public.create_family()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_member public.family_memberships;
  v_family uuid;
begin
  v_member := private.active_membership(v_uid);
  if v_member.id is not null then
    if v_member.role = 'owner' then
      return v_member.family_id; -- idempotent: login retries never duplicate families
    end if;
    raise exception 'already_member' using errcode = 'P0001';
  end if;

  -- A confirmed email address is always required; the list only when admission is switched on.
  if not exists (
    select 1 from auth.users u
    where u.id = v_uid and lower(u.email) = v_email and u.email_confirmed_at is not null
  ) or not private.may_start_family(v_email) then
    raise exception 'not_admitted' using errcode = 'P0001';
  end if;

  -- Serialise family creation so the family limit cannot be exceeded concurrently.
  perform pg_advisory_xact_lock(hashtext('little_bloom.create_family'));
  if (select count(*) from public.families where status = 'active') >= private.limit_value('max_families') then
    raise exception 'pilot_full' using errcode = 'P0001';
  end if;

  insert into public.families (owner_user_id) values (v_uid) returning id into v_family;
  insert into public.family_memberships (family_id, user_id, role) values (v_family, v_uid, 'owner');
  insert into public.pregnancy_profiles (family_id) values (v_family);
  return v_family;
end;
$$;

-- Same as 20261101000100_family_plan.sql, except 'admitted' follows open sign-up, and
-- 'sign_up_open' tells the app (and the admin page) whether the list is in use.
create or replace function public.get_my_context()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_profile public.profiles;
  v_member public.family_memberships;
  v_preg public.pregnancy_profiles;
  v_pending_deletion boolean;
begin
  select * into v_profile from public.profiles where user_id = v_uid;
  if not found then
    insert into public.profiles (user_id) values (v_uid) returning * into v_profile;
  end if;
  v_member := private.active_membership(v_uid);
  if v_member.id is not null then
    select * into v_preg from public.pregnancy_profiles p
    where p.family_id = v_member.family_id
      and (v_member.role = 'owner' or p.share_with_partner);
  end if;
  select exists (select 1 from public.deletion_requests d where d.user_id = v_uid and d.state = 'processing')
    into v_pending_deletion;

  return jsonb_build_object(
    'user_id', v_uid,
    'profile', to_jsonb(v_profile),
    'admitted', private.may_start_family(v_email),
    'sign_up_open', coalesce(private.limit_value('require_admission'), 1) = 0,
    'membership', case when v_member.id is null then null else jsonb_build_object(
      'family_id', v_member.family_id, 'role', v_member.role, 'joined_at', v_member.joined_at) end,
    'pregnancy', case when v_preg.family_id is null then null else jsonb_build_object(
      'stage', v_preg.stage, 'due_date', v_preg.due_date,
      'share_with_partner', v_preg.share_with_partner, 'nickname', v_preg.nickname) end,
    'roles', coalesce((select jsonb_agg(r.role order by r.role) from public.admin_roles r where r.user_id = v_uid), '[]'::jsonb),
    'pending_deletion', v_pending_deletion
  );
end;
$$;
