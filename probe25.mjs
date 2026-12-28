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
const info=await pg.evaluate(()=>{
  const btn=document.querySelector('[data-scene="25"] [data-part=bar0]');
  const pr=btn.querySelector('progress');
  const cs=getComputedStyle(pr);
  const st=getComputedStyle(btn);
  return {btn:{bg:st.background.slice(0,120),color:st.color,backgroundColor:st.backgroundColor},
    progress:{display:cs.display,pos:cs.position,inset:[cs.top,cs.right,cs.bottom,cs.left],w:cs.width,h:cs.height,
      appearance:cs.appearance,accent:cs.accentColor,bg:cs.backgroundColor,bgImage:cs.backgroundImage.slice(0,80),
      barBg:getComputedStyle(pr,'::-webkit-progress-bar').background,
      valBg:getComputedStyle(pr,'::-webkit-progress-value').background.slice(0,80),
      rect:(()=>{const r=pr.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)})()}};
});
console.log(JSON.stringify(info,null,1));
await b.close();
