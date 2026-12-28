import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
const pg=await b.newPage({deviceScaleFactor:1,hasTouch:true});
pg.setDefaultTimeout(9000);
await pg.goto('http://localhost:5174');
await pg.locator('#guest').click();
await pg.evaluate(async()=>{
  const {player:p}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name);
  const now=new Date(),today=now.toDateString();now.setDate(now.getDate()-1);
  const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  Object.assign(p,{coins:1250,onlineDay:today,online:1112,stamps:3,candy:8642,best:12350,wins:128,longest:186,earned:8420,runs:342});
  p.days[today]=3;
  Object.assign(p.claims,{sign:now.toDateString(),online1:today,keys:'3',daily:today,dailyfruit:'14',dailyscore:'5000',dailyboost:'2',starDate:today,stars:'6',weekly:mon.toDateString(),weeklywins:'7',weeklyfruit:'342',weeklyscore:'12350',weeklyteam:'3'});
  if(!p.save())throw Error('save');return p;
});
await pg.setViewportSize({width:1376,height:768});
await pg.evaluate(()=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:5})));
await pg.locator('[data-scene="25"]').waitFor();
await pg.waitForTimeout(500);
// 只移除所有 strong，保留 progress
await pg.evaluate(()=>{document.querySelectorAll('.clubScene strong').forEach(s=>s.remove())});
await pg.waitForTimeout(300);
await pg.screenshot({path:'/tmp/noremove.png'});
// 只移除 progress，保留 strong
await pg.reload();await pg.locator('#guest').click();
await pg.evaluate(async()=>{
  const {player:p}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name);
  const now=new Date(),today=now.toDateString();now.setDate(now.getDate()-1);
  const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  Object.assign(p,{coins:1250,onlineDay:today,online:1112,stamps:3,candy:8642,best:12350,wins:128,longest:186,earned:8420,runs:342});
  p.days[today]=3;
  Object.assign(p.claims,{sign:now.toDateString(),online1:today,keys:'3',daily:today,dailyfruit:'14',dailyscore:'5000',dailyboost:'2',starDate:today,stars:'6',weekly:mon.toDateString(),weeklywins:'7',weeklyfruit:'342',weeklyscore:'12350',weeklyteam:'3'});
  if(!p.save())throw Error('save');return p;
});
await pg.setViewportSize({width:1376,height:768});
await pg.evaluate(()=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:5})));
await pg.locator('[data-scene="25"]').waitFor();
await pg.waitForTimeout(500);
await pg.evaluate(()=>{document.querySelectorAll('.clubScene progress').forEach(s=>s.remove())});
await pg.waitForTimeout(300);
await pg.screenshot({path:'/tmp/noprogress2.png'});
await b.close();
