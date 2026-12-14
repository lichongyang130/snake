# SNAKE: Evolution Zone

A Snake.io-style arena game with gene evolution, boss battles and arena unlocks —
bright hexagon battlefields in-game, neon sci-fi menus. Two ways to play:

- **Solo** — single-player with AI opponents (works from any static file server)
- **Online** — real multiplayer on the Node.js authoritative server (Socket.IO,
  auto-falls-back to long-polling through any proxy)

## Play

```bash
npm install          # server + test tooling
npm run serve        # game + online server on :8000
# open http://localhost:8000  ->  PLAY (solo)  or  PLAY ONLINE
```

Solo mode also works from a plain static server (`python3 -m http.server 8000`);
the online button then reports the server as unavailable.

## Features

- **Snake.io core gameplay** — steer with mouse / touch / arrow keys, eat glowing
  orbs to grow, boost (burns length and drops orbs), crash into rivals' bodies to
  knock them out, live top-5 leaderboard.
- **12 AI opponents** — they seek food, dodge bodies, avoid walls and respawn
  after being knocked out.
- **Gene Evolution** — every score milestone pauses the run and offers 3 random
  upgrades: Speed, Shield, Magnet, Boost Efficiency, Growth.
- **Boss battle: Shadow Serpent** — spawns at each arena's score threshold with a
  chase / dash-warning / dash / recover pattern. Make it crash into your body to
  damage it. Defeating it pays +300 score, bonus orbs and an extra evolution.
- **5 arenas** — Starlit Meadow, Neon City, Desert Ruins, Iron Factory, The Abyss.
  Unlocked by your all-time best score; each arena has its own palette and boss
  threshold.
- **Shop & skins** — Blue Snake (free), Pink Cat, Tiger, Snow Fox. Coins are
  earned per match and saved locally.
- **Online multiplayer** — Socket.IO client/server with an authoritative 30 Hz
  server simulation (clients send inputs only: the anti-cheat foundation),
  15 Hz interpolated snapshots, client-side prediction for your own snake,
  room-based matchmaking with bot fill, and 10 s reconnect-resume (the same
  snake comes back after a dropped connection). See `server/PROTOCOL.md`.
- **Daily missions** — three rotating quests per day (eat, KO, grow, score,
  boss, evolve) with progress bars and coin rewards (`js/quests.js`).
- **Local save** — best score, coins, KOs, games played, skin, arena and audio
  settings persist in `localStorage`.
- **Audio** — rendered multi-track soundtrack (menu / game / boss themes,
  `tools/make_music.py`) with gapless looping and scene crossfades, plus
  synthesized SFX cues.

## Project structure

```
index.html          Game pages & modals
css/style.css       Neon menu style + in-game HUD (safe-area aware)
js/config.js        Data-driven balance & tuning config
js/audio.js         WebAudio synth engine
js/sprites.js       Asset loader, food glow & hex pattern helpers
js/effects.js       Particles / screen shake / haptics
js/analytics.js     Event instrumentation (pluggable analytics adapter)
js/entities.js      Snake / Bot AI / Boss classes
js/game.js          World, collisions, camera, rendering
js/ui.js            Pages, shop, evolution modal, save data
js/net.js           Socket.IO wrapper for online mode
js/online-game.js   Multiplayer game (prediction + snapshot interpolation)
js/main.js          Bootstrap
server/index.js     Game server: static files + Socket.IO + authoritative sim
server/game-sim.js  Server simulation (movement, eating, collisions, bots)
server/PROTOCOL.md  Network protocol reference
tools/make_music.py Music renderer (numpy synthesis -> OGG/MP3)
assets/             Sprites, arena thumbnails, backgrounds, music
docs/               Privacy Policy & Terms of Service draft templates
ROADMAP.md          Commercial roadmap checklist
```

## Development

```bash
npm install          # test tooling (headless browser for smoke tests)
npm run serve        # static server on :8000
npm test             # headless smoke test against localhost:8000
```

CI (`.github/workflows/ci.yml`) runs syntax checks, a CJK-free scan of
shipped files and the smoke test on every push. Commercial-readiness items
are tracked in `ROADMAP.md`.

## Controls

| Action  | Input                             |
|---------|-----------------------------------|
| Steer   | Mouse / touch / arrow keys        |
| Boost   | Space (hold) or bottom-right bolt |
| Pause   | `Esc` or top-left button          |
