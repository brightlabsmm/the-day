-- Custom invitation links: an owner can change a couple's link code (for example to "aung-and-may"),
-- and every earlier code keeps working by redirecting to the current one, so links already shared
-- in Messenger, Viber or print never break.

create table if not exists public.wedding_slug_aliases (
  slug       text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists wedding_slug_aliases_wedding_idx on public.wedding_slug_aliases (wedding_id);

alter table public.wedding_slug_aliases enable row level security;
drop policy if exists "admins read slug aliases" on public.wedding_slug_aliases;
create policy "admins read slug aliases" on public.wedding_slug_aliases for select to authenticated using ((select public.is_admin()));
drop policy if exists "owners delete slug aliases" on public.wedding_slug_aliases;
create policy "owners delete slug aliases" on public.wedding_slug_aliases for delete to authenticated using ((select public.is_owner()));
revoke all on public.wedding_slug_aliases from anon;
revoke insert, update, truncate on public.wedding_slug_aliases from authenticated;
grant select, delete on public.wedding_slug_aliases to authenticated;

-- Keeps the old code as an alias when a link changes, and stops a new or changed link from taking
-- a code another invitation still answers to.
create or replace function public.keep_slug_alias()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.wedding_slug_aliases a where a.slug = new.slug and a.wedding_id <> new.id) then
    raise exception 'The link code "%" is still used by another invitation.', new.slug using errcode = '23505';
  end if;
  if tg_op = 'UPDATE' and new.slug is distinct from old.slug then
    delete from public.wedding_slug_aliases where slug = new.slug;  -- taking an old code back
    insert into public.wedding_slug_aliases (slug, wedding_id) values (old.slug, new.id)
    on conflict (slug) do update set wedding_id = excluded.wedding_id;
  end if;
  return new;
end;
$$;
revoke all on function public.keep_slug_alias() from public, anon, authenticated;
drop trigger if exists weddings_slug_alias on public.weddings;
create trigger weddings_slug_alias before insert or update of slug on public.weddings
  for each row execute function public.keep_slug_alias();

-- The current code for an old one, for published invitations only.
create or replace function public.resolve_wedding_alias(p_slug text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select w.slug from public.wedding_slug_aliases a join public.weddings w on w.id = a.wedding_id
   where a.slug = p_slug and w.status = 'published';
$$;
revoke all on function public.resolve_wedding_alias(text) from public;
grant execute on function public.resolve_wedding_alias(text) to anon, authenticated;

drop trigger if exists wedding_slug_aliases_audit on public.wedding_slug_aliases;
create trigger wedding_slug_aliases_audit after insert or update or delete on public.wedding_slug_aliases
  for each row execute function public.audit_row();
