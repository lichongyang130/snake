/* V2 foundation: legacy migration, rewards, shared rules, items and mobile UI. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const BASE = 'http://localhost:8000/';
const DAY = 86400000;
const INITIAL_TIME = Date.UTC(2026, 0, 7, 12);

async function seededContext(browser, { save = {}, legacy = null, now = INITIAL_TIME, viewport = { width: 1024, height: 768 }, touch = false } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  await context.addInitScript(({ save, legacy, now }) => {
    if (!sessionStorage.getItem('v2-seeded')) {
      sessionStorage.setItem('v2-seeded', '1');
      sessionStorage.setItem('v2-time', String(now));
      localStorage.setItem('snake-evo-save-v1', JSON.stringify(save));
      if (legacy) localStorage.setItem('snake-quests-v1', JSON.stringify(legacy));
    }
    Date.now = () => Number(sessionStorage.getItem('v2-time'));
  }, { save, legacy, now });
  return context;
}
async function ready(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
}
async function setTime(page, time) {
  await page.evaluate((n) => sessionStorage.setItem('v2-time', String(n)), time);
}
async function failSave(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreSave(page) { await page.evaluate(() => window.__restoreStorage()); }

async function testMigrationAndClaims(browser) {
  const legacy = { date: '2026-01-07', items: [
    { id: 'old-eat', type: 'eat', mode: 'sum', target: 10, reward: 25, title: 'Old Snacks', desc: 'Eat snacks', progress: 7, claimed: false },
    { id: 'old-play', type: 'play', mode: 'sum', target: 2, reward: 20, title: 'Old Runs', desc: 'Play', progress: 2, claimed: true },
    { id: 'old-grow', type: 'grow', mode: 'max', target: 45, reward: 30, title: 'Old Growth', desc: 'Grow', progress: 12, claimed: false },
  ] };
  const save = { coins: 321, best: 2500, kills: 9, games: 8, bosses: 1, evolutionsTotal: 7,
    region: 'neon-city', skin: 'tiger', bought: ['blue-snake', 'tiger'], tutorialSeen: true,
    daily: { lastClaim: '2026-01-04', streak: 2 }, history: [{ score: 1200, mode: 'solo', region: 'meadow' }] };
  const context = await seededContext(browser, { save, legacy });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    const imported = await page.evaluate(() => ({
      coins: __UI.save.coins, best: __UI.save.best, kills: __UI.save.kills, games: __UI.save.games,
      bought: __UI.save.bought, skin: __UI.save.skin, region: __UI.save.region, bosses: __UI.save.bosses,
      oldProgress: Quests.list()[0].progress, oldClaim: Quests.list()[1].claimed,
      xp: __UI.save.progress.xp, discovered: Object.keys(__UI.save.collection.items).length,
      legacyStillThere: !!localStorage.getItem('snake-quests-v1'),
    }));
    assert.deepEqual(imported, { coins: 321, best: 2500, kills: 9, games: 8,
      bought: ['blue-snake', 'tiger'], skin: 'tiger', region: 'neon-city', bosses: 1,
      oldProgress: 7, oldClaim: true, xp: 0, discovered: 0, legacyStillThere: true });

    await page.evaluate(() => Quests.event('eat', 3));
    await page.click('#btnQuests');
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +25', 'day 3 remains next even after missing days');
    await failSave(page);
    await page.click('[data-id="old-eat"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 321, 'failed mission commit must not credit memory');
    assert.equal(await page.evaluate(() => Quests.list()[0].claimed), false, 'failed mission commit must not consume claim');
    await restoreSave(page);
    await page.click('[data-id="old-eat"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 346);
    assert.equal(await page.evaluate(() => Quests.list()[0].claimed), true);
    assert.equal(await page.evaluate(() => Quests.claim('old-eat')), 0, 'mission cannot be claimed twice');

    await failSave(page);
    await page.click('#btnCheckin');
    const rolledBack = await page.evaluate(() => ({ coins: __UI.save.coins, last: __UI.save.daily.lastClaim, cat: __UI.save.bought.includes('pink-cat') }));
    assert.deepEqual(rolledBack, { coins: 346, last: '2026-01-04', cat: false });
    await restoreSave(page);
    await page.click('#btnCheckin');
    assert.equal(await page.evaluate(() => __UI.save.coins), 371);
    assert.equal(await page.evaluate(() => __UI.save.daily.cycleDay), 3);
    assert.equal(await page.evaluate(() => __UI.save.daily.streak), 1, 'only the consecutive streak resets');
    assert(await page.evaluate(() => __UI.save.bought.includes('pink-cat')));
    assert(await page.isDisabled('#btnCheckin'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => __UI.save.coins), 371);
    assert.equal(await page.evaluate(() => Quests.list()[0].claimed), true);
    assert.equal(await page.evaluate(() => __UI.save.daily.cycleDay), 3);
    await page.click('#btnQuests');
    assert(await page.isDisabled('#btnCheckin'));
    await setTime(page, INITIAL_TIME - DAY);
    await page.evaluate(() => __UI.renderQuests());
    assert(await page.isDisabled('#btnCheckin'), 'clock rollback cannot claim check-in again');
    assert(await page.evaluate(() => Quests.blocked('daily')), 'future daily progress survives clock rollback');

    await setTime(page, Date.UTC(2026, 0, 12, 12)); // next Monday
    await page.evaluate(() => { Quests.event('skill', 5); __UI.renderQuests(); });
    assert.equal(await page.evaluate(() => Quests.list('weekly').find(q => q.type === 'skill').progress), 5);
    await setTime(page, INITIAL_TIME);
    assert(await page.evaluate(() => Quests.blocked('weekly')));
    await page.evaluate(() => Quests.event('skill', 10));
    assert.equal(await page.evaluate(() => Quests.state.weekly.items.find(q => q.type === 'skill').progress), 5);
    assert.deepEqual(errors, []);
    console.log('V2 migration: old save and missions retained; atomic claims, missed days and clock rollback passed');
  } finally { await context.close(); }
}

async function testPowersAndProgress(browser) {
  const context = await seededContext(browser, { save: { tutorialSeen: true, bought: ['blue-snake'], skin: 'blue-snake' } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    const result = await page.evaluate(() => {
      const g = __game;
      const ensure = (ok, message) => { if (!ok) throw new Error(message); };
      const reset = (challenge = null) => {
        document.querySelector('#modalUpgrade').classList.remove('show');
        g.start(REGIONS[0], 'blue-snake', [], challenge);
        cancelAnimationFrame(g.raf);
        g.upgradeAt = Infinity; g.bossSpawned = true;
        const p = g.player;
        p.x = 1000; p.y = 1000; p.angle = 0; p.targetAngle = 0; p.trail = []; p.spawnGuard = 0;
        g.adventure.items = []; g.foods = [];
        return p;
      };
      const bot = (x, y = 1000) => { const s = new Snake(x, y, 0, { name: 'Rival' }); s.spawnGuard = 0; g.snakes.push(s); return s; };
      const use = (id) => {
        ensure(g.adventure.collect(id), `could not collect ${id}`);
        ensure(g.adventure.use(g.adventure.slots.indexOf(id)), `could not use ${id}`);
      };
      ensure(AdventureCatalog.length === 20 && AdventureCatalog.every(i => Sprites.img(`power-${i.id}`)), '20 loaded items');
      let p = reset();
      use('prism');
      g.foods.push({ x: p.x, y: p.y, value: 2, score: 10, glow: 0 });
      g._eatFood();
      ensure(p.score === 20 && p.lengthSegs === 28, 'prism doubles food score, not length');
      g.adventure.update(10.1);
      g.foods = [{ x: p.x, y: p.y, value: 1, score: 10, glow: 0 }]; g._eatFood();
      ensure(p.score === 30, 'prism expires in simulation time');

      p = reset(); use('giant'); use('mini'); g.adventure.update(0.25);
      ensure(!g.adventure.has('giant') && g.adventure.has('mini') && p.radius < p.baseRadius * 0.7 && p.adventureTurn > 1, 'mini shrinks and replaces giant');
      use('giant'); g.adventure.update(0.25);
      ensure(!g.adventure.has('mini') && p.radius > p.baseRadius * 1.5, 'giant replaces mini');

      p = reset(); let rival = bot(930); g.boss = new Boss(940, 1000);
      use('honey'); g.adventure.update(0.1);
      ensure(g.adventure.puddles.length === 1 && rival.slowTime > 0 && g.boss.slowTime > 0, 'honey slows rivals and boss');
      ensure(!p.slowTime, 'honey does not slow player');
      g.adventure.update(10); ensure(g.adventure.puddles.length === 0, 'honey expires');

      p = reset(); rival = bot(1100); const distant = bot(1500); g.boss = new Boss(1050, 1000);
      use('gust');
      ensure(rival.x > 1200 && distant.x === 1500 && g.boss.slowTime >= 2, 'gust pushes nearby rivals and slows boss only in range');

      p = reset(); use('seed');
      ensure(g.foods.length === 8, 'seeds create eight real food orbs');
      p.x = g.foods[0].x; p.y = g.foods[0].y; const lengthBefore = p.lengthSegs;
      g._eatFood(); ensure(g.foods.length < 8 && p.lengthSegs > lengthBefore, 'planted food can be eaten');

      p = reset(); use('comet'); g.adventure.update(0.1);
      ensure(Math.abs(p.adventureSpeed - 1.8) < 0.001, 'comet increases movement speed');
      g.adventure.update(2.1); ensure(p.adventureSpeed === 1, 'comet expires');
      g.adventure.slots = ['fire', 'ice'];
      const collectedBefore = g.adventure.itemsCollected;
      ensure(!g.adventure.collect('comet') && g.adventure.itemsCollected === collectedBefore, 'full slots cannot discover or consume an item');

      const skill = Quests.list('weekly').find(q => q.type === 'skill');
      ensure(skill.progress > 0, 'real skill activations advance weekly progress');
      g.adventure.slots = [null, null];
      g.hooks.onBoss(true); g.boss = new Boss(1050, 1000); g._killBoss();
      ensure(Quests.list('weekly').find(q => q.type === 'bossDefeat').progress === 1, 'actual boss defeat advances weekly challenge');
      ensure(__UI.save.collection.bosses.shadow.defeated >= 1, 'actual boss defeat is recorded');
      document.querySelector('#modalUpgrade').classList.remove('show'); g.resume(); cancelAnimationFrame(g.raf);
      g.adventure.effects = {}; p.up.shield = 0; p.score = 10000; p.spawnGuard = 0;
      g._kill(p, null, 'wall'); g._finalizeDeath();
      return { xp: __UI.save.progress.xp, level: LocalProgress.status(__UI.save).level,
        title: LocalProgress.status(__UI.save).title, prism: __UI.save.collection.items.prism,
        boss: __UI.save.collection.bosses.shadow, weeklySkill: skill.progress };
    });
    assert(result.xp >= 200 && result.level >= 3 && result.title === 'Candy Explorer', 'finished runs grant local level XP and cosmetic titles');
    assert(result.prism.collected >= 1 && result.prism.used >= 1);
    assert(result.boss.encountered >= 1 && result.boss.defeated >= 1);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    const persisted = await page.evaluate(() => ({ xp: __UI.save.progress.xp, prism: __UI.save.collection.items.prism,
      boss: __UI.save.collection.bosses.shadow, weeklyBoss: Quests.list('weekly').find(q => q.type === 'bossDefeat').progress }));
    assert.equal(persisted.xp, result.xp);
    assert.deepEqual(persisted.prism, result.prism);
    assert.deepEqual(persisted.boss, result.boss);
    assert.equal(persisted.weeklyBoss, 1);
    await page.click('#btnQuests');
    await page.click('[data-mission-tab="weekly"]');
    const before = await page.evaluate(() => __UI.save.coins);
    await page.locator('#weeklyList .quest-claim').last().click();
    assert.equal(await page.evaluate(() => __UI.save.coins), before + 150);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => Quests.list('weekly').find(q => q.type === 'bossDefeat').claimed), true);
    assert.deepEqual(errors, []);
    console.log('V2 items: six new effects, collection, level titles, real weekly events and persisted rewards passed');
  } finally { await context.close(); }
}

async function testSharedChallenge(browser) {
  const context = await seededContext(browser, { save: { best: 8000, coins: 200, region: 'abyss', tutorialSeen: true,
    bought: ['blue-snake'], skin: 'blue-snake', supplies: ['shield', 'boots'] } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    const rainbowTime = await page.evaluate(() => {
      for (let i = 0; i < 90; i++) {
        const time = Date.UTC(2026, 0, 1 + i, 12);
        if (DailyChallenge.current(time).id === 'rainbow') return time;
      }
      throw new Error('rainbow rule missing');
    });
    await setTime(page, rainbowTime);
    const deterministic = await page.evaluate(() => {
      const day = DailyChallenge.current();
      const orig = Math.random; Math.random = () => 0.999999;
      const again = DailyChallenge.current(); Math.random = orig;
      const variants = new Set(Array.from({ length: 100 }, (_, i) => DailyChallenge.current(Date.UTC(2026, 0, 1 + i, 12)).id));
      return { day, again, variants: [...variants] };
    });
    assert.deepEqual(deterministic.day, deterministic.again);
    assert.equal(deterministic.variants.length, 5, 'each deterministic rule is reachable');
    const otherContext = await seededContext(browser, { now: rainbowTime, save: { tutorialSeen: true } });
    const other = await otherContext.newPage();
    await ready(other);
    assert.deepEqual(await other.evaluate(() => DailyChallenge.current()), deterministic.day, 'separate players get the same UTC rule');
    await otherContext.close();

    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.click('#btnQuests');
    await page.click('[data-mission-tab="challenge"]');
    assert.equal(await page.textContent('#challengeTitle'), 'Rainbow Rush');
    await page.click('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    const start = await page.evaluate(() => ({ challenge: __game.challenge.id, region: __game.region.id,
      slots: __game.adventure.slots, supplies: __UI.save.supplies, hud: !document.querySelector('#challengeHud').hidden }));
    assert.deepEqual(start, { challenge: 'rainbow', region: 'meadow', slots: [null, null], supplies: ['shield', 'boots'], hud: true });
    await page.evaluate(() => {
      const g = __game; cancelAnimationFrame(g.raf); g.player.score = 700; g.player.spawnGuard = 0;
      g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    assert(await page.isVisible('#modalEnd'));
    assert((await page.textContent('#endStats')).includes('Challenge complete'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.completed), true);
    const earned = await page.evaluate(() => __UI.save.coins);
    await page.click('#btnHome');
    await page.click('#btnQuests');
    assert(await page.isEnabled('#btnChallengeClaim'));
    await failSave(page);
    await page.click('#btnChallengeClaim');
    assert.equal(await page.evaluate(() => __UI.save.coins), earned);
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.claimed), false);
    await restoreSave(page);
    await page.click('#btnChallengeClaim');
    assert.equal(await page.evaluate(() => __UI.save.coins), earned + 100);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    await page.click('#btnQuests'); await page.click('[data-mission-tab="challenge"]');
    assert(await page.isDisabled('#btnChallengeClaim'));
    assert.equal(await page.textContent('#btnChallengeClaim'), 'CLAIMED');
    assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield', 'boots']);
    await page.click('#btnQuestsClose');
    await page.click('#btnOnline');
    await page.waitForFunction(() => __online.running && __online._netId, null, { timeout: 10000 });
    assert.deepEqual(await page.evaluate(() => ({ challenge: __online.challenge, adventure: __online.adventure, supplies: __UI.save.supplies })),
      { challenge: null, adventure: null, supplies: ['shield', 'boots'] }, 'daily rules and solo supplies never enter online play');
    await page.click('#btnPause'); await page.click('#btnQuit');
    await page.click('#btnQuests'); await page.click('[data-mission-tab="challenge"]');

    // A run pinned to yesterday is not credited to a new UTC rule.
    await setTime(page, rainbowTime + DAY);
    await page.evaluate(() => __UI.renderQuests());
    await page.click('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    await setTime(page, rainbowTime + 2 * DAY);
    await page.evaluate(() => {
      const g = __game; cancelAnimationFrame(g.raf); g.player.score = 10000; g.player.peakLength = 200;
      g.player.kills = 9; g.bossKills = 1; g.adventure.itemsCollected = 10; g.player.spawnGuard = 0;
      g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    assert((await page.textContent('#endStats')).includes('expired at the UTC reset'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.completed), false);
    await setTime(page, rainbowTime + DAY);
    assert(await page.evaluate(() => DailyChallenge.sync(__UI.save).blocked), 'challenge clock rollback is blocked');
    assert.deepEqual(errors, []);
    console.log('V2 daily challenge: shared UTC rules, clean start, atomic one-time reward and midnight expiry passed');
  } finally { await context.close(); }
}

async function testRuleEffectsAndGifts(browser) {
  const context = await seededContext(browser, { save: { tutorialSeen: true, coins: 0, bought: ['blue-snake', 'pink-cat'], skin: 'blue-snake',
    supplies: ['shield', 'boots'], daily: { lastClaim: '2026-01-04', streak: 6, cycleDay: 6 } } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    await page.click('#btnQuests');
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +75');
    await page.click('#btnCheckin');
    assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox), ['giant']);
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.click('[data-mission-tab="challenge"]');
    await page.click('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    assert.deepEqual(await page.evaluate(() => ({ slots: __game.adventure.slots, gifts: __UI.save.giftInbox, supplies: __UI.save.supplies })),
      { slots: [null, null], gifts: ['giant'], supplies: ['shield', 'boots'] }, 'challenge must not consume gifts or purchased supplies');
    await page.click('#btnPause'); await page.click('#btnQuit');
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    assert.deepEqual(await page.evaluate(() => __game.adventure.slots), ['shield', 'boots']);
    assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox), ['giant'], 'gift waits if purchased slots are full');
    await page.click('#btnPause'); await page.click('#btnQuit');
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    assert.deepEqual(await page.evaluate(() => __game.adventure.slots), ['giant', null]);
    assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox), []);

    const effects = await page.evaluate(() => {
      const g = __game;
      const reset = (id) => {
        document.querySelector('#modalUpgrade').classList.remove('show');
        const rule = { ...DailyChallenge.rules.find(r => r.id === id), date: '2026-01-07' };
        g.start(REGIONS[0], 'blue-snake', [], rule); cancelAnimationFrame(g.raf);
        g.player.x = 1000; g.player.y = 1000; g.player.spawnGuard = 0; g.foods = [];
        g.adventure.items = []; g.upgradeAt = Infinity; g.bossSpawned = true;
        return g.player;
      };
      let p = reset('sprout'); g.foods = [{ x: 1000, y: 1000, value: 2, score: 10, glow: 0 }]; g._eatFood();
      const growth = p.lengthSegs - 26;
      g.adventure._effect('lucky'); g.foods = [{ x: 1000, y: 1000, value: 2, score: 10, glow: 0 }]; g._eatFood();
      const luckyGrowth = p.lengthSegs - 26 - growth;
      p = reset('rainbow'); g.foods = [{ x: 1000, y: 1000, value: 2, score: 10, glow: 0 }]; g._eatFood();
      const score = p.score;
      g.adventure._effect('prism'); g.foods = [{ x: 1000, y: 1000, value: 2, score: 10, glow: 0 }]; g._eatFood();
      const prismScore = p.score - score;
      p = reset('treasure'); g.adventure.spawnTimer = 0; g.adventure.update(0);
      const spawn = g.adventure.spawnTimer;
      p = reset('rivals'); const bot = new Snake(1300, 1000, 0, {}); g.snakes.push(bot); g.adventure.update(0.1);
      const speed = bot.adventureSpeed;
      g._kill(bot, p, 'body');
      g.boss = new Boss(1200, 1000); g._killBoss();
      const rivalKills = g._summary().rivalKills, totalKills = g._summary().kills;
      const rivalProgress = DailyChallenge.progress(g.challenge, g._summary());
      p = reset('shadow'); g.bossSpawned = false; p.score = 650; g._update(0.001);
      const boss = !!g.boss;
      g.start(REGIONS[0], 'blue-snake'); cancelAnimationFrame(g.raf);
      return { growth, luckyGrowth, score, prismScore, spawn, speed, rivalKills, totalKills, rivalProgress, boss, resetRule: g.challenge };
    });
    assert.equal(effects.growth, 3);
    assert.equal(effects.luckyGrowth, 6);
    assert.equal(effects.score, 20);
    assert.equal(effects.prismScore, 40);
    assert(effects.spawn >= 2.5 && effects.spawn <= 3.5);
    assert(Math.abs(effects.speed - 1.2) < 0.001);
    assert.equal(effects.rivalKills, 1, 'boss credit must not count toward rival challenge KOs');
    assert.equal(effects.rivalProgress, 1, 'daily objective must use rival KOs rather than total KOs');
    assert.equal(effects.totalKills, 2, 'the existing total KO display still includes boss credit');
    assert.equal(effects.boss, true);
    assert.equal(effects.resetRule, null, 'daily modifiers must not leak into regular solo');
    assert.deepEqual(errors, []);
    console.log('V2 rules: five actual gameplay modifiers and overflow-safe check-in gift passed');
  } finally { await context.close(); }
}

async function testMobile(browser, viewport) {
  const context = await seededContext(browser, { viewport, touch: true, save: { tutorialSeen: true, bought: ['blue-snake'] } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await ready(page);
    await page.tap('#btnQuests');
    await page.tap('[data-mission-tab="weekly"]');
    assert(await page.isVisible('#missionWeekly'));
    await page.tap('[data-mission-tab="challenge"]');
    assert(await page.isVisible('#missionChallenge'));
    for (const selector of ['#btnChallengeStart', '#btnQuestsClose']) {
      const box = await page.locator(selector).boundingBox();
      assert(box && box.width >= 70 && box.height >= 30 && box.x >= 0 && box.y >= 0 &&
        box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1,
      `${selector} should remain reachable at ${viewport.width}x${viewport.height}`);
    }
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.tap('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge && document.querySelector('#challengeHud').textContent);
    const boxes = {};
    for (const selector of ['#challengeHud', '.ability-slot[data-slot="0"]', '#steerPad', '#btnBoost']) boxes[selector] = await page.locator(selector).boundingBox();
    const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    assert(boxes['#challengeHud'] && !overlaps(boxes['#challengeHud'], boxes['.ability-slot[data-slot="0"]']) &&
      !overlaps(boxes['#challengeHud'], boxes['#steerPad']) && !overlaps(boxes['#challengeHud'], boxes['#btnBoost']),
    'challenge progress must not cover touch controls');
    await page.tap('#btnPause'); await page.tap('#btnQuit');
    await page.click('#btnQuests');
    await page.focus('[data-mission-tab="challenge"]');
    await page.keyboard.press('Home');
    assert.equal(await page.getAttribute('[data-mission-tab="today"]', 'aria-selected'), 'true');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getAttribute('[data-mission-tab="weekly"]', 'aria-selected'), 'true');
    await page.tap('#btnQuestsClose');
    await page.tap('.home-header [data-page="stats"]');
    assert.equal(await page.locator('#itemCollection .collection-item').count(), 20);
    await page.locator('#collectionSummary').scrollIntoViewIfNeeded();
    assert((await page.textContent('#collectionSummary')).includes('/ 20 items'));
    assert.deepEqual(errors, []);
    console.log(`V2 mobile: ${viewport.width}x${viewport.height}, tabs, HUD, collection and controls passed`);
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testMigrationAndClaims(browser);
    await testPowersAndProgress(browser);
    await testSharedChallenge(browser);
    await testRuleEffectsAndGifts(browser);
    await testMobile(browser, { width: 390, height: 844 });
    await testMobile(browser, { width: 568, height: 320 });
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
