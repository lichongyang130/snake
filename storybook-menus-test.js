/* Storybook menus: responsive live data, purchases, local rewards and private invites. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.STORYBOOK_SCREENSHOTS_DIR;
const DATE = Date.UTC(2026, 0, 7, 12); // Wednesday, 2026-01-07 UTC
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

function initialSave() {
  return {
    best: 2500, coins: 1000, playerName: 'Explorer', tutorialSeen: true,
    region: 'meadow', skin: 'blue-snake', bought: ['blue-snake', 'tiger'],
    season: { cycle: 0, xp: 50, claimed: [] },
    missions: {
      date: '2026-01-07',
      items: [
        { id: 'day-ready', type: 'play', mode: 'sum', target: 3, reward: 20, title: 'Warm Up', desc: 'Finish 3 solo or online runs', progress: 3, claimed: false },
        { id: 'day-grow', type: 'grow', mode: 'max', target: 45, reward: 30, title: 'Long Haul', desc: 'Reach length 45 in one finished run', progress: 12, claimed: false },
        { id: 'day-eat', type: 'eat', mode: 'sum', target: 120, reward: 25, title: 'Snack Time', desc: 'Eat 120 light points in solo', progress: 0, claimed: false },
      ],
      weekly: { start: '2026-01-05', items: [
        { id: 'week-play', type: 'play', mode: 'sum', target: 5, reward: 100, title: 'Keep Exploring', desc: 'Finish 5 solo or online runs this week', progress: 0, claimed: false },
        { id: 'week-skill', type: 'skill', mode: 'sum', target: 12, reward: 120, title: 'Skill Showcase', desc: 'Activate 12 adventure skills in solo', progress: 0, claimed: false },
        { id: 'week-boss', type: 'bossDefeat', mode: 'sum', target: 1, reward: 150, title: 'Shadow Breaker', desc: 'Defeat the Shadow Serpent in solo', progress: 0, claimed: false },
      ] },
    },
  };
}

async function ready(page, url = BASE) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
}

async function screenshot(page, label, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `${label}-${name}.png`) });
}

async function reachable(page, selector, viewport, minSize = 0) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1 && box.width >= minSize && box.height >= minSize,
  `${selector} should fit at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  const hit = await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  });
  assert(hit, `${selector} should be reachable without being covered`);
  return box;
}

async function failStorage(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreMenuStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreStorage(page) { await page.evaluate(() => window.__restoreMenuStorage()); }

async function testMenus(browser, { label, viewport, touch }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await context.addInitScript(({ seed, date }) => {
    if (!sessionStorage.getItem('storybook-menu-seeded')) {
      sessionStorage.setItem('storybook-menu-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify(seed));
    }
    Date.now = () => date;
  }, { seed: initialSave(), date: DATE });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  const touchMinimum = touch && viewport.height >= 500 ? 44 : 0;
  try {
    await ready(page);
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    // Even an unusually long balance must not run under the navigation chrome.
    await page.evaluate(() => { __UI.save.coins = 9999999999999; __UI.refreshCoins(); });
    const [brand, homeActions] = await Promise.all([
      page.locator('#page-home .brand').boundingBox(), page.locator('#page-home .home-header-actions').boundingBox(),
    ]);
    assert(!overlap(brand, homeActions), `home brand and a long balance should not overlap at ${label}`);

    // The world artwork is decoration; names, locks, score thresholds and selection are live.
    await activate('#page-home .home-actions [data-page="regions"]');
    const [heading, wallet] = await Promise.all([
      page.locator('#page-regions .heading').boundingBox(), page.locator('#page-regions .topbar').boundingBox(),
    ]);
    assert(!overlap(heading, wallet), `world header and wallet should not overlap at ${label}`);
    assert.equal(await page.textContent('#page-regions .coins'), '9,999,999,999,999');
    await page.evaluate(() => { __UI.save.coins = 1000; __UI.refreshCoins(); });
    assert.equal(await page.textContent('#worldBest'), '2,500');
    assert.equal(await page.locator('#regionGrid .tile').count(), 5);
    assert(await page.evaluate(() => [...document.querySelectorAll('#regionGrid img')].every((img) => img.complete && img.naturalWidth > 0)));
    assert(await page.isEnabled('[data-region="neon-city"]'));
    for (const id of ['desert', 'factory', 'abyss']) assert(await page.isDisabled(`[data-region="${id}"]`));
    assert((await page.textContent('#regionGrid')).includes('Best 2,500 / 3,000'));
    await reachable(page, '[data-region="neon-city"]', viewport, touchMinimum);
    await failStorage(page);
    await activate('[data-region="neon-city"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the world on this device. Please try again.');
    assert.equal(await page.evaluate(() => __UI.save.region), 'meadow');
    await restoreStorage(page);
    await activate('[data-region="neon-city"]');
    assert.equal(await page.evaluate(() => __UI.save.region), 'neon-city');
    assert.equal((await page.textContent('[data-region="neon-city"]')).trim(), 'SELECTED');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.region), 'neon-city');
    // Even the last locked world remains discoverable by scrolling the board.
    await page.locator('[data-region="abyss"]').scrollIntoViewIfNeeded();
    const lastWorld = await page.locator('[data-region="abyss"]').boundingBox();
    assert(lastWorld.y >= -1 && lastWorld.y + lastWorld.height <= viewport.height + 1);
    await page.locator('[data-region="neon-city"]').scrollIntoViewIfNeeded();
    await screenshot(page, label, 'worlds');
    await activate('#page-regions [data-page="home"]');
    assert.equal(await page.textContent('#homeRegion'), 'Candy Garden');

    // Preview and purchase the actual skin, then try another without buying it.
    await activate('#page-home .home-actions [data-page="shop"]');
    await page.evaluate(() => { __UI.save.coins = 9999999999999; __UI.refreshCoins(); });
    const [shopHeading, shopWallet] = await Promise.all([
      page.locator('#page-shop .heading').boundingBox(), page.locator('#page-shop .topbar').boundingBox(),
    ]);
    assert(!overlap(shopHeading, shopWallet), `shop header and a long balance should not overlap at ${label}`);
    assert.equal(await page.textContent('#page-shop .coins'), '9,999,999,999,999');
    await page.evaluate(() => { __UI.save.coins = 1000; __UI.refreshCoins(); });
    assert.equal(await page.locator('#skinGrid .skin-card').count(), 12);
    assert(await page.evaluate(() => [...document.querySelectorAll('#skinGrid img')].every((img) => img.complete && img.naturalWidth > 0)));
    await activate('[data-preview-skin="pink-cat"]');
    assert.equal(await page.textContent('#skinName'), 'Pink Cat');
    assert.equal(await page.getAttribute('[data-preview-skin="pink-cat"]', 'aria-pressed'), 'true');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.previewSkin), 'pink-cat');
    assert(await page.evaluate(() => {
      const c = document.querySelector('#skinPreview');
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v);
    }), 'the spotlight must draw the real skin on the canvas');
    await reachable(page, '#skinAction', viewport);
    await screenshot(page, label, 'shop');
    await failStorage(page);
    await activate('#skinAction');
    assert.equal(await page.textContent('#toast'), 'Unable to save the skin on this device. Please try again.');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin,
      owned: __UI.save.bought.includes('pink-cat') })), { coins: 1000, skin: 'blue-snake', owned: false });
    await restoreStorage(page);
    await activate('#skinAction');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, skin: __UI.save.skin,
      owned: __UI.save.bought.includes('pink-cat') })), { coins: 700, skin: 'pink-cat', owned: true });
    await activate('[data-preview-skin="snow-fox"]');
    await activate('#skinAction');
    assert((await page.textContent('#toast')).includes('Not enough coins for this skin'));
    assert.equal(await page.evaluate(() => __UI.save.coins), 700);
    assert.equal(await page.evaluate(() => __UI.save.bought.includes('snow-fox')), false);
    await activate('#skinTry');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ trial: __game.player.skin, equipped: __UI.save.skin, region: __game.region.id })),
      { trial: 'snow-fox', equipped: 'pink-cat', region: 'neon-city' });
    await activate('#btnPause'); await activate('#btnQuit');
    assert.equal(await page.textContent('#homeSkin'), 'Pink Cat');

    // Buy two consumables, refund one, buy another and keep the real balance.
    await activate('#page-home .home-actions [data-page="shop"]');
    await activate('#btnSupplies');
    assert.equal(await page.getAttribute('#modalSupplies', 'role'), 'dialog');
    await reachable(page, '#btnSuppliesClose', viewport);
    await reachable(page, '[data-buy-supply="shield"]', viewport, touchMinimum);
    await failStorage(page);
    await activate('[data-buy-supply="shield"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the supply purchase on this device. Please try again.');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, items: __UI.save.supplies.slice() })),
      { coins: 700, items: [] });
    await restoreStorage(page);
    await activate('[data-buy-supply="shield"]');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.buySupply), 'shield');
    await activate('[data-buy-supply="boots"]');
    assert(await page.isDisabled('[data-buy-supply="magnet"]'));
    await failStorage(page);
    await activate('[data-refund="0"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the supply refund on this device. Please try again.');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, items: __UI.save.supplies.slice() })),
      { coins: 615, items: ['shield', 'boots'] });
    await restoreStorage(page);
    await activate('[data-refund="0"]');
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.buySupply), 'shield');
    await activate('[data-buy-supply="magnet"]');
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, items: __UI.save.supplies.slice() })),
      { coins: 620, items: ['boots', 'magnet'] });
    await screenshot(page, label, 'supplies');
    await page.keyboard.press('Escape');
    assert(await page.isHidden('#modalSupplies'));
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnSupplies');
    await activate('#page-shop [data-page="home"]');

    // Failure and success are both visible; rewards and flags are saved atomically.
    await activate('#btnQuests');
    assert.equal(await page.getAttribute('#modalQuests', 'aria-modal'), 'true');
    await reachable(page, '#btnQuestsClose', viewport, viewport.height <= 340 ? 30 : 0);
    if (viewport.height <= 340) {
      const claim = await page.locator('[data-id="day-ready"]').boundingBox();
      assert(claim && claim.height >= 30 && claim.y >= 0 && claim.y + claim.height <= viewport.height,
        `mission reward should fit without scrolling at ${label}`);
    }
    await reachable(page, '#btnCheckin', viewport, touchMinimum);
    await failStorage(page);
    await activate('#btnCheckin');
    assert.equal(await page.textContent('#toast'), 'Unable to save the reward on this device. Please try again.');
    assert.equal(await page.evaluate(() => __UI.save.coins), 620);
    assert(await page.isEnabled('#btnCheckin'));
    const [toast, checkin] = await Promise.all([page.locator('#toast').boundingBox(), page.locator('#btnCheckin').boundingBox()]);
    assert(!overlap(toast, checkin), `reward feedback must not cover its action at ${label}`);
    await restoreStorage(page);
    await activate('#btnCheckin');
    assert.equal(await page.evaluate(() => __UI.save.coins), 635);
    assert(await page.isDisabled('#btnCheckin'));
    await failStorage(page);
    await activate('[data-id="day-ready"]');
    assert.equal(await page.textContent('#toast'), 'Mission reward could not be saved. Please try again.');
    assert.equal(await page.evaluate(() => __UI.save.coins), 635);
    assert(await page.isEnabled('[data-id="day-ready"]'));
    await restoreStorage(page);
    await activate('[data-id="day-ready"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 655);
    assert(await page.isDisabled('[data-id="day-ready"]'));
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.missionTab), 'today');
    await screenshot(page, label, 'missions');
    await activate('[data-mission-tab="weekly"]');
    assert.equal(await page.locator('#weeklyList .quest-row').count(), 3);
    assert.equal(await page.getAttribute('[data-mission-tab="weekly"]', 'aria-selected'), 'true');
    if (!touch) {
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.getAttribute('[data-mission-tab="challenge"]', 'aria-selected'), 'true');
    } else await activate('[data-mission-tab="challenge"]');
    assert((await page.textContent('#challengeDate')).includes('2026-01-07'));
    assert(await page.isEnabled('#btnChallengeStart'));
    assert(await page.isDisabled('#btnChallengeClaim'));
    await page.keyboard.press('Escape');
    assert(await page.isHidden('#modalQuests'));
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnQuests');

    await activate('#btnSeason');
    assert((await page.textContent('#modalSeason')).includes('Device-local'));
    await failStorage(page);
    await activate('[data-tier="1"]');
    assert.equal(await page.textContent('#toast'), 'Unable to save the reward on this device. Please try again.');
    assert.equal(await page.evaluate(() => __UI.save.coins), 655);
    assert.equal(await page.evaluate(() => __UI.save.season.claimed.includes(1)), false);
    assert(await page.isEnabled('[data-tier="1"]'));
    await restoreStorage(page);
    await activate('[data-tier="1"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 680);
    assert(await page.isDisabled('[data-tier="1"]'));
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnSeasonClose');
    await page.keyboard.press('Escape');

    // Independent settings change the real input state and persist across reloads.
    await activate('#page-home .home-actions [data-page="settings"]');
    await page.locator('#nameInput').fill('Spore 7');
    await page.locator('#nameInput').press('Tab');
    for (const selector of ['#controlToggle', '#handToggle', '#musicToggle', '#soundToggle', '#perfToggle']) {
      await reachable(page, selector, viewport, touchMinimum);
      await activate(selector);
    }
    for (const [selector, value] of [['#musicVol', '37'], ['#sfxVol', '72']]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.locator(selector).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, value);
    }
    assert.equal(await page.textContent('#musicVolValue'), '37%');
    assert.equal(await page.textContent('#sfxVolValue'), '72%');
    assert.equal(await page.getAttribute('#controlToggle', 'aria-label'), 'On-screen steering: joystick');
    assert.equal(await page.getAttribute('#handToggle', 'aria-label'), 'Steering side: right');
    assert.equal(await page.getAttribute('#musicToggle', 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute('#soundToggle', 'aria-pressed'), 'false');
    assert.equal(await page.getAttribute('#perfToggle', 'aria-pressed'), 'true');
    await page.locator('#page-settings .settings-panel').evaluate((el) => { el.scrollTop = 0; });
    await screenshot(page, label, 'settings');
    await activate('#page-settings [data-page="home"]');
    assert.equal(await page.textContent('#homePlayer'), 'Spore 7');
    await activate('#page-home .home-actions [data-page="stats"]');
    assert.equal(await page.textContent('#statSkin'), 'Pink Cat');
    assert.equal(await page.textContent('#statRegions'), '2 / 5');
    assert.equal(await page.locator('#itemCollection .collection-item').count(), 20);
    await reachable(page, '#page-stats .profile-back', viewport);
    await activate('#page-stats .profile-back');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => __UI && __UI.save && Sprites.ready);
    const saved = await page.evaluate(() => ({
      region: __UI.save.region, skin: __UI.save.skin, coins: __UI.save.coins, supplies: __UI.save.supplies,
      playerName: __UI.save.playerName, controlStyle: __UI.save.controlStyle, steerSide: __UI.save.steerSide,
      music: __UI.save.music, sfx: __UI.save.sfx, perf: __UI.save.perf,
      musicVol: __UI.save.musicVol, sfxVol: __UI.save.sfxVol,
      checkin: __UI.save.daily.cycleDay, mission: __UI.save.missions.items[0].claimed,
      tier: __UI.save.season.claimed.includes(1),
    }));
    assert.deepEqual(saved, { region: 'neon-city', skin: 'pink-cat', coins: 680, supplies: ['boots', 'magnet'],
      playerName: 'Spore 7', controlStyle: 'joystick', steerSide: 'right', music: true, sfx: false, perf: true,
      musicVol: 0.37, sfxVol: 0.72, checkin: 1, mission: true, tier: true });
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player.alive);
    assert.deepEqual(await page.evaluate(() => ({ region: __game.region.id, skin: __game.player.skin,
      slots: __game.adventure.slots.slice(), remaining: __UI.save.supplies.slice(),
      joystick: document.querySelector('#gameHud').classList.contains('use-joystick'),
      right: document.querySelector('#gameHud').classList.contains('steer-on-right') })),
    { region: 'neon-city', skin: 'pink-cat', slots: ['boots', 'magnet'], remaining: [], joystick: true, right: true });
    await activate('.ability-slot[data-slot="0"]');
    assert.equal(await page.evaluate(() => __game.adventure.slots[0]), null);
    await activate('#btnGuideGame');
    assert.equal(await page.evaluate(() => __game.paused), true);
    assert.equal(await page.locator('#guideGrid .guide-item').count(), 20);
    await reachable(page, '#btnGuideClose', viewport);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => __game.paused), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
    await activate('#btnPause'); await activate('#btnQuit');
    assert.deepEqual(errors, []);
    console.log(`Storybook menus: ${label} worlds, real skins and supplies, rewards, settings and persisted gameplay passed`);
  } finally { await context.close(); }
}

async function testResetSave(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.addInitScript(({ seed }) => {
    if (sessionStorage.getItem('storybook-reset-seeded')) return;
    sessionStorage.setItem('storybook-reset-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({ ...seed, perf: true, controlStyle: 'joystick', steerSide: 'right' }));
    localStorage.setItem('snake-quests-v1', JSON.stringify({ date: '2026-01-07', items: [] }));
  }, { seed: initialSave() });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await ready(page);
    await page.tap('#page-home .home-actions [data-page="settings"]');
    // The reset action now asks inside the game instead of a native dialog.
    await page.tap('#btnResetSave');
    assert(await page.isVisible('#modalConfirm'), 'reset must open the in-game confirm');
    await page.tap('#btnConfirmCancel');
    assert.equal(await page.evaluate(() => __UI.save.coins), 1000, 'cancelling must retain the save');
    await page.tap('#btnResetSave');
    await page.tap('#btnConfirmOk');
    assert.deepEqual(await page.evaluate(() => ({
      coins: __UI.save.coins, best: __UI.save.best, skin: __UI.save.skin, bought: __UI.save.bought,
      region: __UI.save.region, controlStyle: __UI.save.controlStyle, steerSide: __UI.save.steerSide,
      perf: __UI.save.perf, forced: __game.forceLow, legacy: localStorage.getItem('snake-quests-v1'),
    })), { coins: 0, best: 0, skin: 'blue-snake', bought: ['blue-snake'], region: 'meadow',
      controlStyle: 'arrows', steerSide: 'left', perf: false, forced: false, legacy: null });
    assert.equal(await page.inputValue('#nameInput'), 'Player');
    assert.equal(await page.getAttribute('#perfToggle', 'aria-pressed'), 'false');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => __UI && __UI.save && Sprites.ready);
    assert.equal(await page.evaluate(() => __UI.save.coins), 0);
    assert.deepEqual(errors, []);
    console.log('Storybook settings: cancelling and confirming reset retains the correct local behavior');
  } finally { await context.close(); }
}

async function testPrivateInvite(browser, { label, viewport, touch, guest }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  await context.addInitScript(() => localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true })));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  let guestContext;
  try {
    await ready(page);
    await activate('#btnPrivate');
    await page.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf, null, { timeout: 12000 });
    const room = await page.evaluate(() => NetClient.roomId);
    await activate('#btnInvite');
    assert.equal(await page.getAttribute('#modalInvite', 'role'), 'dialog');
    assert((await page.textContent('#inviteDescription')).includes('continues'));
    const link = await page.inputValue('#inviteUrl');
    const linkUrl = new URL(link);
    assert.equal(linkUrl.origin, new URL(page.url()).origin, 'invites must use the current reachable origin');
    assert(/^[a-f0-9]{32}$/.test(linkUrl.searchParams.get('room')));
    assert.equal(await page.evaluate(() => __online.paused), true);
    const previous = await page.evaluate(() => __online._snaps.at(-1).t);
    await page.waitForFunction((t) => __online._snaps.at(-1)?.t > t, previous, { timeout: 4000 });
    await reachable(page, '#btnCopyInvite', viewport);
    await reachable(page, '#btnInviteClose', viewport);
    if (!touch) {
      await page.locator('#modalInvite').focus();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'btnInviteClose');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'inviteUrl');
    }
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async (value) => { window.__copiedInvite = value; } },
    }));
    await activate('#btnCopyInvite');
    assert.equal(await page.evaluate(() => window.__copiedInvite), link);
    assert((await page.textContent('#inviteStatus')).includes('Link copied'));
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async () => { throw new Error('Clipboard denied'); } },
    }));
    await activate('#btnCopyInvite');
    assert.equal(await page.textContent('#inviteStatus'), 'Select and copy the link above.');
    await page.evaluate(() => __UI.toast('Connection lost - reconnecting...'));
    const [dialog, toast] = await Promise.all([
      page.locator('#modalInvite .dialog').boundingBox(), page.locator('#toast').boundingBox(),
    ]);
    assert(!overlap(dialog, toast), `connection feedback must not cover the invite dialog at ${label}`);
    await screenshot(page, `invite-${label}`, 'private-room');
    if (guest) {
      guestContext = await browser.newContext({ viewport: { width: 1024, height: 768 } });
      await guestContext.addInitScript(() => localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true })));
      const friend = await guestContext.newPage();
      await ready(friend, link);
      assert.equal(await friend.textContent('#onlineLabel'), 'JOIN PRIVATE ROOM');
      await friend.click('#btnOnline');
      await friend.waitForFunction(() => NetClient.joined && __online.running && !__online._waitingForSelf, null, { timeout: 12000 });
      assert.equal(await friend.evaluate(() => NetClient.roomId), room, 'a friend must join the same actual room');
    }
    await page.keyboard.press('Escape');
    assert(await page.isHidden('#modalInvite'));
    assert.equal(await page.evaluate(() => __online.paused), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
    await activate('#btnPause'); await activate('#btnQuit');
    assert.deepEqual(errors, []);
    console.log(`Storybook invite: ${label} current-origin link, live room, clipboard and focus passed`);
  } finally {
    if (guestContext) await guestContext.close();
    await context.close();
  }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testMenus(browser, { label: 'desktop', viewport: { width: 1440, height: 900 }, touch: false });
    await testMenus(browser, { label: 'phone', viewport: { width: 390, height: 844 }, touch: true });
    await testMenus(browser, { label: 'small-phone', viewport: { width: 320, height: 568 }, touch: true });
    await testMenus(browser, { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true });
    await testResetSave(browser);
    await testPrivateInvite(browser, { label: 'desktop', viewport: { width: 1024, height: 768 }, touch: false, guest: true });
    await testPrivateInvite(browser, { label: 'phone', viewport: { width: 320, height: 568 }, touch: true });
    await testPrivateInvite(browser, { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true });
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
