// 34/35 参考态像素验收(独立脚本, 不含交互流)
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
const browser=await chromium.launch({channel:'chrome'});
try{
  for(const [n,width,height,page] of [[34,1024,575,3],[35,1024,578,6]]){
    const context=await browser.newContext({deviceScaleFactor:1,viewport:{width,height}});
    const page2=await context.newPage();
    page2.setDefaultTimeout(5000);
    await page2.goto('http://localhost:5174');await page2.click('#guest');
    await page2.evaluate(async n=>{
      window.p=(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name)).player;
      Object.assign(p,{coins:1250,best:12350,wins:128,longest:186,earned:8420,candy:8642});
      const d=new Date();
      for(let i=1;i<=d.getDate();i++)p.days[new Date(d.getFullYear(),d.getMonth(),i).toDateString()]=2;
      p.days[d.toDateString()]=10;
      p.xp=224;p.name='Player';
      p.claims.eventEnd=new Date(Date.now()+2*864e5+14*36e5+59*6e4).toISOString();
    },n);
    await page2.evaluate(d=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:d})),page);
    await page2.evaluate(()=>document.fonts.ready);
    await page2.waitForTimeout(400);
    const shot=await page2.screenshot();
    console.log('ref',n,execFileSync('python3',['-c',`import sys,io,pathlib
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(next(pathlib.Path('../snake-main').glob(sys.argv[1]+'-*.*'))).convert('RGB')
assert a.size==b.size, (a.size,b.size)
r,g,bl=ImageChops.difference(a,b).split()
print(a.width*a.height-ImageChops.lighter(r,ImageChops.lighter(g,bl)).histogram()[0])`,String(n)],{input:shot}).toString().trim());
    await context.close();
  }
}finally{await browser.close()}
