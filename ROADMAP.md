# Commercial Roadmap — SNAKE: Evolution Zone

Current state: polished single-player browser prototype (Snake.io-style core,
gene evolution, boss battles, 5 arenas, 10 skins, local save, synthesized audio).
This document lists everything required to reach a commercial release, grouped
by workstream, with a note on what can be built in this repo vs. what requires
external accounts, credentials or services.

Legend: [BUILDABLE-HERE] can be implemented in this codebase now
[EXTERNAL] needs real accounts, credentials, stores or legal entities

---

## 1. Game Production (Polish & Content)

- [x] Performance pass v1: viewport culling (food/snakes/segments), cached
  vignette gradient, DPR cap, auto quality watchdog (degrades glow effects
  and spline density below target fps). Sustains 60 fps under software
  raster in the headless test. Battery/thermal profiling on real devices
  still pending.
- [BUILDABLE-HERE] Device matrix & compatibility: iOS Safari, Android Chrome,
  tablets, notches/safe-area insets, landscape lock, touch-control tuning
- [x] Game feel v1: eased boost ramp, particle VFX (eat pop, death burst,
  spawn rings, boss sparks), screen shake, haptics via Vibration API.
- [x] Game feel v2: Catmull-Rom spline body smoothing (smooth .io-style
  curves), per-skin glow halo (brighter while boosting), boost tail sparks,
  orb float/pulse animation, Magnet-Gene orb attraction animation.
- [x] Game feel v3: slow-motion death cam before the end screen, rolling
  score counter, floating score popups (KO / boss / shield), staggered
  entrance animations for menus & grids, confetti celebration on arena
  unlock, one-key quick restart (Enter / R / Space) from the end screen.
- [BUILDABLE-HERE] Content depth: more bosses with unique skills/phases, arena
  modifiers (hazards, moving walls), rare/legendary skins with effects
- [x] Data-driven balance config (`js/config.js`): all economy / gameplay
  numbers centralized and ready for remote config injection. Ongoing tuning
  needs playtest data.
- [BUILDABLE-HERE] i18n framework: string tables so every locale is a drop-in
  (English ships first)
- [EXTERNAL] Original art pass: the current sprites are AI-generated; for
  commercial launch commission original art (or confirm the generation
  tool's commercial license covers your use case)
- [EXTERNAL] Real music/SFX assets with proper licensing (current audio is
  synthesized at runtime)

## 2. Accounts & Cloud Data

- [BUILDABLE-HERE] API design + backend service skeleton (Node/Go): auth,
  profiles, cloud save sync, leaderboard endpoints
- [EXTERNAL] Sign-in providers: Apple / Google / (WeChat if CN), guest accounts
  with upgrade path
- [EXTERNAL] Cloud database + object storage (e.g., PostgreSQL + S3), backups
- [BUILDABLE-HERE] Save sync & conflict resolution (last-write vs. merge),
  anti-rollback protection for local saves
- [BUILDABLE-HERE] Player profile: nickname, avatar, profanity filter,
  rename tokens

## 3. Live Ops & Retention

- [x] Local progression: 3 daily missions, a seven-day repeating check-in,
  six achievements and the most recent 20 runs. These use device-local data
  and UTC dates; old saves are migrated without inventing past run details.
- [x] Local practice pass: a 28-day UTC cycle with five coin tiers and a
  weekend solo bonus. It uses the device clock and is not a live service.
- [BUILDABLE-HERE] Trusted, server-operated season pass (free + premium track)
- [BUILDABLE-HERE] Server-scheduled events: limited-time modes and reward windows
- [BUILDABLE-HERE] Remote config: game parameters tunable without app update
- [EXTERNAL] Push notification service (FCM/APNs) for retention campaigns
- [BUILDABLE-HERE] Trusted leaderboards (daily / weekly / all-time,
  server-validated)

## 4. Online Multiplayer (the "io" core)

- [x] Authoritative game server prototype (`server/`): 30 Hz Node.js
  simulation (movement/eating/collisions/bots), Socket.IO transport with
  long-polling fallback, single-room lifecycle, bot fill
- [x] Client netcode (`js/online-game.js`): 15 Hz snapshot interpolation,
  client-side prediction with soft server reconciliation for own snake
- [EXTERNAL] Cloud hosting (AWS/GCP/Edge), autoscaling, region deployment,
  CDN for static assets, DDoS protection (Cloudflare)
- [x] Anti-cheat foundation: input-only protocol (clients never report
  positions/scores), server-side turn-rate clamping, boost gating, flood
  guard. Replay checks / anomaly flags pending
- [x] Reconnect: auto-rejoin via Socket.IO reconnection; `resumeToken`
  hands back the same snake within a 10 s grace period
- [x] Matchmaking + multi-room: players land in the fullest public room that
  still fits (12 snakes including bots), new rooms open automatically. Private
  prototype rooms use bearer invite links and are excluded from matchmaking.
- [BUILDABLE-HERE] Social safety: report/moderation pipeline, block list,
  nickname filters (required for store review if UGC exists)

## 5. Monetization

- [EXTERNAL] In-app purchases: App Store / Google Play (and/or Steam) setup,
  product catalog, server-side receipt validation
- [BUILDABLE-HERE] Virtual currency design: gems (premium) vs. coins (earned),
  starter packs, first-purchase bonus, shop rotation
- [EXTERNAL] Ads: rewarded video (revive / double coins), interstitials with
  frequency caps, mediation SDK (AdMob / Unity LevelPlay / TopOn)
- [BUILDABLE-HERE] Anti-pay-to-win tuning rules for evolution/boss advantages

## 6. Analytics & Backend Ops

- [EXTERNAL] Analytics SDK (Firebase / Adjust / AppsFlyer): funnels,
  D1/D7/D30 retention, ARPDAU, LTV, cohort dashboards
- [x] Event taxonomy & instrumentation (`js/analytics.js`): session funnel
  events buffered locally with a pluggable adapter for Firebase/Adjust.
- [EXTERNAL] Crash reporting & monitoring (Sentry / Crashlytics), alerting
- [BUILDABLE-HERE] Admin dashboard: player lookup, ban tools, mail/gifts,
  feature flags, A/B test assignment
- [x] CI v1 (`.github/workflows/ci.yml`): syntax checks + headless smoke test
  (`.github` runner installs Chromium). Versioning / staged rollout pending.

## 7. QA & Release Engineering

- [BUILDABLE-HERE] Automated test suite (unit + headless E2E) on CI
- [EXTERNAL] Beta programs: TestFlight / Google Play closed beta, soft launch
  in a small market to validate retention & economy
- [x] Small local network exercise: 12 concurrent clients receive snapshots
  across multiple rooms in `upgrade-test.js`. This is not a capacity benchmark.
- [EXTERNAL] Distributed load testing on real deployment infrastructure;
  security audit (OWASP), API hardening, pen test before scale

## 8. Legal & Compliance

- [x] Privacy Policy & Terms of Service drafts (`docs/`) — English templates.
- [EXTERNAL] Legal review & localization of the drafts (required before ship)
- [EXTERNAL] GDPR compliance for EU (data export/deletion, consent flows) —
  required for Germany/EU release; CCPA if US-California; age gate + COPPA
  rules if minors are a target audience
- [EXTERNAL] Store compliance: app metadata, screenshots, privacy nutrition
  labels (Apple) / Data safety form (Google), content rating (IARC/PEGI)
- [EXTERNAL] China market only: game publication license, ICP filing, real-name
  and minor playtime rules — a separate major track
- [EXTERNAL] Asset rights: confirm commercial license of all art/audio; keep
  purchase/creation records
- [EXTERNAL] Company entity, merchant/tax setup to receive payments

## 9. Team & Budget (typical for this scope)

- Producer / game designer (economy + live ops), 1-2 client engineers,
  backend engineer (multiplayer + services), technical artist, QA,
  community/CS (refunds, moderation)
- Budget lines: servers & CDN, ad spend for UA, art/audio outsourcing,
  legal (policies + review), store fees (Apple $99/yr, Google $25 once)

---

## Suggested phasing

1. **Soft-launch single player** — items in sections 1, 7, 8 (policies +
   store compliance) + basic analytics (6). Ship, measure retention.
2. **Accounts + live ops** — sections 2, 3, 5 (IAP + ads once volume exists).
3. **Multiplayer** — section 4 once retention justifies server cost.

Note from the original project plan: payment, ads, ops backends and store
release must use real services, credentials and platform configurations —
they cannot be simulated by a local frontend and counted as "launched".
