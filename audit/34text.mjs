// 用 node-canvas 不一定有。改用浏览器 canvas 对比字体渲染。
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({deviceScaleFactor:1});
  await page.goto('http://localhost:5174');
  // 渲染多种字体/尺寸，找与印刷最接近的
  const out=await page.evaluate(async()=>{
    const W=166,H=26;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const ctx=c.getContext('2d');
    // 参考图掩码
    const ref=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src='/audit/34-event-text-mask.png'});
    const variants=[];
    for(const font of ['system-ui','Arial','Helvetica','sans-serif','Verdana','Tahoma','Trebuchet MS']){
      for(const size of [19,20,21,22]){
        for(const weight of [600,700,800]){
          ctx.clearRect(0,0,W,H);
          ctx.font=`${weight} ${size}px ${font}`;
          ctx.fillStyle='#461906';
          ctx.textBaseline='alphabetic';
          ctx.fillText('ENDS IN 2D 14H',11,19);
          const data=ctx.getImageData(0,0,W,H).data;
          // 与掩码逐像素比较
          const rctx=document.createElement('canvas').getContext('2d');
          rctx.canvas.width=W;rctx.canvas.height=H;
          rctx.drawImage(ref,0,0);
          const rd=rctx.getImageData(0,0,W,H).data;
          let hit=0,tot=0,fa=0;
          for(let i=0;i<data.length;i+=4){
            const a=data[i+3]>128, b=rd[i+3]>128;
            if(b)tot++;
            if(a&&b)hit++;
            if(a&&!b)fa++;
          }
          variants.push({font,size,weight,hit,tot,fa,score:hit/tot-fa/1000});
        }
      }
    }
    variants.sort((a,b)=>b.score-a.score);
    return variants.slice(0,8);
  });
  console.log(out);
} finally {await browser.close()}
