# The Day — Backend ပြောင်းလဲမှုများ (2026-12-05) နှင့် နောက်လာမည့် အလုပ်များ

ဒီ document က 2026-12-05 တစ်ရက်တည်းမှာ လုပ်ခဲ့တဲ့ backend ပြောင်းလဲမှု အားလုံး၊ production DB ရဲ့ လက်ရှိအခြေအနေ၊ deploy လုပ်ရမည့် အဆင့်တွေနဲ့ နောက်ဆက်လုပ်ရမည့် အလုပ်တွေကို စုထားတာပါ။ Code အသေးစိတ်က `README.md` နဲ့ `supabase/migrations/` ထဲမှာ ရှိပါတယ်။

**မူဝါဒ (မပြောင်းရ):**

- လက်ရှိ template/UI တွေ pixel တစ်ခုမှ မပြောင်းရ (visual regression test နဲ့ စစ်)။
- Production DB ကို မထိခင် backup အရင်ယူ။ Migration တိုင်းကို local စမ်းသပ် DB မှာ အရင်စမ်း။
- Customer login မရှိ၊ admin ကပဲ invitation ဖန်တီး။ ငွေပေးချေမှု = Messenger (ယခု)၊ Stripe (နောက်မှ)။
- Supabase free plan (Pro မသုံး)။ Staging = git branch သာ။

---

## 1. ယနေ့ ပြီးသွားတဲ့ အလုပ်များ (main ထဲ merge ပြီး)

### Phase 0 — Safety (PR #1)

- `pnpm backup:production`: table တိုင်းကို JSON အဖြစ်၊ media bucket ကို mirror အဖြစ် backup ယူ (`scripts/backup-db.ts`)။
- Write guard: `import:wedding`, `seed:*`, `check:db` script တွေက hosted project ကို `CONFIRM_TARGET=<project-ref>` မပါရင် ငြင်းတယ် (`scripts/lib/target.ts`)။
- CI (`.github/workflows/ci.yml`): typecheck, lint, test — migration ထဲက table တိုင်း RLS ဖွင့်ထားကြောင်း test ပါ။
- `CODEOWNERS`: schema, write script, CI, admin backend ပြောင်းရင် owner review လို။

### Phase 1 — Production baseline + visitor limits (PR #3)

- `20261205000000_production_baseline_plans_visitors.sql`: production မှာ dashboard ကနေ တိုက်ရိုက်ပြင်ခဲ့တာတွေ (schema drift) ကို migration အဖြစ် မှတ်တမ်းတင်။ Package (plan level)၊ visitor limit၊ closing date (`expires_at`)၊ rate limiting (`rate_hits`, `take_rate`)။
- `20261205010000_visit_counting_server_only.sql`: visitor ရေတွက်တာကို server ကနေပဲ (service role) လုပ်နိုင်အောင်ပိတ်။ Browser ကနေ `register_invitation_visit` ကို တိုက်ရိုက်ခေါ်ပြီး count တိုးလို့မရတော့ (DoS ပြင်ပြီး)။
- Visitor = device တစ်ခု (`td_v` cookie)၊ IP တစ်ခုချင်း 600 စက္ကန့်မှာ 120 ကြိမ် ကန့်သတ်။

### Phase 2 — Admin security (PR #4)

- `20261205020000_audit_roles_transactions.sql`:
  - **Change log** (`audit_log`): weddings, guests, events, photos, payments စတဲ့ table တွေမှာ ဘယ်သူ ဘာပြောင်းလဲ trigger နဲ့ မှတ်။
  - **Roles**: `owner` / `editor`။ ဖျက်ခြင်း၊ package/limit ပြောင်းခြင်း၊ link ပြောင်းခြင်းတွေ owner သာ။
  - **Single-transaction** RPC: တစ်ခုထဲမှာ အများကြီးပြောင်းတဲ့ အလုပ်တွေ တစ်ဝက်တစ်ပျက် မဖြစ်အောင်။
  - **Two-step sign-in (MFA, TOTP)**: MFA enroll ထားတဲ့ admin က aal2 မရောက်မချင်း admin data မမြင်ရ (`is_admin()` က aal2 စစ်)။ `/admin/mfa`, `/admin/security` page။

### Phase 3 — Business (PR #5)

- `20261206000000_payments_and_copy.sql`: invitation တစ်ခုချင်း `payment_status` / `payment_note` / `paid_at`၊ showcase design ကနေ invitation အသစ် copy လုပ်တဲ့ `copy_wedding`။
- Admin overview: couple invitation တွေ အပေါ်၊ showcase demo တွေ ခေါက်ထား၊ limit badge။

### PO ဆုံးဖြတ်ချက်များ — Limits notify + payments ledger (PR #6)

- `20261207000000_limits_notify_payments.sql`:
  - Visitor limit ပြည့်လည်း invitation **မပိတ်**၊ guest ကို notice **မပြ**။ Admin ကို 75% နဲ့ 100% မှာ notification (`admin_notifications`)။
  - RSVP limit = visitor limit (အတူတူ)၊ 75%/100% notify။
  - `expires_at` ကျော်ရင် public အတွက်ပိတ်၊ admin မှာ ဆက်မြင်ရ၊ admin က ပြန်ဖွင့်နိုင်။
  - **Payments ledger** (`payments`): paid/unpaid၊ ပမာဏ၊ ငွေလွှဲ screenshot (private bucket `payment-proofs`၊ signed URL နဲ့ပဲကြည့်)၊ ရက်စွဲ။ Stripe အတွက် column နေရာ ချန်ထား။
- Admin overview မှာ "Needs attention" notification list။

### Phase 4 — Customer delivery (PR #7 + ယခု PR)

- **Invitation subdomain** (`NEXT_PUBLIC_INVITE_ORIGIN`): set လုပ်ရင် invitation တွေကို `https://<subdomain>/<link-code>` နဲ့ ဖွင့်ရ (`src/proxy.ts` က `/w/<code>` သို့ rewrite)။ အဲဒီ subdomain ပေါ်မှာ invitation နဲ့ asset ကလွဲရင် ကျန်တာအားလုံး main site ကို redirect။ Admin ထဲက copy link တွေ၊ showcase preview တွေ subdomain ကို အလိုလိုသုံး။ Env var မ set ရင် ယခင်အတိုင်း `/w/<code>`။
- **Custom link** (`20261208000000_custom_links.sql`): owner က invitation ရဲ့ link code ကို ပြောင်းနိုင် (ဥပမာ `g4tc58rfan5e` → `aung-and-may`)။ Link အဟောင်းကို `wedding_slug_aliases` မှာ သိမ်းပြီး link အသစ်ကို permanent redirect — Messenger/Viber/print ထဲ ပို့ပြီးသား link တွေ မပျက်။ တခြား invitation က link အဟောင်းကို ယူသုံးလို့မရ။ Draft invitation link အဟောင်းက redirect မဖြစ်။ Admin → invitation → Details → **Link** card။
- **CSS ခွဲခြင်း**: design အားလုံးရဲ့ CSS (`templates.css`, ~2,300 lines) ကို invitation page (`/w/...`, `/dev/...`) တွေမှာပဲ load။ Landing/showcase/pricing/admin က မ load တော့လို့ ပိုပေါ့။ Landing သုံးတဲ့ scroll-reveal animation rule တွေကို `src/app/reveal.css` အဖြစ် ခွဲထား (အောက်က ပြဿနာ ကြည့်)။

### Team ရဲ့ ယနေ့ ပြောင်းလဲမှုများ (main)

- `20261209000000_package_photo_limits.sql`: package မှာ `name`, `photo_limit` (default 8)၊ invitation တစ်ခုချင်း `photo_limit` override၊ `photo_limit_of()`၊ photo limit trigger က hardcoded 8 အစား ဒါကိုသုံး။ `/admin/packages` page (owner သာ ပြင်)။
- `/admin/dashboard`: KPI dashboard (`src/lib/admin/dashboard.ts`, test ပါ)။
- `getInvitation`: draft invitation ကို sign in ဝင်ထားတဲ့ admin preview လုပ်နိုင် (cookie session နဲ့ ဒုတိယအကြိမ်ခေါ်)။
- Landing/showcase/pricing header-footer တူအောင်၊ design ၇ ခုပဲ ပြ၊ marketing docs။

---

## 2. Production DB လက်ရှိအခြေအနေ

| Migration | Production |
|---|---|
| `20261122100000_gift_invitations` | apply ပြီး |
| `20261205000000_production_baseline_plans_visitors` | apply ပြီး |
| `20261205010000_visit_counting_server_only` | apply ပြီး |
| `20261205020000_audit_roles_transactions` | apply ပြီး |
| `20261206000000_payments_and_copy` | apply ပြီး |
| `20261207000000_limits_notify_payments` | apply ပြီး |
| `20261208000000_custom_links` | apply ပြီး (2026-12-05 22:3x၊ production copy ပေါ်မှာ အရင်စမ်းပြီးမှ) |
| `20261209000000_package_photo_limits` | apply ပြီး (team) |

**Backup များ** (`D:\Backups\the-day\`, `pg_dump --schema=public` custom format): migration တိုင်းမတိုင်ခင် တစ်ခုစီ —
`public-before-visit-lockdown`, `-gift`, `-phase2`, `-phase3`, `-limits-payments`, `-custom-links` (2026-12-05)။ JSON + media backup: `D:\Backups\the-day\<project-ref>\`။

Restore (လိုအပ်မှသာ၊ owner ခွင့်ပြုချက်နဲ့):
`pg_restore --clean --if-exists --no-owner -d "<connection string>" <file>.dump`

---

## 3. ယနေ့ တွေ့ပြီး ပြင်ထားတဲ့ ပြဿနာ

- **Landing scroll animation ပျောက်ခြင်း (production)**: PR #7 (Phase 4 WIP) main ထဲ ရောက်ပြီး deploy ဖြစ်တော့ `templates.css` ကို root layout ကနေ ဖယ်ထားတာကြောင့် landing `/` ရဲ့ `<Reveal>` animation (`.tpl-reveal` rule) မပါတော့။ Content ပျောက်တာမဟုတ် (animation မရှိဘဲ ချက်ချင်းပေါ်)။ **ပြင်ပြီး**: `src/app/reveal.css` ကို root layout မှာ load — ယခု PR merge ရင် production ပြန်မှန်မယ်။
- **Custom link code main ထဲရောက်ပေမဲ့ DB migration မရှိသေး**: အဲဒီကြားမှာ link ပြောင်းရင် link အဟောင်း ပျက်နိုင်ခဲ့။ Migration apply ပြီးလို့ ယခု ပြေလည်ပြီ။
- **သင်ခန်းစာ**: DB migration ပါတဲ့ PR ကို migration production မှာ apply မလုပ်ခင် merge မလုပ်ရ။ "WIP" commit ပါတဲ့ branch ကို PR မဖွင့်ခင် merge မလုပ်ရ။

---

## 4. Invitation subdomain (team နဲ့ ဆွေးနွေးရန် — မဆုံးဖြတ်ရသေး)

Code အဆင်သင့်ရှိပြီး (`NEXT_PUBLIC_INVITE_ORIGIN` မ set မချင်း ဘာမှမပြောင်း)။ Subdomain သုံးမသုံး၊ နာမည်ဘာလဲ team နဲ့ ဆွေးနွေးပြီးမှ README ထဲ ထည့်ရန်။ ဆုံးဖြတ်ပြီးရင် လုပ်ရမယ့် အဆင့် —

1. Subdomain နာမည် ရွေး (ဥပမာ `invite.brightlabsmm.com`)။
2. Vercel → Project → Settings → Domains → subdomain ထည့် (production branch = main)။
3. DNS: `CNAME <subdomain> → cname.vercel-dns.com` (Vercel ပြတဲ့တန်ဖိုးအတိုင်း)။ SSL ကို Vercel က အလိုလိုထုတ်။
4. Vercel env: `NEXT_PUBLIC_INVITE_ORIGIN=https://invite.brightlabsmm.com` (Production)၊ redeploy (`NEXT_PUBLIC_*` က build အချိန်မှာ ထည့်တာမို့ redeploy လို)။
5. စစ်: `https://invite.../<code>` ပွင့်၊ `https://invite.../admin` က main site ကို redirect၊ `https://the-day.../w/<code>` (link အဟောင်း) ဆက်ပွင့်။

**Link code အဖြစ် သုံးလို့မရတဲ့ နာမည်များ** (route တွေနဲ့ တိုက်လို့): `admin`, `w`, `g`, `api`, `dev`, `showcase`, `pricing`, `landing`, `brand`, `backgrounds`, `new`။ Link code = စာလုံးအသေး၊ ဂဏန်း၊ `-` သာ၊ အများဆုံး 60 လုံး။

---

## 5. နောက်လာမည့် အလုပ်များ

**ချက်ချင်း (owner လုပ်ရန်)**

- [ ] Invitation subdomain: team နဲ့ ဆွေးနွေးပြီး ဆုံးဖြတ် (သုံးမသုံး၊ နာမည်)၊ ပြီးမှ Vercel + DNS + env var + README (အပိုင်း 4)။
- [ ] Admin email `admin@example.test` ကို တကယ့် email ပြောင်း၊ MFA (two-step sign-in) enroll။
- [ ] Owner / editor role ခွဲပေး (editor များ ရှိရင်)။

**Backend**

- [ ] **Notification ပို့ခြင်း**: `admin_notifications` (75%/100% limit) ကို admin page မှာပဲ ယခုပြ — Telegram bot သို့မဟုတ် email နဲ့ ပို့ရန် (provider ရွေးရန်)။
- [ ] **Stripe**: Checkout + webhook → `payments` ledger ထဲ အလိုလို မှတ် (column ပြင်ဆင်ပြီး)။
- [ ] **Daily backup**: free plan မှာ Supabase က backup မယူလို့ `pnpm backup:production` + `pg_dump` ကို နေ့တိုင်း schedule (Windows Task Scheduler သို့မဟုတ် GitHub Action)။
- [ ] `photo_limit_of()` ကို anon/authenticated ကနေ ခေါ်လို့ရနေ (default grant) — အန္တရာယ်နည်းပေမဲ့ `revoke ... from public, anon` migration တစ်ခု ထည့်ရန်။
- [ ] `getInvitation` draft preview: မတွေ့တဲ့ link တိုင်း cookie session နဲ့ ဒုတိယ RPC ခေါ်နေ — `/w/...` page ရဲ့ cache/performance ကို စစ်ရန် (လိုရင် admin preview ကို `?preview=1` + session ရှိမှသာ ခေါ်အောင်)။
- [ ] Staging Supabase project (free plan project ၂ ခုခွင့်ရှိ) — migration တွေ production မတိုင်ခင် စမ်းရန်။

**Product (PO)**

- [ ] Template/CMS ကို DB ထဲထားတဲ့ idea (design အသစ်ကို code မပြင်ဘဲ ထည့်နိုင်ရန်) — scope ဆွေးနွေးရန်။
- [ ] Invitation သက်တမ်းကုန်ချိန် (`expires_at`) default policy (ဥပမာ ပွဲပြီး ရက် 30)။

---

## 6. စစ်ဆေးနည်း

- Migration စမ်း: local PostgreSQL 18 (port 55432) + `supabase-stubs-noroles.sql` → migration အားလုံး apply → test SQL။ Production copy စမ်း: `pg_dump` ကို restore (`pg_attver` line ဖယ်) → migration apply။
- UI မပြောင်းကြောင်း: `pnpm test:visual:baseline` (production) → `pnpm build && pnpm start` → `pnpm test:visual`။
- CI: push/PR တိုင်း typecheck, lint, test။
