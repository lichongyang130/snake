# Online Protocol (v0, prototype)

Transport: Socket.IO (WebSocket, falls back to HTTP long-polling).
The server runs an authoritative 30 Hz simulation; clients send **inputs
only** and render interpolated snapshots. This is the anti-cheat
foundation: clients never report positions, scores or deaths.

## Client -> Server

| Event   | Payload                | Notes                                    |
|---------|------------------------|------------------------------------------|
| `join`  | `{name, skin}`         | name ≤ 14 chars, skin id from the shop   |
| `input` | `{a, b, s}`            | `a` target angle (rad), `b` boost 0/1, `s` seq. Flood-guarded to 60 msg/s |

## Server -> Client

| Event      | Payload                                             | Rate   |
|------------|-----------------------------------------------------|--------|
| `welcome`  | `{id, world, tickMs}`                               | on join |
| `snapshot` | `{t, snakes[], board[]}` — each snake: `{id, name, skin, x, y, a, len, score, kills, boost, pts[32]}` (16 body samples as x,y pairs) | 15 Hz |
| `food`     | `{t, food[]}` — flat `[x, y, r, glow]` quads        | 1 Hz   |
| `event`    | `{type: 'ko' \| 'spawn', x, y, id, name, by, byName, score, reason}` | on change |
| `died`     | `{to, reason, score, kills, length}`                | to the victim only |

## Rules (server-side)

- Movement, boost costs, eating, collisions and wall deaths are simulated
  on the server; the client mirrors the same kinematics for prediction.
- Boost is rejected automatically below the minimum length.
- `input` angles are clamped by the server turn rate each tick.
