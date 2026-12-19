/* ============ Device-local gameplay retention session ============
 * This module deliberately has no DOM or network dependency. The game owns
 * simulation; this file owns small, testable rules for milestones, build
 * choices, transparent risk offers, unlock previews and friend ghosts.
 * Online and daily-challenge rules are never imported or changed here.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RetentionSession = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function (root) {
  'use strict';

  const VERSION = 1;
  const CHECKPOINT_KEY = 'snake-evo-retention-checkpoint-v1';
  const GHOST_KEY = 'snake-evo-friend-ghosts-v1';

  const MILESTONES = [
    { id: 'time-30', track: 'time', target: 30, title: '30 SECOND SURVIVAL', coins: 8, xp: 2 },
    { id: 'time-60', track: 'time', target: 60, title: '60 SECOND SURVIVAL', coins: 12, xp: 3, item: 'mushroom' },
    { id: 'time-120', track: 'time', target: 120, title: '120 SECOND SURVIVAL', coins: 20, xp: 5 },
    { id: 'combo-10', track: 'combo', target: 10, title: 'FOOD COMBO x10', coins: 10, xp: 2 },
    { id: 'combo-20', track: 'combo', target: 20, title: 'FOOD COMBO x20', coins: 18, xp: 4 },
  ];

  const BUILD_OPTIONS = [
    { id: 'predator-edge', build: 'attack', name: 'Predator Edge', icon: 'icon-speed',
      desc: '+20% score from food and KOs for this run.' },
    { id: 'bubble-core', build: 'defense', name: 'Bubble Core', icon: 'icon-defense',
      desc: 'Gain one shield charge that absorbs a hit.' },
    { id: 'combo-lens', build: 'combo', name: 'Combo Lens', icon: 'effect-levelup',
      desc: 'Extend the food-combo window by 1 second.' },
    { id: 'long-haul', build: 'survival', name: 'Long Haul', icon: 'effect-magnet',
      desc: 'Boost burns 20% less length and grow 8 segments.' },
  ];

  const RISK_TYPES = [
    { type: 'elite', title: 'ELITE WAVE', risk: 'Two faster, longer elite rivals enter the arena.',
      reward: 'Defeat both elites to bank 40 coins.', coins: 40 },
    { type: 'golden', title: 'GOLDEN TRAIL', risk: 'Follow an eight-orb trail for 20 seconds. Rivals cannot take these orbs.',
      reward: 'Collect all eight orbs to bank 30 coins. Expiry has no penalty.', coins: 30 },
    { type: 'hidden', title: 'HIDDEN ENTRANCE', risk: 'A rival-guarded portal appears nearby. Enter it deliberately.',
      reward: 'Enter the portal to bank 35 coins. Leaving has no penalty.', coins: 35 },
  ];

  function clone(value) {
    if (value === null || typeof value === 'undefined') return value;
    return JSON.parse(JSON.stringify(value));
  }

  function finite(value, fallback = 0) {
    if (value === null || typeof value === 'undefined' || value === '') return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function plainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  // Checkpoints are read from localStorage, so never restore an object with
  // prototype-mutating keys. The depth bound also makes direct, cyclic callers
  // fail closed instead of recursing forever.
  function safeData(value, depth = 0) {
    if (depth > 32) return false;
    if (Array.isArray(value)) return value.every((item) => safeData(item, depth + 1));
    if (!plainObject(value)) return true;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;
    for (const [key, nested] of Object.entries(value)) {
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') return false;
      if (!safeData(nested, depth + 1)) return false;
    }
    return true;
  }

  function validEntity(value) {
    if (!plainObject(value) || !Number.isFinite(value.x) || !Number.isFinite(value.y) ||
        !Number.isFinite(value.lengthSegs) || value.lengthSegs <= 0 || typeof value.alive !== 'boolean' ||
        (value.score !== undefined && !Number.isFinite(value.score)) ||
        (value.name !== undefined && typeof value.name !== 'string')) return false;
    for (const key of ['angle', 'targetAngle', 'radius', 'spacing', 'speedBase', 'boostSmooth']) {
      if (value[key] !== undefined && !Number.isFinite(value[key])) return false;
    }
    if (value.trail !== undefined && (!Array.isArray(value.trail) || !value.trail.every((point) =>
      plainObject(point) && Number.isFinite(point.x) && Number.isFinite(point.y)))) return false;
    if (value.up !== undefined) {
      if (!plainObject(value.up)) return false;
      for (const key of ['speed', 'shield', 'magnet', 'efficiency']) {
        if (value.up[key] !== undefined &&
            (!Number.isFinite(value.up[key]) || value.up[key] < 0)) return false;
      }
    }
    return true;
  }

  function validCheckpointState(state, runId = '') {
    if (!plainObject(state) || state.version !== VERSION || !safeData(state)) return false;
    if (typeof state.runSeed !== 'string' || !state.runSeed || (runId && state.runSeed !== runId)) return false;
    if (!Number.isFinite(state.elapsed) || state.elapsed < 0) return false;
    if (!validEntity(state.player) || state.player.isPlayer !== true || state.player.alive !== true) return false;
    if (!Array.isArray(state.snakes) || !state.snakes.length || !state.snakes.every(validEntity)) return false;
    if (state.snakes.filter((snake) => snake.isPlayer === true).length !== 1) return false;
    if (state.foods !== undefined && (!Array.isArray(state.foods) ||
        !state.foods.every((food) => plainObject(food) && Number.isFinite(food.x) && Number.isFinite(food.y)))) return false;
    if (state.riskPortals !== undefined && (!Array.isArray(state.riskPortals) ||
        !state.riskPortals.every((portal) => plainObject(portal) && Number.isFinite(portal.x) &&
          Number.isFinite(portal.y) && Number.isFinite(portal.r)))) return false;
    for (const key of ['_comboPaid', '_goldenPaid', 'ghostPath']) {
      if (state[key] !== undefined && !Array.isArray(state[key])) return false;
    }
    if (state.trace !== undefined && state.trace !== null && !plainObject(state.trace)) return false;
    if (state.runObjective !== undefined && state.runObjective !== null && !plainObject(state.runObjective)) return false;
    if (state.adventure !== undefined && state.adventure !== null && !plainObject(state.adventure)) return false;
    if (state.worldDirector !== undefined && state.worldDirector !== null &&
        (!plainObject(state.worldDirector) || (state.worldDirector.schedule !== undefined &&
          !Array.isArray(state.worldDirector.schedule)))) return false;
    if (state.fieldEvents !== undefined && state.fieldEvents !== null && !plainObject(state.fieldEvents)) return false;
    if (state.boss !== undefined && state.boss !== null &&
        (!plainObject(state.boss) || !Number.isFinite(state.boss.x) || !Number.isFinite(state.boss.y) ||
         !Number.isFinite(state.boss.hp) || typeof state.boss.alive !== 'boolean' ||
         (state.boss.trail !== undefined && !Array.isArray(state.boss.trail)))) return false;
    if (state.retention !== undefined && state.retention !== null && !plainObject(state.retention)) return false;
    return true;
  }

  function createState(seed = '') {
    return {
      version: VERSION,
      seed: String(seed || '').slice(0, 64),
      completedMilestones: [],
      nextUpgradeAt: 75,
      nextRiskAt: 40,
      riskOfferIndex: 0,
      bossBuildOffered: false,
      upgrades: [],
      activeRisk: null,
      completedRisks: [],
      declinedRisks: 0,
      continuation: 0,
    };
  }

  function normalizeState(value, seed = '') {
    const base = createState(seed);
    if (!plainObject(value) || !safeData(value)) return base;
    const state = { ...base, ...clone(value) };
    state.version = VERSION;
    state.seed = String(value.seed || seed || '').slice(0, 64);
    state.completedMilestones = Array.isArray(value.completedMilestones)
      ? [...new Set(value.completedMilestones.filter((id) => MILESTONES.some((m) => m.id === id)))] : [];
    state.upgrades = Array.isArray(value.upgrades)
      ? value.upgrades.filter((id) => BUILD_OPTIONS.some((option) => option.id === id)).slice(-30) : [];
    state.completedRisks = Array.isArray(value.completedRisks)
      ? value.completedRisks.filter((id) => typeof id === 'string').slice(-30) : [];
    state.nextUpgradeAt = Math.max(60, finite(value.nextUpgradeAt, 75));
    state.nextRiskAt = Math.max(20, finite(value.nextRiskAt, 40));
    state.riskOfferIndex = Math.max(0, Math.floor(finite(value.riskOfferIndex)));
    state.continuation = Math.max(0, Math.floor(finite(value.continuation)));
    state.declinedRisks = Math.max(0, Math.floor(finite(value.declinedRisks)));
    state.bossBuildOffered = value.bossBuildOffered === true;
    const riskDefinition = value.activeRisk && RISK_TYPES.find((item) => item.type === value.activeRisk.type);
    if (riskDefinition && plainObject(value.activeRisk)) {
      const risk = clone(value.activeRisk);
      risk.id = typeof risk.id === 'string' ? risk.id.slice(0, 80) : `risk-restored-${state.riskOfferIndex}`;
      risk.title = riskDefinition.title;
      risk.risk = riskDefinition.risk;
      risk.reward = riskDefinition.reward;
      risk.coins = riskDefinition.coins;
      risk.duration = riskDefinition.type === 'golden' ? 20 : riskDefinition.type === 'hidden' ? 30 : 0;
      risk.acceptedAt = Math.max(0, finite(risk.acceptedAt));
      risk.expiresAt = Math.max(0, finite(risk.expiresAt));
      risk.remaining = Math.max(0, finite(risk.remaining));
      risk.collected = Math.max(0, finite(risk.collected));
      risk.total = Math.max(0, finite(risk.total));
      state.activeRisk = risk;
    } else state.activeRisk = null;
    return state;
  }

  function milestoneProgress(state, elapsed, comboBest) {
    const time = state && state.completedMilestones || [];
    const nextTime = MILESTONES.find((m) => m.track === 'time' && !time.includes(m.id)) || null;
    const nextCombo = MILESTONES.find((m) => m.track === 'combo' && !time.includes(m.id)) || null;
    const currentTime = nextTime ? Math.min(finite(elapsed), nextTime.target) : 0;
    const currentCombo = nextCombo ? Math.min(finite(comboBest), nextCombo.target) : 0;
    return {
      nextTime: nextTime ? { ...nextTime, progress: currentTime } : null,
      nextCombo: nextCombo ? { ...nextCombo, progress: currentCombo } : null,
      completed: time.slice(),
    };
  }

  /* Completion is automatic and non-blocking. Each id is paid at most once;
   * a long frame can complete more than one milestone without replaying rewards. */
  function updateMilestones(state, elapsed, comboBest) {
    if (!state || typeof state !== 'object' || Array.isArray(state)) state = createState();
    else Object.assign(state, normalizeState(state, state.seed));
    const completed = [];
    const time = Math.max(0, finite(elapsed));
    const combo = Math.max(0, finite(comboBest));
    for (const definition of MILESTONES) {
      if (state.completedMilestones.includes(definition.id)) continue;
      const value = definition.track === 'time' ? time : combo;
      if (value < definition.target) continue;
      state.completedMilestones.push(definition.id);
      completed.push({ ...definition });
    }
    return completed;
  }

  function hashSeed(seed) {
    let hash = 2166136261;
    for (const char of String(seed || 'retention')) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function createUpgradeDraft(state, salt = 0) {
    state = normalizeState(state, state && state.seed);
    const random = hashSeed(`${state.seed}:${state.upgrades.length}:${salt}`);
    const pool = BUILD_OPTIONS.slice();
    const picks = [];
    let value = random || 1;
    while (picks.length < BUILD_OPTIONS.length && pool.length) {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      const index = value % pool.length;
      picks.push(pool.splice(index, 1)[0]);
    }
    return {
      id: `build-${state.upgrades.length + 1}`,
      title: 'CHOOSE YOUR BUILD',
      description: 'Pick one. The choice applies immediately and play resumes.',
      options: picks.map((option) => ({ ...option })),
    };
  }

  /* Apply a build without touching the online server-owned Snake state. */
  function applyBuild(game, id) {
    const option = BUILD_OPTIONS.find((item) => item.id === id);
    const player = game && game.player;
    const eligible = game && game.retentionAllowed && game.retention && !game.challenge && !game.online &&
      !(game.runOptions && game.runOptions.online) && !game.friendSeed;
    if (!option || !eligible || !player || !player.alive || !player.up) return false;
    player.retentionBuilds = player.retentionBuilds || { attack: 0, defense: 0, combo: 0, survival: 0 };
    player.retentionBuilds[option.build] = (player.retentionBuilds[option.build] || 0) + 1;
    if (option.build === 'attack') {
      player.retentionScoreMul = Math.max(1, finite(player.retentionScoreMul, 1)) * 1.2;
    } else if (option.build === 'defense') {
      player.up.shield = Math.min(3, (player.up.shield || 0) + 1);
    } else if (option.build === 'combo') {
      game.comboWindowBonus = Math.max(0, finite(game.comboWindowBonus)) + 1;
    } else if (option.build === 'survival') {
      player.up.efficiency = Math.min(3, (player.up.efficiency || 0) + 1);
      if (typeof player.grow === 'function') player.grow(8);
    }
    return true;
  }

  function createRiskOffer(state, salt = 0) {
    state = normalizeState(state, state && state.seed);
    const definition = RISK_TYPES[state.riskOfferIndex % RISK_TYPES.length];
    return {
      id: `risk-${state.riskOfferIndex + 1}-${salt}`,
      type: definition.type,
      title: definition.title,
      risk: definition.risk,
      reward: definition.reward,
      coins: definition.coins,
      duration: definition.type === 'golden' ? 20 : definition.type === 'hidden' ? 30 : 0,
    };
  }

  /* Only one choice is presented at a time. A boss choice gets priority over
   * a timed choice; risk offers wait until the active risk is resolved. */
  function scheduleChoice(state, elapsed, { bossJustSpawned = false, hasActiveRisk = false } = {}) {
    if (plainObject(state)) Object.assign(state, normalizeState(state, state.seed));
    else state = createState();
    const time = Math.max(0, finite(elapsed));
    const bossChoice = bossJustSpawned && !state.bossBuildOffered;
    const timedChoice = time >= state.nextUpgradeAt;
    if (bossChoice || timedChoice) {
      const draft = createUpgradeDraft(state, bossChoice ? 1 : 0);
      state.nextUpgradeAt = time + 75;
      if (bossChoice) state.bossBuildOffered = true;
      return { type: 'upgrade', draft, state };
    }
    if (!hasActiveRisk && time >= state.nextRiskAt) {
      const offer = createRiskOffer(state, Math.floor(time));
      state.nextRiskAt = time + 50;
      state.riskOfferIndex += 1;
      return { type: 'risk', offer, state };
    }
    return { type: null, state };
  }

  function makeCheckpoint(state, meta = {}) {
    if (!plainObject(state)) return null;
    let record;
    try {
      record = {
        version: VERSION,
        runId: String(meta.runId || state.runSeed || ''),
        createdAt: finite(meta.createdAt, Date.now()),
        reason: String(meta.reason || 'checkpoint'),
        options: clone(meta.options || {}),
        save: clone(meta.save || null),
        state: clone(state),
      };
    } catch (error) { return null; }
    if (!record.runId || !plainObject(record.save) || !validCheckpointState(record.state, record.runId)) return null;
    return record;
  }

  function validCheckpoint(record) {
    return plainObject(record) && record.version === VERSION && safeData(record) &&
      typeof record.runId === 'string' && !!record.runId && Number.isFinite(record.createdAt) &&
      plainObject(record.options) && plainObject(record.save) &&
      validCheckpointState(record.state, record.runId);
  }

  function storage() {
    try { return root && root.localStorage ? root.localStorage : null; }
    catch (error) { return null; }
  }

  function writeCheckpoint(record) {
    if (!validCheckpoint(record)) return false;
    const store = storage();
    if (!store) return false;
    try { store.setItem(CHECKPOINT_KEY, JSON.stringify(record)); return true; }
    catch (error) { return false; }
  }

  function readCheckpoint() {
    const store = storage();
    if (!store) return null;
    try {
      const raw = store.getItem(CHECKPOINT_KEY);
      if (!raw) return null;
      const record = JSON.parse(raw);
      return validCheckpoint(record) ? record : null;
    } catch (error) { return null; }
  }

  function clearCheckpoint() {
    const store = storage();
    if (!store) return;
    try { store.removeItem(CHECKPOINT_KEY); } catch (error) { /* best effort */ }
  }

  function cleanPath(path) {
    if (!Array.isArray(path)) return [];
    return path.map((point) => {
      if (!point || !Number.isFinite(Number(point.t)) || !Number.isFinite(Number(point.x)) ||
          !Number.isFinite(Number(point.y))) return null;
      const cleaned = {
        t: Math.max(0, Math.round(finite(point.t) * 100) / 100),
        x: Math.round(finite(point.x) * 10) / 10,
        y: Math.round(finite(point.y) * 10) / 10,
        a: Math.round(finite(point.a) * 1000) / 1000,
      };
      return Object.values(cleaned).every(Number.isFinite) ? cleaned : null;
    }).filter(Boolean).slice(0, 96).sort((a, b) => a.t - b.t);
  }

  function makeGhost(summary = {}, name = 'Friend') {
    const sourcePath = Array.isArray(summary.ghostPath) && summary.ghostPath.length
      ? summary.ghostPath : summary.path;
    const path = cleanPath(sourcePath);
    return {
      version: VERSION,
      seed: String(summary.runSeed || summary.seed || '').slice(0, 64),
      score: Math.max(0, Math.floor(finite(summary.score))),
      time: Math.max(0, Math.floor(finite(summary.time))),
      length: Math.max(0, Math.floor(finite(summary.length))),
      name: String(name || 'Friend').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 14) || 'Friend',
      skin: typeof summary.skin === 'string' ? summary.skin.slice(0, 40) : 'blue-snake',
      path,
    };
  }

  function normalizeGhost(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const ghost = makeGhost(value, value.name);
    if (!ghost.seed && !ghost.path.length && !ghost.score) return null;
    return ghost;
  }

  function encodeGhost(ghost) {
    const normalized = normalizeGhost(ghost);
    if (!normalized) return '';
    const json = JSON.stringify(normalized);
    try {
      if (typeof Buffer !== 'undefined') return Buffer.from(json, 'utf8').toString('base64url');
      const bytes = new TextEncoder().encode(json);
      let binary = '';
      for (const byte of bytes) binary += String.fromCharCode(byte);
      return root.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch (error) { return ''; }
  }

  function decodeGhost(value) {
    if (typeof value !== 'string' || !value || value.length > 12000) return null;
    try {
      let json;
      if (typeof Buffer !== 'undefined') json = Buffer.from(value, 'base64url').toString('utf8');
      else {
        const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
        const binary = root.atob(base64);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        json = new TextDecoder().decode(bytes);
      }
      return normalizeGhost(JSON.parse(json));
    } catch (error) { return null; }
  }

  function ghostAt(ghost, elapsed) {
    const normalized = normalizeGhost(ghost);
    if (!normalized || !normalized.path.length) return null;
    const path = normalized.path;
    const time = Math.max(0, finite(elapsed));
    if (time <= path[0].t) return { ...path[0] };
    for (let i = 1; i < path.length; i++) {
      const next = path[i], previous = path[i - 1];
      if (time > next.t) continue;
      const span = Math.max(0.001, next.t - previous.t);
      const k = Math.max(0, Math.min(1, (time - previous.t) / span));
      return {
        t: time,
        x: previous.x + (next.x - previous.x) * k,
        y: previous.y + (next.y - previous.y) * k,
        a: previous.a + Math.atan2(Math.sin(next.a - previous.a), Math.cos(next.a - previous.a)) * k,
      };
    }
    return { ...path[path.length - 1], t: time };
  }

  function saveGhost(ghost) {
    const normalized = normalizeGhost(ghost);
    const store = storage();
    if (!normalized || !store) return false;
    try {
      const raw = store.getItem(GHOST_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(list) ? list.filter((item) => item && item.seed !== normalized.seed) : [];
      next.unshift(normalized);
      store.setItem(GHOST_KEY, JSON.stringify(next.slice(0, 12)));
      return true;
    } catch (error) { return false; }
  }

  function getGhost(seed) {
    const store = storage();
    if (!store || !seed) return null;
    try {
      const list = JSON.parse(store.getItem(GHOST_KEY) || '[]');
      return Array.isArray(list) ? normalizeGhost(list.find((item) => item && item.seed === seed)) : null;
    } catch (error) { return null; }
  }

  function system(name, systems) {
    return systems && systems[name] ? systems[name] : root && root[name] ? root[name] : null;
  }

  /* Preview real atlas/collection/exploration state, not invented rewards. */
  function unlockPreview(save = {}, systems = {}) {
    const stages = system('StageCatalog', systems);
    const sprites = system('Sprites', systems);
    const exploration = system('WorldExploration', systems);
    const progress = stages && typeof stages.progress === 'function' ? stages.progress(save) :
      { completed: 0, total: 40, percent: 0 };
    let stage = null;
    if (stages && Array.isArray(stages.STAGES) && typeof stages.isUnlocked === 'function' &&
        typeof stages.isCompleted === 'function') {
      const locked = stages.STAGES.find((item) => !stages.isUnlocked(save, item));
      const incomplete = stages.STAGES.find((item) => !stages.isCompleted(save, item));
      // The first unfinished stage is the actionable goal even when a later
      // stage is still locked; do not skip ahead to that locked stage.
      stage = incomplete || locked || null;
      if (stage) {
        const previous = stages.STAGES.find((item) => item.number === stage.number - 1);
        const ready = stage.number === 1 || (previous && stages.isCompleted(save, previous));
        stage = {
          id: stage.id, number: stage.number, name: stage.name,
          description: ready
            ? `Finish stage ${stage.number} in one more run to unlock the next map.`
            : `Complete stage ${Math.max(1, stage.number - 1)} first to open stage ${stage.number}.`,
          progress: `${progress.completed} / ${progress.total} stages`,
        };
      }
    }
    let skin = null;
    if (sprites && Array.isArray(sprites.skinDefs)) {
      const owned = Array.isArray(save.bought) ? save.bought : [];
      const next = sprites.skinDefs.find((item) => !owned.includes(item.id));
      if (next) {
        const coins = Math.max(0, finite(save.coins));
        const goals = Math.max(1, Math.ceil(Math.max(0, next.price - coins) / 50));
        skin = { id: next.id, name: next.name, price: next.price,
          description: coins >= next.price
            ? `${next.name} is affordable now — visit the skin shop.`
            : `About ${goals} solo goal${goals === 1 ? '' : 's'} until ${next.name} (${next.price} coins).`,
          progress: `${owned.length} / ${sprites.skinDefs.length} skins owned` };
      }
    }
    let explorationPreview = null;
    if (exploration && Array.isArray(exploration.WORLDS)) {
      const regionId = save.region || 'meadow';
      const world = exploration.getWorld(regionId);
      if (world) {
        const state = exploration.normalizeState(save.exploration);
        const nextLevel = world.zones.flatMap((zone) => zone.levels).find((level) =>
          !exploration.has(state, 'completed', level.id) && !exploration.levelStatus(state, regionId, level).locked);
        const regionProgress = exploration.regionProgress(state, regionId);
        explorationPreview = {
          region: world.name,
          description: nextLevel ? `Next exploration goal: ${nextLevel.name} in ${world.zones.find((zone) => zone.id === nextLevel.zoneId).name}.`
            : `Exploration complete in ${world.name}; choose another world.`,
          progress: `${regionProgress.completed} / ${regionProgress.levels} levels · ${regionProgress.chests} / ${regionProgress.zones} chests`,
        };
      }
    }
    return { stage, skin, exploration: explorationPreview, stageProgress: progress };
  }

  /* New players get one small goal. Returning players get the last concrete
   * goal (or the next atlas goal), never a replay of a completed tutorial. */
  function returnGoal(save = {}, systems = {}) {
    const onboarding = system('Onboarding', systems);
    const guide = onboarding && typeof onboarding.status === 'function' ? onboarding.status(save) : null;
    const isNew = !save.games && (!save.history || !save.history.length) &&
      (!guide || !guide.legacy) && (!guide || guide.completedRuns === 0);
    if (isNew) {
      const step = guide && guide.step;
      return {
        kind: 'new', title: 'FIRST SIMPLE GOAL',
        description: step ? step.description : 'Eat 3 food orbs and grow a little.',
        progress: step ? `0 / ${step.target}` : '0 / 3 food', action: 'play',
        options: {},
      };
    }
    const last = save.lastGoal && typeof save.lastGoal === 'object' ? save.lastGoal : null;
    const previousObjective = Array.isArray(save.history) && save.history[0] && save.history[0].objective;
    const title = 'CONTINUE YOUR LAST GOAL';
    if (last) {
      return {
        kind: 'return', title,
        description: last.description || `Continue ${last.title || 'your last solo goal'}.`,
        progress: last.progress || 'CONTINUE THIS GOAL', action: 'play',
        options: { regionId: last.regionId, stageId: last.stageId, levelId: last.levelId },
      };
    }
    if (previousObjective) {
      return { kind: 'return', title,
        description: `Continue: ${previousObjective.title || 'your last run goal'} (${previousObjective.progress || 0} / ${previousObjective.target || 1}).`,
        progress: 'LAST RUN GOAL', action: 'play', options: {} };
    }
    const preview = unlockPreview(save, systems);
    if (preview.stage) return { kind: 'return', title,
      description: `Continue your last goal: ${preview.stage.description}`,
      progress: preview.stage.progress, action: 'stage', options: { stageId: preview.stage.id } };
    return { kind: 'return', title, description: 'Continue exploring your next solo goal.',
      progress: 'SOLO RUN', action: 'play', options: {} };
  }

  return {
    VERSION, CHECKPOINT_KEY, GHOST_KEY, MILESTONES, BUILD_OPTIONS, RISK_TYPES,
    createState, normalizeState, milestoneProgress, updateMilestones,
    createUpgradeDraft, applyBuild, createRiskOffer, scheduleChoice,
    makeCheckpoint, validCheckpoint, validCheckpointState, writeCheckpoint, readCheckpoint, clearCheckpoint,
    makeGhost, normalizeGhost, encodeGhost, decodeGhost, ghostAt, saveGhost, getGhost,
    unlockPreview, returnGoal, clone,
  };
});
