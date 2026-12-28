import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const coins of [1250, 0]) {
    const page = await browser.newPage({ viewport: { width: 1376, height: 768 }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(6000);
    await page.goto('http://localhost:5174');
    await page.click('#guest');
    const seeds = await page.evaluate(async coins => {
      const url = performance.getEntriesByType('resource').find(e => e.name.includes('/src/progress.ts')).name;
      window.wallet = (await import(url)).player;
      window.wallet.coins = coins;
      document.querySelector('#club').dispatchEvent(new CustomEvent('store', { detail: 12 }));
      return window.wallet.seeds;
    }, coins);
    async function compare(frame, state) {
      await page.locator(`#club[data-frame="${frame}"] #mailClaim`).waitFor();
      await page.mouse.move(0, 0);
      await page.waitForLoadState('networkidle');
      const result = JSON.parse(execFileSync('python3', ['-c', `import io,json,pathlib,sys
from PIL import Image,ImageChops
ref, = pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b = Image.open(ref).convert('RGB')
assert a.size == b.size == (1376,768)
d = ImageChops.difference(a,b)
print(json.dumps(dict(pixels=sum(any(p) for p in d.getdata()),bbox=d.getbbox())))`,
        process.env.SNAKE_REFS || '../snake-main', String(frame)], { input: await page.screenshot() }));
      console.log(coins, frame, state, result);
      if (frame === 40 && state === 'before') {
        if (coins === 1250 && result.pixels) process.exitCode = 1;
        if (!coins) {
          const [x,y,r,b] = result.bbox;
          assert(x >= 1176 && y >= 45 && r <= 1288 && b <= 86);
        }
      }
    }
    await compare(37, 'before');
    await page.click('#mailRow0');
    await compare(40, 'before');
    const balance = page.locator('#mailBalance');
    assert.equal(await balance.getAttribute('aria-label'), `${coins.toLocaleString('en-US')} Coins`);
    if (!coins) assert.equal(await balance.innerText(), '0');
    await page.click('#mailClaim');
    for (const state of ['after', 'reopen']) {
      if (state === 'reopen') {
        await page.click('#mailBack');
        await compare(37, state);
        assert(await page.isDisabled('#mailClaim'));
        await page.click('#mailRow0');
      }
      await compare(40, state);
      assert(await page.isDisabled('#mailClaim'));
      await page.locator('#mailClaim').evaluate(el => el.click());
      assert.equal(await balance.innerText(), (coins + 100).toLocaleString('en-US'));
      assert.deepEqual(await page.evaluate(() => [wallet.coins, wallet.seeds]), [coins + 100, seeds + 3]);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
