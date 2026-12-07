-- photo_limit_of(): callable by signed-in admins and the server only.
--
-- 20261209000000 created it with Supabase's default grants, so anyone with the publishable key could
-- call it over the API. It only returns a number, but it is security definer and reads plan_limits,
-- which anon cannot. Same grants as visitor_limit_of(): authenticated keeps it because the
-- admin_wedding_stats view (security_invoker) calls it as the signed-in admin; enforce_photo_limit()
-- is security definer, so guest-facing photo uploads are unaffected.

revoke all on function public.photo_limit_of(public.weddings) from public, anon;
grant execute on function public.photo_limit_of(public.weddings) to authenticated, service_role;
