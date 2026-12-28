import { chromium } from './node_modules/playwright/index.mjs';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5198}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1376,height:768},deviceScaleFactor:1,hasTouch:true,timezoneId:'UTC'});
  page.setDefaultTimeout(5000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({state:'hidden',timeout:15000});
  const tap=s=>page.locator(s).tap();
  const draw=i=>page.evaluate(async n=>(await import('/src/player.ts')).draw(n),i);
  for(const [frame,tab,id] of [[18,4,1],[20,6,4]]){
    await draw(tab);
    for(const skin of [id,2]){
      if(frame===20) await tap('.artStage .more button');
      if(frame===18 || skin===2) await tap(`.artStage [data-action=select][data-i="${skin}"]`);
      const hero=page.locator('.artStage :is(.room,.vault) img');
      await hero.evaluate(img=>img.decode());
      assert.equal(await hero.getAttribute('src'),`/frames/${skin===2?'skin2':skin===1?'trial1':'gold4'}.png`);
      await page.waitForLoadState('networkidle');
      await page.screenshot({path:`audit/${frame}-skin${skin}.png`,animations:'disabled'});
    }
    await tap('.artStage .back button');
  }
  const days=[1,2,3,4,5,7,8];
  const start=Date.UTC(2026,0,5,12);
  let runs=0;
  for(const [day,count] of days.entries()){
    for(let i=0;i<count;i++){
      await page.clock.setFixedTime(new Date(start+day*86400000+i*60000));
      if(!runs){await tap('#start');await tap('#mode1')}else await tap('#again');
      await page.waitForTimeout(180);
      await tap('#pause');await tap('#finishRun');
      await page.waitForFunction(n=>JSON.parse(localStorage.getItem('bloom:player3'))?.runs===n,++runs);
    }
  }
  await page.reload();await page.locator('#boot').waitFor({state:'hidden',timeout:15000});
  for(const width of [1376,390]){
    await page.setViewportSize({width,height:width===390?844:768});
    await draw(3);
    const root=page.locator(width===390?'#sheet':'#locker .artStage');
    const rows=root.locator('.goal');assert.equal(await rows.count(),30);
    const values=await root.locator('.week i').evaluateAll(nodes=>nodes.map(e=>Number(e.parentElement.firstChild.textContent)));
    assert.deepEqual(values,days);
    await rows.last().scrollIntoViewIfNeeded();
    const visible=await rows.last().evaluate(el=>new Promise(resolve=>{const observer=new IntersectionObserver(([entry])=>{observer.disconnect();resolve(entry.intersectionRatio)});observer.observe(el)}));
    assert(visible>.9);console.log(width,runs,values,visible);
    await page.screenshot({path:`audit/history-end-${width}.png`});
  }
} finally {await browser?.close();await server.close()}
