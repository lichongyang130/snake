/* Headless smoke test: load game, start a match, capture screenshots */
const assert = require('node:assert/strict');
const chromiumPkg = require('@sparticuz/chromium').default;
const { chromium } = require('playwright-core');

const freeze = (page) => page.evaluate(() => {
  // Stop the render loop so screenshots don't race the animation
  window.__game.running = false;
  window.__game.paused = true;
});
const unfreeze = (page) => page.evaluate(() => {
  window.__game.running = true;
  window.__game.resume();
  window.__game.last = performance.now();
  requestAnimationFrame(function loop(t) {
    const g = window.__game;
    if (!g.running) return;
    const dt = Math.min(0.034, (t - g.last) / 1000 || 0.016);
    g.last = t;
    if (!g.paused) { g.elapsed += dt; g._update(dt); }
    g._draw();
    requestAnimationFrame(loop);
  });
});

(async () => {
  const executablePath = await chromiumPkg.executablePath();
  // Drop GPU flags (they hang CDP screenshots under software raster)
  const args = chromiumPkg.args.filter((a) =>
    !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({
    executablePath,
    args,
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1024, height: 576 } });

  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
  });

  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
  // This is the deterministic 2D arena smoke path. Keep the default immersive
  // Adventure renderer in adventure3d-test.js rather than mixing it with the
  // manual freeze/unfreeze loops and software screenshots below.
  await page.evaluate(() => {
    __UI.save.adventure3d = false;
    __UI.persist();
    __UI._applyRender3d();
  });
  if (await page.locator('#page-login.active').count()) await page.click('#btnGuestContinue');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'test-home.png' });

  // Start a match (first click shows the illustrated rookie welcome).
  await page.click('#btnStart');
  await page.waitForTimeout(400);
  const tutorialVisible = await page.isVisible('#modalRookie');
  console.log('Rookie guide shown on first play:', tutorialVisible);
  await page.screenshot({ path: 'test-tutorial.png' });

  if (tutorialVisible) {
    await page.click('#btnRookieStart');
    // Solo guided runs have a real objective briefing before the arena starts.
    if (await page.isVisible('#modalRookie')) await page.click('#btnRookieStart');
    await page.waitForTimeout(300);
  }

  // Let the match run, steering with the mouse
  await page.mouse.move(800, 250);
  await page.waitForTimeout(1500);
  await page.mouse.move(300, 420);
  await page.waitForTimeout(1500);

  const hud = await page.evaluate(() => ({
    score: document.querySelector('#hudScore').textContent,
    length: document.querySelector('#hudLength').textContent,
    kills: document.querySelector('#hudKills').textContent,
    rankRows: document.querySelectorAll('#rankList .row').length,
    playerAlive: window.__game.player.alive,
    snakeCount: window.__game.snakes.filter((s) => s.alive).length,
  }));
  console.log('HUD state:', JSON.stringify(hud));

  await freeze(page);
  await page.screenshot({ path: 'test-game.png', timeout: 20000 });

  // Gene evolution modal
  await page.evaluate(() => window.__UI.showUpgrade());
  await page.waitForTimeout(300);
  console.log('Upgrade modal visible:', await page.isVisible('#modalUpgrade'));
  await page.screenshot({ path: 'test-upgrade.png', timeout: 20000 });
  await page.click('.upgrade-card');
  await page.waitForTimeout(200);

  // Boss: force summon via score threshold (suppress evolution triggers)
  await unfreeze(page);
  await page.evaluate(() => {
    window.__game.upgradeAt = 10 * window.__game.region.bossAt;
    if (window.__game.retention) window.__game.retention.bossBuildOffered = true;
    window.__game.player.score = window.__game.region.bossAt + 5;
  });
  await page.waitForTimeout(1200);
  const bossState = await page.evaluate(() => ({
    hud: document.querySelector('#bossHud').classList.contains('show'),
    spawned: !!window.__game.boss,
  }));
  console.log('Boss summoned:', JSON.stringify(bossState));
  await freeze(page);
  await page.screenshot({ path: 'test-boss.png', timeout: 20000 });

  // Pause modal
  await unfreeze(page);
  await page.keyboard.down('Space');
  await page.waitForTimeout(500);
  await page.keyboard.up('Space');
  await page.click('#btnPause');
  await page.waitForTimeout(300);
  console.log('Pause modal works:', await page.isVisible('#modalPause'));
  await freeze(page);
  await page.screenshot({ path: 'test-pause.png', timeout: 20000 });
  await page.click('#btnResume');
  await unfreeze(page);

  // Quit to home, then browse shop & regions
  await page.click('#btnPause');
  await page.click('#btnQuit');
  await page.waitForTimeout(400);
  // The remaining smoke checks exercise the ordinary arena, not the guided path.
  await page.evaluate(() => __UI.skipOnboarding());
  await page.click('#page-home .home-actions [data-page="shop"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-shop.png', timeout: 20000 });

  await page.click('#page-shop [data-page="home"]');
  await page.waitForTimeout(300);
  await page.click('#page-home .home-actions [data-page="regions"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-regions.png', timeout: 20000 });

  await page.click('#page-regions [data-page="home"]');
  await page.waitForTimeout(300);
  await page.click('#page-home .home-actions [data-page="stats"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-stats.png', timeout: 20000 });

  // Music system check
  const music = await page.evaluate(async () => {
    await AudioSys.loadMusic();
    AudioSys.playMusic('menu');
    return {
      loaded: AudioSys._music.loaded,
      tracks: Object.keys(AudioSys._music.buffers).sort(),
    };
  });
  console.log('Music tracks decoded:', music.tracks.join(', ') || '(none)', '| loaded:', music.loaded);

  // Voice lines check (manifest-driven preload; playback needs no gesture here)
  const voice = await page.evaluate(async () => {
    await AudioSys.loadVoice();
    return {
      loaded: AudioSys.voice.loaded,
      count: Object.keys(AudioSys.voice.buffers).length,
      hasGuide: !!AudioSys.voice.buffers.guide_intro,
      hasFirstItem: !!AudioSys.voice.buffers.item_mushroom,
      playable: AudioSys.playVoice('guide_intro'),
      last: AudioSys.voice.last,
    };
  });
  console.log('Voice lines decoded:', voice.count, '| loaded:', voice.loaded, '| playVoice:', voice.playable);
  assert(voice.loaded && voice.count >= 25 && voice.hasGuide && voice.hasFirstItem,
    `voice lines decoded (${voice.count}/25+)`);
  assert(voice.playable && voice.last === 'guide_intro', 'guide narration remains playable');

  // Entering Home must not automatically speak the old English greetings.
  const homeVoiceCalls = await page.evaluate(async () => {
    const calls = [];
    const original = AudioSys.playVoice;
    AudioSys.playVoice = (id) => { calls.push(id); return false; };
    try {
      for (const games of [0, 3]) {
        __UI.save.games = games;
        __UI.save.greetedOn = games === 0 ? '' : '2000-01-01';
        __UI.showPage('stats');
        __UI.showPage('home');
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    } finally {
      AudioSys.playVoice = original;
    }
    return calls.filter((id) => id === 'home_greet' || id === 'home_return');
  });
  assert.deepEqual(homeVoiceCalls, [], 'new and returning players enter Home without spoken greetings');

  // Analytics instrumentation check
  const events = await page.evaluate(() => window.Analytics.dump().map((e) => e.name));
  const expected = ['session_start', 'tutorial_done', 'game_start', 'evolution_pick', 'boss_spawn'];
  const missing = expected.filter((n) => !events.includes(n));
  console.log('Analytics events:', events.join(', ') || '(none)');
  console.log('Missing expected events:', missing.length ? missing.join(', ') : 'none');

  // FPS sample over 2 seconds of live play
  await page.evaluate(() => {
    window.__game.start(REGIONS[0], window.__UI.save.skin);
  });
  const fps = await page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const t0 = performance.now();
    const tick = () => {
      n++;
      if (performance.now() - t0 < 2000) requestAnimationFrame(tick);
      else resolve(Math.round(n / ((performance.now() - t0) / 1000)));
    };
    requestAnimationFrame(tick);
  }));
  console.log('Sampled FPS (software raster):', fps);

  // Death slow-motion & end screen flow
  await page.evaluate(() => {
    window.__game.start(REGIONS[0], window.__UI.save.skin);
    window.__game._kill(window.__game.player, null, 'wall');
  });
  const dyingActive = await page.evaluate(() => window.__game._dying > 0);
  await page.waitForTimeout(1500);
  const endVisible = await page.isVisible('#modalEnd');
  const endEvents = await page.evaluate(() =>
    window.Analytics.dump().filter((e) => e.name === 'game_end').length);
  console.log('Death slow-mo active:', dyingActive,
    '| End modal after slow-mo:', endVisible,
    '| game_end events:', endEvents);
  await page.screenshot({ path: 'test-end.png', timeout: 20000 });

  // Quick restart via keyboard (R)
  await page.keyboard.press('r');
  await page.waitForTimeout(400);
  const restarted = await page.evaluate(() =>
    window.__game.running && window.__game.player.alive &&
    !document.querySelector('#modalEnd').classList.contains('show'));
  console.log('Quick restart via R key:', restarted);

  // ---- A/C: mixer duck + performance mode ----
  const ac = await page.evaluate(() => {
    let duck = false;
    try { AudioSys.duck(0.5, 0.1); duck = true; } catch (e) {}
    document.querySelector('#perfToggle').click();
    const on = {
      forced: window.__game.forceLow,
      lite: window.Effects.lite,
      label: document.querySelector('#perfToggle').textContent
    };
    document.querySelector('#perfToggle').click();
    return { duck, on, off: !window.__game.forceLow && !window.Effects.lite };
  });
  console.log('Audio duck + Perf mode:', JSON.stringify(ac));

  // ---- Steering: world-space aim, keyboard mode, no-pointer drift ----
  const steer = await page.evaluate(() => {
    const g = window.__game;
    g.start(REGIONS[0], window.__UI.save.skin);
    g.running = false; g.paused = true;   // drive updates manually
    const p = g.player;
    const w = g.canvas.clientWidth || 1024;
    const out = {};
    // 1) camera exactly on player: pointer right of center -> aim ~ 0
    p.x = 2000; p.y = 2000; g.cam.x = 2000; g.cam.y = 2000;
    g._pointerActive = true; g.steerMode = 'mouse';
    g.pointer.x = w / 2 + 200;
    g.pointer.y = g.canvas.clientHeight / 2;
    g._steerPlayer(0.016);
    out.aimRight = Math.abs(Math.atan2(Math.sin(p.targetAngle), Math.cos(p.targetAngle))) < 0.25;
    // 2) camera lags 400 world units behind: the same screen point lies
    //    behind the player now -> corrected aim should face backward
    g.cam.x = 2000 - 400;
    g._steerPlayer(0.016);
    out.lagAim = Math.cos(p.targetAngle) < -0.5;
    // 3) keyboard = ABSOLUTE directions: Left points the snake west
    g.cam.x = 2000;
    g.steerMode = 'keys'; g.keys['arrowleft'] = true;
    g._steerPlayer(0.016);
    g.keys['arrowleft'] = false;
    out.keysTurn = Math.abs(Math.atan2(Math.sin(p.targetAngle - Math.PI),
      Math.cos(p.targetAngle - Math.PI))) < 0.01;
    // 3b) Up+Right = diagonal north-east
    g.keys['arrowup'] = true; g.keys['arrowright'] = true;
    g._steerPlayer(0.016);
    g.keys['arrowup'] = false; g.keys['arrowright'] = false;
    out.keysDiagonal = Math.abs(Math.atan2(Math.sin(p.targetAngle + Math.PI / 4),
      Math.cos(p.targetAngle + Math.PI / 4))) < 0.01;
    // 3c) releasing all keys holds the heading - the parked mouse must
    //     NOT steal the aim back
    const held = p.targetAngle;
    g._steerPlayer(0.016);
    out.keysHold = p.targetAngle === held;
    // 4) before any pointer activity the heading must not drift
    p.targetAngle = 1.234;
    g._pointerActive = false; g.steerMode = 'mouse';
    g._steerPlayer(0.016);
    out.noDrift = p.targetAngle === 1.234;
    g.stop();
    return out;
  });
  console.log('Steering checks:', JSON.stringify(steer));

  // ---- Online multiplayer mode (against the Node server) ----
  await page.evaluate(() => { window.__game.stop(); });
  const onlineJoin = await page.evaluate(async () => {
    try {
      await window.__online.startOnline('blue-snake', 'Tester');
      return { ok: true };
    } catch (e) {
      return { ok: false, why: e.message };
    }
  });
  console.log('Online join:', JSON.stringify(onlineJoin));
  await page.waitForTimeout(3000);
  const onlineState = await page.evaluate(() => ({
    connected: NetClient.joined,
    playerId: NetClient.playerId,
    visibleSnakes: window.__online.snakes.length,
    foods: window.__online.foods.length,
    score: Math.floor(window.__online.player.score),
    room: NetClient.roomId,
    resumeToken: !!NetClient.resumeToken,
  }));
  console.log('Online state:', JSON.stringify(onlineState));
  await page.screenshot({ path: 'test-online.png', timeout: 20000 });
  await page.evaluate(() => {
    window.__online.stop();
    NetClient.disconnect();
  });

  // ---- E: daily missions ----
  const quests = await page.evaluate(() => {
    const n = Quests.list().length;
    for (const q of Quests.list()) Quests.event(q.type, q.target + 5);
    let reward = 0;
    for (const q of Quests.list()) reward += Quests.claim(q.id);
    return { n, reward, allClaimed: Quests.list().every((q) => q.claimed) };
  });
  console.log('Quests:', JSON.stringify(quests));

  // ---- Content: skin roster ----
  const skins = await page.evaluate(() => ({
    total: Sprites.skinDefs.length,
    loaded: Sprites.skinDefs.every((sk) =>
      !!Sprites.img(`${sk.id}-head`) && !!Sprites.img(`${sk.id}-body`) && !!Sprites.img(`${sk.id}-tail`)),
  }));
  console.log('Skins:', JSON.stringify(skins));

  console.log('JS errors:', errors.length ? errors.join('\n') : 'none');
  const acOk = ac.duck && ac.on.forced && ac.on.lite && ac.on.label === 'ON' && ac.off;
  const fail = errors.length || missing.length || !music.loaded ||
    !dyingActive || !endVisible || endEvents < 1 || !restarted || !acOk ||
    !onlineJoin.ok || !onlineState.connected || onlineState.visibleSnakes < 2 ||
    !onlineState.room || !onlineState.resumeToken ||
    quests.n !== 3 || quests.reward <= 0 || !quests.allClaimed ||
    skins.total < 10 || !skins.loaded ||
    !steer.aimRight || !steer.lagAim || !steer.keysTurn || !steer.noDrift ||
    !steer.keysDiagonal || !steer.keysHold;
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
