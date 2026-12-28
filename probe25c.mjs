import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
const pg=await b.newPage({deviceScaleFactor:1,hasTouch:true});
pg.setDefaultTimeout(9000);
await pg.goto('http://localhost:5174');
await pg.locator('#guest').click();
await pg.evaluate(async()=>{
  const {player:p}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name);
  const now=new Date(),today=now.toDateString();now.setDate(now.getDate()-1);const mon=new Date();mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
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
  const s=document.querySelector('.clubScene strong');
  const cs=getComputedStyle(s);
  const rules=[];
  for(const sh of document.styleSheets){
    let list;try{list=sh.cssRules}catch(e){continue}
    for(const r of list){
      if(r.selectorText&&r.selectorText.includes('baked'))rules.push(r.selectorText+' => '+r.style.cssText);
    }
  }
  return {selector:s.selectorText||s.tagName,cls:s.className,cs:{pos:cs.position,w:cs.width,h:cs.height,clip:cs.clip,overflow:cs.overflow,display:cs.display,whiteSpace:cs.whiteSpace},rules,
    matched:typeof s.matches==='function'?['#club .clubScene .baked','#club .clubScene strong.baked'].map(sel=>[sel,s.matches(sel)]):null};
});
console.log(JSON.stringify(info,null,1));
await b.close();
