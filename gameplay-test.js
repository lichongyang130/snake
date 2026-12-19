/* Approved gameplay art must remain a live, accessible game at every size. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.GAMEPLAY_SCREENSHOTS_DIR;
const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;
const settleLayout = (page) => page.evaluate(() => new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function openGame(browser, { viewport, touch = false, skin = 'blue-snake', reducedMotion = 'reduce' }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion });
  await context.addInitScript((skin) => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, skin, bought: ['blue-snake', 'tiger'],
      // These assertions inspect the 2D drawing calls directly; immersive
      // Adventure 3D has dedicated WebGL and live-camera regression suites.
      adventure3d: false,
    }));
    Date.now = () => Date.UTC(2026, 0, 7, 12);
  }, skin);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  await page.evaluate(() => {
    GameConfig.bots.count = 0;
    GameConfig.world.foodCount = 0;
    GameConfig.snake.spawnGuard = 120;
  });
  await (touch ? page.tap('#btnStart') : page.click('#btnStart'));
  await page.waitForFunction(() => __game.running && __game.player && __game.adventure);
  return { context, page, errors };
}

async function box(page, selector, viewport) {
  const result = await page.locator(selector).boundingBox();
  assert(result && result.x >= -1 && result.y >= -1 &&
    result.x + result.width <= viewport.width + 1 && result.y + result.height <= viewport.height + 1,
  `${selector} must fit within ${viewport.width}x${viewport.height}: ${JSON.stringify(result)}`);
  return result;
}

async function assertControls(page, viewport, touch, label) {
  const controls = ['#btnPause', '#btnBoost', '#btnGuideGame',
    '.ability-slot[data-slot="0"]', '.ability-slot[data-slot="1"]',
    '[data-steer="up"]', '[data-steer="left"]', '[data-steer="right"]', '[data-steer="down"]'];
  const boxes = {};
  for (const selector of controls) {
    const b = boxes[selector] = await box(page, selector, viewport);
    if (touch) assert(b.width >= 44 && b.height >= 44, `${selector} needs a 44px touch target at ${label}`);
    assert(await page.locator(selector).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return target === el || el.contains(target);
    }), `${selector} must not be covered at ${label}`);
  }
  for (let i = 0; i < controls.length; i++) for (let j = i + 1; j < controls.length; j++) {
    assert(!overlaps(boxes[controls[i]], boxes[controls[j]]),
      `${controls[i]} must not overlap ${controls[j]} at ${label}`);
  }
  const treasure = await box(page, '#chestHint', viewport);
  const steering = await box(page, '.control-hint', viewport);
  for (const selector of controls) {
    assert(!overlaps(treasure, boxes[selector]), `treasure hint must not cover ${selector} at ${label}`);
  }
  for (const selector of ['#btnBoost', '.ability-slot[data-slot="0"]', '.ability-slot[data-slot="1"]']) {
    assert(!overlaps(steering, boxes[selector]), `steering indicator must not cover ${selector} at ${label}`);
  }
  for (const selector of ['.center-score', '.hudtop', '.rank', '#boostHint']) await box(page, selector, viewport);
  const score = await page.locator('.center-score').boundingBox();
  for (const selector of ['.hudtop', '.rank']) {
    assert(!overlaps(score, await page.locator(selector).boundingBox()), `${selector} must not cover score at ${label}`);
  }
}

async function testLayouts(browser) {
  const cases = [
    ['reference', 1280, 720, false], ['desktop', 1440, 900, false],
    ['tablet', 1024, 768, true], ['small-tablet', 800, 600, true],
    ['short-desktop', 1280, 550, false], ['phone', 390, 844, true],
    ['small-phone', 320, 568, true], ['landscape', 568, 320, true],
    ['wide-landscape', 844, 390, true],
  ];
  for (const [label, width, height, touch] of cases) {
    const viewport = { width, height };
    const { context, page, errors } = await openGame(browser, { viewport, touch });
    try {
      await page.evaluate(() => {
        const g = __game;
        g.pause();
        g.adventure.items = [{ id: 'chest', x: g.player.x + 330, y: g.player.y, phase: 0 }];
        __UI.renderAdventureHud(g);
        __UI.renderLeaderboard([
          { name: 'Jelly', score: 68 }, { name: 'Zephyr', score: 53 },
          { name: 'Lucky', score: 41 }, { name: 'YOU', score: 24, you: true },
          { name: 'Bean', score: 17 },
        ]);
      });
      await page.evaluate(async () => {
        await document.fonts.load('700 20px "Fredoka Game"');
        await document.fonts.ready;
      });
      await assertControls(page, viewport, touch, `${label}, left-handed layout`);
      assert((await page.getAttribute('.ability-slot[data-slot="0"]', 'aria-label')).includes('empty'));
      assert.equal(await page.locator('#rankList .you').count(), 1);

      // Fight feedback: KO popup, directional hit flash, off-screen arrow.
      await page.evaluate(() => __UI._koPopup({ streak: 2, name: 'Jelly', score: 150 }));
      assert.equal(await page.textContent('#koMain'), 'DOUBLE KO!');
      assert.equal(await page.textContent('#koSub'), 'Jelly  +150');
      assert(await page.locator('#koPopup').isVisible(), 'the KO popup should show');
      const hit = await page.evaluate(() => {
        __UI._hitDirection('head-on', { x: __game.player.x + 400, y: __game.player.y });
        const el = document.getElementById('hitFlash');
        return {
          on: el.classList.contains('is-on'),
          angle: el.style.getPropertyValue('--hit-angle'),
        };
      });
      assert(hit.on, 'the hit flash should fire');
      assert.equal(hit.angle, '90deg', 'a rival to the right glows from the right');
      const arrow = await page.evaluate(() => {
        const g = __game;
        const rivals = g.snakes.filter((s) => !s.isPlayer && s.alive);
        let synthetic = null;
        if (!rivals.length) {
          // Adventure layouts run solo; borrow a stand-in rival for the check.
          synthetic = {
            name: 'TestRival', score: 0, lengthSegs: 1, radius: 13,
            alive: true, isPlayer: false, x: g.player.x, y: g.player.y, trail: [],
          };
          g.snakes.push(synthetic);
          rivals.push(synthetic);
        }
        const boss = g.boss;
        g.boss = null; // aim the arrow at the rival, whatever the boss is doing
        for (const r of rivals) { r.x = g.player.x + g.view * 2; r.y = g.player.y; }
        __UI.updateHud(g);
        const el = document.getElementById('offArrow');
        const shown = !el.hidden;
        const left = el.style.left;
        for (const r of rivals) { r.x = g.player.x + 60; r.y = g.player.y; }
        __UI.updateHud(g);
        const hidden = el.hidden;
        g.boss = boss;
        if (synthetic) g.snakes.splice(g.snakes.indexOf(synthetic), 1);
        return { shown, left, hidden };
      });
      assert(arrow.shown, 'an off-screen rival shows the edge arrow');
      assert(arrow.left, 'the arrow is positioned along the edge');
      assert.equal(arrow.hidden, true, 'the arrow hides once the rival is visible');
      await page.evaluate(() => {
        document.getElementById('koPopup').hidden = true;
        document.getElementById('koPopup').classList.remove('is-on');
        document.getElementById('hitFlash').classList.remove('is-on');
      });
      if (label === 'reference') {
        const expected = {
          '.hudtop': [26, 20, 260, 79], '.center-score': [564, 14, 151, 86],
          '.rank': [966, 20, 294, 170], '#steerPad': [42, 468, 197, 197],
          '.ability-deck': [490, 559, 300, 129], '#btnBoost': [1127, 544, 100, 100],
        };
        for (const [selector, values] of Object.entries(expected)) {
          const b = await page.locator(selector).boundingBox();
          [b.x, b.y, b.width, b.height].forEach((value, i) =>
            assert(Math.abs(value - values[i]) < 4, `${selector} reference anchor ${i}: ${value} vs ${values[i]}`));
        }
      }
      const originalBoost = await page.locator('#btnBoost').boundingBox();
      await page.evaluate(() => {
        __game.player.boosting = true;
        __game.player.score = 123456;
        __UI._shownScore = 123456;
        __UI.updateHud(__game);
      });
      assert.equal(await page.textContent('#boostHint'), 'BOOSTING - BURNS LENGTH');
      await settleLayout(page);
      await box(page, '#boostHint', viewport);
      assert.deepEqual(await page.locator('#btnBoost').boundingBox(), originalBoost,
        `changing boost feedback must not move the held button at ${label}`);
      await page.waitForFunction(() => {
        const number = document.querySelector('#hudScore').getBoundingClientRect();
        const plate = document.querySelector('.center-score').getBoundingClientRect();
        return number.left >= plate.left - 1 && number.right <= plate.right + 1;
      }, null, { timeout: 4000 });
      const number = await page.locator('#hudScore').boundingBox();
      const plate = await page.locator('.center-score').boundingBox();
      assert(number.x >= plate.x - 1 && number.x + number.width <= plate.x + plate.width + 1,
        `long live scores must fit at ${label}: ${JSON.stringify({ number, plate })}`);

      await page.evaluate(() => {
        __game.player.boosting = false;
        __UI.save.steerSide = 'right';
        __UI._applyControls();
        __UI.updateHud(__game);
      });
      await settleLayout(page);
      await assertControls(page, viewport, touch, `${label}, right-handed layout`);
      await page.evaluate(() => { __game.player.boosting = true; __UI.updateHud(__game); });
      await settleLayout(page);
      await box(page, '#boostHint', viewport);
      for (const side of ['left', 'right']) {
        await page.evaluate((hand) => {
          __game.player.boosting = false;
          __UI.save.controlStyle = 'joystick'; __UI.save.steerSide = hand;
          __UI._applyControls(); __UI.updateHud(__game);
        }, side);
        await settleLayout(page);
        assert(await page.locator('#steerPad').isHidden());
        const stick = await box(page, '#joystick', viewport);
        assert(stick.width >= 44 && stick.height >= 44, `joystick must have a large target at ${label}`);
        assert(await page.locator('#joystick').evaluate((el) => {
          const r = el.getBoundingClientRect();
          const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return target === el || el.contains(target);
        }), `joystick must be reachable at ${label}, ${side}`);
        for (const selector of ['#btnBoost', '#btnGuideGame', '.ability-slot[data-slot="0"]',
          '.ability-slot[data-slot="1"]', '#chestHint', '.control-hint']) {
          const other = await box(page, selector, viewport);
          assert(!overlaps(stick, other), `joystick must not cover ${selector} at ${label}, ${side}`);
        }
        for (const selector of ['#btnBoost', '#btnGuideGame', '.ability-slot[data-slot="0"]', '.ability-slot[data-slot="1"]']) {
          assert(await page.locator(selector).evaluate((el) => {
            const r = el.getBoundingClientRect();
            const target = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return target === el || el.contains(target);
          }), `${selector} must remain reachable with the joystick at ${label}, ${side}`);
        }
      }
      if (SCREENSHOTS) {
        fs.mkdirSync(SCREENSHOTS, { recursive: true });
        await page.screenshot({ path: path.join(SCREENSHOTS, `gameplay-${label}.png`) });
      }
      assert.deepEqual(errors, [], `no browser errors at ${label}`);
      console.log(`Gameplay layout: ${label}, both steering sides and boost feedback passed`);
    } finally { await context.close(); }
  }
}

async function testLiveControls(browser) {
  const { context, page, errors } = await openGame(browser, { viewport: { width: 1280, height: 720 } });
  try {
    await page.evaluate(() => {
      __game.adventure.items = [];
      __game.adventure.hazards = [];
      __game.adventure.slots[0] = 'boots';
      __UI.renderAdventureHud(__game);
    });
    assert((await page.getAttribute('.ability-slot[data-slot="0"]', 'aria-label')).includes('Wind Boots'));
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.ability-slot[data-slot="0"] span')).visibility === 'visible');
    assert(await page.locator('.ability-slot[data-slot="0"] span').isVisible());
    await page.click('.ability-slot[data-slot="0"]');
    await page.waitForFunction(() => __game.adventure.has('boots'));
    await page.click('#btnGuideGame');
    assert(await page.isVisible('#modalGuide'));
    assert(await page.evaluate(() => __game.paused));
    await page.click('#btnGuideClose');
    assert(!await page.evaluate(() => __game.paused));
    await page.focus('#canvas');
    const before = await page.evaluate(() => ({ x: __game.player.x, y: __game.player.y }));
    await page.keyboard.down('ArrowDown');
    await page.waitForFunction(() => Math.abs(__game.player.targetAngle - Math.PI / 2) < .01);
    await page.waitForTimeout(350);
    await page.keyboard.up('ArrowDown');
    const after = await page.evaluate(() => ({ x: __game.player.x, y: __game.player.y }));
    assert(after.y > before.y + 10, 'real keyboard input must move the player');
    const boost = await page.locator('#btnBoost').boundingBox();
    await page.mouse.move(boost.x + boost.width / 2, boost.y + boost.height / 2);
    await page.mouse.down();
    // Wait for the full feedback loop: the flag and the hint text update on
    // the following frame, so polling only the flag can read a stale label.
    await page.waitForFunction(() => __game.player.boosting &&
      document.getElementById('boostHint').textContent === 'BOOSTING - BURNS LENGTH');
    assert.equal(await page.textContent('#boostHint'), 'BOOSTING - BURNS LENGTH');
    await page.mouse.up();
    await page.waitForFunction(() => !__game.player.boosting);
    await page.click('#btnPause');
    assert(await page.isVisible('#modalPause'));
    await page.click('#btnResume');
    assert(!await page.evaluate(() => __game.paused));
    assert.deepEqual(errors, []);
    console.log('Gameplay controls: real steering, boost, skill, guide and pause passed');
  } finally { await context.close(); }
}

async function testPickupFeedback(browser) {
  const { context, page, errors } = await openGame(browser, {
    viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference',
  });
  try {
    const result = await page.evaluate(() => {
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf);
      g.adventure.items = []; g.adventure.hazards = []; g.foods = [];
      g.player.speedBase = 0; g.player.spawnGuard = 120;
      Effects.clear();
      const p = g.player;
      const before = { score: p.score, length: p.lengthSegs };
      g.foods = [{ x: p.x, y: p.y, r: 6, value: 1, score: 3, glow: 0 }];
      g._eatFood();
      const food = {
        scoreDelta: p.score - before.score, lengthDelta: p.lengthSegs - before.length,
        types: Effects.parts.map((part) => part.type), flash: Effects.flash, shake: Effects._shake,
        snakeFlash: p.eatFlash, snakeBurst: p.eatBurst,
      };
      Effects.clear();
      const beforeCoins = g.adventure.coins;
      g.adventure.spawnTimer = 100; g.adventure.chestTimer = 100;
      g.adventure.items = [{ id: 'coin', x: p.x, y: p.y, life: 30, phase: 0 }];
      g.adventure.update(0);
      const item = {
        coinDelta: g.adventure.coins - beforeCoins,
        types: Effects.parts.map((part) => part.type), flash: Effects.flash, shake: Effects._shake,
        snakeFlash: p.eatFlash, snakeBurst: p.eatBurst,
      };
      g._draw();
      return { food, item, expectedFoodShake: g.lowQuality ? 2 : 4 };
    });
    assert.equal(result.food.scoreDelta, 3, 'food still awards the same score');
    assert.equal(result.food.lengthDelta, 1, 'food still awards the same growth');
    assert(result.food.types.includes('ring') && result.food.types.includes('starburst') &&
      result.food.types.includes('text'), 'food has a visible pickup burst and score label');
    assert(result.food.flash > 0 && result.food.snakeFlash > 0 && result.food.snakeBurst > 0,
      'food flashes the screen and snake');
    assert.equal(result.food.shake, result.expectedFoodShake,
      'shared particles do not double the established food shake');
    assert.equal(result.item.coinDelta, 5, 'item pickup keeps its existing reward');
    assert(result.item.types.filter((type) => type === 'ring').length >= 3 &&
      result.item.types.includes('starburst') && result.item.types.includes('text'),
    'adventure items have a triple-ring starburst and label');
    assert(result.item.flash > 0 && result.item.snakeFlash > 0 && result.item.snakeBurst > 0,
      'adventure items have stronger screen and snake feedback');
    assert(result.item.shake > result.food.shake, 'adventure items have a stronger deliberate shake');
    assert.deepEqual(errors, []);
    console.log('Gameplay pickups: food rules, item rewards and layered visual feedback passed');
  } finally { await context.close(); }
}

async function testReducedMotionFeedback(browser) {
  const { context, page, errors } = await openGame(browser, { viewport: { width: 1280, height: 720 } });
  try {
    const result = await page.evaluate(() => {
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf);
      Effects.clear(); Effects.setLite(true);
      Effects.pickupBurst(g.player.x, g.player.y, '#ffffff', { big: true });
      const flash = Effects.flash;
      Effects.addShake(12);
      const shake = Effects._shake;
      let vibration = null;
      navigator.vibrate = (pattern) => { vibration = pattern; };
      Effects.haptic([20, 30, 40]);
      return { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, flash, shake, vibration };
    });
    assert.equal(result.reduced, true);
    assert.equal(result.flash, 0, 'reduced motion suppresses screen flashes');
    assert.equal(result.shake, 0, 'reduced motion suppresses screen shake');
    assert.equal(result.vibration, 20, 'lite mode keeps only a short haptic tap');
    assert.deepEqual(errors, []);
    console.log('Gameplay accessibility: reduced motion and lite haptics passed');
  } finally { await context.close(); }
}

async function testLiveRenderer(browser) {
  const { context, page, errors } = await openGame(browser, { viewport: { width: 1280, height: 720 } });
  try {
    const result = await page.evaluate(() => {
      const g = __game;
      g.pause(); cancelAnimationFrame(g.raf); Effects.clear();
      g.adventure = null; g.world.adventure = null; g.foods = [];
      g.cam.x = 2100; g.cam.y = 2100; g.view = g._cameraView(30);
      const p = g.player;
      p.x = 2100; p.y = 2100; p.angle = 0; p.spawnGuard = 0; p.lengthSegs = 30;
      p.trail = Array.from({ length: 30 }, (_, i) => ({ x: p.x - i * 9, y: p.y }));
      const rival = new Snake(1950, 1970, 0, { name: 'Rival', skin: 'pink-cat', lengthSegs: 24 });
      rival.spawnGuard = 0;
      rival.trail = Array.from({ length: 24 }, (_, i) => ({ x: rival.x - i * 9, y: rival.y }));
      g.snakes = [p, rival];
      const ctx = g.ctx, original = ctx.drawImage;
      let draws = [];
      ctx.drawImage = function (image, ...args) {
        if (image && image.src) {
          const transform = this.getTransform();
          draws.push({ src: image.src, x: transform.e, y: transform.f });
        }
        return original.call(this, image, ...args);
      };
      const render = () => { draws = []; g._draw(); return draws.slice(); };
      const first = render();
      const head1 = first.find((d) => d.src.includes('adventure-blue-head.webp'));
      p.x += 60;
      const second = render();
      const head2 = second.find((d) => d.src.includes('adventure-blue-head.webp'));
      p.skin = 'tiger';
      const equipped = render();
      g.online = true;
      const online = render();
      g.online = false; g.snakes = [];
      const a = render();
      const pixels1 = Array.from(ctx.getImageData(0, 0, 600, 320).data);
      g.cam.x += 180; g.cam.y += 180;
      const afterCamera = render();
      const pixels2 = Array.from(ctx.getImageData(0, 0, 600, 320).data);
      g.region = REGIONS.find((r) => r.id === 'neon-city');
      g.activeZone = null; g.activeLevel = null; g.explorationRun = null; g.explorationChests = [];
      const otherWorld = render();
      ctx.drawImage = original;
      return {
        head1, head2,
        first: first.map((d) => d.src), equipped: equipped.map((d) => d.src),
        online: online.map((d) => d.src), otherWorld: otherWorld.map((d) => d.src),
        afterCamera: afterCamera.map((d) => d.src),
        floorChanged: pixels1.some((value, i) => value !== pixels2[i]),
        usedFloor: a.some((d) => d.src.includes('adventure-meadow-frame.webp')),
        manifest: Object.values(Sprites.manifest()),
      };
    });
    const has = (array, name) => array.some((src) => src.includes(name));
    assert(result.head1 && result.head2 && result.head2.x > result.head1.x + 30,
      'the illustrated player head must move with the real snake');
    assert(has(result.first, 'adventure-blue-body.webp') && has(result.first, 'adventure-rival-pink-head.webp'),
      'real player and solo AI must use independently drawn reference-art parts');
    assert(result.first.findIndex((src) => src.includes('18-extra-jungle-temple.webp')) >= 0 &&
      result.first.findIndex((src) => src.includes('18-extra-jungle-temple.webp')) <
      result.first.findIndex((src) => src.includes('adventure-blue-head.webp')),
    'the painted backdrop must be behind live snakes');
    assert(has(result.equipped, 'assets/skins/tiger-head.png'), 'equipped non-blue skins must remain real');
    assert(has(result.online, 'assets/skins/pink-cat-head.png') && !has(result.online, 'adventure-rival-pink-head.webp'),
      'online opponents must retain their actual chosen skins');
    assert(result.floorChanged, 'the painted backdrop must shift with the world camera');
    assert(has(result.afterCamera, 'extra-jungle-temple.webp') && !has(result.afterCamera, 'adventure-meadow-frame.webp'),
      'the sharp current-zone painting replaces the old translucent floor and frame');
    assert(!result.usedFloor, 'the old meadow frame must not overlay the concept painting');
    assert(has(result.otherWorld, '03-sky-aurora-palace.webp') && !has(result.otherWorld, 'adventure-meadow-frame.webp'),
      'other unlocked worlds must retain their own painted backdrops');
    assert(!result.manifest.some((src) => src.includes('adventure-gameplay-render')),
      'the complete reference image must never replace live gameplay');
    assert.deepEqual(errors, []);
    console.log('Gameplay rendering: live trail, world-space floor, layered trim, skins and regions passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testLayouts(browser);
    await testLiveControls(browser);
    await testPickupFeedback(browser);
    await testReducedMotionFeedback(browser);
    await testLiveRenderer(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
