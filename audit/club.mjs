import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import art from '../src/club-art.json' with {type:'json'};
const browser=await chromium.launch({channel:'chrome'});
const report=[];
try{
 const page=await browser.newPage({deviceScaleFactor:1,hasTouch:true});
 page.setDefaultTimeout(9000);
 const enter=async()=>{await page.goto('http://localhost:5174');await page.locator('#guest').click()};
 await enter();
 const setup=await page.evaluate(async()=>{
   const {player:p}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name);
   const now=new Date(),today=now.toDateString();now.setDate(now.getDate()-1);
   const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
   Object.assign(p,{coins:1250,onlineDay:today,online:1112,stamps:3,candy:8642,best:12350,wins:128,longest:186,earned:8420,runs:342});
   p.days[today]=3;
   Object.assign(p.claims,{sign:now.toDateString(),online1:today,keys:'3',daily:today,dailyfruit:'14',dailyscore:'5000',dailyboost:'2',starDate:today,stars:'6',weekly:mon.toDateString(),weeklywins:'7',weeklyfruit:'342',weeklyscore:'12350',weeklyteam:'3'});
   if(!p.save())throw Error('save');return p;
 });
 const open=async i=>page.evaluate(detail=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail})),i);
 const part=k=>page.locator(`.clubScene [data-part="${k}"]`);
 for(const [id,[width,height]] of Object.entries(art)){
   const n=Number(id);await page.setViewportSize({width,height});
   await open(({24:4,25:5,26:7,27:0,28:1,29:2,30:8,34:3,35:6,42:11})[n]??n);
   await page.locator(`[data-scene="${n}"]`).waitFor();
   await page.evaluate(async()=>{
     await Promise.all([...document.querySelectorAll('.clubScene,.clubScene button')].map(async el=>{
       const url=getComputedStyle(el).backgroundImage;
       if(!url.startsWith('url('))return;
       const img=new Image();img.src=url.slice(5,-2);await img.decode();
     }));
   });
   await page.waitForTimeout(350);
   await page.evaluate(()=>document.fonts.ready);
   const input=await page.screenshot();
   const diff=JSON.parse(execFileSync('python3',['-c',`import sys,json,io,pathlib
from PIL import Image,ImageChops
ref,=pathlib.Path(sys.argv[1]).glob(sys.argv[2]+'-*.*')
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(ref).convert('RGB')
assert a.size==b.size
d=ImageChops.difference(a,b)
r,g,b=d.split()
print(json.dumps([a.width*a.height-ImageChops.lighter(r,ImageChops.lighter(g,b)).histogram()[0],d.getbbox()]))`,process.env.SNAKE_REFS||'../snake-main',id],{input}));
   console.log(n,...diff);report.push({n,width,height,pixels:diff[0],bbox:diff[1]});
   if(n===30){await part(1).click();await page.locator('[data-scene="31"]').waitFor()}
 }
 writeFileSync('audit/club.json',JSON.stringify({setup,report},null,2));
 await page.setViewportSize({width:844,height:390});await open(0);
 const coins=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')).coins);
 await part('sign').tap();assert.equal(await coins(),1450);assert(await part('sign').isDisabled());
 await enter();await open(0);assert(await part('sign').isDisabled());assert.equal(await coins(),1450);
 await open(1);await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('quota')}});
 await part(1).tap();assert(await part(1).isEnabled());assert.equal(await coins(),1450);
 await enter();await open(1);await part(1).tap();assert.equal(await coins(),1550);assert(await part(1).isDisabled());
 console.log('desktop tabs, mobile sign, reload, duplicate and storage failure passed');
}finally{await browser.close()}
