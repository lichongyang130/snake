import art from './club-art.json';
import legal from './clubLegal.json';
import {player as p} from './progress.ts';
import './clubScene.css';


export function clubScene(dialog:HTMLDialogElement,n:number,actions:Map<string,()=>void>,period:string,runs:number,chest:number,select:(i:number)=>void,message:string){
  const [w,h,parts]=(n===39?legal:art[String(n) as keyof typeof art]) as unknown as [number,number,Record<string,number[]>];
  const root=document.createElement('section');
  root.className='gardenPage clubScene';
  root.dataset.scene=String(n);
  dialog.dataset.frame=String(n);
  dialog.style.setProperty('--sceneRatio',String(w/h));
  root.style.cssText=`aspect-ratio:${w}/${h};background:url(/club-art/${n}.png) center/100% 100%`;
  dialog.replaceChildren(root);
  const controls:Record<string,HTMLButtonElement>={};
  for(const [key,[x,y,a,b]] of Object.entries(parts)){
    const el=document.createElement('button');
    el.style.cssText=`left:${100*x/w}%;top:${100*y/h}%;width:${100*a/w}%;height:${100*b/h}%;background:url(/club-art/${n}-${key}.png) 0 0/100% 100%`;
    el.dataset.part=key;
    if(/^(icon|title)/.test(key)){el.disabled=true;el.setAttribute('aria-hidden','true')}
    controls[key]=el;
    root.append(el);
  }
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
  function unavailable(key:string|number,text:string){
    controls[key].setAttribute('aria-label',text);
    controls[key].onclick=()=>alert(text+'：服务尚未开放，未提交、未扣款。');
  }
  link('back','返回',-1);
  if(n>=33)label('back','返回');
  const info=document.createElement('output');info.setAttribute('role','status');root.append(info);
  info.textContent=message;
  const add=(coins:number,gems=0)=>{p.coins+=coins;p.earned+=coins;p.gems+=gems};
  function reward(key:string|number,id:string,title:string,ready:boolean,give:()=>void,stamp=period){
    const done=c[id]===stamp;
    const state=done?'已领取':ready?'领取':'未达成';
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
  // 倒计时条: 固定部分 "ENDS IN" 取自参考图逐像素裁剪; 可变部分 "XD YH" 按参考布局排布。
  // 布局常量(条内坐标, 条=166x26): 固定字符 E@10 N1@21 D1@36 S@48 I@65 N2@70;
  // 可变: D2@99, H@138, 末位日数字 x=100-w, 末位时数字 x=138-w, 前一位 x=后一位-w。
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
    const names=daily?['吃苹果','单局分数','完成对局','收集星星','使用加速道具']:['获胜','吃苹果','单局分数','团战'];
    let fraction=0;
    values.forEach((v,i)=>{
      const amount=(daily?[50,100,80,60,40]:[10,500,200,8])[i];
      const gem=!daily&&(i===0||i===3);
      const b=reward(i,`${daily?4:5}:${i}`,`${names[i]} ${v}/${goals[i]} · ${amount}${gem?'宝石':'金币'}`,v>=goals[i],()=>gem?add(0,amount):add(amount));
      const bar=label('bar'+i,`${v.toLocaleString('en-US')} / ${goals[i].toLocaleString('en-US')}`,true);
      bar.disabled=true;meter(bar,v,goals[i]);fraction+=Math.min(1,v/goals[i]);
    });
    if(!daily){
      const percent=Math.floor(fraction*25);
      label('week',`${percent}%`,true).disabled=true;meter(controls.track,percent,100);
      for(const threshold of [20,40,60,80]){
        const id='milestone'+threshold;
        const b=document.createElement('button');b.className='milestone';b.style.left=(30+threshold*.43)+'%';
        b.setAttribute('aria-label',`${threshold}% · 钥匙`);b.textContent=c[id]===period?'已领取':'';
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
      const b=reward(i,'goal'+i,`${title} · ${v}/${goals[i]} · 50金币`,v>=goals[i],()=>add(50),'once');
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
    const prizes=['2 苹果','100 金币','3 星星','200 金币','5 宝石','500 金币','150 金币 + 钥匙'];
    prizes.forEach((text,i)=>{
      const status=i<day+Number(signed)?'已领取':i===day?'今天':'待签到';
      if(status!==(i<3?'已领取':i===3?'今天':'待签到'))label(i,status,true);
      controls[i].disabled=true;controls[i].ariaLabel=`Day ${i+1} · ${text} · ${status}`;
    });
    reward('sign','sign','连续签到',true,()=>{
      p.stamps++;c.streak=String(count+1);add([0,100,0,200,0,500,150][day],day===4?5:0);
      if(!day)c.apples=String((Number(c.apples)||0)+2);
      if(day===2){c.stars=String((c.starDate===period?Number(c.stars):0)+3);c.starDate=period}
      if(day===6)c.keys=String((Number(c.keys)||0)+1);
    });
  }
  if(n===28)[5,15,30,60].forEach((min,i)=>{
    const b=reward(i,'online'+(i+1),`${min} min · ${['苹果','100金币','5宝石','宝箱钥匙'][i]}`,p.online>=min*60,()=>{
      if(i===0)c.apples=String((Number(c.apples)||0)+1);
      if(i===1)add(100);if(i===2)add(0,5);if(i===3)c.keys=String((Number(c.keys)||0)+1);
    });if(i===0)meter(controls.track,p.online,3600);
  });
  if(n===29){
    const keys=Number(c.keys)||0;
    ['银','金','彩虹'].forEach((name,i)=>{const b=controls[i];b.ariaLabel=`${name}宝箱 · ${[60,100,150][i]}金币`;b.onclick=()=>select(i);b.setAttribute('aria-pressed',String(i===chest))});
    label('clock',`今日对局 ${runs} · 钥匙 ${keys}`,true).disabled=true;
    reward('open','chest',`免费 · ${[1,3,5][chest]} 局`,runs>=[1,3,5][chest],()=>add([60,100,150][chest]));
    const key=label('key',`使用 ${chest+1} 钥匙`,true);
    key.disabled=keys<=chest||c.chest===period;
    if(!key.disabled){key.dataset.act='keyOpen';actions.set('keyOpen',()=>{c.chest=period;c.keys=String(keys-chest-1);add([60,100,150][chest])})}
  }
  if(n>=30&&n<=32){
    root.setAttribute('aria-label','示例榜 · 非联网排名');
    ['全球','好友','赛季7'].forEach((name,i)=>{
      link(i,name,[8,31,32][i]);
      controls[i].setAttribute('aria-pressed',String(n===30+i));
    });
    link('local',n===31?'邀请好友':`${p.name} · ${p.best} · 本地战绩`,n===31?33:36);
  }
  if(n===33||n===35){
    if(n!==35||p.coins!==1250)label('balance',p.coins.toLocaleString('en-US'),true);
    link('balance',`${p.coins} 金币 · 商店`,9);
  }
  if(n===33){for(let i=0;i<4;i++)unavailable('invite'+i,'邀请好友');unavailable('chat','聊天与发送');unavailable('play','一起玩')}
  if(n===34){
    const progress=`${Math.min(runs,5)}/5 局`;
    // 真实活动期: 首次打开时持久化 3 天截止时间; 之后倒计时按真实时钟走。
    if(!c.eventEnd){
      const end=new Date();end.setDate(end.getDate()+3);
      c.eventEnd=end.toISOString();p.save();
    }
    const end=+new Date(c.eventEnd!);
    const ms=Math.max(0,end-Date.now());
    const days=Math.floor(ms/864e5),hours=Math.floor(ms%864e5/36e5);
    const ev=controls.event;ev.disabled=true;ev.className='';
    ev.setAttribute('aria-label',`花园活动 · 今日 ${progress} · 距结束 ${days}天${hours}小时`);
    ev.title=ev.getAttribute('aria-label')!;
    // 参考态(2D 14H)时素材本身即印刷文字, 无需覆盖; 其余真实态用补丁+字模。
    if(days===2&&hours===14)ev.classList.add('refcount');
    else ev.append(countdown(days,hours));
    reward(0,'festival',`春日庆典 · ${progress} · 1500金币 + 5种子`,runs>=5,()=>{add(1500);p.seeds+=5});
    reward(1,'welcome','新人包 · 200宝石 + 初始皮肤',true,()=>{add(0,200);if(!p.owned.includes(1))p.owned.push(1)},'once');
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
    unavailable('pass','高级通行证');link('rewards','赛季榜',32);
    controls.rewards.title='赛季榜';
    [10,20,40].forEach((max,i)=>reward(i,`6:${i}`,`本月 ${Math.min(runs,max)}/${max} · ${max*10}金币`,runs>=max,()=>add(max*10)));
  }
  if(n===39||n===42){
    if(n===39){
      const profile=`${p.name} Lv.${p.level}`;
      controls.profile.setAttribute('aria-label',profile);
      if(profile!=='Player One Lv.1')label('profile',profile,true);
      controls.profile.disabled=true;
    }
    unavailable(0,'用户协议');controls[1].ariaLabel='隐私政策';controls[1].onclick=()=>alert('本机游客数据保存在浏览器，清除站点数据会丢失进度。正式隐私政策尚未发布。');unavailable(2,'年龄验证');
    const agree=controls.agree;
    agree.type='button';
    agree.ariaLabel='协议勾选预览，不代表正式同意，不保存';
    agree.title=agree.ariaLabel;
    agree.setAttribute('role','checkbox');
    agree.setAttribute('aria-checked','false');
    agree.onclick=e=>{
      e.stopPropagation();
      agree.ariaChecked=String(agree.ariaChecked!=='true');
    };
    link('exit','返回',-1);unavailable('continue','账号服务');
  }
}
