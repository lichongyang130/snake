import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const fixture of [true,false]) {
    const page = await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1});
    page.setDefaultTimeout(4000);
    if (fixture) await page.route('**/src/main.ts*', async route => {
      const response = await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.sample = n => {
          if(n===11){mode='revive';modal();return}
          g.player.score=n===10?1250:12350;
          if(n===10){music=true;pause();return}
          best=12350;career.coins=580;g.player.eaten=42;mode='end';matchResult='WIN';modal();
        }`});
    });
    await page.goto('http://localhost:5174',{waitUntil:'networkidle'});
    assert.equal(await page.evaluate(()=>devicePixelRatio),1);
    const click = s=>page.click(s);
    const key = k=>page.keyboard.press(k);
    const check = s=>page.waitForSelector(s);
    async function compare(n) {
      await page.waitForTimeout(200);
      console.log(fixture?'reference':'natural',n,execFileSync('python3',['-c',`import sys,glob,io
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(glob.glob('../snake-main/${n}-*')[0]).convert('RGB')
assert a.size==b.size==(1376,768)
d=ImageChops.difference(a,b)
r,g,b=d.split()
print(1376*768-ImageChops.lighter(r,ImageChops.lighter(g,b)).histogram()[0],d.getbbox())`],{input:await page.screenshot()}).toString());
    }
    await page.click('#guest',{timeout:12000});
    await click('[data-link=start]'); await click('#mode0');
    await check('#pause');
    if(fixture) await page.evaluate(()=>sample(10)); else await key('p');
    await check('#panel.pause[open]'); await compare(10);
    const music=page.locator('#music');
    const before=await music.getAttribute('aria-pressed');
    await music.click(); assert.notEqual(await music.getAttribute('aria-pressed'),before);
    if(fixture) await page.reload({waitUntil:'networkidle'});
    if(fixture){await page.click('#guest',{timeout:12000});await click('[data-link=start]');await click('#mode0')}
    else await click('#resume');
    await check('#pause');
    await key('Escape'); await check('#panel.pause[open]');
    if(fixture){
      await click('#resume'); await page.evaluate(()=>sample(12)); await compare(12);
      await click('#again'); await check('#pause');
      await page.evaluate(()=>sample(11)); await compare(11); await click('#giveup');
    } else {
      await click('#finishRun'); await check('#panel.end[open]'); await click('#back');
      await click('[data-link=start]'); await click('#mode1');
      for(let i=0;i<90 && !await page.isVisible('#panel[open]');i++){
        await key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][i%4]);
        await page.waitForTimeout(750);
      }
      await page.waitForSelector('#panel[open]',{timeout:15000});
      if(await page.locator('#panel.won').count()) await compare(12);
      else {console.log('not won',await page.locator('#title').textContent());if(await page.isVisible('#giveup')){await compare(11);await click('#giveup')}}
    }
    await check('#panel.end[open]'); await click('#again'); await check('#pause');
    console.log('controls OK');
    await page.close();
  }
} finally {await browser.close()}
