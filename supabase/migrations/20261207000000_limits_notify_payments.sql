-- Package limits never close an invitation; admins are told instead. Payments get their own ledger.
--
-- Decisions (PO, 2026-12-05):
--   * a visitor is a device (browser) or a personal-link guest;
--   * reaching the limit neither closes the invitation nor shows guests a notice: admins are
--     notified at 75 % and again at 100 %;
--   * the RSVP limit is the same number as the visitor limit, with the same notifications;
--   * after the closing date the invitation is closed to guests but kept in the admin, and an admin
--     reopens it by clearing or moving the date;
--   * payments record amount, method, date and a screenshot, ready for Stripe later.

-- ── Limits no longer turn anyone away ──────────────────────────

create or replace function public.check_invitation_access(p_slug text, p_token text default null, p_visitor text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w public.weddings;
begin
  select * into w from public.weddings where slug = p_slug;
  if not found or w.status <> 'published' then
    return jsonb_build_object('state', 'open');  -- drafts are admin previews; missing ones 404 elsewhere
  end if;
  if w.expires_at is not null and w.expires_at <= now() then
    return jsonb_build_object('state', 'expired');
  end if;
  return jsonb_build_object('state', 'open');
end;
$$;

create or replace function public.register_invitation_visit(p_slug text, p_token text default null, p_visitor text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $_$
declare
  w public.weddings;
  g public.guests;
  v_key text;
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
  insert into public.invitation_visitors (wedding_id, visitor) values (w.id, v_key)
  on conflict (wedding_id, visitor) do update set last_seen = now(), visits = public.invitation_visitors.visits + 1;
  return jsonb_build_object('ok', true);
end;
$_$;

-- ── Notifications for admins ───────────────────────────────────
-- One row per invitation per threshold (75 %, 100 %) per measure (visitors, RSVPs), written by
-- triggers the moment a count crosses it. The admin shows unread ones; e-mail or chat delivery can
-- read the same table later.

create table if not exists public.admin_notifications (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  kind       text not null check (kind in ('visitors_75', 'visitors_100', 'rsvps_75', 'rsvps_100')),
  count      integer not null,
  limit_at   integer not null,
  read_at    timestamptz,
  unique (wedding_id, kind)
);
create index if not exists admin_notifications_unread_idx on public.admin_notifications (created_at desc) where read_at is null;

alter table public.admin_notifications enable row level security;
drop policy if exists "admins read notifications" on public.admin_notifications;
create policy "admins read notifications" on public.admin_notifications
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "admins mark notifications read" on public.admin_notifications;
create policy "admins mark notifications read" on public.admin_notifications
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.admin_notifications from anon;
revoke insert, delete, truncate on public.admin_notifications from authenticated;
grant select, update (read_at) on public.admin_notifications to authenticated;

create or replace function public.notify_limit_crossing()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.weddings;
  v_limit int;
  v_count int;
  v_measure text := case tg_table_name when 'rsvps' then 'rsvps' else 'visitors' end;
begin
  select * into w from public.weddings where id = new.wedding_id;
  v_limit := public.visitor_limit_of(w);
  if v_limit is null then
    return null;
  end if;
  if v_measure = 'rsvps' then
    select count(*) into v_count from public.rsvps where wedding_id = w.id;
  else
    select count(*) into v_count from public.invitation_visitors where wedding_id = w.id;
  end if;
  if v_count * 4 >= v_limit * 3 then
    insert into public.admin_notifications (wedding_id, kind, count, limit_at)
    values (w.id, v_measure || '_75', v_count, v_limit) on conflict (wedding_id, kind) do nothing;
  end if;
  if v_count >= v_limit then
    insert into public.admin_notifications (wedding_id, kind, count, limit_at)
    values (w.id, v_measure || '_100', v_count, v_limit) on conflict (wedding_id, kind) do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.notify_limit_crossing() from public, anon, authenticated;

drop trigger if exists invitation_visitors_notify on public.invitation_visitors;
create trigger invitation_visitors_notify after insert on public.invitation_visitors
  for each row execute function public.notify_limit_crossing();
drop trigger if exists rsvps_notify on public.rsvps;
create trigger rsvps_notify after insert on public.rsvps
  for each row execute function public.notify_limit_crossing();

-- RSVP counts for the admin, next to visitors.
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

-- ── Payments ledger ────────────────────────────────────────────
-- One row per payment (a deposit and the rest are two rows). Recorded by an owner today; the
-- stripe_* columns are for a Stripe webhook to fill later. weddings.payment_status stays the summary.

create table if not exists public.payments (
  id                     uuid primary key default gen_random_uuid(),
  wedding_id             uuid not null references public.weddings (id) on delete cascade,
  amount                 numeric(14, 2) not null check (amount >= 0),
  currency               text not null default 'MMK' check (currency in ('MMK', 'USD')),
  method                 text not null check (method in ('kbzpay', 'wavepay', 'ayapay', 'cbpay', 'bank', 'cash', 'stripe', 'other')),
  status                 text not null default 'succeeded' check (status in ('pending', 'succeeded', 'refunded', 'failed')),
  paid_at                timestamptz not null default now(),
  note                   text check (note is null or length(note) <= 500),
  proof_path             text,  -- screenshot in the private payment-proofs bucket
  stripe_checkout_session text unique,
  stripe_payment_intent  text unique,
  created_at             timestamptz not null default now()
);
create index if not exists payments_wedding_idx on public.payments (wedding_id, paid_at desc);

alter table public.payments enable row level security;
drop policy if exists "admins read payments" on public.payments;
create policy "admins read payments" on public.payments for select to authenticated using ((select public.is_admin()));
drop policy if exists "owners manage payments" on public.payments;
create policy "owners manage payments" on public.payments for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
revoke all on public.payments from anon;
grant select, insert, update, delete on public.payments to authenticated, service_role;

drop trigger if exists payments_audit on public.payments;
create trigger payments_audit after insert or update or delete on public.payments
  for each row execute function public.audit_row();

-- Screenshots are private: no public URL; admins see them through short-lived signed links.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "admins read payment proofs" on storage.objects;
create policy "admins read payment proofs" on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and (select public.is_admin()));
drop policy if exists "owners add payment proofs" on storage.objects;
create policy "owners add payment proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and (select public.is_owner()));
drop policy if exists "owners delete payment proofs" on storage.objects;
create policy "owners delete payment proofs" on storage.objects for delete to authenticated
  using (bucket_id = 'payment-proofs' and (select public.is_owner()));
