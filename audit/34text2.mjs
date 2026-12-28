// 更细匹配：扫描字体家族/尺寸/字间距/基线
import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({deviceScaleFactor:1});
  await page.goto('http://localhost:5174');
  const out=await page.evaluate(async()=>{
    const W=166,H=26;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const ctx=c.getContext('2d');
    const ref=new Image();await new Promise(r=>{ref.onload=r;ref.src='/audit/34-event-text-mask.png'});
    const rc=document.createElement('canvas');rc.width=W;rc.height=H;
    const rctx=rc.getContext('2d');rctx.drawImage(ref,0,0);
    const rd=rctx.getImageData(0,0,W,H).data;
    const res=[];
    const fonts=['Trebuchet MS','Verdana','Tahoma','Arial','Helvetica Neue','DejaVu Sans','Liberation Sans','Noto Sans','PingFang SC','sans-serif'];
    for(const font of fonts)for(const size of [19,19.5,20,20.5,21,21.5,22])for(const ls of [-0.5,0,0.5,1])for(const y of [17,18,19,20]){
      ctx.clearRect(0,0,W,H);
      ctx.font=`600 ${size}px ${font}`;
      ctx.fillStyle='#461906';
      if(ls)ctx.letterSpacing=ls+'px';
      ctx.fillText('ENDS IN 2D 14H',11,y);
      const data=ctx.getImageData(0,0,W,H).data;
      let hit=0,tot=0,fa=0;
      for(let i=0;i<data.length;i+=4){
        const a=data[i+3]>128,b=rd[i+3]>128;
        if(b)tot++;if(a&&b)hit++;if(a&&!b)fa++;
      }
      res.push({font,size,ls,y,hit,tot,fa,j:hit/(tot+fa)});
    }
    res.sort((a,b)=>b.j-a.j);
    return res.slice(0,6);
  });
  console.log(JSON.stringify(out,null,1));
}finally{await browser.close()}
