# Phase 3 — RacePlan

Four areas, shipped in the order below. Each step is self-contained — if anything blocks (Stripe email, cron), the rest still ship.

## 1. Pace goals & predictions

**DB**: `pace_goals` already exists. Add `recorded_at`, `is_pr` columns; create `race_predictions` (cached predictions per `user_race`).
**Server fns** (`pace.functions.ts`): `listPaceGoals`, `upsertPaceGoal`, `predictFinish(user_race_id)` — uses Riegel formula `T2 = T1 * (D2/D1)^1.06` from nearest distance PR, applies elevation penalty (+0.5%/100m D+), returns target pace.
**UI**:
- Profile → new "Records" section: editable cards for 5k/10k/Semi/Marathon with last-update date and "PR" badge.
- Race card / detail: shows predicted finish + recommended pace (mono font) when a PR exists.

## 2. Calendar sync & reminders

**Public route** `/api/public/ics/:token`: streams an `.ics` of all the user's TARGETED/REGISTERED races (race date + open date as VEVENTs). Token = HMAC of `user_id` with a server secret (no auth needed, revocable).
**Server fn**: `getMyCalendarUrl()` returns the signed URL; `rotateCalendarToken()` invalidates the old one.
**UI**: Profile → "Calendrier" card with copy-URL button + how-to (Google/Apple/Outlook).

## 3. Smart alerts engine (cron)

**Server route** `/api/public/hooks/scan-alerts` (POST, anon-key gated):
- Iterates races with `registration_opens_at` between now and now+8d → upsert alert `OPEN_SOON`.
- Iterates races with `race_date` between now+6d and now+8d → `RACE_WEEK`.
- Iterates races with `registration_deadline` in next 48h that user hasn't registered for → `DEADLINE`.
- Writes to existing `race_alerts` with dedupe on `(user_id, race_id, kind, week_bucket)`.
**Migration**: add `kind` enum + `dedupe_key` unique index.
**Cron**: pg_cron hourly job calling the route with anon key.
**UI**: Alerts page already exists — wire badge counts on bottom nav.

## 4. Training & taper coach (light, non-prescriptive)

**Pure-frontend** (no DB), derived from existing user_races:
- For each A-race: compute taper window (3 weeks before for Marathon/Ironman, 2 weeks for Half, 10 days otherwise).
- Dashboard widget: "Phase actuelle" → Base / Build / Peak / Taper / Race week / Recovery, with one-line guidance in French.
- Season timeline already shows phases as colored bars — extend it with current-week marker.

## 5. Stripe Pro subscription

**Eligibility check first** (`recommend_payment_provider`), then enable seamless Stripe.
**Limits** (enforced server-side in existing fns):
- Free: max 3 user_races per season, no smart alerts, no ICS, no medical cert storage, no predictions.
- Pro: unlimited + all features.
**Migration**: `profiles.subscription_tier` (`free` | `pro`), `subscription_expires_at`. Helper `has_pro(uid)` SECURITY DEFINER.
**Webhook**: `/api/public/hooks/stripe` updates tier on `customer.subscription.*` events.
**UI**: `/billing` page with current plan + upgrade CTA, Pro badge in app shell, soft-lock screens on gated actions ("Passez à Pro pour…").

---

## Order of execution

1. Pace + predictions (DB + fns + UI) — fast win, no external deps.
2. ICS calendar (route + UI) — small.
3. Smart alerts (migration + route + cron) — request anon key insertion in pg_cron.
4. Training coach widget — frontend only.
5. Stripe Pro — runs `recommend_payment_provider`, then `enable_stripe_payments`, then catalog + paywalls.

**What I'll need from you mid-flight**:
- A form for Stripe (email, business name).
- Confirm the soft-lock copy / pricing (default: €4.99/mo or €39/yr).

Approve and I roll through 1→4 immediately; Stripe pauses for your form input.