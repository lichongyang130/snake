/* Live settlement data, context notes, navigation and responsive results. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.RESULTS_SCREENSHOTS_DIR;
const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function open(browser, viewport, touch = false) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('result-seeded')) {
      sessionStorage.setItem('result-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({ best: 1490, coins: 100, tutorialSeen: true }));
    }
    Date.now = () => Date.UTC(2026, 0, 7, 12);
  });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && Sprites.ready);
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  return { context, page, errors, activate };
}
async function finish(page, score = 1500) {
  await page.waitForFunction(() => __game.running && __game.adventure);
  await page.evaluate((value) => {
    const g = __game, p = g.player; cancelAnimationFrame(g.raf);
    p.score = value; p.kills = 2; p.lengthSegs = 39; p.peakLength = 42; p.spawnGuard = 0;
    p.up.shield = 0; g.adventure.effects = {}; g.evolutions = 2; g.elapsed = 85;
    if (!g._kill(p, null, 'wall')) throw new Error('Expected a real player elimination');
    g._finalizeDeath();
  }, score);
  await page.waitForSelector('#modalEnd.show');
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `results-${name}.png`) });
}
async function testLayouts(browser) {
  for (const [name, width, height, touch] of [
    ['reference', 1376, 768, false], ['desktop', 1440, 900, false],
    ['tablet', 1024, 768, true], ['small-tablet', 800, 600, true],
    ['phone-reference', 768, 1376, true], ['phone', 390, 844, true],
    ['small-phone', 320, 568, true], ['landscape', 568, 320, true],
    ['wide-landscape', 844, 390, true],
  ]) {
    const viewport = { width, height };
    const { context, page, errors, activate } = await open(browser, viewport, touch);
    try {
      await activate('#btnStart'); await finish(page);
      assert.equal(await page.textContent('#endTitle'), 'NEW PERSONAL BEST!');
      assert.equal(await page.textContent('#endMode'), 'SOLO ARENA');
      // The results score counts up from zero; wait for it to settle.
      await page.waitForFunction(
        () => document.getElementById('endScore').textContent === '1,500',
        null, { timeout: 3000 },
      );
      assert.equal(await page.textContent('#endScore'), '1,500');
      const text = await page.textContent('#endStats');
      for (const expected of ['#1 / 1', '42', '85s', '39', '+160 COINS', 'Run 150 + genes 10 + boss 0', 'Local practice pass: +70 XP', 'Local player level: +40 XP']) assert(text.includes(expected), `${name}: missing ${expected}`);
      assert((await page.textContent('#endUnlock')).includes('Candy Garden'));
      assert.equal(await page.evaluate(() => __UI.save.coins), 260);
      assert.equal(await page.evaluate(() => __UI.save.history.length), 1);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'modalEnd');
      const dialog = await page.locator('#modalEnd .result-dialog').boundingBox();
      assert(dialog && dialog.x >= 0 && dialog.y >= 0 && dialog.x + dialog.width <= width + 1 && dialog.y + dialog.height <= height + 1, `${name}: dialog must fit`);
      const controls = [];
      for (const selector of ['#btnRestart', '#btnShare', '#btnHome']) {
        const el = page.locator(selector), box = await el.boundingBox();
        assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1 && box.width >= 44 && box.height >= 44, `${name}: ${selector} must be visible and usable: ${JSON.stringify(box)}`);
        assert(await el.evaluate((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left+r.width/2, r.top+r.height/2)?.closest('button') === e; }), `${name}: ${selector} is covered`);
        controls.push(box);
      }
      assert(!overlaps(controls[0], controls[1]) && !overlaps(controls[0], controls[2]) && !overlaps(controls[1], controls[2]));
      await screenshot(page, name);
      // Every detail remains reachable on screens where the card must scroll.
      const hasOverflow = await page.locator('#modalEnd .result-dialog').evaluate((el) => el.scrollHeight > el.clientHeight + 1);
      assert.equal(await page.isVisible('#endScrollHint'), hasOverflow, `${name}: scroll cue matches the real layout`);
      if (hasOverflow) {
        await page.keyboard.press('PageDown');
        assert(await page.locator('#modalEnd .result-dialog').evaluate((el) => el.scrollTop > 0), `${name}: keyboard scroll reaches details`);
      }
      const reward = page.locator('#endStats .result-reward');
      await reward.scrollIntoViewIfNeeded();
      const rewardBox = await reward.boundingBox(), updatedDialog = await page.locator('#modalEnd .result-dialog').boundingBox();
      assert(rewardBox.y >= updatedDialog.y - 1 && rewardBox.y + rewardBox.height <= updatedDialog.y + updatedDialog.height + 1, `${name}: reward must be scrollable into view`);
      await activate('#btnHome');
      assert(await page.isVisible('#page-home'));
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForFunction(() => window.__UI && Sprites.ready);
      assert.equal(await page.evaluate(() => __UI.save.best), 1500);
      assert.equal(await page.evaluate(() => __UI.save.coins), 260);
      assert.equal(await page.evaluate(() => __UI.save.history.length), 1);
      assert.deepEqual(errors, []);
      console.log(`Results: ${name}, actual elimination, live reward, unlock and reachable controls passed`);
    } finally { await context.close(); }
  }
}
async function testTrial(browser) {
  const { context, page, errors, activate } = await open(browser, { width: 1024, height: 768 });
  try {
    await activate('#page-home .home-actions [data-page="shop"]');
    await activate('[data-preview-skin="snow-fox"]'); await activate('#skinTry');
    assert.equal(await page.evaluate(() => __game.player.skin), 'snow-fox');
    await finish(page, 980);
    assert.equal(await page.textContent('#endMode'), 'SOLO - SKIN TRIAL');
    assert((await page.textContent('#endStats')).includes('Trial appearance is not permanently unlocked.'));
    assert(!await page.evaluate(() => __UI.save.bought.includes('snow-fox')));
    await screenshot(page, 'trial');
    await activate('#btnRestart');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    assert.equal(await page.evaluate(() => __game.player.skin), 'snow-fox');
    assert(!await page.evaluate(() => __UI.save.bought.includes('snow-fox')));
    assert.deepEqual(errors, []);
    console.log('Results trial: real trial remains unowned, is explained and restarts as a trial');
  } finally { await context.close(); }
}
async function testOnlineContext(browser) {
  const { context, page, errors } = await open(browser, { width: 1376, height: 768 });
  try {
    // A representative server-shaped summary checks display-only behavior here.
    // upgrade-test.js separately exercises actual server-authoritative death.
    await page.evaluate(() => {
      __UI.showEnd({ mode: 'online', score: 980, kills: 2, time: 85, length: 39,
        peakLength: 42, placement: 3, population: 12, evolutions: null, bossKills: null, region: 'meadow' });
    });
    assert.equal(await page.textContent('#endMode'), 'ONLINE ROOM');
    const stats = await page.textContent('#endStats');
    assert(stats.includes('#3 / 12') && stats.includes('N/A'));
    assert(stats.includes('Placement is for this room, not a global ranking.'));
    assert(stats.includes('genes and bosses unavailable'));
    await screenshot(page, 'online');
    assert.deepEqual(errors, []);
    console.log('Results online display: room-only placement and unavailable solo fields are explicit');
  } finally { await context.close(); }
}
(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await testLayouts(browser); await testTrial(browser); await testOnlineContext(browser); } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
