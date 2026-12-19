/* Immersive forty-stage renderer: real WebGL terrain, map textures and camera. */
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
      stageProgress: { completed: [] }, exploration: { visited: [], completed: [], chests: [] },
    }));
  }, SAVE_KEY);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && window.Renderer3D);
    assert.equal(await page.evaluate(() => __UI.save.render3d), false);
    assert.equal(await page.evaluate(() => __UI.save.stage3d), true,
      'stage immersion should be on without changing the legacy default');
    await page.click('#btnStageAtlasHome');
    await page.click('[data-stage-id="stage-01"]');
    await page.waitForFunction(() => __game.running && __game.activeStage?.id === 'stage-01');
    await page.waitForFunction(() => {
      const r = __game.renderer3d;
      return r && r.frames > 3 && r.stageEnvironment.stageId === 'stage-01' && r.stageEnvironment.mapTexture;
    }, null, { timeout: 20000 });

    const initial = await page.evaluate(() => {
      const r = __game.renderer3d, e = r.stageEnvironment;
      return {
        gl: !!r.renderer.getContext(), enabled: __game.renderer3dEnabled,
        hidden: document.getElementById('canvas3d').hidden,
        stageId: e.stageId, objects: e.group.children.length,
        terrainVertices: e.ground.geometry.attributes.position.count,
        map: !!e.groundMaterial.map, clouds: !!e.cloudMesh,
        camera: r.camera.position.toArray(), frames: r.frames,
        canvas2dVisibility: document.getElementById('canvas').style.visibility,
        immersive: r.lastState.immersive,
      };
    });
    assert.equal(initial.gl, true);
    assert.equal(initial.enabled, true, 'stage 3D must not require the legacy render3d flag');
    assert.equal(initial.hidden, false);
    assert.equal(initial.canvas2dVisibility, 'hidden',
      'the inactive 2D layer must not force a second full-screen composite');
    assert.equal(initial.stageId, 'stage-01');
    assert(initial.objects >= 8, 'the stage needs a real scene graph, not just a background image');
    assert(initial.terrainVertices > 100, 'the painting must be on subdivided 3D terrain');
    assert(initial.map && initial.clouds && initial.immersive);
    await page.screenshot({ path: process.env.STAGE3D_SCREENSHOT || '/tmp/immersive-stage.png' });

    // Move the real player state and verify that the perspective camera follows.
    const beforeCamera = initial.camera;
    await page.evaluate(() => {
      __game.player.spawnGuard = 9999;
      __game.player.x += 140; __game.player.y += 55;
      __game.cam.x = __game.player.x; __game.cam.y = __game.player.y;
    });
    await page.waitForTimeout(500);
    const afterCamera = await page.evaluate(() => __game.renderer3d.camera.position.toArray());
    assert(Math.abs(afterCamera[0] - beforeCamera[0]) > 20,
      `camera should follow the player in 3D: ${beforeCamera} -> ${afterCamera}`);
    assert(Math.abs(afterCamera[2] - beforeCamera[2]) > 10);

    // Change to the second painting without reloading the page.
    await page.evaluate(() => {
      __UI.save.stageProgress.completed = ['stage-01'];
      __UI._launchStage(StageCatalog.getStage('stage-02'));
    });
    await page.waitForFunction(() => {
      const e = __game.renderer3d && __game.renderer3d.stageEnvironment;
      return __game.activeStage?.id === 'stage-02' && e?.stageId === 'stage-02' && e.mapTexture;
    }, null, { timeout: 20000 });
    const second = await page.evaluate(() => ({
      stage: __game.renderer3d.stageEnvironment.stageId,
      image: __game.renderer3d.stageEnvironment.mapTexture.image.src,
      objects: __game.renderer3d.stageEnvironment.group.children.length,
    }));
    assert.equal(second.stage, 'stage-02');
    assert(second.image.includes('02-clover-path.webp'));
    assert(second.objects >= 8);

    // The last painting uses the same live path and its own jungle landmark.
    await page.evaluate(() => {
      __UI.save.stageProgress.completed = StageCatalog.STAGES.slice(0, 39).map((stage) => stage.id);
      __UI._launchStage(StageCatalog.getStage('stage-40'));
    });
    await page.waitForFunction(() => {
      const e = __game.renderer3d && __game.renderer3d.stageEnvironment;
      return __game.activeStage?.id === 'stage-40' && e?.stageId === 'stage-40' && e.mapTexture;
    }, null, { timeout: 20000 });
    const last = await page.evaluate(() => ({
      stage: __game.renderer3d.stageEnvironment.stageId,
      chapter: __game.renderer3d.stageEnvironment.stage.chapter,
      image: __game.renderer3d.stageEnvironment.mapTexture.image.src,
      landmark: __game.renderer3d.stageEnvironment.landmark.name,
    }));
    assert.equal(last.stage, 'stage-40');
    assert.equal(last.chapter, 'JUNGLE');
    assert(last.image.includes('40-emerald-dragon-sanctuary.webp'));
    assert(last.landmark.includes('jungle'));

    // The Settings switch is stage-scoped while a stage is running. It must
    // not turn the independent legacy renderer flag on when switching back.
    const legacyBefore = await page.evaluate(() => __UI.save.render3d);
    await page.evaluate(() => document.getElementById('render3dToggle').click());
    assert.equal(await page.evaluate(() => __UI.save.stage3d), false);
    assert.equal(await page.evaluate(() => __UI.save.render3d), legacyBefore);
    assert.equal(await page.evaluate(() => __game.renderer3dEnabled), false);
    assert.equal(await page.evaluate(() => document.getElementById('canvas3d').hidden), true);

    await page.evaluate(() => document.getElementById('render3dToggle').click());
    assert.equal(await page.evaluate(() => __UI.save.stage3d), true);
    assert.equal(await page.evaluate(() => __UI.save.render3d), legacyBefore,
      'stage immersion must not change the legacy renderer preference');
    assert.equal(await page.evaluate(() => __game.renderer3dEnabled), true);

    // Turning immersion off disposes WebGL and restores the 2D fallback.
    await page.evaluate(() => document.getElementById('render3dToggle').click());
    await page.waitForFunction(() => !__game.renderer3d);
    assert.equal(await page.evaluate(() => document.getElementById('canvas3d').hidden), true);
    assert.notEqual(await page.evaluate(() => document.getElementById('canvas').style.visibility), 'hidden',
      'disposing immersion must restore the 2D layer');
    assert.equal(await page.evaluate(() => __game.renderer3dEnabled), false);
    assert.deepEqual(errors, [], `immersive stage path should stay clean: ${errors.join(' | ')}`);
    console.log('stage3d: real WebGL terrain, map textures, follow camera, first/last stage switching and 2D fallback passed');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
