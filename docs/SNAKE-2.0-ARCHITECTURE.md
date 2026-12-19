# Snake 2.0 — Open World 3D Adventures

## Product core

Snake 2.0 keeps the continuous snake simulation at the center of its adventures:
natural body following, eating and growth, items, skills, evolution, speed and
length remain part of play. The original eight-world atlas and the existing
modes remain available.

This repository now has two explicit Candy Meadow entries:

- **OPEN WORLD 3D** is the earlier vertical slice. Its rules and scene remain in
  `js/open-world.js` and `js/open-world-3d.js`.
- **CANDY MEADOW 3D ADVENTURE** is the new, independent rebuild. It adds a
  height-mapped world, terrain collision, a low follow camera, the complete
  quest/construction/boss/unlock loop, and its own persistent save state.

The new entry does not replace **PLAY ADVENTURE**, online play, Atlas, Daily
Challenge, Stage runs, or the earlier Open World entry.

## Current code audit

- `js/game.js` owns the existing snake simulation, input, food, power-ups,
  local Solo rules and the 2D renderer. The candy mode selects its controller
  and uses a dedicated update path; the other mode flags remain separate.
- `js/snake3d-render.js` dispatches between the existing renderer and the new
  candy scene, and disposes the inactive scene when modes change.
- `js/candy-meadow.js` is the new simulation-independent adventure controller.
  It owns analytic terrain height, water/obstacle/cliff collision, quests,
  resources, construction, travel, boss state and orchard unlocking.
- `js/candy-meadow-3d.js` is the new Three.js scene. It builds a height-mapped
  terrain mesh, roads, river and bridge decks, village, forest, cave, orchard,
  NPCs, resources, building plot, portal and boss presentation. The equipped
  Blue Snake uses `assets/cute/adventure-blue-head.webp` and
  `assets/cute/adventure-blue-body.webp` through the existing sprite catalog.
- `js/open-world.js` and `js/open-world-3d.js` are retained as the older mode's
  implementation and integration reference; they are not the new scene's
  proof of terrain or camera behavior.
- `js/sprites.js`, `js/entities.js` and `assets/cute/` provide the approved
  artwork and the underlying snake simulation. No artwork is replaced by a
  procedural sphere/tube character in the new scene.
- `js/stage-environment.js`, `js/world-atlas.js`, `js/snake3d.js` and `3d.html`
  remain references for stages, atlas data and standalone rendering. They do
  not replace the integrated candy adventure.

## Rebuilt Candy Meadow architecture

1. **Adventure controller** — `CandyMeadowAdventure` extends the older quest
   rules without sharing its save key. `emptyState()` and `normalizeState()`
   define versioned inventory, quest, building, discovery, player, boss and
   unlock state. The controller emits events for UI feedback and commits each
   progression change through the existing persistence callback.
2. **Terrain and collision** — `heightAt(x, y)` is the single analytic source
   for the terrain mesh, player height and movement slope checks. Water is
   blocked except on physical bridge decks; trees, houses and rocks also block
   movement. Axis-separated resolution lets the snake slide along a bank.
3. **3D presentation** — the renderer samples that same height function into a
   real `BufferGeometry`, rather than placing a flat picture over a plane. The
   follow camera stays close to the player and above the sampled ground. The
   approved head/body artwork follows the animated trail in the WebGL scene.
4. **Game and UI integration** — the dedicated home button launches a local
   Solo run with `candyMeadow3d: true`. Keyboard, pointer, touch and boost input
   use the existing Game steering path. Proximity prompts and the accessible
   dialogue panel handle NPCs, quests and construction. `F` or the boss button
   performs a bite when the player is in range.
5. **Persistence** — progression is stored independently under
   `save.candyMeadow3d`; the older `save.openWorld` state is untouched. Quest
   rewards, construction, boss growth, orchard unlocking, active location and
   player length survive a reload.

## Playable acceptance path

The **CANDY MEADOW 3D ADVENTURE** entry starts in Candy Village. The player:

1. talks to Mallow and accepts the Candywood quest;
2. explores Whisper Forest and gathers three resources;
3. returns the resources for coins and building materials;
4. builds and can upgrade the village home;
5. talks to Luma and gathers two Dream Crystals at Whisper Cave;
6. opens the Crystal Gate and challenges the Shadow Serpent;
7. grows through bites and victory, then unlocks Starlit Orchard;
8. travels to the orchard and reloads the page to verify persistent progress.

The same controller remains available through the 2D fallback when WebGL is
switched off. The new browser acceptance also checks terrain variation, WebGL
context creation, approved art paths, camera height, steering, scene cleanup
when switching modes, and a clean browser error log.

## Validation

With the local server running on port 8000:

```sh
npm run test:candy-meadow
```

The dedicated script is `candy-meadow-acceptance.js`. It runs rules checks and
an isolated Chromium/SwiftShader browser flow, including save/reload. It is
also included in the repository's `test` and `test:e2e` commands.

Regression checks for the retained modes include:

```sh
node open-world-test.js
node render3d-test.js
node stage3d-test.js
node adventure3d-test.js
```

The new prototype does not claim to complete the other seven 3D worlds, a full
cross-world portal network, or later social features. Those remain separate
architecture milestones.
