-- Package management & dynamic image (photo) max limits.
--
-- * plan_limits gets `name` (optional display label) and `photo_limit` (default 8; null = unlimited).
-- * weddings gets `photo_limit` (optional per-wedding override, mirroring `visitor_limit`).
-- * photo_limit_of(w) resolves coalesce(w.photo_limit, plan_limits.photo_limit).
-- * enforce_photo_limit() trigger on wedding_photos uses photo_limit_of(w) instead of hardcoded 8.
-- * admin_wedding_stats exposes `photo_limit` and `photos`.

alter table public.plan_limits
  add column if not exists name text,
  add column if not exists photo_limit integer default 8;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plan_limits_photo_limit_check') then
    alter table public.plan_limits
      add constraint plan_limits_photo_limit_check check (photo_limit is null or photo_limit > 0);
  end if;
end $$;

update public.plan_limits set name = 'Essential' where level = 1 and name is null;
update public.plan_limits set name = 'Signature' where level = 2 and name is null;
update public.plan_limits set name = 'Premium'   where level = 3 and name is null;

alter table public.weddings
  add column if not exists photo_limit integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'weddings_photo_limit_check') then
    alter table public.weddings
      add constraint weddings_photo_limit_check check (photo_limit is null or photo_limit > 0);
  end if;
end $$;

create or replace function public.photo_limit_of(w public.weddings)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(w.photo_limit, (select l.photo_limit from public.plan_limits l where l.level = w.plan_level));
$$;

create or replace function public.enforce_photo_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.weddings;
  v_limit int;
begin
  select * into w from public.weddings where id = new.wedding_id;
  if not found then
    return new;
  end if;
  v_limit := public.photo_limit_of(w);
  if v_limit is not null and (select count(*) from public.wedding_photos where wedding_id = new.wedding_id) >= v_limit then
    raise exception 'A wedding can have at most % photos', v_limit;
  end if;
  return new;
end;
$$;

create or replace view public.admin_wedding_stats with (security_invoker = true) as
select
  w.id as wedding_id,
  public.visitor_limit_of(w.*) as visitor_limit,
  (select count(*) from public.invitation_visitors iv where iv.wedding_id = w.id)::integer as visitors,
  (select count(*) from public.guests g where g.wedding_id = w.id)::integer as guests,
  (select count(*) from public.guests g where g.wedding_id = w.id and g.opened_at is not null)::integer as guests_opened,
  (select count(*) from public.rsvps r where r.wedding_id = w.id and r.attending)::integer as rsvp_yes,
  (select count(*) from public.rsvps r where r.wedding_id = w.id and not r.attending)::integer as rsvp_no,
  (select coalesce(sum(r.party_size), 0) from public.rsvps r where r.wedding_id = w.id and r.attending)::integer as people_coming,
  (select count(*) from public.wishes ws where ws.wedding_id = w.id)::integer as wishes,
  greatest(
    (select max(r.updated_at) from public.rsvps r where r.wedding_id = w.id),
    (select max(ws.created_at) from public.wishes ws where ws.wedding_id = w.id),
    (select max(iv.last_seen) from public.invitation_visitors iv where iv.wedding_id = w.id)
  ) as last_activity,
  public.photo_limit_of(w.*) as photo_limit,
  (select count(*) from public.wedding_photos p where p.wedding_id = w.id)::integer as photos
from public.weddings w;
