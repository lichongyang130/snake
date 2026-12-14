# SNAKE: Evolution Zone

A Snake.io-style arena game with gene evolution, boss battles and arena unlocks —
bright hexagon battlefields in-game, neon sci-fi menus. Runs fully offline in the
browser with AI opponents (no server needed).

## Play

Any static file server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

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
- **Local save** — best score, coins, KOs, games played, skin, arena and audio
  settings persist in `localStorage`.
- **Audio** — synthesized SFX and ambient pad via WebAudio (no audio files).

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
js/main.js          Bootstrap
assets/             Sprites, arena thumbnails, backgrounds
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
