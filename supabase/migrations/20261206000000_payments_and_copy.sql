-- Phase 3: what the couple has paid, and starting a new invitation from a showcase design.

-- ── Payment ────────────────────────────────────────────────────
-- Payment happens outside the app (Messenger, a bank or wallet transfer); the admin records it here.

alter table public.weddings
  add column if not exists payment_status text not null default 'unpaid',
  add column if not exists payment_note   text,
  add column if not exists paid_at        timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'weddings_payment_status_check') then
    alter table public.weddings add constraint weddings_payment_status_check
      check (payment_status in ('unpaid', 'deposit', 'paid', 'refunded'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'weddings_payment_note_check') then
    alter table public.weddings add constraint weddings_payment_note_check
      check (payment_note is null or length(payment_note) <= 500);
  end if;
end $$;

-- Showcase demos are not sold.
update public.weddings set payment_status = 'paid' where slug like 'showcase-%' and payment_status = 'unpaid';

-- Only owners record payments, as with the package (scripts with the service role may too).
create or replace function public.guard_package_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.plan_level, new.visitor_limit, new.expires_at, new.payment_status, new.payment_note, new.paid_at)
       is distinct from (old.plan_level, old.visitor_limit, old.expires_at, old.payment_status, old.payment_note, old.paid_at)
     and (select auth.uid()) is not null
     and not public.is_owner() then
    raise exception 'Only an owner can change the package, visitor limit, closing date or payment.' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- ── Start from a showcase design ───────────────────────────────
-- A new draft with a design's showcase wording, schedule, dress code, FAQ, story, tips and look,
-- under the couple's names. Photos, music and gift QR codes are not copied: they belong to the
-- demo's files, and the couple brings their own. Runs as the caller, so row level security applies.

create or replace function public.copy_wedding(p_from text, p_slug text, p_one jsonb, p_two jsonb)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  src public.weddings;
  v_id uuid;
begin
  select * into src from public.weddings where slug = p_from;
  if not found then
    raise exception 'There is no invitation % to start from.', p_from using errcode = 'P0002';
  end if;

  insert into public.weddings (
    slug, status, template_key, partner_one_name, partner_two_name, monogram, tagline, invitation_text,
    family, note, closing_quote, gift_methods, theme, timezone, wishes_enabled, wishes_editable,
    cover_text, public_wishes, dress_code, faq, story, rsvp_enabled, good_to_know, seating_enabled
  )
  values (
    p_slug, 'draft', src.template_key, p_one, p_two, null, src.tagline, src.invitation_text,
    src.family, src.note, src.closing_quote, '[]'::jsonb, src.theme, src.timezone, src.wishes_enabled, src.wishes_editable,
    -- Showcase-only flags: English only, and The Day's own contact line.
    src.cover_text - 'english_only' - 'contact', src.public_wishes, src.dress_code, src.faq, src.story, src.rsvp_enabled, src.good_to_know, src.seating_enabled
  )
  returning id into v_id;

  insert into public.wedding_events (wedding_id, kind, title, starts_at, ends_at, myanmar_date_text, venue_name, venue_address, map_url, sort_order)
  select v_id, kind, title, starts_at, ends_at, myanmar_date_text, venue_name, venue_address, map_url, sort_order
    from public.wedding_events where wedding_id = src.id;

  return p_slug;
end;
$$;

revoke all on function public.copy_wedding(text, text, jsonb, jsonb) from public, anon;
grant execute on function public.copy_wedding(text, text, jsonb, jsonb) to authenticated;
