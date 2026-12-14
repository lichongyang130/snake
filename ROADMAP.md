# Commercial Roadmap — SNAKE: Evolution Zone

Current state: polished single-player browser prototype (Snake.io-style core,
gene evolution, boss battles, 5 arenas, 4 skins, local save, synthesized audio).
This document lists everything required to reach a commercial release, grouped
by workstream, with a note on what can be built in this repo vs. what requires
external accounts, credentials or services.

Legend: [BUILDABLE-HERE] can be implemented in this codebase now
[EXTERNAL] needs real accounts, credentials, stores or legal entities

---

## 1. Game Production (Polish & Content)

- [BUILDABLE-HERE] Performance pass: stable 60 fps on low-end Android/iOS,
  memory budgets, battery/thermal profile, offscreen-culling for food/entities
- [BUILDABLE-HERE] Device matrix & compatibility: iOS Safari, Android Chrome,
  tablets, notches/safe-area insets, landscape lock, touch-control tuning
- [BUILDABLE-HERE] Game feel: turn smoothing, death/spawn VFX, hit feedback,
  screen shake, haptics on boost/KO (Vibration API)
- [BUILDABLE-HERE] Content depth: more bosses with unique skills/phases, arena
  modifiers (hazards, moving walls), rare/legendary skins with effects
- [BUILDABLE-HERE] Economy & balance tuning: coin earn rate vs. skin prices,
  evolution pacing, boss difficulty curves (data-driven config)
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

- [BUILDABLE-HERE] Mission/quest system, achievements, daily login rewards
- [BUILDABLE-HERE] Battle pass / season pass framework (free + premium track)
- [BUILDABLE-HERE] Events system: limited-time modes, double-reward windows
- [BUILDABLE-HERE] Remote config: game parameters tunable without app update
- [EXTERNAL] Push notification service (FCM/APNs) for retention campaigns
- [BUILDABLE-HERE] Trusted leaderboards (daily / weekly / all-time,
  server-validated)

## 4. Online Multiplayer (the "io" core)

- [BUILDABLE-HERE] Authoritative game server prototype (WebSocket + shared
  simulation tick), room lifecycle, bot fill
- [BUILDABLE-HERE] Client netcode: interpolation, prediction for own snake,
  snapshot reconciliation
- [EXTERNAL] Cloud hosting (AWS/GCP/Edge), autoscaling, region deployment,
  CDN for static assets, DDoS protection (Cloudflare)
- [BUILDABLE-HERE] Anti-cheat: server-side validation of speed/position/growth,
  replay checks, anomaly flags
- [BUILDABLE-HERE] Matchmaking, reconnect/resume flow, disconnect grace period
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
- [BUILDABLE-HERE] Event taxonomy & instrumentation throughout the client
- [EXTERNAL] Crash reporting & monitoring (Sentry / Crashlytics), alerting
- [BUILDABLE-HERE] Admin dashboard: player lookup, ban tools, mail/gifts,
  feature flags, A/B test assignment
- [BUILDABLE-HERE] CI/CD: automated builds, smoke tests (extend smoke-test.js),
  versioning, staged rollout

## 7. QA & Release Engineering

- [BUILDABLE-HERE] Automated test suite (unit + headless E2E) on CI
- [EXTERNAL] Beta programs: TestFlight / Google Play closed beta, soft launch
  in a small market to validate retention & economy
- [EXTERNAL] Load testing for multiplayer servers; security audit (OWASP),
  API hardening, pen test before scale

## 8. Legal & Compliance

- [EXTERNAL] Privacy Policy, Terms of Service / EULA (required by both stores)
- [EXTERNAL] GDPR compliance for EU (data export/deletion, consent flows) —
  required for Germany/EU release; CCPA if US-California; age gate + COPPA
  rules if minors are a target audience
- [EXTERNAL] Store compliance: app metadata, screenshots, privacy nutrition
  labels (Apple) / Data safety form (Google), content rating (IARC/PEGI)
- [EXTERNAL] China market only: game license (版号), ICP filing, real-name and
  minor playtime rules — a separate major track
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
