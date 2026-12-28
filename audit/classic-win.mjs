import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try {
  const p=await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1});
  p.setDefaultTimeout(12000);
  await p.goto('http://localhost:5174');
  assert.equal(await p.evaluate(()=>devicePixelRatio),1);
  for(const s of ['#guest','[data-link=start]','#mode0']) await p.click(s);
  const keys=p.keyboard;
  for(let i=0;i<180 && !await p.isVisible('#panel[open]');i++){
    const dir=['d','s','a','w'][Math.floor((i+2)/4)%4];
    await keys.down(dir);
    for(const [j,k] of ['1','2','Space'].entries()){
      if(await p.locator('#skills button').nth(j).isEnabled()) await keys.press(k);
    }
    await p.waitForTimeout(550);
    await keys.up(dir);
    if(i%15===0)console.log(i,await p.textContent('#stats'));
  }
  console.log(await p.textContent('#title'),await p.textContent('#info'));
  const reward=p.locator('#panel.won[open] #info small');
  await reward.waitFor({timeout:1500});
  await p.mouse.move(5,5);
  await p.waitForTimeout(500);
  console.log(await reward.boundingBox(),await reward.innerText(),await p.getAttribute('#panel','aria-label'));
  const path='audit/classic-win.png';
  await p.screenshot({path});
  console.log(execFileSync('python3',['-c',`from PIL import Image,ImageChops
a,b=[Image.open(x).convert('RGB') for x in ['${path}','../snake-main/12-victory-result.png']]
assert a.size==b.size==(1376,768)
r,g,b=ImageChops.difference(a,b).split()
d=ImageChops.lighter(r,ImageChops.lighter(g,b))
for y,h in [(0,768),(0,330),(330,375),(375,420),(420,730),(730,768)]:
 c=d.crop((0,y,1376,h));box=c.getbbox();print(y,h,1376*(h-y)-c.histogram()[0],box and (box[0],box[1]+y,box[2],box[3]+y))`]).toString());
  await p.click('#again');
  await p.waitForSelector('#play:not([hidden])');
  assert.equal(await p.isVisible('#panel[open]'),false);
  console.log('replay',await p.textContent('#stats'));
} finally {await browser.close()}
