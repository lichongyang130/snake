/* Skin shop references 04/27/43/44/74/81: live skins, states and responsive controls. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.SKINS_SCREENSHOTS_DIR;
const IDS = ['blue-snake', 'pink-cat', 'tiger', 'snow-fox', 'shadow-lynx', 'emerald-viper', 'golden-king',
  'crimson-shark', 'frost-dragon', 'galaxy-worm', 'lava-serpent', 'aurora-phoenix'];
const PRICES = [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700, 3000, 3300];
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

async function openShop(browser, { viewport, touch = false, save = {} }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.addInitScript((seed) => {
    if (sessionStorage.getItem('skin-test-seeded')) return;
    sessionStorage.setItem('skin-test-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, coins: 450, skin: 'blue-snake', bought: ['blue-snake'], ...seed,
    }));
  }, save);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  await activate('#page-home [data-page="shop"]');
  await page.evaluate(async () => { await document.fonts.load('700 20px "Fredoka Game"'); await document.fonts.ready; });
  return { context, page, errors, activate };
}

async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `skins-${name}.png`) });
}

async function inside(page, selector, viewport, minSize = 0) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1 && box.width >= minSize && box.height >= minSize,
  `${selector} must fit ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  assert(await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  }), `${selector} must be reachable without an overlay`);
  return box;
}

async function failStorage(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreSkinStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreStorage(page) { await page.evaluate(() => window.__restoreSkinStorage()); }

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
    const { context, page, errors, activate } = await openShop(browser, { viewport, touch });
    try {
      assert.equal(await page.textContent('#skinName'), 'Pink Cat');
      assert.equal(await page.evaluate(() => __UI.save.skin), 'blue-snake');
      assert.equal(await page.locator('#skinGrid .skin-card').count(), 12);
      assert.equal(await page.getAttribute('[data-preview-skin="pink-cat"]', 'aria-pressed'), 'true');
      assert.equal(await page.getAttribute('[data-preview-skin="blue-snake"]', 'aria-pressed'), 'false');
      assert.equal(await page.textContent('#skinCount'), '1 / 12 OWNED');
      assert(await page.evaluate(() => [...document.querySelectorAll('#skinGrid img')]
        .every((img) => img.complete && img.naturalWidth > 0)));
      assert(await page.evaluate(() => {
        const c = document.querySelector('#skinPreview');
        return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v);
      }), 'the in-game preview must draw real sprite assets');
      await screenshot(page, label);

      // Anchor the main parts to the reference composition without turning the
      // concept screenshot itself into the interface.
      if (label === 'reference' || label === 'reference-phone') {
        const anchors = label === 'reference' ? {
          '.collection-panel': [765, 44, 571, 700], '.skin-actions': [67, 615, 627, 124],
          '[data-preview-skin="blue-snake"]': [609, 364, 134, 173],
          '[data-preview-skin="pink-cat"]': [810, 154, 150, 122],
        } : {
          '.shop-layout': [31, 120, 707, 1222], '.skin-scene': [56, 155, 337, 327],
          '[data-preview-skin="blue-snake"]': [66, 570, 194, 163],
          '[data-preview-skin="pink-cat"]': [287, 570, 194, 163],
        };
        for (const [selector, expected] of Object.entries(anchors)) {
          const b = await page.locator(selector).boundingBox();
          [b.x, b.y, b.width, b.height].forEach((value, i) =>
            assert(Math.abs(value - expected[i]) < 10, `${selector} anchor ${i} at ${label}: ${value} vs ${expected[i]}`));
        }
      }
      assert(await page.evaluate(() => ![...document.images].some((img) =>
        /(?:04-skins|27-skin-shop|43-skin|44-skin|74-skin|81-mobile)/.test(img.src))));

      // Long balances remain in the wallet and never cover navigation or actions.
      await page.evaluate(async () => {
        __UI.save.coins = 9999999999999; __UI.refreshCoins();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      // Reduced-motion emulation keeps a one-frame font transition pending; wait
      // for the long-balance shrink to settle before measuring overlap.
      await page.waitForFunction(() => {
        const coins = document.querySelector('#page-shop .topbar .coins');
        return coins && coins.getBoundingClientRect().height < 30;
      }, null, { timeout: 3000 }).catch(() => {});
      const heading = await page.locator('#page-shop .heading').boundingBox();
      const wallet = await page.locator('#page-shop .topbar').boundingBox();
      assert(!overlap(heading, wallet), `heading and long balance overlap at ${label}`);
      if (['reference', 'desktop', 'tablet'].includes(label)) {
        const collectionTitle = await page.locator('#page-shop .collection-heading h2').boundingBox();
        const fox = await page.locator('[data-preview-skin="snow-fox"]').boundingBox();
        assert(!overlap(wallet, collectionTitle) && !overlap(wallet, fox),
          `long balance must not cover the collection title or a skin at ${label}`);
      }
      assert.equal(await page.textContent('#page-shop .coins'), '9,999,999,999,999');
      assert.equal(await page.textContent('#shopWallet'), '9,999,999,999,999');
      await page.evaluate(() => { __UI.save.coins = 450; __UI.refreshCoins(); });
      const min = touch ? 44 : 0;
      await inside(page, '#page-shop .shop-back', viewport, min);
      const preview = await inside(page, '#skinPreviewToggle', viewport, min);
      await activate('#skinPreviewToggle');
      assert.equal(await page.getAttribute('#skinPreviewToggle', 'aria-expanded'), 'true');
      const enlarged = await inside(page, '#skinPreviewToggle', viewport, min);
      assert(enlarged.width > preview.width && enlarged.height > preview.height, `expand preview at ${label}`);
      if (!touch) {
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'skinPreviewToggle');
      } else await activate('#skinPreviewToggle');
      assert.equal(await page.getAttribute('#skinPreviewToggle', 'aria-expanded'), 'false');
      await inside(page, '#skinAction', viewport, min);
      await inside(page, '#skinTry', viewport, min);
      for (const id of IDS) await inside(page, `[data-preview-skin="${id}"]`, viewport, min);
      await inside(page, '#btnSupplies', viewport, min);
      assert.deepEqual(errors, []);
      console.log(`Skin shop layout: ${label}, actual preview and all reachable controls passed`);
    } finally { await context.close(); }
  }
}

async function checkPurchaseAndSave(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await openShop(browser, { viewport, touch, save: { coins: 299 } });
  try {
    const catalog = await page.evaluate(() => Sprites.skinDefs.map(({ id, price }) => ({ id, price })));
    assert.deepEqual(catalog, IDS.map((id, i) => ({ id, price: PRICES[i] })));
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'buy');
    assert.equal(await page.getAttribute('#skinAction', 'aria-label'), 'Buy and equip Pink Cat for 300 coins');
    await activate('#skinAction');
    assert((await page.textContent('#toast')).includes('Not enough coins for this skin'));
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin, bought: __UI.save.bought })),
      { coins: 299, skin: 'blue-snake', bought: ['blue-snake'] });
    await screenshot(page, touch ? 'insufficient-phone' : 'insufficient');

    // Exact price succeeds, but a failed write must roll back wallet, ownership,
    // equipped skin and the corresponding visible state as one transaction.
    await page.evaluate(() => { __UI.save.coins = 300; __UI.refreshCoins(); });
    await failStorage(page);
    await activate('#skinAction');
    assert.equal(await page.textContent('#toast'), 'Unable to save the skin on this device. Please try again.');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin, bought: __UI.save.bought })),
      { coins: 300, skin: 'blue-snake', bought: ['blue-snake'] });
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'buy');
    assert.equal(await page.textContent('#skinCount'), '1 / 12 OWNED');
    await restoreStorage(page);
    if (!touch) { await page.focus('#skinAction'); await page.keyboard.press('Enter'); }
    else await activate('#skinAction');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin, bought: __UI.save.bought })),
      { coins: 0, skin: 'pink-cat', bought: ['blue-snake', 'pink-cat'] });
    assert.equal(await page.textContent('#page-shop .coins'), '0');
    assert.equal(await page.textContent('#skinCount'), '2 / 12 OWNED');
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'equipped');
    assert.equal(await page.textContent('#toast'), 'Pink Cat purchased and equipped');
    assert.equal((await page.textContent('#skinAction')).trim(), 'EQUIPPED');
    assert(await page.isDisabled('#skinAction'));
    assert(await page.isDisabled('#skinTry'));
    assert.equal((await page.textContent('[data-preview-skin="pink-cat"] .skin-badge')).trim(), 'EQUIPPED');
    assert.equal((await page.textContent('[data-preview-skin="blue-snake"] .skin-badge')).trim(), 'OWNED');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.previewSkin), 'pink-cat');
    await screenshot(page, touch ? 'equipped-phone' : 'equipped');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin, bought: __UI.save.bought })),
      { coins: 0, skin: 'pink-cat', bought: ['blue-snake', 'pink-cat'] });
    assert.deepEqual(errors, []);
    console.log(`Skin purchase: ${touch ? 'touch' : 'keyboard'}, affordability, rollback and reload passed`);
  } finally { await context.close(); }
}

async function checkOwnedAndSelection(browser) {
  const viewport = { width: 1376, height: 768 };
  const { context, page, errors, activate } = await openShop(browser, { viewport,
    save: { coins: 450, skin: 'blue-snake', bought: ['blue-snake', 'pink-cat'] } });
  try {
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'owned');
    assert.equal((await page.textContent('#skinAction')).trim(), 'USE SKIN');
    assert.equal((await page.textContent('#skinTry')).trim(), 'OWNED');
    assert(await page.isDisabled('#skinTry'));
    assert.equal((await page.textContent('[data-preview-skin="pink-cat"] .skin-badge')).trim(), 'OWNED');
    assert.equal((await page.textContent('[data-preview-skin="blue-snake"] .skin-badge')).trim(), 'IN USE');
    await screenshot(page, 'owned-not-equipped');
    await failStorage(page);
    await activate('#skinAction');
    assert.equal(await page.evaluate(() => __UI.save.skin), 'blue-snake');
    assert.equal(await page.evaluate(() => __UI.save.coins), 450);
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'owned');
    await restoreStorage(page);
    await activate('#skinAction');
    assert.equal(await page.evaluate(() => __UI.save.skin), 'pink-cat');
    assert.equal(await page.evaluate(() => __UI.save.coins), 450);
    assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'equipped');

    // Every portrait changes the true canvas preview and action price, without
    // silently equipping or buying the selected skin.
    await page.evaluate(() => {
      window.__shopPreviewCalls = [];
      const original = Sprites.drawPreview;
      Sprites.drawPreview = function (canvas, skin, time) {
        if (canvas && canvas.id === 'skinPreview') window.__shopPreviewCalls.push(skin);
        return original.call(this, canvas, skin, time);
      };
    });
    for (let i = 0; i < IDS.length; i++) {
      const selector = `[data-preview-skin="${IDS[i]}"]`;
      await page.focus(selector); await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.previewSkin), IDS[i]);
      assert.equal(await page.getAttribute(selector, 'aria-pressed'), 'true');
      assert.equal(await page.locator('#skinGrid .is-preview').count(), 1);
      assert.equal(await page.getAttribute('#skinIllustration', 'data-skin'), IDS[i]);
      await page.waitForFunction((id) => {
        const image = document.querySelector('#skinIllustration');
        return image.dataset.skin === id && image.complete && image.naturalWidth > 0;
      }, IDS[i]);
      assert(await page.evaluate((id) => window.__shopPreviewCalls.includes(id), IDS[i]));
      assert.equal(await page.evaluate(() => __UI.save.skin), 'pink-cat');
      assert.equal(await page.evaluate(() => __UI.save.coins), 450);
      if (i > 1) assert((await page.getAttribute('#skinAction', 'aria-label')).includes(`${PRICES[i]} coins`));
    }
    await activate('#btnSupplies');
    assert.equal(await page.getAttribute('#modalSupplies', 'role'), 'dialog');
    await page.keyboard.press('Escape');
    assert(await page.isHidden('#modalSupplies'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnSupplies');
    assert.deepEqual(errors, []);
    console.log('Skin collection: owned/equipped states, twelve previews, keyboard focus and supplies passed');
  } finally { await context.close(); }
}

async function checkEveryPrice(browser) {
  const viewport = { width: 1376, height: 768 };
  const { context, page, errors, activate } = await openShop(browser, { viewport, save: { coins: 0 } });
  try {
    for (let i = 1; i < IDS.length; i++) {
      await page.evaluate((price) => { __UI.save.coins = price; __UI.refreshCoins(); }, PRICES[i]);
      await activate(`[data-preview-skin="${IDS[i]}"]`);
      assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'buy');
      assert((await page.getAttribute('#skinAction', 'aria-label')).includes(`${PRICES[i]} coins`));
      await activate('#skinAction');
      // Purchases of 500+ coins ask for confirmation first.
      if (PRICES[i] >= 500) await activate('#btnConfirmOk');
      assert.deepEqual(await page.evaluate((id) => ({ coins: __UI.save.coins, skin: __UI.save.skin,
        owned: __UI.save.bought.includes(id) }), IDS[i]), { coins: 0, skin: IDS[i], owned: true });
      assert.equal(await page.getAttribute('#skinAction', 'data-state'), 'equipped');
    }
    assert.equal(await page.textContent('#skinCount'), '12 / 12 OWNED');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin,
      bought: __UI.save.bought })), { coins: 0, skin: 'aurora-phoenix', bought: IDS });
    assert.deepEqual(errors, []);
    console.log('Skin prices: all eleven purchases use their real exact prices and persist');
  } finally { await context.close(); }
}

async function checkTrial(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await openShop(browser, { viewport, touch });
  try {
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    await activate('[data-preview-skin="snow-fox"]');
    assert.equal(await page.textContent('#skinName'), 'Snow Fox');
    assert(await page.isEnabled('#skinTry'));
    await activate('#skinTry');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ trial: __game.player.skin, equipped: __UI.save.skin,
      coins: __UI.save.coins, bought: __UI.save.bought })),
    { trial: 'snow-fox', equipped: 'blue-snake', coins: 450, bought: ['blue-snake'] });
    await activate('#btnPause'); await activate('#btnQuit');
    assert.equal(await page.textContent('#homeSkin'), 'Blue Snake');
    assert.deepEqual(errors, []);
    console.log(`Skin trial: ${touch ? 'touch' : 'desktop'} starts the real solo skin without a purchase`);
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(),
    args, headless: true });
  try {
    await checkLayouts(browser);
    await checkPurchaseAndSave(browser, false);
    await checkPurchaseAndSave(browser, true);
    await checkOwnedAndSelection(browser);
    await checkEveryPrice(browser);
    await checkTrial(browser, false);
    await checkTrial(browser, true);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
