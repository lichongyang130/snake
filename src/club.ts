import './club.css';
import { openDaily } from './daily.ts';
import { alertBox, confirmBox } from './dialog.ts';
import { clubScene } from './clubScene.ts';
import { gardenPage } from './garden.ts';
import { inbox } from './inbox.ts';
import { player as p, boosts, boostPrice } from './progress.ts';
import { draw } from './player.ts';
import { labels } from './battle.ts';
import { achBodyHTML, checkAchievements, unlockedAch } from './achievements.ts';
import { cleared as trailCleared, CHAPTERS, openTrail } from './levels.ts';
import { setMusicEnabled, setSfxEnabled } from './music.ts';
const CHAPTER_DECO = [
  { label: 'Meadow Sunflower', svg: '<svg viewBox="0 0 24 24"><g fill="#ffb3d9"><ellipse cx="12" cy="5" rx="3" ry="4.4"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(120 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(180 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(240 12 12)"/><ellipse cx="12" cy="5" rx="3" ry="4.4" transform="rotate(300 12 12)"/></g><circle cx="12" cy="12" r="3.4" fill="#ffcf3f"/></svg>' },
  { label: 'Honey Hexagon', svg: '<svg viewBox="0 0 24 24"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#f5b64d" stroke="#b97a1e" stroke-width="1.6"/><path d="M12 8c2.4 3 3.6 4.6 3.6 6.4a3.6 3.6 0 1 1-7.2 0C8.4 12.6 9.6 11 12 8z" fill="#ffe299"/></svg>' },
  { label: 'Moon Crescent', svg: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="#ffe27a" stroke="#d9a83a" stroke-width="1.4"/></svg>' },
  { label: 'Frost Snowflake', svg: '<svg viewBox="0 0 24 24" stroke="#7cc7e8" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18"/></svg>' },
  { label: 'Dusk Flame', svg: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4.5 5.5 7.5 5.5 12a5.5 5.5 0 1 1-11 0C6.5 9.5 11 6.5 12 2z" fill="#ff7a3a" stroke="#c24e12" stroke-width="1.4"/><path d="M12 12c.8 1.8 2 2.8 2 4.4a2 2 0 1 1-4 0c0-1.6 1.2-2.6 2-4.4z" fill="#ffd23f"/></svg>' },
];


const BOOST_ICONS = ['⚡','🧲','🛡️','🪙','❄️','⭐'];
export function mountClub(refresh: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#club')!;
  const names = ['7-Day Check-In','Online Rewards','Treasure Chests','Events','Daily Quests','Weekly Quests','Season Rewards','Achievements','Local Rankings','Garden Shop','Earn Coins & Gems','Account & Privacy'];
  const REDO_PAGES = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 31, 32];
  let page = -1, deadline = 0, previous = Date.now();
  const actions = new Map<string, () => void>();
  let category = 0, selected = 0, chest=0;
  function tick() {
    const now = new Date(), today = now.toDateString();
    if (p.onlineDay !== today) { p.onlineDay = today; p.online = 0; previous = +now; }
    const before = Math.floor(p.online / 10);
    if (!document.hidden) p.online += Math.max(0, Math.min(2, (+now - previous)/1000));
    previous = +now;
    if (before !== Math.floor(p.online / 10)) p.save();
    if (!dialog.open) return;
    if (+now >= deadline || (page === 1 && before !== Math.floor(p.online / 10))) render();
    const timer=dialog.querySelector('time');
    if(timer?.dataset.online) {timer.textContent=`${Math.floor(p.online/60)}:${String(Math.floor(p.online)%60).padStart(2,'0')}`;return;}
    const clock = dialog.querySelector('time');
    const s = Math.ceil((deadline - +now)/1000);
    if (clock) clock.textContent = [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':') + ' until reset';
  }
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{previous=Date.now(); if(document.hidden) p.save(); else tick();});
  window.addEventListener('pagehide',()=>p.save());
  function render(message = '') {
    dialog.dataset.frame=String(page===-1?44:REDO_PAGES.includes(page)?'redo':page===9?21:0);
    dialog.classList.toggle('benefits',page===-1);
    dialog.classList.toggle('redo',REDO_PAGES.includes(page));
    actions.clear();
    const now = new Date(), today = now.toDateString();
    const date = (offset:number) => new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
    const start = page===6 ? 1-now.getDate() : page===5 ? -(now.getDay()+6)%7 : 0;
    const period = date(start).toDateString();
    deadline = +(page===6 ? new Date(now.getFullYear(),now.getMonth()+1,1) : date(page===5 ? start+7 : 1));
    let runs = 0;
    for(let i=start;i<=0;i++) runs += p.days[date(i).toDateString()] || 0;
    let body = '';
    if(page===-1){
      // Garden Benefits hub: full-screen notice-board artwork with transparent
      // buttons over the printed notes (coordinates measured on the 1365x768 art).
      const root=document.createElement('section');
      root.className='benefitsPage';
      root.setAttribute('aria-label','Garden Benefits');
      const add=(label:string,dest:number,x:number,y:number,w:number,h:number)=>{
        const b=document.createElement('button'); b.type='button';
        b.setAttribute('aria-label',label); b.dataset.page=String(dest);
        b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
        root.append(b);
      };
      add('Close',-2,93.6,0.8,5.9,8.6);
      const cols:[number,number][]=[[15,10.3],[26.7,10.3],[39.9,9.9],[50.9,9.2],[63,9.5],[74,9.5]];
      const items:[string,number][]=[['7-Day Check-In',0],['Online Rewards',1],['Daily Quests',4],['Weekly Quests',5],['Local Rankings',8],['Garden Shop',9],['Treasure Chests',2],['Events',3],['Season Rewards',6],['Achievements',7],['Earn Coins & Gems',10],['Account & Privacy',11]];
      items.forEach(([label,dest],i)=>{
        const [cx,cw]=cols[i%6];
        add(label,dest,cx,i<6?37.1:59.9,cw,i<6?18.2:20.6);
      });
      add('Inbox',12,28.9,85.3,16.9,11.7);
      add('Friend Garden',33,46.2,85.3,28.9,11.7);
      const wallet=(v:number,x:number,label:string)=>{
        const s=document.createElement('span'); s.className='walletNum'; s.setAttribute('role','img');
        s.setAttribute('aria-label',label);
        s.style.cssText=`left:${x}%;top:17.4%`; s.textContent=v.toLocaleString('en-US');
        root.append(s);
      };
      wallet(p.coins,67.8,'coins');
      wallet(p.gems,75.6,'gems');
      const deco=document.createElement('div');
      deco.className='gardenDeco';
      deco.setAttribute('aria-hidden','true');
      deco.innerHTML = CHAPTER_DECO.map((d,ci)=>{
        const unlocked = trailCleared >= (ci+1)*4;
        return `<span class="deco ${unlocked?'':'locked'}" title="${d.label} — ${unlocked?'unlocked!':'clear chapter '+(ci+1)+' '+CHAPTERS[ci].name+' to unlock'}">${d.svg}</span>`;
      }).join('');
      root.append(deco);
      const out=document.createElement('output'); out.setAttribute('role','status'); out.textContent=message; root.append(out);
      dialog.replaceChildren(root);
      return;
    }
    // Redo pages: full-screen 1376x768 artwork (/redo12) with DOM panels at
    // pixel boxes measured on the effect images. Daily Quests (4) keeps its
    // own pixel-fitted modal via openDaily(); the rest render here.
    if (REDO_PAGES.includes(page)) {
      const REDO_IMG: Record<number, string> = {0:'01-7day-checkin',1:'02-online-rewards',2:'07-treasure-chests',3:'08-events',5:'04-weekly-quests',6:'09-season-rewards',7:'10-achievements',8:'05-local-rankings',9:'06-garden-shop',10:'11-coin-deals',11:'12-account-privacy',31:'05-local-rankings',32:'05-local-rankings'};
      const root=document.createElement('section');
      root.className='redoPage';
      root.style.backgroundImage=`url(/redo12/${REDO_IMG[page]}.png)`;
      const box=(el:HTMLElement,x:number,y:number,w:number,h:number)=>{el.style.cssText+=`left:${x/13.76}%;top:${y/7.68}%;width:${w/13.76}%;height:${h/7.68}%`;return el;};
      const panel=(x:number,y:number,w:number,h:number,html='')=>{const d=document.createElement('div');d.className='redoPanel';d.innerHTML=html;box(d,x,y,w,h);root.append(d);return d;};
      const chip=(x:number,y:number,w:number,h:number,html:string)=>{const d=document.createElement('div');d.className='redoChip';d.innerHTML=html;box(d,x,y,w,h);root.append(d);return d;};
      const btn=(x:number,y:number,w:number,h:number,label:string,act?:string)=>{const b=document.createElement('button');b.type='button';b.className='redoBtn';b.textContent=label;b.setAttribute('aria-label',label);if(act)b.dataset.act=act;box(b,x,y,w,h);root.append(b);return b;};
      const back=btn(22,16,118,46,'← Back'); back.dataset.page='-1';
      const out=document.createElement('output'); out.setAttribute('role','status'); out.textContent=message; root.append(out);
      const num2=(v:number)=>v.toLocaleString('en-US');
      const add=(coins:number,gems=0)=>{p.coins+=coins;p.earned+=coins;p.gems+=gems;};
      const c=p.claims;
      if(page===0){
        const sign=c.sign||'';
        const yesterday=date(-1).toDateString();
        const effStreak=sign===today?Number(c.streak||0):sign===yesterday?Number(c.streak||0):0;
        const doneCount=effStreak>0&&effStreak%7===0?7:effStreak%7;
        const REW=[{label:'100 coins',coins:100,gems:0,seeds:0},{label:'150 coins',coins:150,gems:0,seeds:0},{label:'5 gems',coins:0,gems:5,seeds:0},{label:'250 coins',coins:250,gems:0,seeds:0},{label:'5 seeds',coins:0,gems:0,seeds:5},{label:'10 gems',coins:0,gems:10,seeds:0},{label:'500 coins + 10 gems',coins:500,gems:10,seeds:0}];
        const days=panel(168,116,1208,244);
        days.className='redoPanel dayGrid';
        days.innerHTML=REW.map((r,i)=>{const claimed=i<doneCount; const isNext=i===doneCount&&sign!==today; return `<div class="dayCard ${claimed?'done':isNext?'now':''}"><b>Day ${i+1}</b><span>${r.label}</span><em>${claimed?'✓ Claimed':isNext?'▶ Next':''}</em></div>`;}).join('');
        panel(152,476,1136,132,`<b>Streak ${effStreak} day${effStreak===1?'':'s'}</b><br><span>${sign===today?'Checked in today — come back tomorrow.':'Check in every day to grow your streak. Missing a day restarts it.'} Day 7 pays the big prize: 500 coins + 10 gems.</span>`);
        if(sign!==today){
          const next=REW[doneCount%7];
          actions.set('sign',()=>{const s=sign===yesterday?Number(c.streak||0)+1:1;c.streak=String(s);c.sign=today;p.coins+=next.coins;p.earned+=next.coins;p.gems+=next.gems;p.seeds+=next.seeds;});
          btn(936,624,288,68,`Claim · ${next.label}`,'sign');
        } else chip(936,624,288,68,'<span>✓ Signed in today</span>');
      } else if(page===1){
        chip(196,540,248,104,'<small>TODAY</small><time data-online>0:00</time>');
        const mins=[5,15,30,60]; const prizes=['1 Apple','100 Coins','5 Gems','Chest Key'];
        const rows=mins.map((m,i)=>{
          const id='online'+(i+1); const done=c[id]===period; const ready=p.online>=m*60&&!done;
          if(ready) actions.set(id,()=>{if(c[id]===period)return; if(i===0)c.apples=String((Number(c.apples)||0)+1); if(i===1)add(100); if(i===2)add(0,5); if(i===3)c.keys=String((Number(c.keys)||0)+1); c[id]=period;});
          return `<article><div><span>Play ${m} min · ${prizes[i]}</span><small>${done?'Claimed':ready?'Ready to claim':`${Math.floor(p.online/60)}/${m} min`}</small></div><button data-act="${id}" ${ready?'':'disabled'}>${done?'✓':ready?'Claim':'🔒'}</button></article>`;
        }).join('');
        panel(516,148,732,548,`<p><b>Online rewards</b> · Today ${Math.floor(p.online/60)} min</p><progress max="3600" value="${Math.min(3600,Math.floor(p.online))}"></progress>${rows}`);
      } else if(page===2){
        const keys=Number(c.keys)||0;
        const chestNames=['Silver Chest','Gold Chest','Rainbow Chest']; const chestCoins=[60,100,150]; const chestReq=[1,3,5];
        const rows=chestNames.map((name,i)=>{
          actions.set('open'+i,()=>{
            if(c.chest===period){void alertBox({message:'Chest already opened today. Come back tomorrow!'});return;}
            if(runs>=chestReq[i]){c.chest=period;add(chestCoins[i]);}
            else if(keys>i){c.chest=period;c.keys=String(keys-i-1);add(chestCoins[i]);}
            else void alertBox({message:`${name} needs ${chestReq[i]} match(es) today or ${i+1} key(s). You have ${runs} match(es) and ${keys} key(s).`});
          });
          const done=c.chest===period;
          return `<article><div><span>${name}</span><small>${done?'Opened today':`Free after ${chestReq[i]} matches today · or ${i+1} key(s) · +${chestCoins[i]} coins`}</small></div><button data-act="open${i}" ${done?'disabled':''}>${done?'✓ Opened':'Open'}</button></article>`;
        }).join('');
        panel(752,140,536,528,`<p><b>Today's matches ${runs}</b> · Keys ${keys}</p>${rows}<p><small>One chest per day. Playing matches earns the free open.</small></p>`);
      } else if(page===3){
        actions.set('race',()=>{dialog.close();document.dispatchEvent(new CustomEvent('playmode',{detail:5}));});
        actions.set('boss',()=>{dialog.close();document.dispatchEvent(new CustomEvent('playmode',{detail:6}));});
        actions.set('weekend',()=>open(10));
        actions.set('festival',()=>{dialog.close();openTrail();});
        const hot=(x:number,y:number,w:number,h:number,label:string,act:string)=>{const b=btn(x,y,w,h,label,act);b.className='redoBtn hotspot';return b;};
        hot(440,320,176,56,'Play Race Rush','race');
        hot(976,320,176,56,'Play Boss Battle','boss');
        hot(444,588,176,56,'Weekend Double Coins','weekend');
        hot(980,588,176,56,'Starfruit Festival','festival');
        chip(418,264,220,44,'<span>First snake to 25 wins</span>');
        chip(954,264,220,44,'<span>Boss length 55 · +300</span>');
        chip(422,532,220,44,'<span>Sat & Sun · settlement ×2</span>');
        chip(958,532,220,44,'<span>20 trail levels</span>');
      } else if(page===5){
        const stat=(f:string)=>c.weekly===period?Number(c['weekly'+f])||0:0;
        const values=[stat('wins'),stat('fruit'),stat('score'),stat('team')];
        const goals=[10,500,10000,5]; const wnames=['Win Matches','Eat Apples','Match Score','Team Battles']; const amounts=[10,500,200,8];
        let fraction=0;
        const rows=values.map((v,i)=>{
          const gem=i===0||i===3; const id='5:'+i; const done=c[id]===period; const ready=v>=goals[i]&&!done;
          fraction+=Math.min(1,v/goals[i]);
          if(ready) actions.set('wk'+i,()=>{if(c[id]===period)return;c[id]=period;if(gem)add(0,amounts[i]);else add(amounts[i]);});
          return `<article><div><span>${wnames[i]} · ${amounts[i]} ${gem?'gems':'coins'}</span><small>${num2(v)} / ${num2(goals[i])}</small><progress max="${goals[i]}" value="${Math.min(v,goals[i])}"></progress></div><button data-act="wk${i}" ${ready?'':'disabled'}>${done?'✓ Claimed':ready?'Claim':'Locked'}</button></article>`;
        }).join('');
        const percent=Math.floor(fraction*25);
        const miles=[20,40,60,80].map(t=>{
          const mid='milestone'+t; const done=c[mid]===period; const ready=percent>=t&&!done;
          if(ready) actions.set('mile'+t,()=>{if(c[mid]===period)return;c[mid]=period;c.keys=String((Number(c.keys)||0)+1);});
          return `<button data-act="mile${t}" ${ready?'':'disabled'}>${t}% Key${done?' ✓':''}</button>`;
        }).join(' ');
        panel(448,116,808,608,`<p><b>Weekly Quests</b> · Week progress ${percent}%</p>${rows}<p><b>Weekly Chest</b> — reach milestones to earn keys:</p><p>${miles}</p>`);
      } else if(page===6){
        const month=`${now.getFullYear()}-${now.getMonth()+1}`;
        if(c.passMonth!==month){c.passMonth=month;c.passPremium='';}
        const points=Math.min(30,p.wins+Object.keys(c).filter((k:string)=>k.startsWith('4:')).length+trailCleared*2);
        const premium=c.passPremium==='1';
        const rewardFor=(t:number)=>t%10===0?{coins:300,gems:15}:t%5===0?{coins:0,gems:10}:{coins:80+t*10,gems:0};
        if(!premium) actions.set('passbuy',()=>{if(p.gems>=300){p.gems-=300;c.passPremium='1';}else void alertBox({message:'Premium Season costs 300 gems.'});});
        const tiers=Array.from({length:30},(_,idx)=>idx+1).map(t=>{
          const r=rewardFor(t); const label=`${r.coins?r.coins+' coins':''}${r.coins&&r.gems?' + ':''}${r.gems?r.gems+' gems':''}`;
          const done=c['pass:'+t]===month; const ready=!done&&points>=t;
          if(ready){const rr=r; actions.set('pass'+t,()=>{c['pass:'+t]=month;const mult=premium?2:1;p.coins+=rr.coins*mult;p.earned+=rr.coins*mult;p.gems+=rr.gems*mult;});}
          return `<div class="tier ${done?'done':ready?'ready':''}"><b>Tier ${t}</b><small>${label}${premium?' ×2':''}</small>${done?'<span>✓ Claimed</span>':ready?`<button data-act="pass${t}">Claim</button>`:`<span>${points}/${t} pts</span>`}</div>`;
        }).join('');
        panel(84,282,1216,308,`<p><b>Season Rewards</b> · Season points ${points}/30 · ${premium?'Premium active — every reward doubled':'Free track — Premium doubles every tier'}</p><div class="tierGrid">${tiers}</div>`);
        if(!premium){const pb=btn(1032,598,272,92,'Upgrade to Premium · 300 gems','passbuy'); pb.className='redoBtn gold';}
        else chip(1032,598,272,92,'<span>Premium Active ✓</span>');
      } else if(page===7){
        panel(548,140,720,564,achBodyHTML());
        chip(168,604,248,72,`<span>${unlockedAch().size} / 21 unlocked</span>`);
      } else if(page===8||page===31||page===32){
        const top=[...p.history].sort((a,b)=>b.score-a.score).slice(0,5);
        panel(564,136,676,556,
          `<article><span>Best score</span><b>${num2(p.best)}</b></article><article><span>Wins</span><b>${num2(p.wins)} / ${num2(p.runs)} runs</b></article><article><span>Level</span><b>Lv.${p.level}</b></article>`
          +(top.length?top.map((m,i)=>`<article><span>#${i+1} ${labels[m.mode]}</span><small>${new Date(m.at).toLocaleDateString('en-US')}</small><b>${num2(m.score)}</b></article>`).join(''):'<article>No matches yet — finish a run and your results will appear here.</article>')
          +`<p>Online rankings are not connected in this local version. This is your own record, saved in this browser.</p><button data-page="36">All local matches</button>`);
        chip(176,620,272,56,`<span>You · Best ${num2(p.best)}</span>`);
      } else if(page===9){
        chip(1000,32,292,52,`<span>🪙 ${num2(p.coins)} · 💎 ${num2(p.gems)}</span>`);
        const cards=boosts.map((b,i)=>{const owned=!!(p.queued&(1<<i)); return `<article><span>${BOOST_ICONS[i]} ${b.name}</span><small>${b.effect}</small><b>${boostPrice(i)}</b><button data-order="${i}" ${owned?'disabled':''}>${owned?'Ready':'Buy'}</button></article>`;}).join('');
        panel(96,244,1200,472,`<div class="shopGrid">${cards}</div><p><button data-skins type="button">Skin Shop</button> <small>Boosts take effect in your next normal match.</small></p>`);
      } else if(page===10){
        chip(150,452,390,84,'<span>Play to earn · Free</span>');
        panel(608,140,676,588,`<p>Coins and gems are earned by playing — nothing is charged in this local version.</p><article><span>Play matches</span><small>+2 coins per candy · +10 per KO</small></article><article><span>Win a timed match</span><small>+5 bonus gems</small></article><article><span>Level up</span><small>+50 coins per level</small></article><article><span>Daily Gift (Inbox)</span><small>100 coins + 3 seeds, once a day</small><button data-page="12">Open Inbox</button></article><p><button data-page="4">Daily Quests</button> <button data-page="0">7-Day Check-In</button></p>`);
      } else if(page===11){
        const pref=(k:string,d:string)=>{try{return localStorage.getItem('bloom:'+k)??d;}catch{return d;}};
        const soundOn=pref('sound','on')!=='off'; const musicOn=pref('music','on')!=='off'; const buzzOn=pref('buzz','off')==='on';
        const vis=c.vis||'Friends';
        actions.set('tgSound',()=>{const on=pref('sound','on')!=='off';try{localStorage.setItem('bloom:sound',on?'off':'on');}catch{} setSfxEnabled(!on);});
        actions.set('tgMusic',()=>{const on=pref('music','on')!=='off';try{localStorage.setItem('bloom:music',on?'off':'on');}catch{} setMusicEnabled(!on);});
        actions.set('tgBuzz',()=>{const on=pref('buzz','off')==='on';try{localStorage.setItem('bloom:buzz',on?'off':'on');}catch{} if(!on)navigator.vibrate?.(40);});
        actions.set('tgVis',()=>{c.vis=vis==='Friends'?'Everyone':'Friends';});
        actions.set('link',()=>{void alertBox({message:'Local account\n\nYou are playing as a local guest. Your name, coins, skins and records are saved only in this browser — there is no server sign-in in this version.'});});
        actions.set('savename',()=>{const inp=dialog.querySelector<HTMLInputElement>('#acctName');const v=inp?.value.trim().slice(0,20);if(v)p.name=v;});
        actions.set('logout',()=>{void alertBox({message:'Local guest mode\n\nProgress is saved in this browser. Clearing site data will delete it — there is no cloud account to sign out of.'});});
        const prof=panel(160,172,496,492,`<b>Player Profile</b><label for="acctName">Name</label><input id="acctName" maxlength="20"><p>ID: ${p.playerId}<br>Level ${p.level} · ${p.xpStatus}</p><p><button data-act="link">Link Account</button></p><p><small>Local save only — your progress lives in this browser.</small></p>`);
        const nameInp=prof.querySelector<HTMLInputElement>('#acctName'); if(nameInp)nameInp.value=p.name;
        panel(688,172,552,492,
          `<div class="tglRow"><span>Sound</span><button type="button" class="tgl ${soundOn?'on':''}" data-act="tgSound" aria-pressed="${soundOn}" aria-label="Sound toggle"><i></i></button></div>`
          +`<div class="tglRow"><span>Music</span><button type="button" class="tgl ${musicOn?'on':''}" data-act="tgMusic" aria-pressed="${musicOn}" aria-label="Music toggle"><i></i></button></div>`
          +`<div class="tglRow"><span>Vibration</span><button type="button" class="tgl ${buzzOn?'on':''}" data-act="tgBuzz" aria-pressed="${buzzOn}" aria-label="Vibration toggle"><i></i></button></div>`
          +`<div class="tglRow"><span>Profile Visibility</span><button type="button" class="visBtn" data-act="tgVis" aria-label="Profile visibility">${vis}</button></div>`
          +`<p><small>Friends = only people you share this browser with. Everyone = same in this local version.</small></p>`);
        btn(444,688,224,60,'Save','savename');
        btn(692,688,180,60,'Log Out','logout');
      }
      dialog.replaceChildren(root);
      return;
    }
    const num=(v:number)=>v.toLocaleString('en-US');
    if([8,31,32].includes(page)){
      const top=[...p.history].sort((a,b)=>b.score-a.score).slice(0,5);
      body='<p>Online rankings are not connected in this local version. This is your own record, saved in this browser.</p>'
        +`<article><span>Best score</span><b>${num(p.best)}</b></article>`
        +`<article><span>Wins</span><b>${num(p.wins)} / ${num(p.runs)} runs</b></article>`
        +`<article><span>Level</span><b>Lv.${p.level}</b></article>`
        +(top.length?top.map((m,i)=>`<article>#${i+1} ${labels[m.mode]}<small>${new Date(m.at).toLocaleDateString('en-US')}</small><b>${num(m.score)}</b></article>`).join(''):'<article>No matches yet — finish a run and your results will appear here.</article>')
        +'<button data-page="36">All local matches</button>';
    } else if(page===33){
      body='<article><span>No friends yet</span></article><p>Friend Garden is not connected in this local version — there is nobody to invite, visit or chat with yet.</p><p>Your own garden, coins and records are saved only in this browser.</p>';
    } else if(page===7){
      body = achBodyHTML();
    } else if(page===0){
      const sign = p.claims.sign || '';
      const yesterday = date(-1).toDateString();
      const effStreak = sign === today ? Number(p.claims.streak || 0) : sign === yesterday ? Number(p.claims.streak || 0) : 0;
      const doneCount = effStreak > 0 && effStreak % 7 === 0 ? 7 : effStreak % 7;
      const REW = [
        { label: '100 coins', coins: 100, gems: 0, seeds: 0 },
        { label: '150 coins', coins: 150, gems: 0, seeds: 0 },
        { label: '5 gems', coins: 0, gems: 5, seeds: 0 },
        { label: '250 coins', coins: 250, gems: 0, seeds: 0 },
        { label: '5 seeds', coins: 0, gems: 0, seeds: 5 },
        { label: '10 gems', coins: 0, gems: 10, seeds: 0 },
        { label: '500 coins + 10 gems', coins: 500, gems: 10, seeds: 0 },
      ];
      body = '<p>Check in every day to grow your streak. Missing a day restarts it. Day 7 pays the big prize.</p>'
        + REW.map((r, i) => `<article><span>Day ${i + 1}</span><small>${r.label}</small><b>${i < doneCount ? '✓ Claimed' : i === doneCount ? (sign === today ? 'Today ✓' : 'Next') : ''}</b></article>`).join('');
      if (sign !== today) {
        const next = REW[doneCount % 7];
        actions.set('sign', () => {
          const s = sign === yesterday ? Number(p.claims.streak || 0) + 1 : 1;
          p.claims.streak = String(s);
          p.claims.sign = today;
          p.coins += next.coins; p.earned += next.coins;
          p.gems += next.gems; p.seeds += next.seeds;
        });
        body += `<button data-act="sign">Check In · ${next.label}</button>`;
      } else {
        body += `<article><span>Streak ${Number(p.claims.streak || 0)} days</span><small>Come back tomorrow</small></article>`;
      }
    } else if(page===6){
      const month = `${now.getFullYear()}-${now.getMonth() + 1}`;
      if (p.claims.passMonth !== month) { p.claims.passMonth = month; p.claims.passPremium = ''; }
      const points = Math.min(30, p.wins + Object.keys(p.claims).filter((k) => k.startsWith('4:')).length + trailCleared * 2);
      const premium = p.claims.passPremium === '1';
      const rewardFor = (t: number) => t % 10 === 0 ? { coins: 300, gems: 15 } : t % 5 === 0 ? { coins: 0, gems: 10 } : { coins: 80 + t * 10, gems: 0 };
      body = `<p>Season points ${points}/30 · ${premium ? 'Premium active — every reward doubled' : 'Free track — Premium doubles every tier reward'}</p>`;
      if (!premium) {
        actions.set('passbuy', () => {
          if (p.gems >= 300) { p.gems -= 300; p.claims.passPremium = '1'; }
          else void alertBox({ message: 'Premium Season costs 300 gems.' });
        });
        body += '<button data-act="passbuy">Unlock Premium · 300 gems</button>';
      }
      for (let t = 1; t <= 30; t++) {
        const r = rewardFor(t);
        const label = `${r.coins ? r.coins + ' coins' : ''}${r.coins && r.gems ? ' + ' : ''}${r.gems ? r.gems + ' gems' : ''}`;
        if (p.claims['pass:' + t] === month) {
          body += `<article><span>Tier ${t}</span><small>${label}${premium ? ' + Premium' : ''}</small><b>✓ Claimed</b></article>`;
        } else if (points >= t) {
          actions.set('pass' + t, () => {
            p.claims['pass:' + t] = month;
            const mult = premium ? 2 : 1;
            p.coins += r.coins * mult; p.earned += r.coins * mult;
            p.gems += r.gems * mult;
          });
          body += `<article><span>Tier ${t}</span><small>${label}${premium ? ' ×2 Premium' : ''}</small><button data-act="pass${t}">Claim</button></article>`;
        } else {
          body += `<article><span>Tier ${t}</span><small>${label} · ${points}/${t} pts</small></article>`;
        }
      }
    } else if(page===10){
      body='<p>Coins and gems in this local version are earned by playing — nothing is charged.</p>'
        +'<article><span>Play matches</span><small>+2 coins per candy · +10 per KO</small></article>'
        +'<article><span>Win a timed match</span><small>+5 bonus gems</small></article>'
        +'<article><span>Level up</span><small>+50 coins per level</small></article>'
        +'<article><span>Daily Gift (Inbox)</span><small>100 coins + 3 seeds, once a day</small><button data-page="12">Open Inbox</button></article>'
        +'<button data-page="4">Daily Quests</button> <button data-page="0">7-Day Check-In</button>';
    } else if(page===36){
      body+='Last 30 matches · your local record';
      body+=p.history.length?[...p.history].sort((a,b)=>b.score-a.score).map((m,i)=>`<article>#${i+1} ${labels[m.mode]}<small>${new Date(m.at).toLocaleDateString('en-US')}</small><b>${num(m.score)}</b></article>`).join(''):'<article>No matches yet — finish a run and your results will appear here.</article>';
    } else if(page===9){
      dialog.replaceChildren();
      dialog.dataset.frame='21';
      gardenPage(dialog,21,0);
      if(message) void alertBox({message});
      return;
    } else if(page===12){
      if (p.claims.inbox !== today) actions.set('inbox', () => {
        p.claims.inbox = today;
        p.coins += 100;
        p.earned += 100;
        p.seeds += 3;
      });
      inbox(dialog, category, selected, !actions.has('inbox'), message);
      return;
    } else {
      const scene=[27,28,29,34,24,25,35,26,0,0,0,42][page] || 0;
      if(scene){
        clubScene(dialog,scene,actions,period,runs,chest,i=>{chest=i;render()},message);
        if(page===3){
          const bar=document.createElement('div'); bar.className='modeLinks';
          bar.innerHTML='<button data-act="race" type="button">🏁 Race Mode</button><button data-act="boss" type="button">🐉 Boss Snake</button>';
          dialog.append(bar);
          actions.set('race',()=>{dialog.close();document.dispatchEvent(new CustomEvent('playmode',{detail:5}));});
          actions.set('boss',()=>{dialog.close();document.dispatchEvent(new CustomEvent('playmode',{detail:6}));});
        }
        return;
      }
      body=`<article><span id="localName"></span><b>Lv.${p.level}</b></article><p>Local save · Your nickname, records, assets and claim history are stored in this browser. Clearing site data will delete your progress.</p><button data-page="8">View Local Rankings</button>`;
    }
    const title=names[page]??([8,31,32].includes(page)?'Local Rankings':page===33?'Friend Garden':page===36?'Local Records':'Garden Benefits');
    const scroll = dialog.scrollTop;
    dialog.innerHTML=`<header><img alt="" src="/player/portrait.webp"><h2 id="clubTitle">${title}</h2><button data-page="-1">Back</button></header><aside>${p.coins} Coins · ${p.gems} Gems ${page>=0&&page<=6?'<time></time>':''}</aside><output role="status"></output>${body}`;
    dialog.querySelector('output')!.textContent=message;
    { const localName=dialog.querySelector('#localName'); if(localName) localName.textContent=p.name; }
    dialog.scrollTop=scroll;
  }
  const rankings=[8,31,32];
  let fromJourney=false;
  function open(index:number,journey=false) {
    fromJourney=journey;
    checkAchievements();
    if(index===4){ openDaily(); return; }
    if (index === 12) category = selected = 0;
    tick(); page=index; dialog.scrollTop=0; render(); if(!dialog.open) dialog.showModal(); tick();
  }
  document.getElementById('rewards')!.onclick=()=>open(-1);
  document.getElementById('shop')!.onclick=()=>{ document.querySelector<HTMLDialogElement>('#hub')!.close(); open(9); };
  // The home forest "Daily Challenge" button opens the daily-quests screen
  // (capture phase, so it runs before the generic data-link mode shortcut).
  document.addEventListener('click',e=>{
    if(!(e.target as Element).closest?.('[data-link="daily"]')) return;
    e.stopPropagation();
    document.querySelector<HTMLDialogElement>('#prefs')?.close();
    openDaily();
  },true);
  dialog.addEventListener('store',e=>open((e as CustomEvent).detail));
  dialog.onclick=async e=>{
    const b=(e.target as Element).closest('button');
    if(!b || b.disabled || !dialog.contains(b)) return;
    if (b.dataset.category || b.dataset.mail) {
      if (b.dataset.category) category = Number(b.dataset.category);
      selected = Number(b.dataset.mail ?? category);
      render();
      return dialog.querySelector<HTMLButtonElement>(`#${b.id}`)?.focus();
    }
    if(b.hasAttribute('data-skins')) { dialog.close(); return draw(7); }
    if(b.dataset.order) {
      const item=Number(b.dataset.order);
      const product=boosts[item];
      if(!product || p.queued & (1<<item)) return;
      if(p[product.currency]<product.price) { alertBox({message:`Insufficient balance. Needs ${boostPrice(item)}`}); return; }
      if(!await confirmBox({title:product.name, icon:BOOST_ICONS[item], price:boostPrice(item), message:`${product.effect}. Takes effect in your next normal match; levels do not consume it.`, confirmLabel:'Buy'})) return;
      render(p.order(item)?'Ready. Takes effect in your next normal match':'Purchase failed. Nothing was charged');
      return refresh();
    }
    if(b.dataset.page) {
      const next=Number(b.dataset.page);
      if(next===-1&&fromJourney) return open(6);
      return next===-2?dialog.close():open(next,rankings.includes(next)&&(page===6||fromJourney));
    }
    if(Date.now()>=deadline) return open(page);
    const act=actions.get(b.dataset.act!);
    if(!act) return;
    const snapshot=JSON.stringify(p);
    act();
    const ok=p.commit(snapshot);
    checkAchievements(); refresh(); render(ok?page===12?'Claimed 100 coins and 3 seeds':`Rewards received · ${p.xpStatus}`:'Save failed. Please try again'); tick();
  };
}
