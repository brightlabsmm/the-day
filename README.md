# THE DAY

Bilingual (Burmese / English) digital wedding invitations by Bright Labs. A guest opens a personal link, taps the seal on an animated sleeve, and sees the invitation: cover, message, programme, countdown, photo album, gift QR codes, optional music and a wishes wall. Couples are managed from a small admin area.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, Motion and Supabase (Postgres, Auth, Storage).

## Guest links

```
/w/<wedding-slug>?g=<guest-token>&lang=my|en
```

- `g` is optional. Without it the invitation is public: "Dear Honoured Guest" on the sleeve and, if the wedding has **Open wishes wall** switched on, anyone can read and add wishes. Weddings that use personal links keep the wishes wall for guests with a valid token.
- `g` is the guest's personal token (for example `ko-aung-7k2fp3qx`). Without a valid token the invitation still opens, but without the guest's name, the wishes wall or open tracking.
- `lang` wins over the guest's saved choice (cookie). Burmese is the default.
- A guest is marked as opened when they tap the seal, not on page load, so link-preview bots do not count.
- Previews (Open Graph) show the couple's names and cover photo, never a guest name. Pages are `noindex`.

## Gift invitations

A separate product from weddings: a premium page with twelve gifts ("blessings") to unlock, at

```
/g/<campaign-slug>?lang=my|en
```

- Visitors pick a gift in one of three views: **lotus petals** on a pond, an **astrolabe** of stars, or a table of **oracle cards**. Each gift shows a description, an optional code to copy and, depending on its kind, a tone to play (`audio`), a quoted excerpt (`book`) or a card to flip (`oracle`). The centre of the lotus/astrolabe opens the last gift.
- What a visitor has unlocked is remembered in their browser only (localStorage). **My Gifts Vault** lists their codes.
- The **E-Invitation** form saves name, contact and intention to `gift_signups` (honeypot, 30 s cookie cooldown, 40 per 10 minutes per campaign) and shows the campaign's VIP code.
- Admins create and edit campaigns under **/admin → Gift invitations** (twelve gift slots each; a slot with no title is hidden) and read sign-ups there. Tables are admin-only; visitors only use `get_gift_campaign` and `submit_gift_signup`.
- The seed includes a demo, `/g/lotus-sanctuary`. Without a database, `/dev/gift?lang=en` previews it in development.

## Run it locally

Requirements: Node 22+, pnpm, Docker (for the local Supabase stack).

```bash
pnpm install
cp .env.example .env.local
pnpm db:start            # starts local Supabase
pnpm exec supabase status -o env   # copy the URL and keys into .env.local
pnpm db:reset            # applies migrations + demo seed, uploads demo photos
pnpm seed:admin          # creates a local admin (set ADMIN_EMAIL / ADMIN_PASSWORD first)
pnpm dev
```

Then open <http://localhost:3000/w/thukha-maythet?g=ko-aung-7k2f> for the demo invitation and <http://localhost:3000/admin> for the admin.

| Script | What it does |
| --- | --- |
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm typecheck`, `pnpm lint`, `pnpm test` | Checks (tests use Vitest) |
| `pnpm db:start` / `db:stop` | Local Supabase |
| `pnpm db:reset` | Re-apply migrations and seed, then run `seed:media` |
| `pnpm db:types` | Regenerate `src/lib/supabase/database.types.ts` |
| `pnpm seed:media` | Upload demo photos and a placeholder gift QR |
| `pnpm seed:showcase` | Create the sixteen fictional demo weddings used by `/showcase` |
| `pnpm import:wedding <folder>` | Create or update a real wedding from `wedding.json` plus its image files (see below) |
| `pnpm seed:admin` | Create or reset the local dev admin (local Supabase only) |
| `pnpm check:db` | Sanity-check the database setup |
| `pnpm backup:production` | Read-only backup of production: every table as JSON and the media bucket (see below) |
| `pnpm test:visual` / `test:visual:baseline` | Pixel comparison of every design and the public pages against production |
| `pnpm showcase:posters [base-url] [keys…]` | Pictures of each design's opening screen for `/showcase` |

## Page designs

Each wedding picks a design in the admin (**Details → Page design**):

| Design | Look |
| --- | --- |
| `classic` | Printed card in a paper sleeve, gold foil names, album page |
| `editorial` | Black and white, full-screen photo, giant monogram and type |
| `envelope` | Cream envelope with a wax seal, script lettering |
| `theatre` | Velvet curtains and a spotlit stage, "Act I, II, III" programme, flip-card countdown |
| `record` | Seaside blues: the hero starts washed out in white and clears to the cover photo, over a cream line-art record that spins and plays the wedding song, and the story as a track-by-track player |
| `wildflower` | Peach and olive: a wildflower wreath (side garlands, foliage over the top and under the foot, ribbon bows) grows in around the names and each line fades up in turn, scalloped frames for countdown, programme, dress code and venue, arch-topped photos |
| `shutters` | Blue wooden shutters swing open (on their own, on tap, or skipped) onto a sunlit view; whitewash, bougainvillea pink, arched window-frame photos |
| `silk` | Blush silk drape lifts away from a calm ivory page: soft petals, a month calendar you can page through, boxed countdown, tap-to-expand schedule rows, rounded cards, sage green |
| `midnight` | Deep navy night sky with twinkling gold stars; tap the moon to enter, constellation divider, month calendar, glowing cards |
| `lantern` | Warm dusk of paper lanterns; tap the big lantern to release it, amber glow, plum cards |
| `polaroid` | Kraft-paper scrapbook: the cover photo develops on a polaroid you tap to open, taped tilted polaroid photos, tomato-red accents |
| `botanical` | Sage-green leaves part like a garden gate. Leafy sprigs frame the names, with a calm cream page and green accents. |
| `artdeco` | Black and gold geometry. A sunburst gate splits open to a glamorous page of fans, gold lines and bold lettering. |
| `sunrise` | A sun rises over layered peach hills to open the page. Warm coral, soft cream and a hopeful new-day feel. |
| `spotlight` | Dark velvet curtains under a spotlight open by themselves onto a full-screen photo hero with script names on the left |
| `garden` | Quiet sepia film look: a full-screen sepia cover with script names and an outlined RSVP button, a taupe page in a typewriter face with serif capitals, and a stack of photos to close; no opening screen |
| `ribbon` | Hand-drawn light pink and cobalt blue: brush-script names over a toast of champagne glasses, arched photos, line drawings for the ceremony, reception, dress code and schedule, and a ribbon to close; no opening screen |
| `renewal` | Olive green and cream botanical: a monogram entwined with a painted tulip, oval photographs with flowers laid over them, bordered detail cards, the program inside an arch, numbered FAQs and coordinator cards; no opening screen. Flower artwork is supplied per wedding (`art` in the import file) |
| `scrapbook` | Paper scrapbook: rust-red handwriting, a polaroid and pressed flowers on the cover, masking-tape buttons, collage drawings for venue, attire, kids and parking, a program between pressed flowers and a kraft envelope of contact cards; no opening screen. Artwork is supplied per wedding (`art` in the import file) |
| `scratch` | Rose-pink page; the opening is a champagne scratch circle over the cover photo (scratch to reveal the names, or tap "You are invited"), then calendar and hearts |

All twenty share the same content, Burmese/English switch, countdown, schedule, photos, gift QR codes and wishes. The four newer designs also show, when filled in on the Details tab: **Our story**, **Dress code** (colour swatches), **RSVP** (accept or decline, number of guests, note; replies on the admin **RSVPs** tab), an **FAQ** accordion, a **Good to know** grid of tips (parking, transport, weather), **Find your seat** (guests type their name and see their table; turn it on in Details and set tables on the Guests tab), and **Add to Google Calendar / .ics** buttons. They fade sections in on scroll, and schedule rows open on click to show the venue. They live in `src/components/invite` (classic) and `src/components/templates` (the others, with palettes in `src/app/templates.css`). With five or more photos, the first three go in an overlapping **collage** under "Our story" (the rest in the gallery) with an original watercolour illustration tile among them (sea and sailboat, blossoms, dusk hills or night sky; drawn in code in `art.tsx`). Each design picks its own arrangement (`collage.tsx`: mosaic, scatter or stack). `/showcase` shows all twenty side by side using fictional demo weddings created by `pnpm seed:showcase` (generated artwork, no real people).

## Adding a real wedding

Put the couple's details and images in a folder that is **not committed** (`private/` is gitignored; it can hold family names, payment QR codes and photos), then:

```bash
pnpm import:wedding private/<couple>
```

Leave `slug` out of a new couple's `wedding.json`: the first import gives them a random 12-character link code (for example `/w/g4tc58rfan5e`, so the link does not show their names and cannot be guessed) and writes it back into the file, so later imports update the same wedding. Keep that file; the code is how the wedding is found.

`wedding.json` holds names, `template_key`, an optional `music` file (mp3, m4a, aac or ogg), texts (`{"my": "...", "en": "..."}`), `good_to_know`, `seating_enabled` and `guests` (`[{"name", "name_my", "table"}]`), `cover_text` (top corner labels, script line and footer printed on the card), events (times in the wedding's timezone), photos and gift QR images. The script writes to whatever `NEXT_PUBLIC_SUPABASE_URL` points at; for production use `.env.ops-production` and `CONFIRM_TARGET` (see Environments, backups and safety). Re-running replaces events, photos and gift images but keeps guests and wishes. QR codes photographed from print need a white margin around them to scan; check each one with a phone before publishing.

Open wishes walls rely on a honeypot field, a 30-second cooldown per browser and a limit of 30 public wishes per 10 minutes per wedding. Hide anything unwanted from the **Wishes** tab in the admin.

## Admin

`/admin` (email + password). Per wedding:

- **Guests**: add guests (with an optional table for "Find your seat"), copy their Burmese or English link, see who has opened.
- **Details**: names, messages, family lineage, draft/published, wish settings.
- **Events**: ceremony and reception times (entered in the wedding's timezone), venues, maps links.
- **Media**: photos (max 8, cover, order), gift QR codes (display only), background music.
- **Wishes**: hide or show individual wishes.

An account can use the admin only if it has a row in `admin_users`.

### Payments and starting from a showcase design

- **Details → Package** records the payment summary (not paid yet, deposit, paid in full, refunded). **Details → Payments** lists each payment (`payments`): amount and currency, how it was paid (KBZPay, WavePay, AYA Pay, CB Pay, bank, cash, card), date, status, a note and a **screenshot**, stored in the private `payment-proofs` bucket and opened through a link that expires after an hour. Only owners record or delete payments; every change is in the change log.
- **Stripe** is prepared, not connected: `payments.method = 'stripe'` and the `stripe_checkout_session` / `stripe_payment_intent` columns are where a checkout webhook will record card payments.
- **New wedding / New birthday** can **start with the design’s sample wording and schedule**: it copies that design’s showcase demo (wording, events, dress code, FAQ, story, tips, look) into a new draft under the couple’s names, without its photos, music or gift QR codes, and without showcase-only settings (English only, The Day’s contact line). The admin then edits it.
- The **Invitations** list shows couples first, each with its package level, payment and visitors; the showcase demos are kept apart below.

### Roles, two-step sign-in and the change log

- **Roles** (`admin_users.role`): an **owner** can do everything; an **editor** can add and change content but cannot delete anything (events, photos, guests, sign-ups) or change a couple's package. The database enforces this (delete policies use `is_owner()`, and a trigger guards `plan_level`, `visitor_limit`, `expires_at`); the admin shows a plain message instead.
- **Two-step sign-in**: **Security → Set up an authenticator app** (Google Authenticator, Microsoft Authenticator, 1Password…). From then on every sign-in asks for the 6-digit code (`/admin/mfa`), and `is_admin()` refuses a session that has not given it, so a leaked password alone opens nothing. Admins who have not set it up are unaffected. TOTP must be enabled in the Supabase dashboard (Authentication → Multi-Factor).
- **Change log** (`audit_log`): every insert, update and delete on the content tables, by admins and by guests, with the row before and after; a deleted event, photo, guest or wish can be read back from it. **Security** lists the last 30 changes. Admins can read it; nobody can edit it through the API.
- Changing the cover, reordering photos and creating a gift campaign each run in one transaction (`set_wedding_cover`, `move_wedding_photo`, `create_gift_campaign`).

### Packages, visitor limits and closing dates

**Details → Package** sets the level the couple bought (`plan_limits`: level 1 = 1,000, 2 = 3,000, 3 = no limit), an optional limit just for this invitation, and an optional closing date. It also shows visitors so far, personal links opened, RSVPs and wishes (`admin_wedding_stats`).

- A **visitor** is a device (an id the server sets in the httpOnly cookie `td_v`) or a guest with a personal link; opening it again on the same device does not count again. It is counted on the guest's first tap, scroll or key press, so link-preview bots are not, through a server action that rate-limits each network (120 new visitors per 10 minutes) before calling `register_invitation_visit` with the service role. Guests cannot call that function themselves.
- The **RSVP limit is the same number** as the visitor limit.
- **Reaching a limit never closes the invitation**, and guests see nothing different. Admins are told instead: at **75 %** and again at **100 %** of visitors or of RSVPs, a row is added to `admin_notifications` (once each), shown under **Needs attention** at the top of **Invitations**; each invitation's tile also shows how much of its limit it has used from 75 %.
- After the **closing date** guests see a short notice, RSVPs, wishes and the seat finder stop, and the invitation stays in the admin. To **reopen** it at the couple's request, clear the closing date or move it later.
- Counting needs `SUPABASE_SECRET_KEY` in the deployed app's server environment (never a `NEXT_PUBLIC_` name). `/w/showcase-*` demos and showcase previews are never counted.

## How it is put together

- `supabase/migrations/` holds the schema. Tables are admin-only under Row Level Security; guests reach data only through `SECURITY DEFINER` functions (`get_invitation`, `mark_invitation_opened`, `get_wishes`, `submit_wish`, `submit_rsvp`, `find_seat`) that check the guest token or the wedding slug. `find_seat` returns only a name and table, at most six matches, and only when the couple switched seating on.
- Translatable text is stored as `{"my": "...", "en": "..."}` and read with `t()`; a missing language falls back to the other.
- `src/app/w/[slug]` is the guest page, `src/app/admin` the admin, `src/proxy.ts` refreshes the admin session. Every admin page and action re-checks the admin with `requireAdmin()`.
- Uploads go through Server Actions (limit 16 MB). Photos are decoded, auto-rotated, resized to 2400 px and re-encoded as WebP, which also strips EXIF data such as GPS location.

## Deploying

1. Create a hosted Supabase project and apply the migrations: `supabase link` then `supabase db push`. Do not run `supabase/seed.sql` or the `seed:*` scripts against production.
2. Create your admin user in the Supabase dashboard (Auth), then add them: `insert into public.admin_users (user_id) values ('<user id>');`
3. Deploy the app (for example on Vercel) with:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`: the public origin, used for link previews and copied guest links
4. `SUPABASE_SECRET_KEY` is used on the server only, for visitor counting (see Packages, visitor limits and closing dates); never give it a `NEXT_PUBLIC_` name.

### Invitation address (subdomain)

Customers' invitations can live on their own address, apart from the main site, for example `https://invite.example.com/aung-and-may` instead of `https://the-day.brightlabsmm.com/w/aung-and-may`. Without it, everything works as before on `/w/<code>`.

1. Pick the subdomain (for example `invite.brightlabsmm.com`). It is printed on every shared link, so choose it once.
2. **Vercel** → the project → Settings → Domains → add the subdomain to the production deployment.
3. **DNS** (wherever `brightlabsmm.com` is managed): add the record Vercel shows, normally `CNAME invite → cname.vercel-dns.com`. Vercel issues the certificate itself.
4. **Vercel** → Settings → Environment Variables (Production): `NEXT_PUBLIC_INVITE_ORIGIN=https://invite.brightlabsmm.com` (no trailing slash), then redeploy: `NEXT_PUBLIC_*` values are built into the pages.
5. Check: `https://invite…/<code>` opens the invitation, `https://invite…/admin` sends you to the main site, and an old `https://the-day…/w/<code>` link still opens.

What it does (`src/proxy.ts`): on the invitation address, `/<code>` is served by `/w/<code>`; the pages' own files (`/_next/`, `/w/`, `/g/`, images, posters) pass through; anything else redirects to the main site, so the admin never runs there. Copied guest links in the admin and the showcase previews use the invitation address once it is set.

### Custom links

An owner can change an invitation's link code (admin → the invitation → Details → **Link**), for example from `g4tc58rfan5e` to `aung-and-may`. Every earlier code is kept in `wedding_slug_aliases` and redirects permanently to the current one, so links already sent in Messenger, Viber or print keep working. A code another invitation still answers to cannot be taken, and codes of drafts do not redirect.

Link codes are lowercase letters, numbers and dashes, at most 60 characters. These names are reserved because the site uses them: `admin`, `w`, `g`, `api`, `dev`, `showcase`, `pricing`, `landing`, `brand`, `backgrounds`, `new` (`RESERVED_SLUGS` in `src/lib/site.ts`; add any new top-level route there).

### Styles

Each design's CSS (`src/app/templates.css`) loads only on invitations (`src/app/w/[slug]/layout.tsx`, `src/app/dev/layout.tsx`), so the landing, showcase, pricing and admin pages stay light. The scroll-reveal entrances that the landing page also uses are copied into `src/app/reveal.css`, loaded everywhere; keep the two copies in step.

## Environments, backups and safety

Production holds real couples' guests, wishes and photos. Three rules keep it safe:

- **Local work never points at production.** `.env` / `.env.local` should hold a local stack or a staging project. Production keys live only in Vercel and, for the backup and for real imports, in `.env.ops-production` (gitignored, never shared).
- **Scripts that write refuse a hosted project unless it is named.** `import:wedding`, `seed:*` and `check:db` stop when `NEXT_PUBLIC_SUPABASE_URL` is not local, unless `CONFIRM_TARGET` is that project's ref. Back up first:

  ```powershell
  pnpm backup:production
  $env:CONFIRM_TARGET = "<project-ref>"; pnpm exec tsx --env-file=.env.ops-production scripts/import-wedding.ts private/<couple>
  ```

- **Back up before any change to production data or schema, and daily while on the free plan** (it keeps no backups of its own). `pnpm backup:production` saves every table as JSON into `<BACKUP_DIR>/<project-ref>/<date-time>/` and mirrors the media bucket into `<BACKUP_DIR>/<project-ref>/media/`, downloading only new files. `BACKUP_DIR` defaults to `~/the-day-backups`; keep it outside the repository. It does not save functions, policies or the auth schema; for a full restorable copy also run `pg_dump` with the connection string from the dashboard (**Connect → Session pooler**), which asks for the database password:

  ```powershell
  & "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" "host=<pooler-host> port=5432 dbname=postgres user=postgres.<project-ref> sslmode=require" --schema=public --format=custom --no-owner --no-privileges -f <BACKUP_DIR>\public.dump
  ```

Every push and pull request runs CI (`.github/workflows/ci.yml`): typecheck, lint and tests, including a test that every table created in `supabase/migrations/` turns on row level security.

## Notes

- The demo wedding's venue, family lineage and wording are intentionally placeholders ("TBC").
- Next.js 16 has breaking changes from older versions. See `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework-level code.
