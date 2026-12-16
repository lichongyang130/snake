/* Trusted online adventure: feature gate, snapshot-driven world, input,
 * server-side evolution authority, clean leave and the trusted end summary. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

async function launchBrowser() {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  return chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
}

async function openGame(browser) {
  const context = await browser.newContext({ viewport: { width: 1376, height: 768 } });
  await context.addInitScript(() => localStorage.setItem('snake-evo-save-v1', JSON.stringify({
    tutorialSeen: true, coins: 450, skin: 'blue-snake', bought: ['blue-snake'],
  })));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  return { context, page, errors };
}

async function enableFeature(page) {
  await page.evaluate(() => {
    RemoteConfig._state.config.features.onlineAdventure = true;
    UI.refreshLaunch();
  });
}

async function startRun(page) {
  await enableFeature(page);
  await page.click('#btnTrusted');
  await page.waitForFunction(() => NetClient.advJoined && window.__trusted && window.__trusted.running && window.__trusted._netReady,
    null, { timeout: 10000 });
}

async function testEntryGate(browser) {
  const { context, page, errors } = await openGame(browser);
  try {
    assert(await page.isHidden('#btnTrusted'), 'trusted entry is hidden while the feature is off');
    await enableFeature(page);
    assert(await page.isVisible('#btnTrusted'), 'feature flag reveals the trusted entry');
    assert.equal((await page.textContent('#btnTrusted')).trim(), 'PLAY ADVENTURE (TRUSTED)');
    assert.deepEqual(errors, []);
    console.log('Trusted entry: hidden by default, revealed by the onlineAdventure feature');
  } finally { await context.close(); }
}

async function testTrustedRun(browser) {
  const { context, page, errors } = await openGame(browser);
  try {
    await startRun(page);

    // The welcome snapshot brings the server's world across the wire.
    const world = await page.evaluate(() => {
      const g = window.__trusted;
      return {
        size: g.world.size,
        hazards: g.adventure.hazards.length,
        items: g.adventure.items.length,
        foods: g.foods.length,
        slots: g.adventure.slots.length,
        mode: g.trusted,
        bossType: g.bossType,
        hud: !document.querySelector('#adventureHud').hidden,
        rankTitle: document.querySelector('#rankTitle').textContent,
      };
    });
    assert.equal(world.size, 4200, 'authoritative world size applied');
    assert.equal(world.hazards, 3, 'slow-zone hazards applied');
    assert(world.items >= 3, 'server item spawns applied');
    assert(world.foods > 100, 'server food field applied');
    assert.equal(world.slots, 2, 'two skill slots');
    assert.equal(world.mode, true, 'run is flagged as the trusted client');
    assert.equal(world.bossType, 'shadow-serpent', 'meadow fields the Shadow Serpent');
    assert.equal(world.hud, true, 'adventure HUD shown');
    assert.equal(world.rankTitle, 'TRUSTED RUN');

    // Server-side movement: the authoritative copy must travel.
    const before = await page.evaluate(() => ({ ...window.__trusted._serverSelf }));
    await page.waitForTimeout(1500);
    const after = await page.evaluate(() => ({ ...window.__trusted._serverSelf }));
    const travelled = Math.hypot(after.x - before.x, after.y - before.y);
    assert(travelled > 60, `server player must travel, got ${travelled.toFixed(1)}px`);

    // Keyboard input reaches the server: hold Up, the server heading turns.
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(900);
    await page.keyboard.up('ArrowUp');
    const turned = await page.evaluate(() => window.__trusted._serverSelf);
    assert(turned.y < after.y - 25, `input must steer the server snake (y ${after.y} -> ${turned.y})`);

    // Evolution authority: a local score past the gate opens the dialog, but
    // the server owns the real gate and must refuse the pick.
    await page.evaluate(() => { window.__trusted.player.score = 500; });
    await page.waitForFunction(() => document.querySelector('#modalUpgrade').classList.contains('show'), null, { timeout: 5000 });
    await page.click('#upgradeCards .upgrade-card');
    await page.waitForFunction(() => (document.querySelector('#toast').textContent || '').includes('refused'), null, { timeout: 5000 });
    assert((await page.textContent('#toast')).includes('Evolution refused by the server'));

    // Leaving through the pause menu drops the run cleanly.
    await page.click('#btnPause');
    await page.click('#btnQuit');
    await page.waitForFunction(() => !NetClient.advJoined, null, { timeout: 5000 });
    assert(await page.evaluate(() => !window.__trusted.running), 'trusted game stopped');
    assert.deepEqual(errors, []);
    console.log('Trusted run: snapshot world, movement, input steering, evolution authority and clean leave passed');
  } finally { await context.close(); }
}

async function testTrustedEnd(browser) {
  const { context, page, errors } = await openGame(browser);
  try {
    await startRun(page);
    // Hold no course correction: the server snake runs east into the world
    // wall and the authoritative death produces the trusted summary.
    await page.waitForFunction(() => document.querySelector('#modalEnd').classList.contains('show'), null, { timeout: 30000 });
    const result = await page.evaluate(() => ({
      trusted: window.__trusted._finalSummary && window.__trusted._finalSummary.trusted === true,
      mode: document.querySelector('#endMode').textContent,
      running: window.__trusted.running,
      history: __UI.save.history[0],
      errors: [],
    }));
    assert.equal(result.trusted, true, 'the end summary comes from the server');
    assert.equal(result.mode, 'SOLO ARENA');
    assert.equal(result.running, false, 'run finalized');
    assert(result.history, 'run recorded in history');
    assert.equal(result.history.mode, 'solo');

    // Going home tears the adventure socket down.
    await page.click('#btnHome');
    await page.waitForFunction(() => !NetClient.advJoined, null, { timeout: 5000 });
    assert.deepEqual(errors, []);
    console.log('Trusted end: server death summary, history entry and teardown passed');
  } finally { await context.close(); }
}

(async () => {
  const browser = await launchBrowser();
  try {
    await testEntryGate(browser);
    await testTrustedRun(browser);
    await testTrustedEnd(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
