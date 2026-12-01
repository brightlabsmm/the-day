-- Access limits and the admin dashboard:
--   * each invitation has a plan level; a plan caps how many people can open the shared link
--     (personal guest links always work), and an invitation can stop working after a date;
--   * a per-sender rate limiter for the guest forms and visits (the server passes a keyed hash
--     of the sender's IP, never the IP itself);
--   * admin_wedding_stats, the numbers on the admin dashboard.
-- Everything here is additive: older app versions keep working once this has run.

-- ── Plans and their people limit ───────────────────────────────────────────
create table public.plan_limits (
  level         smallint primary key check (level between 1 and 3),
  visitor_limit int check (visitor_limit is null or visitor_limit > 0)  -- null: no limit
);
insert into public.plan_limits (level, visitor_limit) values (1, 1000), (2, 3000), (3, null)
on conflict (level) do nothing;

alter table public.plan_limits enable row level security;
create policy "admins manage plan limits" on public.plan_limits
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.plan_limits to authenticated, service_role;

-- Invitations that exist already (live weddings and the showcase demos) start on Level 3, which has
-- no limit, so nothing that works today is cut off; set their real plan in the admin. New ones start on Level 1.
alter table public.weddings
  add column plan_level    smallint not null default 3 check (plan_level between 1 and 3),
  -- Overrides the plan's limit for this invitation; null uses the plan's.
  add column visitor_limit int check (visitor_limit is null or visitor_limit > 0),
  -- After this moment the invitation (and its forms) stop working for guests.
  add column expires_at    timestamptz;
alter table public.weddings alter column plan_level set default 1;

-- ── People who opened an invitation ────────────────────────────────────────
-- One row per person: 'g:<guest id>' for a personal link, 'v:<browser id>' for the shared link.
create table public.invitation_visitors (
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  visitor    text not null check (length(visitor) <= 80),
  first_seen timestamptz not null default now(),
  last_seen  timestamptz not null default now(),
  visits     int not null default 1,
  primary key (wedding_id, visitor)
);
alter table public.invitation_visitors enable row level security;
create policy "admins read visitors" on public.invitation_visitors
  for select to authenticated using ((select public.is_admin()));
create policy "admins delete visitors" on public.invitation_visitors
  for delete to authenticated using ((select public.is_admin()));
grant select, delete on public.invitation_visitors to authenticated;
grant select, insert, update, delete on public.invitation_visitors to service_role;

-- The people limit that applies to an invitation (null: no limit).
create or replace function public.visitor_limit_of(w public.weddings)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(w.visitor_limit, (select l.visitor_limit from public.plan_limits l where l.level = w.plan_level));
$$;
revoke all on function public.visitor_limit_of(public.weddings) from public;

-- Whether this person may open the invitation: 'open', 'expired' or 'full'. Reads only.
create or replace function public.check_invitation_access(p_slug text, p_token text default null, p_visitor text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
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

-- Counts a person who opened the invitation (called on their first tap or scroll, so link-preview
-- bots are not counted). New people of the shared link are refused once the limit is reached.
create or replace function public.register_invitation_visit(p_slug text, p_token text default null, p_visitor text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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
$$;

revoke all on function public.check_invitation_access(text, text, text) from public;
revoke all on function public.register_invitation_visit(text, text, text) from public;
grant execute on function public.check_invitation_access(text, text, text) to anon, authenticated;
grant execute on function public.register_invitation_visit(text, text, text) to anon, authenticated;

-- ── Per-sender rate limiter ────────────────────────────────────────────────
-- Fixed windows. Keys are '<what>:<ip|browser>:<keyed hash of the sender>', made by the server.
create table public.rate_hits (
  key          text not null check (length(key) <= 200),
  window_start timestamptz not null,
  count        int not null default 1,
  primary key (key, window_start)
);
alter table public.rate_hits enable row level security;  -- no policies: only take_rate touches it

-- Counts one hit and answers whether the sender is still within `p_limit` per `p_window_seconds`.
create or replace function public.take_rate(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
-- Only the server calls this, with its secret key: guests' browsers never can.
revoke all on function public.take_rate(text, int, int) from public, anon, authenticated;
grant execute on function public.take_rate(text, int, int) to service_role;

-- ── Guest forms: closed after expiry; the shared-link flood caps are raised now that each
--    sender has their own limit (enforced by the server with take_rate). ────────────────────
create or replace function public.submit_rsvp(
  p_slug text, p_token text, p_name text, p_attending boolean, p_party_size int, p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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

create or replace function public.submit_wish(
  p_slug text, p_token text, p_author_name text, p_message text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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

create or replace function public.submit_public_wish(p_slug text, p_author_name text, p_message text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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

create or replace function public.find_seat(p_slug text, p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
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
revoke all on function public.find_seat(text, text) from public;
grant execute on function public.find_seat(text, text) to anon, authenticated;

-- submit_gift_signup (a gift-campaign sign-up form) was dropped from this migration:
-- it referenced public.gift_campaigns and public.gift_signups, which do not exist
-- anywhere yet (no migration, no app code). Add it back, with those tables, once
-- that feature is actually built.

-- ── Numbers for the admin dashboard ────────────────────────────────────────
-- security_invoker: row level security applies, so only admins see anything.
create or replace view public.admin_wedding_stats with (security_invoker = true) as
select
  w.id as wedding_id,
  public.visitor_limit_of(w) as visitor_limit,
  (select count(*) from public.invitation_visitors iv where iv.wedding_id = w.id)::int as visitors,
  (select count(*) from public.guests g where g.wedding_id = w.id)::int as guests,
  (select count(*) from public.guests g where g.wedding_id = w.id and g.opened_at is not null)::int as guests_opened,
  (select count(*) from public.rsvps r where r.wedding_id = w.id and r.attending)::int as rsvp_yes,
  (select count(*) from public.rsvps r where r.wedding_id = w.id and not r.attending)::int as rsvp_no,
  (select coalesce(sum(r.party_size), 0) from public.rsvps r where r.wedding_id = w.id and r.attending)::int as people_coming,
  (select count(*) from public.wishes ws where ws.wedding_id = w.id)::int as wishes,
  greatest(
    (select max(r.updated_at) from public.rsvps r where r.wedding_id = w.id),
    (select max(ws.created_at) from public.wishes ws where ws.wedding_id = w.id),
    (select max(iv.last_seen) from public.invitation_visitors iv where iv.wedding_id = w.id)
  ) as last_activity
from public.weddings w;
grant select on public.admin_wedding_stats to authenticated, service_role;
-- The view calls visitor_limit_of, which runs as its owner; admins need to be able to call it.
grant execute on function public.visitor_limit_of(public.weddings) to authenticated, service_role;

-- ── get_invitation also returns when the invitation ends and its people limit, so most page views
--    need no separate access check (only shared-link views of a limited invitation do). ──────────
create or replace function public.get_invitation(p_slug text, p_token text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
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
