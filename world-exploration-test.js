/* Half-open Solo exploration: data, persistence, unlocks and real UI flow. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const Exploration = require('./js/world-exploration.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

function checkData() {
  assert.equal(Exploration.WORLDS.length, 5);
  assert.deepEqual(Exploration.WORLDS.map((world) => world.id),
    ['meadow', 'neon-city', 'desert', 'factory', 'abyss']);
  for (const world of Exploration.WORLDS) {
    assert.equal(world.zones.length, 3);
    assert.deepEqual(world.zones.map((zone) => zone.levels.map((level) => level.type)),
      Array(3).fill(['normal', 'elite', 'hidden', 'boss']));
  }

  const empty = Exploration.emptyState();
  assert.deepEqual(empty, { visited: [], completed: [], chests: [] });
  assert.deepEqual(Exploration.normalizeState({ visited: ['meadow:heart', 'bad', 'meadow:heart'],
    completed: 'not-an-array', chests: [null, 'meadow:heart:chest'] }),
  { visited: ['meadow:heart'], completed: [], chests: ['meadow:heart:chest'] });
  assert.equal(Exploration.canEnterZone(empty, 'meadow', 'heart'), true);
  assert.equal(Exploration.canEnterZone(empty, 'meadow', 'wild'), false);
  assert.equal(Exploration.levelStatus(empty, 'meadow', 'meadow:heart:normal').locked, false);
  assert.equal(Exploration.levelStatus(empty, 'meadow', 'meadow:wild:normal').locked, true);

  let state = Exploration.emptyState();
  const original = JSON.stringify(state);
  const discovered = Exploration.recordRun(state, { region: 'meadow', visited: ['meadow:heart'] });
  assert.equal(JSON.stringify(state), original, 'recordRun must not mutate its input');
  state = discovered.state;
  assert.deepEqual(discovered.visited, ['meadow:heart']);
  assert.equal(Exploration.canEnterZone(state, 'meadow', 'wild'), true);
  assert.equal(Exploration.canEnterZone(state, 'meadow', 'secret'), false);

  state = Exploration.recordRun(state, { region: 'meadow', completed: ['meadow:heart:normal'] }).state;
  assert.equal(Exploration.levelStatus(state, 'meadow', 'meadow:heart:elite').locked, false);
  assert.equal(Exploration.levelStatus(state, 'meadow', 'meadow:heart:hidden').locked, true);
  state = Exploration.recordRun(state, { region: 'meadow', chests: ['meadow:heart:chest'] }).state;
  assert.equal(Exploration.levelStatus(state, 'meadow', 'meadow:heart:hidden').locked, false);
  assert.equal(Exploration.canEnterZone(state, 'meadow', 'secret'), true);
  state = Exploration.recordRun(state, { region: 'meadow', completed: ['meadow:heart:elite'] }).state;
  assert.equal(Exploration.levelStatus(state, 'meadow', 'meadow:heart:boss').locked, true);
  state = Exploration.recordRun(state, { region: 'meadow', completed: ['meadow:heart:hidden'] }).state;
  assert.equal(Exploration.levelStatus(state, 'meadow', 'meadow:heart:boss').locked, false);

  const before = JSON.stringify(state);
  const duplicate = Exploration.recordRun(state, { region: 'meadow', visited: ['meadow:heart'],
    completed: ['meadow:heart:normal'], chests: ['meadow:heart:chest'] });
  assert.equal(JSON.stringify(duplicate.state), before, 'progress is monotonic and idempotent');
  assert.deepEqual(duplicate.visited, []);
  const rejected = Exploration.recordRun(state, { region: 'meadow', visited: ['abyss:heart'],
    completed: ['abyss:heart:normal'], chests: ['abyss:heart:chest'] });
  assert.deepEqual(rejected.visited, []);
  assert.deepEqual(rejected.completed, []);
  assert.deepEqual(rejected.chests, []);

  assert.equal(Exploration.zoneAt('meadow', 2100, 2100, 4200).key, 'meadow:heart');
  assert.equal(Exploration.zoneAt('meadow', 924, 924, 4200).key, 'meadow:wild');
  assert.equal(Exploration.zoneAt('meadow', -1, -1, 4200), null);
  const progress = Exploration.regionProgress(state, 'meadow');
  assert.equal(progress.visited, 1);
  assert.equal(progress.completed, 3);
  assert.equal(progress.chests, 1);
  assert.equal(progress.levels, 12);
  console.log('world exploration: catalog, stable IDs, sanitization, discovery, chests and unlock order passed');
}

async function checkBrowser(browser) {
  const context = await browser.newContext({ viewport: { width: 1376, height: 768 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    if (sessionStorage.getItem('exploration-test-seeded')) return;
    sessionStorage.setItem('exploration-test-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, best: 0, region: 'meadow', skin: 'blue-snake', bought: ['blue-snake'],
      // Position assertions are deterministic only on the 2D path; the
      // Adventure 3D renderer has its own WebGL and camera regression suite.
      adventure3d: false,
    }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    await page.click('#btnExploreHome');
    assert.equal(await page.locator('#modalExploration.show').count(), 1);
    assert.equal(await page.locator('.exploration-zone').count(), 3);
    assert.equal(await page.locator('.exploration-level').count(), 12);
    assert.equal(await page.locator('[data-level-id="meadow:heart:normal"]').isEnabled(), true);
    assert.equal(await page.locator('[data-level-id="meadow:wild:normal"]').isEnabled(), false);
    assert.equal(await page.locator('[data-explore-world="neon-city"]').isDisabled(), true);
    await page.evaluate(() => __UI.openExploration('neon-city'));
    assert.equal(await page.locator('[data-level-id="neon-city:heart:normal"]').isDisabled(), true);
    assert.match(await page.textContent('#explorationSummary'), /WORLD LOCKED/);
    assert.equal(await page.evaluate(() => __UI.startGame(null, null,
      { regionId: 'neon-city', levelId: 'neon-city:heart:normal' })), false);
    await page.evaluate(() => __UI.openExploration('meadow'));

    await page.click('[data-level-id="meadow:heart:normal"]');
    await page.waitForFunction(() => __game.running && __game.activeLevel && __game.player);
    assert.equal(await page.evaluate(() => __game.activeLevel.id), 'meadow:heart:normal');
    assert.deepEqual(await page.evaluate(() => __UI.save.exploration.visited), ['meadow:heart']);
    await page.evaluate(() => {
      const secret = WorldExploration.getZone('meadow', 'secret');
      __game.player.x = secret.x * __game.world.size;
      __game.player.y = secret.y * __game.world.size;
      __game._updateExploration();
    });
    assert.equal(await page.evaluate(() => __UI.save.exploration.visited.includes('meadow:secret')), false);

    // Complete the objective, pick up the chest, and verify the chest is saved
    // immediately rather than waiting for the result screen.
    await page.evaluate(() => {
      __game.explorationRun.picked.normal = __game.activeLevel.target;
      __game._updateExploration();
      const chest = __game.explorationChests.find((item) => item.id === 'meadow:heart:chest');
      assertChest(chest);
      __game.player.x = chest.x; __game.player.y = chest.y;
      __game._updateExploration();
      function assertChest(value) { if (!value) throw new Error('heart chest missing'); }
    });
    assert.deepEqual(await page.evaluate(() => __UI.save.exploration.chests), ['meadow:heart:chest']);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('snake-evo-save-v1')).exploration.chests),
      ['meadow:heart:chest']);

    await page.evaluate(() => {
      __game._deathSummary = { ...__game._summary(), reason: 'wall' };
      __game._finalizeDeath();
    });
    await page.waitForFunction(() => document.querySelector('#modalEnd').classList.contains('show'));
    assert.deepEqual(await page.evaluate(() => __UI.save.exploration.completed), ['meadow:heart:normal']);
    assert.equal(await page.evaluate(() => __UI.save.history[0].explorationCoins), 15);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.deepEqual(await page.evaluate(() => __UI.save.exploration), {
      visited: ['meadow:heart'], completed: ['meadow:heart:normal'], chests: ['meadow:heart:chest'],
    });
    await page.evaluate(() => __UI.showPage('regions'));
    await page.click('#page-regions .world-current .world-explore');
    assert.equal(await page.locator('#modalExploration.show').count(), 1);
    assert.equal(await page.locator('[data-level-id="meadow:heart:elite"]').isEnabled(), true);
    assert.equal(await page.locator('[data-level-id="meadow:heart:hidden"]').isEnabled(), true);
    assert.equal(await page.locator('[data-level-id="meadow:wild:normal"]').isEnabled(), true);

    // A previously found chest unlocks Hidden, but does not complete it for free.
    await page.click('[data-level-id="meadow:heart:hidden"]');
    await page.waitForFunction(() => __game.running && __game.activeLevel);
    assert.equal(await page.evaluate(() => __game.explorationRun.completed.includes('meadow:heart:hidden')), false);
    await page.evaluate(() => { __game.stop(); __UI.showPage('home'); __UI.openExploration('meadow'); });

    // A level run starts in its selected area, not in the default heart.
    await page.click('[data-level-id="meadow:wild:normal"]');
    await page.waitForFunction(() => __game.running && __game.activeLevel && __game.player);
    assert.equal(await page.evaluate(() => __game.activeLevel.id), 'meadow:wild:normal');
    const position = await page.evaluate(() => ({ x: __game.player.x, y: __game.player.y }));
    assert(Math.abs(position.x - 924) < 100 && Math.abs(position.y - 924) < 100,
      `wild level should start near its zone: ${JSON.stringify(position)}`);
    await page.evaluate(() => { __game.stop(); __UI.showPage('regions'); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#page-regions .world-mobile-footer .world-explore');
    assert.equal(await page.locator('#modalExploration.show').count(), 1);
    await page.click('#btnExplorationClose');
    assert.equal(await page.locator('#modalExploration.show').count(), 0);
    assert.deepEqual(errors, []);
    console.log('world exploration: dialog, Solo settlement, reload persistence and selected-zone spawn passed');
  } finally { await context.close(); }
}

(async () => {
  checkData();
  const args = chromiumPkg.args.filter((arg) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await checkBrowser(browser); }
  finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
