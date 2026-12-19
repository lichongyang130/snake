/* Candy Meadow 3D adventure: shared terrain, collision and persistent rules.
 * The browser build uses the classic Open World catalog; Node tests can require
 * this file directly. Coordinates are x/y on the ground plane. Three.js maps
 * them to x/z and uses heightAt(x, y) for the vertical axis.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CandyMeadowAdventure = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function (root) {
  'use strict';

  const Base = root.OpenWorld || (typeof require === 'function' ? require('./open-world.js') : null);
  if (!Base) throw new Error('Candy Meadow 3D requires the Open World catalog.');

  const WORLD = Object.freeze({
    id: 'candy-meadow-3d', name: 'Candy Meadow 3D', regionId: 'meadow', size: 4200,
    description: 'A height-mapped meadow with a village, forest, cave and unlockable orchard.',
  });
  const QUESTS = Base.QUESTS;
  const BUILD_COSTS = Base.BUILD_COSTS;
  const RESOURCE_NAMES = Base.RESOURCE_NAMES;
  const LOCATIONS = Object.freeze([
    ...Base.LOCATIONS,
    { id: 'boss-arena', kind: 'landmark', name: 'Shadow Serpent Arena', x: 3400, y: 1500, radius: 330, discover: true },
    { id: 'starlit-orchard', kind: 'landmark', name: 'Starlit Orchard', x: 600, y: 600, radius: 360, discover: true },
    { id: 'orchard-portal', kind: 'portal', name: 'Orchard Gate', x: 600, y: 600, radius: 190, color: '#ffe39a' },
  ]);
  const location = (id) => LOCATIONS.find((item) => item.id === id) || null;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const gaussian = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));

  /* A single analytic height field is used by physics and by the mesh. This is
   * deliberately not a flat plane with a map picture on top of it. */
  function heightAt(x, y) {
    let h = 18 + 9 * Math.sin(x / 310) + 7 * Math.cos(y / 270) + 5 * Math.sin((x + y) / 430);
    h += 88 * gaussian(x, y, 1450, 1450, 430, 430);       // Whisper Forest hill
    h += 125 * gaussian(x, y, 3150, 2700, 390, 390);      // Whisper Cave ridge
    h += 58 * gaussian(x, y, 3400, 1500, 330, 330);       // Crystal Gate rise
    h += 48 * gaussian(x, y, 600, 600, 430, 430);         // Starlit Orchard plateau
    h += 22 * gaussian(x, y, 2700, 2250, 260, 420);       // river banks
    const villageDistance = Math.hypot(x - 2100, y - 2100);
    const villageFlatten = Math.max(0, 1 - villageDistance / 540);
    h = lerp(h, 22, villageFlatten * villageFlatten * 0.94);
    const river = ((x - 2700) / 190) ** 2 + ((y - 2250) / 310) ** 2;
    if (river < 1.8) h -= 30 * (1 - Math.min(1, river / 1.8));
    // Bridge decks are part of the height field too, so the snake stands on
    // the bridge rather than clipping through it while crossing the river.
    if (river < 1.25 && isBridge(x, y)) h = Math.max(h, 14);
    return Math.max(0, h);
  }

  function isBridge(x, y) {
    return x >= 2480 && x <= 2920 && (Math.abs(y - 2250) <= 54 || Math.abs(y - 2700) <= 46);
  }
  function isWater(x, y) {
    const river = ((x - 2700) / 170) ** 2 + ((y - 2250) / 285) ** 2;
    return river < 1 && !isBridge(x, y);
  }

  const TREES = Object.freeze([
    [1450, 1550], [1530, 1480], [1740, 1450], [1900, 1580],
    [1430, 1850], [1510, 2030], [1830, 2050], [1960, 1850],
    [1390, 1710], [1600, 1370], [1810, 1320], [2020, 1510],
    [1320, 1930], [1690, 2110], [2050, 1770], [1180, 1600],
    [3550, 2850], [3650, 2700], [3500, 2550], [3750, 3000],
    [350, 350], [800, 350], [350, 800], [800, 800],
  ].map(([x, y], index) => ({ id: `tree-${index}`, kind: 'tree', x, y, r: 25 })));
  const HOUSES = Object.freeze([
    { id: 'village-house-west', x: 1860, y: 2180, r: 72 },
    { id: 'village-house-north', x: 2240, y: 1880, r: 68 },
    { id: 'village-house-east', x: 2450, y: 2070, r: 64 },
  ].map((item) => ({ ...item, kind: 'house' })));
  const ROCKS = Object.freeze([
    [2860, 1980], [2940, 2050], [3260, 2860], [3370, 2790],
    [3220, 2550], [3500, 1370], [3550, 1600], [900, 500],
  ].map(([x, y], index) => ({ id: `rock-${index}`, kind: 'rock', x, y, r: 29 })));
  const OBSTACLES = Object.freeze([...TREES, ...HOUSES, ...ROCKS]);

  function emptyState() {
    const state = Base.emptyState();
    state.version = 2;
    state.worldId = WORLD.id;
    state.bossDefeated = false;
    state.bossActive = false;
    state.bossHp = 5;
    state.worldUnlocked = false;
    state.activeWorld = 'candy-meadow';
    state.player = { x: 2100, y: 2100, lengthSegs: 18, health: 3 };
    state.bossPosition = null;
    return state;
  }

  function normalizeState(input) {
    const base = Base.normalizeState(input && typeof input === 'object' ? input : null);
    const state = { ...base, ...emptyState(), ...base };
    state.version = 2;
    state.worldId = WORLD.id;
    state.bossDefeated = !!(input && input.bossDefeated);
    state.bossActive = !!(input && input.bossActive) && !state.bossDefeated;
    state.bossHp = clamp(Math.floor(finite(input && input.bossHp, 5)), 0, 5);
    state.worldUnlocked = !!(input && input.worldUnlocked) || state.bossDefeated;
    state.activeWorld = input && input.activeWorld === 'starlit-orchard' && state.worldUnlocked
      ? 'starlit-orchard' : 'candy-meadow';
    const savedPlayer = input && input.player && typeof input.player === 'object' ? input.player : {};
    state.player = {
      x: clamp(finite(savedPlayer.x, 2100), 80, WORLD.size - 80),
      y: clamp(finite(savedPlayer.y, 2100), 80, WORLD.size - 80),
      lengthSegs: clamp(finite(savedPlayer.lengthSegs, 18), 8, 180),
      health: clamp(Math.floor(finite(savedPlayer.health, 3)), 1, 3),
    };
    state.bossPosition = input && input.bossPosition && Number.isFinite(Number(input.bossPosition.x)) &&
      Number.isFinite(Number(input.bossPosition.y))
      ? { x: finite(input.bossPosition.x), y: finite(input.bossPosition.y) } : null;
    state.discovered = Array.isArray(input && input.discovered)
      ? [...new Set(input.discovered.filter((id) => typeof id === 'string' && location(id)))] : ['village'];
    if (!state.discovered.includes('village')) state.discovered.unshift('village');
    if (state.bossDefeated) {
      state.bossActive = false;
      state.bossHp = 0;
      state.worldUnlocked = true;
      state.portalUnlocked = true;
      if (!state.discovered.includes('boss-arena')) state.discovered.push('boss-arena');
    }
    return state;
  }

  /* Circle and slope collision are shared by the simulation and test fixtures.
   * Water is blocked except on the two physical bridges. Axis-separated
   * resolution lets the snake slide along a bank instead of sticking. */
  function resolveMovement(game, oldX, oldY, nextX, nextY) {
    const player = game && game.player;
    const radius = player && player.radius ? player.radius : 13;
    const attempt = (x, y) => {
      if (x < 70 || y < 70 || x > WORLD.size - 70 || y > WORLD.size - 70) return { ok: false, reason: 'boundary' };
      if (isWater(x, y)) return { ok: false, reason: 'water' };
      for (const obstacle of OBSTACLES) {
        if (Math.hypot(x - obstacle.x, y - obstacle.y) < radius + obstacle.r) return { ok: false, reason: 'obstacle' };
      }
      const travel = Math.hypot(x - oldX, y - oldY);
      const rise = Math.abs(heightAt(x, y) - heightAt(oldX, oldY));
      if (travel > 0.01 && rise > Math.max(38, travel * 1.65)) return { ok: false, reason: 'cliff' };
      return { ok: true, x, y };
    };
    let result = attempt(nextX, nextY);
    if (result.ok) return { ...result, blocked: false };
    const xOnly = attempt(nextX, oldY);
    if (xOnly.ok) return { ...xOnly, blocked: false, slid: true };
    const yOnly = attempt(oldX, nextY);
    if (yOnly.ok) return { ...yOnly, blocked: false, slid: true };
    return { x: oldX, y: oldY, blocked: true, reason: result.reason };
  }

  class Controller {
    constructor(options = {}) {
      this.state = normalizeState(options.state);
      this.onChange = typeof options.onChange === 'function' ? options.onChange : null;
      this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;
      this.onError = typeof options.onError === 'function' ? options.onError : null;
      this.game = null;
      this.clock = 0;
      this.collected = new Map();
      this.nearby = null;
      this.activeDialogue = null;
      this.boss = null;
      this.attackCooldown = 0;
      this._saveClock = 0;
      this._lastCollisionAt = -10;
    }

    attach(game) {
      this.game = game;
      const saved = this.state.player;
      if (game.player && saved) {
        game.player.x = saved.x;
        game.player.y = saved.y;
        game.player.targetAngle = 0;
        game.player.angle = 0;
        game.player.lengthSegs = saved.lengthSegs;
        game.player.peakLength = Math.max(game.player.peakLength || 0, saved.lengthSegs);
        game.player.health = saved.health;
        game.player.trail = [{ x: saved.x, y: saved.y }, { x: saved.x - 18, y: saved.y }];
        game.player.z = heightAt(saved.x, saved.y);
        if (game.cam) { game.cam.x = saved.x; game.cam.y = saved.y; }
      }
      if (this.state.bossActive && !this.state.bossDefeated) this._spawnBoss(game, false);
      this._updateNearby();
      return this;
    }

    _emit(type, detail) {
      if (!this.onEvent) return;
      try { this.onEvent(type, detail, this); }
      catch (error) { if (typeof console !== 'undefined') console.warn('Candy Meadow event failed.', error); }
    }

    _fail(message) { return { ok: false, message }; }
    _quest(id) { return this.state.quests[id] || null; }

    _syncRuntime(game = this.game) {
      const player = game && game.player;
      if (!player) return;
      this.state.player = {
        x: clamp(player.x, 70, WORLD.size - 70), y: clamp(player.y, 70, WORLD.size - 70),
        lengthSegs: clamp(player.lengthSegs, 8, 180), health: clamp(Math.floor(player.health ?? 3), 1, 3),
      };
      this.state.activeWorld = this.state.activeWorld === 'starlit-orchard' && this.state.worldUnlocked
        ? 'starlit-orchard' : 'candy-meadow';
      if (this.boss && this.boss.alive) {
        this.state.bossHp = this.boss.hp;
        this.state.bossPosition = { x: this.boss.x, y: this.boss.y };
      } else if (!this.state.bossActive) this.state.bossPosition = null;
    }

    _commit(reason, reward = null, before = null) {
      this._syncRuntime();
      const previous = before ? clone(before) : clone(this.state);
      try {
        if (this.onChange) this.onChange(this.state, reason, reward, previous);
        return true;
      } catch (error) {
        this.state = normalizeState(previous);
        this._emit('save-error', { reason, error: String(error && error.message || error) });
        if (this.onError) {
          try { this.onError(error, this); } catch (ignored) { /* keep the run alive */ }
        }
        return false;
      }
    }

    acceptQuest(id) {
      const quest = this._quest(id);
      const definition = QUESTS[id];
      if (!quest || !definition) return this._fail('That quest does not exist.');
      if (quest.status !== 'available') return this._fail('That quest is not available yet.');
      if (id === 'cave-crystal' && this.state.buildings['village-home'] < 1) {
        return this._fail('Build your first home before exploring the cave with Luma.');
      }
      const before = clone(this.state);
      quest.status = 'active';
      quest.progress = 0;
      if (!this._commit(`quest:${id}:accept`, null, before)) return this._fail('Could not save the quest.');
      this._emit('quest', { id, status: 'active' });
      return { ok: true, quest: clone(quest) };
    }

    canTurnIn(id) {
      const quest = this._quest(id);
      const definition = QUESTS[id];
      return !!(quest && definition && quest.status === 'active' && definition.resource &&
        quest.progress >= definition.target && this.state.inventory[definition.resource] >= definition.target);
    }

    turnInQuest(id) {
      const quest = this._quest(id);
      const definition = QUESTS[id];
      if (!quest || !definition) return this._fail('That quest does not exist.');
      if (quest.status !== 'active') return this._fail('Accept the quest before turning it in.');
      if (!definition.resource) return this._fail('This objective does not need a turn-in.');
      if (!this.canTurnIn(id)) return this._fail(`Bring ${definition.target} ${RESOURCE_NAMES[definition.resource]} first.`);
      const before = clone(this.state);
      this.state.inventory[definition.resource] -= definition.target;
      quest.status = 'completed';
      const reward = { coins: 0, wood: 0, stone: 0, crystal: 0, ...(definition.reward || {}) };
      for (const key of ['wood', 'stone', 'crystal']) this.state.inventory[key] += reward[key] || 0;
      this.state.coinsEarned += reward.coins || 0;
      if (id === 'gather-wood') this.state.quests['build-home'].status = 'active';
      if (id === 'cave-crystal') this.state.portalUnlocked = true;
      if (!this._commit(`quest:${id}:complete`, reward, before)) {
        this.state = normalizeState(before);
        return this._fail('Could not save the quest reward.');
      }
      this._emit('quest', { id, status: 'completed', reward });
      return { ok: true, reward: clone(reward) };
    }

    build(id = 'village-home') {
      if (id !== 'village-home') return this._fail('That building plot is not available.');
      const buildQuest = this._quest('build-home');
      if (!buildQuest || !['active', 'completed'].includes(buildQuest.status)) {
        return this._fail('Finish Mallow’s wood quest before building.');
      }
      const level = this.state.buildings[id] || 0;
      if (level >= 3) return this._fail('Your home is already fully upgraded.');
      const cost = BUILD_COSTS[level];
      for (const key of ['wood', 'stone', 'crystal']) {
        if (this.state.inventory[key] < (cost[key] || 0)) return this._fail(`Need ${cost[key] || 0} ${RESOURCE_NAMES[key]} to upgrade.`);
      }
      const before = clone(this.state);
      for (const key of ['wood', 'stone', 'crystal']) this.state.inventory[key] -= cost[key] || 0;
      this.state.buildings[id] = level + 1;
      if (level === 0) {
        buildQuest.status = 'completed';
        this.state.quests['cave-crystal'].status = 'available';
      }
      if (!this._commit(`build:${id}:${level + 1}`, null, before)) {
        this.state = normalizeState(before);
        return this._fail('Could not save the new building.');
      }
      this._emit('build', { id, level: level + 1 });
      return { ok: true, level: level + 1 };
    }

    isResourceVisible(id, elapsed = this.clock) {
      const node = location(id);
      if (!node || node.kind !== 'resource') return false;
      const collectedAt = this.collected.get(id);
      return collectedAt === undefined || elapsed - collectedAt >= 35;
    }

    collectResource(id, game = this.game) {
      const node = location(id);
      if (!node || node.kind !== 'resource') return this._fail('That resource does not exist.');
      const elapsed = game && Number.isFinite(game.elapsed) ? game.elapsed : this.clock;
      if (!this.isResourceVisible(id, elapsed)) return this._fail('This resource is regrowing.');
      const before = clone(this.state);
      this.state.inventory[node.resource] += node.amount || 1;
      for (const [questId, quest] of Object.entries(this.state.quests)) {
        const definition = QUESTS[questId];
        if (definition && quest.status === 'active' && definition.resource === node.resource) {
          quest.progress = Math.min(definition.target, quest.progress + (node.amount || 1));
        }
      }
      if (!this._commit(`resource:${id}`, null, before)) {
        this.state = normalizeState(before);
        return this._fail('Could not save the resource.');
      }
      this.collected.set(id, elapsed);
      this._emit('resource', { id, resource: node.resource, amount: node.amount || 1 });
      return { ok: true, resource: node.resource, amount: node.amount || 1 };
    }

    _updateNearby() {
      const player = this.game && this.game.player;
      if (!player || !player.alive) { this.nearby = null; return null; }
      let best = null;
      let bestDistance = Infinity;
      for (const item of LOCATIONS) {
        if (!['npc', 'build', 'portal'].includes(item.kind)) continue;
        if (item.id === 'orchard-portal' && this.state.activeWorld !== 'starlit-orchard') continue;
        const d = distance(player, item);
        if (d <= item.radius && d < bestDistance) { best = item; bestDistance = d; }
      }
      this.nearby = best;
      return best;
    }

    populateFood(game = this.game) {
      if (!game) return;
      game.foods = [];
      const add = (x, y, index) => {
        if (isWater(x, y) || OBSTACLES.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + 18)) return;
        game.foods.push({ x, y, r: 11, value: 1, score: 12, glow: index % 6, phase: index * 0.7 });
      };
      for (let i = 0; i < 10; i++) {
        const angle = i * 2.4;
        add(2100 + Math.cos(angle) * (95 + i * 13), 2100 + Math.sin(angle) * (95 + i * 13), i);
      }
      for (let i = 0; i < 42; i++) {
        const x = 180 + ((i * 733) % 3840);
        const y = 180 + ((i * 1193) % 3840);
        add(x, y, i + 10);
      }
    }

    ensureFood(game = this.game) {
      if (!game || game.foods.length >= 48) return;
      const player = game.player;
      for (let attempt = 0; attempt < 30 && game.foods.length < 48; attempt++) {
        const angle = (game._random ? game._random() : Math.random()) * Math.PI * 2;
        const radius = 130 + (game._random ? game._random() : Math.random()) * 460;
        const x = clamp(player.x + Math.cos(angle) * radius, 100, WORLD.size - 100);
        const y = clamp(player.y + Math.sin(angle) * radius, 100, WORLD.size - 100);
        if (isWater(x, y) || OBSTACLES.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + 20)) continue;
        game.foods.push({ x, y, r: 11, value: 1, score: 12, glow: game.foods.length % 6, phase: attempt });
      }
    }

    movePlayer(game, dt) {
      const player = game && game.player;
      if (!player || !player.alive) return null;
      const oldX = player.x, oldY = player.y;
      player.step(dt, game.world);
      const result = resolveMovement(game, oldX, oldY, player.x, player.y);
      player.x = result.x;
      player.y = result.y;
      player.z = heightAt(player.x, player.y);
      if (result.blocked) {
        if (player.trail.length) player.trail[0] = { x: player.x, y: player.y };
        player.targetAngle += 0.35;
        if (this.clock - this._lastCollisionAt > 1.2) {
          this._lastCollisionAt = this.clock;
          this._emit('collision', { reason: result.reason || 'terrain' });
        }
      }
      return result;
    }

    update(game = this.game, dt = 0.016) {
      this.game = game || this.game;
      this.clock += Math.max(0, Number(dt) || 0);
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      const player = this.game && this.game.player;
      if (!player || !player.alive) { this.nearby = null; return; }
      const elapsed = Number.isFinite(game.elapsed) ? game.elapsed : this.clock;
      for (const node of LOCATIONS) {
        if (node.kind !== 'resource' || !this.isResourceVisible(node.id, elapsed)) continue;
        const reach = (typeof player.pickupRadius === 'function' ? player.pickupRadius() : 40) + node.radius;
        if (distance(player, node) <= reach) this.collectResource(node.id, game);
      }
      for (const item of LOCATIONS) {
        if (item.kind !== 'landmark' || this.state.discovered.includes(item.id)) continue;
        if (item.id === 'boss-arena' && !this.state.portalUnlocked) continue;
        if (item.id === 'starlit-orchard' && !this.state.worldUnlocked) continue;
        if (distance(player, item) > item.radius) continue;
        const before = clone(this.state);
        this.state.discovered.push(item.id);
        if (this._commit(`discover:${item.id}`, null, before)) this._emit('discover', { id: item.id, name: item.name });
        else this.state = normalizeState(before);
      }
      this._updateNearby();
      this._updateBoss(game, dt);
      this.ensureFood(game);
      this._syncRuntime(game);
      this._saveClock += dt;
      if (this._saveClock >= 6) {
        this._saveClock = 0;
        const before = clone(this.state);
        this._commit('runtime:checkpoint', null, before);
      }
    }

    _dialogueFor(item) {
      if (item.id === 'crystal-gate') {
        if (!this.state.portalUnlocked) return {
          title: 'CRYSTAL GATE · LOCKED',
          text: 'Two Dream Crystals and Luma’s help will reveal this hidden path.',
          actions: [],
        };
        if (!this.state.bossDefeated) return {
          title: 'CRYSTAL GATE · SHADOW SERPENT',
          text: 'The gate is open, but a Shadow Serpent guards the path to Starlit Orchard. Approach it and press F or boost to bite.',
          actions: [{ id: 'start-boss', label: 'CHALLENGE THE SHADOW SERPENT', style: 'primary' }],
        };
        return {
          title: 'CRYSTAL GATE · WORLD UNLOCKED',
          text: 'Starlit Orchard is open. The snake has grown stronger, and the new area is saved on this device.',
          actions: [{ id: 'travel-orchard', label: 'EXPLORE STARLIT ORCHARD', style: 'primary' }, { id: 'portal-return-village', label: 'RETURN TO CANDY VILLAGE' }],
        };
      }
      if (item.id === 'orchard-portal') return {
        title: 'STARLIT ORCHARD · OPEN', text: 'A quiet new corner of the meadow. Explore its high plateau and return through the gate.',
        actions: [{ id: 'portal-return-village', label: 'RETURN TO CANDY VILLAGE' }],
      };
      if (item.id === 'luma' && this.state.portalUnlocked && !this.state.bossDefeated) return {
        title: 'LUMA · CAVE EXPLORER',
        text: 'The crystals opened the gate, but the Shadow Serpent is waiting there. Go to the gate and challenge it.',
        actions: [],
      };
      return Base.Controller.prototype._dialogueFor.call(this, item);
    }

    interact(id = null) {
      const item = id ? location(id) : this.nearby;
      if (!item || !['npc', 'build', 'portal'].includes(item.kind)) return this._fail('Move closer to an NPC, building plot or gate.');
      if (this.game && this.game.player && distance(this.game.player, item) > item.radius + 20) return this._fail(`Move closer to ${item.name}.`);
      this.activeDialogue = this._dialogueFor(item);
      this.activeDialogue.locationId = item.id;
      this._emit('dialogue', this.activeDialogue);
      return { ok: true, dialogue: clone(this.activeDialogue) };
    }

    perform(actionId) {
      const actions = {
        'accept-gather-wood': () => this.acceptQuest('gather-wood'),
        'turn-in-gather-wood': () => this.turnInQuest('gather-wood'),
        'accept-cave-crystal': () => this.acceptQuest('cave-crystal'),
        'turn-in-cave-crystal': () => this.turnInQuest('cave-crystal'),
        'build-village-home': () => this.build('village-home'),
        'start-boss': () => this.startBoss(),
        'attack-boss': () => this.attackBoss(),
        'travel-orchard': () => this.travel('starlit-orchard'),
        'portal-return-village': () => this.travel('village'),
      };
      const action = actions[actionId];
      return action ? action() : this._fail('That action is not available.');
    }

    travel(destination) {
      if (destination === 'starlit-orchard' && !this.state.worldUnlocked) return this._fail('Defeat the Shadow Serpent to unlock Starlit Orchard.');
      if (destination === 'village' && !this.state.portalUnlocked) return this._fail('The village return path is still locked.');
      const player = this.game && this.game.player;
      if (!player) return this._fail('The path is not available right now.');
      const target = destination === 'starlit-orchard' ? { x: 600, y: 600 } : { x: 2100, y: 2100 };
      const before = clone(this.state);
      player.x = target.x; player.y = target.y;
      player.targetAngle = 0; player.angle = 0;
      player.trail = [{ x: target.x, y: target.y }, { x: target.x - 18, y: target.y }];
      player.z = heightAt(target.x, target.y);
      this.state.activeWorld = destination === 'starlit-orchard' ? 'starlit-orchard' : 'candy-meadow';
      if (destination === 'starlit-orchard' && !this.state.discovered.includes('starlit-orchard')) this.state.discovered.push('starlit-orchard');
      if (this.game.cam) { this.game.cam.x = target.x; this.game.cam.y = target.y; }
      if (!this._commit(`travel:${destination}`, null, before)) {
        this.state = normalizeState(before);
        return this._fail('Could not save the new location.');
      }
      this.nearby = null;
      this._emit('travel', { destination });
      return { ok: true, destination };
    }

    _spawnBoss(game = this.game, announce = true) {
      if (!game || this.state.bossDefeated) return null;
      const gate = location('crystal-gate');
      const saved = this.state.bossPosition;
      const x = saved ? saved.x : gate.x - 170;
      const y = saved ? saved.y : gate.y + 80;
      this.boss = {
        x, y, angle: Math.PI, hp: this.state.bossHp || 5, maxHp: 5,
        radius: 68, alive: true, phase: 'chase', phaseTime: 0, type: 'shadow-serpent', trail: [],
      };
      this.boss.z = heightAt(x, y);
      game.boss = this.boss;
      game.bossType = 'shadow-serpent';
      game.world.boss = this.boss;
      if (announce && game.hooks && game.hooks.onBoss) game.hooks.onBoss(true);
      return this.boss;
    }

    startBoss(game = this.game) {
      if (!this.state.portalUnlocked) return this._fail('Open the Crystal Gate with Luma first.');
      if (this.state.bossDefeated) return this._fail('The Shadow Serpent has already been defeated.');
      if (this.boss && this.boss.alive) return { ok: true, boss: true };
      const before = clone(this.state);
      this.state.bossActive = true;
      this.state.bossHp = 5;
      this.state.bossPosition = null;
      if (!this._commit('boss:start', null, before)) {
        this.state = normalizeState(before);
        return this._fail('Could not save the boss challenge.');
      }
      const boss = this._spawnBoss(game, true);
      this._emit('boss-started', { name: 'Shadow Serpent' });
      return { ok: true, boss: !!boss };
    }

    attackBoss(game = this.game) {
      const boss = this.boss;
      const player = game && game.player;
      if (!boss || !boss.alive || !this.state.bossActive) return this._fail('No active boss challenge.');
      if (!player || !player.alive) return this._fail('The snake is not ready to fight.');
      if (this.attackCooldown > 0) return this._fail('Catch your breath before the next bite.');
      if (distance(player, boss) > 330) return this._fail('Move closer to the Shadow Serpent.');
      const before = clone(this.state);
      const oldLength = player.lengthSegs;
      const oldScore = player.score;
      boss.hp = Math.max(0, boss.hp - 1);
      boss.phase = 'recover'; boss.phaseTime = 0;
      const angle = Math.atan2(boss.y - player.y, boss.x - player.x);
      boss.x = clamp(boss.x + Math.cos(angle) * 75, 80, WORLD.size - 80);
      boss.y = clamp(boss.y + Math.sin(angle) * 75, 80, WORLD.size - 80);
      this.attackCooldown = 0.55;
      player.score += 75;
      player.grow(1);
      this.state.bossHp = boss.hp;
      this.state.bossPosition = { x: boss.x, y: boss.y };
      this._emit('combat', { target: 'shadow-serpent', hp: boss.hp, maxHp: boss.maxHp });
      if (boss.hp <= 0) return this._defeatBoss(game, before, oldLength, oldScore);
      if (!this._commit('boss:hit', null, before)) {
        boss.hp = before.bossHp; player.lengthSegs = oldLength; player.score = oldScore;
        this.state = normalizeState(before);
        return this._fail('Could not save the boss hit.');
      }
      return { ok: true, hp: boss.hp, maxHp: boss.maxHp };
    }

    _defeatBoss(game, before, oldLength, oldScore) {
      const boss = this.boss;
      const player = game.player;
      this.state.bossDefeated = true;
      this.state.bossActive = false;
      this.state.bossHp = 0;
      this.state.worldUnlocked = true;
      this.state.portalUnlocked = true;
      if (!this.state.discovered.includes('boss-arena')) this.state.discovered.push('boss-arena');
      player.grow(8);
      player.score += 500;
      this.state.coinsEarned += 120;
      const reward = { coins: 120 };
      if (!this._commit('boss:defeated', reward, before)) {
        this.state = normalizeState(before);
        player.lengthSegs = oldLength; player.score = oldScore;
        if (boss) { boss.alive = true; boss.hp = 1; this.boss = boss; game.boss = boss; }
        return this._fail('Could not save the boss reward.');
      }
      if (boss) boss.alive = false;
      this.boss = null;
      game.boss = null;
      game.world.boss = null;
      game.bossKills = (game.bossKills || 0) + 1;
      game.bossScore = (game.bossScore || 0) + 500;
      if (game.hooks && game.hooks.onBoss) game.hooks.onBoss(false);
      this._emit('boss-defeated', { name: 'Shadow Serpent', reward });
      this._emit('unlock', { world: 'Starlit Orchard', name: 'Starlit Orchard' });
      return { ok: true, bossDefeated: true, worldUnlocked: true, reward };
    }

    _damagePlayer(game, boss) {
      const player = game.player;
      if (!player || !player.alive || player.spawnGuard > 0) return;
      player.health = Math.max(0, (player.health ?? 3) - 1);
      player.spawnGuard = 1.5;
      const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
      player.x = clamp(player.x + Math.cos(angle) * 90, 80, WORLD.size - 80);
      player.y = clamp(player.y + Math.sin(angle) * 90, 80, WORLD.size - 80);
      player.trail[0] = { x: player.x, y: player.y };
      this._emit('hurt', { reason: 'boss', health: player.health });
      const before = clone(this.state);
      this._commit('player:hit', null, before);
      if (player.health <= 0 && game._kill) game._kill(player, boss, 'boss');
    }

    _updateBoss(game, dt) {
      const boss = this.boss;
      const player = game && game.player;
      if (!boss || !boss.alive || !this.state.bossActive || !player || !player.alive) return;
      boss.phaseTime += dt;
      const dx = player.x - boss.x, dy = player.y - boss.y;
      const d = Math.max(0.001, Math.hypot(dx, dy));
      boss.angle = Math.atan2(dy, dx);
      let speed = 95;
      if (boss.phase === 'chase' && boss.phaseTime > 2.8 && d < 520) {
        boss.phase = 'warning'; boss.phaseTime = 0; speed = 0;
      } else if (boss.phase === 'warning') {
        speed = 0;
        if (boss.phaseTime > 0.75) { boss.phase = 'dash'; boss.phaseTime = 0; }
      } else if (boss.phase === 'dash') {
        speed = 285;
        if (boss.phaseTime > 0.7) { boss.phase = 'recover'; boss.phaseTime = 0; }
      } else if (boss.phase === 'recover') {
        speed = 35;
        if (boss.phaseTime > 1.1) { boss.phase = 'chase'; boss.phaseTime = 0; }
      }
      boss.x = clamp(boss.x + Math.cos(boss.angle) * speed * dt, 80, WORLD.size - 80);
      boss.y = clamp(boss.y + Math.sin(boss.angle) * speed * dt, 80, WORLD.size - 80);
      boss.z = heightAt(boss.x, boss.y);
      if (!boss.trail.length || Math.hypot(boss.x - boss.trail[0].x, boss.y - boss.trail[0].y) > 18) boss.trail.unshift({ x: boss.x, y: boss.y });
      if (boss.trail.length > 30) boss.trail.pop();
      const contact = boss.radius + (player.radius || 13) + 24;
      if (d < contact) {
        if (player.boosting && this.attackCooldown <= 0) this.attackBoss(game);
        else this._damagePlayer(game, boss);
      }
    }

    getHud() {
      const gather = this._quest('gather-wood');
      const build = this._quest('build-home');
      const cave = this._quest('cave-crystal');
      let title = 'TALK TO MALLOW IN CANDY VILLAGE';
      let progress = 'Explore the village and find the pink NPC';
      if (gather.status === 'active') { title = QUESTS['gather-wood'].title; progress = `CANDYWOOD ${gather.progress} / 3 · WHISPER FOREST`; }
      else if (gather.status === 'completed' && build.status === 'active') { title = QUESTS['build-home'].title; progress = 'GATHER STONE · BUILD AT THE VILLAGE PLOT'; }
      else if (cave.status === 'available') { title = QUESTS['cave-crystal'].title; progress = 'TALK TO LUMA BY WHISPER CAVE'; }
      else if (cave.status === 'active') { title = QUESTS['cave-crystal'].title; progress = `DREAM CRYSTAL ${cave.progress} / 2 · CAVE RIDGE`; }
      if (this.state.portalUnlocked && !this.state.bossDefeated) {
        title = this.state.bossActive ? 'DEFEAT THE SHADOW SERPENT' : 'CHALLENGE THE SHADOW SERPENT';
        progress = this.state.bossActive ? `BOSS HP ${this.boss ? this.boss.hp : this.state.bossHp} / 5 · F OR BOOST TO BITE` : 'CRYSTAL GATE IS OPEN · PRESS E TO CHALLENGE';
      }
      if (this.state.worldUnlocked) {
        title = this.state.activeWorld === 'starlit-orchard' ? 'EXPLORE STARLIT ORCHARD' : 'STARLIT ORCHARD UNLOCKED';
        progress = this.state.activeWorld === 'starlit-orchard' ? 'NEW AREA DISCOVERED · PROGRESS SAVED' : 'TRAVEL THROUGH THE CRYSTAL GATE';
      }
      const nearby = this.nearby ? `${this.nearby.kind === 'npc' ? 'TALK TO' : this.nearby.kind === 'build' ? 'BUILD AT' : 'INSPECT'} ${this.nearby.name.toUpperCase()}` : '';
      const bossDistance = this.boss && this.game && this.game.player ? distance(this.boss, this.game.player) : Infinity;
      return {
        world: this.state.activeWorld === 'starlit-orchard' ? 'Starlit Orchard' : WORLD.name,
        title, progress, nearby,
        inventory: `${this.state.inventory.wood} WOOD · ${this.state.inventory.stone} STONE · ${this.state.inventory.crystal} CRYSTAL`,
        homeLevel: this.state.buildings['village-home'] || 0,
        worldUnlocked: this.state.worldUnlocked,
        bossActive: this.state.bossActive,
        canFight: this.state.bossActive && bossDistance <= 330,
        health: clamp(this.game && this.game.player ? (this.game.player.health ?? 3) : 3, 0, 3),
      };
    }

    snapshot() {
      this._syncRuntime();
      return clone(this.state);
    }

    draw2D(ctx, game = this.game) {
      if (!ctx) return;
      Base.Controller.prototype.draw2D.call(this, ctx, game);
      if (this.boss && this.boss.alive) {
        ctx.save(); ctx.fillStyle = '#7d4bbd'; ctx.strokeStyle = '#fff0a8'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(this.boss.x, this.boss.y, this.boss.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  }

  function create(options) { return new Controller(options); }

  return {
    WORLD, LOCATIONS, QUESTS, BUILD_COSTS, RESOURCE_NAMES, TREES, HOUSES, ROCKS, OBSTACLES,
    Controller, create, emptyState, normalizeState, location, heightAt, isWater, isBridge, resolveMovement,
  };
});
