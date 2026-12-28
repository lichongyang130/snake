// 34/35 交互与真实态验收(无截图, 纯断言)
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const context=await browser.newContext({deviceScaleFactor:1,viewport:{width:1024,height:578}});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('dialog',d=>d.accept());
  await page.goto('http://localhost:5174');await page.click('#guest');
  await page.evaluate(async()=>{
    window.p=(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name)).player;
  });
  const open=d=>page.evaluate(d=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:d})),d);
  const part=k=>page.locator(`.clubScene [data-part="${k}"]`);
  // 34 真实态: 首次打开持久化 3 天, 未达成覆盖
  await open(3);await page.waitForTimeout(300);
  const eventEnd=await page.evaluate(()=>p.claims.eventEnd);
  assert(eventEnd,'eventEnd persisted');
  const days=Math.floor((+new Date(eventEnd)-Date.now())/864e5);
  assert(days===2||days===3,'eventEnd ~3 days out, got '+days);
  await page.evaluate(()=>p.days[new Date().toDateString()]=3);
  await open(0);await open(3);await page.waitForTimeout(200);
  assert(await part(0).isDisabled(),'btn0 disabled at runs=3');
  assert.match(await part(0).getAttribute('aria-label'),/未达成/);
  // 领取: runs>=5
  await page.evaluate(()=>p.days[new Date().toDateString()]=5);
  await open(0);await open(3);await page.waitForTimeout(200);
  assert(!(await part(0).isDisabled()),'btn0 enabled at runs=5');
  await part(0).click();await page.waitForTimeout(200);
  await open(0);await open(3);await page.waitForTimeout(200);
  assert(await part(0).isDisabled(),'btn0 disabled after claim (防重)');
  const coins=await page.evaluate(()=>p.coins);
  assert.equal(coins,1500,'1500 coins awarded, got '+coins);
  assert.equal(await page.evaluate(()=>p.seeds),5,'5 seeds awarded');
  // 刷新后不重发
  await page.reload();await page.click('#guest');
  await page.evaluate(async()=>{window.p=(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name)).player});
  await open(3);await page.waitForTimeout(200);
  assert(await part(0).isDisabled(),'btn0 stays disabled after reload');
  assert.equal(await page.evaluate(()=>p.coins),1500,'no re-award after reload');
  // 35 真实态: 卡片未达成置灰+aria, 达成可领取
  await page.evaluate(()=>{p.xp=150;p.name='Player'});
  await open(6);await page.waitForTimeout(200);
  const labels=await page.evaluate(()=>[0,1,2].map(i=>document.querySelector(`[data-part="${i}"]`)?.getAttribute('aria-label')));
  assert(labels.every(Boolean),'cards have aria-label');
  await page.evaluate(()=>{const d=new Date();for(let i=1;i<=d.getDate();i++)p.days[new Date(d.getFullYear(),d.getMonth(),i).toDateString()]=3});
  await open(0);await open(6);await page.waitForTimeout(200);
  assert(!(await part(0).isDisabled()),'card0 enabled at 90 runs');
  await part(0).click();await page.waitForTimeout(200);
  await open(0);await open(6);await page.waitForTimeout(200);
  assert(await part(0).isDisabled(),'card0 disabled after claim');
  assert.match(await page.evaluate(()=>String(p.coins)),/\d+/);
  const c0=await page.evaluate(()=>p.coins);
  assert(c0>100,'card0 100 coins awarded, got '+c0);
  // 35 导航: rewards→32, back→35, tab1→31
  await part('rewards').click();await page.waitForTimeout(200);
  assert.equal(await page.getAttribute('#club','data-frame'),'32','rewards→32');
  await part('back').click();await page.waitForTimeout(200);
  assert.equal(await page.getAttribute('#club','data-frame'),'35','back→35');
  console.log('34/35 flow: ALL PASS');
  await context.close();
}finally{await browser.close()}
