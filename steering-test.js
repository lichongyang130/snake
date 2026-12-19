/* End-to-end steering tests using real browser input and the online server. */
'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const angleError = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

async function openGame(page, mode, touch = false, url = 'http://localhost:8000/') {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
  if (await page.locator('#page-login.active').count()) await page.click('#btnGuestContinue');
  if (mode === 'solo') {
    // Keep the local movement checks independent of random AI collisions.
    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
    });
  }
  const activate = touch ? (selector) => page.tap(selector) : (selector) => page.click(selector);
  await activate(mode === 'solo' ? '#btnStart' : '#btnOnline');
  if (await page.isVisible('#modalRookie')) {
    await activate('#btnRookieStart');
    if (mode === 'solo' && await page.isVisible('#modalRookie')) await activate('#btnRookieStart');
  }
  await page.waitForFunction((online) => {
    const game = online ? window.__online : window.__game;
    return game.running && game.player && game.player.alive && !game.paused &&
      (!online || (NetClient.joined && !game._waitingForSelf));
  }, mode === 'online', { timeout: 10000 });
}

async function resetSoloPose(page, angle = 0) {
  await page.evaluate((a) => {
    const g = window.__game;
    g._resetInput();
    g.steerMode = 'hold';
    g.player.x = 2100; g.player.y = 2100;
    g.player.angle = a; g.player.targetAngle = a;
    g.player.trail = [];
    g.cam.x = 2100; g.cam.y = 2100;
  }, angle);
}

async function soloState(page) {
  return page.evaluate(() => ({
    x: window.__game.player.x,
    y: window.__game.player.y,
    angle: window.__game.player.angle,
    target: window.__game.player.targetAngle,
    mode: window.__game.steerMode,
    alive: window.__game.player.alive,
  }));
}

async function testDesktop(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  try {
    await openGame(page, 'solo');
    const box = await page.locator('#canvas').boundingBox();
    assert(box && box.width > 0 && box.height > 0, 'game canvas must be visible');

    // The cursor remains parked while each very short key press steers and
    // moves the actual snake. This also covers key events between frames.
    for (const [key, expected] of [
      ['ArrowUp', -Math.PI / 2], ['ArrowLeft', Math.PI],
      ['ArrowDown', Math.PI / 2], ['ArrowRight', 0],
    ]) {
      await resetSoloPose(page);
      await page.mouse.move(box.x + box.width * 0.88, box.y + box.height * 0.5);
      await page.keyboard.press(key);
      if (key === 'ArrowUp') {
        await page.evaluate(() => {
          const point = window.__game._pointerClient;
          window.dispatchEvent(new PointerEvent('pointermove', {
            pointerType: 'mouse', clientX: point.x, clientY: point.y,
          }));
        });
        assert.equal((await soloState(page)).mode, 'keys', 'stationary pointer events must not steal control');
      }
      await page.waitForFunction((a) => {
        const g = window.__game;
        const diff = g.player.angle - a;
        return Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff))) < 0.15;
      }, expected, { timeout: 5000 });
      const before = await soloState(page);
      await page.waitForTimeout(450);
      const state = await soloState(page);
      const forward = (state.x - before.x) * Math.cos(expected) +
        (state.y - before.y) * Math.sin(expected);
      assert(state.alive, `${key}: player should remain alive`);
      assert.equal(state.mode, 'keys', `${key}: parked mouse must not take over`);
      assert(angleError(state.target, expected) < 0.05, `${key}: wrong target direction`);
      assert(angleError(state.angle, expected) < 0.2, `${key}: snake did not turn`);
      assert(forward > 15, `${key}: snake did not travel in the requested direction (${forward})`);
    }

    await resetSoloPose(page);
    await page.keyboard.down('ArrowUp');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(80);
    let state = await soloState(page);
    assert(angleError(state.target, -Math.PI / 4) < 0.05, 'combined arrows should aim diagonally');
    await page.keyboard.up('ArrowUp');
    await page.keyboard.up('ArrowRight');
    await page.keyboard.down('Shift');
    await page.keyboard.press('W');
    await page.keyboard.up('Shift');
    state = await soloState(page);
    assert(angleError(state.target, -Math.PI / 2) < 0.05, 'shifted WASD should still steer');
    await page.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Process', code: 'KeyD' }));
    });
    state = await soloState(page);
    assert(angleError(state.target, 0) < 0.05, 'physical WASD code should work with an active input method');
    await page.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Process', code: 'KeyD' }));
    });
    assert(await page.evaluate(() => !window.__game.keys.d), 'input-method keyup should clear the key');

    // Reproduce the reported bug: even a one-pixel trackpad move used to
    // steal control while a direction key was physically held.
    await resetSoloPose(page);
    const mouseX = Math.round(box.x + box.width * 0.18);
    const mouseY = Math.round(box.y + box.height * 0.5);
    await page.keyboard.down('ArrowUp');
    await page.mouse.move(mouseX, mouseY);
    await page.mouse.down();
    await page.mouse.up();
    await page.keyboard.down('ArrowUp'); // operating-system key repeat
    state = await soloState(page);
    assert.equal(state.mode, 'keys', 'a held arrow key must beat mouse movement, clicks and key repeat');
    assert(angleError(state.target, -Math.PI / 2) < 0.05, 'held key must keep steering north');
    await page.keyboard.up('ArrowUp');
    await page.mouse.move(mouseX + 1, mouseY);
    assert.equal((await soloState(page)).mode, 'keys', 'one-pixel jitter must not take over');
    await page.mouse.move(mouseX + 20, mouseY);
    assert.equal((await soloState(page)).mode, 'keys', 'small trackpad drift must not take over');
    await page.mouse.move(mouseX - 35, mouseY);
    assert.equal((await soloState(page)).mode, 'mouse', 'deliberate mouse movement should take over');
    await page.waitForFunction(() => Math.cos(window.__game.player.angle) < -0.95, null, { timeout: 5000 });
    const mouseBefore = await soloState(page);
    await page.waitForTimeout(450);
    state = await soloState(page);
    assert(state.x < mouseBefore.x - 15, 'mouse movement should steer the actual snake left');
    assert(Math.cos(state.target) < -0.8, 'mouse aim should remain to the left');
    await page.keyboard.press('ArrowUp');
    await page.mouse.click(mouseX - 35, mouseY);
    assert.equal((await soloState(page)).mode, 'mouse', 'a deliberate canvas click should take over immediately');

    // Resizing must reproject the actual cursor, not replace it with a default.
    await page.setViewportSize({ width: 1200, height: 760 });
    await page.waitForTimeout(100);
    const resized = await page.evaluate(() => {
      const g = window.__game;
      const r = g.canvas.getBoundingClientRect();
      return {
        active: g._pointerActive,
        x: g.pointer.x,
        expectedX: (g._pointerClient.x - r.left) * g.canvas.clientWidth / r.width,
        y: g.pointer.y,
        expectedY: (g._pointerClient.y - r.top) * g.canvas.clientHeight / r.height,
      };
    });
    assert(resized.active && Math.abs(resized.x - resized.expectedX) < 1 &&
      Math.abs(resized.y - resized.expectedY) < 1, 'resize should preserve pointer position');

    // Losing focus clears held controls; the UI can be resumed normally.
    await page.keyboard.down('ArrowLeft');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert(await page.isVisible('#modalPause'), 'blur should pause the match');
    assert(await page.evaluate(() => !window.__game.keys.arrowleft), 'blur should clear held keys');
    await page.keyboard.up('ArrowLeft');
    await page.click('#btnResume');
    assert(await page.evaluate(() => window.__game.running && !window.__game.paused), 'resume should work');
    await page.keyboard.press('ArrowRight');
    state = await soloState(page);
    assert(angleError(state.target, 0) < 0.05, 'keyboard should work after resume');
    assert.deepEqual(errors, [], 'desktop should not report JavaScript errors');
    console.log('Desktop: four-direction movement, input-method keys, mouse jitter and focus passed');
  } finally {
    await context.close();
  }
}

async function testSlowFrameCatchup(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await openGame(page, 'solo');
    const before = await page.evaluate(() => {
      const g = window.__game;
      g._resetInput();
      g.steerMode = 'hold';
      g.player.x = 2100; g.player.y = 2100;
      g.player.angle = 0; g.player.targetAngle = 0;
      g.player.trail = []; g.player.spawnGuard = 120;
      g.cam.x = 2100; g.cam.y = 2100;
      // Simulate a slow 3D/low-end render without requiring a GPU in CI.
      g._draw = () => {
        const until = performance.now() + 100;
        while (performance.now() < until) { /* deliberately slow frame */ }
      };
      return { elapsed: g.elapsed, x: g.player.x, at: performance.now() };
    });
    await page.waitForTimeout(800);
    const after = await page.evaluate(() => ({
      elapsed: window.__game.elapsed,
      x: window.__game.player.x,
      at: performance.now(),
    }));
    const realSeconds = (after.at - before.at) / 1000;
    const simulatedSeconds = after.elapsed - before.elapsed;
    const distance = after.x - before.x;
    assert(realSeconds >= 0.6, 'slow-frame fixture should span enough real time');
    assert(simulatedSeconds >= 0.45,
      `slow frames must not freeze simulation time (${simulatedSeconds.toFixed(3)}s simulated / ${realSeconds.toFixed(3)}s real)`);
    assert(distance >= 55,
      `slow frames must not leave the snake turning in place (moved ${distance.toFixed(1)} world units)`);
    assert.deepEqual(errors, [], 'slow-frame catch-up should not report JavaScript errors');
    console.log('Slow frames: simulation time and forward movement keep pace without tunneling steps');
  } finally {
    await context.close();
  }
}

async function testEmbeddedPreview(browser) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  try {
    // An about:blank parent and a 127.0.0.1 iframe are cross-origin, like the
    // live preview. The iframe is both smaller than the window and scaled.
    await page.setContent(`
      <button id="outside">Outside preview</button>
      <iframe id="preview" src="http://127.0.0.1:8000/"
        style="width:550px;height:400px;transform:scale(.85);transform-origin:top left"></iframe>
    `);
    const preview = page.frameLocator('#preview');
    const frame = page.frames().find((f) => f.url().startsWith('http://127.0.0.1:8000/'));
    assert(frame, 'preview iframe should load');
    await frame.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
    if (await preview.locator('#page-login.active').count()) await preview.locator('#btnGuestContinue').click();
    await preview.locator('#btnStart').waitFor();
    await frame.evaluate(() => { GameConfig.bots.count = 0; GameConfig.world.foodCount = 0; });
    await preview.locator('#btnStart').click();
    if (await preview.locator('#modalRookie').isVisible()) {
      await preview.locator('#btnRookieStart').click();
      if (await preview.locator('#modalRookie').isVisible()) await preview.locator('#btnRookieStart').click();
    }
    await frame.waitForFunction(() => window.__game.running && window.__game.player.alive);
    assert(await frame.evaluate(() => document.hasFocus() && document.activeElement.id === 'canvas'),
      'starting in an iframe should focus the game canvas');

    await page.keyboard.press('ArrowUp');
    await frame.waitForFunction(() => Math.abs(window.__game.player.angle + Math.PI / 2) < 0.15,
      null, { timeout: 5000 });
    const northStart = await frame.evaluate(() => window.__game.player.y);
    await page.waitForTimeout(400);
    const northEnd = await frame.evaluate(() => window.__game.player.y);
    assert(northEnd < northStart - 12, 'keyboard should move the real snake up in the iframe');
    await frame.waitForFunction(() => document.querySelector('#steerStatus').textContent === 'Keyboard');
    assert.equal(await preview.locator('[data-steer="up"]').getAttribute('aria-pressed'), 'true');

    // Real mouse clicks on the visible fallback controls must steer in every
    // direction and show which input the game accepted.
    for (const [direction, angle] of [
      ['left', Math.PI], ['up', -Math.PI / 2], ['right', 0], ['down', Math.PI / 2],
    ]) {
      const button = preview.locator(`[data-steer="${direction}"]`);
      await button.click();
      await frame.waitForFunction((expected) => {
        const g = window.__game;
        const delta = g.player.targetAngle - expected;
        return g.steerMode === 'pad' && Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) < 0.01;
      }, angle);
      await frame.waitForFunction((dir) => document.querySelector(`[data-steer="${dir}"]`)
        .getAttribute('aria-pressed') === 'true', direction);
      assert.equal(await preview.locator('#steerStatus').textContent(), 'Screen arrows');
    }
    await preview.locator('[data-steer="left"]').click();
    await frame.waitForFunction(() => Math.cos(window.__game.player.angle) < -0.98, null, { timeout: 5000 });
    const westStart = await frame.evaluate(() => window.__game.player.x);
    await page.waitForTimeout(400);
    const westEnd = await frame.evaluate(() => window.__game.player.x);
    assert(westEnd < westStart - 12, 'on-screen left arrow should move the actual snake left');
    assert(await frame.evaluate(() => document.activeElement.id === 'canvas'),
      'clicking a direction button should return keyboard focus to the game');

    // Native keyboard activation must also operate the visible arrow buttons.
    await preview.locator('[data-steer="right"]').focus();
    await page.keyboard.press('Enter');
    assert(await frame.evaluate(() => window.__game.steerMode === 'pad' && window.__game.player.targetAngle === 0),
      'Enter should activate a focused on-screen arrow');
    await preview.locator('[data-steer="up"]').focus();
    await page.keyboard.press('Space');
    assert(await frame.evaluate(() => window.__game.steerMode === 'pad' &&
      Math.abs(window.__game.player.targetAngle + Math.PI / 2) < 0.01),
    'Space should activate a focused on-screen arrow rather than boost');

    await page.click('#outside');
    await preview.locator('#modalPause').waitFor({ state: 'visible' });
    await preview.locator('#btnResume').click();
    assert(await frame.evaluate(() => document.hasFocus() && document.activeElement.id === 'canvas'),
      'resuming after preview focus loss should restore game focus');
    await page.keyboard.press('ArrowDown');
    await frame.waitForFunction(() => {
      const diff = window.__game.player.angle - Math.PI / 2;
      return Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff))) < 0.15;
    }, null, { timeout: 5000 });
    assert.deepEqual(errors, [], 'embedded preview should not report JavaScript errors');
    console.log('Embedded preview: focus, real keyboard movement, clickable arrows and resume passed');
  } finally {
    await context.close();
  }
}

async function testTouch(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  try {
    await openGame(page, 'solo', true);
    assert(await page.evaluate(() => !window.__game._pointerActive), 'menu taps must not steer a new match');
    await resetSoloPose(page);
    const box = await page.locator('#canvas').boundingBox();
    const boost = await page.locator('#btnBoost').boundingBox();
    assert(box && boost, 'touch controls must be visible');
    await page.touchscreen.tap(box.x + box.width * 0.08, box.y + box.height * 0.5);
    const tapped = await soloState(page);
    assert(tapped.mode === 'hold' && Math.cos(tapped.target) < -0.9,
      `a quick touch should set and retain the requested direction: ${JSON.stringify({ box, tapped })}`);
    await resetSoloPose(page);
    const cdp = await context.newCDPSession(page);
    const finger = { x: box.x + box.width * 0.5, y: box.y + box.height * 0.2, id: 11 };
    const bolt = { x: boost.x + boost.width / 2, y: boost.y + boost.height / 2, id: 12 };

    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width * 0.6, y: box.y + box.height * 0.6, id: 11 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [finger] });
    await page.waitForTimeout(750);
    let state = await soloState(page);
    assert(state.y < 2060 && Math.sin(state.angle) < -0.8, 'dragging up should move the snake up');
    const beforeBoost = await page.evaluate(() => ({
      touchId: window.__game._steerTouchId,
      target: window.__game.player.targetAngle,
    }));
    assert.notEqual(beforeBoost.touchId, null, 'steering finger should be tracked');

    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [finger, bolt] });
    await page.waitForTimeout(120);
    const duringBoost = await page.evaluate(() => ({
      touchId: window.__game._steerTouchId,
      target: window.__game.player.targetAngle,
      boosting: window.__game.player.boosting,
    }));
    assert(duringBoost.boosting, 'second finger should activate boost');
    assert.equal(duringBoost.touchId, beforeBoost.touchId, 'boost must not steal the steering finger');
    assert(angleError(duringBoost.target, beforeBoost.target) < 0.3, 'boost must not redirect the snake');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(100);
    const released = await page.evaluate(() => ({
      mode: window.__game.steerMode,
      target: window.__game.player.targetAngle,
      boosting: window.__game.player.boosting,
    }));
    assert.equal(released.mode, 'hold', 'lifting a finger should hold the last touch heading');
    assert(!released.boosting, 'boost must turn off on release');
    await page.waitForTimeout(400);
    state = await soloState(page);
    assert(angleError(state.target, released.target) < 0.01, 'released touch must not pull the snake back');

    for (const [direction, angle] of [
      ['up', -Math.PI / 2], ['left', Math.PI], ['down', Math.PI / 2], ['right', 0],
    ]) {
      await page.tap(`[data-steer="${direction}"]`);
      const tappedArrow = await soloState(page);
      assert(tappedArrow.mode === 'pad' && angleError(tappedArrow.target, angle) < 0.01,
        `touching the ${direction} arrow should steer in that direction`);
    }

    // Deadzone is measured in CSS pixels, including on high-DPI phones.
    const deadzone = await page.evaluate(() => {
      const g = window.__game, p = g.player;
      p.x = g.cam.x = 2100; p.y = g.cam.y = 2100;
      g.steerMode = 'mouse'; g._pointerActive = true;
      g.pointer.y = g.canvas.clientHeight / 2;
      g.pointer.x = g.canvas.clientWidth / 2 + 10;
      p.targetAngle = 1.234;
      g._steerPlayer();
      const inside = p.targetAngle;
      g.pointer.x = g.canvas.clientWidth / 2 + 35;
      g._steerPlayer();
      return { inside, outside: p.targetAngle };
    });
    assert(Math.abs(deadzone.inside - 1.234) < 0.01, 'small touch movement should stay in the deadzone');
    assert(angleError(deadzone.outside, 0) < 0.05, 'touch beyond the deadzone should steer');
    assert.deepEqual(errors, [], 'touch should not report JavaScript errors');
    console.log('Touch: real drag, simultaneous boost, release heading and high-DPI deadzone passed');
  } finally {
    await context.close();
  }
}

async function waitForServerHeading(page, angle) {
  try {
    await page.waitForFunction((expected) => {
      const game = window.__online;
      if (!NetClient.joined || !game.player.alive || !game._serverSelf) return false;
      const a = game._serverSelf.a;
      return Math.abs(Math.atan2(Math.sin(a - expected), Math.cos(a - expected))) < 0.15;
    }, angle, { timeout: 6000 });
  } catch (err) {
    const state = await page.evaluate(() => {
      const game = window.__online;
      return {
        joined: NetClient.joined,
        connected: NetClient.socket && NetClient.socket.connected,
        waiting: game._waitingForSelf, running: game.running, paused: game.paused,
        alive: game.player.alive, target: game.player.targetAngle, mode: game.steerMode,
        server: game._serverSelf && { x: game._serverSelf.x, y: game._serverSelf.y, a: game._serverSelf.a },
        death: game._deathSummary,
      };
    });
    throw new Error(`Timed out waiting for server heading ${angle}: ${JSON.stringify(state)}`, { cause: err });
  }
}

async function onlinePositions(page) {
  return page.evaluate(() => ({
    serverX: window.__online._serverSelf?.x,
    serverY: window.__online._serverSelf?.y,
    serverAngle: window.__online._serverSelf?.a,
    clientX: window.__online.player.x,
    clientY: window.__online.player.y,
    target: window.__online.player.targetAngle,
    alive: window.__online.player.alive,
    joined: NetClient.joined,
    death: window.__online._deathSummary,
  }));
}

async function waitForOnlineMotion(page, before, axis, sign) {
  const serverStart = axis === 'x' ? before.serverX : before.serverY;
  const clientStart = axis === 'x' ? before.clientX : before.clientY;
  try {
    // Wait for movement rather than assuming a fixed tick count on a busy CI
    // host. Both the authoritative and visible snake must move as requested.
    await page.waitForFunction(({ axis, sign, serverStart, clientStart }) => {
      const g = window.__online;
      return g.player.alive && NetClient.joined && g._serverSelf &&
        (g._serverSelf[axis] - serverStart) * sign > 25 &&
        (g.player[axis] - clientStart) * sign > 15;
    }, { axis, sign, serverStart, clientStart }, { timeout: 5000 });
  } catch (err) {
    const after = await onlinePositions(page);
    throw new Error(`Online motion failed (${axis}, ${sign}): ${JSON.stringify({ before, after })}`,
      { cause: err });
  }
}

async function startOnlineFixture() {
  // Use an isolated instance of the real server. Longer spawn protection
  // prevents random bot collisions from interrupting the steering assertions;
  // movement, networking and wall rules remain unchanged.
  const reservation = net.createServer();
  await new Promise((resolve, reject) => {
    reservation.once('error', reject);
    reservation.listen(0, '127.0.0.1', resolve);
  });
  const port = reservation.address().port;
  await new Promise((resolve) => reservation.close(resolve));
  const setup = `
    global.window = global;
    require('./js/config.js');
    global.GameConfig.snake.spawnGuard = 120;
    require('./server/index.js');
  `;
  const child = spawn(process.execPath, ['-e', setup], {
    cwd: __dirname, env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  await new Promise((resolve, reject) => {
    let done = false;
    const timeout = setTimeout(() => fail(new Error('online fixture startup timed out')), 10000);
    const fail = (error) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      child.kill();
      reject(new Error(`${error.message}\n${logs}`));
    };
    child.once('error', fail);
    child.once('exit', (code) => fail(new Error(`online fixture exited (${code})`)));
    child.stderr.on('data', (chunk) => { logs += chunk.toString(); });
    child.stdout.on('data', (chunk) => {
      logs += chunk.toString();
      if (!done && logs.includes('server listening')) {
        done = true;
        clearTimeout(timeout);
        resolve();
      }
    });
  });
  return { child, url: `http://127.0.0.1:${port}/` };
}

async function stopOnlineFixture(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once('exit', resolve));
  child.kill();
  await exited;
}

async function testOnline(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  try {
    await openGame(page, 'online', false, url);
    // Reconnect while the newly spawned snake is still protected and heading
    // toward the middle of the arena, away from random wall and bot deaths.
    const oldId = await page.evaluate(() => NetClient.playerId);
    await page.evaluate(() => {
      window.__sawDisconnect = false;
      NetClient.socket.once('disconnect', () => { window.__sawDisconnect = true; });
      NetClient.socket.io.engine.close();
    });
    await page.waitForFunction(() => window.__sawDisconnect, null, { timeout: 3000 });
    await page.waitForFunction(() => NetClient.joined && !window.__online._waitingForSelf &&
      window.__online._serverSelf, null, { timeout: 10000 });
    const rejoined = await page.evaluate(() => ({
      id: NetClient.playerId, gameId: window.__online._netId, resumed: NetClient.resumed,
    }));
    assert(rejoined.resumed && rejoined.id === oldId && rejoined.gameId === oldId,
      `reconnect should restore the original snake and its input channel: ${JSON.stringify({ oldId, rejoined })}`);

    // Aim toward the arena center so normal random spawns cannot reach a wall
    // during the control checks. Desktop tests cover all four fixed directions.
    const spawn = await onlinePositions(page);
    const [verticalKey, verticalAngle, verticalSign] = spawn.serverY > 2100
      ? ['ArrowUp', -Math.PI / 2, -1] : ['ArrowDown', Math.PI / 2, 1];
    await page.keyboard.press(verticalKey);
    await waitForServerHeading(page, verticalAngle);
    let before = await onlinePositions(page);
    await waitForOnlineMotion(page, before, 'y', verticalSign);

    const current = await onlinePositions(page);
    const [horizontalKey, horizontalAngle, horizontalSign] = current.serverX > 2100
      ? ['ArrowLeft', Math.PI, -1] : ['ArrowRight', 0, 1];
    await page.keyboard.press(horizontalKey);
    await waitForServerHeading(page, horizontalAngle);
    before = await onlinePositions(page);
    await waitForOnlineMotion(page, before, 'x', horizontalSign);

    const padDirection = verticalSign < 0 ? 'up' : 'down';
    await page.locator(`[data-steer="${padDirection}"]`).click();
    await waitForServerHeading(page, verticalAngle);
    assert(await page.evaluate(() => window.__online.steerMode === 'pad'),
      'on-screen arrows should control the online game');
    before = await onlinePositions(page);
    await waitForOnlineMotion(page, before, 'y', verticalSign);
    await page.keyboard.press(horizontalKey);
    await waitForServerHeading(page, horizontalAngle);

    const boost = await page.locator('#btnBoost').boundingBox();
    await page.mouse.move(boost.x + boost.width / 2, boost.y + boost.height / 2);
    await page.mouse.down();
    await page.waitForFunction(() => window.__online.player.boosting &&
      window.__online._serverSelf && window.__online._serverSelf.boost, null, { timeout: 3000 });
    assert(await page.evaluate(() => window.__online.steerMode === 'keys'), 'boost must not change steering');
    await page.mouse.up();
    await page.waitForFunction(() => !window.__online.player.boosting);

    await page.keyboard.press('Escape');
    assert(await page.isVisible('#modalPause'), 'Escape should open the online pause menu');
    assert(await page.evaluate(() => window.__online.paused), 'pause should affect the active online client');
    assert((await page.textContent('#pauseMessage')).includes('continues'), 'online pause must explain server behavior');
    await page.click('#btnResume');
    assert(await page.evaluate(() => !window.__online.paused), 'online client should resume');
    await page.keyboard.press(verticalKey);
    await waitForServerHeading(page, verticalAngle);

    // An expired/unknown resume token gives the client a new server identity.
    // It must still attach its controls to that replacement snake.
    await page.evaluate(() => {
      window.__sawFreshDisconnect = false;
      NetClient.socket.once('disconnect', () => { window.__sawFreshDisconnect = true; });
      NetClient._joinInfo.resumeToken += '-fresh';
      NetClient.socket.io.engine.close();
    });
    await page.waitForFunction(() => window.__sawFreshDisconnect, null, { timeout: 3000 });
    await page.waitForFunction(() => NetClient.joined && !window.__online._waitingForSelf &&
      window.__online._serverSelf, null, { timeout: 10000 });
    const fresh = await page.evaluate(() => ({
      id: NetClient.playerId, gameId: window.__online._netId, resumed: NetClient.resumed,
      y: window.__online._serverSelf.y,
    }));
    assert(!fresh.resumed && fresh.id !== oldId && fresh.gameId === fresh.id,
      'a new server identity should replace the old controlled snake');
    const [freshKey, freshAngle] = fresh.y > 2100
      ? ['ArrowUp', -Math.PI / 2] : ['ArrowDown', Math.PI / 2];
    await page.keyboard.press(freshKey);
    await waitForServerHeading(page, freshAngle);

    assert.deepEqual(errors, [], 'online should not report JavaScript errors');
    console.log('Online: real movement, both reconnect paths, boost, pause and steering passed');
  } finally {
    await context.close();
  }
}

(async () => {
  const args = chromiumPkg.args.filter((arg) =>
    !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testDesktop(browser);
    await testSlowFrameCatchup(browser);
    await testEmbeddedPreview(browser);
    await testTouch(browser);
    const fixture = await startOnlineFixture();
    try {
      await testOnline(browser, fixture.url);
    } finally {
      await stopOnlineFixture(fixture.child);
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
