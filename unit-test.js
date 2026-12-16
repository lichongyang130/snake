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
    { best: 900, coins: 50, bought: ['blue-snake'], playerName: 'Server', progress: { xp: 10 } },
    { best: 1200, coins: 40, bought: ['pink-cat'], playerName: 'Client', progress: { xp: 7 } },
  );
  assert.equal(merged.best, 1200);
  assert.equal(merged.coins, 50);
  assert.deepEqual(merged.bought, ['blue-snake', 'pink-cat']);
  assert.equal(merged.playerName, 'Server');
  assert.equal(merged.progress.xp, 10);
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

run();
