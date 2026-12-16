/* Real Shadow Serpent phases, health, collisions and responsive HUD. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.BOSS_SCREENSHOTS_DIR;
const overlaps = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function start(browser, viewport, touch, region = 'meadow') {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  await context.addInitScript((r) => localStorage.setItem('snake-evo-save-v1', JSON.stringify({ tutorialSeen: true, region: r })), region);
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && Sprites.ready);
  await page.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; GameConfig.snake.spawnGuard = 120; });
  await (touch ? page.tap('#btnStart') : page.click('#btnStart'));
  await page.waitForFunction(() => __game.running && __game.adventure);
  await page.evaluate(() => {
    const g = __game; cancelAnimationFrame(g.raf);
    g.player.score = g.region.bossAt; g.upgradeAt = Infinity; g._update(0.001);
    if (!g.boss) throw new Error('Boss did not spawn from the actual score threshold');
    g.pause();
    // Put the live boss in view for the screenshots; the game continues to draw it.
    const b = g.boss; b.x = g.player.x + 230; b.y = g.player.y - 45; b.angle = Math.PI;
    b.trail = Array.from({ length: 30 }, (_, i) => ({ x: b.x + i * 13, y: b.y + Math.sin(i / 4) * 30 }));
    g.cam.x = g.player.x; g.cam.y = g.player.y;
    g.adventure._effect('shield'); g.adventure._effect('lucky');
    __UI.renderAdventureHud(g); __UI.updateHud(g); g._draw();
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return { context, page, errors };
}
async function screenshot(page, name) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `boss-${name}.png`) });
}
async function testLayouts(browser) {
  for (const [name, width, height, touch] of [
    ['reference', 1376, 768, false], ['desktop', 1440, 900, false],
    ['tablet', 1024, 768, true], ['small-tablet', 800, 600, true],
    ['phone-reference', 768, 1376, true], ['phone', 390, 844, true],
    ['small-phone', 320, 568, true], ['landscape', 568, 320, true],
    ['wide-landscape', 844, 390, true],
  ]) {
    const viewport = { width, height };
    const { context, page, errors } = await start(browser, viewport, touch);
    try {
      assert(await page.isVisible('#bossHud'));
      assert.equal(await page.textContent('#bossHpText'), '8 / 8');
      assert.equal(await page.getAttribute('#bossBar', 'aria-valuenow'), '8');
      assert.equal(await page.getAttribute('#bossBar', 'aria-valuemax'), '8');
      const hud = await page.locator('#bossHud').boundingBox();
      assert(hud && hud.x >= 0 && hud.y >= 0 && hud.x + hud.width <= width && hud.y + hud.height <= height,
        `${name}: boss HUD outside viewport ${JSON.stringify(hud)}`);
      for (const selector of ['#activeEffects', '.rank', '.hudtop', '#btnBoost', '#btnGuideGame', '.ability-slot[data-slot="0"]', '.ability-slot[data-slot="1"]']) {
        const other = await page.locator(selector).boundingBox();
        const detail = await page.locator(selector).evaluate((el) => ({ top: getComputedStyle(el).top, transform: getComputedStyle(el).transform, transition: getComputedStyle(el).transition, rect: el.getBoundingClientRect().toJSON(), parent: el.parentNode.getBoundingClientRect().toJSON(), match: el.matches('#gameHud .boss-hud.show ~ .adventure-hud .active-effects'), sheets: [...document.styleSheets].map((s) => s.href).filter((s) => s && s.includes('boss-reference')), boss: document.querySelector('#bossHud').className, active: document.querySelector('#adventureHud').hidden }));
        assert(!overlaps(hud, other), `${name}: boss HUD overlaps ${selector}: ${JSON.stringify({ hud, other, detail })}`);
      }
      assert(!overlaps(hud, await page.locator('.center-score').boundingBox()), `${name}: boss overlaps score`);
      for (const selector of ['#btnPause', '#btnBoost', '#btnGuideGame', '.ability-slot[data-slot="0"]']) {
        assert(await page.locator(selector).evaluate((el) => {
          const r = el.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return el === at || el.contains(at);
        }), `${name}: ${selector} is covered`);
      }
      await screenshot(page, `${name}-spawn`);
      // Use the real Boss state machine at realistic frame steps, rather than displaying a mocked message.
      for (const [phase, dt, message] of [
        ['warning', 'chaseTime', 'DASH WARNING!'], ['dash', 'warningTime', 'BOSS DASH!'],
        ['recover', 'dashTime', 'BOSS RECOVERING'], ['chase', 'recoverTime', 'Make it crash into your body!'],
      ]) {
        await page.evaluate((key) => {
          const g = __game; let remaining = GameConfig.boss[key] + 0.02;
          while (remaining > 0) { const dt = Math.min(0.02, remaining); g.boss.step(dt, g.player); remaining -= dt; }
          __UI.updateHud(g); g._draw();
        }, dt);
        assert.equal(await page.getAttribute('#bossHud', 'data-phase'), phase);
        assert.equal(await page.textContent('#bossMessage'), message);
        if (name === 'reference' && (phase === 'dash' || phase === 'recover')) await screenshot(page, phase);
      }
      await screenshot(page, name);
      assert.deepEqual(errors, []);
      console.log(`Boss HUD: ${name}, live phases, health and reachable controls passed`);
    } finally { await context.close(); }
  }
}
async function testBattle(browser) {
  const { context, page, errors } = await start(browser, { width: 1024, height: 768 }, false);
  try {
    const result = await page.evaluate(() => {
      const g = __game, b = g.boss, p = g.player;
      g.paused = false; p.spawnGuard = 0; g.adventure.effects = {};
      p.trail = Array.from({ length: 20 }, (_, i) => ({ x: p.x - i * 25, y: p.y }));
      const positionBoss = () => { b.x = p.trail[7].x; b.y = p.trail[7].y; b.angle = 0; b.trail = []; };
      positionBoss(); g._collide(0); const afterFirst = b.hp;
      positionBoss(); g._collide(0); const afterImmune = b.hp;
      __UI.updateHud(g);
      const health = { bar: document.querySelector('#bossHp').style.width, text: document.querySelector('#bossHpText').textContent,
        value: document.querySelector('#bossBar').getAttribute('aria-valuenow'), phase: b.phase };
      while (b.alive) { b.invuln = 0; positionBoss(); g._collide(0); }
      const foodCount = g.foods.length, kills = g.bossKills, score = p.score;
      g._killBoss();
      return { afterFirst, afterImmune, health, foodCount, kills, duplicateKills: g.bossKills, score,
        paused: g.paused, boss: !!g.boss, shown: document.querySelector('#bossHud').classList.contains('show'),
        encounter: __UI.save.collection.bosses.shadow, evolution: document.querySelector('#modalUpgrade').classList.contains('show') };
    });
    assert.equal(result.afterFirst, 7);
    assert.equal(result.afterImmune, 7, 'invulnerability blocks repeated collisions');
    assert.deepEqual(result.health, { bar: '87.5%', text: '7 / 8', value: '7', phase: 'recover' });
    assert.equal(result.foodCount, 22); assert.equal(result.kills, 1); assert.equal(result.duplicateKills, 1);
    assert.equal(result.score, 1700); assert.equal(result.paused, true); assert.equal(result.boss, false);
    assert.equal(result.shown, false); assert.equal(result.evolution, true);
    assert.equal(result.encounter.encountered, 1); assert.equal(result.encounter.defeated, 1);
    assert((await page.textContent('#toast')).includes('BOSS defeated!  +300'));
    await page.locator('#upgradeCards .upgrade-card').first().click();
    assert.equal(await page.evaluate(() => __game.paused), false);
    assert.deepEqual(errors, []);
    console.log('Boss battle: threshold spawn, real body collisions, invulnerability, defeat, reward and upgrade passed');
  } finally { await context.close(); }
}
/* ---- Storm Hawk: the odd worlds field it (Candy Garden, ...) ---- */
async function testHawkBattle(browser) {
  const { context, page, errors } = await start(browser, { width: 1024, height: 768 }, false, 'neon-city');
  try {
    const spawn = await page.evaluate(() => ({
      type: __game.boss.type,
      title: document.querySelector('.boss-title').textContent,
      aria: document.querySelector('#bossBar').getAttribute('aria-label'),
      phase: __game.boss.phase,
      hud: document.querySelector('#bossHud').classList.contains('show'),
      message: document.querySelector('#bossMessage').textContent,
    }));
    assert.equal(spawn.type, 'storm-hawk', 'candy world fields the Storm Hawk');
    assert.equal(spawn.title, 'BOSS: STORM HAWK', 'HUD titles the hawk');
    assert.equal(spawn.aria, 'Storm Hawk health', 'boss bar names the hawk');
    assert.equal(spawn.phase, 'soar');
    assert.equal(spawn.hud, true, 'boss meter shown');
    assert.equal(spawn.message, 'It circles overhead - wait for the dive!');

    const result = await page.evaluate(() => {
      const g = __game, b = g.boss, p = g.player;
      g.paused = false; p.spawnGuard = 0; g.adventure.effects = {};
      const stepTo = (phase) => { let i = 0; while (b.phase !== phase && i++ < 400) b.step(0.05, p); };
      const hudMsg = () => { __UI.updateHud(g); return document.querySelector('#bossMessage').textContent; };

      // soar -> swoop -> stun -> soar, each with its own live message
      stepTo('swoop');
      const swoopMsg = hudMsg();
      const swoopAttr = document.querySelector('#bossHud').dataset.phase;
      stepTo('stun');
      const stunMsg = hudMsg();
      stepTo('soar');
      const soarMsg = hudMsg();

      // Body slam: HP drops and the hawk is knocked into the stun phase.
      p.trail = Array.from({ length: 20 }, (_, i) => ({ x: p.x - i * 25, y: p.y }));
      const positionBoss = () => {
        b.x = p.trail[7].x; b.y = p.trail[7].y; b.angle = 0; b.trail = [];
        b.phase = 'soar'; b.phaseTime = 0;   // never a dive while we trade hits
      };
      b.invuln = 0;
      positionBoss(); g._collide(0);
      const afterFirst = b.hp;
      const afterHitPhase = b.phase;
      positionBoss(); g._collide(0);
      const afterImmune = b.hp;

      // Defeat it the same way the serpent falls.
      while (b.alive) { b.invuln = 0; positionBoss(); g._collide(0); }
      __UI.updateHud(g);
      return {
        swoopMsg, swoopAttr, stunMsg, soarMsg, afterFirst, afterHitPhase, afterImmune,
        score: p.score, kills: g.bossKills,
        hawk: __UI.save.collection.bosses.hawk,
        boss: !!g.boss, shown: document.querySelector('#bossHud').classList.contains('show'),
        evolution: document.querySelector('#modalUpgrade').classList.contains('show'),
        title: document.querySelector('.boss-title').textContent,
      };
    });
    assert.equal(result.swoopMsg, 'DIVE INCOMING - MOVE!');
    assert.equal(result.swoopAttr, 'swoop');
    assert.equal(result.stunMsg, 'STUNNED - HIT IT NOW!');
    assert.equal(result.soarMsg, 'It circles overhead - wait for the dive!');
    assert.equal(result.afterFirst, 7, 'body slam damages the hawk');
    assert.equal(result.afterHitPhase, 'stun', 'a hit knocks the hawk out of the sky');
    assert.equal(result.afterImmune, 7, 'invulnerability blocks repeated collisions');
    assert.equal(result.kills, 1);
    assert.equal(result.score, 2200, 'boss reward credited in the candy world');
    assert.equal(result.boss, false, 'hawk defeated');
    assert.equal(result.shown, false, 'boss meter hidden');
    assert.equal(result.evolution, true, 'evolution choice after the kill');
    assert.equal(result.title, 'BOSS: STORM HAWK', 'title survives the fight');
    assert(result.hawk, 'hawk collection entry exists');
    assert.equal(result.hawk.encountered, 1, 'encounter recorded');
    assert.equal(result.hawk.defeated, 1, 'defeat recorded');
    assert.deepEqual(errors, []);
    console.log('Storm hawk: spawn in an odd world, live phases, damage, defeat, reward and collection passed');
  } finally { await context.close(); }
}

/* ---- Storm Hawk: the dive is lethal, a shield eats exactly one ---- */
async function testHawkDive(browser) {
  const { context, page, errors } = await start(browser, { width: 1024, height: 768 }, false, 'neon-city');
  try {
    const res = await page.evaluate(() => {
      const g = __game, b = g.boss, p = g.player;
      g.paused = false; p.spawnGuard = 0; g.adventure.effects = {};
      const forceDive = () => {
        b.phase = 'swoop';
        b.phaseTime = 0.2;
        b.invuln = 0;
        b.dashAngle = Math.atan2(p.y - b.y, p.x - b.x);
        b.x = p.x;
        b.y = p.y;
      };

      // A shield gene absorbs the first dive without harm.
      p.up = p.up || {};
      p.up.shield = 1;
      forceDive();
      g._collide(0);
      const shieldedAlive = p.alive;
      const shieldLeft = p.up.shield;
      p.spawnGuard = 0;

      // Without a shield the same contact is fatal.
      forceDive();
      g._collide(0);
      return { shieldedAlive, shieldLeft, killed: !p.alive, type: b.type };
    });
    assert.equal(res.type, 'storm-hawk');
    assert.equal(res.shieldedAlive, true, 'shield blocks the first dive');
    assert.equal(res.shieldLeft, 0, 'shield consumed by the dive');
    assert.equal(res.killed, true, 'an unblocked dive kills');
    assert.deepEqual(errors, []);
    console.log('Storm hawk: dive lethality and shield counter passed');
  } finally { await context.close(); }
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await testLayouts(browser); await testBattle(browser); await testHawkBattle(browser); await testHawkDive(browser); } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
