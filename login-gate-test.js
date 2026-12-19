/* First-visit login gate: unavailable providers, persistent guest entry,
 * legacy-save compatibility and the single-column responsive composition. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.LOGIN_SCREENSHOTS_DIR;
const SAVE_KEY = 'snake-evo-save-v1';

async function waitReady(page) {
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
}

async function newPage(browser, { viewport = { width: 1280, height: 720 }, touch = false, save,
  reducedMotion = 'reduce' } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion });
  if (save !== undefined) {
    await context.addInitScript(({ key, value }) => {
      if (!sessionStorage.getItem('login-gate-test-seeded')) {
        sessionStorage.setItem('login-gate-test-seeded', '1');
        localStorage.setItem(key, JSON.stringify(value));
      }
    }, { key: SAVE_KEY, value: save });
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await waitReady(page);
  return { context, page, errors, activate: (selector) => touch ? page.tap(selector) : page.click(selector) };
}

async function activePage(page) {
  return page.evaluate(() => document.querySelector('.page.active')?.id);
}

async function reachable(page, selector, viewport, touch) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  assert(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 &&
    box.y + box.height <= viewport.height + 1, `${selector} must be reachable at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`);
  if (touch) assert(box.width >= 44 && box.height >= 44, `${selector} must have a usable touch target at ${viewport.width}x${viewport.height}`);
  assert(await control.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit === el || el.contains(hit);
  }), `${selector} must not be covered`);
}

async function screenshot(page, label) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `${label}.png`) });
}

async function testFreshGuestFlow(browser) {
  const { context, page, errors } = await newPage(browser);
  try {
    assert.equal(await activePage(page), 'page-login');
    assert.equal(await page.evaluate(() => __UI.save.loginSeen), false);
    assert.equal(await page.locator('.login-provider').count(), 2);
    assert.equal(await page.locator('#page-login input').count(), 0, 'email and password fields must not be present');
    assert.equal(await page.getAttribute('#btnGoogleLogin', 'aria-disabled'), 'true');
    assert.equal(await page.getAttribute('#btnGithubLogin', 'aria-disabled'), 'true');
    assert.equal(await page.getAttribute('#btnLoginRegister', 'aria-disabled'), null);
    assert((await page.textContent('#btnLoginRegister')).includes('Create an account'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'loginTitle');
    assert(await page.evaluate(() => [...document.querySelectorAll('#page-login img')].every((img) => img.complete && img.naturalWidth > 0)));
    assert((await page.evaluate(() => getComputedStyle(document.querySelector('#page-login')).backgroundImage)).includes('home-meadow.webp'));

    // loadSave() persists the initial gate state; a refresh must not bypass it.
    await page.reload({ waitUntil: 'networkidle' });
    await waitReady(page);
    assert.equal(await activePage(page), 'page-login');
    for (const [selector, action] of [
      ['#btnGoogleLogin', 'Google sign-in'],
      ['#btnGithubLogin', 'GitHub sign-in'],
    ]) {
      // aria-disabled is intentional: keyboard activation explains why the
      // provider is unavailable instead of pretending authentication worked.
      await page.locator(selector).focus();
      await page.keyboard.press('Enter');
      assert((await page.textContent('#loginStatus')).includes(`${action} is not configured yet`));
      assert.equal(await activePage(page), 'page-login');
      assert.equal(await page.evaluate(() => __UI.save.loginSeen), false);
    }

    await page.click('#btnGuestContinue');
    assert.equal(await activePage(page), 'page-home');
    assert.equal(await page.evaluate(() => __UI.save.loginSeen), true);
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).loginSeen, SAVE_KEY), true);
    await page.reload({ waitUntil: 'networkidle' });
    await waitReady(page);
    assert.equal(await activePage(page), 'page-home', 'guest continuation must survive refreshes');

    // Guest mode must lead to the real game, not a simulated login result.
    await page.evaluate(() => {
      GameConfig.bots.count = 0;
      GameConfig.world.foodCount = 0;
      __UI.save.tutorialSeen = true;
      __UI.persist();
    });
    await page.click('#btnStart');
    await page.waitForFunction(() => document.querySelector('#page-game').classList.contains('active') && __game.running);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log('Login gate: fresh visitors can continue as guests and play; guest state survives refresh');
}

async function testRegistrationFlow(browser) {
  const { context, page, errors } = await newPage(browser, { reducedMotion: 'no-preference' });
  const submittedRequests = [];
  page.on('request', (request) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) submittedRequests.push(request.url());
  });
  try {
    assert.equal(await activePage(page), 'page-login');
    assert.equal(await page.evaluate(() => RegisterAmbience.unlocked), false,
      'audio must wait for the first user gesture');
    await page.click('#btnLoginRegister');
    await page.waitForFunction(() => RegisterAmbience.started && AudioSys.ctx?.state === 'running');
    assert.equal(await activePage(page), 'page-register');
    assert.equal(await page.locator('#registerForm input').count(), 5);
    assert.equal(await page.locator('label[for="registerEmail"]').textContent(), 'Email');
    assert.equal(await page.locator('#page-register img').count(), 2);
    assert(await page.evaluate(() => [...document.querySelectorAll('#page-register img')]
      .every((img) => img.complete && img.naturalWidth > 0)));
    assert(await page.evaluate(() => RegisterBackground.parts.length === 18 &&
      RegisterBackground.birds.length === 3 && RegisterBackground.flowers.length === 12));
    await page.waitForFunction(() => RegisterBackground.raf !== 0);

    await page.click('#btnRegisterSubmit');
    assert((await page.textContent('#registerStatus')).includes('at least 2 characters'));
    assert.equal(await page.getAttribute('#registerName', 'aria-invalid'), 'true');
    await page.fill('#registerName', 'Mango');
    await page.fill('#registerEmail', 'not-an-email');
    await page.click('#btnRegisterSubmit');
    assert((await page.textContent('#registerStatus')).includes('valid email'));
    await page.fill('#registerEmail', 'mango@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#registerConfirm', 'different123');
    await page.click('#btnRegisterSubmit');
    assert((await page.textContent('#registerStatus')).includes('do not match'));
    await page.fill('#registerConfirm', 'password123');
    await page.click('#btnRegisterSubmit');
    assert((await page.textContent('#registerStatus')).includes('agree'));
    await page.check('#registerTerms');
    const requestCount = submittedRequests.length;
    await page.click('#btnRegisterSubmit');
    assert((await page.textContent('#registerStatus')).includes('no account data was sent'));
    assert.equal(await page.inputValue('#registerPassword'), '');
    assert.equal(await page.inputValue('#registerConfirm'), '');
    assert.equal(submittedRequests.length, requestCount, 'preview must not submit account data');

    await page.click('#btnRegisterSound');
    assert.equal(await page.getAttribute('#btnRegisterSound', 'aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => RegisterAmbience.started), false);
    await page.click('#btnRegisterSound');
    assert.equal(await page.getAttribute('#btnRegisterSound', 'aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => RegisterAmbience.started), true);

    await page.evaluate(() => { __UI.save.perf = true; RegisterBackground.sync(); RegisterAmbience.sync(); });
    assert.equal(await page.evaluate(() => RegisterBackground.raf), 0);
    assert.equal(await page.evaluate(() => RegisterAmbience.started), false);
    await page.evaluate(() => { __UI.save.perf = false; RegisterBackground.sync(); RegisterAmbience.sync(); });
    assert(await page.evaluate(() => RegisterBackground.raf !== 0 && RegisterAmbience.started));

    await page.click('#btnRegisterBack');
    assert.equal(await activePage(page), 'page-login');
    assert.equal(await page.evaluate(() => RegisterBackground.raf), 0);
    assert.equal(await page.evaluate(() => RegisterAmbience.started), false);
    assert.equal(await page.evaluate(() => __UI.save.loginSeen), false);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log('Registration: preview validation, local-only submit, ambience, mute and pause behavior');
}

async function testRegistrationLayouts(browser) {
  const cases = [
    { label: 'desktop', viewport: { width: 1280, height: 720 }, touch: false },
    { label: 'tablet', viewport: { width: 768, height: 1024 }, touch: true },
    { label: 'phone', viewport: { width: 390, height: 844 }, touch: true },
    { label: 'small-phone', viewport: { width: 320, height: 568 }, touch: true },
    { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true },
  ];
  for (const { label, viewport, touch } of cases) {
    const { context, page, errors } = await newPage(browser, { viewport, touch });
    try {
      await page.click('#btnLoginRegister');
      assert.equal(await activePage(page), 'page-register');
      await page.evaluate(() => Promise.all([...document.querySelectorAll('#page-register img')].map((img) => img.decode())));
      const layout = await page.evaluate(() => ({
        horizontalOverflow: document.querySelector('#page-register').scrollWidth > innerWidth + 1,
        canvasReady: document.querySelector('#registerBackground').width > 0,
        staticMotion: RegisterBackground.raf === 0,
        imagesLoaded: [...document.querySelectorAll('#page-register img')]
          .every((img) => img.complete && img.naturalWidth > 0),
      }));
      assert.equal(layout.horizontalOverflow, false, `registration must not overflow at ${label}`);
      assert(layout.canvasReady, `registration canvas must be sized at ${label}`);
      assert(layout.staticMotion, `reduced motion must keep the backdrop still at ${label}`);
      assert(layout.imagesLoaded, `registration artwork must load at ${label}`);
      for (const selector of ['#registerName', '#registerEmail', '#registerPassword', '#registerConfirm',
        '#btnRegisterBack', '#btnRegisterSound', '#btnRegisterSubmit', '#btnRegisterLogin']) {
        await reachable(page, selector, viewport, touch);
      }
      await page.evaluate(() => {
        document.querySelector('#page-register').scrollTop = 0;
        document.querySelector('.register-panel').scrollTop = 0;
      });
      await screenshot(page, `register-${label}`);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
  console.log('Registration: desktop, tablet, phone, small-phone and landscape controls are reachable');
}

async function testLegacyAndExplicitGateState(browser) {
  const legacy = await newPage(browser, { save: { tutorialSeen: true, coins: 42, best: 123, playerName: 'Legacy' } });
  try {
    assert.equal(await activePage(legacy.page), 'page-home', 'pre-gate saves must bypass the first-visit gate');
    assert.equal(await legacy.page.evaluate(() => __UI.save.loginSeen), true);
    assert.equal(await legacy.page.evaluate(() => __UI.save.coins), 42);
    assert.equal(await legacy.page.evaluate(() => __UI.save.best), 123);
    assert.equal(await legacy.page.evaluate((key) => JSON.parse(localStorage.getItem(key)).loginSeen, SAVE_KEY), true);
    await legacy.page.reload({ waitUntil: 'networkidle' });
    await waitReady(legacy.page);
    assert.equal(await activePage(legacy.page), 'page-home');
    assert.equal(await legacy.page.evaluate(() => __UI.save.coins), 42);
    assert.deepEqual(legacy.errors, []);
  } finally { await legacy.context.close(); }

  const reset = await newPage(browser, { save: { tutorialSeen: true, loginSeen: false, coins: 7 } });
  try {
    assert.equal(await activePage(reset.page), 'page-login', 'an explicitly unseen login must remain gated');
    await reset.page.click('#btnGuestContinue');
    assert.equal(await activePage(reset.page), 'page-home');
    assert.equal(await reset.page.evaluate(() => __UI.save.coins), 7);
    assert.deepEqual(reset.errors, []);
  } finally { await reset.context.close(); }
  console.log('Login gate: legacy saves keep progress and bypass; explicit gate state is preserved');
}

async function testStorageFailure(browser) {
  const { context, page, errors } = await newPage(browser);
  try {
    assert.equal(await activePage(page), 'page-login');
    await page.evaluate((key) => {
      const original = Storage.prototype.setItem;
      window.__restoreLoginStorage = () => { Storage.prototype.setItem = original; };
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new Error('Simulated storage failure');
        return original.call(this, name, value);
      };
    }, SAVE_KEY);
    await page.click('#btnGuestContinue');
    assert.equal(await activePage(page), 'page-login');
    assert.equal(await page.evaluate(() => __UI.save.loginSeen), false);
    assert((await page.textContent('#loginStatus')).includes('Unable to save guest progress'));
    await page.evaluate(() => window.__restoreLoginStorage());
    await page.click('#btnGuestContinue');
    assert.equal(await activePage(page), 'page-home');
    assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).loginSeen, SAVE_KEY), true);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
  console.log('Login gate: failed guest writes roll back and permit a retry');
}

async function testLayouts(browser) {
  const cases = [
    { label: 'desktop', viewport: { width: 1280, height: 720 }, touch: false },
    { label: 'tablet', viewport: { width: 768, height: 1024 }, touch: true },
    { label: 'phone', viewport: { width: 390, height: 844 }, touch: true },
    { label: 'small-phone', viewport: { width: 320, height: 568 }, touch: true },
    { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true },
  ];
  for (const { label, viewport, touch } of cases) {
    const { context, page, errors } = await newPage(browser, { viewport, touch });
    try {
      assert.equal(await activePage(page), 'page-login');
      await page.evaluate(() => Promise.all([...document.querySelectorAll('#page-login img')].map((img) => img.decode())));
      const layout = await page.evaluate(() => {
        const google = document.querySelector('#btnGoogleLogin').getBoundingClientRect();
        const github = document.querySelector('#btnGithubLogin').getBoundingClientRect();
        return {
          horizontalOverflow: document.querySelector('#page-login').scrollWidth > innerWidth + 1,
          stacked: github.y >= google.y + google.height,
          imagesLoaded: [...document.querySelectorAll('#page-login img')].every((img) => img.complete && img.naturalWidth > 0),
        };
      });
      assert.equal(layout.horizontalOverflow, false, `login must not overflow horizontally at ${label}`);
      assert(layout.stacked, `Google and GitHub must remain vertically stacked at ${label}`);
      assert(layout.imagesLoaded, `login artwork must load at ${label}`);
      for (const selector of ['#btnGoogleLogin', '#btnGithubLogin', '#btnGuestContinue', '#btnLoginRegister']) {
        await reachable(page, selector, viewport, touch);
      }
      await screenshot(page, label);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
  console.log('Login gate: single-column layouts are reachable on desktop, phone and landscape');
}

(async () => {
  const args = chromiumPkg.args.filter((a) => !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await testFreshGuestFlow(browser);
    await testRegistrationFlow(browser);
    await testRegistrationLayouts(browser);
    await testLegacyAndExplicitGateState(browser);
    await testStorageFailure(browser);
    await testLayouts(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
