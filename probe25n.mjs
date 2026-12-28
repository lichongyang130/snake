import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
const pg=await b.newPage({deviceScaleFactor:1,hasTouch:true});
pg.setDefaultTimeout(9000);
const setup=async()=>{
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
  await pg.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('.clubScene,.clubScene button')].map(async el=>{
      const url=getComputedStyle(el).backgroundImage;
      if(!url.startsWith('url('))return;
      const img=new Image();img.src=url.slice(5,-2);await img.decode();
    }));
  });
  await pg.waitForTimeout(350);
  await pg.evaluate(()=>document.fonts.ready);
};
// 实验: 保留strong，删除progress + 清空text
await setup();
await pg.evaluate(()=>{document.querySelectorAll('.clubScene progress').forEach(s=>s.remove())});
await pg.waitForTimeout(200);
await pg.screenshot({path:'/tmp/u1-noprog.png'});
// 只清空 bar 按钮内容但保留 progress
await setup();
await pg.evaluate(()=>{document.querySelectorAll('.clubScene [data-part^=bar]').forEach(s=>{const pr=s.querySelector('progress');s.replaceChildren(pr)})});
await pg.waitForTimeout(200);
await pg.screenshot({path:'/tmp/u2-baronlyprog.png'});
// 只清空 track
await setup();
await pg.evaluate(()=>{const t=document.querySelector('.clubScene [data-part=track]');const pr=t.querySelector('progress');t.replaceChildren(pr)});
await pg.waitForTimeout(200);
await pg.screenshot({path:'/tmp/u3-trackonlyprog.png'});
await b.close();
