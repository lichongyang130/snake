/* Headless test for the optional Three.js arena layer (stage 2).
   Covers the default-off path, the settings toggle, the ?render=3d deep
   link, state consumption and disposal. Needs WebGL, so this suite keeps
   the SwiftShader flags the canvas-2d suites filter out. */
const assert = require('node:assert/strict');
const chromiumPkg = require('@sparticuz/chromium').default;
const { chromium } = require('playwright-core');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

async function openPage(browser, path) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.addInitScript(() => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, skin: 'blue-snake', bought: ['blue-snake'],
    }));
    Date.now = () => Date.UTC(2026, 0, 7, 12);
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && window.__game);
  return { context, page, errors };
}

async function startRun(page) {
  await page.click('#btnStart');
  await page.waitForFunction(() => __game.running && __game.player && __game.player.alive);
}

(async () => {
  const args = chromiumPkg.args.filter((a) => a !== '--in-process-gpu');
  args.push('--enable-unsafe-swiftshader');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(),
    args,
    headless: true,
  });
  try {
    // 1. Legacy default-off path when Adventure 3D is explicitly disabled.
    {
      const { context, page, errors } = await openPage(browser, '');
      try {
        await page.evaluate(() => { __UI.save.adventure3d = false; __UI._applyRender3d(); });
        assert.equal(await page.evaluate(() => __UI.save.render3d), false, 'legacy 3D should default to off');
        await startRun(page);
        await page.waitForTimeout(700);
        const state = await page.evaluate(() => ({
          renderer: !!__game.renderer3d,
          layerHidden: document.getElementById('canvas3d').hidden,
        }));
        assert.equal(state.renderer, false, 'no3D renderer should exist by default');
        assert.equal(state.layerHidden, true, 'the overlay canvas should stay hidden');
        assert.deepEqual(errors, [], `default path stays clean: ${errors.join(' | ')}`);
        console.log('render3d: legacy default-off keeps the 2D renderer and hides the overlay');
      } finally { await context.close(); }
    }

    // 2. Settings toggle flips the flag, persists and syncs the button.
    {
      const { context, page, errors } = await openPage(browser, '');
      try {
        await page.click('#page-home .home-header [data-page="settings"]');
        await page.click('#render3dToggle');
        assert.equal(await page.getAttribute('#render3dToggle', 'aria-pressed'), 'true');
        assert.equal(await page.evaluate(() => __UI.save.render3d), true, 'toggle should flip the save flag');
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('snake-evo-save-v1')).render3d),
          true, 'toggle should persist the flag');
        assert.equal(await page.evaluate(() => document.getElementById('canvas3d').hidden), false,
          'enabling should unhide the overlay canvas');
        await page.click('#render3dToggle');
        assert.equal(await page.getAttribute('#render3dToggle', 'aria-pressed'), 'false');
        assert.equal(await page.evaluate(() => document.getElementById('canvas3d').hidden), true,
          'disabling should hide the overlay canvas again');
        assert.deepEqual(errors, [], `settings toggle stays clean: ${errors.join(' | ')}`);
        console.log('render3d: settings toggle flips, persists and syncs the overlay');
      } finally { await context.close(); }
    }

    // 3. ?render=3d deep link: the layer builds, consumes game state, and
    //    turning the flag off disposes it again.
    {
      const { context, page, errors } = await openPage(browser, '?render=3d');
      try {
        assert.equal(await page.evaluate(() => __UI.save.render3d), true, 'the URL should seed the flag');
        await page.waitForFunction(() => !!window.Renderer3D, null, { timeout: 10000 });

        // Stage 5: the home lobby turntable runs before the match starts.
        await page.waitForFunction(
          () => window.__UI._lobby && __UI._lobby.frames > 0,
          null, { timeout: 8000 },
        );
        const lobby = await page.evaluate(() => ({
          frames: __UI._lobby ? __UI._lobby.frames : 0,
          visible: !document.getElementById('lobbyCanvas').hidden,
          mascotHidden: document.querySelector('.hero-art').classList.contains('lobby-3d'),
        }));
        assert.equal(lobby.visible, true, 'the lobby canvas should show with the flag on');
        assert.equal(lobby.mascotHidden, true, 'the mascot art should step aside for the turntable');
        assert(lobby.frames > 0, 'the lobby turntable should render frames');

        await startRun(page);
        await page.waitForFunction(() => __game.renderer3d && __game.renderer3d.frames > 3, null, { timeout: 10000 });
        const live = await page.evaluate(() => ({
          gl: !!__game.renderer3d.renderer.getContext(),
          hidden: document.getElementById('canvas3d').hidden,
          frames: __game.renderer3d.frames,
          headX: __game.renderer3d.lastState && __game.renderer3d.lastState.headX,
          playerX: __game.player.x,
          headY: __game.renderer3d.lastState && __game.renderer3d.lastState.headY,
          playerY: __game.player.y,
          snakes: __game.renderer3d.lastState && __game.renderer3d.lastState.snakes,
        }));
        assert.equal(live.gl, true, 'the overlay should hold a WebGL context');
        assert.equal(live.hidden, false, 'the overlay canvas should be visible');
        assert(live.frames > 3, 'the3D layer should render frames');
        assert(Math.abs(live.headX - live.playerX) < 1e-6 && Math.abs(live.headY - live.playerY) < 1e-6,
          `the layer should read the live player position: ${JSON.stringify(live)}`);
        assert(live.snakes >= 1, 'the layer should track at least the player snake');

        // Stage 3 art pass: stripes, aura glow, berry food, ground texture,
        // gradient sky and filmic tone mapping are all in place.
        const art = await page.evaluate(() => {
          const r = __game.renderer3d;
          const snake = [...r.snakes.values()][0];
          const food = r.foodPool.find((group) => group.visible);
          return {
            stripes: !!(snake && snake.material.map),
            aura: snake ? snake.material.emissiveIntensity : 0,
            berry: !!(food && food.children.length >= 2),
            groundMap: !!(r.ground.material.map),
            sky: !!(r.scene.background && r.scene.background.isTexture),
            toneMapped: r.renderer.toneMapping !== 0,
          };
        });
        assert(art.stripes, 'snake bodies should wear the candy stripe map');
        assert(art.aura > 0, 'skins should carry a rarity aura glow');
        assert(art.berry, 'food should be a berry body plus leaf cap');
        assert(art.groundMap, 'the ground should use the dotted candy texture');
        assert(art.sky, 'the scene should render a gradient sky background');
        assert(art.toneMapped, 'the renderer should film-map the candy colors');

        // Stage 4 feedback: spark pool, shield/growth/evolution layers, and
        // the growth ring must light up as soon as the pulse is set.
        await page.evaluate(() => { __game.player.growthPulse = 0.7; });
        // Headless SwiftShader runs at ~7fps, so poll instead of a fixed wait.
        await page.waitForFunction(
          () => __game.renderer3d && __game.renderer3d.growthRing.visible,
          null, { timeout: 4000 },
        );
        const fx = await page.evaluate(() => ({
          sparks: __game.renderer3d.sparks.items.length,
          growth: __game.renderer3d.growthRing.visible,
          shield: !!__game.renderer3d.shieldBubble,
          evo: !!__game.renderer3d.evoRing,
          ghosts: Array.isArray(__game.renderer3d.ghosts),
        }));
        assert(fx.sparks >= 50, 'the spark pool should be ready for combat pops');
        assert.equal(fx.growth, true, 'a growth pulse should light the ring');
        assert(fx.shield, 'the shield bubble layer should exist');
        assert(fx.evo, 'the evolution ring layer should exist');
        assert(fx.ghosts, 'dead snakes should dissolve through the ghost list');

        // Disable through the UI wiring: renderer disposed, overlay hidden.
        await page.evaluate(() => {
          __UI.save.render3d = false;
          __UI.save.adventure3d = false;
          __UI._applyRender3d();
        });
        await page.waitForTimeout(120);
        const off = await page.evaluate(() => ({
          renderer: !!__game.renderer3d,
          hidden: document.getElementById('canvas3d').hidden,
          lobby: __UI._lobby || null,
          lobbyHidden: document.getElementById('lobbyCanvas').hidden,
          mascotBack: !document.querySelector('.hero-art').classList.contains('lobby-3d'),
        }));
        assert.equal(off.renderer, false, 'disabling should dispose the renderer');
        assert.equal(off.hidden, true, 'disabling should hide the overlay canvas');
        assert.equal(off.lobby, null, 'disabling should dispose the lobby turntable');
        assert.equal(off.lobbyHidden, true, 'disabling should hide the lobby canvas');
        assert.equal(off.mascotBack, true, 'disabling should restore the mascot art');
        await page.waitForTimeout(300);
        assert.deepEqual(errors, [], `3D path stays clean: ${errors.join(' | ')}`);
        console.log('render3d: deep link builds the layer, tracks state and disposes on disable');
      } finally { await context.close(); }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
