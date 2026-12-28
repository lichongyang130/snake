import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({deviceScaleFactor:1});
  await page.goto('http://localhost:5174');
  const out=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=14;c.height=17;
    const ctx=c.getContext('2d');
    const res=[];
    for(const font of ['Arial Rounded MT Bold','Arial','system-ui','Verdana'])for(const size of [18,19,20])for(const y of [14,15,16]){
      ctx.clearRect(0,0,14,17);
      ctx.font=`700 ${size}px ${font}`;
      ctx.fillStyle='#704420';
      ctx.fillText('0',0,y);
      res.push({font,size,y,url:c.toDataURL()});
    }
    return res;
  });
  out.forEach((o,i)=>fs.writeFileSync(`/tmp/34-0-${i}.png`,Buffer.from(o.url.split(',')[1],'base64')));
  console.log(out.map((o,i)=>`${i}: ${o.font} ${o.size} y${o.y}`).join('\n'));
}finally{await browser.close()}
