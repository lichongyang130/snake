import {chromium} from './node_modules/playwright/index.mjs';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5197}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({channel:'chrome'});
  const page=await browser.newPage({viewport:{width:1376,height:768},hasTouch:true});
  page.setDefaultTimeout(4000);
  await page.goto(server.resolvedUrls.local[0],{waitUntil:'networkidle'});
  await page.locator('#boot').waitFor({state:'hidden',timeout:15000});
  await page.locator('#start').tap();
  await page.locator('#mode1').tap();
  await page.waitForTimeout(1600);
  await page.locator('#pause').tap();
  await page.locator('#finishRun').tap();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bloom:player3'))?.history?.length>0);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#boot').waitFor({state:'hidden',timeout:15000});
  for(const [width,height] of [[1376,768],[390,844]]){
    await page.setViewportSize({width,height});
    const draw=n=>page.evaluate(async i=>{
      (await import('/src/player.ts')).draw(i);
    },n);
    await draw(3);
    const root=page.locator(width===1376?'#locker .artStage':'#sheet');
    const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')));
    assert.equal(await root.locator('.goal').count(),state.history.length);
    assert.equal(await root.locator('.goal b').first().textContent(),String(state.history[0].score));
    const bars=await root.locator('.week i').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().height));
    assert.equal(bars.length,7);
    assert(bars[6]>bars[0]);
    await page.screenshot({path:`audit/history-${width}.png`});
    await draw(4);
    for(const i of [3,6,2]){
      await root.locator(`[data-action=select][data-i="${i}"]`).tap();
      const img=root.locator(width===1376?'.room img':'article .sample img');
      await img.evaluate(e=>e.decode());
      assert.equal(await img.getAttribute('src'),`/frames/skin${i}.png`);
    }
    await draw(5);
    const id=state.skin===0?1:0;
    await root.locator(`[data-action=equip][data-i="${id}"]`).tap();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bloom:player3')).skin),id);
    if(width===1376) assert.equal(await root.locator('.wardrobe img').getAttribute('src'),`/frames/skin${id}.png`);
    console.log(width,state.history.length,state.history[0].score,bars,id);
  }
} finally {await browser?.close();await server.close()}
