import {player as p,skins,prices,currency,boosts,boostPrice,TRIAL_SECONDS,trialTime} from './progress.ts';

export function stage(dialog:HTMLDialogElement, selected=2) {
  dialog.querySelector('.artStage')?.remove();
  const n=Number(dialog.dataset.frame);
  if(!n) return;
  const root=document.createElement('div');
  root.className=`artStage s${n}`;
  const tile=(name:string,html='')=>`<div class="${name} s${n}">${html}</div>`;
  const button=(action:string,i:number,text:string,disabled=false)=>`<button data-action="${action}" data-i="${i}" ${disabled?'disabled':''}>${text}</button>`;
  const price=(i:number)=>`${prices[i]} ${currency(i)}`;
  const portrait=(i:number,prefix='skin')=>`<img class="portrait ${prefix}" src="/frames/${prefix}${i}.png" alt="${skins[i]}">`;
  const equip=(i:number)=>button('equip',i,i===p.skin&&!p.remaining?'Equipped':'Equip',i===p.skin&&!p.remaining);
  const shop=n===21||n===23;
  const nav=shop?'<button data-skins>Skins</button><button data-page="9">Items</button><button data-page="10">Recharge</button>':button('tab',3,'Records')+button('tab',1,'Skins')+button('tab',5,'Owned')+button('store',9,'Items');
  const balances=`<span>${p.coins}</span><span>${p.gems}</span>`;
  let html=tile('heading')+tile('back',shop?'<button data-page="-1" aria-label="Back"></button>':'<button data-action="exit" aria-label="Back"></button>')+tile('wallet',n>=20?balances:'')+`<details class="tools"><summary autofocus>Menu</summary>${n<20?p.coins+' coins · '+p.gems+' gems<br>':''}${nav}</details>`;
  if(n===16){
    const copy=(s:string)=>dialog.querySelector('#sheet '+s)?.outerHTML||'';
    html+=tile('pet')+tile('summary',`<div class="numbers">${[p.runs,p.wins,Math.round(p.wins*100/Math.max(p.runs,1))+'%',p.best].map((v,i)=>`<b aria-label="${['Games','Wins','Win Rate','Best'][i]}: ${v}">${v}</b>`).join('')}</div>`);
    html+=tile('matches',`<div class="history" tabindex="0">${Array.from(dialog.querySelectorAll('#sheet .goal'),e=>e.outerHTML).join('')||'Finish a run to see your first result.'}</div>`)+tile('totals',`<div class="sum"><div>Candy ${p.candy}<br>KOs ${p.kills} · Combo ${p.combo}<br>Coins ${p.earned}</div>${copy('.week')}</div>`);
  }else if(n===18){
    html+=tile('room',`<div class="clock">${p.owned.includes(selected)?'Owned':p.trial===selected?trialTime(p.remaining):`${TRIAL_SECONDS}s trial`}</div>`);
    html+=tile('dresser',`<div class="choices">${skins.map((s,i)=>button('select',i,s,i===selected)).join('')}</div><div class="actions">${p.owned.includes(selected)?equip(selected):button('try',selected,p.trial===selected?'Continue':'Start Trial')+button('unlock',selected,price(selected))}</div>`);
  }else if(n===19||n===20){
    const owned=n===19;
    html+=owned?tile('edge')+tile('wardrobe',`<div class="equipped" aria-label="Equipped: ${skins[p.skin]}">${skins[p.skin]}</div>`):tile('vault',`<div class="offer">${skins[selected]}<br>${p.owned.includes(selected)?equip(selected):price(selected)+'<br>'+button('buy',selected,'Unlock & Equip',p[currency(selected)]<prices[selected])+button('preview',selected,'Try')}</div>`)+tile('treasure');
    const start=selected>=4?4:0;
    for(let j=0;j<4;j++){
      const i=start+j;
      html+=tile('frame'+j,`<div class="caption">${skins[i]}</div><div class="buy">${p.owned.includes(i)?equip(i):button(owned?'unlock':'select',i,price(i))}</div>`);
    }
    if(owned) html+=tile('hint');
    html+=`<div class="more">${button('select',start?0:4,start?'Previous':'Next')}</div>`;
  }else{
    html+=tile('market')+tile('trim')+tile('shelf')+(n===23?'<div class="notice">仅展示档位，支付未开放</div>':'');
    for(let j=0;j<6;j++){
      const i=[1,2,3,4,5,7][j];
      const card=dialog.querySelectorAll('.stalls article')[j];
      const name=n===22?skins[i]:n===21?boosts[j].name:card?.querySelector('b')?.textContent;
      const controls=n===21?`<button data-order="${j}" ${p.queued & (1<<j)?'disabled>Ready':'>Buy'}</button>`:
        n===22?(p.owned.includes(i)?equip(i):button('preview',i,'Try')+button('unlock',i,'Unlock')):card?.querySelector('button')?.outerHTML;
      const detail=n===22?(p.owned.includes(i)?'Owned':price(i)):name;
      html+=tile('item'+j)+tile('frame'+j,`<div class="caption">${detail}</div>${n===21?`<div class="cost">${boostPrice(j)}</div>`:''}<div class="buy">${controls}</div>`);
    }
  }
  root.innerHTML=html;
  if(n===18||n===19||n===20){
    const current=n===19?p.skin:selected;
    const variant=n===19&&current===0?'equipped':n===18&&current===1?'trial':n===20&&current===4?'gold':'skin';
    root.querySelector('.room,.wardrobe,.vault')!.insertAdjacentHTML('beforeend',portrait(current,variant));
    root.querySelectorAll('.caption').forEach((el,j)=>el.insertAdjacentHTML('beforebegin',portrait((selected>=4?4:0)+j,n===19&&selected<4?'owned':'skin')));
    root.querySelectorAll<HTMLButtonElement>('.choices button').forEach(b=>b.insertAdjacentHTML('afterbegin',portrait(Number(b.dataset.i))));
  }
  if(n===22) root.querySelector('.tools')!.insertAdjacentHTML('beforeend',button('unlock',6,skins[6])+button('tab',0,'Profile'));
  dialog.append(root);
}
