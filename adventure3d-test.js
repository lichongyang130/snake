/* Ordinary Play Adventure: default real 3D maps, camera and 2D fallback. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SAVE_KEY = 'snake-evo-save-v1';

(async () => {
  const args = chromiumPkg.args.filter((arg) => arg !== '--in-process-gpu');
  args.push('--enable-unsafe-swiftshader');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(), args, headless: true,
  });
  const context = await browser.newContext({ viewport: { width: 1024, height: 640 } });
  await context.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({
      tutorialSeen: true, loginSeen: true, render3d: false, stage3d: true,
      best: 10000, skin: 'blue-snake', bought: ['blue-snake'],
    }));
  }, SAVE_KEY);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && window.Renderer3D);
    assert.equal(await page.evaluate(() => __UI.save.adventure3d), true,
      'ordinary Adventure 3D should default on without changing the legacy flag');
    assert.equal(await page.evaluate(() => __UI.save.render3d), false);
    await page.click('#btnStart');
    await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
    await page.waitForFunction(() => {
      const r = __game.renderer3d;
      return r && r.frames > 3 && r.stageEnvironment.group && r.stageEnvironment.mapTexture;
    }, null, { timeout: 20000 });

    const initial = await page.evaluate(() => {
      const r = __game.renderer3d, e = r.stageEnvironment;
      return {
        gl: !!r.renderer.getContext(), enabled: __game.renderer3dEnabled,
        hidden: document.getElementById('canvas3d').hidden,
        environment: e.stageId, region: e.stage.regionId, chapter: e.stage.chapter,
        objects: e.group.children.length, vertices: e.ground.geometry.attributes.position.count,
        map: !!e.groundMaterial.map, camera: r.camera.position.toArray(),
        canvas2dVisibility: document.getElementById('canvas').style.visibility,
        canvas2dOpacity: document.getElementById('canvas').style.opacity,
        immersive: r.lastState.immersive,
      };
    });
    assert.equal(initial.gl, true);
    assert.equal(initial.enabled, true);
    assert.equal(initial.hidden, false);
    assert.equal(initial.canvas2dVisibility, '');
    assert.equal(initial.canvas2dOpacity, '0');
    assert(initial.environment.startsWith('adventure-meadow'));
    assert.equal(initial.region, 'meadow');
    assert(initial.objects >= 8, 'ordinary maps need a real scene graph');
    assert(initial.vertices > 100, 'ordinary maps need subdivided 3D terrain');
    assert(initial.map && initial.immersive);

    const beforeCamera = initial.camera;
    await page.evaluate(() => {
      __game.player.spawnGuard = 9999;
      __game.player.x += 140; __game.player.y += 55;
      __game.cam.x = __game.player.x; __game.cam.y = __game.player.y;
    });
    await page.waitForFunction((before) => {
      const camera = __game.renderer3d && __game.renderer3d.camera.position.toArray();
      return camera && Math.abs(camera[0] - before[0]) > 20 && Math.abs(camera[2] - before[2]) > 10;
    }, beforeCamera, { timeout: 10000 });
    const afterCamera = await page.evaluate(() => __game.renderer3d.camera.position.toArray());
    assert(Math.abs(afterCamera[0] - beforeCamera[0]) > 20,
      `ordinary 3D camera should follow the player: ${beforeCamera} -> ${afterCamera}`);
    assert(Math.abs(afterCamera[2] - beforeCamera[2]) > 10);

    // A different ordinary region rebuilds the same real environment path.
    await page.evaluate(() => { __UI.save.region = 'neon-city'; __UI.startGame(null, null, { regionId: 'neon-city' }); });
    await page.waitForFunction(() => {
      const e = __game.renderer3d && __game.renderer3d.stageEnvironment;
      return e && e.stage.regionId === 'neon-city' && e.mapTexture;
    }, null, { timeout: 20000 });
    const second = await page.evaluate(() => {
      const e = __game.renderer3d.stageEnvironment;
      return { region: e.stage.regionId, chapter: e.stage.chapter, objects: e.group.children.length };
    });
    assert.equal(second.region, 'neon-city');
    assert.equal(second.chapter, 'CANDY GARDEN');
    assert(second.objects >= 8);

    // The new setting is independent and restores the existing 2D renderer.
    await page.evaluate(() => document.getElementById('adventure3dToggle').click());
    assert.equal(await page.evaluate(() => __UI.save.adventure3d), false);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('snake-evo-save-v1')).adventure3d), false,
      'the Adventure 3D preference should persist independently');
    await page.waitForFunction(() => !__game.renderer3d);
    assert.equal(await page.evaluate(() => document.getElementById('canvas3d').hidden), true);
    assert.notEqual(await page.evaluate(() => document.getElementById('canvas').style.visibility), 'hidden');
    assert.equal(await page.evaluate(() => __game.renderer3dEnabled), false);
    assert.deepEqual(errors, [], `ordinary Adventure 3D should stay clean: ${errors.join(' | ')}`);
    console.log('adventure3d: default real terrain, region switching, follow camera and 2D fallback passed');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
