# Snake 2.0 — Open World 3D Adventure

## Product core

Snake 2.0 is an open-world 3D snake adventure. The player lives and grows as a
snake in a connected world: explore, talk to NPCs, accept quests, collect
resources, fight monsters and bosses, build a home, and unlock new areas.
The snake simulation remains the core: continuous body segments, natural
following, eating and growth, items, skills, evolution, speed and length all
continue to matter.

The eight-world atlas remains the long-term world catalog. The first playable
vertical slice is **Candy Meadow** (the existing `meadow` simulation profile).
It is a real 3D playable level, not a static map or a textured screen.

## Current code audit

- `js/game.js` owns the existing snake simulation, input, collisions, food,
  power-ups, bosses, local Solo rules and the 2D renderer.
- `js/snake3d-render.js` already renders a tapered 3D snake, food, pickups,
  bosses and a follow camera from that same state.
- `js/stage-environment.js` is a stage-diorama renderer. It is useful as a
  rendering reference, but a painting on terrain is not an open-world game.
- `js/world-atlas.js` already contains eight world definitions, zones,
  landmarks, resources and base-building rules. It is data/rules infrastructure,
  not a 3D scene manager.
- `js/snake3d.js` and `3d.html` are a standalone candy prototype. They prove
  WebGL rendering but do not integrate the main game's quests, items or saves.
- The Candy Meadow slice now adds the integrated 3D NPC dialogue, quest chain,
  buildable world plot and portal interaction described below. The standalone
  prototype remains a rendering reference, not another game mode.

## Vertical slice architecture

1. **OpenWorld controller (simulation-independent)** — `js/open-world.js`
   owns Candy Meadow entities, persistent inventory, quest state, resource
   pickups, NPC dialogue state and building levels. It uses the existing Game
   player position and emits UI events; it does not own another snake physics
   simulation.
2. **OpenWorld 3D scene** — `js/open-world-3d.js` builds real Three.js geometry
   for terrain, roads, village buildings, forest, cave, NPCs, resources, build
   plots and a portal. The existing Renderer3D continues to render the snake,
   food, pickups, boss and follow camera.
3. **Existing Game integration** — ordinary Solo can opt into the new entry
   with `openWorld: true`. Online, Atlas, Daily Challenge and Stage runs never
   attach the controller. The existing 2D renderer remains the fallback and
   draws the same interactive world markers.
4. **UI** — a proximity prompt and an accessible dialogue panel support NPC
   conversations, quest acceptance/turn-in and construction on desktop and
   touch. Progress is saved with the existing local save.
5. **Validation** — browser tests must prove real movement, WebGL geometry,
   NPC interaction, quest state changes, resource collection, construction,
   2D fallback and clean console output. Unit tests cover state transitions and
   save normalization.

## Delivery order

- [x] Audit existing simulation, renderer, world data and standalone prototype.
- [x] Candy Meadow playable vertical slice (exploration + NPC quests + building).
- [x] Integrate and validate the vertical slice in the main game.
- [ ] Use the validated world engine for the remaining seven worlds.
- [ ] Add world connections, more quests, combat encounters and social features.

## Candy Meadow acceptance path

The dedicated **OPEN WORLD 3D** entry starts a local Solo level with the
existing continuous snake simulation and 3D follow camera. The playable chain
is: talk to Mallow, accept the Candywood quest, collect three forest resources,
turn in for coins and building materials, build the village home, talk to Luma,
collect two cave crystals, and unlock the Crystal Gate. Inventory, quest state,
construction and rewards use the existing local save. The same interactions
remain available in the 2D fallback, and the phone layout keeps the quest card
clear of steering and boost controls.

`open-world-test.js` covers these rules and the real browser flow. The first
slice does **not** claim to have completed the other seven 3D worlds, a full
cross-world portal network, or the later social features. Those remain the next
architecture milestones.

Online multiplayer, Atlas/base rules, Daily Challenge and Stage behavior are
not rewritten by this vertical slice. The dedicated **OPEN WORLD 3D** entry
remains an independent, explicit opt-in; **PLAY ADVENTURE** keeps its existing
behavior and is never silently replaced.
