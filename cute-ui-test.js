/* Storybook UI: real controls, wall settlement, saved results and responsive layouts. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.CUTE_SCREENSHOTS_DIR;
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

async function ready(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
  if (await page.locator('#page-login.active').count()) await page.click('#btnGuestContinue');
}

async function visibleControl(page, selector, viewport, minSize = 0) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1 && box.width >= minSize && box.height >= minSize,
  `${selector} should be reachable at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  const hit = await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  });
  assert(hit, `${selector} should not be covered by another control`);
  return box;
}

async function screenshot(page, label, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `${label}-${name}.png`) });
}

async function assertHomeMotionArt(page, label) {
  const result = await page.evaluate(async () => {
    const mascot = document.querySelector('.mascot-motion');
    const img = mascot.querySelector('.hero-mascot');
    const svg = mascot.querySelector('.mascot-expression');
    const eyes = [...svg.querySelectorAll('.mascot-eyelid')];
    const flowers = [...document.querySelectorAll('.flower-friend')];
    const butterfly = document.querySelector('.butterfly-flight');
    const eyeSourcesLoaded = await Promise.all(eyes.map(async (eye) => {
      const image = new Image();
      image.src = eye.getAttribute('href');
      try { await image.decode(); return image.naturalWidth > 0; } catch (e) { return false; }
    }));
    // Temporarily remove the shared sway to compare the SVG viewBox to the
    // image's object-fit content, including letterboxing at each viewport.
    const transform = mascot.style.getPropertyValue('transform');
    const priority = mascot.style.getPropertyPriority('transform');
    mascot.style.setProperty('transform', 'none', 'important');
    // Also flatten the decorative 2.5D depth for this measurement:
    // getScreenCTM and getBoundingClientRect flatten perspective differently,
    // and the check is about the art itself, not the scene tilt.
    const page = document.querySelector('#page-home');
    const stage = page.querySelector('.home-stage');
    const heroArt = page.querySelector('.hero-art');
    const savedDepth = [[page, 'perspective'], [stage, 'transform'], [heroArt, 'transform']]
      .map(([el, prop]) => [el, prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]);
    page.style.setProperty('perspective', 'none', 'important');
    stage.style.setProperty('transform', 'none', 'important');
    heroArt.style.setProperty('transform', 'none', 'important');
    const rect = img.getBoundingClientRect();
    const scale = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
    const left = rect.left + (rect.width - img.naturalWidth * scale) / 2;
    const top = rect.top + (rect.height - img.naturalHeight * scale) / 2;
    const matrix = svg.getScreenCTM();
    const errors = eyes.flatMap((eye) => {
      const x = Number(eye.getAttribute('x')), y = Number(eye.getAttribute('y'));
      const w = Number(eye.getAttribute('width')), h = Number(eye.getAttribute('height'));
      return [[x, y], [x + w, y + h]].map(([px, py]) => {
        const point = new DOMPoint(px, py).matrixTransform(matrix);
        return Math.max(Math.abs(point.x - left - px * scale), Math.abs(point.y - top - py * scale));
      });
    });
    if (transform) mascot.style.setProperty('transform', transform, priority);
    else mascot.style.removeProperty('transform');
    for (const [el, prop, value, prio] of savedDepth) {
      if (value) el.style.setProperty(prop, value, prio);
      else el.style.removeProperty(prop);
    }
    return {
      eyeSourcesLoaded,
      eyeBoxes: eyes.map((eye) => ['x', 'y', 'width', 'height'].map((name) => Number(eye.getAttribute(name)))),
      maxAlignmentError: Math.max(...errors),
      flowersLoaded: flowers.length === 2 && flowers.every((flower) => flower.complete && flower.naturalWidth > 0),
      decorative: [mascot, ...flowers, butterfly].every((item) => item.closest('[aria-hidden="true"]')),
      clickThrough: [mascot, ...flowers, butterfly].every((item) => getComputedStyle(item).pointerEvents === 'none'),
    };
  });
  assert.deepEqual(result.eyeSourcesLoaded, [true, true], `both eyelid assets should decode at ${label}`);
  assert.deepEqual(result.eyeBoxes, [[461, 240, 169, 177], [694, 196, 143, 165]]);
  assert(result.maxAlignmentError < 0.5, `eyelids must align with the contained mascot at ${label}`);
  assert(result.flowersLoaded && result.decorative && result.clickThrough,
    `animated creatures should load, remain decorative and not intercept controls at ${label}`);
}

async function testSoloFlow(browser, { label, viewport, touch, changeSkin = false }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await context.addInitScript(({ changeSkin }) => {
    if (!sessionStorage.getItem('cute-seeded')) {
      sessionStorage.setItem('cute-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({
        best: 120, coins: 275, playerName: 'Explorer', tutorialSeen: true,
        // Wall-death rewards and pickup timing are asserted on the 2D path.
        adventure3d: false,
        bought: ['blue-snake', 'tiger'], skin: changeSkin ? 'blue-snake' : 'tiger',
      }));
    }
    Date.now = () => Date.UTC(2026, 0, 7, 12); // Wednesday; deterministic local rewards
  }, { changeSkin });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  try {
    await ready(page);
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    assert.equal(await page.textContent('#homePlayer'), 'Explorer');
    assert.equal(await page.textContent('#homeBest'), '120');
    assert.equal(await page.textContent('#homeRegion'), 'Sunny Meadow');
    const initialSkin = changeSkin ? 'Blue Snake' : 'Tiger';
    assert.equal(await page.textContent('#homeSkin'), initialSkin);
    assert.equal(await page.getAttribute('#heroCanvas', 'aria-label'), `Equipped skin preview: ${initialSkin}`);
    const [brand, headerActions] = await Promise.all([
      page.locator('.home-header .brand').boundingBox(), page.locator('.home-header-actions').boundingBox(),
    ]);
    assert(!overlap(brand, headerActions), `the brand must not run under the wallet at ${label}`);
    const art = await page.evaluate(async () => {
      const response = await fetch('assets/cute/home-meadow.webp');
      const images = [...document.querySelectorAll('#page-home .brand img, #page-home .hero-mascot, #modalPause img, #modalEnd img')];
      return {
        background: response.ok && getComputedStyle(document.querySelector('#page-home')).backgroundImage.includes('home-meadow.webp'),
        imagesLoaded: images.length === 4 && images.every((image) => image.complete && image.naturalWidth > 0),
        decorativeMascot: document.querySelector('.hero-mascot').closest('.hero-art').getAttribute('aria-hidden') === 'true',
        logoName: document.querySelector('.brand img').alt,
        navColors: new Set([...document.querySelectorAll('.home-nav-button')].map((button) => getComputedStyle(button).backgroundImage)).size,
        clippedInfo: ['homePlayer', 'homeRegion', 'homeBest'].filter((id) => {
          const el = document.getElementById(id);
          return el.scrollWidth > el.clientWidth + 1;
        }),
      };
    });
    assert(art.background && art.imagesLoaded, 'approved home art and modal decorations should load');
    assert(art.decorativeMascot, 'the storybook mascot must not be presented as the equipped game skin');
    assert.equal(art.logoName, 'Snake: Evolution Adventure');
    assert.equal(art.navColors, 6, 'home navigation should retain the six reference colors');
    assert.deepEqual(art.clippedInfo, [], `normal player information should remain readable at ${label}`);
    await assertHomeMotionArt(page, label);
    const ambient = await page.evaluate(() => {
      const canvas = document.querySelector('#homeAmbient');
      if (!canvas) return null;
      const style = getComputedStyle(canvas);
      return {
        decorative: canvas.getAttribute('aria-hidden') === 'true',
        passThrough: style.pointerEvents === 'none',
        visible: canvas.clientWidth > 0 && canvas.clientHeight > 0,
      };
    });
    assert(ambient, 'home must keep its ambient depth canvas');
    assert(ambient.decorative, 'ambient canvas must stay decorative');
    assert(ambient.passThrough, 'ambient canvas must not intercept input');
    assert(ambient.visible, 'ambient canvas must fill the art stage');
    if (viewport.height > viewport.width) {
      const [copy, mascotArea] = await Promise.all([
        page.locator('.home-copy').boundingBox(), page.locator('.hero-art').boundingBox(),
      ]);
      assert(copy.y + copy.height <= mascotArea.y + 1, `home copy must not overlap the mascot at ${label}`);
    }

    // Every genuine home entry remains reachable, including below the fold on portrait phones.
    for (const selector of ['#btnStart', '#btnOnline', '#btnPrivate', '#btnQuests',
      '.home-nav [data-page="regions"]', '.home-nav [data-page="shop"]', '#btnSeason',
      '.home-nav [data-page="stats"]', '.home-nav [data-page="settings"]', '#btnGuideHome',
      '#btnReturnGoal', '#btnUnlockPreview']) {
      await visibleControl(page, selector, viewport);
    }
    if (changeSkin) {
      await activate('#btnQuests');
      await page.evaluate(() => __UI.toast('Mission feedback'));
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#toast')).zIndex), '20',
        'mission feedback must remain above its dialog');
      await activate('#btnQuestsClose');
      await page.waitForSelector('#toast:not(.show)', { timeout: 5000 });
      await activate('#page-home .home-actions [data-page="shop"]');
      await activate('[data-preview-skin="tiger"]');
      await activate('#skinAction');
      if (await page.locator('#modalConfirm.show').count()) await activate('#btnConfirmOk');
      await activate('#page-shop [data-page="home"]');
      assert.equal(await page.textContent('#homeSkin'), 'Tiger');
      assert.equal(await page.getAttribute('#heroCanvas', 'aria-label'), 'Equipped skin preview: Tiger');
      assert.equal(await page.evaluate(() => __UI.save.skin), 'tiger');
    }
    await page.evaluate(() => {
      window.__previewSkins = [];
      const original = Sprites.drawPreview;
      Sprites.drawPreview = function (canvas, skin, time) {
        if (canvas && canvas.id === 'heroCanvas') window.__previewSkins.push(skin);
        return original.call(this, canvas, skin, time);
      };
    });
    await page.waitForFunction(() => window.__previewSkins.includes('tiger'));
    assert(await page.evaluate(() => {
      const c = document.querySelector('#heroCanvas');
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((value, i) => i % 4 === 3 && value);
    }), 'home must render the actual equipped snake, not a static mascot');
    const skinBadge = page.locator('.hero-skin-label');
    if (await skinBadge.isVisible()) {
      const [badge, region] = await Promise.all([skinBadge.boundingBox(), page.locator('.home-region').boundingBox()]);
      assert(!overlap(badge, region), `skin label and local player information must not overlap at ${label}: ${JSON.stringify({ badge, region })}`);
    }
    await page.evaluate(() => { document.querySelector('#page-home').scrollTop = 0; });
    await screenshot(page, label, 'home');

    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert.equal(await page.evaluate(() => __game.player.skin), 'tiger');
    assert(await page.isVisible('#adventureHud'));
    const boxes = {};
    for (const selector of ['#btnPause', '.hudtop', '.center-score', '.rank', '#btnBoost', '#steerPad', '.ability-slot[data-slot="0"]']) {
      boxes[selector] = await page.locator(selector).boundingBox();
      const b = boxes[selector];
      assert(b && b.x >= -1 && b.y >= -1 && b.x + b.width <= viewport.width + 1 && b.y + b.height <= viewport.height + 1,
        `${selector} should fit at ${label}: ${JSON.stringify(b)}`);
    }
    for (const [a, b] of [['.hudtop', '.center-score'], ['.rank', '.center-score'],
      ['#steerPad', '#btnBoost'], ['#steerPad', '.ability-slot[data-slot="0"]'],
      ['#btnBoost', '.ability-slot[data-slot="0"]']]) {
      assert(!overlap(boxes[a], boxes[b]), `${a} must not cover ${b} at ${label}`);
    }
    const longScore = await page.evaluate(() => {
      const g = __game, previousScore = g.player.score, previousShown = __UI._shownScore;
      g.player.score = 123456; __UI._shownScore = 123456; __UI.updateHud(g);
      const rect = (selector) => {
        const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
        return { x, y, width, height };
      };
      const result = { number: rect('#hudScore'), plate: rect('.center-score'),
        metrics: rect('.hudtop'), rank: rect('.rank'), text: document.querySelector('#hudScore').textContent };
      g.player.score = previousScore; __UI._shownScore = previousShown;
      return result;
    });
    assert.equal(longScore.text, '123456');
    assert(longScore.number.x >= longScore.plate.x &&
      longScore.number.x + longScore.number.width <= longScore.plate.x + longScore.plate.width,
    `large scores must fit their plate at ${label}`);
    assert(!overlap(longScore.plate, longScore.metrics) && !overlap(longScore.plate, longScore.rank),
      `large scores must not cover other HUD data at ${label}`);
    if (touch) {
      assert(boxes['#btnPause'].width >= 44 && boxes['#btnBoost'].width >= 44);
      const arrow = await page.locator('[data-steer="down"]').boundingBox();
      assert(arrow.width >= 44 && arrow.height >= 44, 'touch arrows need an adequate target');
      const chest = page.locator('#chestHint');
      if (await chest.isVisible()) {
        const hintBox = await chest.boundingBox();
        for (const direction of ['up', 'down', 'left', 'right']) {
          const arrowBox = await page.locator(`[data-steer="${direction}"]`).boundingBox();
          assert(!overlap(arrowBox, hintBox), `treasure hint must not cover ${direction} at ${label}`);
        }
      }
      await activate('[data-steer="down"]');
      assert.equal(await page.evaluate(() => __game.steerMode), 'pad');
      assert(Math.abs(await page.evaluate(() => __game.player.targetAngle) - Math.PI / 2) < 0.01);
    }
    await screenshot(page, label, 'game');

    await activate('#btnPause');
    assert(await page.isVisible('#modalPause'));
    assert.equal(await page.evaluate(() => __game.paused), true);
    assert((await page.textContent('#pauseMessage')).includes(touch ? 'on-screen controls' : 'arrow keys'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnResume');
    const elapsed = await page.evaluate(() => __game.elapsed);
    await page.waitForTimeout(180);
    assert.equal(await page.evaluate(() => __game.elapsed), elapsed, 'solo time must stop in pause');
    await visibleControl(page, '#btnResume', viewport, touch && viewport.height > 500 ? 40 : 0);
    await visibleControl(page, '#btnQuit', viewport, touch && viewport.height > 500 ? 40 : 0);
    if (!touch) {
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnQuit');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnResume');
    }
    await screenshot(page, label, 'pause');
    if (touch) await activate('#btnResume');
    else await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => __game.paused), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
    await activate('#btnPause');
    await activate('#btnQuit');
    assert(await page.isVisible('#page-home'));
    assert.equal(await page.evaluate(() => __game.running), false);
    assert.equal(await page.evaluate(() => __UI.save.games), 0, 'quitting is not a completed run');

    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    // Put the live player just inside the boundary, facing outward. The ordinary
    // game loop and collision logic must produce the death and the result.
    await page.evaluate(() => {
      const g = __game, p = g.player;
      p.score = 137; p.x = g.world.size - 35; p.y = g.world.size / 2;
      p.angle = 0; p.targetAngle = 0; p.spawnGuard = 0; p.up.shield = 0;
      g.steerMode = 'hold'; g._pointerActive = false; g.adventure.effects = {};
    });
    await page.waitForSelector('#modalEnd.show', { timeout: 8000 });
    const settled = await page.evaluate(() => ({
      reason: __game._deathSummary.reason, history: __UI.save.history[0],
      coins: __UI.save.coins, games: __UI.save.games, best: __UI.save.best,
    }));
    assert.equal(settled.reason, 'wall');
    assert.equal(settled.history.score, 137);
    assert.equal(settled.history.mode, 'solo');
    assert.equal(settled.history.reward, 13);
    assert.equal(settled.coins, 288);
    assert.equal(settled.games, 1);
    assert.equal(settled.best, 137);
    // The results score counts up from zero; wait for it to settle.
    await page.waitForFunction(
      () => document.getElementById('endScore').textContent === '137',
      null, { timeout: 3000 },
    );
    assert.equal(await page.textContent('#endScore'), '137');
    assert.equal(await page.textContent('#endMode'), 'SOLO ARENA');
    assert((await page.textContent('#endStats')).includes('+13 COINS'));
    for (const selector of ['#btnRestart', '#btnShare', '#btnHome']) await visibleControl(page, selector, viewport);
    if (!touch) {
      assert.equal(await page.evaluate(() => document.activeElement.id), 'modalEnd');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnHome');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnRestart');
    }
    await screenshot(page, label, 'result');
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { configurable: true, value: async (result) => { window.__cuteShared = result; } });
    });
    await activate('#btnShare');
    assert((await page.evaluate(() => window.__cuteShared.text)).includes('scored 137'));
    assert(await page.isVisible('#modalEnd'));
    if (touch) await activate('#btnRestart');
    else { await page.focus('#modalEnd'); await page.keyboard.press('r'); }
    await page.waitForFunction(() => __game.running && __game.player.alive && !document.querySelector('#modalEnd.show'));
    assert.equal(await page.evaluate(() => __game.player.skin), 'tiger');
    await page.evaluate(() => {
      const g = __game, p = g.player;
      p.score = 41; p.x = g.world.size - 35; p.y = g.world.size / 2;
      p.angle = 0; p.targetAngle = 0; p.spawnGuard = 0; p.up.shield = 0;
      g.steerMode = 'hold'; g._pointerActive = false; g.adventure.effects = {};
    });
    await page.waitForSelector('#modalEnd.show', { timeout: 8000 });
    await activate('#btnHome');
    assert.equal(await page.textContent('#homeBest'), '137');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnStart');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => __UI && __UI.save && Sprites.ready);
    const persisted = await page.evaluate(() => ({ games: __UI.save.games, coins: __UI.save.coins,
      best: __UI.save.best, skin: __UI.save.skin, scores: __UI.save.history.slice(0, 2).map((item) => item.score) }));
    assert.deepEqual(persisted, { games: 2, coins: 298, best: 137, skin: 'tiger', scores: [41, 137] });
    assert.deepEqual(errors, []);
    console.log(`Storybook solo: ${label} controls, real wall deaths, sharing, restart and persisted results passed`);
  } finally { await context.close(); }
}

async function testHomeMotion(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('motion-seeded')) {
      sessionStorage.setItem('motion-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({
        tutorialSeen: true, bought: ['blue-snake', 'tiger'], skin: 'blue-snake', perf: false,
      }));
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const trackDraws = () => {
    window.__motionDraws = [];
    const original = Sprites.drawPreview;
    Sprites.drawPreview = function (canvas, skin, phase) {
      window.__motionDraws.push({ id: canvas?.id, skin, phase });
      return original.call(this, canvas, skin, phase);
    };
  };
  try {
    await ready(page);
    const names = await page.evaluate(() => Object.fromEntries([
      '.mascot-motion', '.mascot-eyelid', '.flower-friend-left', '.butterfly-flight', '.butterfly-wing-left',
    ].map((selector) => [selector, getComputedStyle(document.querySelector(selector)).animationName])));
    assert.deepEqual(Object.values(names), [
      'home-breathe', 'home-blink', 'home-flower-sway', 'home-butterfly-flight', 'home-butterfly-wing',
    ]);
    const started = await page.evaluate(() => document.querySelector('.mascot-motion').getAnimations()[0].currentTime);
    await page.waitForFunction((previous) => document.querySelector('.mascot-motion').getAnimations()[0]?.currentTime > previous + 80,
      started, { timeout: 4000 });
    const samples = await page.evaluate(() => [
      ['.mascot-motion', 0, 2200], ['.flower-friend-left', 0, 2300],
      ['.butterfly-flight', 0, 2400], ['.butterfly-wing-left', 0, 750],
    ].map(([selector, from, to]) => {
      const el = document.querySelector(selector), animation = el.getAnimations()[0];
      animation.pause(); animation.currentTime = from;
      const first = getComputedStyle(el).transform;
      animation.currentTime = to;
      return { selector, first, second: getComputedStyle(el).transform };
    }));
    for (const sample of samples) assert.notEqual(sample.first, sample.second, `${sample.selector} should actually move`);
    const openBlink = await page.evaluate(() => {
      const eyes = [...document.querySelectorAll('.mascot-eyelid')];
      for (const eye of eyes) {
        const animation = eye.getAnimations()[0];
        animation.currentTime = 950; animation.play();
      }
      return getComputedStyle(eyes[0]).clipPath;
    });
    await page.waitForFunction((open) => [...document.querySelectorAll('.mascot-eyelid')]
      .every((eye) => getComputedStyle(eye).clipPath !== open), openBlink, { timeout: 8500 });

    // Freeze the same illustration in its open and fully closed poses. A
    // screenshot difference verifies that the SVG eyelid assets are rendered,
    // not merely present in the DOM or declared in a stylesheet.
    const setEyes = (time) => {
      for (const eye of document.querySelectorAll('.mascot-eyelid')) {
        const animation = eye.getAnimations()[0];
        animation.pause(); animation.currentTime = time;
      }
      return [...document.querySelectorAll('.mascot-eyelid')].map((eye) => getComputedStyle(eye).clipPath);
    };
    const openPaths = await page.evaluate(setEyes, 0);
    const openImage = await page.locator('.hero-art').screenshot();
    const closedPaths = await page.evaluate(setEyes, 1120);
    const closedImage = await page.locator('.hero-art').screenshot();
    assert.equal(openPaths[0], openPaths[1]);
    assert.equal(closedPaths[0], closedPaths[1]);
    assert.notEqual(openPaths[0], closedPaths[0], 'both eyes should close together');
    assert(!openImage.equals(closedImage), 'the closed eyelids should visibly change the mascot');

    await page.evaluate(trackDraws);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => [...document.querySelectorAll('#page-home .home-animated')]
      .every((el) => getComputedStyle(el).animationName === 'none'));
    await page.waitForFunction(() => __motionDraws.some((draw) => draw.id === 'heroCanvas' && draw.phase === 0));
    await page.evaluate(() => { __motionDraws.length = 0; });
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => __motionDraws.length), 0, 'reduced motion should not repeatedly repaint a still preview');

    // A still preview must still update when the real equipped skin changes.
    await page.click('#page-home .home-actions [data-page="shop"]');
    await page.click('[data-preview-skin="tiger"]');
    await page.click('#skinAction');
    if (await page.locator('#modalConfirm.show').count()) await page.click('#btnConfirmOk');
    await page.click('#page-shop [data-page="home"]');
    assert.equal(await page.textContent('#homeSkin'), 'Tiger');
    assert.equal(await page.getAttribute('#heroCanvas', 'aria-label'), 'Equipped skin preview: Tiger');
    const stillDraw = await page.evaluate(() => __motionDraws.filter((draw) => draw.id === 'heroCanvas').at(-1));
    assert.deepEqual(stillDraw, { id: 'heroCanvas', skin: 'tiger', phase: 0 });
    assert(await page.evaluate(() => {
      const canvas = document.querySelector('#heroCanvas');
      return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((value, i) => i % 4 === 3 && value);
    }), 'the reduced-motion preview should still render the equipped skin');

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.mascot-motion')).animationName === 'home-breathe' &&
      __motionDraws.some((draw) => draw.id === 'heroCanvas' && draw.phase > 0));
    await page.click('#page-home .home-actions [data-page="settings"]');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.mascot-motion')).animationPlayState), 'paused',
      'home motion should pause while another page is active');
    await page.evaluate(() => { __motionDraws.length = 0; });
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => __motionDraws.length), 0, 'inactive previews should not keep repainting');
    await page.click('#perfToggle');
    assert.equal(await page.getAttribute('#perfToggle', 'aria-pressed'), 'true');
    await page.click('#page-settings [data-page="home"]');
    assert(await page.evaluate(() => document.querySelector('#page-home').classList.contains('home-motion-off')));
    assert(await page.evaluate(() => [...document.querySelectorAll('#page-home .home-animated')]
      .every((el) => getComputedStyle(el).animationName === 'none')));
    await page.evaluate(() => { __motionDraws.length = 0; });
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => __motionDraws.length), 0, 'performance mode should leave the preview still');
    await page.click('#page-home .home-actions [data-page="shop"]');
    await page.click('[data-preview-skin="blue-snake"]');
    await page.click('#skinAction');
    await page.click('#page-shop [data-page="home"]');
    assert.equal(await page.textContent('#homeSkin'), 'Blue Snake');
    const perfDraw = await page.evaluate(() => __motionDraws.filter((draw) => draw.id === 'heroCanvas').at(-1));
    assert.deepEqual(perfDraw, { id: 'heroCanvas', skin: 'blue-snake', phase: 0 },
      'equipping must update the still performance-mode preview');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => __UI && __UI.save && Sprites.ready);
    assert.equal(await page.evaluate(() => __UI.save.perf), true, 'performance mode should survive a reload');
    assert.equal(await page.textContent('#homeSkin'), 'Blue Snake');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.mascot-motion')).animationName), 'none');
    assert(await page.evaluate(() => {
      const c = document.querySelector('#heroCanvas');
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((value, i) => i % 4 === 3 && value);
    }), 'the saved performance setting must still draw the actual skin on reload');
    await page.evaluate(trackDraws);
    await page.click('#page-home .home-actions [data-page="settings"]');
    await page.click('#perfToggle');
    assert.equal(await page.getAttribute('#perfToggle', 'aria-pressed'), 'false');
    await page.click('#page-settings [data-page="home"]');
    await page.waitForFunction(() => document.querySelector('.mascot-motion').getAnimations()[0]?.currentTime > 100);

    const paused = await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      __motionDraws.length = 0;
      const el = document.querySelector('.mascot-motion');
      return { state: getComputedStyle(el).animationPlayState, time: el.getAnimations()[0].currentTime,
        marked: document.querySelector('#page-home').classList.contains('home-motion-paused') };
    });
    assert(paused.marked && paused.state === 'paused', 'hidden tabs should pause decorative motion');
    // The browser can commit the pause on its next frame; compare two later samples.
    await page.waitForTimeout(80);
    const settled = await page.evaluate(() => document.querySelector('.mascot-motion').getAnimations()[0].currentTime);
    await page.waitForTimeout(200);
    const hidden = await page.evaluate(() => ({
      time: document.querySelector('.mascot-motion').getAnimations()[0].currentTime, draws: __motionDraws.length,
    }));
    assert(Math.abs(hidden.time - settled) < 1 && hidden.draws === 0,
      `hidden tabs should not advance motion or repaint previews: ${JSON.stringify({ paused, settled, hidden })}`);
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForFunction((previous) => document.querySelector('.mascot-motion').getAnimations()[0]?.currentTime > previous + 80,
      settled, { timeout: 4000 });
    await page.waitForFunction(() => __motionDraws.some((draw) => draw.id === 'heroCanvas' && draw.phase > 0));
    assert.deepEqual(errors, []);
    console.log('Home motion: aligned blinking, breathing, flowers, butterfly, reduced motion, performance and visibility passed');
  } finally { await context.close(); }

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  try {
    await ready(reducedPage);
    assert(await reducedPage.evaluate(() => [...document.querySelectorAll('#page-home .home-animated')]
      .every((el) => getComputedStyle(el).animationName === 'none')),
    'a reduced-motion preference present on first load should disable home animation');
    await assertHomeMotionArt(reducedPage, 'reduced-motion phone');
  } finally { await reducedContext.close(); }
}

async function testOnlinePause(browser, { label, viewport, touch }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  try {
    await ready(page);
    await page.evaluate(() => { __UI.save.tutorialSeen = true; __UI.persist(); });
    await activate('#btnOnline');
    await page.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf,
      null, { timeout: 12000 });
    assert(await page.isHidden('#adventureHud'), 'classic online must not advertise solo-only skills');
    await activate('#btnPause');
    assert((await page.textContent('#pauseMessage')).includes('online match continues'));
    const previous = await page.evaluate(() => __online._snaps.at(-1).t);
    await page.waitForFunction((t) => __online._snaps.at(-1)?.t > t, previous, { timeout: 4000 });
    assert(await page.isVisible('#modalPause'));
    await visibleControl(page, '#btnResume', viewport);
    await visibleControl(page, '#btnQuit', viewport);
    const [dialog, message] = await Promise.all([
      page.locator('#modalPause .dialog').boundingBox(), page.locator('#pauseMessage').boundingBox(),
    ]);
    assert(message.y >= dialog.y && message.y + message.height <= dialog.y + dialog.height,
      'the online pause warning must remain readable');
    await page.evaluate(() => __UI.toast('Connection lost - reconnecting...'));
    const toast = await page.locator('#toast').boundingBox();
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#toast')).zIndex), '20');
    assert(!overlap(toast, dialog), `connection feedback must remain visible without covering pause at ${label}`);
    await screenshot(page, `online-${label}`, 'pause');
    await activate('#btnResume');
    assert.equal(await page.evaluate(() => __online.paused), false);
    await activate('#btnPause');
    await activate('#btnQuit');
    assert(await page.isVisible('#page-home'));
    assert.equal(await page.evaluate(() => __online.running), false);
    assert.deepEqual(errors, []);
    console.log(`Storybook online: ${label} classic room and live server snapshots during the pause menu passed`);
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testHomeMotion(browser);
    await testSoloFlow(browser, { label: 'desktop', viewport: { width: 1440, height: 900 }, touch: false, changeSkin: true });
    await testSoloFlow(browser, { label: 'phone', viewport: { width: 390, height: 844 }, touch: true });
    await testSoloFlow(browser, { label: 'small-phone', viewport: { width: 320, height: 568 }, touch: true });
    await testSoloFlow(browser, { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true });
    await testOnlinePause(browser, { label: 'desktop', viewport: { width: 1024, height: 768 }, touch: false });
    await testOnlinePause(browser, { label: 'phone', viewport: { width: 320, height: 568 }, touch: true });
    await testOnlinePause(browser, { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true });
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
