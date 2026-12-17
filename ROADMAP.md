# Commercial Roadmap — SNAKE: Evolution Adventure

Current state: browser prototype with solo adventure items, AI rivals, gene
evolution, boss battles, five worlds, ten skins, local progress and a separate
classic authoritative multiplayer prototype. This document lists everything
required to reach a commercial release, grouped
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
- [x] Device matrix & compatibility: viewport-fit=cover plus safe-area insets
  across HUD/dialogs, portrait/landscape and short-viewport layouts, coarse
  pointer tuning, reduced-motion support and a Landscape Lock setting
  (orientation API with silent fallback). Enforced by the device-matrix
  audit in `unit-test.js`. On-device battery/thermal validation still
  pending with the performance note below.
- [x] Game feel v1: eased boost ramp, particle VFX (eat pop, death burst,
  spawn rings, boss sparks), screen shake, haptics via Vibration API.
- [x] Game feel v2: Catmull-Rom spline body smoothing (smooth .io-style
  curves), per-skin glow halo (brighter while boosting), boost tail sparks,
  orb float/pulse animation, Magnet-Gene orb attraction animation.
- [x] Game feel v3: slow-motion death cam before the end screen, rolling
  score counter, floating score popups (KO / boss / shield), staggered
  entrance animations for menus & grids, confetti celebration on arena
  unlock, one-key quick restart (Enter / R / Space) from the end screen.
- [x] Storybook visual pass for the interactive home, match HUD, pause and
  results on desktop and touch layouts. The home follows the approved
  illustration, with working navigation and a separate equipped-skin preview;
  the large mascot is decorative, not the equipped game skin. Its blinking and
  breathing, swaying flowers and butterfly respect reduced motion and the
  performance setting, and pause when the home page or tab is inactive.
- [x] Storybook pass for world selection, skins and supplies, missions,
  settings, profile, item guide, local pass and private-room invitations.
  Selection and rewards use real local data; world illustrations are decorative.
- [x] Dialog polish & accessibility: every modal (including the gene
  evolution dialog) traps Tab focus, restores focus on close, and ESC closes
  non-blocking dialogs through their real close buttons; layouts validated
  headlessly across nine viewports. A physical-device accessibility pass is
  still pending (bundled with the performance note above).
- [x] Solo adventure foundation: 20 usable items including two rare
  transformations, contested slow-zone treasure, two skill slots and
  device-local starter supplies. Daily challenge rules are solo-only.
- [x] Content depth — arena modifiers: moving walls shipped as a
  remote-config tunable (`js/arena.js`, per-edge breathing geometry, danger
  bands, default off) with unit-tested bounds.
- [x] Content depth — bosses: the authoritative server sim has a second
  boss (`storm-hawk`, soar/swoop/stun loop, lethal dive) and the solo
  client now fields it in the odd worlds (Candy Garden, Enchanted
  Forest): `HawkBoss` in `js/entities.js`, world-driven spawn and
  dive-only lethality in `js/game.js`, a procedural renderer (no new
  art), HUD title/messages and its own collection bucket. Covered by
  unit tests (phase machine, draw dispatch) and two `boss-test.js`
  sections (battle + dive/shield). The trusted online-adventure client
  presentation now ships behind its own feature flag; playtest tuning
  remains open with that feature.
- [x] Content depth — rare/legendary skins: added `shadow-lynx` (Rare) and
  `aurora-phoenix` (Legendary) with real head/body/tail sprites plus shop
  card and portrait art (`assets/skins/`, `assets/cute/`), new catalog
  entries with aura copy, and the reference shop grid reflowed to four rows
  for twelve skins. Covered by the reworked `skins-test.js` (12 cards,
  prices 0–3300, purchase/collection/price flows) with count updates in the
  storybook, upgrade and profile suites. Playtest tuning throughout awaits
  real player data.
- [x] Data-driven balance config (`js/config.js`): all economy / gameplay
  numbers centralized and ready for remote config injection. Ongoing tuning
  needs playtest data.
- [x] i18n framework (`js/i18n.js`): string tables keyed by English source
  strings, `I18n.register('de', {...})` drop-in locales, data-i18n DOM
  binding, locale persistence/detection and fallback. English ships first;
  unit-tested.
- [EXTERNAL] Original art pass: the current sprites are AI-generated; for
  commercial launch commission original art (or confirm the generation
  tool's commercial license covers your use case)
- [EXTERNAL] Real music/SFX assets with proper licensing (current audio is
  synthesized at runtime)

## 2. Accounts & Cloud Data

- [x] API design + backend service skeleton (`server/api.js`, `server/API.md`,
  `server/store.js`): guest auth with signed tokens, profiles, cloud save
  sync, leaderboard/claim/season/events/config/safety/admin endpoints on the
  game server port, file-backed durable storage, rate limits and CORS.
- [EXTERNAL] Sign-in providers: Apple / Google / (WeChat if CN), guest accounts
  with upgrade path
- [EXTERNAL] Cloud database + object storage (e.g., PostgreSQL + S3), backups
- [x] Save sync & conflict resolution (last-write vs. merge), anti-rollback
  protection for local saves: revisioned PUT/GET, 409 conflict codes,
  `js/save-merge.js` shared by client and server (max counters, array union,
  monotone progress booleans), `updatedAt` rollback rejection, 256 KB cap;
  client push/pull in `js/cloud-sync.js`. Covered by unit tests.
- [x] Player profile: nickname, avatar, profanity filter, rename tokens —
  `js/moderation.js` (leet-aware censoring) enforced on guest auth, profile
  PUT and online join; rename tokens consumed per change; admin lookup.

## 3. Live Ops & Retention

- [x] V2 local foundation: three daily missions, three weekly challenges, a
  seven-claim check-in cycle that survives missed days, and one deterministic
  solo challenge per UTC date. Local player XP unlocks cosmetic titles; item,
  boss and skin collection data provide a basis for future progression. Old
  saves and current-day legacy missions are migrated without inventing history.
  Claim flags and coins are committed together locally; these are prototypes,
  not trusted rewards or shared rankings.
- [x] Local practice pass: a 28-day UTC cycle with five coin tiers and a
  weekend solo bonus. It uses the device clock and is not a live service.
- [x] Authenticated, server-validated rewards and claim ledger with durable
  transactions, anti-replay and cross-device reconciliation
  (`POST/GET /api/claims`, append-only JSONL, idempotency keys, server-clock
  rule mirrors unit-tested against the client originals). Mission/challenge
  *progress evidence* stays client-reported until run summaries come from the
  authoritative adventure sim (`missionsTrusted` flag). Do not promote local
  challenge or mission rewards to trusted online rewards.
- [x] Trusted, server-operated season pass (free + premium track):
  `GET /api/season`, XP with plausibility gating, tier claims recorded in the
  ledger; `premium` entitlement field ready for store receipt validation
  (receipts are [EXTERNAL]).
- [x] Server-scheduled events: `GET /api/events` filters
  `server/data/events.json` windows against the server clock; seeded via
  `events.default.json`.
- [x] Remote config: `GET /api/config` serves feature flags, percentage
  staged rollout, tunables and A/B assignments; `js/remote-config.js`
  deep-merges tunables into `GameConfig` (known leaves only) with a
  min-version gate; admin PUT for live edits.
- [EXTERNAL] Push notification service (FCM/APNs) for retention campaigns
- [x] Trusted leaderboards (daily / weekly / all-time, server-validated):
  `POST /api/scores` with run plausibility gate (score/duration caps) and
  per-player rate limits, `GET /api/leaderboards/:board` with per-player best
  in UTC windows. Every submission carries the run's seed and input trace;
  the server replays it (`server/replay.js`) and only accepts summaries the
  trace can honestly earn.

## 4. Online Multiplayer (the "io" core)

- [x] Port adventure pickups, hazards, genes and bosses to the authoritative
  server and protocol before presenting them as online features:
  `server/adventure-sim.js` owns all 20 pickups, slow-zone hazards, skill
  slots, Gene Evolution gates and bosses (Shadow Serpent + Storm Hawk);
  `/adventure` namespace with input-only messages (`server/adventure.js`),
  documented in `server/PROTOCOL.md`, unit-tested. The trusted client
  presentation ships behind the `onlineAdventure` remote-config feature
  (default off): snapshot-driven world, prediction for feel only, the
  server-owned evolution gate, and the server's end summary presented as
  a solo-arena run (`js/online-adventure.js`).
- [x] Authoritative game server prototype (`server/`): 30 Hz Node.js
  simulation (movement/eating/collisions/bots), Socket.IO transport with
  long-polling fallback, single-room lifecycle, bot fill
- [x] Client netcode (`js/online-game.js`): 15 Hz snapshot interpolation,
  client-side prediction with soft server reconciliation for own snake
- [EXTERNAL] Cloud hosting (AWS/GCP/Edge), autoscaling, region deployment,
  CDN for static assets, DDoS protection (Cloudflare)
- [x] Anti-cheat foundation: input-only protocol (clients never report
  positions/scores), server-side turn-rate clamping, boost gating, flood
  guard. Score-rate anomaly flags now append to `server/data/anomalies.jsonl`
  (admin endpoint), the score API rejects implausible run summaries, and
  score submissions are replay-validated: the server re-simulates the
  attached input trace under a seeded RNG (`server/replay.js`) and rejects
  claims above the replayed score ceiling or past the evolution/boss gates,
  logging each rejection as an anomaly.
- [x] Reconnect: auto-rejoin via Socket.IO reconnection; `resumeToken`
  hands back the same snake within a 10 s grace period
- [x] Matchmaking + multi-room: players land in the fullest public room that
  still fits (12 snakes including bots), new rooms open automatically. Private
  prototype rooms use bearer invite links and are excluded from matchmaking.
- [x] Social safety: report/moderation pipeline, block list, nickname filters
  (required for store review if UGC exists) — `POST /api/reports` with rate
  limits feeding the admin queue, per-player block lists, moderation filter
  on every nickname path, and a Settings → ONLINE SAFETY UI for players.

## 5. Monetization

- [EXTERNAL] In-app purchases: App Store / Google Play (and/or Steam) setup,
  product catalog, server-side receipt validation
- [x] Virtual currency design: gems (premium) vs. coins (earned), starter
  packs, first-purchase bonus, shop rotation — `js/shop.js` +
  `docs/ECONOMY.md`; deterministic daily featured rotation; real purchases
  remain [EXTERNAL] store integrations with server receipt validation.
- [EXTERNAL] Ads: rewarded video (revive / double coins), interstitials with
  frequency caps, mediation SDK (AdMob / Unity LevelPlay / TopOn)
- [x] Anti-pay-to-win tuning rules for evolution/boss advantages:
  `Shop.auditPayToWin()` fails CI when a gem-priced entry leaves cosmetics or
  a catalog entry exposes combat stats; policy written in `docs/ECONOMY.md`.

## 6. Analytics & Backend Ops

- [EXTERNAL] Consent-aware production analytics and cohort identity: establish
  baselines for D1/D7/D30, runs per player, mission completion, item use, boss
  participation and returning-player rate; then run controlled experiments.
- [EXTERNAL] Analytics SDK (Firebase / Adjust / AppsFlyer): funnels,
  D1/D7/D30 retention, ARPDAU, LTV, cohort dashboards
- [x] Event taxonomy & instrumentation (`js/analytics.js`): session funnel,
  item, mission, challenge and boss events buffered locally with a pluggable
  adapter. The buffer is debug data, not real retention or live metrics.
- [EXTERNAL] Crash reporting & monitoring (Sentry / Crashlytics), alerting
- [x] Admin dashboard (`GET /admin`, token-protected `/api/admin/*`): player
  lookup, ban/unban, mail/gifts with inbox claiming, feature flags and
  rollout percentages, A/B experiment creation and assignment preview,
  report queue and score-rate anomaly feed.
- [x] CI v1 (`.github/workflows/ci.yml`): syntax checks, English-text audit,
  unit tests and the full headless suite (`.github` runner installs
  Chromium). Versioning (`GET /api/version`, `X-Game-Version`,
  min-version gate) and percentage staged rollout ship with remote config.

## 7. QA & Release Engineering

- [x] Automated test suite (unit + headless E2E) on CI: `npm run test:unit`
  (50 browserless tests: rule mirrors, API, sync, merge, shop audit, arena
  geometry, bosses, device matrix) runs before the headless E2E suite
  (`npm run test:e2e`) in `.github/workflows/ci.yml`, plus syntax and
  English-text checks.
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

## Snake 2.0 feature rollout

1. **V2 foundation (local prototype)**: 20 items, daily shared-by-date solo
   rules, check-in, daily/weekly goals, player XP and collection data. Trusted
   cross-device rewards still require the backend work above.
2. **Growth and exploration**: deepen snake/item/boss collections and
   proficiency, add meaningful cosmetic or gameplay unlocks, then expand
   world stages and boss encounters while preserving old progress.
3. **Competition and social**: authenticated accounts, validated match and
   reward ledger, weekly leagues and appropriate safety tools. Keep paid
   cosmetics and future companions from creating competitive advantages.
4. **Events and personalization**: server-scheduled events, measured retention
   experiments and cosmetic personalization after the baseline is reliable.
   Pets, home systems and complex social features remain later-stage work.

## Suggested commercial phasing

1. **Soft-launch single player** — items in sections 1, 7, 8 (policies +
   store compliance) + basic analytics (6). Ship, measure retention.
2. **Accounts + live ops** — sections 2, 3, 5 (IAP + ads once volume exists).
3. **Multiplayer** — section 4 once retention justifies server cost.

Note from the original project plan: payment, ads, ops backends and store
release must use real services, credentials and platform configurations —
they cannot be simulated by a local frontend and counted as "launched".

## 3D prototype (Snake 2.0 stage 1)

Stage 1 of the hybrid 3D plan: prove the Three.js render layer on a
standalone page before any integration. The 2D game stays the default
experience and keeps every existing test green.

- [x] Vendored Three.js build (`vendor/three/`) served through the static file allowlist
- [x] `3d.html` candy prototype: procedural tube snake, capped follow camera, candy food, rail walls, boost that burns length, score and local best
- [x] Headless WebGL e2e (`snake3d-test.js`) covering context creation, movement, steering, eating, crash and restart
