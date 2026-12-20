-- Family paths: parents choose what they would love to share with their little one
-- (music, stories, languages, calm, nature, family), and Today leans towards it.
--
-- The chosen paths will live in profiles.preferences (jsonb, `paths`), so profiles need no change.
-- Content carries the paths it suits. Like `category`, this is editorial metadata on the item,
-- not reviewed text, so editors can retag an item without a new version or another review.
-- A path is about what the family enjoys sharing; it never claims anything about the baby.

alter table public.content_items
  add column paths text[] not null default '{}'
    check (paths <@ array['music', 'stories', 'languages', 'calm', 'nature', 'family']::text[]);

comment on column public.content_items.paths is
  'Family paths this item suits (music, stories, languages, calm, nature, family). Empty = no particular path.';

-- The path an item's category naturally belongs to. Voice, learn and reflect items start untagged.
create function private.default_paths(p_category text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case p_category
    when 'music'  then array['music']
    when 'story'  then array['stories']
    when 'calm'   then array['calm']
    when 'family' then array['family']
    else '{}'::text[]
  end
$$;

-- New items start on their category's path unless the editor already chose paths.
-- Security definer so it may call private.default_paths, which members cannot execute.
create function private.content_items_default_paths()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.paths is null or cardinality(new.paths) = 0 then
    new.paths := private.default_paths(new.category);
  end if;
  return new;
end;
$$;

create trigger content_items_default_paths
  before insert on public.content_items
  for each row execute function private.content_items_default_paths();

-- Same rule as 20261031000200_policies: nothing in `private` is callable unless granted.
revoke execute on function private.default_paths(text), private.content_items_default_paths()
  from public, anon, authenticated;

-- Existing items, published or draft.
update public.content_items
   set paths = private.default_paths(category)
 where cardinality(paths) = 0;

-- Editors and publishers may retag (RLS policy content_items_update already limits who).
grant update (paths) on public.content_items to authenticated;
