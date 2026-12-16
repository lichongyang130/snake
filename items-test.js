/* Item guide and starter supplies references 05/12/38/41/42/87. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.ITEMS_SCREENSHOTS_DIR;
const IDS = ['mushroom', 'coin', 'crystal', 'lucky', 'fire', 'ice', 'shield', 'lightning', 'boots', 'ghost',
  'magnet', 'wings', 'giant', 'evolution', 'prism', 'mini', 'honey', 'gust', 'seed', 'comet'];
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

async function makePage(browser, { viewport, touch = false, save = {} }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.addInitScript((seed) => {
    if (sessionStorage.getItem('items-test-seeded')) return;
    sessionStorage.setItem('items-test-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true, coins: 245,
      supplies: ['shield', 'magnet'], giftInbox: ['giant'], ...seed }));
  }, save);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  await page.evaluate(async () => { await document.fonts.load('700 20px "Fredoka Game"'); await document.fonts.ready; });
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  return { context, page, errors, activate };
}

async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `items-${name}.png`) });
}

async function twoFrames(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function inside(page, selector, viewport, minimum = 0) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1 && box.width >= minimum && box.height >= minimum,
  `${selector} must fit ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  assert(await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  }), `${selector} must not be covered`);
  return box;
}

async function failStorage(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreItemStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreStorage(page) { await page.evaluate(() => window.__restoreItemStorage()); }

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
    const { context, page, errors, activate } = await makePage(browser, { viewport, touch });
    try {
      await activate('#btnGuideHome');
      assert.equal(await page.getAttribute('#modalGuide', 'role'), 'dialog');
      assert.equal(await page.getAttribute('#modalGuide', 'aria-modal'), 'true');
      assert.equal(await page.locator('#guideGrid .guide-item').count(), 20);
      assert.equal(await page.textContent('#guideCount'), '20');
      assert.equal(await page.getAttribute('[data-guide-item="shield"]', 'aria-pressed'), 'true');
      await page.waitForFunction(() => [...document.querySelectorAll('#guideGrid img')]
        .every((img) => img.complete && img.naturalWidth > 0));
      await screenshot(page, `${label}-guide`);

      if (label === 'reference' || label === 'reference-phone') {
        const anchors = label === 'reference' ? {
          '#modalGuide .guide-dialog': [55, 127, 1266, 626], '#guideGrid': [168, 171, 740, 501],
          '#btnGuideClose': [48, 29, 186, 72],
        } : {
          '#modalGuide .guide-stage': [29, 108, 710, 1160], '#guideGrid': [55, 221, 658, 780],
          '#btnGuideClose': [228, 1143, 312, 68],
        };
        for (const [selector, expected] of Object.entries(anchors)) {
          const b = await page.locator(selector).boundingBox();
          [b.x, b.y, b.width, b.height].forEach((value, i) =>
            assert(Math.abs(value - expected[i]) < 14, `${selector} anchor ${i} at ${label}: ${value} vs ${expected[i]}`));
        }
      }
      // Every card is an actual control, including those initially below the fold.
      for (const id of IDS) await inside(page, `[data-guide-item="${id}"]`, viewport, touch ? 44 : 0);
      const grid = await page.locator('#guideGrid').boundingBox();
      const guideClose = await inside(page, '#btnGuideClose', viewport, touch ? 44 : 0);
      assert(!overlap(grid, guideClose), `guide close must not cover the scroll area at ${label}`);
      await activate('[data-guide-item="comet"]');
      await twoFrames(page);
      assert.equal(await page.getAttribute('[data-guide-item="comet"]', 'aria-pressed'), 'true');
      assert.equal(await page.textContent('#guideDetailDescription'), 'Dash at 80% extra speed for 2 seconds; walls still hurt.');
      if (await page.locator('.guide-inline-description').last().isVisible()) {
        const [description, scroll] = await Promise.all([
          page.locator('[data-guide-item="comet"] .guide-inline-description').boundingBox(),
          page.locator('#guideGrid').boundingBox(),
        ]);
        assert(description.y >= scroll.y - 1 && description.y + description.height <= scroll.y + scroll.height + 1,
          `the expanded description must scroll into view at ${label}`);
      }
      await page.keyboard.press('Escape');
      assert(await page.isHidden('#modalGuide'));
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnGuideHome');

      await activate('#page-home [data-page="shop"]');
      await activate('#btnSupplies');
      assert.equal(await page.getAttribute('#modalSupplies', 'role'), 'dialog');
      assert.equal(await page.locator('#supplySlots .supply-slot').count(), 2);
      assert.equal(await page.textContent('#supplyGiftNote'), '1 CHECK-IN GIFT WAITING IN INBOX');
      assert.equal(await page.textContent('#modalSupplies .coins'), '245');
      for (const id of ['shield', 'magnet', 'boots']) assert(await page.isDisabled(`[data-buy-supply="${id}"]`));
      await screenshot(page, `${label}-supplies-full`);
      await inside(page, '[data-refund="0"]', viewport, touch ? 44 : 0);
      await inside(page, '[data-refund="1"]', viewport, touch ? 44 : 0);
      await inside(page, '#btnSuppliesClose', viewport, touch ? 44 : 0);

      // The wallet must remain readable and never cover the title or gift banner.
      await page.evaluate(() => { __UI.save.coins = 9999999999999; __UI.refreshCoins(); });
      await twoFrames(page);
      const [title, wallet, gift] = await Promise.all([
        page.locator('#suppliesTitle').boundingBox(), page.locator('#modalSupplies .supply-wallet').boundingBox(),
        page.locator('#supplyGiftNote').boundingBox(),
      ]);
      assert(!overlap(title, wallet) && !overlap(wallet, gift), `long balance covers the heading at ${label}`);
      assert(wallet.x >= 0 && wallet.x + wallet.width <= width + 1, `long balance leaves viewport at ${label}`);
      assert.equal(await page.textContent('#modalSupplies .coins'), '9,999,999,999,999');
      await page.evaluate(() => { __UI.save.coins = 245; __UI.refreshCoins(); });
      await activate('[data-refund="1"]');
      assert.equal(await page.textContent('#modalSupplies .coins'), '285');
      assert.equal((await page.locator('#supplySlots .empty').textContent()).trim(), 'EMPTY SLOT 2');
      assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox.slice()), ['giant']);
      for (const [id, price] of [['shield', '45'], ['magnet', '40'], ['boots', '40']]) {
        assert(await page.isEnabled(`[data-buy-supply="${id}"]`));
        assert((await page.textContent(`[data-buy-supply="${id}"]`)).includes(`${price} COINS`));
        await inside(page, `[data-buy-supply="${id}"]`, viewport, touch ? 44 : 0);
      }
      await screenshot(page, `${label}-refund`);
      await activate('[data-buy-supply="boots"]');
      assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, items: __UI.save.supplies.slice() })),
        { coins: 245, items: ['shield', 'boots'] });
      assert(await page.isDisabled('[data-buy-supply="magnet"]'));
      await page.keyboard.press('Escape');
      assert(await page.isHidden('#modalSupplies'));
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnSupplies');
      assert.deepEqual(errors, []);
      console.log(`Items layout: ${label}, 20 reachable cards, wallet, slots and refunds passed`);
    } finally { await context.close(); }
  }
}

async function checkCatalog(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { viewport, touch });
  try {
    await activate('#btnGuideHome');
    const catalog = await page.evaluate(() => AdventureCatalog.map(({ id, name, type, desc }) => ({ id, name, type, desc })));
    assert.deepEqual(catalog.map((item) => item.id), IDS);
    assert.deepEqual(catalog.map((item) => item.type).reduce((counts, type) => {
      counts[type] = (counts[type] || 0) + 1; return counts;
    }, {}), { instant: 4, skill: 16 });
    for (let i = 0; i < catalog.length; i++) {
      const item = catalog[i];
      const selector = `[data-guide-item="${item.id}"]`;
      if (!touch && i === 0) { await page.focus(selector); await page.keyboard.press('Enter'); }
      else await activate(selector);
      await twoFrames(page);
      assert.equal(await page.getAttribute(selector, 'aria-pressed'), 'true');
      assert.equal(await page.locator('#guideGrid [aria-pressed="true"]').count(), 1);
      assert.equal(await page.textContent('#guideDetailName'), item.name);
      assert.equal(await page.textContent('#guideDetailDescription'), item.desc);
      assert.equal(await page.textContent('#guideDetailType'), item.type === 'skill' ? 'SOLO SKILL' : 'INSTANT PICKUP');
      assert((await page.textContent('#guideAnnouncement')).includes(item.desc));
      if (touch) {
        const desc = page.locator(`${selector} .guide-inline-description`);
        assert(await desc.isVisible());
        assert.equal(await desc.textContent(), item.desc);
        const [d, grid] = await Promise.all([desc.boundingBox(), page.locator('#guideGrid').boundingBox()]);
        assert(d.y >= grid.y - 1 && d.y + d.height <= grid.y + grid.height + 1,
          `${item.id} expanded text must be visible after selection`);
      }
    }
    if (!touch) {
      await page.focus('#btnGuideClose');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.guideItem), 'comet');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnGuideClose');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnGuideHome');
    } else {
      await screenshot(page, 'phone-selected-detail');
      await activate('#btnGuideClose');
      await activate('#btnGuideHome');
      assert.equal(await page.evaluate(() => document.querySelector('#guideGrid').scrollTop), 0);
      assert.equal(await page.getAttribute('[data-guide-item="shield"]', 'aria-pressed'), 'true');
      assert(!await page.evaluate(() => document.querySelector('.guide-stage').classList.contains('guide-user-selected')));
      await activate('#btnGuideClose');
    }
    assert.deepEqual(errors, []);
    console.log(`Item catalog: ${touch ? 'touch' : 'keyboard'}, all 20 real descriptions and focus passed`);
  } finally { await context.close(); }
}

async function checkTransactionsAndGifts(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { viewport, touch,
    save: { coins: 39, supplies: [], giftInbox: ['giant', 'fire'] } });
  try {
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    await activate('#page-home [data-page="shop"]');
    await activate('#btnSupplies');
    assert.equal(await page.textContent('#supplyGiftNote'), '2 CHECK-IN GIFTS WAITING IN INBOX');
    assert.equal(await page.locator('#supplySlots .empty').count(), 2);
    await activate('[data-buy-supply="boots"]');
    assert.equal(await page.textContent('#toast'), 'Not enough coins for this supply');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })), { coins: 39, slots: [] });

    await page.evaluate(() => { __UI.save.coins = 45; __UI.persist(); });
    const beforePurchase = await page.evaluate(() => localStorage.getItem('snake-evo-save-v1'));
    await failStorage(page);
    await activate('[data-buy-supply="shield"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the supply purchase on this device. Please try again.');
    assert.equal(await page.evaluate(() => localStorage.getItem('snake-evo-save-v1')), beforePurchase);
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })), { coins: 45, slots: [] });
    assert.equal(await page.locator('#supplySlots .empty').count(), 2);
    await restoreStorage(page);
    if (!touch) { await page.focus('[data-buy-supply="shield"]'); await page.keyboard.press('Enter'); }
    else await activate('[data-buy-supply="shield"]');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })), { coins: 0, slots: ['shield'] });
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.buySupply), 'shield');
    await activate('[data-buy-supply="boots"]');
    assert.equal(await page.textContent('#toast'), 'Not enough coins for this supply');

    await page.evaluate(() => { __UI.save.coins = 80; __UI.persist(); });
    await activate('[data-buy-supply="boots"]');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })),
      { coins: 40, slots: ['shield', 'boots'] });
    assert(await page.isDisabled('[data-buy-supply="magnet"]'));
    const beforeRefund = await page.evaluate(() => localStorage.getItem('snake-evo-save-v1'));
    await failStorage(page);
    await activate('[data-refund="1"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the supply refund on this device. Please try again.');
    assert.equal(await page.evaluate(() => localStorage.getItem('snake-evo-save-v1')), beforeRefund);
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })),
      { coins: 40, slots: ['shield', 'boots'] });
    await restoreStorage(page);
    if (!touch) { await page.focus('[data-refund="1"]'); await page.keyboard.press('Enter'); }
    else await activate('[data-refund="1"]');
    assert.equal(await page.textContent('#toast'), '40 coins refunded');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })), { coins: 80, slots: ['shield'] });
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.buySupply), 'boots');
    await activate('[data-buy-supply="magnet"]');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice(), gifts: __UI.save.giftInbox.slice() })),
      { coins: 40, slots: ['shield', 'magnet'], gifts: ['giant', 'fire'] });

    // Two purchases take priority; gifts wait, then fill only the next free slot.
    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ slots: __game.adventure.slots.slice(), supplies: __UI.save.supplies.slice(), gifts: __UI.save.giftInbox.slice() })),
      { slots: ['shield', 'magnet'], supplies: [], gifts: ['giant', 'fire'] });
    await activate('#btnPause'); await activate('#btnQuit');
    await activate('#page-home [data-page="shop"]'); await activate('#btnSupplies');
    await activate('[data-buy-supply="boots"]'); await activate('#btnSuppliesClose');
    await activate('#page-shop [data-page="home"]'); await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ slots: __game.adventure.slots.slice(), supplies: __UI.save.supplies.slice(), gifts: __UI.save.giftInbox.slice() })),
      { slots: ['boots', 'giant'], supplies: [], gifts: ['fire'] });
    await activate('#btnPause'); await activate('#btnQuit'); await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ slots: __game.adventure.slots.slice(), gifts: __UI.save.giftInbox.slice() })),
      { slots: ['fire', null], gifts: [] });
    await activate('#btnPause'); await activate('#btnQuit');
    assert.deepEqual(errors, []);
    console.log(`Supplies: ${touch ? 'touch' : 'keyboard'}, exact prices, rollback, reload and gift priority passed`);
  } finally { await context.close(); }
}

async function checkDuplicateSupplies(browser) {
  const { context, page, errors, activate } = await makePage(browser, { viewport: { width: 1024, height: 768 },
    save: { coins: 90, supplies: [], giftInbox: [] } });
  try {
    await activate('#page-home [data-page="shop"]'); await activate('#btnSupplies');
    assert.equal(await page.textContent('#supplyGiftNote'), 'NO CHECK-IN GIFTS WAITING IN INBOX');
    await activate('[data-buy-supply="shield"]'); await activate('[data-buy-supply="shield"]');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })),
      { coins: 0, slots: ['shield', 'shield'] });
    await activate('[data-refund="0"]');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, slots: __UI.save.supplies.slice() })),
      { coins: 45, slots: ['shield'] });
    assert.equal((await page.locator('#supplySlots .empty').textContent()).trim(), 'EMPTY SLOT 2');
    assert.deepEqual(errors, []);
    console.log('Supplies: duplicate skills, first-slot refund and compacted inventory passed');
  } finally { await context.close(); }
}

async function checkGuidePause(browser) {
  const { context, page, errors, activate } = await makePage(browser, { viewport: { width: 1024, height: 768 },
    save: { supplies: [], giftInbox: [] } });
  try {
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    await page.evaluate(() => { __game.player.speedBase = 0; __game.adventure._effect('shield'); });
    await activate('#btnGuideGame');
    assert(await page.evaluate(() => __game.paused && __UI._guidePaused));
    const remaining = await page.evaluate(() => __game.adventure.effects.shield.remaining);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => __game.adventure.effects.shield.remaining), remaining);
    await page.evaluate(() => __UI.openGuide(true)); // A repeated open must not lose pause ownership.
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => __game.paused), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
    await page.evaluate(() => { __game.pause(); __UI.openGuide(true); });
    assert(await page.evaluate(() => __game.paused && !__UI._guidePaused));
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => __game.paused), true, 'guide must not resume an already-paused match');
    await page.evaluate(() => __game.resume());
    await activate('#btnPause'); await activate('#btnQuit');
    assert.deepEqual(errors, []);
    console.log('Item guide: simulation timer, repeated open and owned versus pre-existing pause passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await checkLayouts(browser);
    await checkCatalog(browser, false);
    await checkCatalog(browser, true);
    await checkTransactionsAndGifts(browser, false);
    await checkTransactionsAndGifts(browser, true);
    await checkDuplicateSupplies(browser);
    await checkGuidePause(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
