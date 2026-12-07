-- Telegram delivery for the limit notifications (75 % / 100 % of visitors or RSVPs).
--
-- admin_notifications rows are still written by notify_limit_crossing(). After a visit or RSVP the
-- server (service role) sends the rows that have no telegram_sent_at yet and stamps them, so every
-- notification goes to Telegram once.

alter table public.admin_notifications
  add column if not exists telegram_sent_at timestamptz;

-- 20261207000000 meant admins to update read_at only ("grant update (read_at)"), but the table-wide
-- UPDATE that 20261122000000 gave authenticated was never taken back, so admins could change every
-- column. Narrow it for real: the admin only ever marks notifications read.
revoke update on public.admin_notifications from authenticated;
grant update (read_at) on public.admin_notifications to authenticated;

-- Notifications created before this migration were already seen in the admin: don't send them now.
update public.admin_notifications set telegram_sent_at = created_at where telegram_sent_at is null;

create index if not exists admin_notifications_unsent_idx
  on public.admin_notifications (created_at)
  where telegram_sent_at is null;
