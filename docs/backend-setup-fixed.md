# The Day — Backend setup

How the backend is structured, how requests flow through it, the rules it is designed around, what was fixed and added on 2026-12-05, and what comes next. Details live in `README.md`, `supabase/migrations/` and the code paths named below.

---

## 1. Principles

These hold for every change:

- **The UI guests see does not change by accident.** Templates must stay pixel-identical; `pnpm test:visual` compares against a production baseline.
- **Production data comes first.** Back up before any schema or data change. Test every migration on a throwaway Postgres, and on a restored copy of production when it touches existing tables. Apply a migration to production **before** merging the code that needs it.
- **The database enforces the rules.** Row level security (RLS) on every table. Guests never touch tables directly: they call a small set of `security definer` functions that check everything themselves.
- **Admins only.** There are no customer accounts. Admins create and manage every invitation; couples get links.
- **Free plan.** Supabase free tier (no Pro): no built-in backups, so we take our own. Staging is a git branch, not a separate project.
- **Payments**: recorded by hand (Messenger) now, Stripe later.

---

## 2. Structure

### Stack

- **Next.js 16** (App Router, Cache Components / partial prerendering, Turbopack, `src/proxy.ts` as middleware) on **Vercel**.
- **Supabase**: Postgres with RLS, Auth (admins only, TOTP two-step sign-in), Storage.
- **CI** (`.github/workflows/ci.yml`): typecheck, lint, unit tests (including "every table has RLS"). `CODEOWNERS` requires the owner's review for schema, scripts, CI and admin backend.

### Code layout

| Path | What |
|---|---|
| `src/app/w/[slug]/` | Invitation page and its server actions: RSVP, wishes, seat finder, visit counting, calendar file |
| `src/app/g/[slug]/` | Gift invitations (sign-up for gift items) |
| `src/app/admin/` | Admin: login, two-step sign-in, overview, dashboard, packages, security, and per invitation: details, events, media, guests, RSVPs, wishes |
| `src/app/page.tsx`, `showcase/`, `pricing/` | Public marketing pages |
| `src/proxy.ts` | Admin session check and old-URL redirects; optional invitation address (see §6) |
| `src/lib/supabase/server.ts` | `createSupabaseServerClient` (admin, carries auth cookies, RLS applies), `createSupabaseGuestClient` (no cookies, can only call guest functions) |
| `src/lib/supabase/service.ts` | Service-role client, server only, for visit counting |
| `src/lib/admin/auth.ts` | `requireAdmin()`: signed in, in `admin_users`, two-step done when enrolled; returns the role |
| `src/lib/admin/actions/*` | Admin server actions (details, events, guests, media, gifts, payments, packages, weddings, wishes, MFA) |
| `src/lib/admin/schemas.ts`, `forms.ts` | Form parsing and validation (zod) |
| `src/lib/invitation.ts` | `getInvitation()`: loads a published invitation (or a draft for a signed-in admin) |
| `src/lib/visitors.ts` | Invitation access (open/expired), visitor cookie, alias lookup |
| `src/lib/templates.ts` | The design catalogue (`template_key` values) |
| `scripts/` | Backup, import a real wedding, seeding, showcase posters (write scripts refuse production unless `CONFIRM_TARGET` names it) |
| `supabase/migrations/` | Schema, in order; the only way the schema changes |

### Database

**Tables**

| Table | Holds |
|---|---|
| `weddings` | One invitation: link code (`slug`), status (draft/published), design (`template_key`), texts (Burmese/English JSON), package level, visitor/photo limit overrides, `expires_at`, payment status |
| `wedding_events` | The day's schedule |
| `wedding_photos` | Photo album (limit per package) |
| `guests` | Named guests, each with a private token for their personal link |
| `rsvps`, `wishes` | Guest replies and messages |
| `gift_campaigns`, `gift_items`, `gift_signups` | Gift invitations |
| `admin_users` | Who is an admin, and their role (`owner` / `editor`) |
| `plan_limits` | Packages: name, visitor limit, photo limit per level |
| `invitation_visitors` | One row per device that opened an invitation |
| `rate_hits` | Rate-limit counters |
| `admin_notifications` | Limit alerts (75% / 100% of visitors or RSVPs) |
| `payments` | Payment ledger: amount, date, proof screenshot; ready for Stripe ids |
| `audit_log` | Change log: who changed what, before and after |
| `wedding_slug_aliases` | Earlier link codes that redirect to the current one |

**View**: `admin_wedding_stats` (visitors, guests opened, RSVPs, people coming, wishes, photos, last activity, limits).

**Guest functions** (security definer, callable without signing in): `get_invitation`, `check_invitation_access`, `get_public_wishes`, `get_wishes`, `submit_rsvp`, `submit_wish`, `submit_public_wish`, `find_seat`, `mark_invitation_opened`, `resolve_wedding_alias`, `get_gift_campaign`, `submit_gift_signup`.
**Server-only**: `register_invitation_visit`, `take_rate` (service role).
**Admin helpers**: `is_admin()` (requires two-step when enrolled), `is_owner()`, `copy_wedding`, `create_gift_campaign`, `set_wedding_cover`, `move_wedding_photo`.
**Triggers**: `audit_row` (change log), `notify_limit_crossing` (alerts), `enforce_photo_limit`, `guard_package_change` (only owners change an invitation's package, visitor limit or closing date), `keep_slug_alias` (link history), `set_updated_at`.

**Storage**: `wedding-media` (public: photos, music), `payment-proofs` (private; viewed only through short-lived signed URLs).

---

## 3. Design system

### Invitation designs

- Each design is a page component in `src/components/templates/<name>-page.tsx`, chosen by `weddings.template_key` and listed in `src/lib/templates.ts` (name, mood, occasion).
- Shared building blocks (`src/components/invite/`: opening, RSVP, wishes, countdown, music, language switch) take their colours from palette tokens that each design redefines on its wrapper (`.tpl-<name>`), so one component fits every design.
- Every text is stored as `{ my, en }`; pages open in Burmese by default (`?lang=en` / `?lang=my`).
- **CSS loading**: design CSS (`src/app/templates.css`) loads only on invitations (`src/app/w/[slug]/layout.tsx`, `src/app/dev/layout.tsx`). The landing page's scroll-reveal entrances are copied into `src/app/reveal.css`, loaded everywhere; keep the two copies in step. Fonts other than the three every page uses load only where a design uses them.
- **Showcase** (`/showcase`): each design is a live demo invitation (`showcase-<key>`) in a scaled iframe, with a poster image shown first and iframes paused off screen.
- New invitations can start as a copy of a showcase design (`copy_wedding`).

### Backend design rules

- **Guests**: cookie-less client, guest functions only. Each function checks the invitation is published and open, validates inputs, and rate-limits writes.
- **Admins**: every action starts with `requireAdmin()`, validates the form with zod, writes through the admin's own session (so RLS and the change log apply), then revalidates the pages it affects. Destructive or business actions check `role === "owner"`.
- **Multi-step changes** run inside one database function, so they never half-apply.
- **Limits never block guests**: reaching a visitor or RSVP limit only notifies admins. Only `expires_at` closes an invitation to the public.

---

## 4. Flows

### Guest opens an invitation

1. `GET /w/<code>?lang=my&g=<token>` → `getInvitation()` calls `get_invitation` (published only; drafts only for a signed-in admin).
2. Not found → `resolve_wedding_alias(<code>)`: if it is an earlier code, permanent redirect to the current one; otherwise 404.
3. `check_invitation_access` → `open` or `expired`. Expired shows the "closed" page; admins still see everything in the admin.
4. The page renders the chosen design. A personal token loads that guest's name and their RSVP form.
5. After load, `CountVisit` calls the `countVisit` server action: it sets a device cookie (`td_v`), rate-limits by IP (120 per 10 minutes), and calls `register_invitation_visit` with the service role. A device is counted once.
6. Crossing 75% / 100% of the visitor limit inserts an `admin_notifications` row (trigger).

### Guest replies

- RSVP (`submit_rsvp`), wish (`submit_wish` / `submit_public_wish`), seat search (`find_seat`), opened (`mark_invitation_opened`): server actions → guest functions with validation and rate limits. RSVPs are counted against the same limit and notify the same way.

### Admin

1. `/admin/login` (email + password) → if two-step is enrolled, `/admin/mfa` (TOTP) → `is_admin()` is true only at that level.
2. Overview: invitations with stats and limit badges, "Needs attention" notifications; `/admin/dashboard` for KPIs.
3. Create an invitation (blank or copied from a showcase design) → edit details, events, media, guests → publish → copy guest links.
4. Payments: record each payment with amount, date and screenshot; the invitation's payment status follows.
5. Owners only: packages and limits (`/admin/packages`), changing the link code, deleting, changing roles.
6. Every change is written to `audit_log`.

### Changing a link code

Owner saves a new code in Details → Link → `weddings.slug` updates → trigger `keep_slug_alias` stores the old code in `wedding_slug_aliases` (and refuses a code another invitation still answers to) → old links redirect permanently to the new one.

### Releasing a change

Branch → PR (CI must pass) → if it has a migration: back up production, test the migration on a restored copy, apply it to production → merge → Vercel deploys main.

---

## 5. What we did (2026-12-05)

| # | Change | Migration | Production |
|---|---|---|---|
| Phase 0 | Production backup script, write guard for scripts, RLS test, CI, CODEOWNERS | — | — |
| Phase 1 | Baseline of the production schema (plans, visitor limits, expiry, rate limiting); visit counting from the server only (closed a way to inflate counts) | `20261205000000`, `20261205010000` | applied |
| Gift | Gift invitations | `20261122100000` | applied |
| Phase 2 | Change log, owner/editor roles, single-transaction changes, two-step sign-in | `20261205020000` | applied |
| Phase 3 | Payment status per invitation, copy from a showcase design, business view in the admin | `20261206000000` | applied |
| PO decisions | Limits notify admins instead of closing; RSVP limit = visitor limit; expiry closes for the public only; payments ledger with screenshots | `20261207000000` | applied |
| Phase 4 | Custom link codes with redirects from old codes; design CSS only on invitations; optional invitation address (off) | `20261208000000` | applied |
| Team | Package names and photo limits, `/admin/packages`, `/admin/dashboard`, admin draft preview | `20261209000000` | applied |

**Backups taken** (`pg_dump --schema=public`, `D:\Backups\the-day\`), one before each production migration: `public-before-visit-lockdown`, `-gift`, `-phase2`, `-phase3`, `-limits-payments`, `-custom-links` (all 2026-12-05). JSON and media backups: `pnpm backup:production`.

**Fixed along the way**

- Schema drift: production had changes made by hand in the dashboard; now captured in the baseline migration.
- Visit counting could be inflated from the browser; now server-only with per-IP rate limits.
- Landing page lost its scroll animations after the design CSS moved to invitations only; fixed with `reveal.css` (PR #8).
- Custom-link code reached main before its migration; the migration was tested on a copy of production and applied the same day.
- Lesson: never merge a PR whose migration is not yet in production, and never merge work-in-progress commits.

---

## 6. Plan (next)

**Owner / team**

- [ ] **Invitation address (subdomain)**: undecided; discuss with the team whether to use one and its name. The code is ready and stays off until `NEXT_PUBLIC_INVITE_ORIGIN` is set; setup steps go into the README once decided.
- [ ] Change the admin email from `admin@example.test` to a real one and enroll two-step sign-in.
- [ ] Assign owner / editor roles if there are editors.

**Backend**

- [ ] Deliver limit alerts outside the admin (Telegram bot or email; choose a provider).
- [ ] Stripe Checkout and webhook writing into the `payments` ledger.
- [ ] Daily backups (`pnpm backup:production` + `pg_dump`) on a schedule, since the free plan keeps none.
- [ ] Revoke public execute on `photo_limit_of()` (harmless today, but guests do not need it).
- [ ] Review `getInvitation`'s draft fallback: every unknown link makes a second, cookie-based call; check its cost on `/w/...` and limit it to admin previews if needed.
- [ ] Optional staging Supabase project (the free plan allows two) for testing migrations.

**Product**

- [ ] Designs and wording stored in the database (add a design without a code change); scope with the PO.
- [ ] Default expiry policy (for example 30 days after the event).

---

## 7. How to check

- **Migrations**: local PostgreSQL 18 with Supabase stubs → apply all migrations → test SQL. For changes to existing tables, restore a production `pg_dump` (drop its `pg_attver` lines) and apply there first.
- **UI unchanged**: `pnpm test:visual:baseline` (from production) → `pnpm build && pnpm start` → `pnpm test:visual`.
- **Code**: `pnpm test`, typecheck and lint; CI runs them on every push.
