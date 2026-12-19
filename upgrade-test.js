/* Evolution Zone 2.0 regression tests: real UI, touch, rewards and rooms. */
'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const { GameSim, Snake } = require('./server/game-sim');

const BASE = 'http://localhost:8000/';
const angleError = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

function testAuthoritativeSummary() {
  const sim = new GameSim();
  sim.snakes.clear();
  sim.events.length = 0;
  const player = new Snake({ name: 'Player', x: 1000, y: 1000 });
  const high = new Snake({ name: 'High', isBot: true, x: 1200, y: 1000 });
  const low = new Snake({ name: 'Low', isBot: true, x: 1400, y: 1000 });
  player.score = 80;
  player.kills = 2;
  player.grow(50);
  player.lengthSegs = 31;
  player.lifetime = 72.9;
  high.score = 100;
  low.score = 20;
  for (const snake of [player, high, low]) sim.snakes.set(snake.id, snake);
  sim._kill(player, high, 'body');
  const death = sim.events.find((event) => event.type === 'died');
  assert.deepEqual(
    { score: death.score, kills: death.kills, length: death.length, peak: death.peakLength,
      time: death.time, place: death.placement, population: death.population },
    { score: 80, kills: 2, length: 31, peak: 76, time: 72, place: 2, population: 3 },
    'the server must report the actual peak, lifetime and room placement at elimination',
  );
  console.log('Server settlement: authoritative placement, peak length and lifetime passed');
}

async function ready(page, url = BASE) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
  if (await page.locator('#page-login.active').count()) await page.click('#btnGuestContinue');
}

async function testProgressAndShop(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await context.addInitScript(() => {
    if (sessionStorage.getItem('legacy-fixture')) return;
    sessionStorage.setItem('legacy-fixture', '1');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      best: 1490, coins: 700, kills: 9, games: 2,
      skin: 'pink-cat', region: 'meadow', bought: ['blue-snake', 'pink-cat'],
      sfx: true, music: false, musicVol: 0.4, sfxVol: 0.7,
      perf: false, tutorialSeen: true,
    }));
  });
  try {
    await ready(page);
    const migrated = await page.evaluate(() => ({ ...window.__UI.save }));
    assert.equal(migrated.best, 1490);
    assert.equal(migrated.coins, 700);
    assert.equal(migrated.skin, 'pink-cat');
    assert.deepEqual(migrated.bought, ['blue-snake', 'pink-cat']);
    assert.equal(migrated.controlStyle, 'arrows');
    assert.deepEqual(migrated.history, []);
    assert.equal(await page.textContent('#homeBest'), '1,490');
    await page.click('#page-home [data-page="settings"]');
    await page.fill('#nameInput', 'Nova');
    await page.locator('#nameInput').press('Tab');
    await page.click('#page-settings [data-page="home"]');
    assert.equal(await page.textContent('#homePlayer'), 'Nova');
    assert.equal(await page.evaluate(() => window.__UI.save.playerName), 'Nova');

    await page.click('#page-home .home-actions [data-page="shop"]');
    assert.equal(await page.locator('[data-preview-skin]').count(), 12);
    await page.click('[data-preview-skin="snow-fox"]');
    assert.equal(await page.textContent('#skinName'), 'Snow Fox');
    await page.click('#skinAction');
    assert((await page.textContent('#toast')).includes('Not enough coins'));
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 700);
    assert(!await page.evaluate(() => window.__UI.save.bought.includes('snow-fox')));

    // A trial starts the real solo game without buying or equipping the skin.
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await page.click('#skinTry');
    await page.waitForFunction(() => window.__game.running && window.__game.player?.alive);
    assert.equal(await page.evaluate(() => window.__game.player.skin), 'snow-fox');
    assert.equal(await page.evaluate(() => window.__UI.save.skin), 'pink-cat');
    assert(!await page.evaluate(() => window.__UI.save.bought.includes('snow-fox')));
    await page.click('#btnPause');
    await page.click('#btnQuit');
    await page.click('#page-home .home-actions [data-page="shop"]');
    await page.click('[data-preview-skin="tiger"]');
    await page.click('#skinAction');
    if (await page.locator('#modalConfirm.show').count()) await page.click('#btnConfirmOk');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 100);
    assert.equal(await page.evaluate(() => window.__UI.save.skin), 'tiger');
    assert(await page.evaluate(() => window.__UI.save.bought.includes('tiger')));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => window.__UI.save.skin), 'tiger');
    assert.equal(await page.evaluate(() => window.__UI.save.playerName), 'Nova');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 100);

    // Trigger an actual gene choice and boss fight, then eliminate the player.
    await page.evaluate(() => {
      GameConfig.bots.count = 2;
      GameConfig.world.foodCount = 0;
      GameConfig.snake.spawnGuard = 120;
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => window.__game.running);
    await page.evaluate(() => { window.__game.player.score = GameConfig.evolution.firstAt; });
    await page.waitForSelector('#modalUpgrade.show');
    await page.evaluate(() => { window.__game.upgradeAt = Infinity; });
    await page.locator('#upgradeCards .upgrade-card').first().click();
    assert.equal(await page.evaluate(() => window.__game.evolutions), 1);
    await page.evaluate(() => { window.__game.player.score = window.__game.region.bossAt; });
    await page.waitForFunction(() => !!window.__game.boss);
    await page.evaluate(() => window.__game._killBoss());
    await page.waitForSelector('#modalUpgrade.show');
    await page.locator('#upgradeCards .upgrade-card').first().click();
    assert.equal(await page.evaluate(() => window.__game.evolutions), 2);
    const expected = await page.evaluate(() => {
      const g = window.__game;
      g.player.grow(50);
      const peak = Math.floor(g.player.peakLength);
      g.player.boosting = true;
      for (let i = 0; i < 10; i++) g.player.step(0.1, g.world);
      g.player.boosting = false;
      g.elapsed = 42;
      g.snakes[1].score = g.player.score + 100;
      g.snakes[2].score = 0;
      const score = Math.floor(g.player.score);
      const length = Math.floor(g.player.lengthSegs);
      const reward = Math.max(GameConfig.economy.coinMin, Math.floor(score / GameConfig.economy.coinDivisor)) +
        2 * GameConfig.economy.evolutionCoins + GameConfig.economy.bossCoins;
      // This fixture tests settlement, not randomly offered protection genes.
      g.player.up.shield = 0;
      g.adventure.effects = {};
      g._kill(g.player, null, 'wall');
      return { score, peak, length, reward, death: g._deathSummary };
    });
    assert(expected.length < expected.peak, 'the test must actually burn length after reaching the peak');
    assert.equal(expected.death.placement, 2);
    assert.equal(expected.death.population, 3);
    assert.equal(expected.death.peakLength, expected.peak);
    assert.equal(expected.death.bossKills, 1);
    assert.equal(expected.death.bossScore, 300);
    await page.waitForSelector('#modalEnd.show', { timeout: 5000 });
    const saved = await page.evaluate(() => ({ ...window.__UI.save }));
    assert([0, 5].includes(saved.history[0].weekendCoins));
    expected.reward += saved.history[0].weekendCoins;
    const stats = await page.textContent('#endStats');
    assert(stats.includes('#2 / 3') && stats.includes(String(expected.peak)) && stats.includes(`+${expected.reward} COINS`));
    assert(stats.includes('Boss score bonus: +300'));
    assert(stats.includes(`Local practice pass: +${10 + Math.floor(expected.score / 25)} XP`));
    assert((await page.textContent('#endUnlock')).includes('Candy Garden'));
    assert.equal(saved.coins, 100 + expected.reward);
    assert.equal(saved.bosses, 1);
    assert.equal(saved.evolutionsTotal, 2);
    assert.equal(saved.history.length, 1);
    assert.equal(saved.history[0].peakLength, expected.peak);
    assert.equal(saved.history[0].placement, 2);

    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { configurable: true, value: async (value) => { window.__shared = value; } });
    });
    await page.focus('#btnShare');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__shared);
    assert(await page.isVisible('#modalEnd'), 'keyboard activation of Share must not restart the match');
    const share = await page.evaluate(() => window.__shared);
    assert(share.text.includes(`scored ${expected.score}`) && share.text.includes('Placement #2 of 3'));
    assert.equal(share.url, BASE);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new Error('Unavailable'); } });
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value) => { window.__copied = value; } } });
    });
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.__copied);
    assert(await page.isVisible('#modalEnd'), 'Space on Share must activate the button, not restart');
    assert((await page.textContent('#shareResult')).includes('copied'));
    assert((await page.evaluate(() => window.__copied)).includes(`scored ${expected.score}`));
    await page.click('#btnHome');
    await page.click('#btnQuests');
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +15');
    await page.click('#btnCheckin');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 100 + expected.reward + 15);
    assert(await page.isDisabled('#btnCheckin'));
    await page.click('#btnQuestsClose');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    await page.click('#btnQuests');
    assert(await page.isDisabled('#btnCheckin'), 'daily reward cannot be claimed twice after reloading');
    await page.evaluate(() => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      window.__UI.save.daily = { lastClaim: yesterday, streak: 1 };
      window.__UI.persist();
      window.__UI.renderQuests();
    });
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +20');
    await page.click('#btnCheckin');
    assert.equal(await page.evaluate(() => window.__UI.save.daily.streak), 2);
    await page.evaluate(() => {
      window.__UI.save.daily = { lastClaim: new Date(Date.now() - 86400000).toISOString().slice(0, 10), streak: 6 };
      window.__UI.renderQuests();
    });
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +155',
      'day 7 base reward plus the 7-day streak milestone');
    assert((await page.textContent('#checkinNote')).includes('Streak milestone at 7 days: +80 coins'));
    await page.click('#btnCheckin');
    assert.equal(await page.evaluate(() => window.__UI.save.daily.streak), 7);
    await page.evaluate(() => {
      window.__UI.save.daily = { lastClaim: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10), streak: 2 };
      window.__UI.renderQuests();
    });
    assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +125', 'a missed day preserves day 3 and owned-skin compensation');
    await page.click('#btnCheckin');
    assert.equal(await page.evaluate(() => window.__UI.save.daily.cycleDay), 3);
    assert.equal(await page.evaluate(() => window.__UI.save.daily.streak), 1, 'only the consecutive streak resets');
    await page.evaluate(() => {
      window.__UI.save.daily = { lastClaim: new Date(Date.now() + 86400000).toISOString().slice(0, 10), streak: 1 };
      window.__UI.renderQuests();
    });
    assert(await page.isDisabled('#btnCheckin'), 'a future claim must not pay again after a clock rollback');
    await page.click('#btnQuestsClose');
    await page.click('#btnSeason');
    assert.equal(Number(await page.textContent('#seasonXp')), 10 + Math.floor(expected.score / 25));
    const beforePassClaim = await page.evaluate(() => window.__UI.save.coins);
    await page.click('#seasonList [data-tier="1"]');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), beforePassClaim + 25);
    assert(await page.isDisabled('#seasonList [data-tier="1"]'));
    await page.click('#btnSeasonClose');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    await page.click('#btnSeason');
    assert.equal(await page.textContent('#seasonList [data-tier="1"]'), 'CLAIMED');
    const cycleChecks = await page.evaluate(() => {
      const monday = Date.UTC(2026, 0, 5);
      const period = LocalSeason.period(monday);
      const save = { season: null };
      for (let i = 0; i < 4; i++) LocalSeason.addXp(save, 100, monday);
      const reward = LocalSeason.claim(save, 1, monday);
      const duplicate = LocalSeason.claim(save, 1, monday);
      const next = LocalSeason.sync(save, period.end);
      const nextXp = next.state.xp;
      const rollback = LocalSeason.sync(save, monday).blocked;
      return { reward, duplicate, nextXp, rollback, weekend: LocalSeason.isWeekend(Date.UTC(2026, 0, 10)),
        weekday: LocalSeason.isWeekend(Date.UTC(2026, 0, 12)) };
    });
    assert.deepEqual(cycleChecks, { reward: 25, duplicate: 0, nextXp: 0, rollback: true, weekend: true, weekday: false });
    await page.click('#btnSeasonClose');
    await page.click('#page-home .home-actions [data-page="stats"]');
    assert((await page.textContent('#historyList')).includes(expected.score.toLocaleString('en-US')));
    assert((await page.textContent('#achievementList')).includes('Shadow Breaker'));
    assert.deepEqual(errors, []);
    console.log('Migration, skins, real rewards, sharing, history, check-in and local pass passed');
  } finally {
    await context.close();
  }
}

async function testStaticSolo(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  try {
    await page.route('**/socket.io/socket.io.js', (route) => route.fulfill({ status: 404, body: '' }));
    await ready(page);
    assert.equal(await page.evaluate(() => NetClient.available()), false);
    await page.click('#btnOnline');
    assert((await page.textContent('#toast')).includes('server unavailable'));
    await page.click('#btnStart');
    if (await page.isVisible('#modalRookie')) {
      await page.click('#btnRookieStart');
      if (await page.isVisible('#modalRookie')) await page.click('#btnRookieStart');
    }
    await page.waitForFunction(() => window.__game.running && window.__game.player?.alive);
    console.log('Static-only mode: unavailable online notice and working solo passed');
  } finally {
    await context.close();
  }
}

async function testWeekendReward(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  try {
    await ready(page);
    await page.evaluate(() => {
      GameConfig.bots.count = 0; GameConfig.world.foodCount = 0;
      window.__UI.save.tutorialSeen = true; window.__UI.persist();
      window.__UI.skipOnboarding(); // this settlement fixture uses a regular solo run
      Date.now = () => Date.UTC(2026, 0, 10, 12); // Saturday UTC
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => window.__game.running);
    await page.evaluate(() => window.__game._kill(window.__game.player, null, 'wall'));
    await page.waitForSelector('#modalEnd.show');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 15);
    assert.equal(await page.evaluate(() => window.__UI.save.history[0].weekendCoins), 5);
    assert((await page.textContent('#endStats')).includes('weekend 5'));
    await page.evaluate(() => { Date.now = () => Date.UTC(2026, 0, 12, 12); }); // Monday UTC
    await page.click('#btnRestart');
    await page.waitForFunction(() => window.__game.running && window.__game.player.alive);
    await page.evaluate(() => window.__game._kill(window.__game.player, null, 'wall'));
    await page.waitForSelector('#modalEnd.show');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 25);
    assert.equal(await page.evaluate(() => window.__UI.save.history[0].weekendCoins), 0);
    console.log('Local pass: real weekend bonus and weekday settlement passed');
  } finally {
    await context.close();
  }
}

async function testJoystick(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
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
      window.__UI.save.tutorialSeen = true;
      window.__UI.persist();
    });
    await page.tap('#page-home [data-page="settings"]');
    await page.tap('#controlToggle');
    await page.tap('#handToggle');
    assert.equal(await page.textContent('#controlToggle'), 'JOYSTICK');
    assert.equal(await page.textContent('#handToggle'), 'RIGHT');
    await page.tap('#page-settings [data-page="home"]');
    await page.tap('#btnStart');
    await page.waitForFunction(() => window.__game.running && window.__game.player?.alive);
    const canvas = await page.locator('#canvas').boundingBox();
    const stick = await page.locator('#joystick').boundingBox();
    const boost = await page.locator('#btnBoost').boundingBox();
    assert.equal(canvas.width, 390);
    assert.equal(canvas.height, 844);
    assert(stick.x > canvas.width / 2 && boost.x < canvas.width / 2, 'right steering must swap the boost side');
    const cdp = await context.newCDPSession(page);
    const cx = stick.x + stick.width / 2, cy = stick.y + stick.height / 2;
    const finger = { x: cx, y: cy - stick.height * 0.36, id: 11 };
    const bolt = { x: boost.x + boost.width / 2, y: boost.y + boost.height / 2, id: 12 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy, id: 11 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [finger] });
    await page.waitForFunction(() => window.__game.steerMode === 'joystick');
    const before = await page.evaluate(() => ({ y: window.__game.player.y, target: window.__game.player.targetAngle }));
    assert(angleError(before.target, -Math.PI / 2) < 0.05);
    await page.waitForTimeout(700);
    assert((await page.evaluate(() => window.__game.player.y)) < before.y - 20, 'joystick must move the actual snake');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [finger, bolt] });
    await page.waitForFunction(() => window.__game.player.boosting);
    assert.equal(await page.evaluate(() => window.__game.steerMode), 'joystick');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => !window.__game.player.boosting);
    assert(angleError(await page.evaluate(() => window.__game.player.targetAngle), -Math.PI / 2) < 0.05);
    assert.deepEqual(errors, []);
    console.log('Portrait joystick: actual motion, right-hand layout and simultaneous boost passed');
  } finally {
    await context.close();
  }
}

async function testLandscapeLayout(browser) {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  });
  const page = await context.newPage();
  try {
    await ready(page);
    const start = await page.locator('#btnStart').boundingBox();
    const privateButton = await page.locator('#btnPrivate').boundingBox();
    assert(start.x >= 0 && start.x + start.width <= 844 && start.y + start.height <= 390);
    assert(privateButton.height >= 28 && privateButton.y + privateButton.height <= 390);
    await page.evaluate(() => { window.__UI.save.tutorialSeen = true; window.__UI.persist(); });
    await page.tap('#page-home [data-page="settings"]');
    await page.tap('#controlToggle');
    await page.tap('#page-settings [data-page="home"]');
    await page.tap('#btnStart');
    const canvas = await page.locator('#canvas').boundingBox();
    const stick = await page.locator('#joystick').boundingBox();
    const boost = await page.locator('#btnBoost').boundingBox();
    assert.equal(canvas.width, 844);
    assert.equal(canvas.height, 390);
    for (const control of [stick, boost]) {
      assert(control.x >= 0 && control.y >= 0 && control.x + control.width <= 844 && control.y + control.height <= 390);
    }
    console.log('Landscape: full viewport and reachable steering/boost controls passed');
  } finally {
    await context.close();
  }
}

async function testCompactLandscapeHome(browser) {
  const context = await browser.newContext({ viewport: { width: 568, height: 320 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await ready(page);
    await page.waitForTimeout(500); // allow the home entrance animation to finish
    for (const selector of ['#btnStart', '#btnOnline', '#btnPrivate', '#btnQuests', '#btnReturnGoal', '#btnUnlockPreview', '.home-nav [data-page="regions"]', '.home-nav [data-page="shop"]', '#btnSeason', '.home-nav [data-page="stats"]', '.home-nav [data-page="settings"]']) {
      const box = await page.locator(selector).boundingBox();
      assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 568 && box.y + box.height <= 320, `${selector} must fit the compact landscape viewport`);
      assert.equal(await page.evaluate((selector) => {
        const el = document.querySelector(selector), rect = el.getBoundingClientRect();
        return !!document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.closest('button')?.isSameNode(el);
      }, selector), true, `${selector} must remain tappable`);
    }
    await page.evaluate(() => { LocalSeason.sync(window.__UI.save).state.xp = 800; });
    await page.tap('#btnSeason');
    const tier = await page.locator('#seasonList [data-tier="1"]').boundingBox();
    const close = await page.locator('#btnSeasonClose').boundingBox();
    assert(tier && tier.height >= 30 && tier.y + tier.height <= 320, 'Pass reward must be tappable in compact landscape');
    assert(close && close.height >= 30 && close.y + close.height <= 320, 'Pass close button must fit in compact landscape');
    await page.tap('#seasonList [data-tier="1"]');
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 25);
    await page.tap('#btnSeasonClose');
    const missionReward = await page.evaluate(() => {
      Quests.load();
      const mission = Quests.state.items[0];
      mission.progress = mission.target;
      Quests.save();
      return mission.reward;
    });
    await page.tap('#btnQuests');
    const mission = await page.locator('.quest-claim').first().boundingBox();
    const questClose = await page.locator('#btnQuestsClose').boundingBox();
    assert(mission && mission.height >= 30 && mission.y + mission.height <= 320, 'Mission reward must be tappable in compact landscape');
    assert(questClose && questClose.height >= 30 && questClose.y + questClose.height <= 320, 'Mission close button must fit in compact landscape');
    await page.locator('.quest-claim').first().tap();
    assert.equal(await page.evaluate(() => window.__UI.save.coins), 25 + missionReward);
    await page.tap('#btnQuestsClose');
    console.log('Compact landscape: home, reward claims and close buttons remain reachable');
  } finally {
    await context.close();
  }
}

async function joinOnline(page, button, url = BASE) {
  await ready(page, url);
  await page.click(button);
  if (await page.isVisible('#modalRookie')) await page.click('#btnRookieStart');
  await page.waitForFunction(() => NetClient.joined && window.__online.running && !window.__online._waitingForSelf,
    null, { timeout: 10000 });
}

async function startFixture(worldSize = 4200) {
  const reservation = net.createServer();
  await new Promise((resolve, reject) => {
    reservation.once('error', reject);
    reservation.listen(0, '127.0.0.1', resolve);
  });
  const port = reservation.address().port;
  await new Promise((resolve) => reservation.close(resolve));
  const setup = `
    global.window = global;
    require('./js/config.js');
    global.GameConfig.world.size = ${worldSize};
    global.GameConfig.snake.spawnGuard = 120;
    require('./server/index.js');
  `;
  const child = spawn(process.execPath, ['-e', setup], {
    cwd: __dirname, env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  try {
    await new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => fail(new Error('fixture startup timed out')), 10000);
      const fail = (error) => {
        if (settled) return;
        settled = true; clearTimeout(timer); reject(new Error(`${error.message}\n${logs}`));
      };
      child.once('error', fail);
      child.once('exit', (code) => fail(new Error(`fixture exited (${code})`)));
      child.stderr.on('data', (chunk) => { logs += chunk.toString(); });
      child.stdout.on('data', (chunk) => {
        logs += chunk.toString();
        if (!settled && logs.includes('server listening')) { settled = true; clearTimeout(timer); resolve(); }
      });
    });
    return { child, url: `http://127.0.0.1:${port}/` };
  } catch (error) {
    child.kill();
    throw error;
  }
}

async function stopFixture(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once('exit', resolve));
  child.kill();
  await exited;
}

async function testOnlineDeath(browser) {
  // A smaller real server makes the intentional wall death fast and deterministic.
  const fixture = await startFixture(1200);
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  try {
    await joinOnline(page, '#btnOnline', fixture.url);
    const direction = await page.evaluate(() => {
      NetClient.socket.on('died', (event) => { window.__serverDeath = event; });
      const s = window.__online._serverSelf, size = window.__online.world.size;
      return s.x < size / 2 ? 'ArrowLeft' : 'ArrowRight';
    });
    await page.keyboard.press(direction);
    await page.waitForSelector('#modalEnd.show', { timeout: 12000 });
    const state = await page.evaluate(() => ({
      event: window.__serverDeath, summary: window.__online._deathSummary, history: window.__UI.save.history[0],
      stats: document.querySelector('#endStats').textContent,
    }));
    assert(state.event && state.event.placement > 0 && state.event.population > 0);
    assert.equal(state.summary.peakLength, state.event.peakLength);
    assert.equal(state.summary.placement, state.event.placement);
    assert.equal(state.summary.time, state.event.time);
    assert.equal(state.history.peakLength, state.event.peakLength);
    assert(state.stats.includes(`#${state.event.placement} / ${state.event.population}`));
    assert(state.stats.includes('N/A'), 'online genes and bosses must not be invented');
    assert.equal(await page.evaluate(() => NetClient.socket), null, 'a settled run must release its connection');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('snake-resume')), null);
    const olderServer = await page.evaluate(() => {
      window.__online._deathSummary = null; // simulate an independent match from an older server
      window.__online._onDied({ score: 7, kills: 0, length: 25, reason: 'wall' });
      return window.__online._deathSummary;
    });
    assert.equal(olderServer.peakLength, null);
    assert.equal(olderServer.placement, null);
    assert.equal(olderServer.time, null);

    // Reloading after a saved result must not replay and pay the same death.
    const finishedId = await page.evaluate(() => NetClient.playerId);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => window.__UI.save.games), 1);
    await page.click('#btnOnline');
    await page.waitForFunction(() => NetClient.joined, null, { timeout: 6000 });
    assert.notEqual(await page.evaluate(() => NetClient.playerId), finishedId,
      'a saved online result must not be recovered and paid again after reload');
    await page.waitForTimeout(1100);
    assert.equal(await page.evaluate(() => window.__UI.save.games), 1);
    console.log('Online settlement: real server death, client result and reload deduplication passed');
  } finally {
    await context.close();
    await stopFixture(fixture.child);
  }
}

async function testDeathDuringReconnect(browser) {
  const fixture = await startFixture(1200);
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  try {
    await joinOnline(page, '#btnPrivate', fixture.url);
    const original = await page.evaluate(async () => {
      const id = NetClient.playerId;
      const observer = io({ transports: ['websocket'], reconnection: false, forceNew: true });
      window.__reconnectObserver = observer;
      observer.on('event', (event) => { if (event.type === 'ko' && event.id === id) window.__koWhileAway = event; });
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('reconnect observer timed out')), 6000);
        observer.once('connect', () => observer.emit('join', { name: 'Observer', roomCode: NetClient.privateCode, resumeToken: 'reconnect-observer' }));
        observer.once('connect_error', reject);
        observer.once('join_error', reject);
        observer.once('welcome', () => { clearTimeout(timer); resolve(); });
      });
      NetClient.socket.on('welcome', (welcome) => { window.__afterLossWelcome = welcome; });
      NetClient.socket.on('died', (event) => { window.__recoveredDeath = event; });
      const self = window.__online._serverSelf, size = window.__online.world.size;
      const distances = [self.x, size - self.x, self.y, size - self.y];
      const angle = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][distances.indexOf(Math.min(...distances))];
      window.__online.setDirection(angle);
      NetClient.sendInput(angle, false);
      return { id, room: NetClient.roomId };
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      NetClient.socket.io.reconnection(false);
      NetClient.socket.io.engine.close(); // a real transport drop while the snake is moving
    });
    await page.waitForFunction(() => !!window.__koWhileAway, null, { timeout: 8000 });
    await page.evaluate(() => NetClient.socket.connect());
    await page.waitForFunction(() => !!window.__afterLossWelcome, null, { timeout: 6000 });
    const welcome = await page.evaluate(() => window.__afterLossWelcome);
    assert.equal(welcome.id, original.id, 'a reconnect after death must not silently start a new run');
    assert.equal(welcome.room, original.room);
    assert.equal(welcome.resumed, true);
    assert.equal(welcome.ended, true);
    await page.waitForSelector('#modalEnd.show', { timeout: 6000 });
    const result = await page.evaluate(() => ({
      event: window.__recoveredDeath,
      history: window.__UI.save.history[0],
      games: window.__UI.save.games,
    }));
    assert(result.event && result.event.placement > 0 && result.event.population > 0);
    assert.equal(result.history.score, result.event.score);
    assert.equal(result.history.placement, result.event.placement);
    assert.equal(result.history.peakLength, result.event.peakLength);
    assert.equal(result.games, 1, 'a replayed death must settle only once');
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.__UI.save.games), 1);
    await page.click('#btnRestart');
    await page.waitForFunction(() => NetClient.joined && window.__online.running && !window.__online._waitingForSelf,
      null, { timeout: 6000 });
    assert.equal(await page.evaluate(() => NetClient.roomId), original.room, 'Play Again returns to the private room');
    assert.notEqual(await page.evaluate(() => NetClient.playerId), original.id);
    console.log('Reconnect settlement: loss-time elimination is recovered once and private restart works');
  } finally {
    await page.evaluate(() => { if (window.__reconnectObserver) window.__reconnectObserver.disconnect(); }).catch(() => {});
    await context.close();
    await stopFixture(fixture.child);
  }
}

async function testPrivateRooms(browser) {
  // The real server is isolated with longer test-only spawn protection.
  const fixture = await startFixture();
  const contexts = await Promise.all([0, 1, 2, 3].map(() => browser.newContext({ viewport: { width: 1024, height: 576 } })));
  const [host, guest, publicPlayer, invalid] = await Promise.all(contexts.map((context) => context.newPage()));
  const errors = [];
  for (const page of [host, guest, publicPlayer, invalid]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    await guest.addInitScript(() => {
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({ playerName: 'Nova' }));
    });
    await joinOnline(host, '#btnPrivate', fixture.url);
    const hostRoom = await host.evaluate(() => NetClient.roomId);
    assert(await host.isVisible('#btnInvite'));
    await host.click('#btnInvite');
    const link = await host.inputValue('#inviteUrl');
    assert(/\?room=[a-f0-9]{32}$/.test(link));
    assert((await host.textContent('#modalInvite')).includes('continues'));
    await joinOnline(guest, '#btnOnline', link);
    assert.equal(await guest.textContent('#onlineLabel'), 'JOIN PRIVATE ROOM');
    assert.equal(await guest.evaluate(() => NetClient.roomId), hostRoom);
    assert.equal(await guest.evaluate(() => window.__online._serverSelf.name), 'Nova');
    await joinOnline(publicPlayer, '#btnOnline', fixture.url);
    assert.notEqual(await publicPlayer.evaluate(() => NetClient.roomId), hostRoom,
      'public matchmaking must never place a stranger in a private room');
    await host.click('#btnInviteClose');

    const guestId = await guest.evaluate(() => NetClient.playerId);
    await guest.evaluate(() => NetClient.socket.io.engine.close());
    await guest.waitForFunction(() => NetClient.joined && NetClient.resumed &&
      !window.__online._waitingForSelf, null, { timeout: 10000 });
    assert.equal(await guest.evaluate(() => NetClient.playerId), guestId);
    assert.equal(await guest.evaluate(() => NetClient.roomId), hostRoom);

    await ready(invalid, `${fixture.url}?room=${'a'.repeat(32)}`);
    await invalid.click('#btnOnline');
    if (await invalid.isVisible('#modalRookie')) await invalid.click('#btnRookieStart');
    await invalid.waitForFunction(() => document.querySelector('#page-home').classList.contains('active') &&
      document.querySelector('#toast').textContent.includes('unavailable'), null, { timeout: 6000 });
    assert.deepEqual(errors, []);
    console.log('Private rooms: two real clients, isolation, resume and invalid links passed');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await stopFixture(fixture.child);
  }
}

async function testPendingRoomSwitch(browser) {
  const fixture = await startFixture();
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await ready(page, fixture.url);
    const result = await page.evaluate(async () => {
      const sockets = [];
      const token = `switch-${Date.now()}`;
      const join = (data) => new Promise((resolve, reject) => {
        const socket = io({ transports: ['websocket'], reconnection: false });
        sockets.push(socket);
        const timer = setTimeout(() => reject(new Error('room switch join timeout')), 6000);
        socket.on('connect', () => socket.emit('join', data));
        socket.on('connect_error', reject);
        socket.on('join_error', reject);
        socket.on('welcome', (welcome) => { clearTimeout(timer); resolve({ socket, welcome }); });
      });
      const waitForSnake = (socket, id, present) => new Promise((resolve, reject) => {
        const timer = setTimeout(() => { socket.off('snapshot', onSnapshot); reject(new Error('room switch snapshot timeout')); }, 6000);
        const onSnapshot = (snapshot) => {
          if (snapshot.snakes.some((snake) => snake.id === id) !== present) return;
          clearTimeout(timer); socket.off('snapshot', onSnapshot); resolve();
        };
        socket.on('snapshot', onSnapshot);
      });
      try {
        const owner = await join({ name: 'Owner', skin: 'blue-snake', resumeToken: token, createPrivate: true });
        const observer = await join({ name: 'Observer', skin: 'blue-snake', resumeToken: `${token}-observer`, roomCode: owner.welcome.inviteCode });
        await waitForSnake(observer.socket, owner.welcome.id, true);
        owner.socket.io.engine.close(); // an unexpected transport loss, not an explicit leave
        await new Promise((resolve) => setTimeout(resolve, 200));
        await waitForSnake(observer.socket, owner.welcome.id, true);
        const replacement = await join({ name: 'Owner', skin: 'blue-snake', resumeToken: token, createPrivate: true });
        await waitForSnake(observer.socket, owner.welcome.id, false);
        return { oldRoom: owner.welcome.room, newRoom: replacement.welcome.room, resumed: replacement.welcome.resumed };
      } finally { sockets.forEach((socket) => socket.disconnect()); }
    });
    assert.notEqual(result.oldRoom, result.newRoom);
    assert.equal(result.resumed, false);
    console.log('Room switch: an abandoned resume token does not leave a ghost snake');
  } finally {
    await context.close();
    await stopFixture(fixture.child);
  }
}

async function testPrivateCapacityAndMalformedInput(browser) {
  const fixture = await startFixture();
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await ready(page, fixture.url);
    const result = await page.evaluate(async () => {
      const sockets = [];
      const join = (data) => new Promise((resolve, reject) => {
        const socket = io({ transports: ['websocket'], reconnection: false, forceNew: true });
        sockets.push(socket);
        const timer = setTimeout(() => reject(new Error('capacity join timed out')), 5000);
        const finish = (value) => { clearTimeout(timer); resolve({ socket, ...value }); };
        socket.once('connect', () => socket.emit('join', data));
        socket.once('connect_error', reject);
        socket.once('join_error', (error) => finish({ error }));
        socket.once('welcome', (welcome) => finish({ welcome }));
      });
      const waitForRemoval = (observer, id) => new Promise((resolve, reject) => {
        const timer = setTimeout(() => { observer.off('snapshot', onSnapshot); reject(new Error('explicit leave did not free room capacity promptly')); }, 3000);
        const onSnapshot = (snapshot) => {
          if (snapshot.snakes.some((snake) => snake.id === id)) return;
          clearTimeout(timer); observer.off('snapshot', onSnapshot); resolve();
        };
        observer.on('snapshot', onSnapshot);
      });
      try {
        const host = await join({ name: 'Host', skin: 'blue-snake', resumeToken: 'host-capacity', createPrivate: true });
        if (!host.welcome) throw new Error('host was rejected');
        const code = host.welcome.inviteCode;
        const guests = await Promise.all(Array.from({ length: 7 }, (_, i) => join({
          name: `Guest${i}`, skin: 'blue-snake', resumeToken: `guest-capacity-${i}`, roomCode: code,
        })));
        if (guests.some((guest) => !guest.welcome || guest.welcome.room !== host.welcome.room)) throw new Error('private room did not accept eight players');
        const full = await join({ name: 'Full', roomCode: code, resumeToken: 'full-capacity' });
        if (!full.error) throw new Error('full private room accepted a ninth player');
        const leaving = guests.pop();
        const removed = waitForRemoval(host.socket, leaving.welcome.id);
        leaving.socket.disconnect();
        await removed;
        const replacement = await join({ name: 'Replacement', roomCode: code, resumeToken: 'replacement-capacity' });
        if (!replacement.welcome || replacement.welcome.room !== host.welcome.room) throw new Error('replacement could not join after an explicit leave');
        // Malformed payloads must not terminate the server or other players' rooms.
        replacement.socket.emit('input', null);
        replacement.socket.emit('input', []);
        const invalid = await join({ name: { toString: [] }, resumeToken: { toString: [] }, createPrivate: true });
        if (!invalid.error) throw new Error('malformed join was not rejected');
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('server stopped sending snapshots after malformed input')), 3000);
          host.socket.once('snapshot', () => { clearTimeout(timer); resolve(); });
        });
        return { full: !!full.error, replacement: !!replacement.welcome, invalid: !!invalid.error };
      } finally { sockets.forEach((socket) => socket.disconnect()); }
    });
    assert.deepEqual(result, { full: true, replacement: true, invalid: true });
    console.log('Private capacity: explicit leave frees a slot; malformed packets do not crash the server');
  } finally {
    await context.close();
    await stopFixture(fixture.child);
  }
}

async function testSmallNetworkLoad(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await ready(page);
    assert.equal((await page.request.get(`${BASE}.git/HEAD`)).status(), 404);
    assert.equal((await page.request.get(`${BASE}server/index.js`)).status(), 404);
    assert.equal((await page.request.get(`${BASE}js/game.js`)).status(), 200);
    const result = await page.evaluate(async () => {
      const clients = [];
      const rooms = new Set();
      const snapshots = Array(12).fill(0);
      try {
        await Promise.all(snapshots.map((_, i) => new Promise((resolve, reject) => {
          const socket = io({ transports: ['websocket'], reconnection: false });
          clients.push(socket);
          const timer = setTimeout(() => reject(new Error(`Client ${i} timed out`)), 7000);
          socket.on('connect', () => socket.emit('join', { name: `Load${i}`, skin: 'blue-snake', resumeToken: `load-${Date.now()}-${i}` }));
          socket.on('connect_error', reject);
          socket.on('join_error', reject);
          socket.on('welcome', (data) => { clearTimeout(timer); rooms.add(data.room); resolve(); });
          socket.on('snapshot', () => { snapshots[i]++; });
        })));
        const interval = setInterval(() => clients.forEach((socket, i) => socket.emit('input', { a: i / 3, b: 0 })), 100);
        await new Promise((resolve) => setTimeout(resolve, 2500));
        clearInterval(interval);
        return { clients: clients.length, rooms: rooms.size, minSnapshots: Math.min(...snapshots) };
      } finally {
        clients.forEach((socket) => socket.disconnect());
      }
    });
    assert.equal(result.clients, 12);
    assert(result.rooms >= 2, '12 humans should be distributed across rooms with bot slots');
    assert(result.minSnapshots >= 5, `each client should receive live snapshots: ${JSON.stringify(result)}`);
    console.log(`Local network exercise: ${result.clients} clients, ${result.rooms} rooms, at least ${result.minSnapshots} snapshots each`);
  } finally {
    await context.close();
  }
}

(async () => {
  testAuthoritativeSummary();
  const args = chromiumPkg.args.filter((arg) =>
    !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testProgressAndShop(browser);
    await testStaticSolo(browser);
    await testWeekendReward(browser);
    await testJoystick(browser);
    await testLandscapeLayout(browser);
    await testCompactLandscapeHome(browser);
    await testOnlineDeath(browser);
    await testDeathDuringReconnect(browser);
    await testPrivateRooms(browser);
    await testPendingRoomSwitch(browser);
    await testPrivateCapacityAndMalformedInput(browser);
    await testSmallNetworkLoad(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
