-- Visit counting only from the app's server.
--
-- register_invitation_visit accepted any browser id from anyone holding the public key, so a script
-- could register thousands of made-up visitors and fill a paid invitation's visitor limit, locking
-- real guests out. The app now calls it from a server action with the service role, after a per-IP
-- rate limit (take_rate), with a browser id it issued itself in an httpOnly cookie, and only once the
-- guest interacts with the page (so link-preview bots are not counted).
--
-- check_invitation_access stays public: it only answers open / expired / full.

revoke all on function public.register_invitation_visit(text, text, text) from public, anon, authenticated;
grant execute on function public.register_invitation_visit(text, text, text) to service_role;
