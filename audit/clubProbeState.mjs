import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({deviceScaleFactor:1});
  await page.goto('http://localhost:5174'); await page.click('#guest');
  await page.evaluate(async()=>{window.p=(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/progress.ts')).name)).player;
    Object.assign(p,{coins:1250,best:12350,runs:342,wins:128,longest:186,earned:8420,candy:8642}); p.days[new Date().toDateString()]=3;});
  const open=detail=>page.evaluate(detail=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail})),detail);
  for(const [n,w,h,d] of [[34,1024,575,3],[35,1024,578,6]]){
    await page.setViewportSize({width:w,height:h}); await open(d);
    await page.waitForLoadState('networkidle');
    const info=await page.evaluate(()=>[...document.querySelectorAll('.clubScene button[data-part]')].map(b=>{const cs=getComputedStyle(b);return {part:b.dataset.part,cls:b.className,disabled:b.disabled,label:b.getAttribute('aria-label'),text:b.innerText.trim(),bg:cs.backgroundImage.slice(0,50),border:cs.border,shadow:cs.boxShadow.slice(0,60)}}));
    console.log('PAGE',n); console.table(info);
  }
}finally{await browser.close()}
