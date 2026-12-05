-- Phase 2 admin security: an audit log, owner and editor roles, and single-transaction admin changes.

-- ── Audit log ──────────────────────────────────────────────────
-- Every insert, update and delete on the content tables, by admins and by guests (through the guest
-- functions, where actor is null), with the row before and after. A deleted event, photo, guest or
-- wish can be read back from here. Only admins can read it; nobody can change it through the API.

create table if not exists public.audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid,           -- auth.uid() of the admin; null for guests and server scripts
  table_name text not null,
  row_id     text,
  action     text not null check (action in ('insert', 'update', 'delete')),
  before     jsonb,
  after      jsonb
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);
create index if not exists audit_log_row_idx on public.audit_log (table_name, row_id);

alter table public.audit_log enable row level security;
drop policy if exists "admins read audit log" on public.audit_log;
create policy "admins read audit log" on public.audit_log
  for select to authenticated using ((select public.is_admin()));
revoke all on public.audit_log from anon;
revoke insert, update, delete, truncate on public.audit_log from authenticated;
grant select on public.audit_log to authenticated;

create or replace function public.audit_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  new_row jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
begin
  -- A guest opening their link only stamps opened_at; that is tracked on the row itself.
  if tg_op = 'UPDATE' and tg_table_name = 'guests'
     and (old_row - 'opened_at') = (new_row - 'opened_at') then
    return null;
  end if;
  if tg_op = 'UPDATE' and old_row = new_row then
    return null;
  end if;
  insert into public.audit_log (actor, table_name, row_id, action, before, after)
  values (
    (select auth.uid()),
    tg_table_name,
    coalesce(new_row ->> 'id', old_row ->> 'id', new_row ->> 'level', old_row ->> 'level', new_row ->> 'user_id', old_row ->> 'user_id'),
    lower(tg_op),
    old_row,
    new_row
  );
  return null;
end;
$$;
revoke all on function public.audit_row() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['weddings', 'wedding_events', 'wedding_photos', 'guests', 'wishes', 'rsvps',
                           'gift_campaigns', 'gift_items', 'gift_signups', 'plan_limits', 'admin_users']
  loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists %I on public.%I', t || '_audit', t);
      execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.audit_row()', t || '_audit', t);
    end if;
  end loop;
end $$;

-- ── Roles: owner and editor ────────────────────────────────────
-- admin_users.role has always allowed 'owner' and 'editor'. Owners can do everything. Editors can
-- add and change content but cannot delete anything or change a couple's package, so a mistake or a
-- shared editor account cannot remove a wedding's data or give away a higher package.

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()) and role = 'owner');
$$;
revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['weddings', 'wedding_events', 'wedding_photos', 'guests', 'wishes', 'rsvps',
                           'gift_campaigns', 'gift_items', 'gift_signups']
  loop
    if to_regclass('public.' || t) is null then continue; end if;
    -- Replace the single "for all" policy with read/add/change for admins and delete for owners.
    execute format('drop policy if exists %I on public.%I', 'admins manage ' || replace(replace(t, 'wedding_', ''), '_', ' '), t);
    execute format('drop policy if exists %I on public.%I', 'admins read ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'admins add ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'admins change ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'owners delete ' || t, t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_admin()))', 'admins read ' || t, t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_admin()))', 'admins add ' || t, t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', 'admins change ' || t, t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.is_owner()))', 'owners delete ' || t, t);
  end loop;
end $$;

-- The original policy names that did not follow the pattern above.
drop policy if exists "admins manage weddings" on public.weddings;
drop policy if exists "admins manage events" on public.wedding_events;
drop policy if exists "admins manage photos" on public.wedding_photos;
drop policy if exists "admins manage gift campaigns" on public.gift_campaigns;
drop policy if exists "admins manage gift items" on public.gift_items;
drop policy if exists "admins manage gift signups" on public.gift_signups;

-- Only owners change package levels and their limits.
drop policy if exists "admins manage plan limits" on public.plan_limits;
drop policy if exists "admins read plan limits" on public.plan_limits;
drop policy if exists "owners manage plan limits" on public.plan_limits;
create policy "admins read plan limits" on public.plan_limits for select to authenticated using ((select public.is_admin()));
create policy "owners manage plan limits" on public.plan_limits for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

drop policy if exists "admins delete visitors" on public.invitation_visitors;
drop policy if exists "owners delete visitors" on public.invitation_visitors;
create policy "owners delete visitors" on public.invitation_visitors for delete to authenticated using ((select public.is_owner()));

-- Only owners change a couple's package, limit or closing date (scripts with the service role may too).
create or replace function public.guard_package_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.plan_level, new.visitor_limit, new.expires_at) is distinct from (old.plan_level, old.visitor_limit, old.expires_at)
     and (select auth.uid()) is not null
     and not public.is_owner() then
    raise exception 'Only an owner can change the package, visitor limit or closing date.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_package_change() from public, anon, authenticated;
drop trigger if exists weddings_package_guard on public.weddings;
create trigger weddings_package_guard before update on public.weddings
  for each row execute function public.guard_package_change();

-- ── Admin changes in one transaction ───────────────────────────
-- Each was several API calls, so a failure half-way could leave a wedding without a cover, with
-- photos in a broken order, or a gift campaign without its twelve slots. These run as the caller
-- (security invoker), so row level security still decides what they may do.

create or replace function public.set_wedding_cover(p_wedding uuid, p_photo uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (select 1 from public.wedding_photos where id = p_photo and wedding_id = p_wedding) then
    raise exception 'That photo is not part of this wedding.' using errcode = 'P0002';
  end if;
  update public.wedding_photos set is_cover = (id = p_photo) where wedding_id = p_wedding and is_cover is distinct from (id = p_photo);
end;
$$;

create or replace function public.move_wedding_photo(p_wedding uuid, p_photo uuid, p_step int)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  ids uuid[];
  i int;
  j int;
  tmp uuid;
begin
  select array_agg(id order by sort_order, created_at) into ids from public.wedding_photos where wedding_id = p_wedding;
  i := array_position(ids, p_photo);
  if i is null then
    raise exception 'That photo is not part of this wedding.' using errcode = 'P0002';
  end if;
  j := i + sign(p_step)::int;
  if j < 1 or j > array_length(ids, 1) then
    return;
  end if;
  tmp := ids[i]; ids[i] := ids[j]; ids[j] := tmp;
  -- A clean 0..n-1 order, so ties can never turn a move into a no-op.
  update public.wedding_photos p set sort_order = o.n - 1
    from unnest(ids) with ordinality as o(id, n)
   where p.id = o.id and p.sort_order is distinct from o.n - 1;
end;
$$;

create or replace function public.create_gift_campaign(p_slug text, p_title jsonb, p_slots int default 12)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.gift_campaigns (slug, title) values (p_slug, p_title) returning id into v_id;
  insert into public.gift_items (campaign_id, position) select v_id, n from generate_series(1, p_slots) as n;
  return p_slug;
end;
$$;

revoke all on function public.set_wedding_cover(uuid, uuid) from public, anon;
revoke all on function public.move_wedding_photo(uuid, uuid, int) from public, anon;
revoke all on function public.create_gift_campaign(text, jsonb, int) from public, anon;
grant execute on function public.set_wedding_cover(uuid, uuid) to authenticated;
grant execute on function public.move_wedding_photo(uuid, uuid, int) to authenticated;
grant execute on function public.create_gift_campaign(text, jsonb, int) to authenticated;

-- ── Two-step sign-in, enforced by the database ─────────────────
-- An admin who has set up an authenticator app counts as an admin only in a session that gave the
-- code (aal2), so a stolen password alone cannot read or change anything. Admins who have not set
-- one up yet are unaffected, so nobody is locked out by this change.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()))
     and (
       coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
       or not exists (
         select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status::text = 'verified'
       )
     );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
     and exists (select 1 from public.admin_users where user_id = (select auth.uid()) and role = 'owner');
$$;
