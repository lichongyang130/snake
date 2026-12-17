/* Capture the frame sources for the intro movie.
 *
 * Produces /tmp/intro-src/{title,skills,endcard}.png, a gameplay JPEG
 * sequence under frames/, and motion.json (frame count + wall-clock span
 * so make_intro_video.py can encode at the true capture rate).
 *
 * Gameplay frames are sampled straight from the 2D canvas inside the page
 * at a steady 15fps — Playwright screenshots are far too slow under the
 * headless SwiftShader renderer. Steering uses synthetic key events (the
 * game's handler does not check isTrusted).
 *
 * Requires the game server on http://localhost:8000 (npm run serve).
 * Run: node tools/capture_intro.js
 */
const path = require('node:path');
const fs = require('node:fs');
const chromiumPkg = require('@sparticuz/chromium').default;
const { chromium } = require('playwright-core');

const BASE = 'http://localhost:8000/';
const OUT = '/tmp/intro-src';
const FRAMES = path.join(OUT, 'frames');
const GAMEPLAY_MS = 10000;   // motion shot length, page-clock
const TURN_MS = 1500;        // steering direction change interval
const FPS = 15;

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });

  const args = chromiumPkg.args.filter((a) =>
    !['--use-gl=angle', '--use-angle=swiftshader', '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(a));
  args.push('--disable-gpu');
  const browser = await chromium.launch({
    executablePath: await chromiumPkg.executablePath(), args, headless: true,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1,
    });
    await context.addInitScript(() => {
      if (!sessionStorage.getItem('intro-capture-seeded')) {
        sessionStorage.setItem('intro-capture-seeded', '1');
        localStorage.setItem('snake-evo-save-v1', JSON.stringify({
          tutorialSeen: true, skin: 'blue-snake', bought: ['blue-snake'],
          playerName: 'Explorer', greetedOn: '2026-01-07',
          music: false, sfx: false, voiceOn: false,
        }));
        localStorage.removeItem('snake-evo-analytics');
      }
      Date.now = () => Date.UTC(2026, 0, 7, 12);
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.stack || error.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    // Deterministic footage: no bots, plenty of food to eat on camera.
    await page.evaluate(() => { GameConfig.bots.count = 0; });

    // Shot 1 — the branded home screen (title card).
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, 'title.png') });

    // Shot 2 — the adventure guide grid (content depth).
    await page.click('#btnGuideHome');
    await page.waitForSelector('#modalGuide.show');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, 'skills.png') });
    await page.click('#btnGuideClose');

    // Shot 3 — live gameplay: sample the canvas in-page at a steady rate.
    await page.click('#btnStart');
    await page.waitForFunction(() => window.__game && __game.running && __game.player && __game.player.alive);
    const capture = await page.evaluate(async ({ durationMs, fps, turnMs }) => {
      const canvas = document.getElementById('canvas');
      const dirs = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
      const shots = [];
      const t0 = performance.now();
      let nextTurn = t0 + turnMs;
      let dirIndex = 0;
      const press = (key) => {
        const opts = { key, code: key, bubbles: true };
        window.dispatchEvent(new KeyboardEvent('keydown', opts));
        setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', opts)), 140);
      };
      while (performance.now() - t0 < durationMs) {
        if (performance.now() >= nextTurn) {
          nextTurn += turnMs;
          press(dirs[dirIndex++ % dirs.length]);
        }
        shots.push(canvas.toDataURL('image/jpeg', 0.88));
        const target = t0 + shots.length * (1000 / fps);
        const wait = target - performance.now();
        if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      }
      return { shots, elapsedMs: performance.now() - t0 };
    }, { durationMs: GAMEPLAY_MS, fps: FPS, turnMs: TURN_MS });
    capture.shots.forEach((dataUrl, index) => {
      const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
      fs.writeFileSync(
        path.join(FRAMES, `frame-${String(index + 1).padStart(4, '0')}.jpg`),
        Buffer.from(base64, 'base64'));
    });
    fs.writeFileSync(path.join(OUT, 'motion.json'),
      JSON.stringify({ frames: capture.shots.length, elapsedMs: Math.round(capture.elapsedMs) }));
    console.log(`gameplay: ${capture.shots.length} frames over ${(capture.elapsedMs / 1000).toFixed(1)}s`);

    // Shot 4 — end card on a fresh page (no game timers running) with the
    // real logo, game font (data URI: no CORS from about:blank) and menu art.
    const fontB64 = fs.readFileSync(path.join(__dirname, '..', 'assets', 'fonts',
      'fredoka-latin-700.woff2')).toString('base64');
    const endPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await endPage.goto('about:blank');
    await endPage.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
      @font-face { font-family: Fredoka; font-weight: 700;
        src: url(data:font/woff2;base64,${fontB64}) format('woff2'); }
      * { margin: 0; box-sizing: border-box; }
      body { width: 1280px; height: 720px; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 34px; overflow: hidden;
        background: #0b1020 url('${BASE}assets/bg/menu-bg.jpg') center / cover no-repeat;
        font-family: Fredoka, sans-serif; color: #fff; }
      .end-logo { width: 560px; max-height: 240px; object-fit: contain;
        filter: drop-shadow(0 10px 24px rgba(0, 0, 0, .45)); }
      .end-cta { font-size: 92px; line-height: 1.05; text-align: center; letter-spacing: 2px;
        color: #ffe269; text-shadow: 0 8px 0 rgba(0, 0, 0, .4); }
      .end-sub { font-size: 30px; letter-spacing: 8px; opacity: .9; text-shadow: 0 3px 0 rgba(0, 0, 0, .4); }
    </style></head><body>
      <img class="end-logo" src="${BASE}assets/cute/home-logo.webp" alt="">
      <div class="end-cta">READY? GROW WILD!</div>
      <div class="end-sub">STEER &middot; EAT &middot; EVOLVE</div>
    </body></html>`);
    await endPage.evaluate(() => Promise.all([
      document.fonts.ready,
      ...[...document.images].map((img) => img.decode().catch(() => {})),
    ]));
    await endPage.waitForTimeout(300);
    await endPage.screenshot({ path: path.join(OUT, 'endcard.png') });
    await endPage.close();

    if (errors.length) throw new Error(`page errors: ${errors.join(' | ')}`);
    console.log('captured:', fs.readdirSync(OUT).join(', '));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
