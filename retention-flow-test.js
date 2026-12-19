/* Browser regressions for the three-run path, next goals and returner gifts. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SAVE_KEY = 'snake-evo-save-v1';
const DATE = Date.UTC(2026, 0, 7, 12);
const DAY = 86400000;

async function makePage(browser, { save = {}, failReturnerWrite = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await context.addInitScript(({ initial, now, fail }) => {
    if (!sessionStorage.getItem('retention-flow-seeded')) {
      sessionStorage.setItem('retention-flow-seeded', 'yes');
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true, ...initial }));
      localStorage.removeItem('snake-evo-analytics');
      localStorage.removeItem('snake-evo-analytics-consent');
      localStorage.removeItem('snake-evo-retention-analytics');
    }
    Date.now = () => now;
    if (fail) {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'snake-evo-save-v1') {
          let parsed = null;
          try { parsed = JSON.parse(value); } catch (e) { /* non-JSON writes are unrelated */ }
          // loadSave writes the old fixture first. Only the gift commit has
          // both the new timestamp and the new wallet balance.
          if (parsed && parsed.lastSeen === now && parsed.coins === 370) {
            throw new Error('Simulated returner gift storage failure');
          }
        }
        return original.call(this, key, value);
      };
    }
  }, { initial: save, now: DATE, fail: failReturnerWrite });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
  return { context, page, errors };
}

async function startGuidedRun(page) {
  if (await page.evaluate(() => __game.running && __game.player && __game.player.alive)) return;
  if (await page.isVisible('#modalRookie')) {
    await page.click('#btnRookieStart');
    if (await page.isVisible('#modalRookie')) await page.click('#btnRookieStart');
  }
  await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
}

async function finishRun(page, complete = false) {
  await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
  const state = await page.evaluate(() => ({ guided: !!__game.onboarding,
    complete: !!(__game.runObjective && __game.runObjective.complete) }));
  const completeGoal = complete || state.complete;
  await page.evaluate((completeGoal) => {
    const g = __game, p = g.player;
    cancelAnimationFrame(g.raf);
    p.spawnGuard = 0;
    p.up.shield = 0;
    g.adventure.effects = {};
    if (completeGoal && g.runObjective) {
      g.runObjective.progress = g.runObjective.target;
      g.runObjective.complete = true;
    }
    if (!g._kill(p, null, 'wall')) throw new Error('Expected player elimination');
    g._finalizeDeath();
  }, completeGoal);
  await page.waitForSelector(state.guided && !completeGoal ? '#modalRookie.show' : '#modalEnd.show');
}

async function completeGuidedObjective(page, step) {
  const snapshot = await page.evaluate((stepNumber) => {
    const g = __game, p = g.player;
    cancelAnimationFrame(g.raf);
    g.paused = true;
    if (stepNumber === 1) {
      for (let i = 0; i < 3; i++) g.foods.push({ x: p.x, y: p.y, r: 4, value: 0.34, score: 3, glow: 0, phase: 0 });
      g._eatFood();
    } else if (stepNumber === 2) {
      g.elapsed = 20;
      g.runObjective.update(20);
    } else {
      g.adventure.collect('coin');
      g.adventure.collect('coin');
    }
    __UI.renderOnboardingHud(g);
    return g.runObjective.snapshot();
  }, step);
  assert.equal(snapshot.complete, true, `step ${step} objective must complete through its real hook`);
  assert.equal(snapshot.progress, snapshot.target);
  assert.equal(await page.getAttribute('#onboardingTrack', 'aria-valuenow'), String(snapshot.target));
}

async function testThreeRunPath(browser) {
  const { context, page, errors } = await makePage(browser, { save: { tutorialSeen: false } });
  try {
    await page.click('#btnStart');
    await page.waitForSelector('#modalRookie.show');
    await startGuidedRun(page);
    for (let run = 1; run <= 3; run++) {
      assert.equal(await page.evaluate(() => __game.onboarding.step), run);
      assert.equal(await page.evaluate(() => __game.runObjective.guided), true);
      assert.equal(await page.isVisible('#onboardingHud'), true);
      if (run === 1) {
        // A death without the goal keeps step 1 and opens the approved retry art.
        await finishRun(page, false);
        assert.equal(await page.getAttribute('#modalRookie', 'data-view'), 'retry');
        assert.equal(await page.evaluate(() => __UI.save.onboarding.completedRuns), 0);
        await page.click('#btnRookieRetry');
        await page.waitForFunction(() => __game.running && __game.player.alive);
        assert.equal(await page.evaluate(() => __game.onboarding.step), 1);
      }
      if (run === 2) {
        // Quitting is not a finished run and must not consume guide step 2.
        await page.click('#btnPause');
        await page.click('#btnQuit');
        assert.equal(await page.evaluate(() => __UI.save.onboarding.completedRuns), 1);
        await page.click('#btnStart');
        await startGuidedRun(page);
        assert.equal(await page.evaluate(() => __game.onboarding.step), 2);
      }
      await completeGuidedObjective(page, run);
      await finishRun(page);
      assert.equal(await page.evaluate(() => __UI.save.onboarding.completedRuns), run);
      if (run < 3) {
        assert((await page.textContent('#nextGoalTitle')).includes(`ROOKIE RUN ${run + 1} OF 3`));
        await page.click('#btnNextGoal');
        await startGuidedRun(page);
      }
    }
    assert.equal(await page.evaluate(() => __UI.save.onboarding.completed), true);
    const events = await page.evaluate(() => Analytics.dump());
    assert(events.some((event) => event.name === 'onboarding_complete'));
    assert.equal(events.filter((event) => event.name === 'tutorial_done').length, 1,
      'later guided briefings do not repeat the first-tutorial event');
    assert(events.some((event) => event.name === 'onboarding_retry_shown'));
    assert(events.some((event) => event.name === 'session_run' && event.props.status === 'started'));
    assert(events.some((event) => event.name === 'session_run' && event.props.status === 'finished'));
    const end = events.find((event) => event.name === 'game_end');
    assert(end && !Object.prototype.hasOwnProperty.call(end.props, 'trace'), 'raw input traces stay out of analytics');
    assert.deepEqual(errors, []);
    console.log('Retention flow: completion-gated runs, same-step retry, quit protection and analytics passed');
  } finally { await context.close(); }
}

async function testRetryDestinations(browser) {
  for (const destination of ['missions', 'season', 'checkin']) {
    const { context, page, errors } = await makePage(browser, { save: { tutorialSeen: false } });
    try {
      await page.click('#btnStart');
      await startGuidedRun(page);
      await finishRun(page, false);
      const button = destination === 'missions' ? '#btnRookieMissions'
        : destination === 'season' ? '#btnRookiePass' : '#btnRookieCheckin';
      await page.click(button);
      assert(await page.isVisible('#page-home.active'));
      if (destination === 'season') assert(await page.isVisible('#modalSeason'));
      else {
        assert(await page.isVisible('#modalQuests'));
        assert.equal(await page.getAttribute('#missionTabToday', 'aria-selected'), 'true');
      }
      assert.deepEqual(errors, []);
      console.log(`Retention flow: retry opens the existing ${destination} destination`);
    } finally { await context.close(); }
  }

  const details = await makePage(browser, { save: { tutorialSeen: false } });
  try {
    await details.page.click('#btnStart');
    await startGuidedRun(details.page);
    await finishRun(details.page, false);
    await details.page.click('#btnRookieResults');
    assert(await details.page.isVisible('#modalEnd'));
    assert(await details.page.isHidden('#modalRookie'));
    await details.page.click('#btnHome');
    assert(await details.page.isVisible('#page-home.active'));
    assert.deepEqual(details.errors, []);

    const skipped = await makePage(browser, { save: { tutorialSeen: false } });
    try {
      await skipped.page.click('#btnStart');
      await startGuidedRun(skipped.page);
      await finishRun(skipped.page, false);
      await skipped.page.click('#btnRookieSkip');
      await skipped.page.waitForFunction(() => __game.running && __game.player.alive);
      assert.equal(await skipped.page.evaluate(() => __UI.save.onboarding.skipped), true);
      assert(await skipped.page.isHidden('#modalRookie'));
      assert.deepEqual(skipped.errors, []);
      console.log('Retention flow: retry details and skip remain usable');
    } finally { await skipped.context.close(); }
  } finally { await details.context.close(); }
}

function claimedGoals() {
  const item = (period, index) => ({
    id: `${period}-done-${index}`, type: 'eat', mode: 'sum', target: 1, reward: 10,
    title: 'Finished goal', desc: 'Reward already claimed', progress: 1, claimed: true,
  });
  return { missions: {
    date: '2026-01-07', items: [0, 1, 2].map((index) => item('day', index)),
    weekly: { start: '2026-01-05', items: [0, 1, 2].map((index) => item('week', index)) },
  } };
}

async function testNextGoalDestinations(browser) {
  const allPassTiers = [1, 2, 3, 4, 5];
  const cases = [
    {
      name: 'check-in', goal: 'DAILY CHECK-IN',
      save: {
        games: 4, coins: 0, daily: { lastClaim: '2026-01-06', streak: 1, cycleDay: 1 },
        season: { cycle: 0, xp: 0, claimed: allPassTiers }, ...claimedGoals(),
      },
      async check(page) {
        assert(await page.isVisible('#modalQuests'));
        assert.equal(await page.getAttribute('#missionTabToday', 'aria-selected'), 'true');
        assert.equal(await page.isDisabled('#btnCheckin'), false);
        const before = await page.evaluate(() => __UI.save.coins);
        await page.click('#btnCheckin');
        assert.equal(await page.evaluate(() => __UI.save.coins) - before, 20);
        assert.equal(await page.evaluate(() => __UI.save.daily.cycleDay), 2);
      },
    },
    {
      name: 'practice pass', goal: 'CLAIM PRACTICE PASS',
      save: {
        games: 4, coins: 0, daily: { lastClaim: '2026-01-07', streak: 1, cycleDay: 1 },
        season: { cycle: 0, xp: 40, claimed: [] },
        dailyChallenge: { date: '2026-01-07', claimed: true }, ...claimedGoals(),
      },
      async check(page) {
        assert(await page.isVisible('#modalSeason'));
        const tier = page.locator('#seasonList [data-tier="1"]');
        assert.equal(await tier.isEnabled(), true);
        const before = await page.evaluate(() => __UI.save.coins);
        await tier.click();
        assert.equal(await page.evaluate(() => __UI.save.coins) - before, 25);
        assert((await page.evaluate(() => __UI.save.season.claimed)).includes(1));
      },
    },
    {
      name: 'daily challenge', goal: 'TRY DAILY CHALLENGE',
      save: {
        games: 4, coins: 0, daily: { lastClaim: '2026-01-07', streak: 1, cycleDay: 1 },
        season: { cycle: 0, xp: 800, claimed: allPassTiers },
        dailyChallenge: { date: '2026-01-06', id: 'sprout', best: 60, completed: true, claimed: true },
        ...claimedGoals(),
      },
      async check(page) {
        assert(await page.isVisible('#modalQuests'));
        assert.equal(await page.getAttribute('#missionTabChallenge', 'aria-selected'), 'true');
        assert(await page.isVisible('#missionChallenge'));
        assert.equal(await page.isDisabled('#btnChallengeStart'), false);
        await page.click('#btnChallengeStart');
        await page.waitForFunction(() => __game.running && __game.challenge);
        assert.equal(await page.evaluate(() => __UI._lastMode), 'challenge');
        assert(await page.isVisible('#challengeHud'));
        await finishRun(page);
        assert.equal(await page.evaluate(() => __UI.save.onboarding.completedRuns), 0,
          'a challenge finish never consumes a rookie guide run');
      },
    },
  ];
  for (const testCase of cases) {
    const { context, page, errors } = await makePage(browser, { save: testCase.save });
    try {
      // Finish a real active solo run so the result is opened over #page-game,
      // not over the home page used by synthetic result fixtures.
      await page.click('#btnStart');
      await finishRun(page);
      assert.equal(await page.textContent('#nextGoalTitle'), testCase.goal);
      await page.click('#btnNextGoal');
      assert(await page.isVisible('#page-home.active'),
        `${testCase.name} destination returns from the game page to home`);
      await testCase.check(page);
      assert.deepEqual(errors, []);
      console.log(`Retention flow: next goal opens and uses the existing ${testCase.name} system`);
    } finally { await context.close(); }
  }
}

async function testNextGoalAndReturner(browser) {
  const ready = { id: 'day-ready', type: 'play', mode: 'sum', target: 1, reward: 20,
    title: 'Warm Up', desc: 'Finish a solo run', progress: 1, claimed: false };
  const other = { id: 'day-other', type: 'eat', mode: 'sum', target: 10, reward: 10,
    title: 'Snack', desc: 'Eat food', progress: 0, claimed: true };
  const weekly = [0, 1, 2].map((index) => ({ id: `week-${index}`, type: 'play', mode: 'sum', target: 5,
    reward: 10, title: 'Weekly', desc: 'Finish runs', progress: 5, claimed: true }));
  const next = await makePage(browser, { save: {
    tutorialSeen: true, games: 2, coins: 0,
    daily: { lastClaim: '2026-01-07', streak: 1, cycleDay: 1 },
    missions: { date: '2026-01-07', items: [ready, other, { ...other, id: 'day-third' }],
      weekly: { start: '2026-01-05', items: weekly } },
  } });
  try {
    await next.page.evaluate(() => __UI.showEnd({ mode: 'online', score: 100, kills: 0, time: 10,
      length: 5, peakLength: 5, region: 'meadow' }));
    await next.page.waitForSelector('#modalEnd.show');
    assert.equal(await next.page.textContent('#nextGoalTitle'), 'CLAIM DAILY REWARD');
    await next.page.click('#btnNextGoal');
    assert(await next.page.isVisible('#modalQuests'));
    assert.equal(await next.page.getAttribute('#missionTabToday', 'aria-selected'), 'true');
    assert.deepEqual(next.errors, []);
    console.log('Retention flow: ready next goal opens the existing daily mission UI');
  } finally { await next.context.close(); }

  const returning = await makePage(browser, { save: {
    tutorialSeen: true, coins: 120, giftInbox: [], lastSeen: DATE - 4 * DAY,
  } });
  try {
    assert.equal(await returning.page.evaluate(() => __UI.save.coins), 370);
    assert.deepEqual(await returning.page.evaluate(() => __UI.save.giftInbox), ['shield']);
    assert(await returning.page.isVisible('#modalReturner'));
    assert((await returning.page.textContent('#returnerMessage')).includes('Bubble Shield'));
    await returning.page.click('#btnReturnerMissions');
    assert(await returning.page.isVisible('#modalQuests'));
    assert.deepEqual(returning.errors, []);
    console.log('Retention flow: returner gift contains a usable starter skill and mission shortcut');
  } finally { await returning.context.close(); }
}

async function testFailedReturnerWrite(browser) {
  const oldSeen = DATE - 4 * DAY;
  const { context, page, errors } = await makePage(browser, {
    save: { tutorialSeen: true, coins: 120, giftInbox: [], lastSeen: oldSeen }, failReturnerWrite: true,
  });
  try {
    const state = await page.evaluate((previousSeen) => ({
      coins: __UI.save.coins, gifts: __UI.save.giftInbox.slice(), lastSeen: __UI.save.lastSeen,
      stored: JSON.parse(localStorage.getItem('snake-evo-save-v1')),
      giftEvent: Analytics.dump().some((event) => event.name === 'returner_gift'),
      giftModal: document.querySelector('#modalReturner').classList.contains('show'),
      toast: document.querySelector('#toast').textContent, previousSeen,
    }), oldSeen);
    assert.equal(state.coins, 120);
    assert.deepEqual(state.gifts, []);
    assert.equal(state.lastSeen, oldSeen);
    assert.equal(state.stored.coins, 120);
    assert.equal(state.stored.lastSeen, oldSeen);
    assert.equal(state.giftEvent, false);
    assert.equal(state.giftModal, false);
    assert(state.toast.includes('Unable to save returning-player progress'));
    assert.deepEqual(errors, []);
    console.log('Retention flow: failed gift write rolls back every field and suppresses success feedback');
  } finally { await context.close(); }
}

async function testAnalyticsConsent(browser) {
  const { context, page, errors } = await makePage(browser, { save: { tutorialSeen: true, games: 2 } });
  try {
    await page.evaluate(() => {
      window.__adapterEvents = [];
      Analytics.setAdapter((event) => window.__adapterEvents.push(event.name));
      Analytics.track('consent_probe');
    });
    assert.deepEqual(await page.evaluate(() => window.__adapterEvents), [], 'default is local-only');
    await page.click('#page-home .home-actions [data-page="settings"]');
    await page.click('#analyticsToggle');
    assert.equal(await page.evaluate(() => Analytics.consent), 'granted');
    await page.evaluate(() => Analytics.track('consent_probe'));
    assert((await page.evaluate(() => window.__adapterEvents)).includes('consent_probe'),
      'the explicit consent setting and subsequent probe may reach the adapter');
    const retention = await page.evaluate((now) => {
      const cohort = { firstSeenAt: Date.UTC(2025, 11, 1) };
      const first = Analytics.retention(cohort, now);
      const second = Analytics.retention(cohort, now);
      return { first, second, names: Analytics.dump().map((event) => event.name) };
    }, DATE);
    assert.deepEqual(retention.first.sent, [1, 7, 30]);
    assert.deepEqual(retention.second.sent, []);
    for (const day of [1, 7, 30]) assert(retention.names.includes(`retention_d${day}`));
    assert.deepEqual(errors, []);
    console.log('Retention flow: consent gates adapters and D1/D7/D30 events are emitted once');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testThreeRunPath(browser);
    await testRetryDestinations(browser);
    await testNextGoalDestinations(browser);
    await testNextGoalAndReturner(browser);
    await testFailedReturnerWrite(browser);
    await testAnalyticsConsent(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
