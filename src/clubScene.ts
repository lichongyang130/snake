import art from './club-art.json';
import { alertBox } from './dialog.ts';
import {player as p} from './progress.ts';
import './clubScene.css';


export function clubScene(dialog:HTMLDialogElement,n:number,actions:Map<string,()=>void>,period:string,runs:number,chest:number,select:(i:number)=>void,message:string){
  const [w,h,parts]=art[String(n) as keyof typeof art] as unknown as [number,number,Record<string,number[]>];
  const root=document.createElement('section');
  root.className='gardenPage clubScene';
  root.dataset.scene=String(n);
  dialog.dataset.frame=String(n);
  dialog.style.setProperty('--sceneRatio',String(w/h));
  root.style.cssText=`aspect-ratio:${w}/${h};background:url(/club-art/${n}.png) center/100% 100%`;
  dialog.replaceChildren(root);
  const controls:Record<string,HTMLButtonElement>={};
  for(const [key,[x,y,a,b]] of Object.entries(parts)){
    const decor=/^(icon|title)/.test(key);
    const el=document.createElement(decor?'span':'button') as unknown as HTMLButtonElement;
    el.style.cssText=`left:${100*x/w}%;top:${100*y/h}%;width:${100*a/w}%;height:${100*b/h}%;background:url(/club-art/${n}-${key}.png) 0 0/100% 100%`;
    el.dataset.part=key;
    if(decor)el.setAttribute('aria-hidden','true');
    controls[key]=el;
    root.append(el);
  }
  if(controls.track)controls.track.disabled=true;
  const c=p.claims;
  function label(key:string|number,text:string,full=false){
    const b=controls[key];b.setAttribute('aria-label',text);
    const tag=document.createElement('strong');tag.textContent=text;tag.setAttribute('aria-hidden','true');
    tag.className='baked';b.append(tag);
    if(full){
      b.className='bakedBox';
    }
    return b;
  }
  function link(key:string|number,text:string,page:number){
    const b=controls[key];b.dataset.page=String(page);b.setAttribute('aria-label',text);
  }
  link('back','Back',-1);
  if(n>=33)label('back','Back');
  const info=document.createElement('output');info.setAttribute('role','status');root.append(info);
  info.textContent=message;
  const add=(coins:number,gems=0)=>{p.coins+=coins;p.earned+=coins;p.gems+=gems};
  function reward(key:string|number,id:string,title:string,ready:boolean,give:()=>void,stamp=period){
    const done=c[id]===stamp;
    const state=done?'Claimed':ready?'Claim':'Locked';
    const b=controls[key];
    const printed=n===24?[false,true,true,false,false]:n===25?[false,false,true,false]:[];
    const original=!done&&(printed[Number(key)]===ready||(n===27&&ready)||(n===34&&ready)||(n===28&&key===1&&ready));
    if(n!==35&&!original)label(key,[26,29].includes(n)?`${title} · ${state}`:state,true);
    b.setAttribute('aria-label',`${title} · ${state}`);b.title=title;
    b.disabled=done||!ready;
    if(!b.disabled){
      b.dataset.act=id;
      actions.set(id,()=>{
        if(c[id]===stamp) return;
        give();
        c[id]=stamp;
        if(id.startsWith('goal')) p.awardXP(25);
        else if(/^[456]:/.test(id)) p.awardXP(15);
      });
    }
    return b;
  }
  function meter(b:HTMLElement,value:number,max:number){
    const bar=document.createElement('progress');bar.max=max;bar.value=Math.min(value,max);b.append(bar);
  }
  const glyphW:Record<string,number>={'0':12,'1':8,'2':12,'3':12,'4':13,'5':12,'6':12,'7':12,'8':12,'9':13,E:12,N1:14,N2:14,D1:14,D2:14,S:13,I:5,H:13};
  // Countdown bar: fixed part "ENDS IN" cropped pixel-perfect from the reference art; variable part "XD YH" laid out per the reference.
  // Layout constants (bar coords, bar=166x26): fixed glyphs E@10 N1@21 D1@36 S@48 I@65 N2@70;
  // Variable: D2@99, H@138; last day digit x=100-w, last hour digit x=138-w, preceding digit x=prev-w.
  function countdown(days:number,hours:number){
    const box=document.createElement('span');
    box.className='countdown';box.setAttribute('aria-hidden','true');
    const put=(name:string,x:number)=>{
      const img=document.createElement('img');
      img.src=`/club-art/digits34b/${name}.png`;img.alt='';
      img.style.left=x+'px';box.append(img);
    };
    for(const [name,x] of [['c_E',10],['c_N1',21],['c_D1',36],['c_S',48],['c_I',65],['c_N2',70]] as const) put(name,x);
    const ds=String(days), hs=String(hours);
    let x=100-glyphW[ds[ds.length-1]];
    for(let i=ds.length-1;i>=0;i--){put('c_'+ds[i],x);x-=glyphW[ds[i]]}
    put('c_D2',99);
    x=138-glyphW[hs[hs.length-1]];
    for(let i=hs.length-1;i>=0;i--){put('c_'+hs[i],x);x-=glyphW[hs[i]]}
    put('c_H',138);
    return box;
  }
  if(n===24||n===25||n===28){
    const timer=document.createElement('time');
    if(n===28)timer.dataset.online='1';
    controls.clock.className='bakedBox';controls.clock.append(timer);timer.className='baked';timer.setAttribute('aria-hidden','true');controls.clock.disabled=true;
  }
  if(n===24||n===25){
    const daily=n===24,k=daily?'daily':'weekly';
    const stat=(field:string)=>c[k]===period?Number(c[k+field])||0:0;
    const values=daily?[stat('fruit'),stat('score'),runs,Number(c.starDate===period?c.stars:0)||0,stat('boost')]:[stat('wins'),stat('fruit'),stat('score'),stat('team')];
    const goals=daily?[20,5000,3,10,5]:[10,500,10000,5];
    const names=daily?['Eat Apples','Match Score','Finish Matches','Collect Stars','Use Speed Boosts']:['Win Matches','Eat Apples','Match Score','Team Battles'];
    let fraction=0;
    values.forEach((v,i)=>{
      const amount=(daily?[50,100,80,60,40]:[10,500,200,8])[i];
      const gem=!daily&&(i===0||i===3);
      const b=reward(i,`${daily?4:5}:${i}`,`${names[i]} ${v}/${goals[i]} · ${amount}${gem?'gems':'coins'}`,v>=goals[i],()=>gem?add(0,amount):add(amount));
      const bar=label('bar'+i,`${v.toLocaleString('en-US')} / ${goals[i].toLocaleString('en-US')}`,true);
      bar.disabled=true;meter(bar,v,goals[i]);fraction+=Math.min(1,v/goals[i]);
    });
    if(!daily){
      const percent=Math.floor(fraction*25);
      label('week',`${percent}%`,true).disabled=true;meter(controls.track,percent,100);
      for(const threshold of [20,40,60,80]){
        const id='milestone'+threshold;
        const b=document.createElement('button');b.className='milestone';b.style.left=(30+threshold*.43)+'%';
        b.setAttribute('aria-label',`${threshold}% · Key`);b.textContent=c[id]===period?'Claimed':'';
        b.disabled=c[id]===period||percent<threshold;b.dataset.act=id;
        if(!b.disabled)actions.set(id,()=>{c[id]=period;c.keys=String((Number(c.keys)||0)+1)});
        root.append(b);
      }
    }
  }
  if(n===26){
    const values=[p.candy,p.candy,p.longest,p.earned,p.wins,p.best],goals=[1,1000,150,10000,200,20000];
    let sum=0;
    values.forEach((v,i)=>{
      const title=['First Bite','Apple Hunter','Marathon','Coin Collector','Champion','Legend'][i];
      const b=reward(i,'goal'+i,`${title} · ${v}/${goals[i]} · 50 coins`,v>=goals[i],()=>add(50),'once');
      if(i>=3&&v<goals[i]){b.replaceChildren();label(i,`${v.toLocaleString('en-US')} / ${goals[i].toLocaleString('en-US')}`,true);meter(b,v,goals[i])}
      else if(i<3&&v>=goals[i]&&!b.disabled){b.replaceChildren();b.className='';b.style.backgroundImage=`url(/club-art/${n}-${i}.png)`}
      sum+=Math.min(1,v/goals[i]);
    });
    const percent=Math.round(sum*100/6);label('total',`Completion ${percent}%`,true);meter(controls.track,percent,100);
  }
  if(n===27){
    const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
    const signed=c.sign===period;
    const count=signed||c.sign===yesterday.toDateString()?Number(c.streak??p.stamps):0;
    const day=signed?(count+6)%7:count%7;
    const prizes=['2 Apples','100 Coins','3 Stars','200 Coins','5 Gems','500 Coins','150 Coins + Key'];
    prizes.forEach((text,i)=>{
      const status=i<day+Number(signed)?'Claimed':i===day?'Today':'Not yet';
      if(status!==(i<3?'Claimed':i===3?'Today':'Not yet'))label(i,status,true);
      controls[i].disabled=true;controls[i].ariaLabel=`Day ${i+1} · ${text} · ${status}`;
    });
    reward('sign','sign','Consecutive Check-Ins',true,()=>{
      p.stamps++;c.streak=String(count+1);add([0,100,0,200,0,500,150][day],day===4?5:0);
      if(!day)c.apples=String((Number(c.apples)||0)+2);
      if(day===2){c.stars=String((c.starDate===period?Number(c.stars):0)+3);c.starDate=period}
      if(day===6)c.keys=String((Number(c.keys)||0)+1);
    });
  }
  if(n===28)[5,15,30,60].forEach((min,i)=>{
    const b=reward(i,'online'+(i+1),`${min} min · ${['1 Apple','100 Coins','5 Gems','Chest Key'][i]}`,p.online>=min*60,()=>{
      if(i===0)c.apples=String((Number(c.apples)||0)+1);
      if(i===1)add(100);if(i===2)add(0,5);if(i===3)c.keys=String((Number(c.keys)||0)+1);
    });if(i===0)meter(controls.track,p.online,3600);
  });
  if(n===29){
    const keys=Number(c.keys)||0;
    ['Silver','Gold','Rainbow'].forEach((name,i)=>{const b=controls[i];b.ariaLabel=`${name} Chest · ${[60,100,150][i]} coins`;b.onclick=()=>select(i);b.setAttribute('aria-pressed',String(i===chest))});
    label('clock',`Today's Matches ${runs} · Keys ${keys}`,true).disabled=true;
    reward('open','chest',`Free · ${[1,3,5][chest]} Matches`,runs>=[1,3,5][chest],()=>add([60,100,150][chest]));
    const key=label('key',`Use ${chest+1} Key${chest?'s':''}`,true);
    key.disabled=keys<=chest||c.chest===period;
    if(!key.disabled){key.dataset.act='keyOpen';actions.set('keyOpen',()=>{c.chest=period;c.keys=String(keys-chest-1);add([60,100,150][chest])})}
  }
  if(n===35){
    if(p.coins!==1250)label('balance',p.coins.toLocaleString('en-US'),true);
    link('balance',`${p.coins} Coins · Shop`,9);
  }
  if(n===34){
    const progress=`${Math.min(runs,5)}/5 Matches`;
    // Real event window: persist a 3-day deadline on first open; the countdown then follows the real clock.
    if(!c.eventEnd){
      const end=new Date();end.setDate(end.getDate()+3);
      c.eventEnd=end.toISOString();p.save();
    }
    const end=+new Date(c.eventEnd!);
    const ms=Math.max(0,end-Date.now());
    const days=Math.floor(ms/864e5),hours=Math.floor(ms%864e5/36e5);
    const ev=controls.event;ev.disabled=true;ev.className='';
    ev.setAttribute('aria-label',`Garden Event · Today ${progress} · ${days}d ${hours}h left`);
    ev.title=ev.getAttribute('aria-label')!;
    // Reference state (2D 14H): the art itself prints the text, no overlay needed; other states use a patch + digit glyphs.
    if(days===2&&hours===14)ev.classList.add('refcount');
    else ev.append(countdown(days,hours));
    reward(0,'festival',`Spring Festival · ${progress} · 1500 coins + 5 seeds`,runs>=5,()=>{add(1500);p.seeds+=5});
    reward(1,'welcome','Newcomer Pack · 200 gems + Starter Skin',true,()=>{add(0,200);if(!p.owned.includes(1))p.owned.push(1)},'once');
  }
  if(n===35){
    const profile=`${p.name} Lv.${p.level}`;
    if(profile==='Player Lv.3')controls.profile.setAttribute('aria-label',profile);
    else label('profile',profile,true);
    controls.profile.disabled=true;
    const frac=Math.max(0,Math.min(1,(p.xp-100)/125));
    const fill=document.createElement('span');
    fill.className='xpfill';fill.setAttribute('aria-hidden','true');
    fill.style.width=`${Math.round(50*frac)}px`;
    root.append(fill);
    label('pass','Premium Pass · Coming soon',true).disabled=true;link('rewards','Local Rankings',8);
    controls.rewards.title='Local Rankings';
    [10,20,40].forEach((max,i)=>reward(i,`6:${i}`,`This Month ${Math.min(runs,max)}/${max} · ${max*10} coins`,runs>=max,()=>add(max*10)));
  }
  if(n===42){
    controls[0].setAttribute('aria-label','Terms of Service');
    controls[0].onclick=()=>{ void alertBox({message:'Snake Bloom — local version terms\n\n• Your progress, coins and unlocks are stored only in this browser. Clearing site data deletes them.\n• This version offers no purchases with real money and charges nothing.\n• Play is free and no server account is required.\n• Please do not tamper with local save data using automated tools.'}); };
    controls[1].setAttribute('aria-label','Privacy Policy');
    controls[1].onclick=()=>{ void alertBox({message:'Privacy — local version\n\n• This game does not collect, send or sell personal data. There is no server account.\n• Game progress and your optional local sign-in are stored only in this browser.\n• Clearing site data deletes everything stored here.'}); };
    label(2,'Age Verification · Not Required',true).disabled=true;
    const agree=controls.agree;
    agree.type='button';
    agree.setAttribute('aria-label','Local data notice acknowledgement');
    agree.title='Local data notice acknowledgement';
    agree.setAttribute('role','checkbox');
    agree.setAttribute('aria-checked',String(c.legalAgree==='1'));
    agree.onclick=e=>{
      e.stopPropagation();
      const next=agree.getAttribute('aria-checked')!=='true';
      agree.setAttribute('aria-checked',String(next));
      if(next)c.legalAgree='1'; else delete c.legalAgree;
      p.save();
    };
    link('exit','Back',-1);
    label('continue','Local Guest · No Account Service',true).disabled=true;
  }
}
