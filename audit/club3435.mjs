import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import art from '../src/club-art.json' with {type:'json'};
const browser=await chromium.launch({channel:'chrome'});
try{for(const ref of [false,true]){
  const page=await browser.newPage({deviceScaleFactor:1});
  page.setDefaultTimeout(3000);
  page.on('dialog',d=>d.accept());
  await page.goto('http://localhost:5174');await page.click('#guest');
  await page.evaluate(async ref=>{
    window.p=(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name)).player;
    if(ref){Object.assign(p,{coins:1250,best:12350,runs:342,wins:128,longest:186,earned:8420,candy:8642});(function(){const n=new Date();for(let i=1;i<=n.getDate();i++)p.days[new Date(n.getFullYear(),n.getMonth(),i).toDateString()]=2;p.days[n.toDateString()]=10})(),p.claims.eventEnd=new Date(Date.now()+2*864e5+14*36e5+59*6e4).toISOString()}
  },ref);
  const open=detail=>page.evaluate(detail=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail})),detail);
  const part=k=>page.locator(`.clubScene [data-part="${k}"]`);
  const frame=()=>page.getAttribute('#club','data-frame');
  for(const n of [30,31,32,34,35]){
    const [width,height]=art[n];await page.setViewportSize({width,height});await open(({30:8,34:3,35:6})[n]??n);
    await page.waitForLoadState('networkidle');await page.evaluate(()=>document.fonts.ready);
    console.log(ref?'ref':'guest',n,width,height,execFileSync('python3',['-c',`import sys,io,pathlib
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(next(pathlib.Path('../snake-main').glob(sys.argv[1]+'-*.*'))).convert('RGB')
assert a.size==b.size
r,g,b=ImageChops.difference(a,b).split()
print(a.width*a.height-ImageChops.lighter(r,ImageChops.lighter(g,b)).histogram()[0])`,String(n)],{input:await page.screenshot({fullPage:true})}).toString().trim());
  }
  await part('rewards').click();console.log('rank',await frame());await part('back').click();console.log('back',await frame());
  assert.equal(await frame(),'35');
  await part('rewards').click();assert.equal(await frame(),'32');
  await part(1).click();assert.equal(await frame(),'31');await part('back').click();assert.equal(await frame(),'35');
  await open(32);await part('back').click();assert.equal(await frame(),'0');
  await open(3);assert(await part(0).isDisabled());
  await page.evaluate(()=>p.days[new Date().toDateString()]=10);
  for(const [id,k] of [[3,1],[3,0],[6,0]]){
    await open(id);console.log(await part(k).getAttribute('aria-label'));await part(k).click();await open(id);assert(await part(k).isDisabled());
  }
  await page.close();
}}finally{await browser.close()}
