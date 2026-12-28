import {readFileSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
const lines=(file,a,b)=>readFileSync(`audit/${file}.mjs`,'utf8').split('\n').slice(a-1,b).join('\n');
const garden=(a,b)=>lines('garden',a,b);
const visual=(a,b)=>lines('garden-visual',a,b);
const browser=await chromium.launch({channel:'chrome'}), report=[];
try {
for(const id of ['13','14','15','16','16-original','17','17-original','18','19','19-locked','20','21','22','23','38','41']){
 const n=parseInt(id),original=id.endsWith('original');
 const [width,height]=n===38?[2752,1536]:n===41?[1024,572]:[1376,768];
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,timezoneId:'UTC'});
 page.setDefaultTimeout(3000);
 const row={id,width,height,dialogs:[]};report.push(row);
 page.on('dialog',d=>{row.dialogs.push(d.message());return d.accept()});
 try{
 const tap=s=>page.locator('.gardenPage '+s).first().tap();
 if(n===16||n===17){await eval(`(async()=>{${visual(13,57)}})()`)}else{
 await eval(`(async()=>{${garden(12,19).replace('n===41?550:120','120')}
 window.p=p;
 ${id==='19'?`window.transactions=[2,3].map(i=>[i,p.buy(i),p.coins,p.gems]);p.equip(0);Object.assign(p,{coins:1250,gems:120});`:''}
 ${garden(21,34)}})()`);
 if(n===18)await tap('[data-action=select][data-i="1"]');
 }
 await page.waitForLoadState('networkidle');
 await page.waitForTimeout(500);
 const frame=()=>page.locator('.gardenPage:visible').evaluateAll(es=>es.map(e=>e.getAttribute('style')));
 row.start=await frame();
 await page.screenshot({path:`audit/runB/${id}.png`});
 Object.assign(row,JSON.parse(execFileSync('python3',['-c',`import pathlib,sys,json
from PIL import Image,ImageChops
ref,=pathlib.Path('../snake-main').glob(sys.argv[1]+'-*.*')
a,b=[Image.open(f).convert('RGB') for f in [sys.argv[2],ref]]
assert a.size==b.size,(a.size,b.size)
d=ImageChops.difference(a,b)
r,g,b=d.split()
print(json.dumps(dict(reference=ref.name,pixels=a.width*a.height-ImageChops.lighter(ImageChops.lighter(r,g),b).histogram()[0],bbox=d.getbbox())))`,String(n),`audit/runB/${id}.png`],{timeout:6000})));
 const state=()=>page.evaluate(()=>{const p=window.p;return [document.querySelector('.gardenPage')?.style.backgroundImage,p?.coins,p?.gems,p?.owned,p?.skin,p?.queued,p?.remaining,window.transactions,document.querySelector('.gardenPage')?.innerText.slice(0,70)]});
 row.before=await state();
 const buttons=page.locator('.gardenPage button:visible:enabled');
 row.buttons=await buttons.evaluateAll(bs=>bs.slice(0,5).map(b=>[b.innerText,b.ariaLabel,b.dataset]));
 const s=({14:'[data-action=preview]',18:'[data-action=try]',19:id==='19'?'[data-action=equip][data-i="2"]':'[data-action=unlock]',20:'[data-action=preview]',21:'[data-order="0"]',22:'[data-action=preview]'})[n];
 if(n===20)await tap('[data-action=buy]');else if(n===22)await tap('[data-action=unlock]');else if(s)await tap(s);else await buttons.first().tap();
 row.end=await frame();
 await page.waitForTimeout(250);row.after=await state();
 }catch(e){row.error=e.message.slice(0,140)}finally{await page.close()}
 console.log(id,row.pixels,row.before?.slice(1,8),row.buttons?.[0],row.after?.slice(0,7),row.error,row.dialogs);
 writeFileSync('audit/runB/results.json',JSON.stringify(report,null,2));
}
}finally{await browser.close()}
