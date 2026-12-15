/* End-to-end steering tests using real browser input and the online server. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const angleError = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

async function openGame(page, mode, touch = false) {
  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && window.__UI.save && Sprites.ready);
  if (mode === 'solo') {
    // Keep the local movement checks independent of random AI collisions.
    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
    });
  }
  const activate = touch ? (selector) => page.tap(selector) : (selector) => page.click(selector);
  await activate(mode === 'solo' ? '#btnStart' : '#btnOnline');
  if (await page.isVisible('#modalTutorial')) await activate('#btnTutorialOk');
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

    // A real mouse move takes over, and an OS key repeat must not take it back.
    await resetSoloPose(page);
    await page.keyboard.down('ArrowUp');
    await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.5);
    await page.keyboard.down('ArrowUp');
    state = await soloState(page);
    assert.equal(state.mode, 'mouse', 'key repeat should not cancel mouse steering');
    await page.keyboard.up('ArrowUp');
    await page.waitForFunction(() => Math.cos(window.__game.player.angle) < -0.95, null, { timeout: 5000 });
    const mouseBefore = await soloState(page);
    await page.waitForTimeout(450);
    state = await soloState(page);
    assert(state.x < mouseBefore.x - 15, 'mouse movement should steer the actual snake left');
    assert(Math.cos(state.target) < -0.8, 'mouse aim should remain to the left');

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
    console.log('Desktop: real four-direction movement, diagonals, WASD, mouse, resize and focus passed');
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
    await page.touchscreen.tap(box.x + box.width * 0.15, box.y + box.height * 0.5);
    const tapped = await soloState(page);
    assert(tapped.mode === 'hold' && Math.cos(tapped.target) < -0.9,
      'a quick touch should set and retain the requested direction');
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

async function testOnline(browser) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 576 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  try {
    await openGame(page, 'online');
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
    await testTouch(browser);
    await testOnline(browser);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
