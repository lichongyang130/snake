/* Headless test for the 3D candy prototype (3d.html).
   Needs WebGL, so this suite keeps the SwiftShader flags the other
   suites filter out (they only draw with canvas 2d). */
const assert = require('node:assert/strict');
const chromiumPkg = require('@sparticuz/chromium').default;
const { chromium } = require('playwright-core');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

(async () => {
  const args = chromiumPkg.args.filter((a) => a !== '--in-process-gpu');
  args.push('--enable-unsafe-swiftshader');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(),
    args,
    headless: true,
  });
  const context = await browser.newContext({ viewport: { width: 1024, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  try {
    await page.goto(`${BASE}3d.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__snake3d && window.__snake3d.ready, null, { timeout: 15000 });
    const initial = await page.evaluate(() => window.__snake3d.state());
    assert.equal(initial.gl, true, 'a WebGL context should be available headless');
    assert.equal(initial.started, false, 'the prototype should open on the start overlay');
    assert(await page.isVisible('#overlay'), 'the start overlay should be visible');

    // Start and confirm the snake really moves.
    await page.evaluate(() => window.__snake3d.start());
    await page.waitForTimeout(600);
    const moved = await page.evaluate(() => window.__snake3d.state());
    assert.equal(moved.started, true, 'start() should begin the run');
    assert(moved.x !== initial.x || moved.z !== initial.z, 'the snake should move after start');

    // Steering changes the heading.
    const headingBefore = moved.heading;
    await page.evaluate(() => window.__snake3d.setInput(true, false, false));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.__snake3d.setInput(false, false, false));
    const turned = await page.evaluate(() => window.__snake3d.state());
    assert.notEqual(turned.heading, headingBefore, 'holding left should turn the snake');

    // Eating: drop the food onto the head.
    const beforeEat = await page.evaluate(() => window.__snake3d.state());
    await page.evaluate(({ x, z }) => window.__snake3d.placeFood(x, z),
      { x: beforeEat.x, z: beforeEat.z });
    await page.waitForFunction(
      (score) => window.__snake3d.state().score > score,
      beforeEat.score,
      { timeout: 5000 },
    );
    const afterEat = await page.evaluate(() => window.__snake3d.state());
    assert.equal(afterEat.score, beforeEat.score + 10, 'candy should be worth 10 points');
    assert(afterEat.size > beforeEat.size, 'eating should grow the snake');

    // Crash into the candy rail: game over overlay.
    await page.evaluate(() => window.__snake3d.crash());
    await page.waitForFunction(() => window.__snake3d.state().alive === false, null, { timeout: 5000 });
    assert(await page.isVisible('#overlay'), 'game over should show the overlay');
    assert.equal(await page.textContent('#ovTitle'), 'GAME OVER');
    const dead = await page.evaluate(() => window.__snake3d.state());
    assert(dead.score >= 10, 'the final score should keep the eaten candy');

    // Retry restores play with a fresh run.
    await page.click('#btnStart3d');
    const restarted = await page.evaluate(() => window.__snake3d.state());
    assert.equal(restarted.alive, true, 'retry should revive the snake');
    assert.equal(restarted.started, true, 'retry should start immediately');
    assert.equal(restarted.score, 0, 'retry should reset the score');

    await page.screenshot({ path: '/tmp/snake3d.png' });
    assert.deepEqual(errors, [], `the prototype should log no console errors: ${errors.join(' | ')}`);
    console.log('snake3d: WebGL context, movement, steering, eating, crash and restart passed');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
