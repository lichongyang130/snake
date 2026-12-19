/* Isolated acceptance for the independent Candy Meadow 3D adventure. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const Candy = require('./js/candy-meadow.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SAVE_KEY = 'snake-evo-save-v1';

function testRules() {
  const changes = [];
  const controller = Candy.create({
    state: Candy.emptyState(),
    onChange: (state, reason, reward) => changes.push({ reason, reward }),
  });
  assert.equal(controller.acceptQuest('gather-wood').ok, true);
  for (const id of ['wood-1', 'wood-2', 'wood-3']) {
    assert.equal(controller.collectResource(id, { elapsed: 1 }).ok, true);
  }
  assert.equal(controller.state.inventory.wood, 3);
  assert.equal(controller.state.quests['gather-wood'].progress, 3);
  assert.equal(controller.turnInQuest('gather-wood').ok, true);
  assert.equal(controller.state.quests['build-home'].status, 'active');
  assert.equal(controller.build().ok, true);
  assert.equal(controller.state.buildings['village-home'], 1);
  assert.equal(controller.acceptQuest('cave-crystal').ok, true);
  controller.collectResource('crystal-1', { elapsed: 2 });
  controller.collectResource('crystal-2', { elapsed: 2 });
  assert.equal(controller.turnInQuest('cave-crystal').ok, true);
  assert.equal(controller.state.portalUnlocked, true);
  assert(changes.some((change) => change.reward && change.reward.coins === 35));
  const restored = Candy.normalizeState(controller.snapshot());
  assert.equal(restored.buildings['village-home'], 1);
  assert.equal(restored.portalUnlocked, true);
  assert.notEqual(Candy.heightAt(1450, 1450), Candy.heightAt(2100, 2100));
  assert.equal(Candy.isWater(2700, 2400), true);
  assert.equal(Candy.isWater(2700, 2250), false, 'the bridge deck is dry');
  assert.equal(Candy.isBridge(2700, 2250), true);
  const water = Candy.resolveMovement({ player: { radius: 13 } }, 2400, 2400, 2700, 2400);
  assert.equal(water.x, 2400);
  assert.equal(water.y, 2400);
  assert.equal(Candy.isWater(water.x, water.y), false);
  // A point on the bridge is traversable even though the river is blocked.
  const bridge = Candy.resolveMovement({ player: { radius: 13 } }, 2400, 2250, 2700, 2250);
  assert.equal(bridge.blocked, false);
  assert.equal(bridge.x, 2700);
}

async function main() {
  testRules();
  const args = chromiumPkg.args.filter((arg) => arg !== '--in-process-gpu');
  args.push('--enable-unsafe-swiftshader');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(), args, headless: true,
  });
  const context = await browser.newContext({ viewport: { width: 1100, height: 700 } });
  await context.addInitScript((key) => {
    // Seed only the first visit; the reload half of this test must read the
    // progression written by the game, not reset it to the fixture again.
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      tutorialSeen: true, loginSeen: true, render3d: false, stage3d: true,
      best: 10000, coins: 0, skin: 'blue-snake', bought: ['blue-snake'],
    }));
  }, SAVE_KEY);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.stack || error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

  const state = () => page.evaluate(() => ({
    quests: __game.openWorld.state.quests,
    inventory: __game.openWorld.state.inventory,
    home: __game.openWorld.state.buildings['village-home'],
    portal: __game.openWorld.state.portalUnlocked,
    unlocked: __game.openWorld.state.worldUnlocked,
    defeated: __game.openWorld.state.bossDefeated,
    activeWorld: __game.openWorld.state.activeWorld,
    discovered: __game.openWorld.state.discovered,
    length: __game.player.lengthSegs,
    coins: __UI.save.coins,
    modal: document.querySelector('#modalOpenWorld').classList.contains('show'),
  }));
  const place = async (id) => {
    await page.evaluate((locationId) => {
      const game = __game;
      const item = CandyMeadowAdventure.location(locationId);
      if (!item) throw new Error(`Unknown Candy Meadow location ${locationId}`);
      game.player.speedBase = 0;
      game.player.spawnGuard = 9999;
      game.player.x = item.x; game.player.y = item.y;
      game.player.trail = [{ x: item.x, y: item.y }, { x: item.x - 9, y: item.y }];
      game.cam.x = item.x; game.cam.y = item.y;
      game.openWorld.update(game, 0);
      __UI.renderOpenWorldHud(game);
    }, id);
    await page.waitForTimeout(60);
  };
  const interact = async () => {
    await page.waitForFunction(() => !document.querySelector('#btnOpenWorldInteract').hidden);
    await page.click('#btnOpenWorldInteract');
    await page.waitForFunction(() => document.querySelector('#modalOpenWorld').classList.contains('show'));
  };
  const action = async (id) => {
    await page.click(`[data-open-world-action="${id}"]`);
    await page.waitForTimeout(80);
  };
  const close = async () => {
    if (await page.locator('#modalOpenWorld').evaluate((el) => el.classList.contains('show'))) {
      await page.click('#btnOpenWorldClose');
      await page.waitForFunction(() => !document.querySelector('#modalOpenWorld').classList.contains('show'));
    }
  };

  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__game && window.Renderer3D && window.CandyMeadowAdventure);
    await page.click('#btnCandyMeadow3D');
    await page.waitForFunction(() => __game.running && __game.candyMeadowRun && __game.openWorld && __game.renderer3d && __game.renderer3d.candyMeadowRenderer, null, { timeout: 30000 });
    await page.waitForFunction(() => __game.renderer3d.frames > 3, null, { timeout: 30000 });

    const presentation = await page.evaluate(() => {
      const renderer = __game.renderer3d.candyMeadowRenderer;
      const stats = renderer.stats();
      const terrain = renderer.terrain.geometry.attributes.position;
      const heights = [];
      for (let i = 0; i < terrain.count; i += 97) heights.push(terrain.getY(i));
      return {
        gl: !!__game.renderer3d.renderer.getContext(), stats, heights,
        art: renderer.snakeArtSources, camera: renderer.camera.position.toArray(),
        ground: CandyMeadowAdventure.heightAt(__game.player.x, __game.player.y),
      };
    });
    assert.equal(presentation.gl, true);
    assert.equal(presentation.stats.genuine3d, true);
    assert(presentation.stats.terrainVertices > 5000);
    assert(presentation.stats.vertices > 1000);
    assert(new Set(presentation.heights).size > 10, 'terrain must contain real height variation');
    assert.equal(presentation.art.head, 'assets/cute/adventure-blue-head.webp');
    assert.equal(presentation.art.body, 'assets/cute/adventure-blue-body.webp');
    assert(presentation.camera[1] > presentation.ground + 80, 'follow camera must be above the terrain');

    const beforeSteer = await page.evaluate(() => ({ angle: __game.player.targetAngle, x: __game.player.x, y: __game.player.y }));
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(350);
    await page.keyboard.up('ArrowUp');
    const afterSteer = await page.evaluate(() => ({ angle: __game.player.targetAngle, x: __game.player.x, y: __game.player.y, mode: __game.steerMode }));
    assert.notEqual(afterSteer.angle, beforeSteer.angle, 'keyboard input must steer the adventure snake');
    assert.equal(afterSteer.mode, 'keys');

    await place('mallow');
    await interact();
    assert.match(await page.locator('#openWorldDialogTitle').textContent(), /MALLOW/);
    await action('accept-gather-wood');
    assert.equal((await state()).quests['gather-wood'].status, 'active');
    await close();
    for (const id of ['wood-1', 'wood-2', 'wood-3']) await place(id);
    assert.equal((await state()).inventory.wood, 3);
    assert.equal((await state()).quests['gather-wood'].progress, 3);
    assert((await state()).discovered.includes('forest'), 'forest exploration must be discovered');
    await place('mallow');
    await interact();
    await action('turn-in-gather-wood');
    let current = await state();
    assert.equal(current.quests['gather-wood'].status, 'completed');
    assert.equal(current.quests['build-home'].status, 'active');
    assert(current.coins >= 35);
    await close();

    await place('home-plot');
    await interact();
    await action('build-village-home');
    current = await state();
    assert.equal(current.home, 1);
    assert.equal(current.quests['cave-crystal'].status, 'available');
    await close();

    await place('luma');
    await interact();
    await action('accept-cave-crystal');
    assert.equal((await state()).quests['cave-crystal'].status, 'active');
    await close();
    await place('crystal-1');
    await place('crystal-2');
    assert.equal((await state()).inventory.crystal, 2);
    assert((await state()).discovered.includes('cave'), 'cave exploration must be discovered');
    await place('luma');
    await interact();
    await action('turn-in-cave-crystal');
    assert.equal((await state()).portal, true);
    await close();

    await place('crystal-gate');
    await interact();
    await action('start-boss');
    await close();
    assert.equal(await page.evaluate(() => __game.openWorld.state.bossActive), true);
    await page.waitForFunction(() => __game.renderer3d.candyMeadowRenderer.bossRoot.visible);
    const damage = await page.evaluate(() => {
      const game = __game;
      game.player.health = 2;
      game.player.spawnGuard = 0;
      game.openWorld._damagePlayer(game, game.boss);
      return { health: game.player.health, hudHealth: game.openWorld.getHud().health };
    });
    assert.equal(damage.health, 1);
    assert.equal(damage.hudHealth, 1, 'zero/missing health must not be confused with a full bar');
    await page.evaluate(() => { __game.player.spawnGuard = 9999; });
    const lengthBeforeBoss = (await state()).length;
    // Exercise the actual F-key UI path for the first bite.
    await page.evaluate(() => {
      const game = __game;
      game.player.x = game.boss.x - 100; game.player.y = game.boss.y;
      game.openWorld.attackCooldown = 0;
      __UI.renderOpenWorldHud(game);
    });
    await page.keyboard.press('f');
    await page.waitForFunction(() => __game.openWorld.state.bossHp === 4);
    // Finish the challenge deterministically while retaining the same controller
    // attack path used by the button and F key.
    for (let i = 0; i < 4; i++) {
      const result = await page.evaluate(() => {
        const game = __game;
        game.player.x = game.boss.x - 100; game.player.y = game.boss.y;
        game.openWorld.attackCooldown = 0;
        return __UI.fightCandyBoss();
      });
      assert.equal(result, true);
      await page.waitForTimeout(60);
    }
    current = await state();
    assert.equal(current.defeated, true);
    assert.equal(current.unlocked, true);
    assert(current.length > lengthBeforeBoss, 'boss hits and victory must grow the snake');

    await place('crystal-gate');
    await interact();
    await action('travel-orchard');
    await close();
    current = await state();
    assert.equal(current.activeWorld, 'starlit-orchard');
    assert.equal(await page.evaluate(() => Math.round(__game.player.x)), 600);
    assert.equal(await page.evaluate(() => Math.round(__game.player.y)), 600);

    const stored = await page.evaluate(() => {
      __UI.persist();
      return JSON.parse(localStorage.getItem('snake-evo-save-v1'));
    });
    assert.equal(stored.candyMeadow3d.worldUnlocked, true);
    assert.equal(stored.candyMeadow3d.bossDefeated, true);
    assert.equal(stored.candyMeadow3d.buildings['village-home'], 1);
    assert.equal(stored.openWorld.worldUnlocked, undefined, 'the new save is independent of the old mode');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__game && window.CandyMeadowAdventure);
    const reloaded = await page.evaluate(() => __UI.save.candyMeadow3d);
    assert.equal(reloaded.worldUnlocked, true);
    assert.equal(reloaded.bossDefeated, true);
    assert.equal(reloaded.buildings['village-home'], 1);
    await page.click('#btnCandyMeadow3D');
    await page.waitForFunction(() => __game.running && __game.candyMeadowRun && __game.openWorld, null, { timeout: 30000 });
    assert.equal(await page.evaluate(() => __game.openWorld.state.activeWorld), 'starlit-orchard');
    assert.equal(await page.evaluate(() => __game.openWorld.state.worldUnlocked), true);

    // Switching back to the older entry must not leave either scene alive.
    await page.evaluate(() => __UI.startOpenWorld());
    await page.waitForFunction(() => __game.openWorldRun && !__game.candyMeadowRun && __game.renderer3d && __game.renderer3d.openWorldScene, null, { timeout: 30000 });
    assert.equal(await page.evaluate(() => !!__game.renderer3d.candyMeadowRenderer), false);
    await page.evaluate(() => __UI.startCandyMeadow3D());
    await page.waitForFunction(() => __game.candyMeadowRun && __game.renderer3d && __game.renderer3d.candyMeadowRenderer && !__game.renderer3d.openWorldScene, null, { timeout: 30000 });

    // The same controller remains playable when WebGL is unavailable/off.
    await page.evaluate(() => { __game.runOptions.openWorld3d = false; __UI._applyRender3d(); });
    await page.waitForFunction(() => !__game.renderer3d);
    await page.evaluate(() => __game._draw());
    assert.equal(await page.evaluate(() => document.querySelector('#canvas3d').hidden), true);
    assert.equal(await page.evaluate(() => document.querySelector('#openWorldHud').hidden), false);

    assert.deepEqual(errors, [], `browser errors: ${errors.join(' | ')}`);
    console.log('Candy Meadow 3D rules + isolated browser acceptance: PASS');
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
