/* Snake 2.0 — Candy Meadow open-world rules.
 * This is a small, browser-independent controller for the first playable
 * vertical slice. It deliberately reuses Game's snake, food, items and camera;
 * it only adds world entities, quests, resources and persistent construction.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OpenWorld = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  const WORLD = Object.freeze({
    id: 'candy-meadow', name: 'Candy Meadow', regionId: 'meadow', size: 4200,
    description: 'A bright village, a whispering forest and a hidden cave.',
  });
  const RESOURCE_NAMES = { wood: 'Wood', stone: 'Stone', crystal: 'Crystal' };
  const LOCATIONS = Object.freeze([
    { id: 'village', kind: 'landmark', name: 'Candy Village', x: 2100, y: 2100, radius: 300, discover: true },
    { id: 'mallow', kind: 'npc', name: 'Mallow', role: 'Village keeper', x: 2010, y: 1970, radius: 155, color: '#ff9fc6' },
    { id: 'luma', kind: 'npc', name: 'Luma', role: 'Cave explorer', x: 3060, y: 2570, radius: 155, color: '#b9a3ff' },
    { id: 'forest', kind: 'landmark', name: 'Whisper Forest', x: 1660, y: 1770, radius: 300, discover: true },
    { id: 'cave', kind: 'landmark', name: 'Whisper Cave', x: 3100, y: 2700, radius: 260, discover: true },
    { id: 'home-plot', kind: 'build', name: 'Village Home Plot', x: 2350, y: 2250, radius: 180, color: '#ffd36e' },
    { id: 'crystal-gate', kind: 'portal', name: 'Crystal Gate', x: 3400, y: 1500, radius: 180, color: '#8be4ff' },
    { id: 'wood-1', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1660, y: 1770, radius: 24, amount: 1 },
    { id: 'wood-2', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1740, y: 1870, radius: 24, amount: 1 },
    { id: 'wood-3', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1580, y: 1940, radius: 24, amount: 1 },
    { id: 'wood-4', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1810, y: 1640, radius: 24, amount: 1 },
    { id: 'stone-1', kind: 'resource', resource: 'stone', name: 'Sugar Stone', x: 2450, y: 1800, radius: 24, amount: 1 },
    { id: 'stone-2', kind: 'resource', resource: 'stone', name: 'Sugar Stone', x: 2550, y: 1900, radius: 24, amount: 1 },
    { id: 'crystal-1', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 3000, y: 2600, radius: 24, amount: 1 },
    { id: 'crystal-2', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 3150, y: 2700, radius: 24, amount: 1 },
    { id: 'crystal-3', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 2920, y: 2750, radius: 24, amount: 1 },
  ]);
  const QUESTS = Object.freeze({
    'gather-wood': {
      id: 'gather-wood', giver: 'mallow', title: 'A Little Building Material',
      description: 'Collect 3 Candywood in Whisper Forest, then bring it back to Mallow.',
      resource: 'wood', target: 3, reward: { coins: 35, wood: 2, stone: 2 },
    },
    'build-home': {
      id: 'build-home', giver: 'mallow', title: 'A Home of Your Own',
      description: 'Use the village plot to build your first candy house.',
      resource: null, target: 1, reward: { coins: 0 },
    },
    'cave-crystal': {
      id: 'cave-crystal', giver: 'luma', title: 'Light in the Cave',
      description: 'Find 2 Dream Crystals near Whisper Cave and return them to Luma.',
      resource: 'crystal', target: 2, reward: { coins: 60, crystal: 1 },
    },
  });
  const BUILD_COSTS = Object.freeze([
    { wood: 2, stone: 2, crystal: 0 },
    { wood: 4, stone: 3, crystal: 1 },
    { wood: 6, stone: 5, crystal: 2 },
  ]);
  const QUEST_STATUSES = new Set(['locked', 'available', 'active', 'completed']);
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
  const location = (id) => LOCATIONS.find((item) => item.id === id) || null;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function emptyState() {
    return {
      version: 1,
      worldId: WORLD.id,
      inventory: { wood: 0, stone: 0, crystal: 0 },
      quests: {
        'gather-wood': { status: 'available', progress: 0 },
        'build-home': { status: 'locked', progress: 0 },
        'cave-crystal': { status: 'locked', progress: 0 },
      },
      buildings: { 'village-home': 0 },
      discovered: ['village'],
      portalUnlocked: false,
      coinsEarned: 0,
    };
  }

  function normalizeState(input) {
    const base = emptyState();
    if (!input || typeof input !== 'object' || Array.isArray(input)) return base;
    const state = base;
    state.inventory = {
      wood: Math.floor(finite(input.inventory && input.inventory.wood)),
      stone: Math.floor(finite(input.inventory && input.inventory.stone)),
      crystal: Math.floor(finite(input.inventory && input.inventory.crystal)),
    };
    for (const id of Object.keys(QUESTS)) {
      const source = input.quests && input.quests[id];
      state.quests[id] = {
        status: source && QUEST_STATUSES.has(source.status) ? source.status : base.quests[id].status,
        progress: Math.floor(finite(source && source.progress)),
      };
      const target = QUESTS[id].target || 0;
      state.quests[id].progress = Math.min(target, state.quests[id].progress);
    }
    state.buildings['village-home'] = Math.min(3, Math.floor(finite(input.buildings && input.buildings['village-home'])));
    state.discovered = Array.isArray(input.discovered)
      ? [...new Set(input.discovered.filter((id) => typeof id === 'string' && location(id)))] : ['village'];
    if (!state.discovered.includes('village')) state.discovered.unshift('village');
    state.portalUnlocked = !!input.portalUnlocked || state.quests['cave-crystal'].status === 'completed';
    state.coinsEarned = Math.floor(finite(input.coinsEarned));
    return state;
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
    }

    attach(game) {
      this.game = game;
      this._updateNearby();
      return this;
    }

    _emit(type, detail) {
      if (!this.onEvent) return;
      try { this.onEvent(type, detail, this); }
      catch (error) { if (typeof console !== 'undefined') console.warn('Open world event failed.', error); }
    }

    _commit(reason, reward = null, before = null) {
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

    _fail(message) {
      return { ok: false, message };
    }

    _quest(id) { return this.state.quests[id] || null; }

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
      if (!quest || !definition || quest.status !== 'active' || !definition.resource) return false;
      return quest.progress >= definition.target &&
        this.state.inventory[definition.resource] >= definition.target;
    }

    turnInQuest(id) {
      const quest = this._quest(id);
      const definition = QUESTS[id];
      if (!quest || !definition) return this._fail('That quest does not exist.');
      if (quest.status !== 'active') return this._fail('Accept the quest before turning it in.');
      if (!definition.resource) return this._fail('This objective does not need a turn-in.');
      if (!this.canTurnIn(id)) {
        return this._fail(`Bring ${definition.target} ${RESOURCE_NAMES[definition.resource]} first.`);
      }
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
        if (this.state.inventory[key] < (cost[key] || 0)) {
          return this._fail(`Need ${cost[key] || 0} ${RESOURCE_NAMES[key]} to upgrade.`);
        }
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
        const d = distance(player, item);
        if (d <= item.radius && d < bestDistance) { best = item; bestDistance = d; }
      }
      this.nearby = best;
      return best;
    }

    update(game = this.game, dt = 0.016) {
      this.game = game || this.game;
      this.clock += Math.max(0, Number(dt) || 0);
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
        if (distance(player, item) > item.radius) continue;
        const before = clone(this.state);
        this.state.discovered.push(item.id);
        if (this._commit(`discover:${item.id}`, null, before)) {
          this._emit('discover', { id: item.id, name: item.name });
        } else {
          this.state = normalizeState(before);
        }
      }
      this._updateNearby();
    }

    _dialogueFor(item) {
      if (item.id === 'mallow') {
        const gather = this._quest('gather-wood');
        if (gather.status === 'available') return {
          title: 'MALLOW · VILLAGE KEEPER',
          text: 'The village is growing, but our building shelf is empty. Could you gather 3 Candywood in Whisper Forest?',
          actions: [{ id: 'accept-gather-wood', label: 'ACCEPT: A LITTLE BUILDING MATERIAL', style: 'primary' }],
        };
        if (gather.status === 'active') return {
          title: 'MALLOW · VILLAGE KEEPER',
          text: this.canTurnIn('gather-wood')
            ? 'You found the wood! Here are the materials for your first home.'
            : `Whisper Forest is west of the village. Candywood progress: ${gather.progress} / 3.`,
          actions: this.canTurnIn('gather-wood') ? [{ id: 'turn-in-gather-wood', label: 'TURN IN 3 CANDYWOOD', style: 'primary' }] : [],
        };
        if (this.state.quests['build-home'].status === 'active') return {
          title: 'MALLOW · VILLAGE KEEPER',
          text: 'The marked plot is ready. Build with 2 Wood and 2 Stone; your house will open Luma’s cave path.',
          actions: [],
        };
        return { title: 'MALLOW · VILLAGE KEEPER', text: 'Your home is looking lovely. Luma is waiting by the cave.', actions: [] };
      }
      if (item.id === 'luma') {
        const quest = this._quest('cave-crystal');
        if (quest.status === 'locked') return {
          title: 'LUMA · CAVE EXPLORER', text: 'The cave path is dark. Build your first village home and Mallow will show me the way.', actions: [],
        };
        if (quest.status === 'available') return {
          title: 'LUMA · CAVE EXPLORER',
          text: 'I saw two Dream Crystals glowing near the cave. Bring them back and I can open the Crystal Gate.',
          actions: [{ id: 'accept-cave-crystal', label: 'ACCEPT: LIGHT IN THE CAVE', style: 'primary' }],
        };
        if (quest.status === 'active') return {
          title: 'LUMA · CAVE EXPLORER',
          text: this.canTurnIn('cave-crystal') ? 'The crystals are beautiful. The gate is ready to open!' : `Dream Crystal progress: ${quest.progress} / 2. Look around the cave mouth.`,
          actions: this.canTurnIn('cave-crystal') ? [{ id: 'turn-in-cave-crystal', label: 'TURN IN 2 DREAM CRYSTALS', style: 'primary' }] : [],
        };
        return { title: 'LUMA · CAVE EXPLORER', text: 'The Crystal Gate is open. You found the hidden light in Candy Meadow.', actions: [] };
      }
      if (item.kind === 'build') {
        const level = this.state.buildings['village-home'] || 0;
        const quest = this._quest('build-home');
        if (!['active', 'completed'].includes(quest.status)) return {
          title: 'VILLAGE HOME PLOT', text: 'A sturdy foundation waits here. Mallow has the first building plan.', actions: [],
        };
        if (level >= 3) return { title: 'VILLAGE HOME PLOT', text: `Your candy home is fully upgraded (level ${level}).`, actions: [] };
        const cost = BUILD_COSTS[level];
        return {
          title: `VILLAGE HOME · LEVEL ${level + 1}`,
          text: `Build or upgrade for ${cost.wood} Wood, ${cost.stone} Stone${cost.crystal ? ` and ${cost.crystal} Crystal` : ''}. You have ${this.state.inventory.wood} Wood, ${this.state.inventory.stone} Stone and ${this.state.inventory.crystal} Crystal.`,
          actions: [{ id: 'build-village-home', label: level ? 'UPGRADE HOME' : 'BUILD MY HOME', style: 'primary' }],
        };
      }
      if (item.kind === 'portal') return this.state.portalUnlocked ? {
        title: 'CRYSTAL GATE · OPEN', text: 'The hidden path is lit. You can return to the village or keep exploring the cave.',
        actions: [{ id: 'portal-return-village', label: 'RETURN TO CANDY VILLAGE' }],
      } : {
        title: 'CRYSTAL GATE · LOCKED', text: 'Two Dream Crystals and Luma’s help will reveal this hidden path.', actions: [],
      };
      return { title: item.name, text: 'Keep exploring Candy Meadow.', actions: [] };
    }

    interact(id = null) {
      const item = id ? location(id) : this.nearby;
      if (!item || !['npc', 'build', 'portal'].includes(item.kind)) {
        return this._fail('Move closer to an NPC, building plot or gate.');
      }
      if (this.game && this.game.player && distance(this.game.player, item) > item.radius + 20) {
        return this._fail(`Move closer to ${item.name}.`);
      }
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
      };
      if (actionId === 'portal-return-village') return this.travel('village');
      const action = actions[actionId];
      if (!action) return this._fail('That action is not available.');
      return action();
    }

    travel(destination) {
      if (destination !== 'village' || !this.state.portalUnlocked) return this._fail('That path is locked.');
      const player = this.game && this.game.player;
      if (!player) return this._fail('The village is not available right now.');
      const village = location('village');
      player.x = village.x;
      player.y = village.y;
      player.targetAngle = 0;
      player.trail = [{ x: player.x, y: player.y }];
      if (this.game.cam) { this.game.cam.x = player.x; this.game.cam.y = player.y; }
      this.nearby = null;
      this._emit('travel', { destination: 'village' });
      return { ok: true, destination: 'village' };
    }

    getHud() {
      const gather = this._quest('gather-wood');
      const build = this._quest('build-home');
      const cave = this._quest('cave-crystal');
      let title = 'TALK TO MALLOW IN CANDY VILLAGE';
      let progress = 'Find the pink NPC near the village center';
      if (gather.status === 'active') { title = QUESTS['gather-wood'].title; progress = `CANDYWOOD ${gather.progress} / 3`; }
      else if (gather.status === 'completed' && build.status === 'active') { title = QUESTS['build-home'].title; progress = 'BUILD AT THE MARKED VILLAGE PLOT'; }
      else if (cave.status === 'available') { title = QUESTS['cave-crystal'].title; progress = 'TALK TO LUMA BY WHISPER CAVE'; }
      else if (cave.status === 'active') { title = QUESTS['cave-crystal'].title; progress = `DREAM CRYSTAL ${cave.progress} / 2`; }
      else if (this.state.portalUnlocked) { title = 'CRYSTAL GATE UNLOCKED'; progress = 'THE HIDDEN PATH IS OPEN'; }
      const nearby = this.nearby ? `${this.nearby.kind === 'npc' ? 'TALK TO' : this.nearby.kind === 'build' ? 'BUILD AT' : 'INSPECT'} ${this.nearby.name.toUpperCase()}` : '';
      return {
        world: WORLD.name,
        title, progress, nearby,
        inventory: `${this.state.inventory.wood} WOOD · ${this.state.inventory.stone} STONE · ${this.state.inventory.crystal} CRYSTAL`,
        homeLevel: this.state.buildings['village-home'] || 0,
      };
    }

    snapshot() { return clone(this.state); }

    /* The 2D fallback uses the same locations and state as the 3D scene. */
    draw2D(ctx, game = this.game) {
      if (!ctx) return;
      const player = game && game.player;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#e7c58e';
      ctx.lineWidth = 54;
      ctx.beginPath(); ctx.moveTo(2100, 2100); ctx.lineTo(1660, 1770); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2100, 2100); ctx.lineTo(3100, 2700); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2100, 2100); ctx.lineTo(3400, 1500); ctx.stroke();
      for (const item of LOCATIONS) {
        ctx.globalAlpha = 1;
        if (item.kind === 'resource') {
          if (!this.isResourceVisible(item.id, game && Number.isFinite(game.elapsed) ? game.elapsed : this.clock)) continue;
          ctx.fillStyle = item.resource === 'wood' ? '#b87542' : item.resource === 'stone' ? '#a7a4b5' : '#8be4ff';
          ctx.beginPath(); ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        if (!['npc', 'build', 'portal', 'landmark'].includes(item.kind)) continue;
        const near = player && distance(player, item) < 520;
        ctx.globalAlpha = near ? 1 : 0.5;
        if (item.kind === 'landmark') {
          ctx.strokeStyle = '#fff4c7'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(item.x, item.y, 48, 0, Math.PI * 2); ctx.stroke();
        } else if (item.kind === 'npc') {
          ctx.fillStyle = item.color || '#ff9fc6';
          ctx.beginPath(); ctx.arc(item.x, item.y, 30, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 42px system-ui'; ctx.textAlign = 'center';
          ctx.fillText('!', item.x, item.y + 15);
        } else if (item.kind === 'build') {
          ctx.fillStyle = this.state.buildings['village-home'] ? '#ffd36e' : '#fff0b8';
          ctx.fillRect(item.x - 40, item.y - 40, 80, 80);
        } else {
          ctx.strokeStyle = this.state.portalUnlocked ? '#8be4ff' : '#b9a3ff'; ctx.lineWidth = 14;
          ctx.beginPath(); ctx.arc(item.x, item.y, 50, 0, Math.PI * 2); ctx.stroke();
        }
        if (near) {
          ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center';
          ctx.fillText(item.name.toUpperCase(), item.x, item.y - 60);
        }
      }
      ctx.restore();
    }
  }

  function create(options) { return new Controller(options); }

  return { WORLD, LOCATIONS, QUESTS, BUILD_COSTS, RESOURCE_NAMES, Controller, create,
    emptyState, normalizeState, location };
});
