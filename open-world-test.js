/* Snake 2.0 Candy Meadow: rules + real browser acceptance test. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const OpenWorld = require('./js/open-world.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SAVE_KEY = 'snake-evo-save-v1';

function testRules() {
  const changes = [];
  const controller = OpenWorld.create({
    state: OpenWorld.emptyState(),
    onChange: (state, reason, reward) => changes.push({ reason, reward }),
  });
  assert.equal(controller.acceptQuest('gather-wood').ok, true);
  for (const id of ['wood-1', 'wood-2', 'wood-3']) {
    assert.equal(controller.collectResource(id, { elapsed: 1 }).ok, true);
  }
  assert.equal(controller.state.inventory.wood, 3);
  assert.equal(controller.state.quests['gather-wood'].progress, 3);
  assert.equal(controller.canTurnIn('gather-wood'), true);
  const reward = controller.turnInQuest('gather-wood');
  assert.equal(reward.ok, true);
  assert.equal(reward.reward.coins, 35);
  assert.equal(controller.state.quests['build-home'].status, 'active');
  assert.equal(controller.build().ok, true);
  assert.equal(controller.state.buildings['village-home'], 1);
  assert.equal(controller.state.quests['cave-crystal'].status, 'available');
  assert.equal(controller.acceptQuest('cave-crystal').ok, true);
  controller.collectResource('crystal-1', { elapsed: 2 });
  controller.collectResource('crystal-2', { elapsed: 2 });
  assert.equal(controller.turnInQuest('cave-crystal').ok, true);
  assert.equal(controller.state.portalUnlocked, true);
  assert(changes.some((change) => change.reward && change.reward.coins === 35));
  const restored = OpenWorld.normalizeState(controller.snapshot());
  assert.equal(restored.buildings['village-home'], 1);
  assert.equal(restored.portalUnlocked, true);
}

(async () => {
  testRules();
  const args = chromiumPkg.args.filter((arg) => arg !== '--in-process-gpu');
  args.push('--enable-unsafe-swiftshader');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(), args, headless: true,
  });
  const context = await browser.newContext({ viewport: { width: 1100, height: 700 } });
  await context.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({
      tutorialSeen: true, loginSeen: true, render3d: false, stage3d: true,
      best: 10000, coins: 0, skin: 'blue-snake', bought: ['blue-snake'],
    }));
  }, SAVE_KEY);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

  const state = () => page.evaluate(() => ({
    quests: __game.openWorld.state.quests,
    inventory: __game.openWorld.state.inventory,
    home: __game.openWorld.state.buildings['village-home'],
    portal: __game.openWorld.state.portalUnlocked,
    coins: __UI.save.coins,
    nearby: __game.openWorld.nearby && __game.openWorld.nearby.id,
    modal: document.querySelector('#modalOpenWorld').classList.contains('show'),
  }));
  const place = async (id) => {
    await page.evaluate((locationId) => {
      const game = __game;
      const item = OpenWorld.location(locationId);
      // Hold the test snake still while the real UI is exercised. This is a
      // fixture only; production movement remains the original Snake.step.
      game.player.speedBase = 0;
      game.player.spawnGuard = 9999;
      game.player.x = item.x; game.player.y = item.y;
      game.player.trail = [{ x: item.x, y: item.y }, { x: item.x - 9, y: item.y }];
      game.cam.x = item.x; game.cam.y = item.y;
      game.openWorld.update(game, 0);
      __UI.renderOpenWorldHud(game);
    }, id);
    await page.waitForTimeout(80);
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
    await page.click('#btnOpenWorldClose');
    await page.waitForFunction(() => !document.querySelector('#modalOpenWorld').classList.contains('show'));
  };

  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && window.__game && window.Renderer3D);
    await page.click('#btnOpenWorld');
    await page.waitForFunction(() => __game.running && __game.openWorld && __game.renderer3d);
    await page.waitForFunction(() => __game.renderer3d.frames > 3);
    const initialX = await page.evaluate(() => __game.player.x);
    await page.waitForFunction((x) => __game.player.x > x + 20, initialX);
    const scene = await page.evaluate(() => ({
      stats: __game.renderer3d.openWorldScene.stats(),
      openWorld: __game.renderer3d.lastState.openWorld,
      immersive: __game.renderer3d.lastState.immersive,
      snakes: __game.renderer3d.lastState.snakes,
    }));
    assert.equal(scene.openWorld, true);
    assert.equal(scene.immersive, true);
    assert.equal(scene.snakes, 1, 'the open-world slice uses the player snake, not arena bot fill');
    assert(scene.stats.objects > 100, 'Candy Meadow needs a real scene graph');
    assert(scene.stats.vertices > 1000, 'Candy Meadow needs real geometry');

    await place('mallow');
    await interact();
    assert.equal((await state()).modal, true);
    await action('accept-gather-wood');
    assert.equal((await state()).quests['gather-wood'].status, 'active');
    await close();
    for (const id of ['wood-1', 'wood-2', 'wood-3']) await place(id);
    assert.equal((await state()).inventory.wood, 3);
    assert.equal((await state()).quests['gather-wood'].progress, 3);
    await place('mallow');
    await interact();
    await action('turn-in-gather-wood');
    let current = await state();
    assert.equal(current.quests['gather-wood'].status, 'completed');
    assert.equal(current.quests['build-home'].status, 'active');
    assert(current.coins >= 35, 'quest coins must reach the existing save balance');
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
    await place('luma');
    await interact();
    await action('turn-in-cave-crystal');
    assert.equal((await state()).portal, true);
    await close();
    await page.waitForFunction(() => __game.renderer3d.openWorldScene.home.visible &&
      __game.renderer3d.openWorldScene.meshes.get('crystal-gate').userData.unlocked);

    // A rejected localStorage write rolls back both the controller and UI.save.
    // The retry must use the replacement save object, not a stale closure.
    const rollback = await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      let failed = false;
      try {
        Storage.prototype.setItem = function (key, value) {
          if (!failed && key === 'snake-evo-save-v1') {
            failed = true;
            throw new Error('Simulated Open World storage failure');
          }
          return original.call(this, key, value);
        };
        const result = __game.openWorld.collectResource('wood-4', __game);
        return {
          ok: result.ok,
          failed,
          controllerWood: __game.openWorld.state.inventory.wood,
          saveWood: __UI.save.openWorld.inventory.wood,
          storedWood: JSON.parse(localStorage.getItem('snake-evo-save-v1')).openWorld.inventory.wood,
        };
      } finally {
        Storage.prototype.setItem = original;
      }
    });
    assert.equal(rollback.ok, false);
    assert.equal(rollback.failed, true);
    assert.equal(rollback.controllerWood, 0);
    assert.equal(rollback.saveWood, 0);
    assert.equal(rollback.storedWood, 0);
    const retry = await page.evaluate(() => {
      const result = __game.openWorld.collectResource('wood-4', __game);
      return {
        ok: result.ok,
        controllerWood: __game.openWorld.state.inventory.wood,
        saveWood: __UI.save.openWorld.inventory.wood,
        storedWood: JSON.parse(localStorage.getItem('snake-evo-save-v1')).openWorld.inventory.wood,
      };
    });
    assert.equal(retry.ok, true);
    assert.equal(retry.controllerWood, 1);
    assert.equal(retry.saveWood, 1);
    assert.equal(retry.storedWood, 1);

    const isolation = await page.evaluate(() => ({
      online: __UI.startGame(null, null, { openWorld: true, online: true }),
      challenge: __UI.startGame(null, { id: 'shadow', date: '2026-12-18' }, { openWorld: true }),
      atlas: __UI.startGame(null, null, { openWorld: true, atlasWorldId: 'verdant' }),
      stage: __UI.startGame(null, null, { openWorld: true, stageId: 'stage-01' }),
      exploration: __UI.startGame(null, null, { openWorld: true, levelId: 'meadow-normal' }),
      stillOpenWorld: !!__game.openWorld,
    }));
    for (const key of ['online', 'challenge', 'atlas', 'stage', 'exploration']) {
      assert.equal(isolation[key], false, `${key} must not be combined with Open World`);
    }
    assert.equal(isolation.stillOpenWorld, true);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    const phoneLayout = await page.evaluate(() => {
      const hud = document.querySelector('#openWorldHud').getBoundingClientRect();
      const boost = document.querySelector('#btnBoost').getBoundingClientRect();
      return { hudBottom: hud.bottom, hudRight: hud.right, boostTop: boost.top, width: innerWidth };
    });
    assert(phoneLayout.hudRight <= phoneLayout.width, 'the quest card must fit a phone viewport');
    assert(phoneLayout.boostTop > phoneLayout.hudBottom, 'the quest card must not cover boost controls');
    await page.setViewportSize({ width: 1100, height: 700 });

    // The same controller remains playable when WebGL is switched off.
    await page.evaluate(() => { __game.runOptions.openWorld3d = false; __UI._applyRender3d(); });
    await page.waitForFunction(() => !__game.renderer3d);
    assert.equal(await page.evaluate(() => document.querySelector('#canvas3d').hidden), true);
    assert.equal(await page.evaluate(() => document.querySelector('#openWorldHud').hidden), false);
    await page.evaluate(() => __game._draw());

    // Open World has its own local rewards; it must not enter the classic
    // online leaderboard merely because it reuses the Solo simulation.
    const submission = await page.evaluate(() => {
      let called = false;
      const original = CloudSync.submitScore;
      CloudSync.submitScore = () => { called = true; return Promise.resolve(null); };
      try {
        __UI.showEnd({
          ...__game._summary(), trace: { seed: 'open-world-test' }, ghostPath: [],
          friendGhost: null, exploration: null, world: null, objective: null,
          onboarding: null, stageId: null, challenge: null, runSeed: '',
        });
      } finally {
        CloudSync.submitScore = original;
      }
      return { called, mode: document.querySelector('#endMode').textContent };
    });
    assert.equal(submission.called, false);
    assert.equal(submission.mode, 'CANDY MEADOW · OPEN WORLD');
    assert.deepEqual(errors, []);
    console.log('Open World rules + browser acceptance: PASS');
  } catch (error) {
    console.error('Open World acceptance failed:', error.stack);
    console.error('Browser errors:', errors);
    console.error('State:', await state().catch(() => null));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
