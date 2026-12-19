/* The reference-inspired rookie guide is a real, accessible part of each launch flow. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.TUTORIAL_SCREENSHOTS_DIR;
const SAVE_KEY = 'snake-evo-save-v1';

async function newPage(browser, { viewport = { width: 1280, height: 720 }, touch = false,
  seen = false, save = {}, url = BASE } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.addInitScript(({ seen, save }) => {
    if (!sessionStorage.getItem('tutorial-test-seeded')) {
      sessionStorage.setItem('tutorial-test-seeded', '1');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({
        tutorialSeen: seen, skin: 'blue-snake', bought: ['blue-snake'],
        playerName: 'Explorer', ...save,
      }));
      localStorage.removeItem('snake-evo-analytics');
    }
    Date.now = () => Date.UTC(2026, 0, 7, 12);
  }, { seen, save });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  // Make local runs deterministic and leave time to inspect their launch state.
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
  return { context, page, errors, activate: (selector) => touch ? page.tap(selector) : page.click(selector) };
}

async function assertReachable(page, selector, viewport, touch) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1, `${selector} must be reachable at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  if (touch) assert(box.width >= 48 && box.height >= 48, `${selector} must be at least 48px on touch screens`);
  assert(await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  }), `${selector} must not be covered`);
  return box;
}

async function testLayouts(browser) {
  const cases = [
    { label: 'reference', viewport: { width: 1280, height: 720 }, touch: false },
    { label: 'desktop', viewport: { width: 1440, height: 900 }, touch: false },
    { label: 'tablet', viewport: { width: 1024, height: 768 }, touch: false },
    { label: 'small-tablet', viewport: { width: 800, height: 600 }, touch: true },
    { label: 'short-desktop', viewport: { width: 1280, height: 550 }, touch: false },
    { label: 'phone', viewport: { width: 390, height: 844 }, touch: true },
    { label: 'small-phone', viewport: { width: 320, height: 568 }, touch: true },
    { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true },
    { label: 'wide-landscape', viewport: { width: 844, height: 390 }, touch: true },
  ];
  for (const { label, viewport, touch } of cases) {
    const { context, page, errors, activate } = await newPage(browser, { viewport, touch, seen: true });
    try {
      await activate('#page-home .home-actions [data-page="settings"]');
      await activate('#btnReplayTutorial');
      assert(await page.getByRole('dialog', { name: 'Rookie Guide' }).isVisible());
      assert.equal(await page.getAttribute('#modalTutorial', 'aria-modal'), 'true');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'modalTutorial');
      await page.evaluate(() => Promise.all([...document.querySelectorAll('#modalTutorial img')].map((img) => img.decode())));
      const art = await page.evaluate(() => ({
        images: [...document.querySelectorAll('#modalTutorial img')].every((img) => img.complete && img.naturalWidth > 0),
        decorative: [...document.querySelectorAll('#modalTutorial img')].every((img) => img.alt === '' && img.getAttribute('aria-hidden') === 'true'),
        panel: getComputedStyle(document.querySelector('.tutorial-panel')).backgroundImage.includes('tutorial-panel.webp'),
        textOverflow: [...document.querySelectorAll('#modalTutorial h3, #modalTutorial p')]
          .filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        fontSizes: [...document.querySelectorAll('#modalTutorial p')].map((el) => parseFloat(getComputedStyle(el).fontSize)),
      }));
      assert(art.images && art.decorative && art.panel, `separate tutorial artwork must load at ${label}`);
      assert.deepEqual(art.textOverflow, [], `tutorial text must fit at ${label}`);
      if (touch) assert(Math.min(...art.fontSizes) >= 12, `touch guide text should remain legible at ${label}`);
      assert((await page.textContent('.tutorial-features')).includes('solo'), 'solo-only mechanics must be identified');
      const hint = await page.locator(touch ? '.tutorial-touch-hint' : '.tutorial-fine-hint').isVisible();
      assert(hint, `the appropriate steering hint should be visible at ${label}`);
      const title = await page.locator('.tutorial-title').boundingBox();
      assert(title.y >= 0 && title.x >= 0 && title.x + title.width <= viewport.width,
        `the guide title must be visible at ${label}`);
      const features = await page.locator('.tutorial-features').boundingBox();
      const skip = await page.locator('#btnTutorialSkip').boundingBox();
      const start = await page.locator('#btnTutorialOk').boundingBox();
      assert(features.y + features.height <= Math.min(skip.y, start.y) + 1,
        `the guide copy must not overlap its buttons at ${label}`);

      // Anchors are measured against the approved 1280x720 composition.
      if (label === 'reference') {
        const expected = {
          '.tutorial-panel': [277, 100, 726, 537], '.tutorial-title': [414, 55, 452, 96],
          '.tutorial-scene': [335, 151, 350, 311], '#btnTutorialSkip': [378, 591, 225, 73],
          '#btnTutorialOk': [662, 587, 242, 85],
        };
        for (const [selector, values] of Object.entries(expected)) {
          const box = await page.locator(selector).boundingBox();
          [box.x, box.y, box.width, box.height].forEach((v, i) =>
            assert(Math.abs(v - values[i]) < 2, `${selector} reference anchor ${i}: ${v} vs ${values[i]}`));
        }
      }
      if (SCREENSHOTS) {
        fs.mkdirSync(SCREENSHOTS, { recursive: true });
        await page.screenshot({ path: path.join(SCREENSHOTS, `tutorial-${label}.png`) });
      }
      await assertReachable(page, '#btnTutorialSkip', viewport, touch);
      await assertReachable(page, '#btnTutorialOk', viewport, touch);
      assert.deepEqual(errors, [], `no page errors at ${label}`);
      console.log(`Rookie guide layout: ${label} passed`);
    } finally { await context.close(); }
  }
}

async function testRookieLayouts(browser) {
  const cases = [
    { viewport: { width: 1280, height: 720 }, touch: false },
    { viewport: { width: 1024, height: 768 }, touch: true },
    { viewport: { width: 390, height: 844 }, touch: true },
    { viewport: { width: 320, height: 568 }, touch: true },
    { viewport: { width: 568, height: 320 }, touch: true },
  ];
  const artwork = ['01-welcome.png', '02-eat.png', '03-survive.png', '04-collect.png', '05-retry.png'];
  for (const { viewport, touch } of cases) {
    const { context, page, errors, activate } = await newPage(browser, { viewport, touch });
    try {
      await activate('#btnStart');
      await page.waitForSelector('#modalRookie.show');
      await page.waitForFunction(() => {
        const image = document.querySelector('#rookieArt');
        return image.complete && image.naturalWidth > 0;
      });
      assert.equal(await page.getAttribute('#modalRookie', 'aria-modal'), 'true');
      assert((await page.getAttribute('#rookieArt', 'src')).includes(artwork[0]));
      assert.equal(await page.getAttribute('#rookieArt', 'alt'), '');
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.rookie-panel h2, .rookie-panel p')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)), []);
      await assertReachable(page, '#btnRookieStart', viewport, touch);
      await assertReachable(page, '#btnRookieSkip', viewport, touch);
      for (let step = 1; step <= 3; step++) {
        await page.evaluate((value) => __UI._showRookie('briefing', value), step);
        await page.waitForFunction((expected) => {
          const image = document.querySelector('#rookieArt');
          return image.complete && image.naturalWidth > 0 && image.src.includes(expected);
        }, artwork[step]);
        assert.equal(await page.getAttribute('#modalRookie', 'data-view'), 'briefing');
        assert.equal(await page.isVisible('#btnRookieStart'), true);
        assert((await page.textContent('#rookieProgressText')).startsWith('0 /'));
      }
      await page.evaluate(() => __UI._showRookie('retry', 1, { objective: { progress: 1, target: 3 } }));
      await page.waitForFunction(() => {
        const image = document.querySelector('#rookieArt');
        return image.complete && image.naturalWidth > 0 && image.src.includes('05-retry.png');
      });
      assert.equal(await page.isVisible('#btnRookieRetry'), true);
      assert.equal(await page.isVisible('#rookieNextGoals'), true);
      assert.equal(await page.textContent('#rookieProgressText'), '1 / 3 FOOD');
      assert.deepEqual(errors, []);
      console.log(`Illustrated rookie layout: ${viewport.width}x${viewport.height} passed`);
    } finally { await context.close(); }
  }
}

async function enter(page, activate, mode) {
  if (mode === 'solo') await activate('#btnStart');
  else if (mode === 'online') await activate('#btnOnline');
  else if (mode === 'private') await activate('#btnPrivate');
  else if (mode === 'challenge') {
    await activate('#btnQuests');
    await activate('[data-mission-tab="challenge"]');
    await activate('#btnChallengeStart');
  } else if (mode === 'trial') {
    await activate('#page-home .home-actions [data-page="shop"]');
    await activate('[data-preview-skin="snow-fox"]');
    await activate('#skinTry');
  }
  await page.waitForSelector('#modalRookie.show');
}

async function testEntry(browser, mode, action) {
  const { context, page, errors, activate } = await newPage(browser, { save: { supplies: ['shield'] } });
  try {
    await page.evaluate(() => {
      window.__voiceCalls = [];
      const playVoice = AudioSys.playVoice;
      AudioSys.playVoice = function (id) {
        window.__voiceCalls.push(id);
        return playVoice.call(this, id);
      };
    });
    await page.evaluate(() => AudioSys.loadVoice());
    await enter(page, activate, mode);
    assert.equal(await page.evaluate(() => window.__voiceCalls.some((id) =>
      id === 'tutorial_intro' || id === 'tutorial_ready')), false,
    'opening the guide is silent');
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).tutorialSeen, SAVE_KEY), true,
      'showing the first guide preserves the existing seen flag');
    assert.equal(await page.evaluate(() => __game.running || __online.running), false,
      'a match must not start under the guide');
    if (mode === 'trial') assert.equal(await page.evaluate(() => __UI._pendingTrialSkin), 'snow-fox');
    if (mode === 'private') assert.equal(await page.evaluate(() => __UI._pendingOnlineOptions.createPrivate), true);
    if (mode === 'challenge') assert(await page.isHidden('#modalQuests'));
    if (mode === 'online' || mode === 'private' || mode === 'challenge') {
      assert.equal(await page.evaluate(() => __UI.save.onboarding.skipped), false,
        'online and challenge entry must not skip the separate solo guide');
    }

    if (action === 'escape') await page.keyboard.press('Escape');
    else {
      await activate(action === 'start' ? '#btnRookieStart' : '#btnRookieSkip');
      if (action === 'start' && (mode === 'solo' || mode === 'trial') && await page.isVisible('#modalRookie')) {
        assert.equal(await page.getAttribute('#modalRookie', 'data-view'), 'briefing');
        await activate('#btnRookieStart');
      }
    }
    assert.equal(await page.evaluate(() => window.__voiceCalls.some((id) =>
      id === 'tutorial_intro' || id === 'tutorial_ready')), false,
    'starting or leaving the guide does not play tutorial narration');
    assert(await page.isHidden('#modalRookie'));
    if (mode === 'online' || mode === 'private') {
      await page.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf, null, { timeout: 12000 });
      assert.equal(await page.evaluate(() => __UI._lastMode), 'online');
      assert.equal(await page.evaluate(() => !!NetClient.privateCode), mode === 'private');
      if (mode === 'private') {
        assert.equal(await page.evaluate(() => __UI._lastOnlineOptions.roomCode), await page.evaluate(() => NetClient.privateCode));
      } else assert.deepEqual(await page.evaluate(() => __UI._lastOnlineOptions), {});
      assert(await page.isHidden('#adventureHud'), 'online remains classic mode');
    } else {
      await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
      assert.equal(await page.evaluate(() => __UI._lastMode), mode === 'challenge' ? 'challenge' : 'solo');
      assert.equal(await page.evaluate(() => !!__game.challenge), mode === 'challenge');
      if (mode === 'challenge') {
        assert.equal(await page.evaluate(() => __game.challenge.id), await page.evaluate(() => DailyChallenge.current().id));
        assert.deepEqual(await page.evaluate(() => __UI.save.supplies), ['shield'], 'daily runs must not consume starter supplies');
      }
      if (mode === 'trial') {
        assert.deepEqual(await page.evaluate(() => ({ active: __game.player.skin, equipped: __UI.save.skin,
          owned: __UI.save.bought.includes('snow-fox'), pending: __UI._pendingTrialSkin })),
        { active: 'snow-fox', equipped: 'blue-snake', owned: false, pending: null });
      }
    }
    const events = await page.evaluate(() => Analytics.dump().map((event) => event.name));
    assert.equal(events.filter((event) => event === 'tutorial_done').length, action === 'start' ? 1 : 0);
    assert.equal(events.filter((event) => event === 'tutorial_skipped').length, action === 'start' ? 0 : 1);
    assert.deepEqual(errors, []);
    console.log(`Rookie guide flow: ${mode} / ${action} passed`);
  } finally { await context.close(); }
}

async function testTouchControls(browser, viewport, action) {
  const { context, page, errors, activate } = await newPage(browser, { viewport, touch: true });
  try {
    await activate('#btnStart');
    await page.waitForSelector('#modalRookie.show');
    await activate(action === 'start' ? '#btnRookieStart' : '#btnRookieSkip');
    if (action === 'start' && await page.isVisible('#modalRookie')) await activate('#btnRookieStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    assert(await page.isHidden('#modalRookie'));
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).tutorialSeen, SAVE_KEY), true);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log(`Rookie guide touch: ${viewport.width}x${viewport.height} / ${action} passed`);
}

async function testPhoneReplay(browser, viewport) {
  const { context, page, errors, activate } = await newPage(browser, { viewport, touch: true, seen: true });
  try {
    await activate('#page-home .home-actions [data-page="settings"]');
    await activate('#btnReplayTutorial');
    assert(await page.getByRole('dialog', { name: 'Rookie Guide' }).isVisible());
    await activate('#btnTutorialSkip');
    assert(await page.isVisible('#page-settings'));
    assert.equal(await page.evaluate(() => __game.running), false);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log(`Rookie guide replay on ${viewport.width}x${viewport.height} passed`);
}

async function testKeyboardAndReplay(browser) {
  const { context, page, errors } = await newPage(browser);
  try {
    await page.click('#page-home .home-actions [data-page="settings"]');
    await page.click('#btnReplayTutorial');
    assert.equal(await page.getAttribute('#btnTutorialSkip', 'aria-label'), 'Close guide');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'modalTutorial');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnTutorialOk');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnTutorialSkip');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnTutorialOk');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnTutorialSkip');
    await page.keyboard.press('Escape');
    assert(await page.isHidden('#modalTutorial'));
    assert(await page.isVisible('#page-settings'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnReplayTutorial');
    assert.equal(await page.evaluate(() => __UI.save.tutorialSeen), false, 'closing a replay must not mark a fresh guide seen');
    assert.equal(await page.evaluate(() => __game.running), false);
    assert.equal(await page.evaluate(() => Analytics.dump().some((e) => e.name.startsWith('tutorial_'))), false);

    await page.click('#btnReplayTutorial');
    await page.click('#btnTutorialOk');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    assert.equal(await page.evaluate(() => __UI._lastMode), 'solo');
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).tutorialSeen, SAVE_KEY), true);
    assert.equal(await page.evaluate(() => Analytics.dump().filter((e) => e.name === 'tutorial_done').length), 1);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }

  // A guide previously scrolled to the buttons must reopen at the title.
  const small = await newPage(browser, { viewport: { width: 568, height: 320 }, touch: true, seen: true });
  try {
    await small.activate('#page-home .home-actions [data-page="settings"]');
    await small.activate('#btnReplayTutorial');
    await small.page.locator('#btnTutorialSkip').scrollIntoViewIfNeeded();
    assert(await small.page.evaluate(() => document.querySelector('#modalTutorial').scrollTop > 0));
    await small.activate('#btnTutorialSkip');
    assert(await small.page.isVisible('#page-settings'));
    await small.activate('#btnReplayTutorial');
    assert.equal(await small.page.evaluate(() => document.querySelector('#modalTutorial').scrollTop), 0);
    await small.page.keyboard.press('Escape');
    assert(await small.page.isVisible('#page-settings'));
    assert.equal(await small.page.evaluate(() => document.activeElement.id), 'btnReplayTutorial');
    await small.activate('#btnReplayTutorial');
    await small.activate('#btnTutorialOk');
    await small.page.waitForFunction(() => __game.running && __game.player.alive);
    assert.equal(await small.page.evaluate(() => Analytics.dump().filter((e) => e.name === 'tutorial_done').length), 1,
      'finishing a replay should be tracked even when the guide was already seen');
    assert.deepEqual(small.errors, []);
  } finally { await small.context.close(); }
  console.log('Rookie guide keyboard, replay, focus restoration and scroll reset passed');
}

async function testSeenAfterReload(browser) {
  const { context, page, errors } = await newPage(browser);
  try {
    await page.click('#btnStart');
    await page.waitForSelector('#modalRookie.show');
    await page.click('#btnRookieSkip');
    await page.waitForFunction(() => __game.running);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => __UI.save && Sprites.ready);
    assert.equal(await page.evaluate(() => __UI.save.tutorialSeen), true);
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running);
    assert(await page.isHidden('#modalRookie'), 'a seen guide must not interrupt subsequent runs');
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log('Rookie guide seen state persists across reloads');
}

async function testSaveFailure(browser) {
  // Keep this storage-failure scenario on the deterministic 2D path. A slow
  // 3D frame can collect an item before the test restores Storage.prototype.
  const { context, page, errors } = await newPage(browser, { save: { adventure3d: false } });
  try {
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      window.__restoreTutorialStorage = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (key, value) {
        if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
        return original.call(this, key, value);
      };
    });
    await page.click('#btnStart');
    assert(await page.isVisible('#modalRookie'), 'a failed save must not prevent opening the guide');
    assert.equal(await page.textContent('#toast'), 'Unable to save guide progress on this device.');
    assert(await page.isVisible('#toast'));
    assert.equal(await page.evaluate(() => __UI.save.tutorialSeen), false, 'a failed write must roll back memory');
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).tutorialSeen, SAVE_KEY), false);
    assert(await page.evaluate(() => Quests.owner === __UI.save), 'rollback must retain the mission save binding');
    const toast = await page.locator('#toast').boundingBox();
    const skip = await page.locator('#btnRookieSkip').boundingBox();
    assert(toast.y + toast.height < skip.y, 'save feedback must not cover the guide actions');
    await page.click('#btnRookieStart');
    if (await page.isVisible('#modalRookie')) await page.click('#btnRookieStart');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    await page.evaluate(() => window.__restoreTutorialStorage());
    await page.click('#btnPause');
    await page.click('#btnQuit');
    await page.click('#btnStart');
    assert(await page.isVisible('#modalRookie'), 'the guide should retry after storage becomes available');
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).tutorialSeen, SAVE_KEY), true);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log('Rookie guide failed save rolls back, informs the player and permits a retry');
}

async function testInviteKeepsRoom(browser) {
  const host = await newPage(browser, { seen: true });
  let guest;
  try {
    await host.page.click('#btnPrivate');
    await host.page.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf, null, { timeout: 12000 });
    const room = await host.page.evaluate(() => ({ id: NetClient.roomId, code: NetClient.privateCode }));
    assert(/^[a-f0-9]{32}$/.test(room.code));
    const link = new URL(BASE);
    link.searchParams.set('room', room.code);
    guest = await newPage(browser, { url: link.href });
    assert.equal(await guest.page.textContent('#onlineLabel'), 'JOIN PRIVATE ROOM');
    await guest.page.click('#btnOnline');
    await guest.page.waitForSelector('#modalRookie.show');
    assert.equal(await guest.page.evaluate(() => __UI._pendingOnlineOptions.roomCode), room.code);
    await guest.page.click('#btnRookieSkip');
    await guest.page.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf, null, { timeout: 12000 });
    assert.equal(await guest.page.evaluate(() => NetClient.roomId), room.id, 'the tutorial must preserve the invite destination');
    assert.equal(await guest.page.evaluate(() => __UI._lastOnlineOptions.roomCode), room.code);
    assert.deepEqual(host.errors, []);
    assert.deepEqual(guest.errors, []);
  } finally {
    if (guest) await guest.context.close();
    await host.context.close();
  }
  console.log('Rookie guide preserves the selected private invite room');
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testLayouts(browser);
    await testRookieLayouts(browser);
    for (const mode of ['solo', 'online', 'private', 'challenge', 'trial']) {
      await testEntry(browser, mode, 'start');
      await testEntry(browser, mode, 'skip');
    }
    await testEntry(browser, 'solo', 'escape');
    await testTouchControls(browser, { width: 390, height: 844 }, 'start');
    await testTouchControls(browser, { width: 568, height: 320 }, 'skip');
    await testPhoneReplay(browser, { width: 390, height: 844 });
    await testPhoneReplay(browser, { width: 320, height: 568 });
    await testKeyboardAndReplay(browser);
    await testSeenAfterReload(browser);
    await testSaveFailure(browser);
    await testInviteKeepsRoom(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
