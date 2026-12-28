import {chromium} from '../node_modules/playwright/index.mjs';
import {execFileSync} from 'node:child_process';
const {writeFileSync}=await import('node:fs');
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1,hasTouch:true});
  await page.goto('http://localhost:5174');
  await page.locator('#guest').click({timeout:10000});
  await page.evaluate(async()=>{
    const load=name=>import(performance.getEntriesByType('resource').find(e=>e.name.includes(`/src/${name}.ts`)).name);
    const {player:p}=await load('progress');
    const {draw}=await load('player');
    Object.assign(p,{coins:1250,gems:120});
    if(!p.save())throw Error('save failed');
    draw(7);
  });
  await page.locator('.gardenPage[style*="garden22.png"]').waitFor({timeout:3000});
  await page.evaluate(async()=>{
    const image=new Image();
    image.src=getComputedStyle(document.querySelector('.gardenPage')).backgroundImage.slice(5,-2);
    await Promise.all([image.decode(),document.fonts.ready]);
  });
  await page.waitForTimeout(350);
  await page.waitForLoadState('networkidle');
  const input=await page.screenshot();
  writeFileSync('audit/22-current.png',input);
  const diff=JSON.parse(execFileSync('python3',['-c',`import sys,io,json,pathlib
from PIL import Image,ImageChops
ref,=pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(ref).convert('RGB')
assert a.size==b.size
d=ImageChops.difference(a,b)
print(json.dumps(dict(reference=ref.name,pixels=sum(v!=(0,0,0) for v in d.getdata()),bbox=d.getbbox())))`,'../snake-main','22'],{input}));
  console.log('22 diff:',diff.pixels,diff.bbox);
} finally {await browser.close()}
