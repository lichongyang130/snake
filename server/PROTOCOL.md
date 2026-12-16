# Online Protocol (prototype)

Transport is Socket.IO (WebSocket with HTTP long-polling fallback). The server
runs a 30 Hz authoritative simulation. Clients send inputs, not positions,
scores or deaths; clients render 15 Hz interpolated snapshots and predict their
own movement. This is an anti-cheat foundation, not a complete security system.

## Client to server

| Event | Payload | Notes |
|-------|---------|-------|
| `join` | `{name, skin, resumeToken, roomCode?, createPrivate?}` | Names are limited to 14 characters. A `roomCode` joins that private room; `createPrivate: true` creates one. Omit both for public matchmaking. |
| `input` | `{a, b, s}` | `a` is the target angle in radians, `b` is boost 0/1 and `s` is a sequence number. Input is flood-guarded to 60 messages per second. |

## Server to client

| Event | Payload | Frequency |
|-------|---------|-----------|
| `welcome` | `{id, world, tickMs, room, resumed, ended, inviteCode}` | On join or resume; `inviteCode` is null in public rooms. `ended` is true if the resumed snake was eliminated during the disconnection; the server follows with its `died` result. |
| `join_error` | `{message}` | Invalid, unavailable or full private room. |
| `snapshot` | `{t, snakes[], board[]}` | 15 Hz. A snake contains `{id, name, skin, x, y, a, len, score, kills, boost, pts[32]}`; the points are 16 x/y body samples. |
| `food` | `{t, food[]}` | 1 Hz; flat `[x, y, r, glow]` quads. |
| `event` | `{type: 'ko' or 'spawn', ...}` | Room-scoped change events. |
| `died` | `{to, reason, score, kills, length, peakLength, time, placement, population}` | Sent only to the eliminated player. `time` is authoritative whole seconds. Placement is among living room snakes immediately before elimination, ordered by score then length. |

The client displays unavailable values rather than inventing peak length or
placement if connected to an older server. Online mode currently has no genes or
boss fight; its result screen marks those fields unavailable.

## Rooms and reconnect

- Public matchmaking chooses the fullest public room with space. Each room
  allows at most 12 snakes including at least four bots (up to eight humans).
- A private room has a random 128-bit invite code. It is excluded from public
  matchmaking, but anyone with its link can join; there is no account-based
  identity, allowlist, moderation or revocation. Share links only with people
  you trust. A full or expired room rejects the join.
- Rooms, invite codes and simulation state are stored in memory, not in a
  database. Restarting the server invalidates them. Empty rooms are collected
  after the reconnect grace period and an additional idle interval.
- A session-scoped resume token lets a dropped connection reclaim a living
  snake for 10 seconds. The snake keeps moving and can be eliminated during
  that time; a reconnect within the grace period recovers its authoritative
  result instead of silently starting a new run. The client handles duplicate
  death events only once and disconnects after saving a result, clearing its
  stored resume token and freeing the room slot. A reload cannot pay that
  result again. After the grace period or a server restart, the in-memory
  result is no longer recoverable.
- An explicit leave clears the client token and immediately frees the room
  slot; only a transport loss holds the slot for reconnect.
- Public and private players in a room receive only that room's snapshots and
  events. The online pause or invite menu pauses local controls, not the server.

## Limits and testing

The Node server serves only the public client, CSS and asset paths, not source
backups or repository metadata. It still needs deployment hardening, persistent
accounts and storage, moderation, abuse protection and a security review before
production. `upgrade-test.js` exercises real client joins, invite isolation, full-room
slot release, malformed input, reconnects including a death during a transport
loss, and a short local 12-client snapshot exercise. That exercise is not a
distributed load test or capacity guarantee.

## Adventure namespace (`/adventure`) — authoritative solo runs

The solo adventure layer (pickups, slow-zone hazards, Gene Evolution, the
Shadow Serpent boss) is ported to the server in `server/adventure-sim.js` and
exposed through the `/adventure` Socket.IO namespace (`server/adventure.js`).
It exists so adventure results can become trusted: the client never reports
item counts, boss kills or evolution choices — the server derives them.

Client → server:

| Message | Payload | Notes |
| --- | --- | --- |
| `join` | `{name?, seed?, bossAt?, bossType?}` | creates the socket's solo run; `bossType` picks the regional boss |
| `input` | `{a, b}` | steering angle + boost flag; flood-guarded (60/s) |
| `skill` | `{slot: 0\|1}` | activates a carried skill; server consumes it |
| `evolve` | `{choice}` | Gene Evolution pick; rejected unless score gate and caps pass |
| `leave` | — | drops the run immediately |

Server → client:

| Message | Payload | Notes |
| --- | --- | --- |
| `adv_welcome` | `{world, summary}` | initial snapshot + zeroed run summary |
| `adv_snapshot` | snapshot | 15 Hz: player/rivals/food/items/hazards/puddles/boss |
| `adv_event` | event | `pickup`, `skill`, `evolve`, `evolve_rejected`, `boss_spawn`, `boss_hit`, `boss_block`, `boss_defeat`, `shield_block`, `treasure`, `ko`, `end` |
| `adv_end` | summary | authoritative run summary (`trusted: true`) |
| `adv_error` | `{message}` | malformed join |

Server authority: item spawns and weights, effect durations, hazard slowdown,
skill consumption, evolution gates/caps, boss phases and hits, rival AI,
every death. The run summary uses the same metric names as the client
(`score`, `peakLength`, `itemsCollected`, `bossKills`, `evolutions`, …) so
mission/challenge validation and score submission consume it directly.
