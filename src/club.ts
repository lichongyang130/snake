import './club.css';
import { clubScene } from './clubScene.ts';
import { gardenPage } from './garden.ts';
import { inbox } from './inbox.ts';
import { player as p, boosts, boostPrice } from './progress.ts';
import { draw } from './player.ts';
import { labels } from './battle.ts';

export function mountClub(refresh: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#club')!;
  const names = ['7日签到','在线奖励','宝箱','活动','每日任务','每周任务','赛季奖励 · Gold III 预览，非实际段位','成就','本地排行','花园商店','充值','账号与隐私'];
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
    if (clock) clock.textContent = [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':') + ' 后重置';
  }
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{previous=Date.now(); if(document.hidden) p.save(); else tick();});
  window.addEventListener('pagehide',()=>p.save());
  function render(message = '') {
    dialog.dataset.frame=String(page===9?21:page===10?23:0);
    actions.clear();
    const now = new Date(), today = now.toDateString();
    const date = (offset:number) => new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
    const start = page===6 ? 1-now.getDate() : page===5 ? -(now.getDay()+6)%7 : 0;
    const period = date(start).toDateString();
    deadline = +(page===6 ? new Date(now.getFullYear(),now.getMonth()+1,1) : date(page===5 ? start+7 : 1));
    let runs = 0;
    for(let i=start;i<=0;i++) runs += p.days[date(i).toDateString()] || 0;
    let body = '';
    const scene=[27,28,29,34,24,25,35,26,30,0,0,42][page] || ([31,32,33,39].includes(page)?page:0);
    if(scene){
      clubScene(dialog,scene,actions,period,runs,chest,i=>{chest=i;render()},message);
      return;
    }
    if ([9,10,38,41].includes(page)) {
      dialog.replaceChildren();
      const frame=page===9?21:page===10?23:page;
      dialog.dataset.frame=String(frame);
      gardenPage(dialog,frame,0);
      if(message) alert(message);
      return;
    }
    if (page === 12) {
      if (p.claims.inbox !== today) actions.set('inbox', () => {
        p.claims.inbox = today;
        p.coins += 100;
        p.earned += 100;
        p.seeds += 3;
      });
      inbox(dialog, category, selected, !actions.has('inbox'), message);
      return;
    }
    if(page<0) {
      body += `<article>${p.xpStatus} · 每升一级 +50 金币</article>`;
      body += '<button data-page="12">收件箱 · Inbox</button><button data-page="33">好友花园 · 好友与聊天示例，未联网</button>';
      body += '<button data-page="38">花园商店</button><button data-page="41">金币特惠</button><button data-page="39">账号与协议</button>';
      ['每日福利','成长挑战','花园服务'].forEach((group,i)=>{
        body+=`<h3>${group}</h3><nav>`+names.slice(i*4,i*4+4).map((name,j)=>`<button data-page="${4*i+j}"><img alt="" src="/battle/quick${(4*i+j)%8}.webp">${name}</button>`).join('')+'</nav>';
      });
    } else if(page===36) {
      body+='最近 30 场 · 联网排行未开放';
      body+=p.history.length?[...p.history].sort((a,b)=>b.score-a.score).map((m,i)=>`<article>#${i+1} ${labels[m.mode]}<small>${new Date(m.at).toLocaleDateString()}</small><b>${m.score}</b></article>`).join(''):'<article>完成一局后查看成绩</article>';
    }
    else body=`<article><span id="localName"></span>Lv.${p.level}</article><p>本机游客存档 · 昵称、战绩、资产和领取记录保存在此浏览器。清除站点数据将丢失进度。</p><p>账号绑定、云同步、实名及法律验证未开放。</p><button data-page="8">查看本地记录</button>`;
    const scroll = dialog.scrollTop;
    dialog.innerHTML=`<header><img alt="" src="/player/portrait.webp"><h2 id="clubTitle">${names[page]??'花园福利'}</h2><button data-page="${page<0?-2:-1}">${page<0?'关闭':'返回'}</button></header><aside>${p.coins} 金币 · ${p.gems} 宝石 ${page>=0&&page<=6?'<time></time>':''}</aside><output role="status"></output>${body}`;
    dialog.querySelector('output')!.textContent=message;
    if(page===11) dialog.querySelector('#localName')!.textContent=p.name;
    dialog.scrollTop=scroll;
  }
  const rankings=[8,31,32];
  let fromJourney=false;
  function open(index:number,journey=false) {
    fromJourney=journey;
    if (index === 12) category = selected = 0;
    tick(); page=index; dialog.scrollTop=0; render(); if(!dialog.open) dialog.showModal(); tick();
  }
  document.getElementById('rewards')!.onclick=()=>open(-1);
  document.getElementById('shop')!.onclick=()=>{ document.querySelector<HTMLDialogElement>('#hub')!.close(); open(9); };
  dialog.addEventListener('store',e=>open((e as CustomEvent).detail));
  dialog.onclick=e=>{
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
      if(p[product.currency]<product.price) return alert(`余额不足，需要 ${boostPrice(item)}`);
      if(!confirm(`${product.name}：${product.effect}。下一场普通局生效，关卡不消耗。确认花费 ${boostPrice(item)}？`)) return;
      render(p.order(item)?'已备好，下一场普通局生效':'购买失败，未扣款');
      return refresh();
    }
    if(b.dataset.page) {
      const next=Number(b.dataset.page);
      if(next===33&&page===31&&!confirm('好友与聊天示例，未联网。是否进入？')) return;
      if(rankings.includes(next)&&!rankings.includes(page)&&!confirm('全球、好友和赛季排行均为示例榜，非联网排名。是否进入？')) return;
      if(next===-1&&fromJourney) return open(6);
      return next===-2?dialog.close():open(next,rankings.includes(next)&&(page===6||fromJourney));
    }
    if(Date.now()>=deadline) return open(page);
    const act=actions.get(b.dataset.act!);
    if(!act) return;
    const snapshot=JSON.stringify(p);
    act();
    const ok=p.commit(snapshot);
    refresh(); render(ok?page===12?'已领取 100 金币和 3 颗种子':`奖励已到账 · ${p.xpStatus}`:'存档失败，请重试'); tick();
  };
}
