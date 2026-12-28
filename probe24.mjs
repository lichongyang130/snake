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
await pg.setViewportSize({width:1280,height:720});
await pg.evaluate(()=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:4})));
await pg.locator('[data-scene="24"]').waitFor();
await pg.waitForTimeout(500);
const info=await pg.evaluate(()=>{
  const d=document.querySelector('#club');
  const btn=d.querySelector('[data-part=clock]');
  const cs=getComputedStyle(btn);const r=btn.getBoundingClientRect();
  const t=btn.querySelector('time');const tcs=t?getComputedStyle(t):null;
  return {rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
    btn:{cls:btn.className,bg:cs.backgroundImage,disabled:btn.disabled},
    time:{cls:t?.className,display:tcs?.display,vis:tcs?.visibility,fontSize:tcs?.fontSize,color:tcs?.color,text:t?.textContent,
      rect:t?(()=>{const q=t.getBoundingClientRect();return {x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),h:Math.round(q.height)}})():null},
    strongs:[...btn.querySelectorAll('strong')].map(s=>{const q=s.getBoundingClientRect();const c=getComputedStyle(s);return {text:s.textContent,cls:s.className,clip:c.clip,rect:{x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),h:Math.round(q.height)}}})};
});
console.log(JSON.stringify(info,null,1));
await pg.screenshot({path:'/tmp/scene24.png'});
await b.close();
