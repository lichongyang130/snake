/* Device-local profile: responsive navigation, live data and real collection. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.PROFILE_SCREENSHOTS_DIR;

function fixture() {
  return {
    best: 5000, coins: 731, kills: 58, games: 3, playerName: 'Nova', tutorialSeen: true,
    skin: 'pink-cat', region: 'meadow', bought: ['blue-snake', 'pink-cat', 'tiger'], bosses: 1, evolutionsTotal: 5,
    progress: { xp: 230 }, collection: {
      items: { mushroom: { collected: 7, used: 7 }, shield: { collected: 3, used: 2 },
        magnet: { collected: 2, used: 1 }, fire: { collected: 1, used: 1 }, coin: { collected: 4, used: 4 } },
      bosses: { shadow: { encountered: 2, defeated: 1 } },
    },
    history: [
      { date: '2026-01-07T12:00:00Z', mode: 'solo', region: 'meadow', score: 1280, placement: 3, population: 13 },
      { date: '2026-01-06T12:00:00Z', mode: 'challenge', region: 'meadow', score: 720, placement: 5, population: 13 },
      { date: '2026-01-05T12:00:00Z', mode: 'online', region: 'meadow', score: 540, placement: 2, population: 8 },
    ],
  };
}
async function makePage(browser, { viewport, touch = false, seed = fixture() }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await context.addInitScript((save) => {
    if (!sessionStorage.getItem('profile-test-seeded')) {
      sessionStorage.setItem('profile-test-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify(save));
    }
  }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  return { context, page, errors, activate };
}
async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `profile-${name}.png`) });
}
async function inside(page, selector, viewport, minimum = 44) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1 && box.width >= minimum && box.height >= minimum,
  `${selector} must fit and have a usable target at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  assert(await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === el;
  }), `${selector} must not be covered`);
  return box;
}
async function open(activate) { await activate('#page-home .home-actions [data-page="stats"]'); }

async function testLayouts(browser) {
  const sizes = [
    ['reference', 1376, 768, false], ['desktop', 1440, 900, false],
    ['tablet', 1024, 768, true], ['small-tablet', 800, 600, true],
    ['reference-phone', 768, 1376, true], ['phone', 390, 844, true],
    ['small-phone', 320, 568, true], ['landscape', 568, 320, true],
    ['wide-landscape', 844, 390, true],
  ];
  for (const [name, width, height, touch] of sizes) {
    const viewport = { width, height };
    const { context, page, errors, activate } = await makePage(browser, { viewport, touch });
    try {
      await open(activate);
      assert.equal(await page.textContent('#statName'), 'Nova');
      assert.equal(await page.textContent('#profileLevel'), 'LEVEL 3');
      assert.equal(await page.textContent('#profileTitle'), 'Candy Explorer');
      assert.equal(await page.textContent('#profileXp'), '30 / 160 XP');
      assert.equal(await page.getAttribute('#profileXpBar', 'aria-valuenow'), '30');
      assert.equal(await page.getAttribute('#profileXpBar', 'aria-valuemax'), '160');
      assert.equal(await page.textContent('#statBest'), '5,000');
      assert.equal(await page.textContent('#statKills'), '58');
      assert.equal(await page.textContent('#statGames'), '3');
      assert.equal(await page.textContent('#statSkin'), 'Pink Cat');
      assert.equal(await page.textContent('#statRegions'), '4 / 5');
      assert.equal(await page.textContent('#profileAchievementCount'), '5 / 6 EARNED');
      assert.equal(await page.locator('#achievementList .achievement-row').count(), 6);
      assert.equal(await page.locator('#achievementList .is-earned').count(), 5);
      assert.equal(await page.textContent('#profileItemCount'), '5 / 20 DISCOVERED');
      assert.equal(await page.textContent('#profileRunCount'), '3 RECORDED');
      assert((await page.textContent('#collectionSummary')).includes('5 / 20 items discovered'));
      assert((await page.textContent('#collectionSummary')).includes('3 / 12 skins owned'));
      assert.equal(await page.locator('#itemCollection .collection-item').count(), 20);
      assert.equal(await page.locator('#itemCollection .is-found').count(), 5);
      assert((await page.textContent('#collectionBoss')).includes('Encounters 2  |  Defeated 1'));
      // Growth badges: usage tiers, boss medal, milestone rows and claiming.
      assert.equal(await page.locator('#itemCollection .tier-badge').count(), 2, 'two items reach NOVICE');
      assert.equal((await page.locator('#itemCollection .tier-badge').first().textContent()).trim(), 'NOVICE');
      assert((await page.textContent('#collectionBoss')).includes('BRONZE'), 'one boss defeat wears the bronze medal');
      assert.equal(await page.locator('#milestoneList .milestone-row').count(), 6, 'all six milestones render');
      const find3 = page.locator('#milestoneList button[data-milestone="find-3"]');
      assert.equal((await find3.textContent()).trim(), 'CLAIM +100', 'three discoveries offer a claim');
      assert.equal(await page.locator('#milestoneList button[data-milestone="use-25"]').isDisabled(), true,
        'short milestones stay locked');
      const coinsBefore = await page.evaluate(() => __UI.save.coins);
      await find3.click();
      await page.waitForFunction(
        () => document.querySelector('#milestoneList button[data-milestone="find-3"]').textContent.includes('CLAIMED'),
        null, { timeout: 3000 },
      );
      assert.equal(await page.evaluate(() => __UI.save.coins), coinsBefore + 100, 'the claim banks its coins');
      assert.equal(await page.locator('#milestoneList button[data-milestone="find-3"]').isDisabled(), true,
        'a claimed milestone locks shut');
      assert((await page.textContent('#collectionBoss')).includes('Encounters 2  |  Defeated 1'));
      assert((await page.textContent('#historyList')).includes('Solo'));
      assert((await page.textContent('#historyList')).includes('Daily challenge'));
      assert((await page.textContent('#historyList')).includes('Online room'));
      await page.waitForFunction(() => [...document.querySelectorAll('#page-stats img')]
        .every((img) => img.complete && img.naturalWidth > 0));
      await screenshot(page, `${name}-overview`);
      await inside(page, '#page-stats .heading button', viewport);
      for (const section of ['profileAchievements', 'profileCollection', 'profileHistory']) {
        const selector = `[data-profile-jump="${section}"]`;
        await inside(page, selector, viewport);
        await activate(selector);
        assert.equal(await page.evaluate(() => document.activeElement.id), section);
        const [target, panel] = await Promise.all([page.locator(`#${section}`).boundingBox(), page.locator('#profilePanel').boundingBox()]);
        assert(target.y >= panel.y - 2 && target.y < panel.y + panel.height, `${section} jump must bring its heading into the panel`);
        await screenshot(page, `${name}-${section}`);
      }
      await inside(page, '#page-stats .profile-back', viewport);
      // Large valid save values and player names must wrap inside their cards.
      await page.evaluate(() => {
        __UI.save.coins = 9999999999999; __UI.save.best = 9999999999999;
        __UI.save.playerName = 'FourteenLetters'; __UI.refreshCoins(); __UI.refreshStats();
      });
      const overflow = await page.evaluate(() => {
        const panel = document.querySelector('#profilePanel');
        return { scroll: panel.scrollWidth, client: panel.clientWidth,
          cards: [...panel.querySelectorAll('.profile-stats .setting-row')].every((el) => el.scrollWidth <= el.clientWidth + 1) };
      });
      assert(overflow.scroll <= overflow.client + 1 && overflow.cards, `long values overflow the profile at ${name}: ${JSON.stringify(overflow)}`);
      await activate('#page-stats .profile-back');
      assert(await page.isVisible('#page-home'));
      await open(activate);
      assert.equal(await page.evaluate(() => document.querySelector('#profilePanel').scrollTop), 0, 'reopening starts at the top');
      await activate('#page-stats .heading button');
      assert(await page.isVisible('#page-home'));
      assert.deepEqual(errors, []);
      console.log(`Profile layout: ${name}, live stats, section navigation, collection and history passed`);
    } finally { await context.close(); }
  }
}

async function testKeyboard(browser) {
  const viewport = { width: 1024, height: 768 };
  const { context, page, errors } = await makePage(browser, { viewport });
  try {
    await page.click('#page-home .home-actions [data-page="stats"]');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Back to home');
    await page.focus('[data-profile-jump="profileCollection"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'profileCollection');
    await page.locator('#page-stats .heading button').focus();
    await page.keyboard.press('Enter');
    assert(await page.isVisible('#page-home'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnStart');
    assert.deepEqual(errors, []);
    console.log('Profile keyboard: section jump, return navigation and focus passed');
  } finally { await context.close(); }
}

async function testEmptyAndLegacy(browser) {
  const viewport = { width: 768, height: 1376 };
  const { context, page, errors, activate } = await makePage(browser, { viewport, touch: true, seed: { tutorialSeen: true } });
  try {
    await open(activate);
    assert.equal(await page.textContent('#profileLevel'), 'LEVEL 1');
    assert.equal(await page.textContent('#profileTitle'), 'Curious Hatchling');
    assert.equal(await page.textContent('#profileXp'), '0 / 80 XP');
    assert.equal(await page.textContent('#profileAchievementCount'), '0 / 6 EARNED');
    assert.equal(await page.textContent('#profileItemCount'), '0 / 20 DISCOVERED');
    assert.equal(await page.textContent('#profileRunCount'), '0 RECORDED');
    assert((await page.textContent('#collectionSummary')).includes('1 / 12 skins owned'));
    assert((await page.textContent('#historyList')).includes('No recorded runs yet.'));
    assert((await page.textContent('#collectionBoss')).includes('Encounters 0  |  Defeated 0'));
    assert.equal(await page.locator('#itemCollection .tier-badge').count(), 0, 'no tiers without usage');
    assert(!(await page.textContent('#collectionBoss')).includes('BRONZE'), 'no medal without a defeat');
    assert.equal(await page.locator('#milestoneList .milestone-row').count(), 6, 'milestones still render when empty');
    assert.equal(await page.locator('#milestoneList button:not([disabled])').count(), 0,
      'an empty save has nothing ready to claim');
    await screenshot(page, 'empty');
    await page.evaluate(() => {
      __UI.save.history = [{ date: '<img src=x onerror=alert(1)>', mode: 'online', region: 'meadow', score: 45 }];
      __UI.save.playerName = '<b>Player</b>'; __UI.refreshStats();
    });
    assert.equal(await page.textContent('#statName'), '<b>Player</b>');
    assert.equal(await page.locator('#statName b, #historyList img').count(), 0, 'save text is displayed as text, not injected markup');
    assert.deepEqual(errors, []);
    console.log('Profile empty and legacy: honest empty counts, one default skin and escaped save text passed');
  } finally { await context.close(); }
}

async function testRealRun(browser) {
  const viewport = { width: 1024, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { viewport, seed: { tutorialSeen: true, bought: ['blue-snake'] } });
  try {
    await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await activate('#btnStart');
    await page.waitForFunction(() => __game.running && __game.adventure);
    await page.evaluate(() => {
      const g = __game; cancelAnimationFrame(g.raf);
      if (!g.adventure.collect('mushroom') || !g.adventure.collect('shield')) throw new Error('Cannot collect test items');
      if (!g.adventure.use(g.adventure.slots.indexOf('shield'))) throw new Error('Cannot use test item');
      g.hooks.onBoss(true); g.boss = new Boss(1050, 1000); g._killBoss();
    });
    assert(await page.isVisible('#modalUpgrade'));
    await page.locator('#upgradeCards .upgrade-card').first().click();
    await page.evaluate(() => {
      const g = __game; cancelAnimationFrame(g.raf); g.adventure.effects = {}; g.player.up.shield = 0;
      g.player.spawnGuard = 0; g.player.score = 1234; g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    assert(await page.isVisible('#modalEnd'));
    await activate('#btnHome'); await open(activate);
    assert.equal(await page.textContent('#statGames'), '1');
    assert.equal(await page.textContent('#statBest'), '1,234');
    assert.equal(await page.textContent('#profileItemCount'), '2 / 20 DISCOVERED');
    assert((await page.textContent('#collectionBoss')).includes('Encounters 1  |  Defeated 1'));
    assert((await page.textContent('#historyList')).includes('1,234'));
    assert.equal(await page.textContent('#profileRunCount'), '1 RECORDED');
    assert.equal(await page.locator('#itemCollection .is-found').count(), 2);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    await open(activate);
    assert.equal(await page.textContent('#profileItemCount'), '2 / 20 DISCOVERED');
    assert.equal(await page.textContent('#profileRunCount'), '1 RECORDED');
    assert((await page.textContent('#collectionBoss')).includes('Defeated 1'));
    assert.deepEqual(errors, []);
    console.log('Profile real run: live item, boss, result and persisted history passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await testLayouts(browser); await testKeyboard(browser); await testEmptyAndLegacy(browser); await testRealRun(browser); }
  finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
