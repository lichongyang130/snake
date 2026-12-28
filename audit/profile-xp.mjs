import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const audit = fileURLToPath(new URL('.', import.meta.url));
process.env.TMPDIR = audit;
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1,hasTouch:true});
  page.setDefaultTimeout(8000);
  await page.goto('http://localhost:5174');
  await page.locator('#guest').click();
  for (const [xp,expected,button] of [[100,3,'Battle Records'],[0,1,'Skins'],[225,4,'Titles'],[8100,19,'Battle Records']]) {
    const model = await page.evaluate(async xp => {
      const load = name => import(performance.getEntriesByType('resource').find(e=>e.name.includes(`/src/${name}.ts`)).name);
      const {player} = await load('progress');
      Object.assign(player,{xp,candy:8642,coins:1250,gems:120,playerId:10012345,runs:342,wins:128,best:12350,longest:186,earned:45210,combo:30});
      (await load('player')).draw(0);
      return [player.xp,player.level,player.candy];
    },xp);
    assert.deepEqual(model,[xp,expected,8642]);
    const level = page.locator('.profileLevel');
    await level.waitFor();
    await page.waitForLoadState('networkidle');
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    assert.equal(await level.getAttribute('aria-label'),String(expected));
    assert.equal(await level.textContent(),expected===3?'':String(expected));
    const path = `${audit}profile-xp-${xp}.png`;
    const input = await page.screenshot({path,fullPage:true});
    const diff = JSON.parse(execFileSync('python3',['-B','-c',`import sys,io,json
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open('/Users/lichongyang/Downloads/snake-main/13-player-profile.png').convert('RGB')
assert a.size==b.size==(1376,768)
d=ImageChops.difference(a,b)
def count(im): return sum(p!=(0,0,0) for p in im.getdata())
print(json.dumps(dict(total=count(d),level=count(d.crop((300,520,370,560))),candy=count(d.crop((1175,520,1320,575))),bbox=d.getbbox())))`],{input,cwd:audit,encoding:'utf8'}));
    console.log({xp,expected,button,...diff});
    assert.equal(diff.candy,0);
    assert.equal(diff.total,diff.level);
    assert.equal(diff.total===0,expected===3);
    await page.getByRole('button',{name:button,exact:true}).click();
    await level.waitFor({state:'hidden'});
  }
} finally { await browser.close(); }
