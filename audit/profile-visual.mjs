import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1,hasTouch:true});
  page.setDefaultTimeout(5000);
  await page.goto('http://localhost:5174');
  await page.locator('#guest').click();
  for (const [candy, expected, button] of [[8642,19,'Battle Records'],[100,3,'Skins'],[225,4,'Titles']]) {
    await page.evaluate(async candy => {
      const load = name => import(performance.getEntriesByType('resource').find(e=>e.name.includes(`/src/${name}.ts`)).name);
      const {player} = await load('progress');
      Object.assign(player,{coins:1250,gems:120,playerId:10012345,runs:342,wins:128,best:12350,candy,longest:186,earned:45210,combo:30});
      (await load('player')).draw(0);
    }, candy);
    const level = page.locator('.profileLevel');
    await level.waitFor();
    await page.waitForLoadState('networkidle');
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    assert.equal(await level.getAttribute('aria-label'),String(expected));
    assert.equal(await level.textContent(),expected===3?'':String(expected));
    const diff = execFileSync('python3',['-c',`import sys,io
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open('../snake-main/13-player-profile.png').convert('RGB')
assert a.size==b.size==(1376,768)
d=ImageChops.difference(a,b)
import zlib
print('level RGB CRC32',zlib.crc32(a.crop((300,520,370,560)).tobytes()))
def count(im): return sum(p!=(0,0,0) for p in im.getdata())
print(count(d),d.getbbox(), 'level',count(d.crop((300,520,370,560))), 'candy',count(d.crop((1175,520,1320,575))))`],{input:await page.screenshot({fullPage:true})});
    console.log(candy,expected,diff.toString().trim());
    await page.getByRole('button',{name:button,exact:true}).click();
    await level.waitFor({state:'hidden'});
    console.log(button,await page.locator('.gardenPage').getAttribute('style'));
  }
} finally { await browser.close(); }
