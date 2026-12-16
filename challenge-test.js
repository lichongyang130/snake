/* Shared UTC daily challenge: live rules, results, rewards and recovery. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.CHALLENGE_SCREENSHOTS_DIR;
const DAY = 86400000;
const EXPECTED = {
  sprout: { title: 'Super Sprouts', objective: 'Reach a peak length of 60', rule: 'Food grows you 50% more.', target: 60, reward: 100, partial: 30 },
  rainbow: { title: 'Rainbow Rush', objective: 'Score 700 points', rule: 'Food is worth double score.', target: 700, reward: 100, partial: 350 },
  treasure: { title: 'Treasure Trail', objective: 'Collect 6 adventure items', rule: 'Adventure items appear more often.', target: 6, reward: 100, partial: 3 },
  rivals: { title: 'Wild Rivals', objective: 'Knock out 3 rivals', rule: 'Rival snakes move 20% faster.', target: 3, reward: 100, partial: 1 },
  shadow: { title: 'Shadow Rush', objective: 'Defeat the Shadow Serpent', rule: 'The boss appears at 650 score.', target: 1, reward: 150, partial: 0 },
};

async function makePage(browser, { date, viewport = { width: 1376, height: 768 }, touch = false }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await context.addInitScript((now) => {
    if (!sessionStorage.getItem('challenge-test-seeded')) {
      sessionStorage.setItem('challenge-test-seeded', 'yes');
      sessionStorage.setItem('challenge-test-time', String(now));
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true, coins: 200,
        region: 'abyss', bought: ['blue-snake'], skin: 'blue-snake', supplies: ['shield', 'boots'], giftInbox: ['giant'] }));
    }
    Date.now = () => Number(sessionStorage.getItem('challenge-test-time'));
  }, date);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
  const activate = (selector) => touch ? page.tap(selector) : page.click(selector);
  return { context, page, errors, activate };
}
async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `challenge-${name}.png`) });
}
async function setTime(page, time, render = false) {
  await page.evaluate(({ now, refresh }) => {
    sessionStorage.setItem('challenge-test-time', String(now));
    if (refresh) __UI.renderQuests();
  }, { now: time, refresh: render });
}
async function failStorage(page) {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreChallengeStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'snake-evo-save-v1') throw new Error('Simulated storage failure');
      return original.call(this, key, value);
    };
  });
}
async function restoreStorage(page) { await page.evaluate(() => window.__restoreChallengeStorage()); }
async function openChallenge(activate) { await activate('#btnQuests'); await activate('#missionTabChallenge'); }

// Exercise the actual game-end pipeline with controlled summary values. The V2
// mechanics suite separately tests food, AI, items and boss effects in play.
async function finishRun(page, value) {
  await page.evaluate((amount) => {
    const g = __game; cancelAnimationFrame(g.raf); g.player.spawnGuard = 0;
    switch (g.challenge.id) {
      case 'sprout': g.player.peakLength = amount; break;
      case 'rainbow': g.player.score = amount; break;
      case 'treasure': g.adventure.itemsCollected = amount; break;
      case 'rivals': g.rivalKills = amount; break;
      case 'shadow': g.bossKills = amount; break;
      default: throw new Error('Unexpected challenge');
    }
    if (!g._kill(g.player, null, 'wall')) throw new Error('Could not finish challenge run');
    g._finalizeDeath();
  }, value);
  assert(await page.isVisible('#modalEnd'));
}

async function findDates(browser) {
  const { context, page } = await makePage(browser, { date: Date.UTC(2026, 0, 1, 12) });
  try {
    return await page.evaluate(() => {
      const out = {};
      for (let i = 0; i < 100 && Object.keys(out).length < 5; i++) {
        const time = Date.UTC(2026, 0, 1 + i, 12);
        const rule = DailyChallenge.current(time);
        if (!out[rule.id]) out[rule.id] = time;
      }
      return out;
    });
  } finally { await context.close(); }
}

async function testRule(browser, id, date, touch) {
  const expected = EXPECTED[id];
  const viewport = touch ? { width: 390, height: 844 } : { width: 1376, height: 768 };
  const { context, page, errors, activate } = await makePage(browser, { date, viewport, touch });
  try {
    const actual = await page.evaluate(() => {
      const rule = DailyChallenge.current();
      const original = Math.random; Math.random = () => 0.999;
      const repeat = DailyChallenge.current(); Math.random = original;
      return { rule, repeat };
    });
    assert.equal(actual.rule.id, id);
    assert.deepEqual(actual.rule, actual.repeat);
    for (const key of ['title', 'objective', 'rule', 'target', 'reward']) assert.equal(actual.rule[key], expected[key]);
    await openChallenge(activate);
    assert.equal(await page.textContent('#challengeTitle'), expected.title);
    assert.equal(await page.textContent('#challengeRule'), expected.rule);
    assert.equal(await page.textContent('#challengeGoal'), expected.objective);
    assert.equal(await page.textContent('#challengeReward'), `REWARD: ${expected.reward} COINS`);
    assert.equal(await page.getAttribute('#challengeProgress', 'aria-valuemax'), String(expected.target));
    assert.equal(await page.getAttribute('#challengeProgress', 'aria-valuenow'), '0');
    assert.equal(await page.textContent('#btnChallengeClaim'), 'REWARD LOCKED');
    assert(await page.isDisabled('#btnChallengeClaim'));
    assert.equal(await page.getAttribute('.quest-stage', 'data-challenge-state'), 'progress');
    await screenshot(page, `${id}-locked`);
    await activate('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    assert.deepEqual(await page.evaluate(() => ({ id: __game.challenge.id, region: __game.region.id,
      slots: __game.adventure.slots.slice(), supplies: __UI.save.supplies.slice(), gifts: __UI.save.giftInbox.slice() })),
    { id, region: 'meadow', slots: [null, null], supplies: ['shield', 'boots'], gifts: ['giant'] });
    await finishRun(page, expected.partial);
    const incomplete = await page.textContent('#endStats');
    assert(incomplete.includes(`${expected.title}: ${expected.partial} / ${expected.target}. Try again before UTC reset.`), incomplete);
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.best), expected.partial);
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.completed), false);
    await screenshot(page, `${id}-try-again`);
    await activate('#btnRestart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    await finishRun(page, expected.target);
    assert((await page.textContent('#endStats')).includes('Challenge complete! Claim in Daily Challenge.'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.completed), true);
    await screenshot(page, `${id}-complete`);
    await activate('#btnHome');
    await activate('#btnQuests'); // The challenge tab remains selected.
    assert.equal(await page.getAttribute('#missionTabChallenge', 'aria-selected'), 'true');
    assert.equal(await page.getAttribute('#challengeProgress', 'aria-valuenow'), String(expected.target));
    assert.equal(await page.textContent('#btnChallengeClaim'), `CLAIM +${expected.reward}`);
    assert.equal(await page.getAttribute('.quest-stage', 'data-challenge-state'), 'ready');
    await screenshot(page, `${id}-claimable`);
    const before = await page.evaluate(() => __UI.save.coins);
    await failStorage(page);
    await activate('#btnChallengeClaim');
    assert.equal(await page.evaluate(() => __UI.save.coins), before);
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.claimed), false);
    assert(await page.isEnabled('#btnChallengeClaim'));
    await restoreStorage(page);
    await activate('#btnChallengeClaim');
    assert.equal(await page.evaluate(() => __UI.save.coins), before + expected.reward);
    assert.equal(await page.textContent('#btnChallengeClaim'), 'CLAIMED');
    assert.equal(await page.getAttribute('.quest-stage', 'data-challenge-state'), 'claimed');
    await screenshot(page, `${id}-claimed`);
    assert.equal(await page.evaluate(() => DailyChallenge.claim(__UI.save)), 0, 'a reward cannot be claimed twice');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    await openChallenge(activate);
    assert.equal(await page.textContent('#btnChallengeClaim'), 'CLAIMED');
    assert.equal(await page.evaluate(() => __UI.save.coins), before + expected.reward);
    // A replay after claiming must not tell the player to claim it again.
    await activate('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    await finishRun(page, expected.partial);
    assert((await page.textContent('#endStats')).includes('Challenge reward already claimed. You can play again.'));
    assert.deepEqual(errors, []);
    console.log(`Daily challenge: ${id}, real result pipeline, retry, one-time claim and replay passed`);
  } finally { await context.close(); }
}

async function testClockAndFailure(browser, date) {
  const { context, page, errors, activate } = await makePage(browser, { date });
  try {
    await openChallenge(activate);
    const oldDate = await page.evaluate(() => __UI.save.dailyChallenge.date);
    // The calendar changes while the existing tab remains open. A failed
    // rollover save must not silently discard the previous day's state.
    await setTime(page, date + DAY);
    await failStorage(page);
    await activate('#btnChallengeStart');
    assert(await page.isVisible('#modalQuests'));
    assert(await page.isDisabled('#btnChallengeStart'));
    assert.equal(await page.textContent('#btnChallengeClaim'), 'SAVE FAILED');
    assert((await page.textContent('#challengeWarning')).includes('unable to save'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.date), oldDate);
    await screenshot(page, 'rollover-save-failed');
    await restoreStorage(page);
    assert(await page.isVisible('#btnChallengeRetry'));
    await activate('#btnChallengeRetry');
    assert(await page.isEnabled('#btnChallengeStart'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'btnChallengeStart');
    assert(await page.isHidden('#challengeWarning'));
    const newDate = await page.evaluate(() => __UI.save.dailyChallenge.date);
    assert.notEqual(newDate, oldDate);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('snake-evo-save-v1')).dailyChallenge.date), newDate);
    await setTime(page, date, true);
    assert(await page.isDisabled('#btnChallengeStart'));
    assert.equal(await page.textContent('#btnChallengeClaim'), 'CHECK CLOCK');
    assert.equal(await page.getAttribute('#challengeProgress', 'aria-valuetext'), 'Check device clock');
    assert((await page.textContent('#challengeWarning')).includes('Check the device clock'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.date), newDate);
    await screenshot(page, 'clock-rollback');
    await setTime(page, date + DAY, true);
    assert(await page.isEnabled('#btnChallengeStart'));
    await activate('#btnChallengeStart');
    await page.waitForFunction(() => __game.running && __game.challenge);
    await setTime(page, date + 2 * DAY);
    await page.evaluate(() => {
      const g = __game; cancelAnimationFrame(g.raf); g.player.peakLength = 200; g.player.score = 10000;
      g.adventure.itemsCollected = 10; g.rivalKills = 10; g.bossKills = 1; g.player.spawnGuard = 0;
      g._kill(g.player, null, 'wall'); g._finalizeDeath();
    });
    assert((await page.textContent('#endStats')).includes('Challenge expired at the UTC reset.'));
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.completed), false);
    assert.equal(await page.evaluate(() => __UI.save.dailyChallenge.claimed), false);
    await screenshot(page, 'expired');
    assert.deepEqual(errors, []);
    console.log('Daily challenge: rollover save failure/retry, clock rollback and expired run passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    const dates = await findDates(browser);
    assert.deepEqual(Object.keys(dates).sort(), Object.keys(EXPECTED).sort(), 'all five rules are reachable');
    for (const [i, id] of Object.keys(EXPECTED).entries()) await testRule(browser, id, dates[id], i % 2 === 1);
    await testClockAndFailure(browser, dates.rainbow);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
