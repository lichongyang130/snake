# REST API design — SNAKE: Evolution Adventure

Single Node service (`server/api.js`) mounted on the game server port
(`server/index.js`). JSON in, JSON out, no framework, no database yet: state
is file-backed under `server/data/` (gitignored) with atomic writes and an
append-only claim ledger. Everything here is a **buildable-here skeleton**;
production hardening (TLS termination, real DB, horizontally scaled workers)
belongs to the external hosting track.

## Conventions

- Base path `/api/`. Errors are `{ "error": "<code>" }` with a matching status.
- Every response carries `X-Game-Version`.
- Auth: `Authorization: Bearer <token>` from `POST /api/auth/guest`.
- Admin: `X-Admin-Token` header (generated in `server/data/admin-token`, or
  `ADMIN_TOKEN` env). Page: `GET /admin`.
- Rate limits are per-player or per-IP sliding windows (429 on exceed).
- CORS allows any origin for now (game is same-origin; tests are not).

## Authentication (guest accounts)

`POST /api/auth/guest {deviceId}` → `{token, playerId, expiresAt, nickname}`.

- `playerId = sha256("snake-player:" + deviceId)` prefix — stable per device,
  the upgrade path for real sign-in providers later (Apple/Google are
  [EXTERNAL]).
- Tokens are HMAC-SHA256 signed, 30-day expiry, verified in constant time.
- Banned players get `403 {error:"banned", until}` on auth and on every
  authenticated route.

## Profiles

- `GET /api/profile` → `{playerId, nickname, avatar, renameTokens, wallet, stats}`
- `PUT /api/profile {nickname?, avatar?}` — nickname runs through
  `js/moderation.js` (length, control chars, profanity censor). A *different*
  nickname consumes one rename token (`403 no-rename-tokens` otherwise);
  invalid input is `422`. Avatars match `^[a-z0-9-]{1,32}$`.

## Cloud save sync

- `GET /api/save` → `{revision, updatedAt, data}`
- `PUT /api/save {revision, updatedAt, data, mode?}`

Conflict rules (implemented with `js/save-merge.js`, unit-tested):

| Situation | `mode` absent (last-write) | `mode:"merge"` |
| --- | --- | --- |
| client revision > server | `409 server-behind` (pull first) | same |
| client revision < server | `409 stale-revision` + server copy | shallow merge → `200 {merged:true}` |
| equal, `updatedAt` older than server | `409 rollback` (anti-rollback) | `409 rollback` |
| equal, `updatedAt` ≥ server | accept, `revision+1` | merge then accept |

Merge semantics: numbers take the max (counters never roll back), arrays are
unioned (bought skins, history, gifts), objects recurse, strings/booleans keep
the server value. Payload cap 256 KB.

## Scores & leaderboards

- `POST /api/scores {score, mode, durationMs}` — `422 implausible-summary`
  unless the run passes `rules.runSummaryPlausible` (score ≤ 500k, ≥ 10 s and
  ≤ 400 points/s). 12 submissions/minute. Nickname comes from the profile.
- `GET /api/leaderboards/daily|weekly|alltime?limit=20` — best score per
  player inside the UTC window, top 20 default (50 max), public.

## Claim ledger (rewards)

`POST /api/claims {type, ref?, key?, payload?}` with `type ∈ checkin |
mission | challenge`. Server re-derives the rules with the **server clock**
(`server/rules.js`, mirror-tested against `js/quests.js`,
`js/challenges.js`, `js/retention.js`, `js/season.js`):

- idempotency: `key` (or a derived date-scoped key) is indexed; replays
  return the original result with `replay:true` — this is the anti-replay
  guarantee (one ledger row per key, append-only JSONL).
- `checkin`: seven-claim cycle, refuses same-day duplicates.
- `mission`: `ref` must be in today's server-side roll, `payload.progress ≥
  target`, reward from the server table.
- `challenge`: same for the deterministic per-UTC-date solo challenge.
- `GET /api/claims?since=` returns the player's ledger for cross-device
  reconciliation.

Note: mission/challenge *progress evidence* is client-reported until the
`missionsTrusted` flag flips (future: server-validated run summaries). The
ledger already guarantees no double-spend and no date forgery.

## Season pass

- `GET /api/season` → `{period, xp, claimed, premium, tiers}` (28-day UTC
  cycle, anchor `2026-01-05`, mirrors `js/season.js`).
- `POST /api/season/xp {score, bonusXp?}` — same plausibility gate.
- `POST /api/season/claim {tier}` — XP check + single claim, grants wallet
  coins and a ledger row. `premium` is an entitlement field: paid track
  activation arrives via store receipt validation ([EXTERNAL]); the admin API
  can set it for testing.

## Events & remote config

- `GET /api/events` → events whose `[start, end)` window contains the server
  clock (`server/data/events.json`, seeded from `events.default.json`).
- `GET /api/config` → `{version, minVersion, serverTime, features, rollout,
  tunables, ab}`.
  - `features`: hard overrides (`true`/`false`).
  - `rollout`: `{flag: 0-100}` percentage gates for flags without override —
    deterministic per player (`fnv1a(playerId:flag)`), i.e. staged rollout.
  - `tunables`: deep-merged into `window.GameConfig` by `js/remote-config.js`.
  - `ab`: `{experiment: variant}` assignments (deterministic + admin override).
- Client min-version checks surface as an update prompt; `GET /api/version`
  exposes the same numbers for tooling.

## Social safety

- `POST /api/reports {targetName, reason, matchId?}` — reasons
  `cheating|abuse|spam|other`, 5/hour, appended to `reports.jsonl` (admin
  queue).
- `GET/PUT /api/blocks` — up to 100 muted/blocked nicknames per player.
- Nickname filtering is enforced on auth/profile/join paths via
  `js/moderation.js`.

## Inbox (mail/gifts)

- `GET /api/inbox` → unclaimed gifts; `POST /api/inbox/claim {id}` marks one
  claimed and returns it so the client can apply coins/items to the local
  save. Gifts are created by `POST /api/admin/mail`.

## Admin API (`X-Admin-Token`)

| Route | Purpose |
| --- | --- |
| `GET /api/admin/players?q=` | player lookup by id/nickname |
| `POST /api/admin/ban {playerId, minutes?}` / `unban` | bans (no `minutes` = permanent) |
| `POST /api/admin/mail {playerId, coins?, item?, message}` | queue a gift |
| `GET/PUT /api/admin/flags` | feature overrides, rollout %, tunables |
| `GET/PUT /api/admin/ab` | experiments, manual assignments, preview |
| `GET /api/admin/reports` | moderation queue |
| `GET /admin` | dashboard (token prompt in-page) |

## Out of scope here (external track)

Apple/Google sign-in, receipt validation for gems/premium, real database and
backups, TLS/CDN/DDoS, push notifications, GDPR export/deletion endpoints.
