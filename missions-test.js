/* Check-in and missions: real local rewards, UTC rules and responsive controls. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.MISSION_SCREENSHOTS_DIR;
const DATE = Date.UTC(2026, 0, 7, 12); // Wednesday; the week starts Monday January 5.
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;

function fixture() {
  return {
    best: 0, coins: 120, tutorialSeen: true, region: 'meadow', skin: 'blue-snake', bought: ['blue-snake'],
    daily: { lastClaim: '2026-01-04', streak: 2, cycleDay: 2 },
    missions: {
      date: '2026-01-07', items: [
        { id: 'day-done', type: 'eat', mode: 'sum', target: 120, reward: 25, title: 'Snack Time', desc: 'Eat 120 light points in solo', progress: 120, claimed: true },
        { id: 'day-ready', type: 'skill', mode: 'sum', target: 4, reward: 30, title: 'Magic Practice', desc: 'Activate 4 adventure skills in solo', progress: 4, claimed: false },
        { id: 'day-progress', type: 'play', mode: 'sum', target: 3, reward: 20, title: 'Warm Up', desc: 'Finish 3 solo or online runs', progress: 1, claimed: false },
      ],
      weekly: { start: '2026-01-05', items: [
        { id: 'week-done', type: 'play', mode: 'sum', target: 5, reward: 100, title: 'Keep Exploring', desc: 'Finish 5 solo or online runs this week', progress: 5, claimed: true },
        { id: 'week-ready', type: 'skill', mode: 'sum', target: 12, reward: 120, title: 'Skill Showcase', desc: 'Activate 12 adventure skills in solo', progress: 12, claimed: false },
        { id: 'week-progress', type: 'bossDefeat', mode: 'sum', target: 1, reward: 150, title: 'Shadow Breaker', desc: 'Defeat the Shadow Serpent in solo', progress: 0, claimed: false },
      ] },
    },
  };
}

async function makePage(browser, { viewport, touch = false, seed = fixture(), date = DATE }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await context.addInitScript(({ initial, initialDate }) => {
    if (!sessionStorage.getItem('missions-test-seeded')) {
      sessionStorage.setItem('missions-test-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify(initial));
    }
    window.__missionNow = initialDate;
    Date.now = () => window.__missionNow;
  }, { initial: seed, initialDate: date });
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
  await page.screenshot({ path: path.join(SCREENSHOTS, `missions-${name}.png`) });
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
async function failStorage(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreMissionStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreStorage(page) { await page.evaluate(() => window.__restoreMissionStorage()); }
async function setTime(page, date) {
  await page.evaluate((now) => { window.__missionNow = now; __UI.renderQuests(); }, date);
}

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
      await activate('#btnQuests');
      assert.equal(await page.getAttribute('#modalQuests', 'role'), 'dialog');
      assert.equal(await page.getAttribute('#modalQuests', 'aria-modal'), 'true');
      assert.equal(await page.locator('#checkinDays [role="listitem"]').count(), 7);
      assert.equal(await page.locator('#checkinDays .is-done').count(), 2);
      assert.equal(await page.locator('#checkinDays .is-next').count(), 1);
      assert((await page.locator('#checkinDays [role="listitem"]').nth(2).getAttribute('aria-label')).includes('Pink Cat'));
      assert((await page.locator('#checkinDays [role="listitem"]').nth(6).getAttribute('aria-label')).includes('Giant Mushroom'));
      assert.equal(await page.textContent('#btnCheckin'), 'CLAIM +25');
      assert((await page.textContent('#checkinNote')).includes('Pink Cat'));
      assert.equal(await page.textContent('#utcCountdown'), 'NEXT RESET IN 12:00:00',
        'the check-in card counts down to the next UTC midnight');
      assert.equal(await page.locator('#questList .quest-row').count(), 3);
      assert(await page.isDisabled('[data-id="day-done"]'));
      assert(await page.isEnabled('[data-id="day-ready"]'));
      assert(await page.isDisabled('[data-id="day-progress"]'));
      assert.equal(await page.getAttribute('#questList [role="progressbar"] >> nth=2', 'aria-valuenow'), '1');
      assert.equal(await page.getAttribute('#questList [role="progressbar"] >> nth=2', 'aria-valuemax'), '3');
      await page.waitForFunction(() => [...document.querySelectorAll('#modalQuests img')]
        .every((img) => img.complete && img.naturalWidth > 0));
      await screenshot(page, `${name}-today`);
      for (const selector of ['#missionTabToday', '#missionTabWeekly', '#missionTabChallenge', '#btnQuestsClose', '#btnCheckin', '[data-id="day-ready"]']) {
        await inside(page, selector, viewport);
      }
      if (height <= 340) {
        const box = await page.locator('[data-id="day-ready"]').boundingBox();
        assert(box.y + box.height <= height, 'the first ready reward fits compact landscape');
      }
      if (width > height && height > 400) {
        await page.evaluate(() => { __UI.save.coins = 9999999999999; __UI.refreshCoins(); });
        const [wallet, tabs] = await Promise.all([
          page.locator('#modalQuests .quest-wallet').boundingBox(), page.locator('#modalQuests .mission-tabs').boundingBox(),
        ]);
        assert(wallet.x >= 0 && wallet.x + wallet.width <= width && !overlap(wallet, tabs), 'long balances stay on screen and away from tabs');
        assert.equal(await page.textContent('#modalQuests .quest-wallet .coins'), '9,999,999,999,999');
      }
      await activate('#missionTabWeekly');
      assert.equal(await page.getAttribute('#missionTabWeekly', 'aria-selected'), 'true');
      assert.equal(await page.textContent('#weeklyDates'), '2026-01-05 - 2026-01-11 UTC');
      assert.equal(await page.locator('#weeklyList .quest-row').count(), 3);
      assert(await page.isDisabled('[data-id="week-done"]'));
      assert(await page.isEnabled('[data-id="week-ready"]'));
      assert(await page.isDisabled('[data-id="week-progress"]'));
      await screenshot(page, `${name}-weekly`);
      await inside(page, '[data-id="week-ready"]', viewport);
      await activate('#missionTabChallenge');
      await screenshot(page, `${name}-challenge`);
      assert(await page.isVisible('#missionChallenge'));
      assert(await page.isEnabled('#btnChallengeStart'));
      await inside(page, '#btnChallengeStart', viewport);
      await inside(page, '#btnChallengeClaim', viewport);
      await activate('#missionTabToday');
      assert.equal(await page.evaluate(() => document.querySelector('.mission-content').scrollTop), 0, 'tab changes reset scrolling');
      await page.evaluate(() => { const e = document.querySelector('.mission-content'); e.scrollTop = e.scrollHeight; });
      await activate('#btnQuestsClose');
      assert(await page.isHidden('#modalQuests'));
      if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'btnQuests');
      await activate('#btnQuests');
      assert.equal(await page.evaluate(() => document.querySelector('.mission-content').scrollTop), 0, 'reopening resets scrolling');
      await page.keyboard.press('Escape');
      assert(await page.isHidden('#modalQuests'));
      assert.deepEqual(errors, []);
      console.log(`Missions layout: ${name}, three tabs, seven days, rewards and reachable controls passed`);
    } finally { await context.close(); }
  }
}

async function testClaims(browser, touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { viewport, touch });
  try {
    await activate('#btnQuests');
    await failStorage(page);
    await activate('#btnCheckin');
    assert.equal(await page.textContent('#toast'), 'Unable to save the reward on this device. Please try again.');
    assert(await page.isEnabled('#btnCheckin'));
    assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, daily: __UI.save.daily.cycleDay, cat: __UI.save.bought.includes('pink-cat') })),
      { coins: 120, daily: 2, cat: false });
    const [toast, button] = await Promise.all([page.locator('#toast').boundingBox(), page.locator('#btnCheckin').boundingBox()]);
    assert(!overlap(toast, button), 'feedback must not cover the retry action');
    await screenshot(page, `${touch ? 'touch' : 'desktop'}-failure`);
    await restoreStorage(page);
    await activate('#btnCheckin');
    assert.equal(await page.evaluate(() => __UI.save.coins), 145);
    assert(await page.isDisabled('#btnCheckin'));
    assert.equal(await page.locator('#checkinDays .is-done').count(), 3);
    assert(await page.evaluate(() => __UI.save.bought.includes('pink-cat')));

    await failStorage(page);
    if (!touch) { await page.focus('[data-id="day-ready"]'); await page.keyboard.press('Enter'); }
    else await activate('[data-id="day-ready"]');
    assert.equal(await page.textContent('#toast'), 'Mission reward could not be saved. Please try again.');
    assert(await page.isEnabled('[data-id="day-ready"]'));
    assert.equal(await page.evaluate(() => __UI.save.coins), 145);
    assert.equal(await page.evaluate(() => Quests.state.items[1].claimed), false);
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.dataset.id), 'day-ready');
    await restoreStorage(page);
    if (!touch) await page.keyboard.press('Enter'); else await activate('[data-id="day-ready"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 175);
    assert(await page.isDisabled('[data-id="day-ready"]'));
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'missionTabToday');
    await activate('#missionTabWeekly');
    await failStorage(page);
    await activate('[data-id="week-ready"]');
    assert(await page.isEnabled('[data-id="week-ready"]'));
    assert.equal(await page.evaluate(() => __UI.save.coins), 175);
    await restoreStorage(page);
    await activate('[data-id="week-ready"]');
    assert.equal(await page.evaluate(() => __UI.save.coins), 295);
    assert(await page.isDisabled('[data-id="week-ready"]'));
    assert.deepEqual(await page.evaluate(() => {
      const save = JSON.parse(localStorage.getItem('snake-evo-save-v1'));
      return { coins: save.coins, day: save.daily.cycleDay, cat: save.bought.includes('pink-cat'),
        daily: save.missions.items[1].claimed, weekly: save.missions.weekly.items[1].claimed };
    }), { coins: 295, day: 3, cat: true, daily: true, weekly: true });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    await activate('#btnQuests');
    assert.equal(await page.evaluate(() => __UI.save.coins), 295);
    assert(await page.isDisabled('#btnCheckin'));
    assert(await page.isDisabled('[data-id="day-ready"]'));
    assert.deepEqual(errors, []);
    console.log(`Missions claims: ${touch ? 'simulated touch' : 'keyboard'}, atomic failure, retry and reload passed`);
  } finally { await context.close(); }
}

async function testKeyboard(browser) {
  const viewport = { width: 1024, height: 768 };
  const { context, page, errors } = await makePage(browser, { viewport });
  try {
    await page.click('#btnQuests');
    await page.focus('#modalQuests');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnQuestsClose');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'missionTabToday');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'missionTabWeekly');
    assert.equal(await page.getAttribute('#missionTabWeekly', 'aria-selected'), 'true');
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'missionTabChallenge');
    await page.keyboard.press('Home');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'missionTabToday');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnQuests');
    assert.deepEqual(errors, []);
    console.log('Missions keyboard: tab focus trap, arrow navigation and return focus passed');
  } finally { await context.close(); }
}

async function testCycleAndUtc(browser) {
  const viewport = { width: 1376, height: 768 };
  const seed = { coins: 0, tutorialSeen: true, bought: ['blue-snake'], skin: 'blue-snake', region: 'meadow' };
  const day = 86400000;
  const start = Date.UTC(2026, 0, 7, 23, 59);
  const { context, page, errors, activate } = await makePage(browser, { viewport, seed, date: start });
  try {
    await activate('#btnQuests');
    const offsets = [0, 60000, 3 * day + 60000, 4 * day + 60000, 5 * day + 60000, 6 * day + 60000, 7 * day + 60000];
    // Day 5 lands on a 3-day streak (+30 milestone); the rest are base rewards.
    const payouts = [15, 20, 25, 30, 70, 50, 75];
    let total = 0;
    for (let i = 0; i < payouts.length; i++) {
      await setTime(page, start + offsets[i]);
      assert.equal(await page.textContent('#btnCheckin'), `CLAIM +${payouts[i]}`);
      if (i === 4) {
        assert((await page.textContent('#checkinNote')).includes('Streak milestone at 3 days: +30 coins'),
          'the upcoming streak milestone is announced');
      }
      if (i === 6) {
        await failStorage(page);
        await activate('#btnCheckin');
        assert.deepEqual(await page.evaluate(() => ({ coins: __UI.save.coins, gifts: __UI.save.giftInbox.slice(), cycle: __UI.save.daily.cycleDay })),
          { coins: total, gifts: [], cycle: 6 }, 'failed seventh claim must not grant a gift');
        await restoreStorage(page);
      }
      await activate('#btnCheckin');
      total += payouts[i];
      assert.equal(await page.evaluate(() => __UI.save.coins), total);
      assert(await page.isDisabled('#btnCheckin'), 'cannot claim twice in one UTC day');
      assert.equal(await page.evaluate(() => __UI.save.daily.cycleDay), i + 1);
      if (i === 2) assert(await page.evaluate(() => __UI.save.bought.includes('pink-cat')), 'day three unlocks Pink Cat after missed days');
      if (i === 4) {
        assert((await page.textContent('#toast')).includes('streak milestone +30'),
          'the milestone payout is called out in the claim toast');
      }
    }
    assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox.slice()), ['giant']);
    assert.equal(total, 285);
    await setTime(page, start + 6 * day + 60000);
    assert.equal(await page.textContent('#btnCheckin'), 'UNAVAILABLE');
    assert(await page.isDisabled('#btnCheckin'));
    assert((await page.textContent('#checkinStreak')).includes('clock'));
    await setTime(page, start + 8 * day + 60000);
    assert.equal(await page.locator('#checkinDays .is-done').count(), 0, 'a new cycle starts on the next eligible day');
    // Day 9 of the run lands on a 7-day streak (+80 milestone).
    for (const [n, reward] of [[8, 15], [9, 100], [10, 125]]) {
      await setTime(page, start + n * day + 60000);
      assert.equal(await page.textContent('#btnCheckin'), `CLAIM +${reward}`);
      if (n === 9) {
        assert((await page.textContent('#checkinNote')).includes('Streak milestone at 7 days: +80 coins'),
          'the 7-day milestone is announced before claiming');
      }
      if (n === 10) assert((await page.textContent('#checkinNote')).includes('100 bonus coins'));
      await activate('#btnCheckin');
      total += reward;
    }
    assert.equal(await page.evaluate(() => __UI.save.coins), total);
    assert.deepEqual(await page.evaluate(() => __UI.save.giftInbox.slice()), ['giant']);
    // A stored future period blocks both daily and weekly mission claims.
    await page.evaluate(() => {
      Quests.state.date = '2099-01-01'; Quests.state.weekly.start = '2099-01-05';
      for (const item of [...Quests.state.items, ...Quests.state.weekly.items]) { item.progress = item.target; item.claimed = false; }
      Quests.save(); __UI.renderQuests();
    });
    assert(await page.locator('#questList .quest-claim').first().isDisabled());
    assert.equal(await page.locator('#questList .quest-claim').first().textContent(), 'CHECK CLOCK');
    await activate('#missionTabWeekly');
    assert.equal(await page.textContent('#weeklyDates'), 'Check device clock');
    assert.equal(await page.locator('#weeklyList .quest-claim').first().textContent(), 'CHECK CLOCK');
    assert.deepEqual(errors, []);
    console.log('Missions UTC: seven claims, missed days, clock rollback, gifts, duplicate protection and owned-skin compensation passed');
  } finally { await context.close(); }
}

async function testReturner(browser) {
  const viewport = { width: 1376, height: 768 };
  const seed = {
    coins: 120, tutorialSeen: true, bought: ['blue-snake'], skin: 'blue-snake', region: 'meadow',
    daily: { lastClaim: '', streak: 0, cycleDay: 0 },
    lastSeen: Date.UTC(2026, 0, 3, 12), // four days before DATE
  };
  const { context, page, errors } = await makePage(browser, { viewport, seed });
  try {
    assert.equal(await page.evaluate(() => __UI.save.coins), 370, 'four days away pays the 250 welcome-back gift');
    assert((await page.textContent('#toast')).includes('Welcome back! +250 coins'));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__UI.save);
    assert.equal(await page.evaluate(() => __UI.save.coins), 370, 'the gift pays once per absence');
    assert.deepEqual(errors, []);
    console.log('Retention returner: tiered welcome-back gift, stamped once per absence passed');
  } finally { await context.close(); }
}

async function testPeriodsAndChallenge(browser) {
  const viewport = { width: 1024, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { viewport });
  try {
    await activate('#btnQuests');
    await setTime(page, Date.UTC(2026, 0, 8, 0, 0));
    assert.equal(await page.evaluate(() => Quests.state.date), '2026-01-08');
    assert(await page.evaluate(() => Quests.state.items.every((q) => !q.claimed && q.progress === 0)));
    assert.equal(await page.evaluate(() => Quests.state.weekly.start), '2026-01-05');
    await setTime(page, Date.UTC(2026, 0, 12, 0, 0));
    await activate('#missionTabWeekly');
    assert.equal(await page.textContent('#weeklyDates'), '2026-01-12 - 2026-01-18 UTC');
    assert(await page.evaluate(() => Quests.state.weekly.items.every((q) => !q.claimed && q.progress === 0)));
    await activate('#missionTabChallenge');
    await activate('#btnChallengeStart');
    assert(await page.isHidden('#modalQuests'));
    assert.equal(await page.evaluate(() => __UI._lastMode), 'challenge');
    await page.waitForFunction(() => __UI.game && __UI.game.running);
    assert.deepEqual(errors, []);
    console.log('Missions periods: UTC midnight/Monday reset and daily challenge handoff passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testLayouts(browser);
    await testClaims(browser, false);
    await testClaims(browser, true);
    await testKeyboard(browser);
    await testCycleAndUtc(browser);
    await testReturner(browser);
    await testPeriodsAndChallenge(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
