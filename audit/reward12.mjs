import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const browser = await chromium.launch({channel:'chrome'});
const diff = (buf, ref='../snake-main/12-victory-result.png') => execFileSync('python3',['-c',`import sys,glob,io
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(glob.glob('${ref}')[0]).convert('RGB')
assert a.size==b.size==(1376,768)
d=ImageChops.difference(a,b);r,g,bb=d.split()
print(1376*768-ImageChops.lighter(r,ImageChops.lighter(g,bb)).histogram()[0],d.getbbox())`],{input:buf}).toString().trim();
try {
  // 1) Isolated reference-state check: same printed values, flow through the real reward dialog.
  const page = await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1});
  page.setDefaultTimeout(5000);
  await page.route('**/src/main.ts*', async route => {
    const response = await route.fetch();
    await route.fulfill({response,body:await response.text()+`
      window.sample = () => {
        g.player.score=12350; g.player.eaten=42; g.kills=0; g.maxCombo=0; g.time=0;
        best=12350; career.coins=496; career.gems=0; career.xp=0; career.save=()=>true;
        finish();
      };
      window.state = () => JSON.stringify({coins:career.coins,gems:career.gems,xp:career.xp,runs:career.runs,hist:career.history.length});
    `});
  });
  await page.goto('http://localhost:5174',{waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>devicePixelRatio),1);
  await page.click('#guest',{timeout:12000});
  await page.click('[data-link=start]'); await page.click('#mode0');
  await page.waitForSelector('#pause');
  // before
  const before = JSON.parse(await page.evaluate(()=>state()));
  await page.locator('#pause').click(); await page.waitForSelector('#panel.pause[open]'); await page.click('#resume');
  await page.evaluate(()=>sample());
  await page.waitForSelector('#reward[open]');
  console.log('dialog:', await page.locator('#reward').innerText());
  assert.equal(await page.isVisible('#panel[open]'), false);
  const afterPay = JSON.parse(await page.evaluate(()=>state()));
  console.log('before', before, 'after settle', afterPay);
  assert.deepEqual(afterPay, {coins:580,gems:7,xp:20,runs:1,hist:1});
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#reward[open]'), true, 'escape must not skip confirmation');
  await page.locator('#claimRewards').click();
  await page.waitForSelector('#panel.end.won[open]');
  assert.equal(await page.isVisible('#reward[open]'), false);
  const afterClaim = JSON.parse(await page.evaluate(()=>state()));
  assert.deepEqual(afterClaim, afterPay, 'confirm must not pay twice');
  await page.waitForTimeout(250);
  console.log('reference full-path diff:', diff(await page.screenshot()));
  // record/card boxes consistent
  assert.equal(await page.locator('#panel.won #info span').count(), 4);
  await page.screenshot({path:'audit/reward12-reference.png'});
  // navigation: Play Again -> no dialog, can start new run
  await page.click('#again'); await page.waitForSelector('#play:not([hidden])');
  assert.equal(await page.isVisible('#reward[open]'), false);
  console.log('reference flow OK');
  await page.close();

  // 2) Natural classic win: real play until 1000 pts, dialog appears with real receipt, dismiss -> scene12.
  const p = await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1});
  p.setDefaultTimeout(12000);
  await p.goto('http://localhost:5174');
  for (const s of ['#guest','[data-link=start]','#mode0']) await p.click(s);
  const keys = p.keyboard;
  for (let i=0;i<200 && !await p.isVisible('#reward[open]');i++) {
    const dir = ['d','s','a','w'][Math.floor((i+2)/4)%4];
    await keys.down(dir);
    for (const [j,k] of ['1','2','Space'].entries())
      if (await p.locator('#skills button').nth(j).isEnabled()) await keys.press(k);
    await p.waitForTimeout(520);
    await keys.up(dir);
    if (i%20===0) console.log('prog', i, await p.textContent('#stats'));
  }
  if (await p.isVisible('#reward[open]')) {
    console.log('NATURAL dialog:', await p.locator('#reward').innerText());
    console.log('NATURAL aria:', await p.getAttribute('#reward','aria-label'));
    const stored = await p.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')));
    console.log('stored:', {coins:stored.coins, gems:stored.gems, xp:stored.xp, runs:stored.runs, wins:stored.wins, hist:stored.history.length});
    await p.locator('#claimRewards').click();
    await p.waitForSelector('#panel.end.won[open]');
    await p.waitForTimeout(400);
    await p.screenshot({path:'audit/classic-win.png'});
    console.log('NATURAL won #info:', (await p.locator('#panel #info').innerText()).replace(/\n/g,' | '));
    console.log('NATURAL reward dialog after claim visible:', await p.isVisible('#reward[open]'));
    // reload: persisted, no re-award
    const again = await p.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')));
    assert.deepEqual({c:again.coins,g:again.gems,x:again.xp,r:again.runs,h:again.history.length},{c:stored.coins,g:stored.gems,x:stored.xp,r:stored.runs,h:stored.history.length});
    await p.click('#again'); await p.waitForSelector('#play:not([hidden])');
    console.log('natural replay OK');
  } else {
    console.log('no natural win', await p.textContent('#title'), await p.locator('#panel').innerText());
  }
  await p.close();
} finally { await browser.close(); }
