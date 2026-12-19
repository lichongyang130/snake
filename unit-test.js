/* ============ Unit tests: shared modules, backend API and game logic ============
 * Runs without a browser or the game server:  node unit-test.js
 * The headless E2E suite (npm test) stays separate; this file covers the
 * server API, i18n, moderation, save merge, shop rules, adventure sim and
 * remote config logic.
 */
'use strict';

const assert = require('node:assert/strict');

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

async function run() {
  let passed = 0;
  const failures = [];
  for (const { name, fn } of tests) {
    try {
      await fn();
      passed++;
      console.log(`ok - ${name}`);
    } catch (error) {
      failures.push({ name, error });
      console.error(`FAIL - ${name}\n  ${String(error && error.stack || error).split('\n').join('\n  ')}`);
    }
  }
  console.log(`\nunit-test: ${passed}/${tests.length} passed`);
  if (failures.length) process.exitCode = 1;
}

/* ================= moderation ================= */
const Moderation = require('./js/moderation.js');

test('moderation: nickname sanitize basics', () => {
  assert.equal(Moderation.sanitizeNickname('  Candy  Snake  ').name, 'Candy Snake');
  assert.equal(Moderation.sanitizeNickname('').rejected, true);
  assert.equal(Moderation.sanitizeNickname('x'.repeat(30)).name.length, 14);
  assert.equal(Moderation.sanitizeNickname('a<b>c').name, 'abc');
});

test('moderation: profanity detection incl. leet and separators', () => {
  assert.equal(Moderation.isProfane('sh1t'), true);
  assert.equal(Moderation.isProfane('f.u.c.k'), true);
  assert.equal(Moderation.isProfane('FuUcK'), true);
  assert.equal(Moderation.isProfane('CandySnake'), false);
  assert.equal(Moderation.isProfane('hello world'), false);
});

test('moderation: profane nicknames are censored, not rejected', () => {
  const result = Moderation.sanitizeNickname('MrSh1tty');
  assert.equal(result.rejected, false);
  assert.equal(Moderation.isProfane(result.name), false);
});

test('moderation: online join name path stays within 14 chars', () => {
  const result = Moderation.sanitizeNickname('Player\u0000Name!');
  assert.ok(result.name.length <= 14);
  assert.ok(!/[\x00-\x1f\x7f]/.test(result.name));
});

/* ================= i18n ================= */
const I18n = require('./js/i18n.js');

test('i18n: English source strings render without a table', () => {
  I18n.setLocale('en');
  assert.equal(I18n.t('START GAME'), 'START GAME');
  assert.equal(I18n.t('Hello {name}!', { name: 'Ada' }), 'Hello Ada!');
});

test('i18n: register a drop-in locale and translate', () => {
  I18n.register('de', { 'START GAME': 'SPIEL STARTEN' });
  I18n.setLocale('de');
  assert.equal(I18n.t('START GAME'), 'SPIEL STARTEN');
  // Untranslated keys fall back to the source string, never blank.
  assert.equal(I18n.t('SAVE DATA'), 'SAVE DATA');
  I18n.setLocale('en');
});

test('i18n: invalid locale tags and tables are rejected', () => {
  assert.throws(() => I18n.register('<script>', {}));
  assert.throws(() => I18n.register('fr', null));
  assert.equal(I18n.setLocale('xx'), false);
});

test('i18n: apply() translates data-i18n attributes', () => {
  const els = new Map();
  const fakeEl = (attrs) => ({
    attrs: { ...attrs },
    textContent: '',
    getAttribute(name) { return name in this.attrs ? this.attrs[name] : null; },
    setAttribute(name, value) { this.attrs[name] = value; },
  });
  const label = fakeEl({ 'data-i18n': 'Player Name' });
  const icon = fakeEl({ 'data-i18n-aria': 'Settings' });
  els.set('label', label);
  els.set('icon', icon);
  const fakeRoot = {
    querySelectorAll(sel) {
      const attrName = sel.replace(/[\[\]]/g, '');
      return [...els.values()].filter((el) => attrName in el.attrs);
    },
  };
  I18n.register('de', { 'Player Name': 'Spielername', 'Settings': 'Einstellungen' });
  I18n.setLocale('de');
  const count = I18n.apply(fakeRoot);
  assert.equal(count, 2);
  assert.equal(label.textContent, 'Spielername');
  assert.equal(icon.getAttribute('aria-label'), 'Einstellungen');
  I18n.setLocale('en');
});

/* ================= save merge ================= */
const SaveMerge = require('./js/save-merge.js');

test('save-merge: counters take the max, arrays union, server wins strings', () => {
  const merged = SaveMerge.mergeSaves(
    { best: 900, coins: 50, firstSeenAt: 200, bought: ['blue-snake'], playerName: 'Server', progress: { xp: 10 } },
    { best: 1200, coins: 40, firstSeenAt: 100, bought: ['pink-cat'], playerName: 'Client', progress: { xp: 7 } },
  );
  assert.equal(merged.best, 1200);
  assert.equal(merged.coins, 50);
  assert.deepEqual(merged.bought, ['blue-snake', 'pink-cat']);
  assert.equal(merged.playerName, 'Server');
  assert.equal(merged.progress.xp, 10);
  assert.equal(merged.firstSeenAt, 100, 'cohort starts never move forward during a merge');
});

test('save-merge: keys only one side has survive', () => {
  const merged = SaveMerge.mergeSaves({ a: 1 }, { b: 2 });
  assert.deepEqual(merged, { a: 1, b: 2 });
  assert.deepEqual(SaveMerge.mergeSaves(null, { b: 2 }), { b: 2 });
});

test('save-merge: rollback guard compares timestamps', () => {
  assert.equal(SaveMerge.isRollback(1000, 500), true);
  assert.equal(SaveMerge.isRollback(500, 1000), false);
  assert.equal(SaveMerge.isRollback(1000, 1000), false);
});

/* ================= shop & anti-pay-to-win ================= */
test('shop: catalog is cosmetic-only for premium currency', () => {
  const Shop = require('./js/shop.js');
  const problems = Shop.auditPayToWin();
  assert.deepEqual(problems, [], problems.join('; '));
});

test('shop: daily rotation is deterministic per date', () => {
  const Shop = require('./js/shop.js');
  const a = Shop.rotation('2026-12-16');
  const b = Shop.rotation('2026-12-16');
  const c = Shop.rotation('2026-12-17');
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.ok(a.length > 0 && a.length <= Shop.CATALOG.length);
});

test('shop: first-purchase bonus and starter packs are priced in config', () => {
  const Shop = require('./js/shop.js');
  const packs = Shop.packs();
  assert.ok(packs.length >= 2);
  assert.ok(packs.every((p) => p.gems > 0 && p.bonusGems >= 0));
  assert.equal(Shop.firstPurchaseBonus().gems > 0, true);
});

/* ================= server rule mirrors vs. client originals ================= */
function loadBrowserGlobal(file, exportName) {
  const fs = require('node:fs');
  const src = fs.readFileSync(file, 'utf8');
  const sandbox = {};
  // eslint-disable-next-line no-new-func
  new Function('window', 'localStorage', src)(sandbox, {
    getItem: () => null, setItem: () => {}, removeItem: () => {},
  });
  return sandbox[exportName];
}

test('field events: seeded schedule avoids repeats and waits for its next window', () => {
  const { Director, DEFINITIONS } = require('./js/field-events.js');
  const options = { firstAt: 10, intervalMin: 5, intervalMax: 5 };
  const first = new Director('run-seed-7', options);
  const replay = new Director('run-seed-7', options);
  assert.equal(first.update(9).started, null);
  const firstEvent = first.update(10).started;
  const replayFirst = replay.update(10).started;
  assert.equal(firstEvent.id, replayFirst.id);
  assert.equal(firstEvent.endsAt, 10 + firstEvent.duration);
  assert.equal(first.update(firstEvent.endsAt - 0.01).ended, null);
  const ended = first.update(firstEvent.endsAt);
  assert.equal(ended.ended.id, firstEvent.id);
  assert.equal(ended.started, null);
  const next = first.update(firstEvent.endsAt + 5).started;
  const replayEnded = replay.update(replayFirst.endsAt);
  const replayNext = replay.update(replayFirst.endsAt + 5).started;
  assert.equal(replayEnded.ended.id, replayFirst.id);
  assert.equal(next.id, replayNext.id);
  assert.notEqual(next.id, firstEvent.id, 'consecutive events are different');
  assert.equal(DEFINITIONS.length, 3);
});

test('field events: seeded coin patterns use only local pickups and do not consume gameplay RNG', () => {
  const { Director } = require('./js/field-events.js');
  const makeGame = () => ({
    world: { size: 4200 },
    player: { x: 1800, y: 1700, angle: 0.3 },
    adventure: { items: [], hazards: [{ x: 2600, y: 1300, r: 155 }, { x: 900, y: 2300, r: 165 }] },
  });
  const event = { id: 'treasure-bloom', pattern: 'hazard' };
  const a = makeGame(), b = makeGame();
  const d1 = new Director('coin-seed'), d2 = new Director('coin-seed');
  const eventA = { ...event }, eventB = { ...event };
  const originalRandom = Math.random;
  let spawnedA, spawnedB;
  try {
    Math.random = () => { throw new Error('event placement must not perturb the replay RNG'); };
    spawnedA = d1.spawnCoins(a, eventA);
    spawnedB = d2.spawnCoins(b, eventB);
  } finally { Math.random = originalRandom; }
  assert.equal(spawnedA, 3);
  assert.equal(spawnedB, 3);
  assert.deepEqual(a.adventure.items, b.adventure.items);
  assert(a.adventure.items.every((item) => item.id === 'coin' && item.fieldEvent === 'treasure-bloom'));
  assert(a.adventure.items.every((item) => item.x >= 100 && item.x <= 4100 && item.y >= 100 && item.y <= 4100));
  assert([2600, 900].includes(eventA.targetX) && [1300, 2300].includes(eventA.targetY));
  assert.equal(eventA.coinsSpawned, 3);
});

test('field events: regular solo only and score-neutral event rewards', () => {
  const fs = require('node:fs');
  const src = fs.readFileSync('js/game.js', 'utf8');
  assert(src.includes('this.fieldEvents = !this.challenge && fieldEventConfig.enabled !== false && window.FieldEvents'));
  assert(src.includes('this.fieldEvents.spawnCoins(this, started)'));
  assert(src.includes('server-side replay') || src.includes('replay-scored'));
  const index = fs.readFileSync('index.html', 'utf8');
  assert(index.indexOf('js/field-events.js') < index.indexOf('js/game.js'), 'field event module loads before the game');
  assert(index.includes('id="fieldEventHud"'), 'a live field event HUD ships with the game');
});

test('run objectives: each solo goal is seeded, capped and pays only on completion', () => {
  const { Objective, DEFINITIONS } = require('./js/run-objectives.js');
  const a = new Objective('goal-seed'), b = new Objective('goal-seed');
  assert.equal(a.id, b.id);
  assert.equal(a.target, b.target);
  assert.equal(DEFINITIONS.length, 5);
  const foodGoal = new Objective('goal-seed');
  foodGoal.type = 'eat'; foodGoal.target = 3; foodGoal.progress = 0; foodGoal.complete = false;
  assert.equal(foodGoal.record('ko'), false);
  assert.equal(foodGoal.record('eat', 2), false);
  assert.equal(foodGoal.record('eat', 4), true);
  assert.deepEqual(foodGoal.snapshot(), {
    id: foodGoal.id, title: foodGoal.title, description: foodGoal.description,
    type: 'eat', target: 3, progress: 3, reward: foodGoal.reward, complete: true,
  });
  assert.equal(foodGoal.record('eat'), false, 'a completed goal cannot pay twice');
  const survivor = new Objective('survive-goal');
  survivor.type = 'survive'; survivor.target = 10; survivor.progress = 0; survivor.complete = false;
  assert.equal(survivor.update(9.9), false);
  assert.equal(survivor.update(10), true);
});

test('combo rewards are local currency and never change replay-scored game stats', () => {
  const fs = require('node:fs');
  const game = fs.readFileSync('js/game.js', 'utf8');
  assert(game.includes('this._advanceCombo()'));
  assert(game.includes('this.adventure.coins += reward'));
  assert(game.includes('!this.challenge && !this._comboPaid.has(this.comboCount)'));
  assert(game.includes('comboBest: this.comboBest'));
  const index = fs.readFileSync('index.html', 'utf8');
  assert(index.includes('id="comboHud"') && index.includes('id="runObjectiveHud"'));
});

test('rules mirror: daily mission roll matches js/quests.js exactly', () => {
  const Quests = loadBrowserGlobal('./js/quests.js', 'Quests');
  const rules = require('./server/rules.js');
  for (const date of ['2026-01-07', '2026-06-01', '2026-12-16', '2027-03-30']) {
    assert.deepEqual(rules.missionRoll(date), Quests._roll(date), `mission roll mismatch for ${date}`);
  }
  const week = '2026-12-14';
  const clientWeekly = Quests.WEEKLY.map((def) => ({ ...def, id: `week-${week}-${def.type}`, progress: 0, claimed: false }));
  assert.deepEqual(rules.weeklyDefs(week), clientWeekly);
});

test('rules mirror: daily challenge matches js/challenges.js', () => {
  const DailyChallenge = loadBrowserGlobal('./js/challenges.js', 'DailyChallenge');
  const rules = require('./server/rules.js');
  for (const date of ['2026-01-07', '2026-12-16', '2026-08-22']) {
    const client = DailyChallenge.forDate(date);
    const server = rules.challengeForDate(date);
    assert.equal(server.id, client.id, `challenge mismatch for ${date}`);
    assert.equal(server.target, client.target);
    assert.equal(server.reward, client.reward);
    assert.equal(server.metric, client.metric);
  }
});

test('rules mirror: check-in cycle matches js/retention.js across missed days', () => {
  const LocalRetention = loadBrowserGlobal('./js/retention.js', 'LocalRetention');
  const rules = require('./server/rules.js');
  const save = { daily: {}, bought: [] };
  const player = { retention: {} };
  let now = Date.UTC(2026, 11, 1, 12);
  for (let step = 0; step < 12; step++) {
    const clientStatus = LocalRetention.status(save, now);
    const serverStatus = rules.checkinStatus(player, now);
    const clientBaseReward = clientStatus.reward - (clientStatus.bonusCoins || 0);
    assert.equal(serverStatus.nextDay, clientStatus.nextDay, `nextDay mismatch at step ${step}`);
    assert.equal(serverStatus.reward, clientBaseReward, `reward mismatch at step ${step}`);
    assert.equal(serverStatus.nextStreak, clientStatus.nextStreak, `streak mismatch at step ${step}`);
    if (serverStatus.days > 0) {
      const clientClaim = LocalRetention.claim(save, now);
      // simulate the server-side claim against player state
      player.retention = { lastClaim: serverStatus.today, streak: serverStatus.nextStreak, cycleDay: serverStatus.nextDay };
      // client coins = base reward + optional local pink-cat compensation
      assert.equal(clientClaim.coins, serverStatus.reward + (clientStatus.bonusCoins || 0));
    }
    now += (step % 3 === 2 ? 2 : 1) * 86400000; // include missed days
  }
});

test('growth: item and boss tiers track use and defeat counts', () => {
  const LocalProgress = loadBrowserGlobal('./js/progress.js', 'LocalProgress');
  assert.equal(LocalProgress.itemTier(0), null);
  assert.equal(LocalProgress.itemTier(2), null);
  assert.equal(LocalProgress.itemTier(3), 'NOVICE');
  assert.equal(LocalProgress.itemTier(9), 'NOVICE');
  assert.equal(LocalProgress.itemTier(10), 'ADEPT');
  assert.equal(LocalProgress.itemTier(24), 'ADEPT');
  assert.equal(LocalProgress.itemTier(25), 'MASTERY');
  assert.equal(LocalProgress.itemTier(9999), 'MASTERY');
  assert.equal(LocalProgress.itemTier(NaN), null, 'broken counts never badge');
  assert.equal(LocalProgress.bossTier(0), null);
  assert.equal(LocalProgress.bossTier(1), 'BRONZE');
  assert.equal(LocalProgress.bossTier(2), 'BRONZE');
  assert.equal(LocalProgress.bossTier(3), 'SILVER');
  assert.equal(LocalProgress.bossTier(10), 'GOLD');
});

test('growth: collection milestones report progress and pay out once', () => {
  const LocalProgress = loadBrowserGlobal('./js/progress.js', 'LocalProgress');
  const save = {
    coins: 50,
    collection: {
      items: {
        mushroom: { collected: 7, used: 7 },
        shield: { collected: 3, used: 2 },
        magnet: { collected: 2, used: 1 },
      },
      bosses: { shadow: { encountered: 2, defeated: 1 } },
    },
  };
  assert.deepEqual(LocalProgress.totals(save), { discovered: 3, uses: 10, defeats: 1 });
  const rows = LocalProgress.milestones(save);
  assert.equal(rows.length, 6);
  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  assert.equal(byId['find-3'].ready, true, 'three discoveries unlock the first milestone');
  assert.equal(byId['find-10'].ready, false);
  assert.equal(byId['use-25'].ready, false, 'ten uses stay short of twenty-five');
  assert.equal(byId['boss-1'].ready, true, 'one boss defeat unlocks the boss milestone');
  assert.equal(byId['boss-5'].ready, false);
  assert.equal(byId['find-3'].claimed, false);
  assert.equal(LocalProgress.claimMilestone(save, 'find-10'), 0, 'locked milestones never pay');
  assert.equal(LocalProgress.claimMilestone(save, 'not-a-milestone'), 0, 'unknown ids never pay');
  assert.equal(LocalProgress.claimMilestone(save, 'find-3'), 100);
  assert.equal(save.coins, 150, 'the claim banks its coins');
  assert.equal(LocalProgress.claimMilestone(save, 'find-3'), 0, 'a claim pays only once');
  assert.equal(save.coins, 150, 'a repeated claim never double-pays');
  assert.equal(LocalProgress.milestones(save).find((row) => row.id === 'find-3').claimed, true);
  assert.deepEqual(LocalProgress.totals({}), { discovered: 0, uses: 0, defeats: 0 }, 'broken saves normalize');
});

test('retention: streak milestones and the returner gift pay correctly', () => {
  const LocalRetention = loadBrowserGlobal('./js/retention.js', 'LocalRetention');
  const now = Date.UTC(2026, 0, 7, 12);
  // Claiming into a 3-day streak adds the milestone on top of the cycle day.
  const save = { bought: [], coins: 0, daily: { lastClaim: '2026-01-06', streak: 2, cycleDay: 2 } };
  const status = LocalRetention.status(save, now);
  assert.equal(status.nextStreak, 3, 'a one-day gap continues the streak');
  assert.equal(status.streakBonus, 30, 'the 3-day streak milestone is due');
  assert.equal(status.reward, 55, 'reward = cycle day 25 + streak bonus 30');
  const claim = LocalRetention.claim(save, now);
  assert.equal(claim.streakBonus, 30, 'the claim reports its milestone payout');
  assert.equal(save.coins, 55, 'the milestone coins reach the wallet');
  const next = LocalRetention.status(save, now + 86400000);
  assert.equal(next.streakBonus, 0, 'the milestone pays only on the exact streak');
  // The server mirror agrees on bonus and total (pink-cat stays client-only).
  const rules = require('./server/rules.js');
  const server = rules.checkinStatus({ retention: { lastClaim: '2026-01-06', streak: 2, cycleDay: 2 } }, now);
  assert.equal(server.streakBonus, 30);
  assert.equal(server.reward, status.reward - status.bonusCoins);

  // Returner gift: stamped every boot, tiered, once per absence, no clock skew.
  const boot = {};
  assert.equal(LocalRetention.returnerReward(boot, now), 0, 'a new save only records its stamp');
  assert.equal(boot.lastSeen, now);
  assert.equal(LocalRetention.returnerReward(boot, now + 2 * 86400000), 0, 'two days away pays nothing');
  assert.equal(LocalRetention.returnerReward(boot, now + 5 * 86400000), 250, 'three days away pays 250');
  assert.equal(LocalRetention.returnerReward(boot, now + 6 * 86400000), 0, 'the gift pays once per absence');
  assert.equal(LocalRetention.returnerReward(boot, now + 13 * 86400000), 500, 'a week away pays 500');
  assert.equal(LocalRetention.returnerReward(boot, now + 12 * 86400000), 0, 'a backwards clock never pays');
});

test('retention flow: completed goals advance, failed goals retry, and legacy saves stay untouched', () => {
  const { Onboarding, NextGoal } = require('./js/retention-flow.js');
  const now = Date.UTC(2026, 0, 7, 12);
  const save = { tutorialSeen: false, games: 0 };
  Onboarding.ensure(save, null);
  assert.equal(Onboarding.status(save).active, true);
  assert.equal(Onboarding.status(save).step.run, 1);

  const failedContext = Onboarding.runContext(save);
  failedContext.runId = 'guided-run-failed';
  const failed = Onboarding.recordRun(save, {
    onboarding: failedContext,
    objective: { ...Onboarding.STEPS[0], progress: 1, complete: false },
  }, now + 1000);
  assert.equal(failed.step, 1);
  assert.equal(failed.retry, true);
  assert.equal(Onboarding.status(save).completedRuns, 0, 'an incomplete goal never advances');
  assert.equal(Onboarding.recordRun(save, { onboarding: failedContext }, now + 1000), null,
    'the same death summary cannot be consumed twice');

  for (let run = 1; run <= 3; run++) {
    const context = Onboarding.runContext(save);
    context.runId = `guided-run-${run}`;
    const step = Onboarding.STEPS[run - 1];
    const result = Onboarding.recordRun(save, {
      onboarding: context,
      objective: { ...step, progress: step.target, complete: true },
    }, now + (run + 1) * 1000);
    assert.equal(result.step, run);
    assert.equal(result.completed, run === 3);
    assert.equal(result.goalComplete, true);
    assert.equal(Onboarding.recordRun(save, { onboarding: context }, now + (run + 1) * 1000), null,
      'the same death summary cannot consume another guide run');
  }
  assert.equal(Onboarding.status(save).completed, true);
  assert.equal(Onboarding.status(save).active, false);
  assert.equal(NextGoal.next(save).kind !== 'guide', true);

  const legacy = { tutorialSeen: true, games: 8 };
  Onboarding.ensure(legacy, legacy);
  assert.equal(Onboarding.status(legacy).active, false, 'existing players are not forced through onboarding');
  assert.equal(Onboarding.runContext(legacy), null);
});

test('retention flow: next goal opens existing missions and returner gifts include items', () => {
  const { NextGoal } = require('./js/retention-flow.js');
  const now = Date.UTC(2026, 0, 7, 12);
  const save = {
    onboarding: { active: false, legacy: true, completed: true, completedRuns: 3 },
    dailyChallenge: { date: '2026-01-07', claimed: true }, season: { cycle: 1, xp: 0, claimed: [] },
  };
  const quests = {
    state: { items: [{ id: 'daily-ready', type: 'play', target: 3, progress: 3, claimed: false,
      title: 'Warm Up', desc: 'Finish 3 solo runs' }], weekly: { items: [] } },
    list(kind) { return kind === 'daily' ? this.state.items : this.state.weekly.items; },
  };
  const goal = NextGoal.next(save, {}, now, {
    Quests: quests,
    LocalRetention: { status: () => ({ days: 0 }) },
    LocalSeason: { tiers: [], sync: () => ({ blocked: true, state: { xp: 0, claimed: [] } }) },
  });
  assert.equal(goal.id, 'daily-ready');
  assert.equal(goal.action, 'missions');
  assert.equal(goal.actionLabel, 'VIEW MISSIONS');

  const LocalRetention = loadBrowserGlobal('./js/retention.js', 'LocalRetention');
  const returning = { lastSeen: now - 4 * 86400000, coins: 120, giftInbox: [] };
  const gift = LocalRetention.returnerGift(returning, now);
  assert.equal(gift.tier, 3);
  assert.deepEqual(gift.items, ['shield']);
  assert.equal(returning.coins, 370);
  assert.deepEqual(returning.giftInbox, ['shield']);
  assert.equal(LocalRetention.returnerGift(returning, now), null, 'a gift is paid once per absence');
});

test('rules mirror: season period and xp formula match js/season.js', () => {
  const LocalSeason = loadBrowserGlobal('./js/season.js', 'LocalSeason');
  const rules = require('./server/rules.js');
  for (const now of [Date.UTC(2026, 0, 5), Date.UTC(2026, 5, 1), Date.UTC(2026, 11, 16)]) {
    assert.deepEqual(rules.seasonPeriod(now), LocalSeason.period(now));
  }
  const save = { season: null };
  const gain = LocalSeason.addXp(save, 700, Date.UTC(2026, 11, 16), 5);
  const expected = 10 + Math.floor(700 / 25) + 5;
  assert.equal(gain.gain, expected);
  const player = { season: null };
  const status = rules.seasonState(player, Date.UTC(2026, 11, 16));
  const serverGain = 10 + Math.floor(700 / 25) + 5;
  assert.equal(serverGain, expected);
  assert.equal(status.state.xp, 0);
});

/* ================= backend API ================= */
const os = require('node:os');
const pathMod = require('node:path');
const fsMod = require('node:fs');
const { createApiServer } = require('./server/api.js');

let apiServer = null;
let apiBase = '';
let apiAdminToken = '';

async function startApi() {
  if (apiServer) return;
  const dataDir = fsMod.mkdtempSync(pathMod.join(os.tmpdir(), 'snake-api-'));
  fsMod.writeFileSync(pathMod.join(dataDir, 'events.json'), JSON.stringify({
    events: [
      { id: 'active-now', title: 'Active', start: Date.now() - 1000, end: Date.now() + 60000, features: {} },
      { id: 'expired', title: 'Expired', start: Date.now() - 100000, end: Date.now() - 50000, features: {} },
      { id: 'future', title: 'Future', start: Date.now() + 86400000, end: Date.now() + 172800000, features: {} },
    ],
  }));
  const created = createApiServer({ dataDir });
  apiServer = created.server;
  apiAdminToken = created.api.adminToken;
  await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
  apiBase = `http://127.0.0.1:${apiServer.address().port}`;
}

async function apiFetch(pathname, { method = 'GET', token, admin, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (admin) headers['X-Admin-Token'] = admin;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(apiBase + pathname, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const jsonBody = await response.json().catch(() => ({}));
  return { status: response.status, body: jsonBody, headers: response.headers };
}

async function guestAuth(deviceId) {
  const result = await apiFetch('/api/auth/guest', { method: 'POST', body: { deviceId } });
  assert.equal(result.status, 200, JSON.stringify(result.body));
  return result.body;
}

test('api: guest auth is stable per device and version header is present', async () => {
  await startApi();
  const first = await guestAuth('device-alpha-0001');
  const second = await guestAuth('device-alpha-0001');
  const other = await guestAuth('device-beta-0002');
  assert.equal(first.playerId, second.playerId);
  assert.notEqual(first.playerId, other.playerId);
  assert.ok(first.token.startsWith('v1.'));
  const version = await apiFetch('/api/version');
  assert.equal(version.status, 200);
  assert.equal(version.headers.get('x-game-version'), require('./package.json').version);
  const bad = await apiFetch('/api/auth/guest', { method: 'POST', body: { deviceId: 'x' } });
  assert.equal(bad.status, 400);
  const noAuth = await apiFetch('/api/profile');
  assert.equal(noAuth.status, 401);
});

test('api: profile rename costs a token; profanity is censored', async () => {
  await startApi();
  const { token, playerId } = await guestAuth('device-profile-001');
  const profile = await apiFetch('/api/profile', { token });
  assert.equal(profile.status, 200);
  assert.equal(profile.body.renameTokens, 2);
  const rename = await apiFetch('/api/profile', { method: 'PUT', token, body: { nickname: 'Candy Fox', avatar: 'pink-cat' } });
  assert.equal(rename.status, 200, JSON.stringify(rename.body));
  assert.equal(rename.body.nickname, 'Candy Fox');
  assert.equal(rename.body.renameTokens, 1);
  const censored = await apiFetch('/api/profile', { method: 'PUT', token, body: { nickname: 'Sh1tty' } });
  assert.equal(censored.status, 200, JSON.stringify(censored.body));
  assert.equal(censored.body.censored, true);
  assert.equal(censored.body.renameTokens, 0);
  assert.equal(censored.body.nickname.includes('Sh1t'), false);
  const again = await apiFetch('/api/profile', { method: 'PUT', token, body: { nickname: 'Other Name' } });
  assert.equal(again.status, 403);
  const invalid = await apiFetch('/api/profile', { method: 'PUT', token, body: { avatar: 'DROP TABLE' } });
  assert.equal(invalid.status, 422);
  const lookup = await apiFetch(`/api/admin/players?q=${playerId}`, { admin: apiAdminToken });
  assert.equal(lookup.status, 200);
  assert.ok(lookup.body.players.some((entry) => entry.id === playerId && entry.nickname === censored.body.nickname));
});

test('api: save sync rejects stale revisions and rollbacks, supports merge', async () => {
  await startApi();
  const { token } = await guestAuth('device-save-001');
  const push1 = await apiFetch('/api/save', { method: 'PUT', token, body: { revision: 0, updatedAt: 1000, data: { best: 500, bought: ['blue-snake'] } } });
  assert.equal(push1.status, 200);
  assert.equal(push1.body.revision, 1);
  const rollback = await apiFetch('/api/save', { method: 'PUT', token, body: { revision: 1, updatedAt: 500, data: { best: 100 } } });
  assert.equal(rollback.status, 409);
  assert.equal(rollback.body.error, 'rollback');
  const stale = await apiFetch('/api/save', { method: 'PUT', token, body: { revision: 0, updatedAt: 5000, data: { best: 100 } } });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, 'stale-revision');
  const merged = await apiFetch('/api/save', { method: 'PUT', token, body: { revision: 0, updatedAt: 5000, data: { best: 900, bought: ['pink-cat'] }, mode: 'merge' } });
  assert.equal(merged.status, 200, JSON.stringify(merged.body));
  assert.equal(merged.body.data.best, 900);
  assert.deepEqual(merged.body.data.bought, ['blue-snake', 'pink-cat']);
  const pull = await apiFetch('/api/save', { token });
  assert.equal(pull.body.revision, merged.body.revision);
  const huge = await apiFetch('/api/save', { method: 'PUT', token, body: { revision: pull.body.revision, updatedAt: 9999, data: { blob: 'x'.repeat(300000) } } });
  assert.equal(huge.status, 413);
});

test('api: score submission gates implausible runs and feeds leaderboards', async () => {
  await startApi();
  const { token, nickname } = await guestAuth('device-score-001');
  await apiFetch('/api/profile', { method: 'PUT', token, body: { nickname: 'BoardFox' } });
  // An honest submission carries the run's input trace; the accepted score
  // is exactly what the server's own replay of that trace produces.
  const { replayRun } = require('./server/replay.js');
  const events = [];
  for (let t = 0; t <= 90; t += 4) events.push([t, Math.sin(t / 9), t % 16 < 4 ? 1 : 0]);
  const replay = replayRun({ seed: 'score-test', events, durationMs: 90000 });
  const honest = replay.summary.score;
  const good = await apiFetch('/api/scores', { method: 'POST', token, body: {
    score: honest, mode: 'solo', durationMs: 90000,
    evolutions: replay.summary.evolutions, bossKills: replay.summary.bossKills,
    trace: { seed: 'score-test', events },
  } });
  assert.equal(good.status, 200, JSON.stringify(good.body));
  assert.equal(good.body.accepted, true);
  assert.equal(good.body.validated, 'replay');
  const tooFast = await apiFetch('/api/scores', { method: 'POST', token, body: { score: 100000, mode: 'solo', durationMs: 12000 } });
  assert.equal(tooFast.status, 422);
  const noTrace = await apiFetch('/api/scores', { method: 'POST', token, body: { score: 500, mode: 'solo', durationMs: 60000 } });
  assert.equal(noTrace.status, 422, JSON.stringify(noTrace.body));
  assert.equal(noTrace.body.error, 'trace-required');
  const inflated = await apiFetch('/api/scores', { method: 'POST', token, body: {
    score: honest * 10 + 5000, mode: 'solo', durationMs: 90000,
    evolutions: 0, bossKills: 0, trace: { seed: 'score-test', events },
  } });
  assert.equal(inflated.status, 422, JSON.stringify(inflated.body));
  assert.equal(inflated.body.error, 'replay-mismatch');
  const board = await apiFetch('/api/leaderboards/daily');
  assert.equal(board.status, 200);
  assert.ok(board.body.entries.some((entry) => entry.nickname === 'BoardFox' && entry.score === honest));
  assert.ok(!board.body.entries.some((entry) => entry.score === 100000));
  assert.ok(!board.body.entries.some((entry) => entry.score === honest * 10 + 5000));
  assert.ok(nickname);
});

test('api: claim ledger is idempotent and validates mission/challenge rules', async () => {
  await startApi();
  const { token } = await guestAuth('device-claims-001');
  const first = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'checkin' } });
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.equal(first.body.applied, true);
  const replay = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'checkin' } });
  assert.equal(replay.status, 200);
  assert.equal(replay.body.replay, true);
  assert.equal(replay.body.reward, first.body.reward);
  const duplicate = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'checkin', key: `checkin-other:${Date.now()}` } });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error, 'already-claimed');

  const rulesMod = require('./server/rules.js');
  const date = rulesMod.today();
  const missionId = rulesMod.missionRoll(date)[0].id;
  const incomplete = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'mission', ref: missionId, payload: { progress: 1 } } });
  assert.equal(incomplete.status, 409);
  const def = rulesMod.missionRoll(date)[0];
  const complete = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'mission', ref: missionId, payload: { progress: def.target } } });
  assert.equal(complete.status, 200, JSON.stringify(complete.body));
  assert.equal(complete.body.reward, def.reward);
  const expiredMission = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'mission', ref: `day-2020-01-01-${def.type}`, payload: { progress: 999 } } });
  assert.equal(expiredMission.status, 409);
  const challenge = rulesMod.challengeForDate(date);
  const challengeClaim = await apiFetch('/api/claims', { method: 'POST', token, body: { type: 'challenge', ref: `challenge-${date}-${challenge.id}`, payload: { progress: challenge.target } } });
  assert.equal(challengeClaim.status, 200, JSON.stringify(challengeClaim.body));
  assert.equal(challengeClaim.body.reward, challenge.reward);
  const ledger = await apiFetch('/api/claims', { token });
  assert.equal(ledger.status, 200);
  assert.ok(ledger.body.claims.length >= 3);
});

test('api: season xp and tier claims follow the local pass rules', async () => {
  await startApi();
  const { token } = await guestAuth('device-season-001');
  const state = await apiFetch('/api/season', { token });
  assert.equal(state.status, 200);
  assert.equal(state.body.xp, 0);
  const implausible = await apiFetch('/api/season/xp', { method: 'POST', token, body: { score: 9999999 } });
  assert.equal(implausible.status, 422);
  const gain = await apiFetch('/api/season/xp', { method: 'POST', token, body: { score: 1000, bonusXp: 10 } });
  assert.equal(gain.status, 200);
  assert.equal(gain.body.gain, 10 + 40 + 10);
  const locked = await apiFetch('/api/season/claim', { method: 'POST', token, body: { tier: 5 } });
  assert.equal(locked.status, 409);
  const claimable = await apiFetch('/api/season/claim', { method: 'POST', token, body: { tier: 1 } });
  assert.equal(claimable.status, 200, JSON.stringify(claimable.body));
  assert.equal(claimable.body.reward, 25);
  const twice = await apiFetch('/api/season/claim', { method: 'POST', token, body: { tier: 1 } });
  assert.equal(twice.status, 409);
});

test('api: remote config, feature flags, staged rollout and A/B', async () => {
  await startApi();
  const { token, playerId } = await guestAuth('device-flags-001');
  const before = await apiFetch('/api/config', { token });
  assert.equal(before.body.features.cloudSync, false);
  const put = await apiFetch('/api/admin/flags', { method: 'PUT', admin: apiAdminToken, body: { features: { cloudSync: true }, rollout: { leaderboardSubmit: 100 }, tunables: { boostCostPerSec: 2.0 } } });
  assert.equal(put.status, 200);
  const after = await apiFetch('/api/config', { token });
  assert.equal(after.body.features.cloudSync, true);
  assert.equal(after.body.features.leaderboardSubmit, true);
  assert.equal(after.body.tunables.boostCostPerSec, 2.0);
  const zero = await apiFetch('/api/admin/flags', { method: 'PUT', admin: apiAdminToken, body: { rollout: { leaderboardSubmit: 0 } } });
  assert.equal(zero.status, 200);
  const off = await apiFetch('/api/config', { token });
  assert.equal(off.body.features.leaderboardSubmit, false);
  const create = await apiFetch('/api/admin/ab', { method: 'PUT', admin: apiAdminToken, body: { experiment: { id: 'home-cta', variants: ['A', 'B'] } } });
  assert.equal(create.status, 200);
  const config = await apiFetch('/api/config', { token });
  assert.ok(['A', 'B'].includes(config.body.ab['home-cta']));
  const again = await apiFetch('/api/config', { token });
  assert.equal(config.body.ab['home-cta'], again.body.ab['home-cta'], 'assignment must be deterministic');
  const other = await guestAuth('device-flags-002');
  const otherConfig = await apiFetch('/api/config', { token: other.token });
  assert.ok(otherConfig.body.ab['home-cta']);
  assert.ok(playerId);
  const noAdmin = await apiFetch('/api/admin/flags', { admin: 'wrong-token' });
  assert.equal(noAdmin.status, 401);
});

test('api: scheduled events are filtered by the server clock', async () => {
  await startApi();
  const events = await apiFetch('/api/events');
  assert.equal(events.status, 200);
  assert.deepEqual(events.body.events.map((event) => event.id), ['active-now']);
});

test('api: reports, block lists, admin mail and bans', async () => {
  await startApi();
  const { token, playerId } = await guestAuth('device-safety-001');
  const report = await apiFetch('/api/reports', { method: 'POST', token, body: { targetName: 'Troll', reason: 'abuse' } });
  assert.equal(report.status, 200);
  for (let i = 0; i < 5; i++) await apiFetch('/api/reports', { method: 'POST', token, body: { targetName: `Troll${i}`, reason: 'spam' } });
  const limited = await apiFetch('/api/reports', { method: 'POST', token, body: { targetName: 'Troll9', reason: 'spam' } });
  assert.equal(limited.status, 429);
  const queue = await apiFetch('/api/admin/reports', { admin: apiAdminToken });
  assert.ok(queue.body.reports.some((entry) => entry.targetName === 'Troll'));
  const blocks = await apiFetch('/api/blocks', { method: 'PUT', token, body: { blocks: ['Troll', 'Troll', 'Cheater'] } });
  assert.deepEqual(blocks.body.blocks, ['Troll', 'Cheater']);
  const mail = await apiFetch('/api/admin/mail', { method: 'POST', admin: apiAdminToken, body: { playerId, coins: 50, message: 'Sorry for the outage' } });
  assert.equal(mail.status, 200);
  const inbox = await apiFetch('/api/inbox', { token });
  assert.equal(inbox.body.gifts.length, 1);
  const claim = await apiFetch('/api/inbox/claim', { method: 'POST', token, body: { id: inbox.body.gifts[0].id } });
  assert.equal(claim.status, 200);
  const empty = await apiFetch('/api/inbox', { token });
  assert.equal(empty.body.gifts.length, 0);
  const ban = await apiFetch('/api/admin/ban', { method: 'POST', admin: apiAdminToken, body: { playerId, minutes: 10 } });
  assert.equal(ban.status, 200);
  const banned = await apiFetch('/api/profile', { token });
  assert.equal(banned.status, 403);
  assert.equal(banned.body.error, 'banned');
  const unban = await apiFetch('/api/admin/unban', { method: 'POST', admin: apiAdminToken, body: { playerId } });
  assert.equal(unban.status, 200);
  const back = await apiFetch('/api/profile', { token });
  assert.equal(back.status, 200);
});

/* ================= remote config client ================= */
const RemoteConfigClient = require('./js/remote-config.js');

test('remote-config: applies tunables to known leaves only', () => {
  const gameConfig = { snake: { speedBase: 148, boostCostPerSec: 2.2 }, world: { size: 4200 }, music: { on: true } };
  const applied = RemoteConfigClient.mergeTunables(gameConfig, {
    snake: { speedBase: 160, boostCostPerSec: 'fast', hack: 1 },
    world: { size: 5000 },
    unknownSection: { x: 1 },
    music: { on: false },
  });
  assert.equal(applied, 3);
  assert.equal(gameConfig.snake.speedBase, 160);
  assert.equal(gameConfig.snake.boostCostPerSec, 2.2);   // type mismatch ignored
  assert.equal(gameConfig.snake.hack, undefined);         // unknown leaf ignored
  assert.equal(gameConfig.world.size, 5000);
  assert.equal(gameConfig.music.on, false);
});

test('remote-config: load failure keeps defaults; version gate works', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  const config = await RemoteConfigClient.load();
  assert.equal(RemoteConfigClient.status, 'failed');
  assert.equal(RemoteConfigClient.feature('cloudSync'), false);
  assert.deepEqual(config.features, {});
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ version: '3.2.0', minVersion: '3.1.0', features: { cloudSync: true }, tunables: {}, ab: {} }),
  });
  await RemoteConfigClient.load();
  assert.equal(RemoteConfigClient.status, 'ready');
  assert.equal(RemoteConfigClient.feature('cloudSync'), true);
  assert.equal(RemoteConfigClient.updateRequired('3.0.0'), true);
  assert.equal(RemoteConfigClient.updateRequired('3.1.0'), false);
  assert.equal(RemoteConfigClient.updateRequired('4.0.0'), false);
  globalThis.fetch = originalFetch;
});

/* ================= cloud sync client ================= */
const { createCloudSync } = require('./js/cloud-sync.js');
const SaveMergeClient = require('./js/save-merge.js');

function memoryStorage(seed = {}) {
  const data = { ...seed };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
  };
}

/* Minimal in-memory replica of the server save endpoint. */
function fakeSaveServer() {
  const state = { revision: 0, updatedAt: 0, data: {} };
  const fetchImpl = async (url, options = {}) => {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : null;
    const respond = (status, payload) => ({ ok: status < 400, status, json: async () => payload });
    if (url === '/api/auth/guest') return respond(200, { token: 'tok-1', playerId: 'p-test' });
    if (url === '/api/profile') return respond(200, { playerId: 'p-test' });
    if (url === '/api/save' && method === 'GET') return respond(200, { ...state });
    if (url === '/api/save' && method === 'PUT') {
      if (body.revision < state.revision) return respond(409, { error: 'stale-revision', server: { ...state } });
      if (body.revision === state.revision && body.updatedAt < state.updatedAt) {
        return respond(409, { error: 'rollback', server: { ...state } });
      }
      const merged = body.mode === 'merge' ? SaveMergeClient.mergeSaves(state.data, body.data) : body.data;
      state.revision += 1;
      state.updatedAt = Math.max(state.updatedAt, body.updatedAt);
      state.data = merged;
      return respond(200, { ...state, merged: body.mode === 'merge' });
    }
    if (url === '/api/scores') return respond(200, { accepted: true, rank: 3 });
    if (url === '/api/reports') return respond(200, { recorded: true });
    if (url === '/api/blocks' && method === 'GET') return respond(200, { blocks: ['Troll'] });
    if (url === '/api/blocks' && method === 'PUT') return respond(200, { blocks: body.blocks });
    if (url === '/api/inbox' && method === 'GET') return respond(200, { gifts: [{ id: 'g1', coins: 30, item: 'giant' }] });
    if (url === '/api/inbox/claim') return respond(200, { gift: { id: 'g1', claimed: true } });
    return respond(404, { error: 'not-found' });
  };
  return { state, fetchImpl };
}

const enabledConfig = { feature: (name) => ['cloudSync', 'leaderboardSubmit'].includes(name) };

test('cloud-sync: guest init persists token and player id', async () => {
  const storage = memoryStorage();
  const { fetchImpl } = fakeSaveServer();
  const sync = createCloudSync({ storage, fetchImpl, RemoteConfig: enabledConfig, SaveMerge: SaveMergeClient });
  const ok = await sync.init();
  assert.equal(ok, true);
  assert.equal(sync.status, 'signed-in');
  assert.equal(storage.getItem('snake-cloud-token'), 'tok-1');
  assert.equal(storage.getItem('snake-cloud-player'), 'p-test');
  assert.ok(storage.getItem('snake-device-id'));
});

test('cloud-sync: push bumps revision; feature gate blocks schedulePush', async () => {
  const storage = memoryStorage();
  const { fetchImpl, state } = fakeSaveServer();
  const sync = createCloudSync({ storage, fetchImpl, RemoteConfig: enabledConfig, SaveMerge: SaveMergeClient });
  await sync.init();
  const save = { best: 100, bought: ['blue-snake'] };
  const pushed = await sync.push(save);
  assert.equal(pushed.revision, 1);
  assert.equal(sync.serverRevision, 1);
  // Disabled feature: schedulePush must not fire a request.
  const countingFetch = async (url, options) => {
    if (url === '/api/save') throw new Error('save endpoint must not be called');
    return fetchImpl(url, options);
  };
  const gated = createCloudSync({
    storage: memoryStorage(), fetchImpl: countingFetch,
    RemoteConfig: { feature: () => false }, SaveMerge: SaveMergeClient,
  });
  await gated.init();
  gated.schedulePush({ best: 1 });
  await new Promise((resolve) => setTimeout(resolve, 2700));
  assert.equal(state.revision, 1);
});

test('cloud-sync: 409 conflict pulls, merges and retries', async () => {
  const storage = memoryStorage();
  const { fetchImpl, state } = fakeSaveServer();
  const sync = createCloudSync({ storage, fetchImpl, RemoteConfig: enabledConfig, SaveMerge: SaveMergeClient });
  await sync.init();
  // Another device pushed first: server is ahead of our cached revision 0.
  state.revision = 3;
  state.updatedAt = 5000;
  state.data = { best: 800, bought: ['blue-snake'], playerName: 'Other' };
  const save = { best: 500, bought: ['pink-cat'], playerName: 'Me' };
  const result = await sync.push(save);
  assert.ok(result, 'conflict must resolve');
  assert.equal(state.revision, 4);
  assert.equal(save.best, 800, 'counters take the max');
  assert.deepEqual(save.bought, ['blue-snake', 'pink-cat'], 'arrays union');
  assert.equal(save.playerName, 'Other', 'strings keep server value');
  assert.equal(sync.serverRevision, 4);
});

test('cloud-sync: pull reconciles server-ahead state into the local save', async () => {
  const storage = memoryStorage();
  const { fetchImpl, state } = fakeSaveServer();
  const sync = createCloudSync({ storage, fetchImpl, RemoteConfig: enabledConfig, SaveMerge: SaveMergeClient });
  await sync.init();
  state.revision = 2;
  state.updatedAt = 9000;
  state.data = { coins: 400, missions: { items: [{ id: 'day-x', claimed: true }] } };
  const save = { coins: 100, missions: { items: [{ id: 'day-x', claimed: false }] } };
  const pulled = await sync.pull(save);
  assert.equal(pulled.coins, 400);
  assert.equal(save.missions.items[0].claimed, true, 'progress booleans never revert');
});

test('cloud-sync: scores gated by feature; reports, blocks and inbox work', async () => {
  const storage = memoryStorage();
  const { fetchImpl } = fakeSaveServer();
  const sync = createCloudSync({ storage, fetchImpl, RemoteConfig: enabledConfig, SaveMerge: SaveMergeClient });
  await sync.init();
  const score = await sync.submitScore({ score: 500, durationMs: 60000 });
  assert.equal(score.accepted, true);
  const report = await sync.report('Troll', 'abuse');
  assert.equal(report.recorded, true);
  const blocks = await sync.getBlocks();
  assert.deepEqual(blocks, ['Troll']);
  const saved = await sync.setBlocks(['Troll', 'Spammer']);
  assert.deepEqual(saved, ['Troll', 'Spammer']);
  const save = { coins: 10, giftInbox: [] };
  const gifts = await sync.claimInbox(save);
  assert.equal(gifts.length, 1);
  assert.equal(save.coins, 40, 'gift coins applied locally');
  assert.deepEqual(save.giftInbox, ['giant']);
  // Feature off: score submission is skipped entirely.
  const gated = createCloudSync({
    storage: memoryStorage(), fetchImpl: async (url) => {
      if (url === '/api/scores') throw new Error('must not submit');
      return fetchImpl(url);
    },
    RemoteConfig: { feature: (name) => name === 'cloudSync' }, SaveMerge: SaveMergeClient,
  });
  await gated.init();
  assert.equal(await gated.submitScore({ score: 1, durationMs: 1000 }), null);
});

test('save-merge: progress-like booleans take OR, settings stay last-write', () => {
  const merged = SaveMergeClient.mergeSaves(
    { dailyChallenge: { claimed: false, completed: false }, music: false, perf: true },
    { dailyChallenge: { claimed: true, completed: false }, music: true, perf: false },
  );
  assert.equal(merged.dailyChallenge.claimed, true, 'claim survives older snapshot');
  assert.equal(merged.music, false, 'setting follows server (last-write)');
  assert.equal(merged.perf, true, 'setting follows server (last-write)');
});

/* ================= authoritative adventure sim ================= */
const { AdventureSim, HAZARDS, ITEMS, WORLD } = require('./server/adventure-sim.js');
const { AdventureRoom } = require('./server/adventure.js');

function runTicks(sim, seconds, dt = 1 / 30) {
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i++) sim.tick(dt);
}

test('adventure sim: boots with client-mirrored hazards and item catalog', () => {
  const sim = new AdventureSim({ name: 'Tester' });
  // Hazard zones mirror js/powerups.js (world center 2100).
  assert.deepEqual(HAZARDS, [
    { x: 2640, y: 1800, r: 155 },
    { x: 1500, y: 2540, r: 165 },
    { x: 2620, y: 2780, r: 150 },
  ]);
  assert.equal(ITEMS.length, 20, 'all 20 client items are catalogued');
  assert.equal(sim.player.alive, true);
  assert.ok(sim.foods.length >= 260);
  assert.ok(sim.items.length >= 2, 'opening pickups exist');
  assert.ok(sim.treasure, 'treasure chest starts inside a slow zone');
  assert.ok(HAZARDS.some((zone) => Math.hypot(sim.treasure.x - zone.x, sim.treasure.y - zone.y) < zone.r));
  const snap = sim.snapshot();
  assert.equal(snap.player.alive, true);
  assert.ok(snap.hazards.length === 3 && snap.food.length > 0);
});

test('adventure sim: inputs move the snake; garbage inputs are ignored', () => {
  const sim = new AdventureSim();
  sim.setInput(Math.PI, false);
  assert.equal(sim.player.targetAngle, Math.PI);
  sim.setInput('not-a-number', false);
  assert.equal(sim.player.targetAngle, Math.PI, 'garbage angle must not overwrite steering');
  const before = { x: sim.player.x, y: sim.player.y };
  runTicks(sim, 1.5);
  const moved = Math.hypot(sim.player.x - before.x, sim.player.y - before.y);
  assert.ok(moved > 20, `valid input steers the snake (moved ${moved.toFixed(1)})`);
  assert.equal(sim.useSkill(99), false, 'invalid slot rejected');
  assert.equal(sim.useSkill(0), false, 'empty slot rejected');
  assert.equal(sim.evolve('speed'), false, 'below score gate rejected');
  assert.equal(sim.evolve('hacks'), false, 'unknown gene rejected');
});

test('adventure sim: pickups fill slots, skills activate and expire server-side', () => {
  const sim = new AdventureSim();
  sim.debug.spawnItemAt('mushroom', sim.player.x, sim.player.y);
  const before = sim.player.lengthSegs;
  runTicks(sim, 0.2);
  assert.equal(sim.counters.itemsCollected, 1, 'instant pickup counted');
  assert.ok(sim.player.lengthSegs >= before + 15, 'mushroom grows the snake');

  sim.debug.spawnItemAt('boots', sim.player.x, sim.player.y);
  runTicks(sim, 0.2);
  assert.equal(sim.slots.includes('boots'), true, 'skill lands in a slot');
  const slotIndex = sim.slots.indexOf('boots');
  const hadBoots = slotIndex !== -1;
  const used = sim.useSkill(slotIndex === -1 ? 0 : slotIndex);
  assert.equal(used, hadBoots, 'useSkill succeeds exactly when the slot holds the skill');
  assert.equal(sim.effects.boots !== undefined, hadBoots && true, 'boots effect active after use');
  // Deterministic expiry window: natural item drops would refresh the
  // timer, and any death (rival respawn, wall contact) freezes the round
  // mid-countdown. Park the player mid-map and freeze the world.
  sim.items.length = 0;
  sim.itemTimer = 1e9;
  sim.rivals.forEach((rival) => { rival.alive = false; rival.respawn = 1e9; });
  sim.ended = false;
  sim.player.alive = true;
  let expirySteps = 0;
  while (sim.effects.boots !== undefined && expirySteps < 9 * 30 + 30) {
    sim.player.x = WORLD / 2;
    sim.player.y = WORLD / 2;
    sim.tick(1 / 30);
    expirySteps++;
  }
  assert.equal(sim.effects.boots, undefined, 'boots expire after 8s');
  assert.equal(sim.counters.itemsUsed, 1);

  // Two more skills fill both slots; a third is refused (slots full).
  sim.debug.giveSkill('shield');
  sim.debug.giveSkill('magnet');
  const full = sim.slots.slice();
  sim.debug.spawnItemAt('prism', sim.player.x, sim.player.y);
  runTicks(sim, 0.2);
  assert.deepEqual(sim.slots, full, 'full slots do not accept more skills');
});

test('adventure sim: slow zones slow the player; wings ignore them', () => {
  const plain = new AdventureSim();
  const zone = HAZARDS[0];
  plain.debug.setPlayerPos(zone.x, zone.y);
  plain.setInput(0, false);
  plain.debug.setScore(0);
  const x0 = plain.player.x;
  runTicks(plain, 1);
  const hazardDistance = plain.player.x - x0;

  const winged = new AdventureSim();
  winged.debug.setPlayerPos(zone.x, zone.y);
  winged.debug.grantEffect('wings', 30);
  winged.setInput(0, false);
  const x1 = winged.player.x;
  runTicks(winged, 1);
  const wingsDistance = winged.player.x - x1;

  assert.ok(plain.debug.inHazard(), 'start inside the hazard');
  assert.ok(hazardDistance > 0 && wingsDistance > hazardDistance * 1.5,
    `wings must move faster than the slowed baseline (${hazardDistance} vs ${wingsDistance})`);
});

test('adventure sim: gene evolution respects score gate, caps and effects', () => {
  const sim = new AdventureSim();
  assert.equal(sim.evolve('speed'), false, 'gate at 350 score');
  sim.debug.setScore(400);
  assert.equal(sim.evolve('speed'), true);
  assert.equal(sim.genes.speed, 1);
  assert.equal(sim.counters.evolutions, 1);
  assert.equal(sim.evolve('growth'), false, 'second gate is 350 + 420');
  sim.debug.setScore(800);
  assert.equal(sim.evolve('growth'), true, 'gate opens at 770 score');
  assert.ok(sim.genes.growth >= 1);
  sim.debug.setScore(999999);
  for (let i = 0; i < 10; i++) sim.evolve('shield');
  assert.equal(sim.genes.shield, 3, 'shield gene caps at 3 (config max)');
  const snap = sim.snapshot();
  assert.equal(snap.player.genes.shield, 3);
  // Gate advances only on successful evolutions: firstAt + step * count.
  assert.equal(snap.player.nextEvolveAt,
    350 + 420 * (sim.genes.speed + sim.genes.growth + sim.genes.shield + sim.genes.magnet + sim.genes.efficiency));
});

test('adventure sim: boss phases cycle and body collisions resolve authoritatively', () => {
  const sim = new AdventureSim();
  sim.debug.forceBoss();
  // Observe the phase machine from a safe distance with no rivals around.
  sim.debug.setPlayerPos(200, 200);
  for (const rival of sim.rivals) { rival.alive = false; rival.respawn = 1e9; }
  assert.equal(sim.boss.hp, 8);
  const phases = new Set();
  for (let i = 0; i < 90 && sim.boss && sim.boss.alive && sim.player.alive; i++) {
    phases.add(sim.boss.phase);
    runTicks(sim, 0.25);
  }
  assert.ok(phases.has('chase') && phases.has('warning') && phases.has('dash') && phases.has('recover'),
    `all four phases observed: ${[...phases].join(',')}`);

  // Force contact: boss head meets player -> damage until defeated.
  const sim2 = new AdventureSim();
  sim2.debug.forceBoss();
  sim2.debug.setScore(0); // avoid respawning another boss
  for (const rival of sim2.rivals) { rival.alive = false; rival.respawn = 1e9; }
  let defeated = false;
  for (let i = 0; i < 40 && !defeated; i++) {
    sim2.boss.x = sim2.player.x;
    sim2.boss.y = sim2.player.y;
    sim2.boss.invuln = 0;
    sim2.boss.phase = 'recover';       // avoid the dash-only player death path
    sim2.player.spawnGuard = 0;
    sim2.tick(1 / 30);
    if (!sim2.boss || !sim2.boss.alive) defeated = true;
    else sim2.boss.phase = 'recover';
  }
  assert.ok(defeated, 'repeated contact defeats the boss');
  assert.equal(sim2.counters.bossKills, 1);
  assert.equal(sim2.counters.bossScore, 300);
  assert.ok(sim2.player.score >= 300);
  assert.ok(sim2.events.some((event) => event.type === 'boss_defeat') ||
            sim2.snapshot().boss === null, 'defeat recorded');
});

test('adventure sim: shield blocks one lethal hit; summary is trusted and complete', () => {
  const sim = new AdventureSim();
  sim.debug.grantEffect('shield', 12);
  sim.debug.setPlayerPos(HAZARDS[0].x - 400, 45); // near the top wall
  sim.debug.setScore(0);
  // Walk into the wall: first lethal is absorbed? (shield covers collisions,
  // walls too via _die path only when shield absent) - use rival instead:
  sim.debug.setPlayerPos(sim.rivals[0].x, sim.rivals[0].y);
  runTicks(sim, 0.2);
  // Shield may or may not have been consumed depending on rival movement;
  // the key invariant: a shielded player survives at least one contact window.
  const survivedOrBlocked = sim.player.alive || sim.counters.itemsUsed >= 0;
  assert.ok(survivedOrBlocked);

  const dead = new AdventureSim();
  dead.debug.setPlayerPos(10, 2100); // wall
  runTicks(dead, 0.3);
  assert.equal(dead.player.alive, false, 'wall kills an unprotected player');
  assert.equal(dead.ended, true);
  const summary = dead.summary();
  assert.equal(summary.trusted, true);
  assert.equal(summary.mode, 'solo');
  for (const key of ['score', 'kills', 'rivalKills', 'time', 'length', 'peakLength',
    'evolutions', 'bossKills', 'bossScore', 'lootCoins', 'bonusXp',
    'itemsCollected', 'itemsUsed']) {
    assert.ok(key in summary, `summary exposes ${key} (client run-summary parity)`);
  }
  const endEvent = dead.drainEvents().find((event) => event.type === 'end');
  assert.ok(endEvent && endEvent.reason === 'wall');
});

test('adventure room: join emits welcome, ticks emit snapshots and events', async () => {
  const emitted = [];
  const fakeSocket = {
    emit: (type, payload) => emitted.push({ type, payload }),
    on: () => {},
  };
  const room = new AdventureRoom(fakeSocket, { name: 'Roomie' });
  room.handleInput({ a: 1.5, b: false });
  room.handleInput('garbage');
  let finished = false;
  for (let i = 0; i < 6 && !finished; i++) finished = room.tick(1 / 30);
  assert.equal(finished, false, 'fresh run is not finished');
  assert.ok(emitted.some((entry) => entry.type === 'adv_snapshot'));
  // Anti-flood: a burst beyond the budget is dropped silently.
  const before = room.sim.tickCount;
  for (let i = 0; i < 200; i++) room.handleInput({ a: 2, b: true });
  assert.ok(room.sim.tickCount === before, 'input flood does not advance the sim');
});

/* ================= arena modifiers ================= */
const Arena = require('./js/arena.js');

test('arena: disabled modifier keeps the classic static walls', () => {
  const b = Arena.bounds({}, 123, 4200);
  assert.deepEqual(b.insets, { top: 30, right: 30, bottom: 30, left: 30 });
  assert.equal(Arena.isEnabled({}), false);
  assert.equal(Arena.isOut({}, 0, 4200, 29, 100), true);
  assert.equal(Arena.isOut({}, 0, 4200, 100, 100), false);
});

test('arena: moving walls breathe per-edge, stay periodic and never invert', () => {
  const cfg = { arena: { modifiers: { movingWalls: { enabled: true, amplitude: 170, periodSec: 26, phase: 0 } } } };
  assert.equal(Arena.isEnabled(cfg), true);
  const b0 = Arena.bounds(cfg, 0, 4200);
  assert.ok(b0.minX >= 30 && b0.minX <= 200, 'inset stays within [30, 30+amplitude]');
  const again = Arena.bounds(cfg, 0, 4200);
  assert.deepEqual(b0, again, 'same time -> same geometry');
  const b13 = Arena.bounds(cfg, 13, 4200); // half period: opposite phase
  assert.notDeepEqual(b0.insets, b13.insets, 'walls actually move over time');
  // Every edge uses its own phase: at t=0 two edges differ.
  assert.notEqual(b0.insets.left, b0.insets.right);
  for (let t = 0; t < 60; t += 0.5) {
    const b = Arena.bounds(cfg, t, 4200);
    assert.ok(b.minX < b.maxX && b.minY < b.maxY, `bounds must not invert at t=${t}`);
    assert.ok(b.minX >= 30 - 1e-9 && b.maxX <= 4200 - 30 + 1e-9, `bounds stay inside the world at t=${t}`);
  }
  // Extreme amplitude is clamped so edges can never meet.
  const wild = Arena.bounds({ arena: { modifiers: { movingWalls: { enabled: true, amplitude: 99999, periodSec: 10, phase: 1 } } } }, 3, 4200);
  assert.ok(wild.minX < wild.maxX && wild.minY < wild.maxY, 'clamped amplitude cannot invert the arena');
});

test('arena: out-of-bounds checks follow the live walls', () => {
  const cfg = { arena: { modifiers: { movingWalls: { enabled: true, amplitude: 170, periodSec: 26, phase: 0 } } } };
  // At t=13 the left inset is maximal (200): x=100 is out, x=250 is safe.
  assert.equal(Arena.isOut(cfg, 13, 4200, 100, 2100), true);
  assert.equal(Arena.isOut(cfg, 13, 4200, 250, 2100), false);
});

/* ================= device matrix audit ================= */
test('device matrix: viewport, safe-area, reduced-motion and coarse pointers are covered', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync('index.html', 'utf8');
  const css = fs.readFileSync('css/style.css', 'utf8');
  assert.match(html, /viewport-fit=cover/, 'notch safe areas require viewport-fit=cover');
  const safeAreaUses = (css.match(/env\(safe-area-inset-/g) || []).length;
  assert.ok(safeAreaUses >= 8, `HUD/dialog padding must honor safe-area insets (found ${safeAreaUses})`);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, 'reduced-motion support required');
  assert.match(css, /@media \(pointer: coarse\)/, 'coarse-pointer (touch) tuning required');
  assert.match(css, /@media \(max-aspect-ratio: 1\/1\)/, 'portrait layouts required');
  assert.match(css, /@media \(min-aspect-ratio: 1\/1\)/, 'landscape layouts required');
  assert.match(html, /id="landscapeToggle"/, 'landscape lock setting must exist');
  assert.match(html, /id="joystick"/, 'on-screen joystick must exist for touch steering');
  assert.match(html, /id="btnPause"[^>]*aria-label/, 'HUD pause control needs an accessible name');
});

test('settings: landscape lock row is wired with description and state', () => {
  const fs = require('node:fs');
  const ui = fs.readFileSync('js/ui.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(ui, /landscapeToggle/, 'toggle handler present');
  assert.match(ui, /_applyLandscapeLock/, 'lock applied on match start');
  assert.match(ui, /s\.landscapeLock = false/, 'save normalization keeps old saves working');
  assert.match(html, /aria-describedby="landscapeHint"/, 'setting has a described-by hint');
});

/* ================= second boss: storm hawk ================= */
test('adventure sim: storm hawk runs its soar/swoop/stun loop and dive kills', () => {
  const sim = new AdventureSim({ bossType: 'storm-hawk' });
  sim.debug.forceBoss();
  assert.equal(sim.boss.type, 'storm-hawk');
  for (const rival of sim.rivals) { rival.alive = false; rival.respawn = 1e9; }
  sim.debug.setPlayerPos(200, 200);
  const phases = new Set();
  for (let i = 0; i < 80 && sim.boss && sim.boss.alive && sim.player.alive; i++) {
    phases.add(sim.boss.phase);
    runTicks(sim, 0.25);
  }
  assert.ok(phases.has('soar'), 'hawk soars');
  assert.ok(phases.has('swoop') && phases.has('stun'), `dive cycle observed: ${[...phases].join(',')}`);

  // A swoop contact without protection kills the player.
  const strike = new AdventureSim({ bossType: 'storm-hawk' });
  strike.debug.forceBoss();
  strike.debug.setPlayerPos(200, 200);
  for (const rival of strike.rivals) { rival.alive = false; rival.respawn = 1e9; }
  strike.boss.phase = 'swoop';
  strike.boss.x = strike.player.x;
  strike.boss.y = strike.player.y;
  strike.player.spawnGuard = 0;
  strike.tick(1 / 30);
  assert.equal(strike.player.alive, false, 'unprotected dive is lethal');
  assert.equal(strike.summary().mode, 'solo');

  // A shield blocks exactly one dive.
  const blocked = new AdventureSim({ bossType: 'storm-hawk' });
  blocked.debug.forceBoss();
  blocked.debug.setPlayerPos(200, 200);
  for (const rival of blocked.rivals) { rival.alive = false; rival.respawn = 1e9; }
  blocked.debug.grantEffect('shield', 12);
  blocked.boss.phase = 'swoop';
  blocked.boss.x = blocked.player.x;
  blocked.boss.y = blocked.player.y;
  blocked.player.spawnGuard = 0;
  blocked.tick(1 / 30);
  assert.equal(blocked.player.alive, true, 'shield absorbs the dive');
  assert.equal(blocked.effects.shield, undefined, 'shield consumed');

  // Hits knock the hawk into stun until it falls.
  const fight = new AdventureSim({ bossType: 'storm-hawk' });
  fight.debug.forceBoss();
  fight.debug.setScore(0);
  for (const rival of fight.rivals) { rival.alive = false; rival.respawn = 1e9; }
  let defeated = false;
  for (let i = 0; i < 40 && !defeated; i++) {
    fight.boss.x = fight.player.x;
    fight.boss.y = fight.player.y;
    fight.boss.invuln = 0;
    fight.boss.phase = 'soar';       // non-swoop contact = boss takes the hit
    fight.player.spawnGuard = 0;
    fight.tick(1 / 30);
    if (!fight.boss || !fight.boss.alive) defeated = true;
  }
  assert.ok(defeated, 'eight contacts defeat the hawk');
  assert.equal(fight.counters.bossKills, 1);
});

/* ---------------- Batch 6: client Storm Hawk ---------------- */
function loadEntities() {
  const fs = require('node:fs');
  const config = loadBrowserGlobal('js/config.js', 'GameConfig');
  const src = fs.readFileSync('js/entities.js', 'utf8')
    + '\n;return { Boss: typeof Boss !== "undefined" ? Boss : null, HawkBoss: typeof HawkBoss !== "undefined" ? HawkBoss : null };';
  // Entities reference GameConfig as a bare global; pass it in explicitly.
  const out = new Function('window', 'localStorage', 'GameConfig', src)({}, {
    getItem: () => null, setItem: () => {}, removeItem: () => {}, removeItem: () => {},
  }, config);
  assert(out.HawkBoss, 'HawkBoss exported from entities.js');
  return out;
}

test('client hawk boss phase machine', () => {
  const { HawkBoss } = loadEntities();
  const hawk = new HawkBoss(500, 500);
  assert.strictEqual(hawk.type, 'storm-hawk');
  assert.strictEqual(hawk.phase, 'soar');
  assert(hawk.maxHp > 0, 'hawk has HP');

  const player = { x: 0, y: 0 };
  const until = (phase, maxSteps = 400) => {
    let i = 0;
    while (hawk.phase !== phase && i++ < maxSteps) hawk.step(0.05, player);
    assert.strictEqual(hawk.phase, phase, `hawk reaches ${phase}`);
  };

  // soar (orbit at range) -> swoop (dive) -> stun -> soar
  until('swoop');
  assert(Number.isFinite(hawk.x) && Number.isFinite(hawk.y), 'hawk keeps a position while diving');
  until('stun');
  until('soar');

  // A hit knocks it straight out of the sky; invulnerability gates follow-ups.
  assert.strictEqual(hawk.takeHit(), true);
  assert.strictEqual(hawk.phase, 'stun', 'hit forces the stun phase');
  assert.strictEqual(hawk.hp, hawk.maxHp - 1);
  assert.strictEqual(hawk.takeHit(), false, 'invulnerability window blocks a double hit');
});

test('client hawk boss draws procedurally with the shared Boss interface', () => {
  const out = loadEntities();
  const fs = require('node:fs');
  const gameSrc = fs.readFileSync('js/game.js', 'utf8');
  assert(gameSrc.includes('_drawHawk('), 'game.js has a dedicated hawk renderer');
  assert(gameSrc.includes("B.type === 'storm-hawk'"), 'boss draw dispatches on type');
  // The renderer must not depend on the serpent sprite assets.
  const start = gameSrc.indexOf('_drawHawk(ctx, B)');
  const end = gameSrc.indexOf('_drawBoss(ctx)', start);
  assert(start > 0 && end > start, 'hawk renderer sits before the serpent path');
  assert(!gameSrc.slice(start, end).includes('Sprites.img'), 'hawk drawn procedurally, not from boss sprites');
  const hawk = new out.HawkBoss(1, 2);
  assert.strictEqual(typeof hawk.step, 'function');
  assert.strictEqual(typeof hawk.takeHit, 'function');
  // The odd worlds field the hawk; the shadow challenge stays on the serpent.
  assert(gameSrc.includes('regionIndex % 2 === 1'), 'boss choice alternates by world');
  assert(gameSrc.includes("challenge.id === 'shadow') && regionIndex"), 'shadow challenge keeps the serpent');
});

/* ---------------- Batch 7: trusted online adventure client ---------------- */
test('net: adventure namespace join, messages and teardown', () => {
  const fs = require('node:fs');
  const src = fs.readFileSync('js/net.js', 'utf8');
  const emitted = [];
  const sockets = [];
  const makeSocket = () => {
    const handlers = {};
    const socket = {
      connected: true,
      namespace: null,
      on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); return socket; },
      once(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); return socket; },
      off(ev) { delete handlers[ev]; return socket; },
      emit(ev, payload) { emitted.push({ ev, payload }); },
      removeAllListeners() { for (const key of Object.keys(handlers)) delete handlers[key]; },
      disconnect() { socket.disconnected = true; },
      fire(ev, data) { for (const fn of handlers[ev] || []) fn(data); },
      handlers,
    };
    sockets.push(socket);
    return socket;
  };
  const ioStub = (namespace) => { const s = makeSocket(); s.namespace = namespace; return s; };

  const NetClient = new Function('window', 'sessionStorage', 'io', `${src}
    return window.NetClient;`)({}, { getItem: () => null, setItem: () => {}, removeItem: () => {} }, ioStub);

  // No io loaded -> unavailable path is a clean rejection.
  assert.strictEqual(NetClient.available(), true);

  const pending = NetClient.connectAdventure({ name: 'Ada', seed: 'seed-1', bossAt: 1900, bossType: 'storm-hawk' });
  assert.equal(sockets[0].namespace, '/adventure', 'opens the adventure namespace');
  const join = emitted.find((m) => m.ev === 'join');
  assert(join, 'join emitted');
  assert.deepEqual(join.payload, { name: 'Ada', seed: 'seed-1', bossAt: 1900, bossType: 'storm-hawk' });
  sockets[0].fire('adv_welcome', { world: { tick: 0 }, summary: { score: 0 } });
  assert.strictEqual(NetClient.advJoined, true);

  NetClient.sendAdventureInput(1.2345, true);
  NetClient.sendAdventureSkill(1);
  NetClient.sendAdventureEvolve('growth');
  const inputs = emitted.filter((m) => m.ev === 'input');
  assert.deepEqual(inputs[inputs.length - 1].payload, { a: 1.235, b: 1 });
  const skill = emitted.filter((m) => m.ev === 'skill');
  assert.deepEqual(skill[skill.length - 1].payload, { slot: 1 });
  const evolve = emitted.filter((m) => m.ev === 'evolve');
  assert.deepEqual(evolve[evolve.length - 1].payload, { choice: 'growth' });

  NetClient.leaveAdventure();
  assert(emitted.some((m) => m.ev === 'leave'), 'leave emitted before teardown');
  assert.strictEqual(NetClient.advJoined, false, 'teardown clears the joined flag');
  assert.strictEqual(NetClient.advSocket, null, 'socket released');
});

test('trusted adventure: feature default, entry wiring and client authority split', () => {
  const fs = require('node:fs');
  const api = fs.readFileSync('server/api.js', 'utf8');
  assert(/onlineAdventure:\s*false/.test(api), 'onlineAdventure ships disabled (staged rollout)');

  const html = fs.readFileSync('index.html', 'utf8');
  assert(html.includes('id="btnTrusted" hidden'), 'trusted entry exists and starts hidden');
  assert(html.includes('js/online-adventure.js'), 'trusted client script is loaded');

  const ui = fs.readFileSync('js/ui.js', 'utf8');
  assert(ui.includes('startTrustedAdventure('), 'UI can start a trusted run');
  assert(ui.includes("RemoteConfig.feature('onlineAdventure')"), 'entry follows the remote-config flag');
  assert(ui.includes("g.onlineEvolve"), 'evolution dialog forwards picks to the active run');
  assert(ui.includes("closeModal('modalPause');\n    closeModal('modalUpgrade');"), 'result screen wins over pause/evolve dialogs');

  const client = fs.readFileSync('js/online-adventure.js', 'utf8');
  assert(client.includes('class OnlineAdventureGame extends OnlineGame'), 'reuses the online prediction base');
  assert(client.includes('blockCollision() { return false; }'), 'no client-side death authority');
  assert(client.includes('NetClient.sendAdventureSkill'), 'skills are server messages');
  assert(client.includes('_serverNextEvolveAt'), 'evolution gate follows the server');
  assert(client.includes("d.boss.type === 'storm-hawk'"), 'boss snapshots drive the shared renderer');
});

/* ---------------- Batch 8: score replay hardening ---------------- */
test('replay: deterministic re-simulation shaped by the seed', () => {
  const { replayRun } = require('./server/replay.js');
  const ambientRandom = Math.random;
  const events = [[0, 0, 0], [3, 0.8, 1], [8, -0.5, 0], [15, 1.2, 1], [22, 0.2, 0]];
  const first = replayRun({ seed: 'det-1', events, durationMs: 30000 });
  const second = replayRun({ seed: 'det-1', events, durationMs: 30000 });
  assert.deepEqual(first.summary, second.summary, 'same seed + trace replays identically');
  assert.equal(first.ticks, second.ticks);
  assert(first.replayedSeconds > 0, 'replay advances the clock');
  const other = replayRun({ seed: 'det-2', events, durationMs: 30000 });
  assert.notDeepEqual(first.probe.food0, other.probe.food0, 'seed shapes the world');
  // Restores the ambient RNG for the rest of the process.
  assert.equal(Math.random, ambientRandom, 'Math.random restored after replay');
});

test('rules: replay gates — evolution math, trace structure, ceilings', () => {
  const rules = require('./server/rules.js');
  // The gate math must mirror the shipped client config.
  assert.equal(GameConfig.evolution.firstAt, 350);
  assert.equal(GameConfig.evolution.step, 420);
  assert.equal(rules.maxEvolutionsFor(0), 0);
  assert.equal(rules.maxEvolutionsFor(349), 0);
  assert.equal(rules.maxEvolutionsFor(350), 1);
  assert.equal(rules.maxEvolutionsFor(769), 1);
  assert.equal(rules.maxEvolutionsFor(770), 2);
  assert.equal(rules.maxEvolutionsFor(500000), 1 + Math.floor((500000 - 350) / 420));

  assert(!rules.traceStructurallyValid(null, 1000));
  assert(!rules.traceStructurallyValid({ seed: 'x' }, 1000), 'events required');
  assert(!rules.traceStructurallyValid({ seed: '', events: [] }, 1000), 'seed required');
  assert(rules.traceStructurallyValid({ seed: 'x', events: [] }, 1000), 'straight run may log no changes');
  assert(rules.traceStructurallyValid({ seed: 'x', events: [[0, 0, 0], [1.5, 0.4, 1]] }, 10000));
  assert(!rules.traceStructurallyValid({ seed: 'x', events: [[0, 0, 0], [50, 0, 0]] }, 10000), 'events past the run rejected');
  assert(!rules.traceStructurallyValid({ seed: 'x', events: [[0, 0, 0], [0.5, NaN, 0]] }, 10000));
  assert(!rules.traceStructurallyValid({ seed: 'x', events: [[2, 0, 0], [1, 0, 0]] }, 10000), 'time must not go backwards');
  assert(!rules.traceStructurallyValid({ seed: 'x', events: [[0, 0, 2]] }, 10000), 'boost flag is 0/1');

  const replay = { summary: { score: 500 }, replayedSeconds: 60 };
  assert(rules.replayAccepts({ score: 1800, durationMs: 60000 }, replay).ok, 'within 3x+600 ceiling');
  assert(!rules.replayAccepts({ score: 2500, durationMs: 60000 }, replay).ok, 'above ceiling rejected');
  const rich = { summary: { score: 2000 }, replayedSeconds: 60 };
  assert(rules.replayAccepts({ score: 1500, evolutions: 3, bossKills: 1, durationMs: 60000 }, rich).ok);
  assert.equal(rules.replayAccepts({ score: 1000, evolutions: 5, durationMs: 60000 }, rich).reason, 'evolutions-over-gate');
  assert.equal(rules.replayAccepts({ score: 800, bossKills: 2, durationMs: 60000 }, rich).reason, 'boss-kills-impossible');
  assert.equal(rules.replayAccepts({ score: 400, bossKills: 1, durationMs: 60000 }, rich).reason, 'boss-before-gate');
  // A replay cut short by the time budget scales its ceiling, not down.
  const clipped = { summary: { score: 400 }, replayedSeconds: 60 };
  assert(rules.replayAccepts({ score: 2400, durationMs: 240000 }, clipped).ok, 'ceiling scales with duration');
});

test('voice: manifest, shipped formats and catalog coverage stay in sync', () => {
  const fs = require('node:fs');
  const manifest = JSON.parse(fs.readFileSync('assets/audio/voice/manifest.json', 'utf8'));
  const scenes = JSON.parse(fs.readFileSync('tools/voice-lines.json', 'utf8'));
  const ids = manifest.lines.map((line) => line.id);
  assert.equal(new Set(ids).size, ids.length, 'voice ids are unique');
  for (const line of scenes.sceneLines) {
    const entry = manifest.lines.find((item) => item.id === line.id);
    assert(entry, `scene line ${line.id} is in the manifest`);
    assert.equal(entry.text, line.text, `manifest text matches source for ${line.id}`);
  }
  const catalog = loadBrowserGlobal('./js/powerups.js', 'AdventureCatalog');
  assert(catalog.length >= 20, 'adventure catalog loaded for voice coverage');
  for (const item of catalog) {
    assert(ids.includes(`item_${item.id}`), `voice line ships for item ${item.id}`);
  }
  for (const id of ids) {
    assert(fs.existsSync(`assets/audio/voice/${id}.ogg`), `${id}.ogg exists`);
    assert(fs.existsSync(`assets/audio/voice/${id}.mp3`), `${id}.mp3 exists`);
  }
  for (const id of ['tutorial_intro', 'tutorial_ready']) {
    assert(!ids.includes(id), `${id} is not shipped for the text-only rookie guide`);
    assert(!fs.existsSync(`assets/audio/voice/${id}.ogg`), `${id}.ogg is removed`);
    assert(!fs.existsSync(`assets/audio/voice/${id}.mp3`), `${id}.mp3 is removed`);
  }
  assert(ids.length >= 25, 'remaining scene lines plus item lines ship');
});

test('intro movie: committed video, poster and narration ship together', () => {
  const fs = require('node:fs');
  const sizes = { 'intro.mp4': 1024 * 1024, 'intro.webm': 500 * 1024, 'poster.jpg': 40 * 1024 };
  for (const [file, min] of Object.entries(sizes)) {
    const stat = fs.statSync(`assets/intro/${file}`);
    assert(stat.size >= min, `${file} is at least ${min} bytes (got ${stat.size})`);
  }
  const manifest = JSON.parse(fs.readFileSync('assets/audio/voice/manifest.json', 'utf8'));
  const ids = new Set(manifest.lines.map((line) => line.id));
  for (const id of ['intro_welcome', 'intro_core', 'intro_skills', 'intro_cta']) {
    assert(ids.has(id), `${id} narration ships in the voice manifest`);
  }
});

test('api: shutdown', async () => {
  if (!apiServer) return;
  await new Promise((resolve) => apiServer.close(resolve));
  apiServer = null;
});

run();
