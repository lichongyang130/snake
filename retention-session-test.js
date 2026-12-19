/* Focused rules and browser integration for device-local gameplay retention. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const RetentionSession = require('./js/retention-session.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SAVE_KEY = 'snake-evo-save-v1';

function checkpointState(seed = 'run-1') {
  const player = { x: 100, y: 120, lengthSegs: 8, alive: true, isPlayer: true, score: 25 };
  return {
    version: RetentionSession.VERSION,
    runSeed: seed,
    elapsed: 12,
    player,
    snakes: [player],
    foods: [],
    retention: RetentionSession.createState(seed),
  };
}

function testRules() {
  const state = RetentionSession.createState('milestones');
  const rewards = RetentionSession.updateMilestones(state, 120, 20);
  assert.deepEqual(rewards.map((reward) => reward.id),
    ['time-30', 'time-60', 'time-120', 'combo-10', 'combo-20']);
  assert.equal(RetentionSession.updateMilestones(state, 120, 20).length, 0,
    'a milestone must never pay twice');
  assert.equal(state.completedMilestones.length, 5);

  const buildState = RetentionSession.createState('build');
  const build = RetentionSession.scheduleChoice(buildState, 75);
  assert.equal(build.type, 'upgrade');
  assert.equal(build.state, buildState, 'scheduling updates the caller state in place');
  assert.equal(build.draft.options.length, 4, 'each build draft offers all four paths');
  assert.equal(new Set(build.draft.options.map((option) => option.build)).size, 4);

  const riskState = RetentionSession.createState('risk');
  riskState.nextUpgradeAt = 999;
  const risk = RetentionSession.scheduleChoice(riskState, 40);
  assert.equal(risk.type, 'risk');
  assert(risk.offer.risk.length > 0 && risk.offer.reward.length > 0,
    'risk offers expose both sides of the choice');
  assert.equal(risk.state, riskState);

  assert.equal(RetentionSession.BUILD_OPTIONS.length, 4);
  for (const option of RetentionSession.BUILD_OPTIONS) {
    const player = {
      alive: true, lengthSegs: 10, up: { speed: 0, shield: 0, magnet: 0, efficiency: 0 },
      grow(amount) { this.lengthSegs += amount; },
    };
    const game = {
      retentionAllowed: true, retention: RetentionSession.createState('build'), player,
      runOptions: {}, friendSeed: null, challenge: null, online: false, comboWindowBonus: 0,
    };
    assert.equal(RetentionSession.applyBuild(game, option.id), true);
    if (option.id === 'predator-edge') assert.equal(player.retentionScoreMul, 1.2);
    if (option.id === 'bubble-core') assert.equal(player.up.shield, 1);
    if (option.id === 'combo-lens') assert.equal(game.comboWindowBonus, 1);
    if (option.id === 'long-haul') {
      assert.equal(player.lengthSegs, 18);
      assert.equal(player.up.efficiency, 1);
    }
    game.online = true;
    assert.equal(RetentionSession.applyBuild(game, option.id), false,
      'Online must not accept a Solo build');
  }

  const ghost = RetentionSession.makeGhost({
    runSeed: 'ghost-seed', score: 456, time: 20, length: 30, name: 'Friend',
    path: [{ t: 0, x: 100, y: 100, a: 0 }, { t: 2, x: 200, y: 200, a: 1 }],
  });
  const encoded = RetentionSession.encodeGhost(ghost);
  const decoded = RetentionSession.decodeGhost(encoded);
  assert(decoded && encoded.length > 0);
  assert.deepEqual(decoded.path, ghost.path);
  assert.equal(RetentionSession.ghostAt(decoded, 1).x, 150);
  assert.equal(RetentionSession.decodeGhost('not valid base64'), null);

  const previousStorage = global.localStorage;
  const values = new Map();
  global.localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
  try {
    const record = RetentionSession.makeCheckpoint(checkpointState(), {
      runId: 'run-1', options: {}, save: { coins: 10 }, createdAt: 100,
    });
    assert(record && RetentionSession.validCheckpoint(record));
    assert.equal(RetentionSession.writeCheckpoint(record), true);
    assert.deepEqual(RetentionSession.readCheckpoint(), record);
    assert.equal(RetentionSession.writeCheckpoint({ ...record, runId: 'wrong' }), false);
    assert.equal(RetentionSession.validCheckpoint({
      ...record, state: { ...record.state, elapsed: '12' },
    }), false);
    const badTrail = checkpointState();
    badTrail.snakes[0].trail = [null];
    assert.equal(RetentionSession.validCheckpointState(badTrail), false);
    const duplicatePlayer = checkpointState();
    duplicatePlayer.snakes.push({ ...duplicatePlayer.player });
    assert.equal(RetentionSession.validCheckpointState(duplicatePlayer), false);
    const cyclic = checkpointState();
    cyclic.self = cyclic;
    assert.equal(RetentionSession.makeCheckpoint(cyclic, { runId: 'run-1', save: {} }), null);
    assert.equal(RetentionSession.validCheckpoint({ ...record, state: cyclic }), false);
    const hugeGhost = RetentionSession.normalizeGhost({ seed: 'huge', path: [
      { t: 1e308, x: 1e308, y: 0, a: 0 },
    ] });
    assert(hugeGhost && hugeGhost.path.length === 0, 'overflowing replay coordinates are discarded');
    const unsafe = JSON.parse(JSON.stringify(record));
    unsafe.state.snakes[0].__proto__ = { polluted: true };
    assert.equal(RetentionSession.validCheckpoint(unsafe), false);
    values.set(RetentionSession.CHECKPOINT_KEY, '{broken json');
    assert.equal(RetentionSession.readCheckpoint(), null);
    assert.equal(RetentionSession.saveGhost(ghost), true);
    assert.equal(RetentionSession.getGhost('ghost-seed').score, 456);
    assert(values.has(RetentionSession.GHOST_KEY));
    assert.notEqual(RetentionSession.CHECKPOINT_KEY, RetentionSession.GHOST_KEY);
  } finally {
    if (previousStorage === undefined) delete global.localStorage;
    else global.localStorage = previousStorage;
  }

  const stageDefinitions = [
    { id: 'stage-1', number: 1, name: 'One' },
    { id: 'stage-2', number: 2, name: 'Two' },
  ];
  const stages = {
    STAGES: stageDefinitions,
    progress: () => ({ completed: 0, total: 2, percent: 0 }),
    isCompleted: (save, stage) => save.stageProgress.completed.includes(stage.id),
    isUnlocked: (save, stage) => stage.number === 1 ||
      save.stageProgress.completed.includes(stageDefinitions[stage.number - 2].id),
  };
  const preview = RetentionSession.unlockPreview({
    stageProgress: { completed: [] }, bought: ['blue-snake'], coins: 0, region: 'meadow',
  }, { StageCatalog: stages, Sprites: { skinDefs: [{ id: 'blue-snake', name: 'Blue', price: 0 }] } });
  assert.equal(preview.stage.id, 'stage-1', 'preview does not skip the first unfinished stage');
  const goal = RetentionSession.returnGoal({
    games: 4, history: [{}], lastGoal: {
      title: 'Last goal', description: 'Continue the last goal', progress: '1 / 2', regionId: 'meadow',
    },
  }, { Onboarding: { status: () => ({ legacy: true }) }, StageCatalog: stages });
  assert.equal(goal.action, 'play');
  assert.equal(goal.options.regionId, 'meadow');
  console.log('retention-session rules: milestones, four builds, risks, checkpoints, ghosts and previews passed');
}

async function makePage(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, loginSeen: true, games: 2, history: [{}], coins: 100,
      // These checkpoint and risk assertions drive the simulation directly;
      // keep the live 3D loop out of their deterministic state transitions.
      adventure3d: false,
    }));
    localStorage.removeItem('snake-evo-retention-checkpoint-v1');
    localStorage.removeItem('snake-evo-friend-ghosts-v1');
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__game && Sprites.ready);
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
  return { context, page, errors };
}

async function startSolo(page) {
  if (await page.isVisible('#page-home.active')) await page.click('#btnStart');
  await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
}

async function testCheckpoint(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    await startSolo(page);
    const checkpoint = await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf);
      g.adventure.items = []; g.worldDirector = null; g.fieldEvents = null; g.runObjective = null;
      g.elapsed = 12; g.player.score = 123;
      g.pause();
      const record = RetentionSession.readCheckpoint();
      return { valid: RetentionSession.validCheckpoint(record), save: JSON.stringify(record.save) };
    });
    assert.equal(checkpoint.valid, true);
    await page.evaluate(() => {
      const g = __game;
      g.paused = false;
      g._kill(g.player, null, 'wall');
      g._finalizeDeath();
    });
    await page.waitForSelector('#modalEnd.show');
    assert.equal(await page.isVisible('#btnContinue'), true);
    const deathSave = await page.evaluate(() => JSON.stringify(__UI.save));
    const resumed = await page.evaluate(() => {
      const continued = __UI.continueCheckpoint();
      __game.pause();
      return {
        continued, failed: __game.checkpointRestoreFailed, elapsed: __game.elapsed,
        continuation: __game.retention.continuation, save: JSON.stringify(__UI.save),
      };
    });
    assert.equal(resumed.continued, true);
    assert.equal(resumed.failed, false);
    assert.equal(resumed.elapsed, 12);
    assert.equal(resumed.continuation, 1);
    assert.equal(resumed.save, checkpoint.save,
      'Continue restores the pre-settlement save exactly once');
    assert.notEqual(resumed.save, deathSave);
    assert.equal(await page.evaluate(() => __UI.continueCheckpoint()), false,
      'a stale end-screen summary cannot continue the same checkpoint twice');

    // A second cycle proves that a milestone paid before death is not paid
    // again by settlement or by replaying the restored retention state.
    const secondDeath = await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf);
      g.paused = false; g.elapsed = 30;
      g._updateRetention();
      const afterMilestone = JSON.stringify(__UI.save);
      const coinsAfterMilestone = __UI.save.coins;
      g._kill(g.player, null, 'wall');
      g._finalizeDeath();
      return { afterMilestone, coinsAfterMilestone };
    });
    await page.waitForSelector('#modalEnd.show');
    const secondResume = await page.evaluate(() => {
      const continued = __UI.continueCheckpoint();
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf);
      const saved = JSON.stringify(__UI.save);
      const coins = __UI.save.coins;
      g.paused = false;
      g._updateRetention();
      return { continued, saved, coins, coinsAfterReplay: __UI.save.coins,
        milestones: g.retention.completedMilestones.slice() };
    });
    assert.equal(secondResume.continued, true);
    assert.equal(secondResume.saved, secondDeath.afterMilestone);
    assert.equal(secondResume.coins, secondDeath.coinsAfterMilestone);
    assert.equal(secondResume.coinsAfterReplay, secondResume.coins);
    assert.equal(secondResume.milestones.filter((id) => id === 'time-30').length, 1);
    assert.deepEqual(errors, []);
    console.log('retention-session browser: repeated checkpoint round-trips pay exactly once');
  } finally { await context.close(); }
}

async function testInvalidCheckpoint(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    await startSolo(page);
    const result = await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf);
      g.pause();
      const record = RetentionSession.readCheckpoint();
      record.state.stageId = 'stage-that-no-longer-exists';
      if (!RetentionSession.writeCheckpoint(record)) return { writeFailed: true };
      __UI._lastSummary = { runSeed: record.runId };
      const continued = __UI.continueCheckpoint();
      return {
        continued, failed: __game.checkpointRestoreFailed, elapsed: __game.elapsed,
        alive: __game.player.alive, snakes: __game.snakes.length,
        traceEvents: Array.isArray(__game.trace.events),
        checkpoint: RetentionSession.readCheckpoint(),
      };
    });
    assert.equal(result.writeFailed, undefined);
    assert.equal(result.continued, false, 'an invalid checkpoint cannot report a successful resume');
    assert.equal(result.failed, true);
    assert.equal(result.elapsed, 0, 'fallback starts at a clean elapsed time');
    assert.equal(result.alive, true);
    assert(result.snakes > 0 && result.traceEvents);
    assert.equal(result.checkpoint, null, 'the invalid stored record is cleared');
    assert.deepEqual(errors, []);
    console.log('retention-session browser: corrupt checkpoint falls back to a clean run');
  } finally { await context.close(); }
}

async function testGhost(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    const encoded = await page.evaluate(() => RetentionSession.encodeGhost({
      runSeed: 'friend', score: 456, time: 20, length: 30, name: 'Friend',
      path: [{ t: 0, x: 100, y: 100, a: 0 }, { t: 2, x: 200, y: 200, a: 1 }],
    }));
    await page.goto(`${BASE}?ghost=${encodeURIComponent(encoded)}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__game && Sprites.ready);
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await startSolo(page);
    const ghost = await page.evaluate(() => {
      const g = __game;
      const before = JSON.stringify(g.friendGhost);
      g.elapsed = 1; g._updateFriendGhost();
      const immutable = before === JSON.stringify(g.friendGhost);
      const render = g._ghostRender;
      g.foods = [{ x: render.x, y: render.y, r: 5, value: 1, score: 10, glow: 0, phase: 0 }];
      g._eatFood();
      const foodStayed = g.foods.length === 1;
      g.snakes = [g.player]; g.player.x = 1000; g.player.y = 1000; g.player.spawnGuard = 0;
      render.x = g.player.x; render.y = g.player.y;
      g._collide(0);
      return {
        immutable, foodStayed, alive: g.player.alive,
        excluded: !g.snakes.some((snake) => snake.isGhost || snake === g.friendGhost),
      };
    });
    assert.equal(ghost.immutable, true, 'serialized ghost remains read-only');
    assert.equal(ghost.foodStayed, true, 'ghost cannot consume food');
    assert.equal(ghost.alive, true, 'ghost cannot collide with the player');
    assert.equal(ghost.excluded, true, 'ghost is absent from live snake/3D synchronization');
    await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf); g.player.score = 456;
      g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    await page.waitForSelector('#modalEnd.show');
    const share = await page.evaluate(() => {
      const url = new URL(__UI._lastGhostShareUrl);
      const decoded = RetentionSession.decodeGhost(url.searchParams.get('ghost'));
      return { visible: !document.querySelector('#btnGhostShare').hidden,
        hasSeed: url.searchParams.has('seed'), score: decoded && decoded.score,
        pathLength: decoded && decoded.path.length };
    });
    assert.equal(share.visible, true);
    assert.equal(share.hasSeed, false, 'ghost sharing does not turn the run into a shared-seed modifier');
    assert.equal(share.score, 456);
    assert(share.pathLength > 0);
    assert.deepEqual(errors, []);
    console.log('retention-session browser: read-only ghost, exclusions and serialization passed');
  } finally { await context.close(); }
}

async function testRiskCheckpoint(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    await startSolo(page);
    await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf);
      g.elapsed = 100; g.retention.nextUpgradeAt = 999; g.retention.nextRiskAt = 100;
      g.retention.riskOfferIndex = 0; g._updateRetention();
    });
    await page.waitForSelector('#modalRisk.show');
    await page.click('#btnRiskAccept');
    await page.waitForFunction(() => !__game.paused);
    await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf); g.pause();
      g.paused = false; g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    await page.waitForSelector('#modalEnd.show');
    const resumed = await page.evaluate(() => {
      const continued = __UI.continueCheckpoint();
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf);
      return { continued, failed: g.checkpointRestoreFailed,
        elites: g.snakes.filter((snake) => snake.isElite && snake.alive).length,
        active: !!g.retention.activeRisk };
    });
    assert.equal(resumed.continued, true);
    assert.equal(resumed.failed, false);
    assert.equal(resumed.elites, 2, 'elite entities survive checkpoint restoration');
    assert.equal(resumed.active, true);

    const reward = await page.evaluate(() => {
      const g = __game;
      g.paused = false;
      for (const snake of g.snakes.filter((item) => item.isElite)) g._kill(snake, null, 'wall');
      const before = g.adventure.coins;
      g._updateRiskState(); const first = g.adventure.coins - before;
      g._updateRiskState();
      return { first, second: g.adventure.coins - before - first, active: !!g.retention.activeRisk };
    });
    assert.equal(reward.active, false);
    assert.equal(reward.first, 40);
    assert.equal(reward.second, 0);

    await page.evaluate(() => {
      const g = __game;
      cancelAnimationFrame(g.raf); g.paused = false;
      g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    await page.waitForSelector('#modalEnd.show');
    const afterSecondContinue = await page.evaluate(() => {
      const continued = __UI.continueCheckpoint();
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf);
      const before = g.adventure.coins;
      g._updateRiskState();
      return { continued, active: !!g.retention.activeRisk,
        delta: g.adventure.coins - before, completed: g.retention.completedRisks.length };
    });
    assert.equal(afterSecondContinue.continued, true);
    assert.equal(afterSecondContinue.active, false);
    assert.equal(afterSecondContinue.delta, 0, 'completed risk does not pay again after Continue');
    assert.equal(afterSecondContinue.completed, 1);
    assert.deepEqual(errors, []);
    console.log('retention-session browser: risk entities and rewards survive checkpoints exactly once');
  } finally { await context.close(); }
}

async function testBuildAndRisks(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    await startSolo(page);
    const milestones = await page.evaluate(() => {
      const g = __game;
      g.elapsed = 120; g.comboBest = 20;
      g.retention.nextUpgradeAt = 999; g.retention.nextRiskAt = 999;
      const before = g.adventure.coins;
      g._updateRetention();
      const first = g.adventure.coins - before;
      g._updateRetention();
      return { ids: g.retention.completedMilestones, first, second: g.adventure.coins - before - first };
    });
    assert.equal(milestones.ids.length, 5);
    assert.equal(milestones.first, 68);
    assert.equal(milestones.second, 0);

    await page.evaluate(() => {
      const g = __game;
      g.elapsed = 75; g.retention.nextUpgradeAt = 75; g.retention.nextRiskAt = 999;
      g._updateRetention();
    });
    await page.waitForSelector('#modalUpgrade.show');
    assert.equal(await page.locator('#upgradeCards .upgrade-card').count(), 4);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#upgradeCards')).gridTemplateColumns.split(' ').length), 2,
      'four build choices use a two-by-two grid');
    await page.click('#upgradeCards .upgrade-card');
    await page.waitForFunction(() => !__game.paused);
    assert.equal(await page.evaluate(() => __game.retention.upgrades.length), 1);

    // Decline is free, then accept the elite wave and finish it exactly once.
    await page.evaluate(() => {
      const g = __game;
      g.elapsed = 100; g.retention.nextUpgradeAt = 999; g.retention.nextRiskAt = 100;
      g.retention.riskOfferIndex = 0; g._updateRetention();
    });
    await page.waitForSelector('#modalRisk.show');
    await page.click('#btnRiskDecline');
    assert.equal(await page.evaluate(() => __game.retention.declinedRisks), 1);
    await page.evaluate(() => {
      const g = __game;
      g.elapsed = 150; g.retention.nextRiskAt = 150; g.retention.riskOfferIndex = 0;
      g._updateRetention();
    });
    await page.waitForSelector('#modalRisk.show');
    await page.click('#btnRiskAccept');
    await page.waitForFunction(() => !__game.paused);
    assert.equal(await page.evaluate(() => __game.snakes.filter((snake) => snake.isElite).length), 2);
    const elite = await page.evaluate(() => {
      const g = __game;
      for (const snake of g.snakes.filter((item) => item.isElite)) g._kill(snake, null, 'wall');
      const before = g.adventure.coins;
      g._updateRiskState(); const first = g.adventure.coins - before;
      g._updateRiskState();
      return { active: !!g.retention.activeRisk, first, second: g.adventure.coins - before - first };
    });
    assert.equal(elite.active, false);
    assert.equal(elite.first, 40);
    assert.equal(elite.second, 0);

    // Golden orbs ignore a bot standing on them, then pay once for the player.
    await page.evaluate(() => {
      const g = __game;
      g.elapsed = 200; g.retention.nextRiskAt = 200; g.retention.riskOfferIndex = 1;
      g._updateRetention();
    });
    await page.waitForSelector('#modalRisk.show');
    await page.click('#btnRiskAccept');
    await page.waitForFunction(() => !__game.paused);
    const golden = await page.evaluate(() => {
      const g = __game, risk = g.retention.activeRisk;
      const orb = g.foods.find((food) => food.riskTrailId === risk.id);
      orb.x = g.world.size / 2; orb.y = g.world.size / 2;
      const bot = new Snake(orb.x - 100, orb.y, 0, { name: 'Bot', lengthSegs: 10 });
      bot.think = 0; bot.angle = 0; bot.targetAngle = 0; bot.spawnGuard = 0;
      g.snakes.push(bot);
      const items = g.adventure.items;
      g.adventure.items = [];
      updateBotAI(bot, g.world, 0.016, g.foods.filter((food) => food.riskTrailId === risk.id),
        g.snakes, () => 0.5);
      g.adventure.items = items;
      const botIgnoredTarget = Math.abs(bot.targetAngle) < 0.001;
      bot.x = orb.x; bot.y = orb.y;
      g.player.x = g.world.size / 2 + 500; g.player.y = g.world.size / 2 + 500;
      g.player.spawnGuard = 999; g.upgradeAt = Infinity;
      g.retention.nextUpgradeAt = 999; g.retention.nextRiskAt = 999;
      // Exercise the real update, AI, collision and pickup path at zero dt.
      g._update(0);
      const botDidNotTake = g.foods.filter((food) => food.riskTrailId === risk.id).length === 8;
      for (const item of g.foods.filter((food) => food.riskTrailId === risk.id)) {
        g.player.x = item.x; g.player.y = item.y; g._eatFood();
      }
      const before = g.adventure.coins;
      g._updateRiskState(); const first = g.adventure.coins - before;
      g._updateRiskState();
      return { botIgnoredTarget, botDidNotTake, active: !!g.retention.activeRisk, first,
        second: g.adventure.coins - before - first };
    });
    assert.equal(golden.botIgnoredTarget, true, 'bot AI does not target player-only risk orbs');
    assert.equal(golden.botDidNotTake, true);
    assert.equal(golden.active, false);
    assert.equal(golden.first, 30);
    assert.equal(golden.second, 0);

    // Hidden entrance removes its guard and pays once on entry.
    await page.evaluate(() => {
      const g = __game;
      g.elapsed = 250; g.retention.nextRiskAt = 250; g.retention.riskOfferIndex = 2;
      g._updateRetention();
    });
    await page.waitForSelector('#modalRisk.show');
    await page.click('#btnRiskAccept');
    await page.waitForFunction(() => !__game.paused);
    const hidden = await page.evaluate(() => {
      const g = __game, risk = g.retention.activeRisk;
      const portal = g.riskPortals.find((item) => item.riskId === risk.id);
      g.player.x = portal.x; g.player.y = portal.y;
      const before = g.adventure.coins;
      g._updateRiskState(); const first = g.adventure.coins - before;
      g._updateRiskState();
      return { active: !!g.retention.activeRisk, guards: g.snakes.filter((snake) => snake.isRiskGuard).length,
        first, second: g.adventure.coins - before - first };
    });
    assert.equal(hidden.active, false);
    assert.equal(hidden.guards, 0);
    assert.equal(hidden.first, 35);
    assert.equal(hidden.second, 0);
    assert.deepEqual(errors, []);
    console.log('retention-session browser: build draft and all three transparent risks passed');
  } finally { await context.close(); }
}

async function testModeIsolation(browser) {
  const { context, page, errors } = await makePage(browser);
  try {
    await startSolo(page);
    const result = await page.evaluate(() => {
      const g = __game;
      const validState = g.captureCheckpoint();
      g.stop();
      g.start(REGIONS[0], 'blue-snake', [], { id: 'daily-test', date: '2026-01-01',
        title: 'Daily', objective: 'Test' }, { checkpoint: validState });
      g.player.retentionScoreMul = 3; g.comboWindowBonus = 4;
      const daily = { allowed: g.retentionAllowed, elapsed: g.elapsed,
        multiplier: g._scoreMultiplier(g.player), combo: g._comboWindow() };
      g.stop();
      g.start(REGIONS[0], 'blue-snake', [], null, { seed: 'shared-seed', checkpoint: validState });
      g.player.retentionScoreMul = 3; g.comboWindowBonus = 4;
      const shared = { allowed: g.retentionAllowed, elapsed: g.elapsed, seed: g.runSeed,
        multiplier: g._scoreMultiplier(g.player), combo: g._comboWindow() };
      return { daily, shared, online: __online.retentionAllowed, comboWindow: GameConfig.combo.windowSec };
    });
    assert.equal(result.daily.allowed, false);
    assert.equal(result.daily.elapsed, 0);
    assert.equal(result.daily.multiplier, 1);
    assert.equal(result.daily.combo, result.comboWindow);
    assert.equal(result.shared.allowed, false);
    assert.equal(result.shared.elapsed, 0);
    assert.equal(result.shared.seed, 'shared-seed');
    assert.equal(result.shared.multiplier, 1);
    assert.equal(result.shared.combo, result.comboWindow);
    assert.equal(result.online, false);
    assert.deepEqual(errors, []);
    console.log('retention-session browser: daily, shared-seed and Online isolation passed');
  } finally { await context.close(); }
}

(async () => {
  testRules();
  const args = chromiumPkg.args.filter((arg) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testCheckpoint(browser);
    await testInvalidCheckpoint(browser);
    await testGhost(browser);
    await testRiskCheckpoint(browser);
    await testBuildAndRisks(browser);
    await testModeIsolation(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
