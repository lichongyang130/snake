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
    Object.assign(p,{coins:1250,gems:120,playerId:10012345,runs:342,wins:128,best:12350,candy:8642,longest:186,earned:45210,combo:30});
    [34,28,43,35,28,49,22].forEach((count,i)=>{
      const date=new Date();date.setDate(date.getDate()-6+i);p.days[date.toDateString()]=count;
    });
    p.history=[12350,8420,5610,9870].map((score,i)=>({score,mode:[0,1,2,0][i],win:i===1,at:Date.now()-i*120000,seconds:90,kills:0,candy:20,combo:4}));
    if(!p.save())throw Error('save failed');
    draw(0);
  });
  await page.locator('.gardenPage[style*="garden13.png"]').waitFor({timeout:3000});
  await page.evaluate(async()=>{
    const image=new Image();
    image.src=getComputedStyle(document.querySelector('.gardenPage')).backgroundImage.slice(5,-2);
    await Promise.all([image.decode(),document.fonts.ready]);
  });
  await page.waitForTimeout(350);
  await page.waitForLoadState('networkidle');
  const input=await page.screenshot();
  writeFileSync('audit/13-current.png',input);
  const diff=JSON.parse(execFileSync('python3',['-c',`import sys,io,json,pathlib
from PIL import Image,ImageChops
ref,=pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(ref).convert('RGB')
assert a.size==b.size
d=ImageChops.difference(a,b)
print(json.dumps(dict(reference=ref.name,pixels=sum(v!=(0,0,0) for v in d.getdata()),bbox=d.getbbox())))`,'../snake-main','13'],{input}));
  console.log('13 diff:',diff.pixels,diff.bbox);
} finally {await browser.close()}
