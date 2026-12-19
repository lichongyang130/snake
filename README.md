# SNAKE: Evolution Adventure

A bright snake adventure with AI rivals, collectible abilities, gene evolution,
a multi-phase boss, five classic arenas and an eight-world explorable atlas.
Solo runs work from a static
file server; online play uses the included authoritative Node.js server and
remains a classic-mode prototype.

## Play

```bash
npm install
npm run serve
# Open http://localhost:8000
```

Choose **Play Adventure** to face AI opponents, **Play Online** for public room
matchmaking, or **Create Private Room** to generate an invite link. A friend
must open the link on the same reachable server and choose **Join Private Room**.
Private links are bearer links: anyone with the link can join, and rooms exist
only while that server is running. Public matchmaking never joins private rooms.
Online matches continue on the server while a player has a menu open. A plain
static server can run solo mode, but it cannot provide online rooms.

The Rookie Guide appears before a first solo run, online match, daily challenge
or skin trial. **Start Adventure** and **Skip** both continue to the selected
mode. To see it again, open **Settings → Rookie Guide → Open**; there, **Skip**
returns to settings and **Start Adventure** begins a regular solo run. If the
seen flag cannot be saved, a warning appears and the guide can be shown again.

A new player also gets an optional three-run rookie path: eat and grow, survive,
then find adventure items. The HUD identifies the current run and goal. Only a
finished regular solo run advances the path; quitting does not consume a run,
and online matches and Daily Challenges are excluded. Existing saves without
onboarding state are treated as legacy and are not forced through the path.
The results screen's **Next Goal** opens the next guide run or the existing
check-in, daily/weekly missions, Daily Challenge or Local Practice Pass.

The home, match HUD, pause, results, world selection, skins and supplies,
missions, settings, profile, item guide, local pass and private invite share a
storybook-inspired style at desktop, portrait and landscape sizes. The home
screen follows the approved illustration with real, interactive navigation.
Its large blue character is a decorative mascot that blinks and breathes while
flowers sway and a butterfly flutters. The separate "YOUR SKIN" preview renders
the actual equipped game assets and updates when a skin is changed. Performance
mode or the system's reduced-motion preference keeps these home animations and
skin previews still; the home animation also pauses in hidden tabs or on other
pages. The world-map art and pause/result mascots are also decorative; world
locks, prices, rewards and match data come from the running game and the
device-local save. World selection uses a floating map on desktop and scrollable
cards on compact screens. Island locks, score thresholds and the selected world
reflect the actual local save; choosing a world changes the next solo run.
The home **40 STAGES** button opens a separate atlas of forty sharp, full-scene
maps. Each stage is a playable Solo score-goal run with its own painting on
subdivided 3D terrain, plus biome-specific hills, trees, crystals, clouds,
water and landmarks. A perspective follow camera moves through the scene;
this is not a static image overlay. Completing a goal unlocks the next stage
and is stored in `stageProgress` on the device. Stage immersion is on by
default (`stage3d`); during a stage the Settings 3D Renderer switch controls
that independent setting and can restore the 2D fallback, while ordinary runs
keep using the legacy `render3d` switch. Paintings load on demand. The legacy
exploration map, five
region IDs and online rules remain available and unchanged.

**World Atlas + Base** opens a separate local Solo layer with eight destinations:
绿野森林, 黄金沙漠, 冰雪王国, 海洋群岛, 熔岩火山, 魔法森林, 天空之城 and 水晶秘境.
Travel between connected regions, explore generated terrain, collect wood, stone
and crystal, open chests, complete objectives and defeat rivals or bosses. Region
and world unlocks are persistent; a new map seed changes procedural terrain and
events without erasing progress. The Base Construction tab spends those resources
on facilities with real atlas-only movement, growth, protection, boost and chest
bonuses. World Projects restore persistent landmarks and increase local yields.
Return to base from the atlas results screen after a run. Atlas best scores,
exploration, resources and buildings are stored independently in `worldAtlas`;
legacy exploration IDs migrate as aliases. Online rooms, classic arenas, daily
challenges and leaderboard submissions never receive atlas bonuses or scores.
The data/rules module is `js/world-atlas.js`, dynamic weather/events are in
`js/atlas-systems.js`, and menu/terrain presentation is separate in
`js/atlas-ui.js` and the game renderer.

The skin shop uses illustrated collection cards and a dressing-room scene on
wide screens, with a scrollable collection on compact screens. These portraits
are illustrations and can differ from the game sprites. **In-game look +**
expands a preview drawn from the selected skin's actual game assets; press
Escape or select it again to shrink it. Buying equips the skin, while trying an
unowned skin starts a temporary solo trial. Coins, ownership and equipment are
stored together on this device, and a failed save rolls the change back.

The Item Guide opens from home or the solo match HUD. On wide screens its open
storybook shows the full catalog beside the selected effect; on compact screens
the list scrolls and selecting an item expands its description. The guide
pauses an active solo run and resumes it only if the guide paused it. Starter
Supplies shows the real wallet, two purchased slots and waiting check-in gifts;
its shop artwork is decorative, while each purchase and refund is interactive.

## Solo adventure items

The 18 basic pickups and two rare transformations are available **in solo
only**. Normal food stays in the arena until eaten. Pickups are scattered on a
timer and eventually disappear; treasure chests appear in marked slow zones.
Rivals seek and can claim chests themselves, gaining growth and score. A chest
gives the player one of the two rare skills, provided a slot is available.

Instant items take effect on pickup. Skills go into the first of two slots;
press **1** or **2**, or tap a slot, to use one. If both slots are full, the
item stays on the ground until a slot becomes free or it expires. Active effect
icons and countdown bars appear above the snake's arena view. Timers use game
simulation time and pause with the solo game. The in-game **Item Guide** shows
the full catalog.

| Pickup | Effect |
|--------|--------|
| Growth Mushroom | Instantly gain 15 length segments. |
| Coin | Immediately bank 5 local coins, including if the run is quit. |
| Rainbow Crystal | Gain 12 length, 60 score and 15 local pass XP on a finished run. |
| Lucky Star | Double growth from food for 12 seconds. |
| Fire Flower | For 7 seconds, launch fireballs that slow rivals and damage the boss. |
| Frost Flower | Freeze nearby rivals for 2.5 seconds; briefly slow the boss. |
| Bubble Shield | Block one lethal collision within 12 seconds. |
| Lightning | Slow nearby rivals for 2.5 seconds with a pulse. |
| Wind Boots | Move 40% faster for 8 seconds. |
| Ghost Fruit | Pass through snakes for 6 seconds; the ghost body cannot KO rivals or damage the boss. Walls still matter. |
| Magnet Fruit | Pull nearby food toward the snake for 10 seconds. |
| Sky Wings | Cross slow zones without the speed penalty for 8 seconds, not through walls. |
| Giant Mushroom (rare) | Become wider, turn more slowly and shove rival snakes for 8 seconds. |
| Evolution Star (rare) | Gain golden collision protection and spend 80% less length boosting for 7 seconds; contact does not KO rivals. |
| Prism Candy | Double food score for 10 seconds. |
| Mini Macaron | Shrink the collision radius and turn faster for 8 seconds; replaces Giant Mushroom and vice versa. |
| Honey Jar | Leave a 10-second puddle that slows rivals and the boss, but not the player. |
| Gust Fan | Push nearby rivals away and briefly slow the boss. |
| Garden Seeds | Plant eight real food orbs nearby. |
| Comet Pepper | Move 80% faster for 2 seconds; walls remain dangerous. |

A shield is defensive: a blocked head-on collision does not award a free KO,
and spawn-protected opponents cannot be rammed for a kill. The existing shield
gene still provides a single collision charge. Earned local coins can buy
cosmetic skins and **Starter Supplies** in the skins shop. The supply shop sells
single-use shield (45 coins), magnet (40) and boots (40) skills; up to two can
be refunded for their purchase price before a run and are consumed when the
next regular solo run starts, including a skin trial. Check-in gifts use any
remaining slots after purchased supplies; excess gifts wait in the inbox.
Online play and daily challenges do not consume them.

Online play does **not** include adventure items, slow zones, gene evolution or
the boss: these mechanics are not part of its server-authoritative simulation.

## Solo field events

Regular solo adventures can trigger one of three short map events: **Golden
Rain** drops coins near the snake, **Golden Trail** lays a coin trail ahead, and
**Treasure Bloom** places coins in a slow zone. The first event can appear after
24 seconds; later events are separated by a randomized 38–52 second gap after
the active event ends. The event HUD shows a countdown and, for Treasure Bloom,
a direction and distance hint. Event coins last 32 seconds and use the normal
local coin-pickup reward. Daily Challenges and online matches are excluded.
These rewards do not change score, kills or boss results used by replay-validated
leaderboards.

## Run goals and food combos

Regular solo adventures also draw one seed-stable optional goal, such as eating
food, collecting items, using skills, knocking out rivals or surviving for a
short time. Completing it grants a one-time local coin reward at the end of the
run. The three guided rookie runs use fixed practice goals instead of a random
reward goal. Daily Challenges and online matches do not receive a run goal.
Eating several food orbs within four seconds builds a visible combo; 5, 10 and 20 food
streaks grant small local coin bonuses. Combo rewards do not add score and are
disabled during Daily Challenges.

## Progress and results

- Ten cosmetic skins with rarity labels, full-snake previews, coin purchases,
  equipping and temporary solo trials. Skins and auras do not change stats.
- Five illustrated worlds retain the original arena IDs and unlock thresholds,
  so existing `snake-evo-save-v1` saves continue to work. Solo still features
  AI snakes, gene choices and the Shadow Serpent encounter in every world.
- Results show **placement at elimination** among living snakes in that arena
  or online room, not a global rank. Solo tracks peak length, genes and bosses;
  the online server supplies its own peak length, elapsed time and placement.
- Finish rewards are `max(10, floor(score / 10))`, plus 5 coins per solo gene
  selected and 25 per solo boss defeated. A local weekend bonus adds 5 coins
  per solo run on Saturday and Sunday UTC. The boss's 300-point bonus is
  already included in score. Found coin pickups appear in the result breakdown
  but are banked on pickup and are **not paid twice**. Results can be shared
  through the browser or copied where supported.
- The device-local profile contains an editable name, six achievements and the
  latest 20 recorded runs. Its new item and Shadow Serpent collection records
  discoveries, uses, encounters and defeats from this update onward; owned
  skins are counted from the existing save. Past details are not fabricated.
- Player level XP is separate from practice-pass XP: a finished run gives
  `10 + floor(score / 50) + 10 per solo boss defeated`. The profile shows XP
  toward the next level and unlocks cosmetic titles at levels 1, 3, 5 and 10;
  titles grant no combat advantage. Existing saves start the new XP at zero.
- A **local practice pass** has five coin-reward tiers in a repeating 28-day
  UTC cycle. Finished runs earn `10 + floor(score / 25)` XP, plus 15 for each
  Rainbow Crystal collected. Unclaimed rewards expire when the cycle changes.
  A blocked device-clock rollback also blocks pass XP. The pass and weekend
  bonus use the device clock and local storage; they are not a live service or
  a trusted economy.
- Public and invite-only online rooms have bot fill, server-authoritative
  movement and scoring, prediction/interpolation and a 10-second reconnect
  window. A snake eliminated while disconnected can recover its result when
  reconnecting within that window. See [the protocol](server/PROTOCOL.md).
- Music, synthesized sound effects, performance mode and optional haptics.

## Local check-in and missions

Open **Daily & Weekly** on the home screen. Three daily missions reset at
00:00 UTC. Weekly challenges reset Monday at 00:00 UTC and currently ask for
five finished runs, twelve solo skill activations and one solo boss defeat.
Online finishes count for the play/score/length goals; adventure items, skill
activations and the boss are solo-only. Unclaimed mission rewards expire at
their reset. The wide-screen candy-garden board and its decorations are separate
from the live check-in, mission progress and reward controls. On compact screens,
the dialog scrolls while its tabs and close button remain available.

Check in once per UTC day for a seven-claim cycle of 15, 20, 25, 30, 40, 50
and 75 coins. Day 3 also unlocks the Pink Cat skin; if it is already owned,
receive 100 extra coins instead. Day 7 adds a Giant Mushroom starter gift to the
inbox. **Missing a day never erases the cycle**; the separate consecutive-day
streak can reset. Gifts are single-use and wait until a regular solo run has an
empty starter slot. Clock rollback blocks claims until the previous date is
reached again.

After a 3-day or 7-day absence, the welcome-back gift keeps its original coin
tier and adds starter skills (Bubble Shield, or Giant Mushroom and Magnet
Fruit). Its dialog links to Starter Supplies, missions and the practice pass.
The timestamp, coins and items are committed together; a failed write rolls
back the whole gift and does not show a success message or claim event.

The existing `snake-evo-save-v1` key remains in use. Current-day missions and
claim flags are imported once from the old `snake-quests-v1` key; the old key
is retained until a local reset. Check-in, mission and challenge claim flags
and their coin rewards are saved together in that main local record. Pass
claims, world selection, skin purchases/equips and supply purchases/refunds
also save their changes together; if the write fails, they are rolled back and
the player is notified. This is a convenience for local play, not
anti-cheat, multi-tab transaction isolation or server verification.

## Daily challenge

The **Daily Challenge** tab chooses one of five rules deterministically from
the UTC date. Everyone on the same game version and UTC date sees the same
rule and goal. Runs use Sunny Meadow and no purchased or gifted starter items;
spawn positions and gameplay RNG still vary. Finish a run before the next UTC
reset, then claim the local reward once; unclaimed rewards expire at reset.
Replays remain possible after claiming, and a replay result does not offer an
already-claimed reward again. The player sees live progress in the arena. If a
new day's state cannot be saved, play is disabled until the save is retried;
a clock rollback also blocks the challenge. These are practice rules, not a
leaderboard or a verified competition.

| Challenge | Rule | Goal | Local reward |
|-----------|------|------|--------------|
| Super Sprouts | Food gives 50% more growth. | Reach peak length 60. | 100 coins |
| Rainbow Rush | Food gives double score. | Score 700. | 100 coins |
| Treasure Trail | Items spawn more often. | Collect 6 items in one run. | 100 coins |
| Wild Rivals | Rivals move 20% faster. | Knock out 3 rivals. | 100 coins |
| Shadow Rush | Boss appears at 650 score. | Defeat the boss. | 150 coins |

Lucky Star and Prism Candy can stack with the corresponding food modifier.
These rules and reward eligibility use the device clock and local storage;
changing either can alter them. They are never applied to the online simulation.

## Controls

| Action | Input |
|--------|-------|
| Steer | Arrow keys / WASD, mouse, touch, on-screen arrows or virtual joystick |
| Boost | Hold Space or the bolt button; boosting burns length |
| Use solo skill | 1 / 2, or tap the matching skill slot |
| Pause | Escape or the pause button |

In **Settings**, choose arrows or the virtual joystick and put steering on the
left or right. The opposite side holds boost. Held keyboard directions take
priority over the mouse; after releasing them, move the mouse deliberately or
click the canvas to take over. Touch controls work with a second finger holding
boost. Click the game if an embedded preview has keyboard focus elsewhere.

## Scope and data

Scores, currency, supplies, settings, check-ins and history are stored on the
current device in browser storage. Clearing site data deletes them; the reset
button also resets local missions. There are no accounts, cloud saves, trusted
global or friends leaderboards, server-operated season pass, live-ops service,
real-money purchases, ads or moderation service. Room lists, invite links and
game state are in memory and disappear on server restart. This is not a
production-ready online service. Server-authoritative movement and room results
do **not** imply server-validated account rewards: there are no accounts or
persistent server economy. Shared rewards, rankings, seasons and anti-cheat
need authenticated identities, durable server state and validation before
being presented as trusted online features. Avoid playing the same local save
in multiple tabs at once. See [ROADMAP.md](ROADMAP.md) for remaining work.

The optional `js/analytics.js` debug buffer records local events including
runs, item collection/use, mission completion/claim, daily challenge, boss
activity, rookie-path progress, next-goal actions and returner gifts. External
adapter delivery is off by default and requires the explicit **Analytics**
setting in Settings; revoking consent stops further adapter calls. The buffer
also emits once-per-device D1/D7/D30 milestones and per-session run counts for
local measurement. These are debugging events, not a production collector or
a stable cross-device cohort identity. A release measurement pipeline still
needs consent-aware storage, a baseline and controlled experiments rather than
treating debug events as live metrics.

## Development and tests

```bash
npm install
npm run serve        # start in another terminal; listens on 0.0.0.0:8000
npm test             # full smoke, steering, adventure, UI, gameplay and atlas regressions
npm run test:atlas   # eight-world migration, generation, construction and browser flow
python3 tools/check_english.py  # project text, except the localized design catalog
```

The browser tests cover desktop, embedded, touch and online steering, legacy
save migration, skins and supplies, every item effect, collisions and treasure,
pause, coin banking and settlement, compact phone layouts, sharing, check-in,
legacy quest migration, failed local writes, weekly rollover, all five daily
rules, one-time challenge claims, local levels and collection, local pass
rollover, private rooms and reconnection. The storybook UI suite exercises live
controls, home animation and reduced-motion settings, a real wall collision and
settlement, keyboard focus, local save and restart at desktop and phone sizes.
The menu suite also checks actual world and skin selection, purchases/refunds
and write failures, local rewards, settings, private-link copying and a second
client joining the room. The rookie guide suite checks its reference layout,
responsive controls, keyboard focus, replay, persisted seen state, all entry
modes and invite links. The gameplay suite checks the live reference-style HUD,
steering and boost, skills, rendering, skins and world-space scenery across
nine desktop and emulated touch layouts. The world-map suite checks reference
anchors, all unlock thresholds, keyboard and touch selection, failed-save
rollback and entering the selected world. The stage-atlas suite checks all
forty unique assets, goal/unlock persistence, online rendering isolation and
atlas/launch flows at desktop, portrait-phone and landscape sizes. The
stage3d suite checks real WebGL terrain, map textures, follow-camera movement,
first/last-stage switching and disposal back to 2D. The skin-shop suite covers nine
layouts, the real in-game preview, all nine purchasable skins and their prices,
insufficient coins, equipment, trials, focus and failed-save rollback. The item
guide and supplies suite checks the complete catalog, real transactions and
pause ownership. The missions suite checks nine layouts, keyboard and emulated
touch, the seven-claim cycle, UTC resets, rewards and failed-save retries. The
challenge suite covers all five real result flows, replays, one-time claims,
rollover save failures and clock rollback. The profile suite checks live local
stats, achievements, collection, history and empty states, keyboard navigation,
nine layouts and actual item/boss/result persistence. The boss suite covers
all live phases, body collisions, invulnerability, defeat, its actual reward,
and HUD layouts. The results suite checks nine layouts, real solo elimination,
rewards, unlocks, trial restart and the room-only placement explanation. The
retention-flow suite checks all three guided finishes, quit protection, next-goal
navigation, content-rich returner gifts, failed-write rollback and analytics
consent; the separate server suite checks authoritative online settlement. Online snapshots continue while pause
or invite dialogs are open. A short local exercise connects 12 clients across rooms and checks
snapshot delivery; it is **not** a distributed load or
production capacity test. Some online fixtures use isolated real servers with
extended spawn protection or a smaller arena; production settings are unchanged.
Headless touch emulation does not replace testing on physical devices.

## Project structure

```text
index.html, css/       Pages, responsive layouts and HUD
css/home-reference.css Approved home screen layout and responsive styling
css/tutorial-reference.css  Rookie guide layout and responsive styling
css/gameplay-reference.css  Live match HUD and responsive controls
css/worlds-reference.css  Desktop world map and responsive selection cards
css/stages-reference.css  Forty-stage atlas and responsive map cards
js/stages.js            Stage catalog, progression, score goals and lazy art loading
js/stage-environment.js Immersive Three.js terrain and biome dioramas
css/skins-reference.css  Skin shop and responsive collection cards
css/items-reference.css  Item guide and starter supplies layouts
css/missions-reference.css  Live check-in and mission board layouts
css/challenge-reference.css  Daily challenge states and responsive layout
css/profile-reference.css  Local profile and responsive collection layout
css/boss-reference.css  Live boss health and phase HUD
css/results-reference.css  Responsive end-of-run screen
css/retention-reference.css  Rookie HUD, next goals and returner gift layouts
css/retention-session-reference.css  Solo milestones, builds, risks and ghost HUD
js/config.js           Shared gameplay and economy settings
js/game.js             Solo simulation, controls and rendering
js/entities.js         Snakes, bots and boss
js/powerups.js         Solo item catalog, effects, hazards and treasure
js/sprites.js          Sprite loading and animated previews
js/effects.js          Particles, screen shake and haptics
js/ui.js               Save migration, pages, shop, results and local progress
js/quests.js           Local daily/weekly missions and legacy migration
js/retention.js        Local check-in cycle and content-rich returner gifts
js/retention-flow.js   Three-run onboarding state and next-goal selection
js/retention-session.js Device-local milestones, builds, risks, checkpoints and ghosts
js/challenges.js       Shared-by-UTC-date local solo challenge rules
js/progress.js         Local player XP, titles and collection data
js/season.js           Device-local practice pass and weekend schedule
js/online-game.js      Online prediction and interpolation
js/net.js              Socket.IO client wrapper
server/                Authoritative room server and protocol reference
smoke-test.js          Browser smoke tests
steering-test.js       Keyboard, pointer, touch and online steering regressions
upgrade-test.js        Progress, private-room and small network tests
adventure-test.js      Item mechanics, economy, online isolation and touch tests
v2-test.js             New abilities, migration, rewards, challenges and mobile
cute-ui-test.js        Storybook UI, responsive controls and real match lifecycle
storybook-menus-test.js  Responsive menus, real transactions and private invites
tutorial-test.js       Guide layout, accessibility and entry/replay flows
gameplay-test.js       Live HUD, responsive controls and rendering
worlds-test.js         World-map layout, unlocking and persisted selection
stages-test.js         Forty maps, score objectives, unlocks and atlas layouts
stage3d-test.js        Real WebGL stage terrain, textures, camera and fallback
artwork-test.js        Art catalog, region variants and Solo/online separation
skins-test.js          Skin-shop layouts, previews, purchases, trials and save rollback
items-test.js          Item guide, supply transactions and responsive controls
missions-test.js       Check-in, mission rewards, UTC and responsive controls
challenge-test.js      Five challenge result/claim flows, expiry and save failures
profile-test.js        Profile navigation, real progress and responsive layouts
boss-test.js           Boss phases, collisions, rewards and responsive HUD
results-test.js        Real solo settlement, trial and responsive results
retention-flow-test.js Three-run guidance, next goals, returner gifts and consent
retention-session-test.js Milestones, builds, risks, checkpoint and ghost integration
world-atlas-test.js     Eight-world atlas, migration, generation and base/projects
assets/                Sprites, item icons, illustrated worlds, UI art and music
tools/                 English scan and asset-generation tools
docs/                  Draft privacy policy and terms
```
