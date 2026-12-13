-- "New from your partner": lets each member see which shared memories arrived since they
-- last opened Memories (docs/research/prenatal-platforms.md: partner features).
--
-- memories.shared_at   when the memory last became shared. A memory written privately and
--                      shared later counts from the moment it was shared, not from when it
--                      was written. Set by a trigger only; clients cannot write it.
-- profiles.memories_seen_at
--                      when the member last opened Memories. Set with the server's clock
--                      through mark_memories_seen(), so a phone with a wrong clock can
--                      neither hide news nor repeat it.

-- ---------------------------------------------------------------- memories.shared_at
alter table public.memories add column shared_at timestamptz;
update public.memories set shared_at = created_at where visibility = 'shared';

create function private.memories_track_shared()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.visibility = 'shared' then
    if tg_op = 'INSERT' or old.visibility is distinct from 'shared' then
      new.shared_at := now();
    else
      new.shared_at := old.shared_at; -- editing a shared memory is not news
    end if;
  else
    new.shared_at := null;
  end if;
  return new;
end;
$$;

create trigger memories_track_shared before insert or update on public.memories
  for each row execute function private.memories_track_shared();

-- ---------------------------------------------------------------- profiles.memories_seen_at
-- Existing members start from now: older shared memories are not announced as news.
alter table public.profiles add column memories_seen_at timestamptz not null default now();

create function public.mark_memories_seen()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_user();
  v_at timestamptz := now();
begin
  update public.profiles set memories_seen_at = v_at where user_id = v_uid;
  return v_at;
end;
$$;

revoke all on function public.mark_memories_seen() from public, anon;
grant execute on function public.mark_memories_seen() to authenticated;
