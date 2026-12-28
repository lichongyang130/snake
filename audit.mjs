import {createServer} from 'vite';
import {chromium} from './node_modules/playwright/index.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5194}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({channel:'chrome'});
  for(const [width,height] of [[1376,768],[390,844]]) {
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:width===390});
    page.setDefaultTimeout(3500);
    await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'});
    await page.evaluate(async()=>{const main=await import('/src/main.ts');if(!document.querySelector('#locker').onclick) main.ready()});
    for(const n of [16,17,18,19,20,21,22,23]) {
      await page.evaluate(async n=>{
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        if(n===21||n===23) document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:n===21?9:10}));
        else (await import('/src/player.ts')).draw([3,3,4,5,6,9,1][n-16]);
      },n);
      const dialog=page.locator(`dialog[open][data-frame="${n===17?16:n}"]`);
      await dialog.waitFor({timeout:2000});
      await page.waitForLoadState('networkidle');
      if(await page.evaluate(()=>devicePixelRatio)!==1) throw Error('DPR');
      if(n===23 && await dialog.locator('button:visible:disabled').count()!==6) throw Error('payment');
      await page.screenshot({path:`audit/${width===390?'mobile-':''}${n}.png`,animations:'disabled'});
      console.log(width,n,await dialog.evaluate(d=>d.scrollWidth-d.clientWidth));
      if(width===390){
        const [selector,target]=n===21?['[data-page="10"]',23]:n===23?['[data-skins]',22]:n===22?['[data-action="preview"]',18]:['[data-action="tab"][data-i="1"]',22];
        await dialog.locator(selector).first().tap({timeout:2500});
        await page.locator(`dialog[open][data-frame="${target}"]`).waitFor({timeout:1500});
        console.log('tap OK',n,target);
      }
    }
    if(width===1376){
      page.setDefaultTimeout(3000);
      await page.evaluate(async()=>{
        const {player}=await import('/src/progress.ts');
        Object.assign(player,{coins:5000,gems:800,owned:[0,1,2],skin:2,queued:2,runs:37,wins:15});
        player.save();
      });
      await page.reload({waitUntil:'networkidle'});
      await page.evaluate(async()=>{const m=await import('/src/main.ts');if(!document.querySelector('#locker').onclick)m.ready();(await import('/src/player.ts')).draw(5)});
      await page.locator('.artStage [data-action="equip"][data-i="1"]').tap();
      await page.locator('dialog[open] .artStage summary').tap();
      await page.locator('dialog[open] .artStage [data-action="store"]').tap();
      const active=page.locator('dialog[open] .artStage');
      if(!await active.locator('[data-order="1"]').isDisabled()) throw Error('queued');
      await active.locator('[data-order="0"]').tap();
      await page.screenshot({path:'audit/owned.png'});
      const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')));
      if(state.skin!==1||state.coins!==4980||state.queued!==3) throw Error(JSON.stringify(state));
      console.log('save OK',state.skin,state.coins,state.queued);
    }else{
      await page.evaluate(async()=>{const {player}=await import('/src/progress.ts');player.coins=500;player.save();(await import('/src/player.ts')).draw(1)});
      const tap=selector=>page.locator('dialog[open] '+selector+':visible').first().tap();
      await tap('[data-action="store"][data-i="9"]');
      await tap('[data-order="0"]');
      await tap('[data-skins]');
      await tap('[data-action="unlock"][data-i="2"]');
      await tap('[data-action="buy"]');
      await tap('[data-action="tab"][data-i="1"]');
      await tap('[data-action="preview"][data-i="3"]');
      await tap('[data-action="try"]');
      const s=await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')));
      console.log('mobile',s.coins,s.skin,s.trial,s.remaining,s.queued);
      if(s.coins!==330||s.skin!==2||s.trial!==3||!(s.remaining>0)) throw Error('mobile purchase/trial');
    }
    await page.close();
  }
} finally {await browser?.close();await server.close()}
