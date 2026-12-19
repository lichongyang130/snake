/* World-map references 03/77/85: real unlocks, selection and responsive UI. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.WORLDS_SCREENSHOTS_DIR;
const WORLD_IDS = ['meadow', 'neon-city', 'desert', 'factory', 'abyss'];
const THRESHOLDS = [0, 1500, 3000, 5000, 8000];
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

async function openWorlds(browser, { viewport, touch = false, best = 2500 }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.addInitScript((seed) => {
    if (sessionStorage.getItem('world-test-seeded')) return;
    sessionStorage.setItem('world-test-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, best: seed, region: 'meadow', skin: 'blue-snake', bought: ['blue-snake'],
    }));
  }, best);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  await (touch ? page.tap('#page-home [data-page="regions"]') : page.click('#page-home [data-page="regions"]'));
  await page.evaluate(async () => { await document.fonts.load('700 20px "Fredoka Game"'); await document.fonts.ready; });
  return { context, page, errors };
}

async function inside(page, selector, viewport) {
  const box = await page.locator(selector).boundingBox();
  assert(box && box.width > 0 && box.height > 0 && box.x >= -1 && box.y >= -1 &&
    box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1,
  `${selector} must fit ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  return box;
}

async function checkLayouts(browser) {
  const sizes = [
    ['reference', 1376, 768, false], ['desktop', 1440, 900, false],
    ['tablet', 1024, 768, true], ['small-tablet', 800, 600, true],
    ['reference-phone', 768, 1376, true], ['phone', 390, 844, true],
    ['small-phone', 320, 568, true], ['landscape', 568, 320, true],
    ['wide-landscape', 844, 390, true],
  ];
  for (const [label, width, height, touch] of sizes) {
    const viewport = { width, height };
    const { context, page, errors } = await openWorlds(browser, { viewport, touch });
    try {
      await page.evaluate(() => { __UI.save.coins = 9999999999999; __UI.refreshCoins(); });
      const back = await inside(page, '#page-regions .world-back', viewport);
      const title = await inside(page, '#worldTitle', viewport);
      const wallet = await inside(page, '#page-regions .topbar', viewport);
      const best = await inside(page, '#page-regions .world-best', viewport);
      assert(!overlap(back, title) && !overlap(title, wallet) && !overlap(back, wallet),
        `world heading and wallet must not overlap at ${label}`);
      if (touch) assert(back.width >= 44 && back.height >= 44, `back button needs a touch target at ${label}`);
      assert.equal(await page.textContent('#worldBest'), '2,500');
      assert.equal(await page.textContent('#page-regions .coins'), '9,999,999,999,999');
      assert.equal(await page.locator('#regionGrid .tile').count(), 5);
      assert.equal(await page.locator('#regionGrid .world-lock').count(), 3);
      assert(await page.evaluate(() => [...document.querySelectorAll('#regionGrid img')]
        .every((img) => img.complete && img.naturalWidth > 0)));
      const board = await inside(page, '.world-board', viewport);
      if (label.includes('phone') || label === 'landscape' || label === 'wide-landscape' || label === 'small-tablet') {
        assert(!overlap(best, board), `best score must not cover the scrolling world list at ${label}`);
      }
      if (label === 'reference') {
        const anchors = {
          '#worldTitle': [530, 28, 316, 85], '#page-regions .world-back': [28, 21, 92, 92],
          '[data-region="meadow"]': [48, 120, 362, 295], '[data-region="neon-city"]': [509, 135, 293, 283],
          '[data-region="desert"]': [835, 310, 288, 278], '[data-region="factory"]': [137, 425, 304, 265],
          '[data-region="abyss"]': [1012, 91, 304, 239], '.world-current': [482, 538, 410, 174],
        };
        for (const [selector, expected] of Object.entries(anchors)) {
          const b = await page.locator(selector).boundingBox();
          [b.x, b.y, b.width, b.height].forEach((value, i) =>
            assert(Math.abs(value - expected[i]) < 5, `${selector} reference anchor ${i}: ${value} vs ${expected[i]}`));
        }
      }
      if (label === 'reference-phone') {
        const anchors = {
          '[data-region="meadow"]': [83, 435, 263, 44],
          '[data-region="neon-city"]': [423, 435, 263, 44],
          '[data-region="desert"]': [83, 801, 263, 44],
          '[data-region="factory"]': [423, 801, 263, 44],
          '[data-region="abyss"]': [83, 1167, 263, 44],
        };
        for (const [selector, expected] of Object.entries(anchors)) {
          const b = await page.locator(selector).boundingBox();
          [b.x, b.y, b.width, b.height].forEach((value, i) =>
            assert(Math.abs(value - expected[i]) < 8, `${selector} portrait anchor ${i}: ${value} vs ${expected[i]}`));
        }
      }
      if (SCREENSHOTS) {
        fs.mkdirSync(SCREENSHOTS, { recursive: true });
        await page.screenshot({ path: path.join(SCREENSHOTS, `worlds-${label}.png`) });
      }
      for (let i = 0; i < WORLD_IDS.length; i++) {
        const selector = `[data-region="${WORLD_IDS[i]}"]`;
        const locator = page.locator(selector);
        await locator.scrollIntoViewIfNeeded();
        const box = await inside(page, selector, viewport);
        if (touch) assert(box.width >= 44 && box.height >= 44, `${selector} needs a touch target at ${label}`);
        assert(await locator.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
        }), `${selector} must be reachable at ${label}`);
        assert.equal(await locator.isDisabled(), i >= 2);
      }
      assert.deepEqual(errors, []);
      console.log(`World map layout: ${label}, live locks and reachable controls passed`);
    } finally { await context.close(); }
  }
}

async function checkThresholds(browser) {
  const { context, page, errors } = await openWorlds(browser, { viewport: { width: 1376, height: 768 } });
  try {
    for (const value of [0, 1499, 1500, 2999, 3000, 4999, 5000, 7999, 8000]) {
      await page.evaluate((score) => { __UI.save.best = score; __UI.renderRegions(); }, value);
      for (let i = 0; i < WORLD_IDS.length; i++) {
        const tile = page.locator(`[data-world="${WORLD_IDS[i]}"]`);
        const locked = value < THRESHOLDS[i];
        assert.equal(await tile.locator('button').isDisabled(), locked, `${WORLD_IDS[i]} at ${value}`);
        assert.equal(await tile.locator('.world-lock').count(), locked ? 1 : 0, `lock for ${WORLD_IDS[i]} at ${value}`);
      }
    }
    assert(await page.evaluate(() => ![...document.images].some((img) =>
      /(?:03-world-select|77-world-select|85-mobile-portrait-worlds)/.test(img.src))));
    assert.deepEqual(errors, []);
    console.log('World unlocks: all five legacy IDs and exact score boundaries passed');
  } finally { await context.close(); }
}

async function checkSelection(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors } = await openWorlds(browser, { viewport, touch, best: 8000 });
  try {
    const candy = page.locator('[data-region="neon-city"]');
    if (touch) await candy.tap();
    else { await candy.focus(); await page.keyboard.press('Enter'); }
    assert.equal(await page.evaluate(() => __UI.save.region), 'neon-city');
    assert.equal(await page.getAttribute('[data-region="neon-city"]', 'aria-pressed'), 'true');
    assert.equal(await page.locator('#regionGrid .selected').count(), 1);
    assert.equal(await page.getAttribute('[data-world="meadow"]', 'data-map-id'), 'jungle-temple');
    assert((await page.getAttribute('[data-world="meadow"] img', 'src')).endsWith('18-extra-jungle-temple.webp'));
    assert.equal(await page.getAttribute('[data-world="neon-city"]', 'data-map-id'), 'sky-aurora-palace');
    assert.equal(await page.textContent('#worldCurrentName'), 'CANDY GARDEN');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.region), 'neon-city');

    // A failed local write must not change either the chosen world or its art.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      window.__restoreWorldStorage = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (key, value) {
        if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
        return original.call(this, key, value);
      };
    });
    if (touch) await page.tap('[data-region="desert"]'); else await page.click('[data-region="desert"]');
    assert.equal(await page.evaluate(() => __UI.save.region), 'neon-city');
    assert.equal(await page.textContent('#toast'), 'Unable to save the world on this device. Please try again.');
    assert.equal(await page.getAttribute('[data-region="neon-city"]', 'aria-pressed'), 'true');
    await page.evaluate(() => window.__restoreWorldStorage());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.equal(await page.evaluate(() => __UI.save.region), 'neon-city', 'world selection must survive reload');
    if (touch) await page.tap('#page-home [data-page="regions"]');
    else await page.click('#page-home [data-page="regions"]');
    const sky = page.locator('[data-region="abyss"]');
    await sky.scrollIntoViewIfNeeded();
    if (touch) await sky.tap(); else await sky.click();
    assert.equal(await page.textContent('#worldCurrentName'), 'RAINBOW SKIES');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('snake-evo-save-v1')).region), 'abyss');
    if (touch) await page.tap('#page-regions [data-page="home"]');
    else await page.click('#worldConfirm');
    assert.equal(await page.textContent('#homeRegion'), 'Rainbow Skies');
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    if (touch) await page.tap('#btnStart'); else await page.click('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.region.id === 'abyss');
    assert.deepEqual(errors, []);
    console.log(`World selection: ${touch ? 'touch' : 'keyboard'}, failed-save rollback, reload and actual map passed`);
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await checkLayouts(browser);
    await checkThresholds(browser);
    await checkSelection(browser, false);
    await checkSelection(browser, true);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
