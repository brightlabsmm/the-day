-- Production baseline: plans, visitor limits, expiry and rate limiting.
--
-- These objects were created directly in the production database (not through a migration) for
-- package levels and visitor limits. This file copies them from a schema-only dump of production
-- (2026-12-05) so the repository describes the real database again. Every statement is written so
-- that running it against production changes nothing, apart from the anon hardening noted below.
--
-- What it holds:
--   * weddings.plan_level (1–3, default 1), visitor_limit (overrides the plan), expires_at
--   * plan_limits: visitor limit per level (1: 1,000, 2: 3,000, 3: no limit)
--   * invitation_visitors: one row per distinct visitor of an invitation (guest or browser id)
--   * rate_hits + take_rate(): fixed-window rate limiting, callable by the service role only
--   * visitor_limit_of(), check_invitation_access(), register_invitation_visit()
--   * get_invitation() also returns expires_at and visitor_limit; find_seat, submit_rsvp,
--     submit_wish and submit_public_wish refuse expired invitations, and the RSVP and public wish
--     limits per 10 minutes were raised to 300 and 200
--   * admin_wedding_stats: per-invitation counts for the admin (security_invoker, so RLS applies)
--
-- Not yet used by the app: no code in this repository calls the visitor functions.

-- ── weddings: plan, visitor limit, expiry ──────────────────────

alter table public.weddings
  add column if not exists plan_level    smallint not null default 1,
  add column if not exists visitor_limit integer,
  add column if not exists expires_at    timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'weddings_plan_level_check') then
    alter table public.weddings add constraint weddings_plan_level_check check (plan_level >= 1 and plan_level <= 3);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'weddings_visitor_limit_check') then
    alter table public.weddings add constraint weddings_visitor_limit_check check (visitor_limit is null or visitor_limit > 0);
  end if;
end $$;

-- ── plan_limits ────────────────────────────────────────────────

create table if not exists public.plan_limits (
  level         smallint primary key check (level >= 1 and level <= 3),
  visitor_limit integer check (visitor_limit is null or visitor_limit > 0)
);

insert into public.plan_limits (level, visitor_limit)
values (1, 1000), (2, 3000), (3, null)
on conflict (level) do nothing;

-- ── invitation_visitors ────────────────────────────────────────

create table if not exists public.invitation_visitors (
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  -- 'g:<guest id>' for a personal link, 'v:<browser id>' otherwise
  visitor    text not null check (length(visitor) <= 80),
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now(),
  visits     integer not null default 1,
  primary key (wedding_id, visitor)
);

-- ── rate_hits ──────────────────────────────────────────────────

create table if not exists public.rate_hits (
  key          text not null check (length(key) <= 200),
  window_start timestamptz not null,
  count        integer not null default 1,
  primary key (key, window_start)
);

-- ── Row level security: admins only (rate_hits: no policy, service role only) ──

alter table public.plan_limits         enable row level security;
alter table public.invitation_visitors enable row level security;
alter table public.rate_hits           enable row level security;

drop policy if exists "admins manage plan limits" on public.plan_limits;
create policy "admins manage plan limits" on public.plan_limits
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "admins read visitors" on public.invitation_visitors;
create policy "admins read visitors" on public.invitation_visitors
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "admins delete visitors" on public.invitation_visitors;
create policy "admins delete visitors" on public.invitation_visitors
  for delete to authenticated using ((select public.is_admin()));

grant select, insert, update, delete on public.plan_limits, public.invitation_visitors, public.rate_hits to authenticated, service_role;
-- Hardening: in production anon still held REFERENCES, TRIGGER, TRUNCATE and MAINTAIN on these tables.
-- The API never uses them, and anon reaches data only through the guest functions.
revoke all on public.plan_limits, public.invitation_visitors, public.rate_hits from anon;

-- ── Functions (verbatim from production) ───────────────────────

create or replace function public.visitor_limit_of(w public.weddings) RETURNS integer
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  select coalesce(w.visitor_limit, (select l.visitor_limit from public.plan_limits l where l.level = w.plan_level));
$$;

create or replace function public.take_rate(p_key text, p_limit integer, p_window_seconds integer) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
declare
  v_start timestamptz;
  v_count int;
begin
  if p_key is null or p_key !~ '^[a-z]+:[a-z]+:[A-Za-z0-9_-]{16,64}$' or p_limit < 1 or p_window_seconds not between 1 and 86400 then
    return false;
  end if;
  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_hits as r (key, window_start, count) values (p_key, v_start, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;
  -- Now and then, forget old windows.
  if random() < 0.01 then
    delete from public.rate_hits where window_start < now() - interval '2 days';
  end if;
  return v_count <= p_limit;
end;
$_$;

create or replace function public.check_invitation_access(p_slug text, p_token text DEFAULT NULL::text, p_visitor text DEFAULT NULL::text) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  v_limit int;
begin
  select * into w from public.weddings where slug = p_slug;
  if not found or w.status <> 'published' then
    return jsonb_build_object('state', 'open');  -- drafts are admin previews; missing ones 404 elsewhere
  end if;
  if w.expires_at is not null and w.expires_at <= now() then
    return jsonb_build_object('state', 'expired');
  end if;
  -- Personal links always work.
  if p_token is not null and exists (select 1 from public.guests g where g.token = p_token and g.wedding_id = w.id) then
    return jsonb_build_object('state', 'open');
  end if;
  v_limit := public.visitor_limit_of(w);
  if v_limit is null then
    return jsonb_build_object('state', 'open');
  end if;
  if p_visitor is not null and exists (
    select 1 from public.invitation_visitors iv where iv.wedding_id = w.id and iv.visitor = 'v:' || p_visitor
  ) then
    return jsonb_build_object('state', 'open');
  end if;
  if (select count(*) from public.invitation_visitors iv where iv.wedding_id = w.id) >= v_limit then
    return jsonb_build_object('state', 'full');
  end if;
  return jsonb_build_object('state', 'open');
end;
$$;

create or replace function public.register_invitation_visit(p_slug text, p_token text DEFAULT NULL::text, p_visitor text DEFAULT NULL::text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
declare
  w public.weddings;
  g public.guests;
  v_key text;
  v_limit int;
begin
  select * into w from public.weddings where slug = p_slug and status = 'published';
  if not found or (w.expires_at is not null and w.expires_at <= now()) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;
  if p_token is not null then
    select * into g from public.guests where token = p_token and wedding_id = w.id;
  end if;
  if g.id is not null then
    v_key := 'g:' || g.id;
  elsif p_visitor is not null and p_visitor ~ '^[A-Za-z0-9_-]{8,64}$' then
    v_key := 'v:' || p_visitor;
  else
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  update public.invitation_visitors set last_seen = now(), visits = visits + 1
   where wedding_id = w.id and visitor = v_key;
  if found then
    return jsonb_build_object('ok', true, 'new', false);
  end if;

  if g.id is null then
    -- Take turns per invitation, so people arriving together cannot overshoot the limit.
    perform 1 from public.weddings where id = w.id for update;
    v_limit := public.visitor_limit_of(w);
    if v_limit is not null and (select count(*) from public.invitation_visitors iv where iv.wedding_id = w.id) >= v_limit then
      return jsonb_build_object('ok', false, 'error', 'full');
    end if;
  end if;
  insert into public.invitation_visitors (wedding_id, visitor) values (w.id, v_key)
  on conflict (wedding_id, visitor) do update set last_seen = now(), visits = public.invitation_visitors.visits + 1;
  return jsonb_build_object('ok', true, 'new', true);
end;
$_$;

create or replace function public.get_invitation(p_slug text, p_token text DEFAULT NULL::text) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  g public.guests;
begin
  select * into w from public.weddings where slug = p_slug;
  if not found or (w.status <> 'published' and not public.is_admin()) then
    return null;
  end if;

  if p_token is not null then
    select * into g from public.guests where token = p_token and wedding_id = w.id;
  end if;

  return jsonb_build_object(
    'wedding', jsonb_build_object(
      'id', w.id, 'slug', w.slug, 'status', w.status, 'template_key', w.template_key,
      'partner_one_name', w.partner_one_name, 'partner_two_name', w.partner_two_name,
      'monogram', w.monogram, 'tagline', w.tagline, 'invitation_text', w.invitation_text,
      'family', w.family, 'note', w.note, 'closing_quote', w.closing_quote,
      'cover_text', w.cover_text,
      'dress_code', w.dress_code, 'faq', w.faq, 'story', w.story, 'rsvp_enabled', w.rsvp_enabled,
      'good_to_know', w.good_to_know, 'seating_enabled', w.seating_enabled,
      'gift_methods', w.gift_methods, 'music_path', w.music_path, 'music_title', w.music_title,
      'theme', w.theme, 'timezone', w.timezone,
      'wishes_enabled', w.wishes_enabled, 'wishes_editable', w.wishes_editable,
      'public_wishes', w.public_wishes,
      'expires_at', w.expires_at, 'visitor_limit', public.visitor_limit_of(w)
    ),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'kind', e.kind, 'title', e.title,
        'starts_at', e.starts_at, 'ends_at', e.ends_at,
        'myanmar_date_text', e.myanmar_date_text,
        'venue_name', e.venue_name, 'venue_address', e.venue_address, 'map_url', e.map_url
      ) order by e.sort_order, e.starts_at)
      from public.wedding_events e where e.wedding_id = w.id
    ), '[]'::jsonb),
    'photos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'storage_path', p.storage_path, 'width', p.width, 'height', p.height,
        'kind', p.kind, 'alt', p.alt, 'is_cover', p.is_cover
      ) order by p.sort_order)
      from public.wedding_photos p where p.wedding_id = w.id
    ), '[]'::jsonb),
    'guest', case when g.id is null then null else jsonb_build_object(
      'display_name', g.display_name, 'display_name_my', g.display_name_my
    ) end
  );
end;
$$;

create or replace function public.find_seat(p_slug text, p_query text) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  q text := lower(btrim(coalesce(p_query, '')));
begin
  if length(q) < 2 or length(q) > 60 then
    return '[]'::jsonb;
  end if;
  select * into w from public.weddings where slug = p_slug;
  if not found or w.status <> 'published' or not w.seating_enabled
     or (w.expires_at is not null and w.expires_at <= now()) then
    return '[]'::jsonb;
  end if;
  q := replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_');
  return coalesce((
    select jsonb_agg(jsonb_build_object('name', r.display_name, 'name_my', r.display_name_my, 'table', r.table_name))
    from (
      select g.display_name, g.display_name_my, g.table_name
      from public.guests g
      where g.wedding_id = w.id
        and g.table_name is not null
        and (lower(g.display_name) like '%' || q || '%' or lower(coalesce(g.display_name_my, '')) like '%' || q || '%')
      order by g.display_name
      limit 6
    ) r
  ), '[]'::jsonb);
end;
$$;

create or replace function public.submit_rsvp(p_slug text, p_token text, p_name text, p_attending boolean, p_party_size integer, p_note text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  g public.guests;
  v_name text := btrim(coalesce(p_name, ''));
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_size int  := coalesce(p_party_size, 1);
begin
  if length(v_name) not between 1 and 80 then
    return jsonb_build_object('ok', false, 'error', 'invalid_name');
  end if;
  if v_size not between 1 and 10 or (v_note is not null and length(v_note) > 300) then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;
  if p_attending is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;
  if not p_attending then v_size := 1; end if;

  select * into w from public.weddings where slug = p_slug and status = 'published';
  if not found or not w.rsvp_enabled or (w.expires_at is not null and w.expires_at <= now()) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;

  if p_token is not null then
    select * into g from public.guests where token = p_token and wedding_id = w.id;
  end if;

  if g.id is not null then
    insert into public.rsvps (wedding_id, guest_id, name, attending, party_size, note)
    values (w.id, g.id, v_name, p_attending, v_size, v_note)
    on conflict (guest_id) where guest_id is not null do update
      set name = excluded.name, attending = excluded.attending,
          party_size = excluded.party_size, note = excluded.note;
    return jsonb_build_object('ok', true, 'updated', true);
  end if;

  if (select count(*) from public.rsvps
       where wedding_id = w.id and guest_id is null
         and created_at > now() - interval '10 minutes') >= 300 then
    return jsonb_build_object('ok', false, 'error', 'busy');
  end if;
  insert into public.rsvps (wedding_id, name, attending, party_size, note)
  values (w.id, v_name, p_attending, v_size, v_note);
  return jsonb_build_object('ok', true, 'updated', false);
end;
$$;

create or replace function public.submit_wish(p_slug text, p_token text, p_author_name text, p_message text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  g public.guests;
  existing uuid;
  v_name text := btrim(coalesce(p_author_name, ''));
  v_msg  text := btrim(coalesce(p_message, ''));
begin
  if length(v_name) not between 1 and 80 then
    return jsonb_build_object('ok', false, 'error', 'invalid_name');
  end if;
  if length(v_msg) not between 1 and 500 then
    return jsonb_build_object('ok', false, 'error', 'invalid_message');
  end if;

  select * into w from public.weddings where slug = p_slug and status = 'published';
  if not found or not w.wishes_enabled or (w.expires_at is not null and w.expires_at <= now()) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;

  select * into g from public.guests where token = p_token and wedding_id = w.id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'invalid_guest');
  end if;

  select id into existing from public.wishes where guest_id = g.id;
  if existing is not null and not w.wishes_editable then
    return jsonb_build_object('ok', false, 'error', 'already_sent');
  end if;

  insert into public.wishes (wedding_id, guest_id, author_name, message)
  values (w.id, g.id, v_name, v_msg)
  on conflict (guest_id) where guest_id is not null do update
    set author_name = excluded.author_name, message = excluded.message;

  return jsonb_build_object('ok', true, 'updated', existing is not null);
end;
$$;

create or replace function public.submit_public_wish(p_slug text, p_author_name text, p_message text) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  w public.weddings;
  v_name text := btrim(coalesce(p_author_name, ''));
  v_msg  text := btrim(coalesce(p_message, ''));
begin
  if length(v_name) not between 1 and 80 then
    return jsonb_build_object('ok', false, 'error', 'invalid_name');
  end if;
  if length(v_msg) not between 1 and 500 then
    return jsonb_build_object('ok', false, 'error', 'invalid_message');
  end if;

  select * into w from public.weddings where slug = p_slug and status = 'published';
  if not found or not (w.wishes_enabled and w.public_wishes) or (w.expires_at is not null and w.expires_at <= now()) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;

  if (select count(*) from public.wishes
       where wedding_id = w.id and guest_id is null
         and created_at > now() - interval '10 minutes') >= 200 then
    return jsonb_build_object('ok', false, 'error', 'busy');
  end if;

  insert into public.wishes (wedding_id, guest_id, author_name, message)
  values (w.id, null, v_name, v_msg);
  return jsonb_build_object('ok', true, 'updated', false);
end;
$$;

revoke all on function public.visitor_limit_of(public.weddings) from public;
grant execute on function public.visitor_limit_of(public.weddings) to authenticated, service_role;

revoke all on function public.take_rate(text, integer, integer) from public;
grant execute on function public.take_rate(text, integer, integer) to service_role;

revoke all on function public.check_invitation_access(text, text, text) from public;
grant execute on function public.check_invitation_access(text, text, text) to anon, authenticated;

-- Review note (not changed here, to match production): any caller can register any browser id, so
-- a script could fill an invitation's visitor limit and lock real guests out. Before the app uses it,
-- call it from the server only (revoke anon) with a per-IP take_rate() check, and only when a guest
-- opens the invitation, so link-preview bots are not counted.
revoke all on function public.register_invitation_visit(text, text, text) from public;
grant execute on function public.register_invitation_visit(text, text, text) to anon, authenticated;

-- ── admin_wedding_stats ────────────────────────────────────────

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
  ) as last_activity
from public.weddings w;

grant select on public.admin_wedding_stats to authenticated, service_role;
revoke all on public.admin_wedding_stats from anon;
