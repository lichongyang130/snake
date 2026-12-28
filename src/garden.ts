import {player as p,skins,prices,currency,titleNames,boosts,TRIAL_SECONDS,trialTime} from './progress.ts';
import {labels} from './battle.ts';
import './garden.css';

export function gardenPage(dialog:HTMLDialogElement,n:number,selected:number) {
  if(n===17)n=16;
  const root=document.createElement('section');
  const shop=dialog.id==='club';
  root.className='gardenPage';
  root.setAttribute('aria-label',shop?n===21?'Item Shop':n===23?'Recharge':'Garden Shop':dialog.querySelector('#pageName')!.textContent!);
  root.style.setProperty('--image',`url('/garden${n}.png')`);
  if(n===41) root.style.aspectRatio='1024/572';
  dialog.append(root);
  // Coordinates use the 1376 x 768 artwork grid, including the scaled shop.
  function part(x:number,y:number,w:number,h:number,label:string,action='',i=0) {
    const node=document.createElement(action?'button':'span');
    node.style.cssText=`--x:${x};--y:${y};--w:${w};--h:${h}`;
    if(n===41){
      const left=Math.round(x*1024/1376), top=Math.round(y*572/768);
      const width=Math.round((x+w)*1024/1376)-left,height=Math.round((y+h)*572/768)-top;
      node.style.cssText=`left:${left/10.24}%;top:${top/5.72}%;width:${width/10.24}%;height:${height/5.72}%;--crop:${left*100/(1024-width)}% ${top*100/(572-height)}% / ${102400/width}% ${57200/height}%`;
    }
    node.setAttribute('aria-label',label);
    if(action==='page') node.dataset.page=String(i);
    else if(action){node.dataset.action=action;node.dataset.i=String(i)}
    root.append(node);
    return node;
  }
  const fmt=(v:number)=>v.toLocaleString('en-US');
  function value(x:number,y:number,w:number,h:number,text:string,printed:string) {
    const node=part(x,y,w,h,text);
    if(text!==printed){
      node.textContent=text;
      if(n===21&&y===53)node.style.fontSize=`${Math.min(31,w/(text.length*.64))/13.76}cqw`;
    }
    return node;
  }
  part(12,12,168,98,'Back',shop?'page':'exit',-1);
  const price=(i:number)=>`${prices[i]} ${currency(i)}`;
  if(n>=21&&n<=23){
    if(n!==23)part(1000,17,364,95,'Recharge',shop?'page':'store',10);
    if(n===21){
      value(1049,53,88,37,fmt(p.coins),'1,250').className='wallet';
      value(1261,53,64,37,fmt(p.gems),'120').className='wallet';
    }else{
      value(1024,44,126,49,fmt(p.coins),'1,250').className='balance';
      value(1245,42,94,49,fmt(p.gems),'120').className='balance';
    }
    if(n===21)part(205,140,289,545,'Skin Shop','skins').dataset.skins='';
    const packages=['1,000 Coins','5,500 Coins','12,000 Coins','80 Gems','500 Gems','1,280 Gems'];
    for(let j=0;j<6;j++){
      const col=j%3,row=Math.floor(j/3);
      if(n===21){
        const x=514+col*276,y=142+row*292;
        const product=boosts[j];
        const card=part(x,y,265,287,`${product.name} · ${product.price} ${product.currency}`,'item',j);
        card.dataset.order=String(j);
        const width=[178,178,212,196,206,230][j];
        const printed=['Speed Boost','Magnet','Shield','Double Coins','Time Freeze','Lucky Star'][j];
        const name=value(x+131-width/2,row?629:341,width,28,product.name,printed);
        name.className='boostName';
        if(name.textContent) name.style.backgroundImage=`url(/garden-art/item${j}.png)`;
        const changed=product.currency!==([3,5].includes(j)?'gems':'coins');
        const cost=value(x+(changed?15:60+col*2),row?681:395,changed?108:60,28,changed?`${product.currency==='coins'?'●':'◆'} ${product.price}`:String(product.price),['100','250','300','20','180','15'][j]);
        cost.className='boostCost';
        if(cost.textContent) cost.style.backgroundImage=`url(/garden-art/cost${j}.png)`;
        if(p.queued & (1<<j)){
          (card as HTMLButtonElement).disabled=true;
          value(x+139,y+236,109,45,'Ready','');
        }
      }else if(n===22){
        const i=[1,2,3,4,5,7][j],owned=p.owned.includes(i);
        const x=679+col*223,y=139+row*305;
        part(x,y,211,300,`${skins[i]} · ${owned?'Equip':price(i)}`,owned?'equip':'unlock',i);
        value(x+32,y+194,147,38,owned?'Owned':price(i),`${[300,500,500,100,200,800][j]} ${currency(i)}`);
        if(owned)value(x+32,y+240,147,44,p.skin===i?'Equipped':'Equip','');
      }else{
        const name=`${packages[j]} · $${['0.99','4.99','9.99'][col]}`;
        part(508+col*271,134+row*296,260,284,name,'package',j).onclick=()=>alert(`${name} · 支付服务尚未开放，未扣款。`);
      }
    }
    return;
  }
  if(n===38||n===41){
    value(1176,45,113,41,fmt(p.coins),'1,250');
    if(n===41)value(1215,113,104,41,fmt(p.gems),'550');
    else {
      value(145,42,149,40,p.name,'Player');
      value(153,85,97,34,`Lv. ${p.level}`,'Lv. 3');
    }
    part(1290,25,78,80,'Recharge','page',10);
    const tabs=['Coins','Bundles','Membership'];
    const offers=['Watch Ad','Starter Pack','Bloom Club','100 Coins','100 Coins','200 Coins','Subscribe'];
    const cards=offers.slice(0,n===38?3:7).map((name,i)=>{
      const box=n===38?[273+320*i,269,312,405]:i<3?[198+326*i,228,320,263]:[250+(i-3)*218,503,216,212];
      const card=part(box[0],box[1],box[2],box[3],name,'offer');
      card.onclick=()=>alert(['广告','支付','订阅'][i===0?0:i===2||i===6?2:1]+'服务尚未开放，未扣款。');
      return card;
    });
    const buttons=tabs.map((label,i)=>part(300+i*(n===38?276:258),n===38?168:130,255,78,label,'category',i));
    function show(i:number){
      buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.textContent=i?tabs[j]:''});
      cards.forEach((card,j)=>{card.hidden=i===1?j!==1:i===2?j!==2&&j!==6:false});
      root.classList.toggle('filtered',i!==0);
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));
    show(0);
    return;
  }
  const tab=(x:number,y:number,w:number,h:number,label:string,i:number)=>part(x,y,w,h,label,'tab',i);
  if(n===13){
    part(130,166,350,293,'Edit avatar','edit');
    const name=part(142,463,334,58,p.name,'edit');
    if(p.name!=='Player One')name.textContent=p.name;
    const levelWidth=Math.max(20,String(p.level).length*16);
    value(Math.max(315,331-levelWidth/2),523,levelWidth,30,String(p.level),'3').className='profileLevel';
    value(182,562,263,48,`ID: ${p.playerId}`,'ID: 10012345');
    if(p.avatar)name.previousElementSibling!.innerHTML=`<img alt="" src="/player/${p.avatar}.webp">`;
    tab(505,115,394,332,'Skins',1);
    const title=tab(505,453,394,253,'Titles',2);
    if(p.title)title.textContent=titleNames[p.title]+' · Titles';
    tab(930,115,420,593,'Battle Records',3);
    [p.runs,p.wins,p.best,p.candy,p.longest].forEach((v,i)=>value(1175,220+i*100,145,55,fmt(v),['342','128','12,350','8,642','186'][i]));
  }
  if(n===14||n===20){
    value(1024,44,126,49,fmt(p.coins),'1,250');
    value(1245,42,94,49,fmt(p.gems),'120');
  }
  if(n===14||n===19){
    const current=tab(100,135,n===14?600:700,601,'Owned skins',5);
    if(p.skin)current.innerHTML=`<img alt="${skins[p.skin]}" src="/frames/skin${p.skin}.png">${skins[p.skin]}`;
    const extra=p.owned.filter(i=>i>=4);
    const ids=n===14?[0,1,2,3,4,5]:[0,1,2,3].map(i=>p.owned.includes(i)?i:extra.shift()??-1);
    ids.forEach((i,j)=>{
      if(i<0){
        const lock=part(894+j%2*237,330+Math.floor(j/2)*286,128,52,`${skins[j]} locked`,'unlock',j);
        lock.className='emptySlot';
        return;
      }
      const owned=p.owned.includes(i), equipped=i===p.skin&&!p.remaining;
      const action=owned?'equip':n===14&&i<3?'preview':'unlock';
      const text=equipped?'Equipped':owned?'Equip':action==='preview'?'Try':price(i);
      const card=n===14?part(738+j%3*207,115+Math.floor(j/3)*314,204,309,`${skins[i]} ${text}`,action,i):part(842+j%2*237,128+Math.floor(j/2)*286,232,278,`${skins[i]} ${text}`,action,i);
      if(n===19){
        card.className='ownedCard';
        card.setAttribute('aria-pressed',String(equipped));
      }
      if(n===19&&i===j){
        if(equipped!==(j===0)){
          const state=part(894+j%2*237,330+Math.floor(j/2)*286,128,52,text);
          state.className=equipped?'equippedState':'equipState';
          state.textContent=text;
        }
      }
      else if(n===14&&i===1&&owned)value(992,367,107,40,text,'');
      else if(i!==j||equipped!==(j===0)||owned!==(n===19||j===0))card.innerHTML=`<img alt="" src="/frames/skin${i}.png">${skins[i]} · ${text}`;
      if(equipped){card.dataset.action='tab';card.dataset.i='5'}
    });
    if(n===14){
      const first=skins.findIndex((_,i)=>!p.owned.includes(i));
      if(first>=0)part(454,653,219,88,'Try skin','preview',first);
      else tab(454,653,219,88,'Owned skins',5).textContent='Owned skins';
    }
    if(n===19&&p.owned.length>4)part(845,699,455,50,'All owned skins','edit').textContent='All owned skins';
  }
  if(n===15){
    const active=part(90,155,460,525,titleNames[p.title]);
    if(p.title)active.textContent=titleNames[p.title];
    p.goals.forEach(([v,max,condition],i)=>{
      const state=i===p.title?'Equipped':v>=max?'Equip':'Locked';
      const row=part(717,153+94*i,580,93,`${titleNames[i]} ${condition} ${state}`,'title',i);
      if(state!==['Equipped','Equip','Equip','Equip','Locked','Locked'][i])value(1090,175+94*i,173,55,state,'');
      if(i===2){
        const requirement=part(859,395,165,28,condition);
        requirement.className='comboRequirement';
        if(condition!=='Reach a 30× combo')requirement.textContent=condition.replace(/^Reach /,'');
      }
      if(i>=4){
        const bar=part(793,i===4?604:702,256,22,condition);
        bar.className='goalMeter';
        const printed=['128 / 200','12,350 / 20,000'][i-4];
        const live=`${fmt(Math.min(v,max))} / ${fmt(max)}`;
        if(live===printed)bar.style.background='none';
        else bar.style.background=`url(/garden-art/fill${i-4}.png) left center / ${100*Math.min(v,max)/max}% 100% no-repeat,url(/garden-art/track${i-4}.png) center / 100% 100%`;
        if(live!==printed)bar.textContent=live;
      }
      (row as HTMLButtonElement).disabled=state!=='Equip';
    });
  }
  if(n===16){
    [p.runs,p.wins,Math.round(p.wins*100/Math.max(1,p.runs))+'%',p.best,p.candy,p.longest,p.earned].forEach((v,i)=>{
      const text=typeof v==='number'?fmt(v):v;
      value(i<4?558+207*i:775,i<4?184:600+(i-4)*46,144,36,text,['342','128','37%','12,350','8,642','186','45,210'][i]);
    });
    const matches=part(545,301,775,216,'Recent matches');
    matches.className='matches';matches.tabIndex=0;matches.setAttribute('role','list');
    if(!p.history.length)matches.textContent='Finish a run to see your first result.';
    p.history.forEach((m,i)=>{
      const line=document.createElement('div');
      const result=m.result ?? (m.win?'WIN':m.mode===1||m.mode===2?'LOSS':'DONE');
      const text=`${labels[m.mode]} · ${fmt(m.score)} · ${result}`;
      line.setAttribute('aria-label',text);
      line.setAttribute('role','listitem');
      const slot=i%4;
      const art=(name:string)=>`url(/garden-art/${name}.png) center/100% 100% no-repeat`;
      line.style.background=art('record'+slot);
      const mode=document.createElement('span');
      const source=[0,1,2,0][slot]===m.mode?slot:[0,1,2].indexOf(m.mode);
      if(source>=0)mode.style.background=art('mode'+source);
      else mode.textContent=labels[m.mode];
      const score=document.createElement('span');
      score.style.left=`${(slot?418:419)/775*100}%`;
      score.style.width=`${105/775*100}%`;
      const glyphBank:Record<string,number>={'0':0,'1':0,'2':0,'3':0,'4':1,'5':0,'6':2,'7':3,'8':1,'9':3,',':0};
      const digits=fmt(m.score);
      if(digits.length>6){
        score.style.left='49.8%';
        score.style.width='22%';
        score.textContent=digits;
      }
      else for(const ch of digits){
        const bank=['01235,','0248,','0156,','0789,'][slot].includes(ch)?slot:glyphBank[ch];
        const glyph=document.createElement('img');
        glyph.src=`/garden-art/digit${bank}-${ch}.png`;
        glyph.alt=ch;
        score.append(glyph);
      }
      const badge=document.createElement('span');
      badge.setAttribute('aria-label',result);
      if(result==='DONE'){
        badge.textContent=result;
        badge.style.background=art(slot===3?'done3':'done0');
      }
      else badge.style.background=art('badge'+(m.win?(slot===2?0:slot):2));
      line.append(mode,score,badge);
      matches.append(line);
    });
    if(p.history.length<4)matches.classList.add('short');
    const week=part(941,598,366,137,'Last seven days');
    week.className='runsChart';
    const days=Array.from({length:7},(_,i)=>{
      const date=new Date();
        date.setDate(date.getDate()-6+i);
      return {label:date.toLocaleDateString('en',{weekday:'short'}),runs:p.days[date.toDateString()]||0};
    });
    const peak=Math.max(1,...days.map(d=>d.runs));
    days.forEach(({label,runs},i)=>{
      const column=document.createElement('div');
      column.setAttribute('aria-label',`${label}: ${runs}`);
      // Keep the rounded cap visible on short bars.
      column.style.setProperty('--height',`${(runs?Math.max(3,Math.round(100*runs/peak)):0)/137*100}%`);
      column.style.left=`${53*i/366*100}%`;
      // The bar artwork is not centered on the weekday grid.
      column.style.setProperty('--bar-x',`${[5,5,5,5,5,5,4][i]/46*100}%`);
      column.style.setProperty('--bar-width',`${[38,37,37,37,36,36,37][i]/46*100}%`);
      column.style.setProperty('--column',`url(/garden-art/column${i}.png)`);
      // Fringe rows sit above the measured bar, outside its clipping box.
      const fringe=[0,1,2,2,1,0,1][i];
      if(runs && fringe){
        const rim=document.createElement('i');
        rim.style.height=`${fringe/137*100}%`;
        rim.style.backgroundImage=`url(/garden-art/rim${i}.png)`;
        column.append(rim);
      }
      if(runs && runs/peak<.2)column.style.setProperty('--cap',`url(/garden-art/cap${i}.png)`);
      column.style.setProperty('--stem',`url(/garden-art/stem${i}.png)`);
      column.style.setProperty('--art-height',`${[74,57,89,69,57,100,45][i]/13.76}cqw`);
      const day=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(label);
      column.style.setProperty('--day',`url(/garden-art/day${day}.png)`);
      week.append(column);
    });
  }
  if(n===18){
    const owned=p.owned.includes(selected);
    // The printed clock is a preview, not a running timer.
    if(owned || (p.trial===selected && p.remaining>0)){
      const clock=value(640,187,99,44,owned?'Owned':trialTime(p.remaining),'');
      clock.className='trialClock';
      if(owned)clock.style.fontSize='1.65cqw';
    }
    const duration=value(686,573,24,21,String(TRIAL_SECONDS),'60');
    duration.setAttribute('aria-label',`Trial lasts ${TRIAL_SECONDS} seconds`);
    duration.className='duration';
    const preview=part(555,278,264,254,skins[selected]);
    preview.className='trialArt';
    const actor=[1,2,3,5].includes(selected)?`garden-art/actor${selected}`:`frames/skin${selected}`;
    preview.innerHTML=`<img alt="${skins[selected]}" src="/${actor}.png">`;
    if(actor.startsWith('garden-art/'))preview.insertAdjacentHTML('beforeend',`<img alt="" src="/garden-art/trial-light${selected===1?'':selected}.png">`);
    if(selected!==1||owned){
      const caption=part(571,541,231,27,skins[selected]);
      caption.className='trialCaption';
      caption.textContent=skins[selected]+(owned?'':' - Trial');
    }
    [1,2,5,3].forEach((i,j)=>part(396+j*150,625,149,142,skins[i],'select',i).setAttribute('aria-pressed',String(i===selected)));
    part(1082,560,275,91,owned?'Equip':'Equip trial now',owned?'equip':'try',selected);
    const buy=part(1082,653,275,102,'Buy '+price(selected),'unlock',selected);
    if(owned)buy.textContent='Owned';
  }
  if(n===20){
    const owned=p.owned.includes(selected);
    const offer=part(636,124,609,374,`${skins[selected]} ${price(selected)}`,owned?'equip':'buy',selected);
    if(owned||selected!==4)offer.innerHTML=`<img alt="" src="/frames/skin${selected}.png">${skins[selected]} · ${owned?'Equip':price(selected)}`;
    [3,5,6,7].forEach((i,j)=>{
      const card=part(526+j*206,508,203,241,`${skins[i]} ${price(i)}`,'select',i);
      if(p.owned.includes(i))card.textContent=skins[i]+' · Owned';
    });
  }
}
