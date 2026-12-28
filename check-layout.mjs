import {chromium} from './node_modules/playwright/index.mjs';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5199}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({channel:'chrome'});
  const page=await browser.newPage({hasTouch:true});
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({state:'hidden',timeout:15000});
  for(const [width,height] of [[360,800],[844,390],[1300,740],[1375,768],[1376,767],[1376,768]]){
    await page.setViewportSize({width,height});
    for(const n of [16,18,19,20,21,22,23]){
      const result=await page.evaluate(async n=>{
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        if(n===21||n===23) document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:n===21?9:10}));
        else (await import('/src/player.ts')).draw(({16:3,18:4,19:5,20:6,22:1})[n]);
        const d=document.querySelector('dialog[open]');
        await Promise.all([...d.querySelectorAll('img')].filter(e=>e.offsetWidth).map(e=>e.decode()));
        return [d.scrollWidth-d.clientWidth,d.querySelector('.artStage').offsetWidth>0];
      },n);
      assert.deepEqual(result,[0,width>=1376&&height>=768],`${width}x${height} ${n}: ${result}`);
    }
    console.log(width,height,'OK');
  }
} finally {await browser?.close();await server.close()}
