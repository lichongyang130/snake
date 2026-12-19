/* Adventure regression tests: real browser controls, pickups and solo rules. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = 'http://localhost:8000/';

async function ready(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
  if (await page.locator('#page-login.active').count()) await page.click('#btnGuestContinue');
}

async function testInventoryAndRewards(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  await context.addInitScript(() => {
    if (sessionStorage.getItem('adventure-seed')) return;
    sessionStorage.setItem('adventure-seed', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      best: 8000, coins: 200, skin: 'blue-snake', bought: ['blue-snake'],
      region: 'neon-city', tutorialSeen: true,
    }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    const assets = await page.evaluate(() => ({
      catalog: AdventureCatalog.length,
      powerImages: AdventureCatalog.filter((item) => !!Sprites.img(`power-${item.id}`)).length,
      floors: REGIONS.filter((region) => !!Sprites.img(region.floor)).length,
      region: __UI.save.region, name: document.querySelector('#homeRegion').textContent,
    }));
    assert.deepEqual(assets, { catalog: 20, powerImages: 20, floors: 5, region: 'neon-city', name: 'Candy Garden' });
    await page.click('#btnGuideHome');
    assert.equal(await page.locator('.guide-item').count(), 20);
    await page.click('#btnGuideClose');
    await page.click('#page-home .home-actions [data-page="shop"]');
    await page.click('#btnSupplies');
    await page.click('[data-buy-supply="shield"]');
    await page.click('[data-buy-supply="boots"]');
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield', 'boots']);
    assert.equal(await page.evaluate(() => __UI.save.coins), 115);
    assert(await page.isDisabled('[data-buy-supply="magnet"]'));
    await page.click('[data-refund="1"]');
    await page.click('[data-buy-supply="magnet"]');
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield', 'magnet']);
    assert.equal(await page.evaluate(() => __UI.save.coins), 115);
    await page.click('#btnSuppliesClose');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield', 'magnet']);

    // An online room has no client-only pickups and must not spend solo supplies.
    await page.click('#btnOnline');
    await page.waitForFunction(() => __online.running && __online._netId, null, { timeout: 10000 });
    assert.equal(await page.isVisible('#adventureHud'), false);
    assert.equal(await page.evaluate(() => __online.adventure), null);
    await page.keyboard.press('1');
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield', 'magnet']);
    await page.click('#btnPause');
    await page.click('#btnQuit');

    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
      GameConfig.snake.spawnGuard = 120;
      GameConfig.combo.rewards = {};
      GameConfig.runObjectives.enabled = false;
      Date.now = () => Date.UTC(2026, 0, 5, 12); // Monday, no weekend bonus
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    assert.equal(await page.evaluate(() => __game.region.id), 'neon-city');
    // Keep the pickup under the head while real keyboard/click events arrive.
    await page.evaluate(() => { __game.player.speedBase = 0; });
    assert.deepEqual(await page.evaluate(() => __game.adventure.slots), ['shield', 'magnet']);
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), []);
    assert((await page.getAttribute('.ability-slot[data-slot="0"]', 'aria-label')).includes('Bubble Shield'));

    // With both slots full, a real pickup remains on the ground until used.
    const full = await page.evaluate(() => {
      const g = __game, p = g.player;
      g.adventure.items = [{ id: 'fire', x: p.x, y: p.y, life: 30, phase: 0 }];
      g.adventure.update(0);
      return { slots: [...g.adventure.slots], remains: g.adventure.items.some((i) => i.id === 'fire') };
    });
    assert.deepEqual(full, { slots: ['shield', 'magnet'], remains: true });
    await page.keyboard.press('1');
    await page.waitForFunction(() => __game.adventure.has('shield'));
    await page.waitForFunction(() => __game.adventure.slots[0] === 'fire');
    assert(await page.isVisible('[data-effect="shield"]'));
    assert.notEqual(await page.locator('[data-effect="shield"] .effect-track i').evaluate((el) => el.style.width), '0%');

    // The in-game guide pauses both motion and simulation-time countdowns.
    await page.click('#btnGuideGame');
    assert(await page.evaluate(() => __game.paused));
    const remaining = await page.evaluate(() => __game.adventure.effects.shield.remaining);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => __game.adventure.effects.shield.remaining), remaining);
    await page.click('#btnGuideClose');
    assert.equal(await page.evaluate(() => __game.paused), false);
    await page.click('.ability-slot[data-slot="0"]');
    await page.waitForFunction(() => __game.adventure.has('fire'));
    await page.keyboard.press('2');
    await page.waitForFunction(() => __game.adventure.has('magnet'));
    assert.deepEqual(await page.evaluate(() => __game.adventure.slots), [null, null]);

    const earned = await page.evaluate(() => {
      const g = __game, p = g.player, powers = g.adventure;
      const beforeCoins = __UI.save.coins, beforeLength = p.lengthSegs;
      powers.items = [
        { id: 'coin', x: p.x, y: p.y, life: 20, phase: 0 },
        { id: 'crystal', x: p.x, y: p.y, life: 20, phase: 0 },
        { id: 'mushroom', x: p.x, y: p.y, life: 20, phase: 0 },
      ];
      powers.update(0);
      return { beforeCoins, banked: __UI.save.coins, found: powers.coins,
        bonusXp: powers.bonusXp, growth: p.lengthSegs - beforeLength };
    });
    assert.deepEqual(earned, { beforeCoins: 115, banked: 120, found: 5, bonusXp: 15, growth: 27 });
    const expected = await page.evaluate(() => {
      // Capture the leaderboard submission the settlement must attempt.
      window.__submitted = null;
      CloudSync.submitScore = (summary, mode) => {
        window.__submitted = { summary, mode };
        return Promise.resolve(null);
      };
      const g = __game;
      g.adventure.effects = {}; g.player.up.shield = 0;
      const score = Math.floor(g.player.score);
      const finish = Math.max(10, Math.floor(score / 10));
      g._kill(g.player, null, 'wall');
      return { score, finish };
    });
    await page.waitForSelector('#modalEnd.show', { timeout: 5000 });
    const submitted = await page.evaluate(() => window.__submitted && ({
      mode: window.__submitted.mode,
      score: window.__submitted.summary.score,
      durationMs: window.__submitted.summary.durationMs,
      evolutions: window.__submitted.summary.evolutions,
      seed: window.__submitted.summary.trace && window.__submitted.summary.trace.seed,
      events: window.__submitted.summary.trace && window.__submitted.summary.trace.events.length,
    }));
    assert(submitted, 'solo settlement must attempt a leaderboard submission');
    assert.equal(submitted.mode, 'solo');
    assert.equal(submitted.score, expected.score, 'submitted score matches the run');
    assert.equal(submitted.evolutions, await page.evaluate(() => __game.evolutions));
    assert(submitted.durationMs > 0, 'duration accompanies the claim');
    assert(typeof submitted.seed === 'string' && submitted.seed.length >= 4, 'trace carries the run seed');
    assert(submitted.events >= 1, 'trace carries at least the opening input');
    const settled = await page.evaluate(() => ({ coins: __UI.save.coins, history: __UI.save.history[0], xp: __UI.save.season.xp }));
    assert.equal(settled.coins, 120 + expected.finish, 'found coins must not be awarded twice');
    assert.equal(settled.history.reward, expected.finish + 5);
    assert.equal(settled.history.lootCoins, 5);
    assert.equal(settled.history.bonusXp, 15);
    assert.equal(settled.xp, 10 + Math.floor(expected.score / 25) + 15);
    assert((await page.textContent('#endStats')).includes('found 5 (already banked)'));
    assert((await page.textContent('#endStats')).includes('includes 15 crystal XP'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => __UI.save.coins), settled.coins);
    // Picked-up coins remain banked even when a run is quit rather than finished.
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    await page.evaluate(() => {
      const g = __game;
      g.adventure.items = [{ id: 'coin', x: g.player.x, y: g.player.y, life: 20, phase: 0 }];
      g.adventure.update(0);
    });
    assert.equal(await page.evaluate(() => __UI.save.coins), settled.coins + 5);
    await page.click('#btnPause'); await page.click('#btnQuit');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => __UI.save.coins), settled.coins + 5);
    assert.deepEqual(errors, []);
    console.log('Adventure UI: legacy world IDs, 20 assets, purchase/refund, online isolation, slots, pause and settlement passed');
  } finally { await context.close(); }
}

async function testMechanics(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    await page.evaluate(() => {
      GameConfig.bots.count = 0; GameConfig.world.foodCount = 0;
      __UI.save.tutorialSeen = true; __UI.persist();
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    const tested = await page.evaluate(() => {
      const g = __game;
      const ensure = (ok, message) => { if (!ok) throw new Error(message); };
      const reset = () => {
        document.querySelector('#modalUpgrade').classList.remove('show');
        g.start(REGIONS[0], 'blue-snake');
        cancelAnimationFrame(g.raf);
        g.upgradeAt = Infinity; g.bossSpawned = true;
        const p = g.player;
        p.x = 1000; p.y = 1000; p.angle = 0; p.targetAngle = 0;
        p.trail = []; p.spawnGuard = 0;
        g.adventure.items = []; g.foods = [];
        return p;
      };
      const bot = (x, y = 1000) => {
        const s = new Snake(x, y, 0, { name: 'Rival' });
        s.spawnGuard = 0; s.trail = []; g.snakes.push(s); return s;
      };
      const use = (id) => {
        ensure(g.adventure.collect(id), `failed to collect ${id}`);
        const slot = g.adventure.slots.indexOf(id);
        ensure(g.adventure.use(slot), `failed to use ${id}`);
      };
      const results = [];

      let p = reset(), start = p.lengthSegs;
      ensure(g.adventure.collect('mushroom') && p.lengthSegs === start + 15, 'growth mushroom');
      const itemFeedbackTypes = Effects.parts.map((part) => part.type);
      ensure(itemFeedbackTypes.includes('ring') && itemFeedbackTypes.includes('starburst') && itemFeedbackTypes.includes('text'),
        'item pickup has a layered visual burst');
      ensure(Effects.flash > 0 && p.eatFlash > 0 && p.eatBurst > 0,
        'item pickup flashes the screen and snake without changing its rules');
      ensure(g.adventure.collect('lucky'), 'lucky collection');
      start = p.lengthSegs;
      g.foods = [{ x: p.x, y: p.y, value: 2, score: 3, glow: 0 }]; g._eatFood();
      ensure(p.lengthSegs === start + 4, 'lucky star doubles actual food growth');
      results.push('growth and lucky');

      p = reset(); let rival = bot(1010);
      p.trail = Array.from({ length: 10 }, () => ({ x: 1010, y: 1000 }));
      use('shield'); g._collide(0.016);
      ensure(p.alive && rival.alive && !g.adventure.has('shield'), 'shield blocks once without a free head-on KO');
      g._kill(p, rival, 'head-on');
      ensure(!p.alive, 'shield must not block a second hit');
      p = reset(); use('shield'); p.x = 10; p.angle = Math.PI;
      g._collide(0.016); p.step(0.5, g.world); g._collide(0.016);
      ensure(p.alive && p.x > 100, 'wall protection must turn player safely back inside');
      p = reset(); p.up.shield = 1; g._kill(p, null, 'body');
      ensure(p.alive && p.up.shield === 0, 'shield gene still protects a collision');
      results.push('one-hit shield');

      p = reset(); rival = bot(1010); use('ghost'); g._collide(0.016);
      ensure(p.alive && rival.alive, 'ghost head-on collision');
      rival.x = 1100;
      p.trail = Array.from({ length: 10 }, () => ({ x: 1100, y: 1000 }));
      g._collide(0.016);
      ensure(rival.alive, 'a ghost body must not eliminate a rival');
      p.trail = []; rival.trail = Array.from({ length: 10 }, () => ({ x: 1000, y: 1000 }));
      g._collide(0.016);
      ensure(p.alive, 'ghost must pass through rival body');
      p = reset(); use('fire'); use('ghost'); g.boss = new Boss(1050, 1000);
      const ghostBossHp = g.boss.hp;
      g.adventure.projectiles = [{ x: 1050, y: 1000, vx: 0, vy: 0, life: 1 }];
      g.adventure._updateProjectiles(0.01);
      ensure(g.boss.hp === ghostBossHp, 'ghost form cannot damage the boss with projectiles');
      results.push('ghost');

      p = reset(); rival = bot(1010); use('giant'); g.adventure.update(0.2);
      ensure(p.radius > p.baseRadius * 1.4 && p.adventureTurn < 1, 'giant changes width and turn speed');
      const oldX = rival.x; g._collide(0.016);
      ensure(p.alive && rival.alive && rival.x > oldX + 50, 'giant shoves a rival head');
      p = reset(); rival = bot(1300);
      rival.trail = Array.from({ length: 10 }, () => ({ x: 1005, y: 1000 }));
      use('giant'); g.adventure.update(0.2); g._collide(0.016);
      ensure(p.alive && rival.alive && rival.x > 1300, 'giant shoves a rival body');
      results.push('giant');

      p = reset(); rival = bot(1200); use('ice');
      const fx = rival.x, fy = rival.y; rival.step(0.5, g.world);
      ensure(rival.freezeTime > 1.9 && rival.x === fx && rival.y === fy, 'frost actually freezes a rival');
      p = reset(); rival = bot(1200); use('lightning');
      const lx = rival.x; rival.step(0.1, g.world);
      ensure(rival.slowTime > 2 && rival.x - lx < rival.maxSpeed * 0.07, 'lightning slows nearby rival');
      results.push('frost and lightning');

      p = reset(); rival = bot(1200); use('fire');
      g.adventure.projectiles = [{ x: 1180, y: 1000, vx: 400, vy: 0, life: 1 }];
      g.adventure._updateProjectiles(0.05);
      ensure(rival.slowTime > 0, 'fire projectile hits rival');
      g.boss = new Boss(1200, 1000); const hp = g.boss.hp;
      g.adventure.projectiles = [{ x: 1180, y: 1000, vx: 400, vy: 0, life: 1 }];
      g.adventure._updateProjectiles(0.05);
      ensure(g.boss.hp === hp - 1, 'fire projectile damages boss');
      p = reset(); use('fire');
      g.boss = new Boss(1050, 1000); g.boss.hp = 1;
      g.adventure.projectiles = [{ x: 1050, y: 1000, vx: 0, vy: 0, life: 1 }];
      const beforeBossX = p.x;
      g._update(0.016);
      ensure(g.paused && !g.boss && p.x === beforeBossX, 'boss defeat opens evolution and stops the tick');
      results.push('fire and boss');

      p = reset(); use('boots'); g.adventure.update(0); const bx = p.x;
      p.step(1, g.world);
      ensure(p.x - bx > p.maxSpeed * 1.3, 'boots increase real movement');
      g.adventure.update(8.1);
      ensure(!g.adventure.has('boots') && p.adventureSpeed === 1, 'boots expire');
      p = reset(); use('magnet');
      const food = { x: p.x + 160, y: p.y, value: 1, score: 3, glow: 0 };
      g.foods = [food]; g._magnetPull(0.5);
      ensure(food.x < p.x + 160, 'magnet moves food');
      results.push('boots and magnet');

      p = reset(); const zone = g.adventure.hazards[0];
      p.x = zone.x; p.y = zone.y; rival = bot(zone.x + 20, zone.y);
      g.adventure.update(0);
      ensure(p.adventureSpeed < 1 && rival.adventureSpeed < 1, 'slow zone affects player and bots');
      use('wings'); g.adventure.update(0);
      ensure(p.adventureSpeed === 1 && rival.adventureSpeed < 1, 'wings cross the slow zone');
      results.push('wings and hazards');

      p = reset(); rival = bot(1010); use('evolution'); g.adventure.update(0); g._collide(0.016);
      ensure(p.alive && rival.alive, 'evolution star is defensive on head-on');
      rival.x = 1100;
      p.trail = Array.from({ length: 10 }, () => ({ x: 1100, y: 1000 }));
      g._collide(0.016);
      ensure(rival.alive, 'evolution star does not KO with body contact');
      const length = p.lengthSegs; p.boosting = true; p.step(1, g.world);
      ensure(length - p.lengthSegs < GameConfig.snake.boostCostPerSec * 0.3, 'evolution star cuts boost cost');
      results.push('evolution star');

      p = reset(); rival = bot(2000);
      g.adventure.items = [{ id: 'chest', x: 2050, y: 1000, life: 30, phase: 0 }];
      rival.think = 0; updateBotAI(rival, g.world, 0.016, [], g.snakes);
      ensure(Math.abs(rival.targetAngle) < 0.01, 'bot actually aims at nearby treasure');
      g.adventure.items[0].x = rival.x; const oldScore = rival.score;
      g.adventure.update(0);
      ensure(rival.score === oldScore + 60 && !g.adventure.items.some((i) => i.id === 'chest'), 'bot can claim contested treasure');
      p = reset();
      g.adventure.items = [{ id: 'chest', x: p.x, y: p.y, life: 30, phase: 0 }];
      g.adventure.update(0);
      ensure(['giant', 'evolution'].includes(g.adventure.slots[0]) && !g.adventure.items.some((i) => i.id === 'chest'), 'player chest grants a rare skill');
      g.adventure.spawnTimer = 0; g.adventure.chestTimer = 0; g.adventure.update(0.01);
      ensure(g.adventure.items.some((i) => i.id === 'chest') && g.adventure.items.some((i) => i.id !== 'chest'), 'timers scatter items and return treasure');
      results.push('contested treasure');
      g.stop();
      return results;
    });
    assert.equal(tested.length, 10);
    assert.deepEqual(errors, []);
    console.log(`Adventure mechanics: ${tested.join(', ')} passed`);
  } finally { await context.close(); }
}

async function testFieldEvents(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  await context.addInitScript(() => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      best: 0, coins: 0, skin: 'blue-snake', bought: ['blue-snake'], tutorialSeen: true,
    }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await ready(page);
    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
      GameConfig.snake.spawnGuard = 120;
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running && __game.fieldEvents);
    const started = await page.evaluate(() => {
      const game = __game;
      const scoreBefore = game.player.score;
      game.fieldEvents.nextAt = game.elapsed;
      game._updateFieldEvents();
      __UI.renderFieldEventHud(game);
      const event = game.fieldEvents.active;
      const tokens = game.adventure.items.filter((item) => item.fieldEvent === event.id);
      return {
        id: event.id,
        scoreBefore,
        scoreAfter: game.player.score,
        tokens: tokens.map((item) => item.id),
        visible: !document.querySelector('#fieldEventHud').hidden,
        title: document.querySelector('#fieldEventTitle').textContent,
        detail: document.querySelector('#fieldEventDetail').textContent,
      };
    });
    assert(['golden-rain', 'coin-trail', 'treasure-bloom'].includes(started.id));
    assert.deepEqual(started.tokens, ['coin', 'coin', 'coin']);
    assert.equal(started.scoreAfter, started.scoreBefore, 'field event coins do not affect replay-scored points');
    assert.equal(started.visible, true);
    assert(started.title.length > 0);
    assert(started.id === 'treasure-bloom' ? started.detail.includes('AWAY') : started.detail.includes('COIN'));

    const challengeDisabled = await page.evaluate(() => {
      const game = __game;
      game.stop();
      game.start(REGIONS[0], 'blue-snake', [], { id: 'sprout' });
      const disabled = game.fieldEvents === null;
      game.stop();
      return disabled;
    });
    assert.equal(challengeDisabled, true, 'daily challenge runs do not gain random event rewards');
    assert.deepEqual(errors, []);
    console.log('Adventure field events: scheduled coin event, live HUD, score neutrality and challenge isolation passed');
  } finally { await context.close(); }
}

async function testRunObjectiveAndCombo(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  await context.addInitScript(() => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      best: 0, coins: 0, skin: 'blue-snake', bought: ['blue-snake'], tutorialSeen: true,
    }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await ready(page);
    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
      GameConfig.snake.spawnGuard = 120;
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running && __game.runObjective);
    const result = await page.evaluate(() => {
      const game = __game, player = game.player;
      game.runObjective.type = 'eat';
      game.runObjective.title = 'SNACK ATTACK';
      game.runObjective.description = 'Eat 5 food orbs';
      game.runObjective.target = 5;
      game.runObjective.reward = 30;
      game.runObjective.progress = 0;
      game.runObjective.complete = false;
      game.comboCount = 0;
      game.comboBest = 0;
      game._lastComboAt = -Infinity;
      game._comboPaid.clear();
      game.adventure.coins = 0;
      const scoreBefore = player.score;
      const walletBefore = __UI.save.coins;
      for (let index = 0; index < 5; index++) {
        game.elapsed = 10 + index * 0.5;
        game.foods = [{ x: player.x, y: player.y, r: 4, value: 0.2, score: 1, glow: 0 }];
        game._eatFood();
      }
      __UI.renderRunObjectiveHud(game);
      __UI.renderComboHud(game);
      const summary = game._summary();
      const walletAfterCombo = __UI.save.coins;
      game.stop();
      __UI.showEnd(summary);
      return {
        objective: summary.objective,
        comboBest: summary.comboBest,
        scoreDelta: player.score - scoreBefore,
        walletBefore,
        walletAfterCombo,
        goalVisible: !document.querySelector('#runObjectiveHud').hidden,
        comboVisible: !document.querySelector('#comboHud').hidden,
      };
    });
    assert.equal(result.objective.complete, true);
    assert.equal(result.objective.progress, 5);
    assert.equal(result.comboBest, 5);
    assert.equal(result.scoreDelta, 5, 'combo bonuses do not inflate replay-scored points');
    assert.equal(result.walletAfterCombo, result.walletBefore + 3, 'the five-eat combo grants its small local coin bonus');
    assert.equal(result.goalVisible, true);
    assert.equal(result.comboVisible, true);
    await page.waitForSelector('#modalEnd.show');
    assert((await page.textContent('.result-reward')).includes('+ goal 30'));
    const weekendBonus = await page.evaluate(() => LocalSeason.isWeekend() ? GameConfig.economy.weekendSoloCoins : 0);
    assert.equal(await page.evaluate(() => __UI.save.history[0].weekendCoins), weekendBonus,
      'the result must include the published UTC weekend bonus exactly once');
    assert.equal(await page.evaluate(() => __UI.save.coins), result.walletBefore + 43 + weekendBonus,
      'completed run goal pays once on top of the base finish coins');
    assert.deepEqual(errors, []);
    console.log('Run goals and combos: progress HUD, threshold coins, score neutrality and one-time finish reward passed');
  } finally { await context.close(); }
}

function overlaps(a, b) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
async function testTouchLayout(browser, viewport) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    await page.evaluate(() => {
      GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120;
      __UI.save.tutorialSeen = true; __UI.persist();
    });
    await page.tap('#page-home .home-actions [data-page="shop"]');
    await page.tap('#btnSupplies');
    const supplyClose = await page.locator('#btnSuppliesClose').boundingBox();
    assert(supplyClose && supplyClose.y >= 0 && supplyClose.y + supplyClose.height <= viewport.height, 'supply close remains reachable');
    await page.tap('#btnSuppliesClose');
    await page.tap('#page-shop [data-page="home"]');
    await page.tap('#btnStart');
    await page.waitForFunction(() => __game.running);
    await page.evaluate(() => {
      const g = __game;
      g.adventure.slots[0] = 'boots';
      g.adventure._effect('shield'); g.adventure._effect('lucky');
      g.boss = new Boss(4000, 4000); g.hooks.onBoss(true);
      __UI.renderAdventureHud(g);
    });
    const slot = await page.locator('.ability-slot[data-slot="0"]').boundingBox();
    const boost = await page.locator('#btnBoost').boundingBox();
    const steer = await page.locator('#steerPad').boundingBox();
    const hint = await page.locator('.control-hint').boundingBox();
    const boss = await page.locator('#bossHud').boundingBox();
    const effect = await page.locator('#activeEffects').boundingBox();
    for (const [name, box] of Object.entries({ slot, boost, steer, hint, boss, effect })) {
      assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1, `${name} must be on-screen at ${viewport.width}x${viewport.height}`);
    }
    assert(!overlaps(slot, boost) && !overlaps(slot, steer) && !overlaps(slot, hint), 'skill button must not cover movement controls or their indicator');
    assert(!overlaps(boss, effect), 'effect timers must not cover the boss bar');
    await page.evaluate(() => {
      __UI.save.steerSide = 'right'; __UI._applyControls();
      __game.hooks.onBoss(false); __game.boss = null;
      __UI.renderLeaderboard(Array.from({ length: 5 }, (_, i) => ({ name: `Bot ${i}`, score: i })));
    });
    const rightSteer = await page.locator('#steerPad').boundingBox();
    const leftBoost = await page.locator('#btnBoost').boundingBox();
    const rightHint = await page.locator('.control-hint').boundingBox();
    const rank = await page.locator('.rank').boundingBox();
    const normalEffect = await page.locator('#activeEffects').boundingBox();
    assert(!overlaps(slot, rightSteer) && !overlaps(slot, leftBoost) && !overlaps(slot, rightHint), 'swapped controls must not cover skills');
    assert(!overlaps(rank, normalEffect), 'effect timers must not cover the leaderboard');
    await page.tap('.ability-slot[data-slot="0"]');
    await page.waitForFunction(() => __game.adventure.has('boots'));
    await page.evaluate(() => AudioSys.loadVoice());
    await page.tap('#btnGuideGame');
    assert(await page.isVisible('#modalGuide'));
    assert.equal(await page.evaluate(() => AudioSys.voice.last), 'guide_intro',
      'opening the guide speaks the intro line');
    await page.tap('[data-guide-item="coin"]');
    assert.equal(await page.evaluate(() => AudioSys.voice.last), 'item_coin',
      'tapping an item speaks its line');
    const close = await page.locator('#btnGuideClose').boundingBox();
    assert(close && close.y >= 0 && close.y + close.height <= viewport.height, 'guide close remains reachable');
    await page.tap('#btnGuideClose');
    assert(!await page.evaluate(() => __game.paused));
    assert.deepEqual(errors, []);
    console.log(`Adventure touch: ${viewport.width}x${viewport.height}, skills, timers and guide passed`);
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testInventoryAndRewards(browser);
    await testMechanics(browser);
    await testFieldEvents(browser);
    await testRunObjectiveAndCombo(browser);
    await testTouchLayout(browser, { width: 390, height: 844 });
    await testTouchLayout(browser, { width: 568, height: 320 });
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
