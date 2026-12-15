# SNAKE: Evolution Zone 2.0

A neon sci-fi snake arena with gene evolution, a multi-phase boss and five
unlockable arenas. Solo runs work from a static file server; online play uses
the included authoritative Node.js server and remains a prototype.

## Play

```bash
npm install
npm run serve
# Open http://localhost:8000
```

Choose **Play Solo** to face AI opponents, **Play Online** for public room
matchmaking, or **Create Private Room** to generate an invite link. A friend
must open the link on the same reachable server and choose **Join Private Room**.
Private links are bearer links: anyone with the link can join, and rooms exist
only while that server is running. Public matchmaking never joins private rooms.
Online matches continue on the server while a player has a menu open.

A plain static server can run solo mode, but it cannot provide online rooms.

## What's in 2.0

- A redesigned home screen with an animated preview of the equipped snake,
  compact HUD, improved boost/KO/orb feedback and responsive phone layouts.
- Ten cosmetic skins with rarity labels, full-snake previews, coin purchases,
  equipping and temporary solo trials. Skins and their colored auras do not
  change gameplay stats. A trial does not buy or equip the skin.
- Five arena cards with their actual unlock thresholds and Shadow Serpent
  encounter scores. In solo, collect orbs, cut off AI opponents, choose genes
  and make the boss crash into your body.
- A result screen showing the actual **placement at elimination** among the
  living snakes in that arena or online room, not a global rank. Solo tracks
  peak length, genes chosen and bosses defeated; the online server supplies
  its own peak length, elapsed time and room placement. Genes and bosses are
  not part of the current online simulation and show as unavailable there.
- Clear coin rewards: `max(10, floor(score / 10))`, plus 5 coins per solo
  gene selected and 25 coins per solo boss defeated. A local weekend practice
  bonus adds 5 coins per solo run on Saturday and Sunday UTC. The boss's
  existing 300-point score bonus is already included in the score. Results can
  be shared through the browser or copied where supported.
- Device-local profile and editable player name, six achievements, the latest
  20 recorded runs, three daily missions, and a repeating seven-day check-in. Check-ins reset at
  00:00 UTC, reset their streak after a missed day, and use the device clock.
  New run history, gene totals and boss totals start with this update; old
  records are not fabricated. Existing `snake-evo-save-v1` saves are retained.
- A **local practice pass** with five coin-reward tiers in a repeating 28-day
  UTC cycle. Finished runs earn `10 + floor(score / 25)` XP. Unclaimed rewards
  expire when the cycle changes. The weekend bonus and pass use the device
  clock and local storage; they are not a server-operated live event or a
  trusted economy.
- Public and invite-only online rooms with bot fill, server-authoritative
  movement and scoring, prediction/interpolation, and a 10-second reconnect
  window. If a snake is eliminated while disconnected, reconnecting within
  that window recovers its result. See [the protocol](server/PROTOCOL.md) for
  details and limitations.
- Music, synthesized sound effects, a performance mode and optional haptics.

## Controls

| Action | Input |
|--------|-------|
| Steer | Arrow keys / WASD, mouse, touch, on-screen arrows or virtual joystick |
| Boost | Hold Space or the bolt button; boosting burns length |
| Pause | Escape or the pause button |

In **Settings**, choose arrows or the virtual joystick and put steering on the
left or right. The opposite side holds boost. Held keyboard directions take
priority over the mouse; after releasing them, move the mouse deliberately or
click the canvas to take over. Touch controls can be used with a second finger
holding boost. Click the game if an embedded preview has keyboard focus elsewhere.

## Scope and data

Scores, currency, settings, check-ins and history are stored on the current
device in browser storage. Clearing site data deletes them; the reset button
also resets local missions. There are no accounts, cloud saves, trusted global
or friends leaderboards, server-operated season pass, live-ops service,
purchases, ads or moderation service. The room list, invite links and game
state are in memory and disappear on server restart. This is not a
production-ready online service.
See [ROADMAP.md](ROADMAP.md) for remaining production work.

## Development and tests

```bash
npm install
npm run serve        # start in another terminal; listens on 0.0.0.0:8000
npm test             # smoke, steering and 2.0 regression tests
python3 tools/check_english.py
```

The browser tests cover existing desktop, embedded, touch and online steering,
legacy save migration, trials and purchases, real solo/online settlement,
sharing, check-in, local pass rollover and weekend rewards, joystick/boost
multitouch, compact landscape reward claims, private room isolation, capacity
and reconnection, including elimination while disconnected. A short local
exercise connects 12 clients across rooms and checks snapshot delivery; it is
**not** a distributed load or production capacity test.
The online steering and result fixtures use isolated real servers with extended
spawn protection; the result fixture also uses a smaller arena to reach a wall
quickly. Production gameplay settings are unchanged.

## Project structure

```text
index.html, css/       Pages, responsive layouts and HUD
js/config.js           Shared gameplay and economy settings
js/game.js             Solo simulation, controls and rendering
js/entities.js         Snakes, bots and boss
js/sprites.js          Sprite loading and animated previews
js/effects.js          Particles, screen shake and haptics
js/ui.js               Save migration, pages, shop, results and local progress
js/quests.js           Device-local daily missions
js/season.js           Device-local practice pass and weekend schedule
js/online-game.js      Online prediction and interpolation
js/net.js              Socket.IO client wrapper
server/                Authoritative room server and protocol reference
smoke-test.js          Browser smoke tests
steering-test.js       Keyboard, pointer, touch and online steering regressions
upgrade-test.js        2.0 UI, data, private-room and small network tests
assets/                Sprites, arena images, backgrounds and music
tools/                 English scan and asset-generation tools
docs/                  Draft privacy policy and terms
```
