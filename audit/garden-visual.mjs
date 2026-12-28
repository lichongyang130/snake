import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';

const original = process.argv[2] === '--original';
if (process.argv.length > (original ? 3 : 2)) throw Error('Usage: node audit/garden-visual.mjs [--original]');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const n of [16, 17]) {
    const context = await browser.newContext({
      viewport: { width: 1376, height: 768 }, deviceScaleFactor: 1, hasTouch: true, timezoneId: 'UTC'
    });
    const page = await context.newPage();
    const modules = {};
    page.on('request', request => {
      const match = new URL(request.url()).pathname.match(/^\/src\/(progress|player)\.ts$/);
      if (match) modules[match[1]] = request.url();
    });
    await page.clock.setFixedTime(new Date('2026-12-27T12:00:00Z'));
    await page.goto('http://localhost:5174');
    await page.locator('#guest').click({ timeout: 10000 });
    await page.waitForLoadState('networkidle');
    await page.evaluate(async ({original, modules}) => {
      const { player: p } = await import(modules.progress);
      const { draw } = await import(modules.player);
      Object.assign(p, { coins: 1250, gems: 120, playerId: 10012345, runs: 342, wins: 128,
        best: 12350, candy: 8642, longest: 186, earned: 45210, combo: 30, days: {} });
      // The renderer adds the antialias fringe separately from the bar height.
      const counts = original ? [34,28,43,35,28,49,22] : [74,57,89,69,57,100,45];
      counts.forEach((count, i) => {
        const date = new Date();
        date.setDate(date.getDate() - 6 + i);
        p.days[date.toDateString()] = count;
      });
      p.history = [12350,8420,5610,9870].map((score, i) => ({
        score, mode: [0,1,2,0][i], win: original ? i === 1 : i !== 2,
        at: Date.now() - i * 120000, seconds: 90, kills: 0, candy: 20, combo: 4
      }));
      draw(3);
    }, {original, modules});
    await page.locator('.gardenPage .runsChart').waitFor({ timeout: 5000 });
    await page.evaluate(async () => {
      const root = document.querySelector('.gardenPage');
      const urls = new Set();
      for (const el of [root, ...root.querySelectorAll('*')]) {
        for (const pseudo of [null, '::before', '::after']) {
          const bg = getComputedStyle(el, pseudo).backgroundImage;
          for (const match of bg.matchAll(/url\("([^"]+)"\)/g)) urls.add(match[1]);
        }
      }
      await Promise.all([document.fonts.ready, ...Array.from(root.querySelectorAll('img'), img => img.decode()),
        ...Array.from(urls, src => {
          const image = new Image();
          image.src = src;
          return image.decode();
        })]);
    });
    await page.waitForLoadState('networkidle');
    const input = await page.screenshot();
    const diff = JSON.parse(execFileSync('python3', ['-c', `import io,json,pathlib,sys
from PIL import Image,ImageChops
ref, = pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b = Image.open(ref).convert('RGB')
if a.size != b.size or a.size != (1376,768): raise ValueError((a.size,b.size))
d = ImageChops.difference(a,b)
print(json.dumps(dict(reference=ref.name,pixels=sum(any(p) for p in d.getdata()),bbox=d.getbbox())))`,
      process.env.SNAKE_REFS || '../snake-main', String(n)], { input }));
    console.log(original ? 'original' : 'visual', n, diff);
    if (diff.pixels) process.exitCode = 1;
    await context.close();
  }
} finally {
  await browser.close();
}
