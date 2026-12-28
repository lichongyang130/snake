import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:'chrome'});
const report=[];
try {
  for(const n of [13,14,15,16,17,18,19,20,21,22,23,38,41]){
    const [width,height]=n===38?[2752,1536]:n===41?[1024,572]:[1376,768];
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true});
    await page.goto('http://localhost:5174');
    await page.locator('#guest').click({timeout:10000});
    const state=await page.evaluate(async n=>{
      const load=name=>import(performance.getEntriesByType('resource').find(e=>e.name.includes(`/src/${name}.ts`)).name);
      const {player:p}=await load('progress');
      const {draw}=await load('player');
      Object.assign(p,{coins:1250,gems:n===41?550:120});
      if(n===38)Object.assign(p,{name:'Player',candy:100});
      if(n===19)p.owned.push(2,3);
      if([13,15,16,17].includes(n)){
        Object.assign(p,{playerId:10012345,runs:342,wins:128,best:12350,candy:8642,longest:186,earned:45210,combo:30});
        [34,28,43,35,28,49,22].forEach((count,i)=>{
          const date=new Date();date.setDate(date.getDate()-6+i);p.days[date.toDateString()]=count;
        });
        p.history=[12350,8420,5610,9870].map((score,i)=>({score,mode:[0,1,2,0][i],win:i===1,at:Date.now()-i*120000,seconds:90,kills:0,candy:20,combo:4}));
      }
      if(!p.save())throw Error('save failed');
      if([21,23,38,41].includes(n))document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:({21:9,23:10})[n]??n}));
      else draw(({13:0,14:1,15:2,16:3,17:3,18:1,19:5,20:1,22:7})[n]);
      return JSON.parse(JSON.stringify(p));
    },n);
    if(n===18||n===20)await page.locator(`.gardenPage [data-action=${n===18?'preview':'unlock'}][data-i="${n===18?2:4}"]`).first().tap({timeout:3000});
    await page.locator(`.gardenPage[style*="garden${n===17?16:n}.png"]`).waitFor({timeout:3000});
    await page.evaluate(async()=>{
      const image=new Image();
      image.src=getComputedStyle(document.querySelector('.gardenPage')).backgroundImage.slice(5,-2);
      await Promise.all([image.decode(),document.fonts.ready]);
    });
    await page.waitForTimeout(350);
    await page.waitForLoadState('networkidle');
    const input=await page.screenshot();
    const diff=JSON.parse(execFileSync('python3',['-c',`import sys,io,json,pathlib
from PIL import Image,ImageChops
ref,=pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(ref).convert('RGB')
assert a.size==b.size
d=ImageChops.difference(a,b)
print(json.dumps(dict(reference=ref.name,pixels=sum(v!=(0,0,0) for v in d.getdata()),bbox=d.getbbox())))`,process.env.SNAKE_REFS||'../snake-main',String(n)],{input}));
    console.log(n,diff.pixels,diff.bbox);
    report.push({n,width,height,...diff,state});
    if(n===21){
      await page.setViewportSize({width:844,height:390});
      page.on('dialog',d=>d.accept());
      await page.locator('.gardenPage [data-order="0"]').tap({timeout:3000});
      const result=await page.evaluate(async()=>{
        const {player:p}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name);
        const duplicate=p.order(0);
        p.trySkin(2);p.tick(44.99);const trial=p.active;p.tick(.01);
        return [duplicate,p.coins,p.queued,trial,p.active];
      });
      assert.deepEqual(result,[false,1230,1,2,0]);
    }
    await page.close();
  }
  writeFileSync('audit/garden.json',JSON.stringify(report,null,2));
} finally {await browser.close()}
