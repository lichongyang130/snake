import './club.css';
import { openDaily } from './daily.ts';
import { alertBox, confirmBox } from './dialog.ts';
import { clubScene } from './clubScene.ts';
import { gardenPage } from './garden.ts';
import { inbox } from './inbox.ts';
import { player as p, boosts, boostPrice, skins, titleNames } from './progress.ts';
import { draw } from './player.ts';
import { labels } from './battle.ts';
import { achBodyHTML, checkAchievements, unlockedAch, ACH } from './achievements.ts';
import { cleared as trailCleared, CHAPTERS, openTrail, levels, getStars } from './levels.ts';
import { setMusicEnabled, setSfxEnabled } from './music.ts';
import { CROPS, parseBeds, serializeBeds, bedState, bedRemaining, plantBed, harvestBed, waterAll, parseDecor, serializeDecor, type Bed, type DecorState } from './gardenState.ts';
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
  const ENRICH_PAGES = [34, 35, 37, 33, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67];
  const P1_PAGES = [33, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67];
  let page = -1, deadline = 0, previous = Date.now();
  const actions = new Map<string, () => void>();
  let category = 0, selected = 0, chest=0;
  let seedType = 0, selDeco = -1, legalDoc = 0;
  let notifFilter = 'All', collTab = 0, storyChap = 0, storyLevel = 0, onboardStep = 0, mapTool = 'T', chatFriend = '', selFriend = '', rankTab = 0, helpCtrl = 'Touch', evDay = 0, faqOpen = -1, faqQuery = '', friendQuery = '', versusMode = 'Race to 25';
  const BED_POS: [number, number][] = [[36.7,17.6],[27.3,33.2],[51.6,35.2],[17.1,45.6],[41.1,46.9],[24.7,61.2],[61.0,43.6],[48.3,63.2],[38.2,74.2],[76.7,37.1],[89.0,47.5],[67.2,71.0]];
  const DECOR_HOME: [number, number][] = [[32,42],[52,34],[68,40],[24,66],[82,70]];
  const decoUnlocked = (ci: number) => trailCleared >= (ci + 1) * 4;
  function gardenBeds(): Bed[] { return parseBeds(p.claims.garden, Date.now()); }
  function saveGarden(beds: Bed[]) { p.claims.garden = serializeBeds(beds); }
  function decorState(): DecorState {
    const s = parseDecor(p.claims.decor);
    if (!p.claims.decor) CHAPTER_DECO.forEach((_, ci) => { if (decoUnlocked(ci)) s.placed[ci] = { x: DECOR_HOME[ci][0], y: DECOR_HOME[ci][1] }; });
    return s;
  }
  function saveDecor(s: DecorState) { p.claims.decor = serializeDecor(s); }
  function refreshBedLabels() {
    if (page !== 34 || !document.querySelector('[data-bed-state]')) return;
    const beds = gardenBeds(), now = Date.now();
    document.querySelectorAll<HTMLElement>('[data-bed-state]').forEach(el => {
      const bed = beds[Number(el.dataset.bedState)];
      el.textContent = !bed || bed.t < 0 ? '' : bedState(bed, now) === 'ready' ? `${CROPS[bed.t].icon} Harvest!` : `${CROPS[bed.t].icon} ${bedRemaining(bed, now)}s`;
    });
    const rc = dialog.querySelector('#gardenReady');
    if (rc) rc.textContent = String(beds.filter(b => bedState(b, now) === 'ready').length);
  }
  function tick() {
    const now = new Date(), today = now.toDateString();
    if (p.onlineDay !== today) { p.onlineDay = today; p.online = 0; previous = +now; }
    const before = Math.floor(p.online / 10);
    if (!document.hidden) p.online += Math.max(0, Math.min(2, (+now - previous)/1000));
    previous = +now;
    if (before !== Math.floor(p.online / 10)) p.save();
    if (!dialog.open) return;
    if (+now >= deadline || (page === 1 && before !== Math.floor(p.online / 10))) render();
    if(page===34) refreshBedLabels();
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
    dialog.dataset.frame=String(page===-1?44:(REDO_PAGES.includes(page)||ENRICH_PAGES.includes(page))?'redo':page===9?21:0);
    dialog.classList.toggle('benefits',page===-1);
    dialog.classList.toggle('redo',REDO_PAGES.includes(page)||ENRICH_PAGES.includes(page));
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
      const pill=(label:string,dest:number,x:number,w:number)=>{const b=document.createElement('button');b.type='button';b.className='hubPill';b.textContent=label;b.setAttribute('aria-label',label);b.dataset.page=String(dest);b.style.cssText=`left:${x}%;top:84.6%;width:${w}%;height:6.2%`;root.append(b);};
      pill('🌱 My Garden',34,1.8,11.6);
      pill('🎨 Decorate',35,14.2,11.6);
      pill('✨ More',67,26.6,11.6);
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

    if (P1_PAGES.includes(page)) {
      // P1 set: retention / social / help pages over their effect artwork
      // (/enrich 03,05-23 and /missing 01-06,08-10, all 1376x768). Everything
      // persists in player.claims JSON strings — the save format is unchanged.
      const P1_IMG: Record<number, string> = {
        33: '/missing/01-friend-garden.png', 38: '/enrich/03-star-milestones.png',
        39: '/enrich/05-notification-center.png', 40: '/enrich/06-wardrobe-expansion.png',
        41: '/enrich/07-collection-codex.png', 42: '/enrich/08-settings-expanded.png',
        43: '/enrich/09-lucky-wheel.png', 44: '/enrich/10-monthly-calendar.png',
        45: '/enrich/11-welcome-back.png', 46: '/enrich/12-pet-companion.png',
        47: '/enrich/13-weekend-tournament.png', 48: '/enrich/14-gift-code.png',
        49: '/enrich/15-chapter-story.png', 50: '/enrich/16-onboarding.png',
        51: '/enrich/17-practice-field.png', 52: '/enrich/18-local-versus-lobby.png',
        53: '/enrich/19-map-workshop.png', 54: '/enrich/20-support-faq.png',
        55: '/enrich/21-changelog.png', 56: '/enrich/22-event-calendar.png',
        57: '/enrich/23-share-card.png', 59: '/missing/02-add-friends.png',
        60: '/missing/03-visit-friend-garden.png', 61: '/missing/04-friend-profile.png',
        62: '/missing/05-chat.png', 63: '/missing/06-online-rankings.png',
        64: '/missing/08-help-tutorial.png', 65: '/missing/09-level-briefing.png',
        66: '/missing/10-third-party-login.png', 67: '/garden-benefits.png',
      };
      const P1_TITLES: Record<number, string> = {
        33: 'Friend Garden', 38: 'Star Rewards', 39: 'Notifications', 40: 'Wardrobe',
        41: 'Collection', 42: 'Settings', 43: 'Lucky Spin', 44: 'Monthly Check-In',
        45: 'Welcome Back', 46: 'Pet Companion', 47: 'Weekend Cup', 48: 'Gift Code',
        49: 'Chapter Story', 50: 'Getting Started', 51: 'Practice Field', 52: 'Local Versus',
        53: 'Map Workshop', 54: 'Help & Support', 55: "What's New", 56: 'Event Calendar',
        57: 'Share Achievement', 59: 'Add Friends', 60: 'Visit Friend Garden',
        61: 'Friend Profile', 62: 'Chats', 63: 'Online Rankings', 64: 'How to Play',
        65: 'Level Briefing', 66: 'Link Account', 67: 'More in the Garden',
      };
      const root = document.createElement('section');
      root.className = 'redoPage';
      root.setAttribute('aria-label', P1_TITLES[page] ?? 'Garden Benefits');
      root.style.backgroundImage = `url(${P1_IMG[page]})`;
      const box = (el: HTMLElement, x: number, y: number, w: number, h: number) => { el.style.cssText += `left:${x / 13.76}%;top:${y / 7.68}%;width:${w / 13.76}%;height:${h / 7.68}%`; return el; };
      const panel = (x: number, y: number, w: number, h: number, html = '') => { const d = document.createElement('div'); d.className = 'redoPanel'; d.innerHTML = html; box(d, x, y, w, h); root.append(d); return d; };
      const chip = (x: number, y: number, w: number, h: number, html: string) => { const d = document.createElement('div'); d.className = 'redoChip'; d.innerHTML = html; box(d, x, y, w, h); root.append(d); return d; };
      const btn = (x: number, y: number, w: number, h: number, label: string, act?: string) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'redoBtn'; b.textContent = label; b.setAttribute('aria-label', label); if (act) b.dataset.act = act; box(b, x, y, w, h); root.append(b); return b; };
      const back = (dest = -1) => { const b = btn(22, 16, 118, 46, '← Back'); b.dataset.page = String(dest); };
      const out = document.createElement('output'); out.setAttribute('role', 'status'); out.textContent = message; root.append(out);
      const num = (v: number) => v.toLocaleString('en-US');
      const jget = (k: string, def: any) => { try { const v = JSON.parse(p.claims[k] ?? 'null'); return v ?? def; } catch { return def; } };
      const jset = (k: string, v: any) => { p.claims[k] = JSON.stringify(v); };
      const claimed = (k: string) => p.claims[k] === '1';
      const grant = (k: string, coins = 0, gems = 0, seeds = 0) => { if (claimed(k)) return false; p.claims[k] = '1'; p.coins += coins; p.earned += coins; p.gems += gems; p.seeds += seeds; return true; };
      const totalStars = () => levels.reduce((s, _l, i) => s + (getStars(i) || 0), 0);
      const closeAndPlay = (detail: number) => { dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail })); };
      const selStyle = 'background:linear-gradient(#ffec84,#ffb52e)';
      type Friend = { name: string; level: number; title: string; online: boolean; score: number; wins: number; likes: number };
      const DEFAULT_FRIENDS: Friend[] = [
        { name: 'Flora', level: 12, title: 'Sprout Master', online: true, score: 52000, wins: 142, likes: 128 },
        { name: 'Pip', level: 9, title: 'Bloom Herald', online: true, score: 34000, wins: 88, likes: 64 },
        { name: 'Natina', level: 11, title: 'Bloom Herald', online: false, score: 41000, wins: 121, likes: 97 },
      ];
      const getFriends = (): Friend[] => { const f = jget('friends', null); if (Array.isArray(f)) return f as Friend[]; jset('friends', DEFAULT_FRIENDS); return [...DEFAULT_FRIENDS]; };
      const findFriend = (name: string): Friend => getFriends().find(f => f.name === name) ?? DEFAULT_FRIENDS[0];
      const saveFriend = (f: Friend) => { const fs = getFriends(); const i = fs.findIndex(x => x.name === f.name); if (i >= 0) fs[i] = f; else fs.push(f); jset('friends', fs); };

      if (page === 38) {
        // Star milestones: real star total from the trail save.
        back();
        const stars = totalStars();
        const TIERS = [
          { at: 10, label: '200 Coins', coins: 200, gems: 0, seeds: 0 },
          { at: 20, label: '10 Gems', coins: 0, gems: 10, seeds: 0 },
          { at: 30, label: 'Skin Voucher (unlocks a free skin)', coins: 0, gems: 0, seeds: 0 },
          { at: 40, label: '500 Coins', coins: 500, gems: 0, seeds: 0 },
          { at: 50, label: '30 Gems', coins: 0, gems: 30, seeds: 0 },
          { at: 60, label: 'Golden Frame + 100 Coins', coins: 100, gems: 0, seeds: 0 },
        ];
        chip(588, 104, 200, 88, `<span>⭐ Stars</span><b style="font-size:2cqw">${stars} / 60</b>`);
        const next = TIERS.find(t => stars < t.at);
        panel(170, 205, 1036, 480, `<b style="font-size:1.8cqw">Star Rewards</b><p>Stars come from clearing Bloom Trail levels (up to 3 each). Reach a milestone to claim it.</p>`
          + TIERS.map((t, i) => {
            const done = claimed('milestone' + t.at), open = stars >= t.at;
            return `<div class="p1Row"><span class="grow"><b>${t.at} ★</b> · ${t.label}</span><span>${done ? '✓ Claimed' : open ? `<button type="button" data-act="mile${i}">Claim</button>` : `🔒 ${stars}/${t.at}`}</span></div>`;
          }).join('')
          + `<p>${stars >= 60 ? 'All milestones claimed — legendary gardener! 🌟' : `Next reward at ${next!.at} stars (${next!.label}).`}</p>`);
        TIERS.forEach((t, i) => actions.set('mile' + i, () => {
          if (totalStars() < t.at) return `You need ${t.at} stars for this reward.`;
          if (!grant('milestone' + t.at, t.coins, t.gems, t.seeds)) return 'Already claimed.';
          if (t.at === 30) {
            const idx = skins.findIndex((_, j) => !p.owned.includes(j));
            if (idx >= 0) { p.owned.push(idx); return `${skins[idx]} unlocked with your Skin Voucher! 🎨`; }
            p.coins += 200; p.earned += 200; return 'Skin Voucher redeemed: +200 coins (all skins owned).';
          }
          if (t.at === 60) { p.claims.goldenFrame = '1'; return 'Golden Frame unlocked in the Wardrobe! +100 coins 🖼️'; }
          return `Claimed: ${t.label} 🎁`;
        }));
      } else if (page === 39) {
        // Notification center: built from real account events; read state persists.
        back();
        const firstAch = ACH.find(a => unlockedAch().has(a.id))?.name ?? 'Clear your first level';
        const NOTIFS = [
          { id: 'lvl', cat: 'Rewards', title: 'Level Up!', text: `You reached Lv.${p.level}`, when: 'now' },
          { id: 'ach', cat: 'Achievements', title: 'Achievement unlocked', text: firstAch, when: '4h ago' },
          { id: 'season', cat: 'Rewards', title: 'Season Rewards', text: 'Tier rewards are ready to claim in Season Rewards', when: '1d ago' },
          { id: 'daily', cat: 'System', title: 'Daily Gift', text: p.claims.inbox === today ? 'Claimed today ✓' : '100 coins + 3 seeds waiting in your Inbox', when: '1d ago' },
          { id: 'weekend', cat: 'System', title: 'Weekend Double Coins', text: 'Double coins every Saturday and Sunday', when: '2d ago' },
        ];
        const read = new Set((p.claims.notifRead || '').split(',').filter(Boolean));
        const unread = NOTIFS.filter(n => !read.has(n.id)).length;
        ['All', 'Rewards', 'Achievements', 'System'].forEach((c, i) => {
          const b = btn(96 + i * 215, 120, 195, 48, `${c} (${c === 'All' ? NOTIFS.length : NOTIFS.filter(n => n.cat === c).length})`, 'nf' + i);
          if (notifFilter === c) b.classList.add('gold');
          actions.set('nf' + i, () => { notifFilter = c; return `Showing ${c} notifications.`; });
        });
        chip(1000, 112, 230, 64, `<span>🔔 Unread</span><b style="font-size:1.8cqw">${unread}</b>`);
        const shown = NOTIFS.filter(n => notifFilter === 'All' || n.cat === notifFilter);
        panel(96, 186, 1184, 440, shown.length ? shown.map(n =>
          `<div class="p1Row"><span class="grow"><b>${read.has(n.id) ? '' : '● '}${n.title}</b><br><small>${n.text}</small></span><span><small>${n.when}</small> ${read.has(n.id) ? '' : `<button type="button" data-act="nr_${n.id}">Read</button>`}</span></div>`).join('')
          : '<p>No notifications here yet. Play a match to earn some! 🐍</p>');
        btn(1040, 650, 240, 50, 'Mark all read', 'nrAll');
        NOTIFS.forEach(n => actions.set('nr_' + n.id, () => {
          const s = new Set((p.claims.notifRead || '').split(',').filter(Boolean)); s.add(n.id);
          p.claims.notifRead = [...s].join(','); return `Marked “${n.title}” as read.`;
        }));
        actions.set('nrAll', () => { p.claims.notifRead = NOTIFS.map(n => n.id).join(','); return 'All notifications marked as read ✓'; });
      } else if (page === 40) {
        // Wardrobe expansion: cosmetic trail effect / hat / frame + colour,
        // with real unlock conditions. Stored in claims.wardrobe.
        back();
        const ward = jget('wardrobe', { trail: 'Sparkles', hat: 'Leaf Hat', frame: 'Wooden Frame', color: 0 }) as { trail: string; hat: string; frame: string; color: number };
        const starsNow = totalStars();
        const GROUPS: { key: string; label: string; items: { name: string; locked: boolean; need?: string }[] }[] = [
          { key: 'trail', label: 'Trail Effects', items: [
            { name: 'Sparkles', locked: false }, { name: 'Rainbow', locked: false }, { name: 'Leaves', locked: false },
            { name: 'Stars', locked: starsNow < 30, need: 'Earn 30 ★' } ] },
          { key: 'hat', label: 'Hats & Accessories', items: [
            { name: 'Leaf Hat', locked: false }, { name: 'Flower', locked: false },
            { name: 'Crown', locked: trailCleared < 8, need: 'Clear Chapter 2' }, { name: 'Bow', locked: false } ] },
          { key: 'frame', label: 'Avatar Frames', items: [
            { name: 'Wooden Frame', locked: false },
            { name: 'Golden Frame', locked: p.claims.goldenFrame !== '1', need: '60 ★ milestone' },
            { name: 'Flower Frame', locked: false },
            { name: 'Mythic Frame', locked: trailCleared < 20, need: 'Clear all chapters' } ] },
        ];
        const WARD_COLORS = ['#389ffd', '#fe609f', '#ff8739', '#20dfab', '#ffbc14', '#9948fc'];
        panel(60, 105, 520, 560, `<div style="text-align:center;font-size:7cqw;line-height:1.2">🐍</div>
          <p style="text-align:center">Trail: <b>${ward.trail}</b> · Hat: <b>${ward.hat}</b><br>Frame: <b>${ward.frame}</b></p>
          <p style="text-align:center">${WARD_COLORS.map((c, i) => `<button type="button" data-act="wcol${i}" aria-label="Colour ${i + 1}" style="background:${c};${ward.color === i ? 'outline:.3cqw solid #5d3410' : ''}">&nbsp;</button>`).join('')}</p>
          <p><small>Your snake: ${skins[p.skin]} · ${ward.frame} · ${ward.trail} trail · ${ward.hat}. Cosmetics preview — your equipped skin stays ${skins[p.skin]}.</small></p>`);
        panel(610, 105, 705, 560, GROUPS.map(g =>
          `<p><b>${g.label}</b></p>` + g.items.map((it, i) => {
            const equipped = ward[g.key as 'trail' | 'hat' | 'frame'] === it.name;
            return `<div class="p1Row"><span class="grow">${it.name}</span><span>${it.locked ? `🔒 ${it.need}` : equipped ? '<b>Equipped ✓</b>' : `<button type="button" data-act="ward_${g.key}_${i}">Equip</button>`}</span></div>`;
          }).join('')).join(''));
        GROUPS.forEach(g => g.items.forEach((it, i) => actions.set(`ward_${g.key}_${i}`, () => {
          if (it.locked) return `${it.name} is locked — ${it.need}.`;
          const w = jget('wardrobe', { trail: 'Sparkles', hat: 'Leaf Hat', frame: 'Wooden Frame', color: 0 }); w[g.key] = it.name; jset('wardrobe', w);
          return `${it.name} equipped! ✨`;
        })));
        WARD_COLORS.forEach((c, i) => actions.set('wcol' + i, () => {
          const w = jget('wardrobe', { trail: 'Sparkles', hat: 'Leaf Hat', frame: 'Wooden Frame', color: 0 }); w.color = i; jset('wardrobe', w);
          return `Wardrobe colour ${i + 1} selected 🎨`;
        }));
      } else if (page === 41) {
        // Collection codex: live completion across skins / titles / achievements / decor.
        back();
        const achSet = unlockedAch();
        const achDone = achSet.size;
        const titleNeed = [0, 3, 6, 9, 12, 15];
        const TABS = [`Skins ${p.owned.length}/8`, `Titles`, `Achievements ${achDone}/21`, `Garden Decor`];
        TABS.forEach((t, i) => {
          const b = btn(120 + i * 290, 104, 270, 52, t, 'coll' + i);
          if (collTab === i) b.classList.add('gold');
          actions.set('coll' + i, () => { collTab = i; return `Collection: ${t}.`; });
        });
        let body = '';
        if (collTab === 0) {
          body = skins.map((s, i) => `<div class="p1Row"><span class="grow">${p.owned.includes(i) ? '🐍' : '🔒'} <b>${s}</b></span><span>${p.skin === i ? '<b>Equipped ✓</b>' : p.owned.includes(i) ? `<button type="button" data-act="eq${i}">Equip</button>` : `${['', 300, 500, 500, 100, 200, 300, 800][i]} ${[4, 5, 6].includes(i) ? 'gems' : 'coins'} in Skin Shop`}</span></div>`).join('');
          skins.forEach((_, i) => actions.set('eq' + i, () => { p.equip(i); return `${skins[i]} equipped! 🐍`; }));
        } else if (collTab === 1) {
          body = titleNames.map((t, i) => `<div class="p1Row"><span class="grow">🏅 <b>${t}</b></span><span>${p.title === i ? '<b>Equipped ✓</b>' : achDone >= titleNeed[i] ? `<button type="button" data-act="eqt${i}">Equip</button>` : `🔒 ${achDone}/${titleNeed[i]} achievements`}</span></div>`).join('');
          titleNames.forEach((_, i) => actions.set('eqt' + i, () => {
            if (achDone < titleNeed[i]) return `Unlock ${titleNeed[i]} achievements to earn this title.`;
            p.title = i; return `Title set to ${titleNames[i]} 🏅`;
          }));
        } else if (collTab === 2) {
          body = achBodyHTML() + `<p><button type="button" data-page="7">Open full Achievements page</button></p>`;
        } else {
          body = CHAPTER_DECO.map((d, ci) => {
            const un = trailCleared >= (ci + 1) * 4;
            return `<div class="p1Row"><span class="grow">${d.svg.replace('<svg', '<svg width="34" height="34"')} <b>${d.label}</b></span><span>${un ? '✓ Decorated' : `🔒 Clear Chapter ${ci + 1}: ${CHAPTERS[ci].name}`}</span></div>`;
          }).join('') + `<p><button type="button" data-page="35">Open Decorate Editor</button></p>`;
        }
        const fracs = [p.owned.length / 8, Math.min(1, achDone / 15), achDone / 21, trailCleared / 20];
        const pct = Math.round(fracs.reduce((a, b) => a + b, 0) / 4 * 100);
        chip(1120, 104, 200, 64, `<span>🏆 ${pct}%</span><b>Complete</b>`);
        panel(120, 180, 1136, 500, body);
      } else if (page === 42) {
        // Expanded settings: sound/music/vibration (real), control style,
        // language label, graphics preset, accessibility flags, save tools.
        back();
        const pref = (k: string, d: string) => { try { return localStorage.getItem('bloom:' + k) ?? d; } catch { return d; } };
        const setPref = (k: string, v: string) => { try { localStorage.setItem('bloom:' + k, v); } catch {} };
        const soundOn = pref('sound', 'on') !== 'off', musicOn = pref('music', 'on') !== 'off', buzzOn = pref('buzz', 'off') === 'on';
        const misc = jget('prefs2', { ctrl: 'Joystick', lang: 'English', cb: false, rm: false, lt: false }) as { ctrl: string; lang: string; cb: boolean; rm: boolean; lt: boolean };
        const saveMisc = () => jset('prefs2', misc);
        const tgl = (label: string, on: boolean, actKey: string) => `<div class="tglRow"><span>${label}</span><button type="button" class="tgl ${on ? 'on' : ''}" data-act="${actKey}" aria-pressed="${on}" aria-label="${label} toggle"><i></i></button></div>`;
        panel(70, 110, 590, 280, `<b style="font-size:1.6cqw">Sound & Controls</b>`
          + tgl('Music', musicOn, 's2Music') + tgl('Sound Effects', soundOn, 's2Sound') + tgl('Vibration', buzzOn, 's2Buzz')
          + `<div class="p1Row"><span class="grow">Steer with</span><span><button type="button" data-act="s2CtrlJ" ${misc.ctrl === 'Joystick' ? `style="${selStyle}"` : ''}>Joystick</button><button type="button" data-act="s2CtrlS" ${misc.ctrl === 'Swipe' ? `style="${selStyle}"` : ''}>Swipe</button></span></div>`);
        panel(700, 110, 605, 280, `<b style="font-size:1.6cqw">Language & Display</b>
          <div class="p1Row"><span class="grow">Language</span><span>${['English', 'Japanese', 'Simplified Chinese'].map((l, i) => `<button type="button" data-act="s2Lang${i}" ${misc.lang === l ? `style="${selStyle}"` : ''}>${l === 'Simplified Chinese' ? '中文' : l === 'Japanese' ? '日本語' : l}</button>`).join('')}</span></div>
          <div class="p1Row"><span class="grow">Graphics Quality</span><span>${['Low', 'Medium', 'High'].map((q, i) => `<button type="button" data-act="s2Art${i}" ${pref('art', 'Medium') === q ? `style="${selStyle}"` : ''}>${q}</button>`).join('')}</span></div>
          <p><small>Language label is saved; interface text stays English in this build. Graphics apply on restart.</small></p>`);
        panel(70, 410, 590, 260, `<b style="font-size:1.6cqw">Accessibility</b>`
          + tgl('Colorblind Helpers', misc.cb, 's2cb') + tgl('Reduce Motion', misc.rm, 's2rm') + tgl('Large Text', misc.lt, 's2lt'));
        panel(700, 410, 605, 260, `<b style="font-size:1.6cqw">Account & Data</b>
          <label for="pwNew">Set a local password</label><input id="pwNew" type="password" maxlength="40" placeholder="4+ characters">
          <p><button type="button" data-act="s2pw">Save Password</button> <button type="button" data-act="s2export">Export Save</button></p>
          <p><button type="button" data-act="s2reset" style="background:linear-gradient(#ffb52e,#f08a1d)">Reset Progress</button> <button type="button" data-act="s2delete" style="background:linear-gradient(#ff9d9d,#e85d5d)">Delete Account</button></p>
          <p><small>Everything lives in this browser. Export downloads your save as JSON.</small></p>`);
        actions.set('s2Sound', () => { const on = pref('sound', 'on') !== 'off'; setPref('sound', on ? 'off' : 'on'); setSfxEnabled(!on); return `Sound effects ${on ? 'off' : 'on'}.`; });
        actions.set('s2Music', () => { const on = pref('music', 'on') !== 'off'; setPref('music', on ? 'off' : 'on'); setMusicEnabled(!on); return `Music ${on ? 'off' : 'on'}.`; });
        actions.set('s2Buzz', () => { const on = pref('buzz', 'off') === 'on'; setPref('buzz', on ? 'off' : 'on'); if (!on) navigator.vibrate?.(40); return `Vibration ${on ? 'off' : 'on'}.`; });
        actions.set('s2CtrlJ', () => { misc.ctrl = 'Joystick'; saveMisc(); return 'Steering: Joystick (on-screen stick).'; });
        actions.set('s2CtrlS', () => { misc.ctrl = 'Swipe'; saveMisc(); return 'Steering: Swipe (drag to steer).'; });
        ['English', 'Japanese', 'Simplified Chinese'].forEach((l, i) => actions.set('s2Lang' + i, () => { misc.lang = l; saveMisc(); return `Language set to ${l} (interface text stays English in this build).`; }));
        ['Low', 'Medium', 'High'].forEach((q, i) => actions.set('s2Art' + i, () => { setPref('art', q); return `Graphics: ${q} — applies after restart.`; }));
        actions.set('s2cb', () => { misc.cb = !misc.cb; saveMisc(); return `Colorblind Helpers ${misc.cb ? 'on' : 'off'}.`; });
        actions.set('s2rm', () => { misc.rm = !misc.rm; saveMisc(); return `Reduce Motion ${misc.rm ? 'on' : 'off'}.`; });
        actions.set('s2lt', () => { misc.lt = !misc.lt; saveMisc(); dialog.classList.toggle('largeText', misc.lt); return `Large Text ${misc.lt ? 'on' : 'off'}.`; });
        actions.set('s2pw', () => {
          const v = dialog.querySelector<HTMLInputElement>('#pwNew')?.value ?? '';
          if (v.length < 4) return 'Password needs at least 4 characters.';
          let h = 5381; for (const ch of v) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
          p.claims.pw = String(h); return 'Local password saved ✓ (this browser only)';
        });
        actions.set('s2export', () => {
          const raw = (() => { try { return localStorage.getItem('bloom:player3') ?? '{}'; } catch { return '{}'; } })();
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
          a.download = 'snake-bloom-save.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          return 'Save exported as snake-bloom-save.json ⬇';
        });
        const wipe = (what: string) => {
          void confirmBox({ title: what, message: 'This permanently deletes your local Snake Bloom progress in this browser. Continue?', confirmLabel: 'Delete everything' }).then(ok => {
            if (!ok) return;
            try { localStorage.removeItem('bloom:player3'); localStorage.removeItem('bloom:player3:backup'); } catch {}
            location.reload();
          });
          return 'Confirm above to continue.';
        };
        actions.set('s2reset', () => wipe('Reset Progress'));
        actions.set('s2delete', () => wipe('Delete Account'));
      } else if (page === 43) {
        // Lucky wheel: 1 free spin/day, spin tickets, then 20-gem extra spins.
        back();
        const PRIZES = [
          { label: '50 Coins', coins: 50, gems: 0, seeds: 0, w: 28 },
          { label: '5 Gems', coins: 0, gems: 5, seeds: 0, w: 12 },
          { label: '100 Coins', coins: 100, gems: 0, seeds: 0, w: 20 },
          { label: '2 Seeds', coins: 0, gems: 0, seeds: 2, w: 14 },
          { label: '200 Coins', coins: 200, gems: 0, seeds: 0, w: 10 },
          { label: 'Mystery Chest', coins: 150, gems: 3, seeds: 3, w: 6 },
          { label: '10 Gems', coins: 0, gems: 10, seeds: 0, w: 5 },
          { label: '15 Coins', coins: 15, gems: 0, seeds: 0, w: 3 },
          { label: 'Jackpot 1000 Coins', coins: 1000, gems: 0, seeds: 0, w: 2 },
        ];
        if (p.claims.wheelTickets === undefined) p.claims.wheelTickets = '2';
        const freeLeft = p.claims.wheelDate !== today;
        const tickets = Number(p.claims.wheelTickets || 0);
        chip(1050, 90, 260, 70, `<span>🎟 Spin Tickets</span><b style="font-size:1.9cqw">${tickets}</b>`);
        panel(120, 130, 560, 540, `<div class="wheelDisc"><span>${p.claims.wheelLast ? `🎁<br>${p.claims.wheelLast}` : '🍀<br>SPIN!'}</span></div>
          <p style="text-align:center">${freeLeft ? 'Free spin ready today!' : tickets > 0 ? `${tickets} ticket${tickets > 1 ? 's' : ''} available` : 'Extra spin: 20 💎'}</p>`);
        panel(720, 130, 540, 540, `<b style="font-size:1.7cqw">Today's Prizes</b>`
          + PRIZES.map(pr => `<div class="p1Row"><span class="grow">🎁 ${pr.label}</span><span><small>${pr.w}%</small></span></div>`).join('')
          + ``);
        btn(760, 600, 460, 62, freeLeft ? '🎡 Free Spin' : tickets > 0 ? `🎡 Spin (1 ticket)` : '🎡 Extra Spin · 20 💎', 'spin');
        actions.set('spin', () => {
          if (p.claims.wheelDate !== today) {
            p.claims.wheelDate = today;
            p.claims.wheelTickets = String(Math.min(9, Number(p.claims.wheelTickets || 0) + 1));
          } else if (Number(p.claims.wheelTickets || 0) > 0) {
            p.claims.wheelTickets = String(Number(p.claims.wheelTickets) - 1);
          } else if (p.gems >= 20) {
            p.gems -= 20;
          } else return 'Extra spins cost 20 gems — earn gems by playing!';
          let r = Math.random() * 100, prize = PRIZES[0];
          for (const pr of PRIZES) { if (r < pr.w) { prize = pr; break; } r -= pr.w; }
          p.coins += prize.coins; p.earned += prize.coins; p.gems += prize.gems; p.seeds += prize.seeds;
          p.claims.wheelLast = prize.label;
          return `The wheel landed on ${prize.label}! 🎡`;
        });
      } else if (page === 44) {
        // Monthly check-in calendar: claim today (reward scales by weekday tier),
        // repair a missed day for 30 gems, month-end golden frame.
        back();
        const y = now.getFullYear(), m = now.getMonth();
        const dim = new Date(y, m + 1, 0).getDate();
        const first = new Date(y, m, 1).getDay();
        const keyOf = (d: number) => `${y}-${m + 1}-${d}`;
        let calDays: string[] = jget('calDays', []);
        if (p.claims.sign === today && !calDays.includes(keyOf(now.getDate()))) calDays = [...calDays, keyOf(now.getDate())];
        const todayKey = keyOf(now.getDate()), todayDone = calDays.includes(todayKey);
        const rewardFor = (d: number) => d === dim ? 'Golden Frame + 30 Gems' : d % 7 === 0 ? '5 Gems' : d % 5 === 0 ? '150 Coins' : '100 Coins + 3 Seeds';
        const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        chip(560, 92, 260, 64, `<span>${MONTHS[m]} Check-In</span><b>${calDays.filter(k => k.startsWith(`${y}-${m + 1}-`)).length} days</b>`);
        const cells: string[] = [];
        for (let i = 0; i < first; i++) cells.push('<div></div>');
        for (let d = 1; d <= dim; d++) {
          const k = keyOf(d), done = calDays.includes(k), isToday = k === todayKey;
          const icon = done ? '✓' : d === dim ? '🖼️' : d % 7 === 0 ? '💎' : d % 5 === 0 ? '🪙' : '🌱';
          cells.push(`<div class="dayCard ${done ? 'done' : ''} ${isToday ? 'now' : ''}"><b>${d}</b><span>${icon}</span><em>${done ? 'Claimed' : isToday ? 'Today' : rewardFor(d)}</em></div>`);
        }
        panel(80, 170, 820, 520, `<div class="dayGrid">${cells.join('')}</div>`);
        panel(930, 170, 360, 520, `<b style="font-size:1.6cqw">Daily Rewards</b>
          <p>Today (${now.getDate()} ${MONTHS[m]}):<br><b>${todayDone ? 'Claimed ✓' : rewardFor(now.getDate())}</b></p>
          <p><button type="button" data-act="calClaim" ${todayDone ? 'disabled' : ''}>${todayDone ? 'Claimed Today' : 'Claim Today’s Reward'}</button></p>
          <p><button type="button" data-act="calRepair">Repair Missed Day · 30 💎</button></p>
          <p><small>Month-end prize (day ${dim}): Golden Frame in the Wardrobe. Repair fixes yesterday if you missed it.</small></p>`);
        actions.set('calClaim', () => {
          const days: string[] = jget('calDays', []);
          if (days.includes(todayKey)) return 'Already claimed today — come back tomorrow! 🌤️';
          days.push(todayKey); jset('calDays', days);
          const d = now.getDate();
          if (d === dim) { p.claims.goldenFrame = '1'; p.gems += 30; return 'Month-end prize! Golden Frame + 30 gems 🖼️💎'; }
          if (d % 7 === 0) { p.gems += 5; return 'Claimed: 5 gems 💎'; }
          if (d % 5 === 0) { p.coins += 150; p.earned += 150; return 'Claimed: 150 coins 🪙'; }
          p.coins += 100; p.earned += 100; p.seeds += 3;
          return 'Claimed: 100 coins + 3 seeds 🌱';
        });
        actions.set('calRepair', () => {
          const yKey = (() => { const t = new Date(y, m, now.getDate() - 1); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; })();
          const days: string[] = jget('calDays', []);
          if (days.includes(yKey)) return 'Yesterday is already claimed — nothing to repair.';
          if (p.claims.calRepair === today) return 'Repair already used today.';
          if (p.gems < 30) return 'Repair costs 30 gems — you have ' + p.gems + '.';
          p.gems -= 30; days.push(yKey); jset('calDays', days); p.claims.calRepair = today;
          return 'Yesterday repaired for 30 gems 🔧';
        });
      } else if (page === 45) {
        // Welcome-back gifts after 2+ days away (gap since last club open day).
        back();
        const openDate = p.claims.openDate || '';
        if (openDate !== today) {
          const gap = openDate ? Math.round((+new Date(today) - +new Date(openDate)) / 86400000) : 0;
          p.claims.absenceId = openDate || today;
          p.claims.absenceDays = String(Math.max(0, gap));
          p.claims.openDate = today;
          p.save();
        }
        const away = Number(p.claims.absenceDays || 0);
        const aid = p.claims.absenceId || today;
        const giftCoins = Math.min(300, 100 * away), giftSeeds = Math.min(9, 3 * away);
        const ready = gardenBeds().filter(b => bedState(b, Date.now()) === 'ready').length;
        const gardenSeeds = Math.max(0, ready * 5);
        const eligible = away >= 2;
        const row = (key: string, text: string, detail: string, actKey: string, dis: boolean) =>
          `<div class="p1Row"><span class="grow"><b>${text}</b><br><small>${detail}</small></span><span>${claimed(key) ? '✓ Claimed' : `<button type="button" data-act="${actKey}" ${dis ? 'disabled' : ''}>Claim</button>`}</span></div>`;
        panel(210, 140, 880, 470, `<b style="font-size:1.9cqw;text-align:center;display:block">Welcome Back! ${away > 0 ? `· away ${away} day${away === 1 ? '' : 's'}` : ''}</b>
          <p style="text-align:center">${eligible ? 'While you were away, the garden kept growing:' : 'Welcome-back gifts appear after 2+ days away. This page previews what you would receive.'}</p>`
          + row(`wb:${aid}:gifts`, `Daily Gifts ×${Math.min(3, away)}`, `${giftCoins} coins + ${giftSeeds} seeds`, 'wbGifts', !eligible || giftCoins === 0)
          + row(`wb:${aid}:garden`, 'Garden crops ready', ready ? `${ready} crop${ready > 1 ? 's' : ''} ready — worth ${gardenSeeds} bonus seeds` : 'No crops ready right now (plant in My Garden!)', 'wbGarden', !eligible || ready === 0)
          + row(`wb:${aid}:streak`, 'Streak kept safe', 'Your check-in streak is preserved — repair available', 'wbStreak', !eligible)
          + `<p style="text-align:center"><button type="button" data-act="wbAll" ${eligible ? '' : 'disabled'} style="font-size:1.4cqw;padding:.6cqw 2cqw">Claim All · ${giftCoins} Coins</button></p>`);
        const doGifts = () => grant(`wb:${aid}:gifts`, giftCoins, 0, giftSeeds);
        const doGarden = () => grant(`wb:${aid}:garden`, 0, 0, gardenSeeds);
        const doStreak = () => {
          if (!grant(`wb:${aid}:streak`)) return false;
          const yd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toDateString();
          if (p.claims.sign && p.claims.sign !== today && p.claims.sign !== yd) p.claims.sign = yd;
          return true;
        };
        actions.set('wbGifts', () => doGifts() ? `Daily gifts claimed: +${giftCoins} coins, +${giftSeeds} seeds 🎁` : 'Already claimed.');
        actions.set('wbGarden', () => doGarden() ? `Garden bonus claimed: +${gardenSeeds} seeds 🌸` : 'Already claimed.');
        actions.set('wbStreak', () => doStreak() ? 'Streak repaired — your next check-in continues it 🔥' : 'Already claimed.');
        actions.set('wbAll', () => {
          const a = doGifts(), b = doGarden(), c = doStreak();
          return a || b || c ? 'Welcome-back gifts claimed! 🎉' : 'Everything already claimed.';
        });
      } else if (page === 46) {
        // Pet companion Pip: feed / play / brush / nap with time decay.
        back();
        const petDef = { name: 'Pip', full: 70, happy: 85, energy: 55, level: 4, xp: 0, last: Date.now() };
        const cl = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
        const loadPet = () => { const q = jget('pet', petDef) as typeof petDef; const h = Math.max(0, (Date.now() - (q.last || Date.now())) / 3600000); return { ...q, full: cl(q.full - h * 4), happy: cl(q.happy - h * 2), energy: cl(q.energy - h * 3) }; };
        const pet = loadPet();
        const savePet = (q: typeof petDef) => { q.last = Date.now(); jset('pet', q); };
        const gainXp = (q: typeof petDef, n: number) => {
          q.xp += n; let up = false;
          while (q.xp >= q.level * 30) { q.xp -= q.level * 30; q.level++; up = true; }
          return up;
        };
        const bar = (label: string, v: number, emoji: string) => `<div class="p1Row"><span class="grow">${emoji} ${label}</span><span style="min-width:14cqw;text-align:right"><progress value="${v}" max="100" style="width:11cqw"></progress> ${v}%</span></div>`;
        panel(80, 120, 580, 340, `<div style="text-align:center;font-size:5.5cqw">🐾</div><p style="text-align:center"><b style="font-size:1.9cqw">${pet.name}</b> · Lv.${pet.level}<br><small>XP ${pet.xp}/${pet.level * 30} to next level</small></p>
          <p style="text-align:center"><label for="petName" style="font-size:1.1cqw">Name</label> <input id="petName" maxlength="16" style="width:14cqw" value="${pet.name.replace(/"/g, '&quot;')}"> <button type="button" data-act="petRename">Rename</button></p>`);
        panel(700, 120, 590, 340, bar('Fullness', pet.full, '🍎') + bar('Happiness', pet.happy, '💖') + bar('Energy', pet.energy, '⚡')
          + `<p><small>Sparkle Finder Lv.2 equipped · Guard Shield at Lv.6. Stats slowly decay while you are away — take care of Pip!</small></p>`);
        const petBtn = (x: number, label: string, key: string) => { const b = btn(x, 510, 285, 110, label, key); b.style.fontSize = '1.5cqw'; };
        petBtn(140, '🍎 Feed Apple\n· 3 seeds', 'petFeed'); petBtn(450, '🏀 Play\n· free', 'petPlay'); petBtn(760, '🪮 Brush\n· free', 'petBrush'); petBtn(1070, '💤 Nap', 'petNap');
        actions.set('petFeed', () => {
          if (p.seeds < 3) return 'Pip wants an apple (3 seeds) — plant crops in My Garden!';
          p.seeds -= 3; const q = loadPet(); q.full = cl(q.full + 25); q.happy = cl(q.happy + 5);
          const up = gainXp(q, 10); savePet(q);
          return `Pip munched the apple! Fullness ${q.full}%${up ? ' · Level up! Lv.' + q.level + ' 🎉' : ''}`;
        });
        actions.set('petPlay', () => { const q = loadPet(); q.happy = cl(q.happy + 20); q.energy = cl(q.energy - 15); const up = gainXp(q, 8); savePet(q); return `Playtime! Happiness ${q.happy}%${up ? ' · Level up! Lv.' + q.level + ' 🎉' : ''}`; });
        actions.set('petBrush', () => { const q = loadPet(); q.happy = cl(q.happy + 10); const up = gainXp(q, 5); savePet(q); return `Pip is sparkling clean ✨ Happiness ${q.happy}%${up ? ' · Level up! Lv.' + q.level + ' 🎉' : ''}`; });
        actions.set('petNap', () => { const q = loadPet(); q.energy = cl(q.energy + 40); q.full = cl(q.full - 5); savePet(q); return `Pip napped and recharged ⚡ Energy ${q.energy}%`; });
        actions.set('petRename', () => {
          const v = dialog.querySelector<HTMLInputElement>('#petName')?.value.trim().slice(0, 16);
          if (!v) return 'Type a name first.';
          const q = loadPet(); q.name = v; savePet(q); return `Pip is now called ${v}! 🐾`;
        });
      } else if (page === 47) {
        // Weekend Cup: join, score from real matches after joining, tier prizes.
        back();
        const joined = !!p.claims.tournJoinTs;
        const joinTs = Number(p.claims.tournJoinTs || 0);
        const myScore = joined ? p.history.filter(m => m.at >= joinTs).reduce((s, m) => s + m.score, 0) : 0;
        const dow = now.getDay(), weekend = dow === 0 || dow === 6;
        const endsIn = (7 - dow) % 7;
        const weekKey = `${now.getFullYear()}-W${Math.floor((now.getTime() / 86400000) / 7)}`;
        const TIERS = [
          { key: 'champ', label: 'Champion Crown Frame + 1000 coins', need: 4000, coins: 1000, gems: 0 },
          { key: 'second', label: '2nd Place · 500 coins', need: 2500, coins: 500, gems: 0 },
          { key: 'third', label: '3rd Place · 30 gems', need: 1200, coins: 0, gems: 30 },
        ];
        const rivals = [
          { name: 'Sanana', score: myScore + 2600 }, { name: 'Nammei', score: myScore + 1700 },
          { name: 'Gamilian', score: myScore + 900 }, { name: 'Megnic', score: Math.max(300, myScore - 700) },
        ];
        const board = [...rivals, { name: `You (${p.name})`, score: myScore }].sort((a, b) => b.score - a.score);
        const myRank = board.findIndex(r => r.name.startsWith('You'));
        chip(520, 92, 340, 60, `<span>🏆 Weekend Cup · ${weekend ? 'LIVE' : `starts in ${endsIn || 7}d`}</span>`);
        panel(80, 170, 620, 400, `<b style="font-size:1.7cqw">Prizes</b>`
          + TIERS.map((t, i) => {
            const done = claimed(`tourn:${weekKey}:${t.key}`), open = myScore >= t.need;
            return `<div class="p1Row"><span class="grow"><b>${t.label}</b><br><small>needs ${num(t.need)} pts</small></span><span>${done ? '✓ Claimed' : open ? `<button type="button" data-act="tourn${i}">Claim</button>` : `🔒 ${num(myScore)}`}</span></div>`;
          }).join('')
          + `<p>Your score: <b>${num(myScore)}</b> · Rank ${joined ? '#' + (myRank + 1) : '—'}</p>
             <p><small>Score points in any match after joining. Rivals are simulated in this local version.</small></p>`);
        panel(730, 170, 560, 400, `<b style="font-size:1.7cqw">Leaderboard</b>`
          + board.map((r, i) => `<div class="p1Row"><span class="grow">#${i + 1} ${r.name.startsWith('You') ? '<b>' + r.name + '</b>' : r.name}</span><span>${num(r.score)} pts</span></div>`).join(''));
        btn(470, 600, 440, 64, joined ? '✓ Joined — Play Matches!' : '🏆 Join Tournament', 'tournJoin');
        actions.set('tournJoin', () => {
          if (p.claims.tournJoinTs) return 'Already joined — play matches to climb the board!';
          p.claims.tournJoinTs = String(Date.now());
          return 'You joined the Weekend Cup! Every match now scores points 🏆';
        });
        TIERS.forEach((t, i) => actions.set('tourn' + i, () => {
          if (myScore < t.need) return `You need ${num(t.need)} points for ${t.label}.`;
          if (!grant(`tourn:${weekKey}:${t.key}`, t.coins, t.gems)) return 'Prize already claimed this week.';
          return `Weekend Cup prize claimed: ${t.label}! 🎉`;
        }));
      } else if (page === 48) {
        // Gift codes: case-insensitive, once each, stored in claims.
        back();
        const CODES: Record<string, { label: string; coins: number; gems: number; seeds: number }> = {
          BLOOM2026: { label: '500 Coins', coins: 500, gems: 0, seeds: 0 },
          SPRINGGIFT: { label: '10 Gems', coins: 0, gems: 10, seeds: 0 },
          WELCOME7: { label: '100 Coins + 7 Seeds', coins: 100, gems: 0, seeds: 7 },
          STARFRUIT: { label: '12 Seeds + 3 Gems', coins: 0, gems: 3, seeds: 12 },
        };
        const redeemed = Object.keys(CODES).filter(c => claimed('code:' + c));
        panel(120, 150, 700, 460, `<b style="font-size:1.9cqw">Redeem Code</b>
          <label for="giftInput">Enter code — e.g. BLOOM2026</label>
          <input id="giftInput" maxlength="24" placeholder="BLOOM2026" autocomplete="off">
          <p><button type="button" data-act="redeemCode" style="font-size:1.5cqw;padding:.6cqw 2.2cqw">REDEEM</button></p>
          <p><small>✓ Codes are case-insensitive. Try BLOOM2026!</small></p>
          <p><b>Possible Rewards</b><br>🪙 500 Coins · 💎 10 Gems · 🌱 Seeds · 🎁 Mystery Chest</p>`);
        panel(850, 150, 400, 460, `<b style="font-size:1.7cqw">Redeemed</b>`
          + (redeemed.length ? redeemed.map(c => `<div class="p1Row"><span class="grow">✓ <b>${c}</b></span><span><small>${CODES[c].label}</small></span></div>`).join('') : '<p>No codes redeemed yet.</p>')
          + `<p><small>Find codes in Events, the Event Calendar and tournament prizes.</small></p>`);
        actions.set('redeemCode', () => {
          const v = (dialog.querySelector<HTMLInputElement>('#giftInput')?.value ?? '').trim().toUpperCase();
          if (!v) return 'Enter a code first.';
          const def = CODES[v];
          if (!def) return `“${v}” is not a valid code.`;
          if (!grant('code:' + v, def.coins, def.gems, def.seeds)) return `Code ${v} was already redeemed.`;
          return `Code redeemed: ${def.label}! 🎁`;
        });
      } else if (page === 49) {
        // Chapter story book: one tale per chapter, level chips open briefings.
        back();
        const STORIES = [
          { title: 'The First Sprout', text: 'Long ago the first sprout pushed through the meadow soil, and every snake in the grove promised to guard its patch of light. Tend the field well — the meadow remembers gentle gardeners.', reward: 'Meadow Sunflower' },
          { title: 'The Honey Truce', text: 'When the bees and the snakes nearly came to blows over the blossom lanes, old Queen Buzella offered a truce: honey for every third passage. The grove has smelled sweet ever since.', reward: 'Honey Hexagon' },
          { title: 'The Night the Stars Fell', text: 'One moonlit night the stars slipped from the sky and lodged in the orchard branches. The moon gardener lit the portals between trees so lost starlight could find its way home.', reward: 'Moon Crescent' },
          { title: 'The Thawing of Aurora Cave', text: 'Beneath the ice, a warm spring slept for a hundred winters. When the first frost snake skated across, the ice sang — and the cave woke humming with colour.', reward: 'Frost Snowflake' },
          { title: 'The Last Sunset Blooms', text: "At the edge of Dusk Grove the final flowers open only for those who finish the trail. Their flame petals light the way home for every little snake who ever got lost.", reward: 'Dusk Flame' },
        ];
        storyChap = Math.max(0, Math.min(4, storyChap));
        const st = STORIES[storyChap];
        const done = trailCleared >= (storyChap + 1) * 4;
        panel(120, 130, 1130, 380, `<b style="font-size:1.9cqw">Chapter ${storyChap + 1} · ${CHAPTERS[storyChap].name} — ${st.title}</b>
          <p style="font-size:1.45cqw;line-height:1.6">${st.text}</p>
          <p>${done ? `🌼 Chapter reward unlocked: <b>${st.reward}</b> — place it with <button type="button" data-page="35">Decorate</button>` : `🔒 Clear all 4 levels to earn the <b>${st.reward}</b> decoration.`}</p>`);
        panel(120, 530, 1130, 130, `<span><button type="button" data-act="storyPrev" ${storyChap === 0 ? 'disabled' : ''}>◀ Prev</button></span> `
          + [0, 1, 2, 3].map(j => `<button type="button" data-act="storyLv${j}" style="${storyChap === Math.floor(storyLevel / 4) ? selStyle : ''}">Level ${storyChap * 4 + j + 1}${getStars(storyChap * 4 + j) ? ' ★'.repeat(getStars(storyChap * 4 + j)) : ''}</button>`).join(' ')
          + ` <button type="button" data-act="storyNext" ${storyChap === 4 ? 'disabled' : ''}>Next ▶</button>`);
        actions.set('storyPrev', () => { storyChap = Math.max(0, storyChap - 1); return `Chapter ${storyChap + 1}: ${CHAPTERS[storyChap].name}`; });
        actions.set('storyNext', () => { storyChap = Math.min(4, storyChap + 1); return `Chapter ${storyChap + 1}: ${CHAPTERS[storyChap].name}`; });
        [0, 1, 2, 3].forEach(j => actions.set('storyLv' + j, () => {
          storyLevel = storyChap * 4 + j; open(65);
          return `Level ${storyLevel + 1} briefing 🍎`;
        }));
      } else if (page === 50) {
        // Onboarding: pick snake, learn steering, claim starter gift.
        back();
        const dots = [0, 1, 2].map(i => `<span style="font-size:2cqw">${i === onboardStep ? '●' : '○'}</span>`).join(' ');
        let body = '';
        if (onboardStep === 0) {
          body = `<b style="font-size:1.8cqw">1 · Choose your snake</b><p>Pick a skin you own (more unlock in the Skin Shop). Tap to equip:</p>`
            + skins.map((s, i) => `<div class="p1Row"><span class="grow">🐍 <b>${s}</b></span><span>${p.skin === i ? '<b>Equipped ✓</b>' : p.owned.includes(i) ? `<button type="button" data-act="obSkin${i}">Choose</button>` : '🔒 Skin Shop'}</span></div>`).join('');
          skins.forEach((_, i) => actions.set('obSkin' + i, () => { if (!p.owned.includes(i)) return 'That skin is locked — visit the Skin Shop.'; p.equip(i); return `${skins[i]} chosen! 🐍`; }));
        } else if (onboardStep === 1) {
          body = `<b style="font-size:1.8cqw">2 · Learn to steer</b><p>Steer with the mouse, WASD / arrow keys, the on-screen joystick, or a swipe. Eat candy to grow, grab orbs for powers, and dash or shield to ram rivals — otherwise steer clear!</p>
            <p><button type="button" data-act="obCtrlJ">🕹 Joystick</button> <button type="button" data-act="obCtrlS">👆 Swipe</button> <button type="button" data-act="obCtrlK">⌨ Keyboard</button></p>
            <p><small>Shortcut keys: 1 Magnet · 2 Shield · Space Dash · E Attack · Esc Pause</small></p>`;
          actions.set('obCtrlJ', () => { p.claims.ctrlPref = 'Joystick'; return 'Steering set to Joystick 🕹'; });
          actions.set('obCtrlS', () => { p.claims.ctrlPref = 'Swipe'; return 'Steering set to Swipe 👆'; });
          actions.set('obCtrlK', () => { p.claims.ctrlPref = 'Keyboard'; return 'Steering set to Keyboard ⌨'; });
        } else {
          body = `<b style="font-size:1.8cqw">3 · Starter gift 🎁</b><p>Welcome to the garden, ${p.name}! Here is a little something to grow with:</p>
            <p style="text-align:center;font-size:4cqw">🎁</p><p style="text-align:center"><b>100 coins + 10 seeds</b></p>
            <p style="text-align:center">${claimed('onboardGift') ? '✓ Gift claimed — happy gardening!' : `<button type="button" data-act="obGift" style="font-size:1.4cqw;padding:.6cqw 2cqw">Claim Gift</button>`}</p>`;
          actions.set('obGift', () => grant('onboardGift', 100, 0, 10) ? 'Starter gift claimed: +100 coins, +10 seeds! 🌱' : 'Starter gift already claimed.');
        }
        panel(190, 130, 1000, 480, `<p style="text-align:center">${dots}</p>` + body
          + `<p style="text-align:center"><button type="button" data-page="-2">Skip</button> ${onboardStep < 2 ? `<button type="button" data-act="obNext" style="${selStyle}">Next ▶</button>` : `<button type="button" data-page="-2" style="${selStyle}">Finish ✓</button>`}</p>`);
        actions.set('obNext', () => { onboardStep = Math.min(2, onboardStep + 1); return `Step ${onboardStep + 1} of 3`; });
      } else if (page === 51) {
        // Practice field prefs. Runs on Classic rules in this build (stored toggles).
        back();
        const pr = jget('practice', { timer: true, slow: false, arrows: true, endlessApples: false }) as { timer: boolean; slow: boolean; arrows: boolean; endlessApples: boolean };
        const tgl = (label: string, on: boolean, k: string) => `<div class="tglRow"><span>${label}</span><button type="button" class="tgl ${on ? 'on' : ''}" data-act="pr_${k}" aria-pressed="${on}" aria-label="${label} toggle"><i></i></button></div>`;
        panel(120, 140, 660, 420, `<b style="font-size:1.8cqw">Train at your own pace 🌿</b>
          <p>No rivals, no pressure — just you and the candy. Your practice preferences are saved.</p>
          <p><small>Note: in this build practice runs use Classic rules and settle like a normal match. Toggles below store your training setup.</small></p>`);
        panel(810, 140, 440, 420, `<b style="font-size:1.6cqw">Training Options</b>`
          + tgl('No Timer', pr.timer === false, 'timer') + tgl('Slow Speed', pr.slow, 'slow')
          + tgl('Show Guide Arrows', pr.arrows, 'arrows') + tgl('Endless Apples', pr.endlessApples, 'endlessApples')
          + `<p><button type="button" data-act="prReset">Reset Boost Cooldowns</button></p>`);
        btn(880, 590, 290, 60, '▶ Start Practice', 'prStart');
        (['timer', 'slow', 'arrows', 'endlessApples'] as const).forEach(k => actions.set('pr_' + k, () => {
          const q = jget('practice', { timer: true, slow: false, arrows: true, endlessApples: false }); q[k] = !q[k]; jset('practice', q);
          return `${k === 'timer' ? 'No Timer' : k}: ${q[k] ? 'on' : 'off'} saved.`;
        }));
        actions.set('prReset', () => { p.queued = 0; return 'Boost cooldowns reset — no boosts queued now. ⚡'; });
        actions.set('prStart', () => { dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail: 0 })); return 'Practice run starting — have fun! 🌿'; });
      } else if (page === 52) {
        // Local versus lobby: pick a duel format and start (P2 = sparring AI).
        back();
        const modeName = p.claims.versusMode || versusMode;
        const MODES: [string, string, number][] = [
          ['Race to 25', 'First to eat 25 candy wins', 5],
          ['Arena Battle', 'Classic arena — outscore your rival', 0],
          ['Survive', 'Endless survival showdown', 3],
        ];
        panel(90, 170, 430, 380, `<p style="text-align:center;font-size:5cqw">🐍</p><p style="text-align:center"><b>Player 1 — You (${p.name})</b><br><small>WASD · Shift boost</small></p><p style="text-align:center"><b style="color:#356423">READY ✓</b></p>`);
        panel(855, 170, 430, 380, `<p style="text-align:center;font-size:5cqw">🐍</p><p style="text-align:center"><b>Player 2 — Sparring Rival</b><br><small>Arrow keys · Right Shift boost</small></p><p style="text-align:center"><b style="color:#356423">READY ✓</b></p>`);
        chip(600, 250, 175, 120, `<span style="font-size:3cqw">VS</span>`);
        panel(90, 575, 1195, 90, MODES.map(([n, d]) => `<button type="button" data-act="vs_${n}" style="${modeName === n ? selStyle : ''}">${n}<br><small>${d}</small></button>`).join('')
          + `<p><small>Same device duel setup: Player 2 is played by a sparring AI snake in this build (true 2P inputs aren't wired yet). Pick a format, then Start Match.</small></p>`);
        btn(480, 685, 415, 58, '⚔ Start Match', 'vsStart');
        MODES.forEach(([n]) => actions.set('vs_' + n, () => { versusMode = n; p.claims.versusMode = n; return `Format: ${n}`; }));
        actions.set('vsStart', () => {
          const detail = MODES.find(m2 => m2[0] === (p.claims.versusMode || versusMode))?.[2] ?? 5;
          dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail }));
          return `Versus starting: ${p.claims.versusMode || versusMode} ⚔`;
        });
      } else if (page === 53) {
        // Map workshop: place tiles on a 10x7 grid, save, test play.
        back();
        const GLYPH: Record<string, string> = { T: '🌳', R: '🪨', A: '🍎', P: '🌀', I: '❄️', '.': '·' };
        const defGrid = () => { const g = Array<string>(70).fill('.'); [2, 9, 60, 67].forEach(i => g[i] = 'T'); g[24] = 'R'; g[33] = 'A'; g[44] = 'P'; g[52] = 'I'; g[35] = 'A'; return g; };
        let grid: string[] = jget('mapGrid', null);
        if (!Array.isArray(grid) || grid.length !== 70) grid = defGrid();
        const TOOLS: [string, string][] = [['T', '🌳 Tree'], ['R', '🪨 Rock'], ['A', '🍎 Apple'], ['P', '🌀 Portal'], ['I', '❄️ Ice'], ['.', '🧹 Eraser']];
        panel(90, 130, 770, 560, `<b style="font-size:1.6cqw">My Meadow Map</b><div class="mapGrid">`
          + grid.map((g, i) => `<button type="button" class="mapCell" data-act="cell${i}" aria-label="Tile ${i + 1}: ${g}">${GLYPH[g] ?? '·'}</button>`).join('') + `</div>`);
        panel(890, 130, 395, 560, `<b style="font-size:1.6cqw">Place</b><p>`
          + TOOLS.map(([k, label]) => `<button type="button" data-act="tool_${k}" style="${mapTool === k ? selStyle : ''}">${label}</button>`).join('') + `</p>
          <p><button type="button" data-act="mapSave">Save Map</button> <button type="button" data-act="mapTest" style="${selStyle}">▶ Test Play</button></p>
          <p><b>My Maps (${p.claims.mapSaved ? 2 : 1})</b></p>
          <div class="p1Row"><span class="grow">🌳 Meadow Challenge</span><span><small>default</small></span></div>
          <div class="p1Row"><span class="grow">✏️ My Workshop Map</span><span><small>${p.claims.mapSaved ? new Date(Number(p.claims.mapSaved)).toLocaleDateString('en-US') : 'not saved yet'}</small></span></div>
          <p><small>Pick a tool, then tap tiles. Test Play runs a Classic match — your layout is your training reference in this build.</small></p>`);
        TOOLS.forEach(([k, label]) => actions.set('tool_' + k, () => { mapTool = k; return `Tool: ${label}`; }));
        grid.forEach((_, i) => actions.set('cell' + i, () => {
          const g: string[] = jget('mapGrid', defGrid()); if (g.length !== 70) { const d = defGrid(); g.splice(0, g.length, ...d); }
          g[i] = mapTool; jset('mapGrid', g);
          return `${GLYPH[mapTool]} placed at tile ${i + 1}.`;
        }));
        actions.set('mapSave', () => { p.claims.mapSaved = String(Date.now()); return 'Workshop map saved! 🗺️'; });
        actions.set('mapTest', () => { dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail: 0 })); return 'Test Play starting 🌳'; });
      } else if (page === 54) {
        // Help & support FAQ with live search filter.
        back();
        const FAQS = [
          { q: 'How do I save my garden decorations?', a: 'Your garden and decorations save automatically in this browser. Open Decorate, place items, then tap Save Layout.' },
          { q: 'Why did my Daily Gift reset?', a: 'The Daily Gift (100 coins + 3 seeds) can be claimed once per day from your Inbox. It resets at midnight.' },
          { q: 'How do I link my account?', a: 'Open Account & Privacy and tap Link Account. In this local version linking is browser-only — your progress stays on this device either way.' },
          { q: 'The game is laggy on my device?', a: 'Lower the Graphics Quality in Settings (Low), close other tabs, and avoid low-battery saver mode. Restarting the page also helps.' },
          { q: 'Where do I spend seeds?', a: 'Plant them in My Garden! Sunflowers, tulips, berry bushes and starfruit turn seeds into coins and more seeds.' },
          { q: 'How do chapters unlock decorations?', a: 'Clear all 4 levels of a chapter to unlock its decoration, then place it in the Decorate editor.' },
        ];
        const shown = FAQS.map((f, i) => ({ ...f, i })).filter(f => !faqQuery || (f.q + f.a).toLowerCase().includes(faqQuery));
        panel(90, 120, 720, 570, `<b style="font-size:1.6cqw">Search questions</b>
          <input id="faqSearch" maxlength="60" placeholder="Search help…" value="${faqQuery.replace(/"/g, '&quot;')}">
          <p><button type="button" data-act="faqSearchBtn">Search</button></p>`
          + (shown.length ? shown.map(f => `<div class="p1Row" style="align-items:flex-start"><span class="grow"><button type="button" data-act="faq${f.i}" style="width:100%;text-align:left">${faqOpen === f.i ? '▾' : '▸'} ${f.q}</button>${faqOpen === f.i ? `<br><small>${f.a}</small>` : ''}</span></div>`).join('') : '<p>No answers matched — try different words.</p>'));
        panel(840, 120, 445, 570, `<b style="font-size:1.6cqw">Still need help?</b>
          <label for="faqText">Your message</label><input id="faqText" maxlength="200" placeholder="Send Feedback / Report a Bug">
          <p><button type="button" data-act="faqSend">Send Feedback</button></p>
          <p><button type="button" data-act="faqBug" style="background:linear-gradient(#ffb52e,#f08a1d)">Report a Bug</button></p>
          <p><small>We usually reply within 2 days. (In this local build, messages are saved on this device.)</small></p>
          <p><b>System Info</b><br><small>Player ${p.playerId} · Lv.${p.level} · Local Save v1 · Snake Bloom 1.4.0</small></p>`);
        actions.set('faqSearchBtn', () => { faqQuery = (dialog.querySelector<HTMLInputElement>('#faqSearch')?.value ?? '').trim().toLowerCase(); return faqQuery ? `Results for “${faqQuery}”` : 'Showing all questions.'; });
        FAQS.forEach((_, i) => actions.set('faq' + i, () => { faqOpen = faqOpen === i ? -1 : i; return FAQS[i].q; }));
        actions.set('faqSend', () => {
          const v = dialog.querySelector<HTMLInputElement>('#faqText')?.value.trim();
          if (!v) return 'Write your feedback first.';
          p.claims.feedback = String(Number(p.claims.feedback || 0) + 1);
          return `Feedback saved locally (#${p.claims.feedback}) — thank you! 💌`;
        });
        actions.set('faqBug', () => {
          const v = dialog.querySelector<HTMLInputElement>('#faqText')?.value.trim();
          p.claims.bug = String(Number(p.claims.bug || 0) + 1);
          return `Bug report saved locally (#${p.claims.bug})${v ? ': “' + v.slice(0, 60) + '”' : ''} 🐛`;
        });
      } else if (page === 55) {
        // What's new / changelog.
        back();
        panel(230, 110, 920, 520, `<p style="text-align:center"><b style="font-size:2.2cqw">WHAT'S NEW <small>v1.4.0</small></b></p>
          <div class="p1Row"><span class="grow"><b>v1.4.0 · Today (NEW)</b><br>🐾 Pet companion Pip · 🗺️ Map Workshop · 🏆 Weekend Cup</span></div>
          <div class="p1Row"><span class="grow"><b>v1.3.0</b><br>⭐ Starfruit Festival event · 🌙 Moon Orchard chapter fixes</span></div>
          <div class="p1Row"><span class="grow"><b>v1.2.0</b><br>🎁 Season Rewards · 🖼️ Wardrobe frames</span></div>
          <p style="text-align:center"><button type="button" data-act="seenVer" style="${selStyle}">GOT IT</button> <button type="button" data-act="updNow">UPDATE NOW</button></p>
          <p style="text-align:center"><small>${p.claims.seenVer === '1.4.0' ? '✓ You have seen the v1.4.0 notes.' : 'Tap Got It to mark as read.'}</small></p>`);
        actions.set('seenVer', () => { p.claims.seenVer = '1.4.0'; dialog.close(); return "What's New marked as read."; });
        actions.set('updNow', () => 'You are on the latest version ✓ No update needed.');
      } else if (page === 56) {
        // Event calendar: current month, festival progress from real play days.
        back();
        const y = now.getFullYear(), m = now.getMonth();
        const dim = new Date(y, m + 1, 0).getDate();
        const first = new Date(y, m, 1).getDay();
        const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        if (!evDay) evDay = now.getDate();
        const runs7 = Object.entries(p.days).filter(([d]) => Date.now() - +new Date(d) < 7 * 86400000).reduce((s, [, v]) => s + v, 0);
        const prog = Math.min(5, runs7);
        const festActive = evDay <= 15;
        const cells: string[] = [];
        for (let i = 0; i < first; i++) cells.push('<div></div>');
        for (let d = 1; d <= dim; d++) {
          const dot = d <= 15 ? '🔴' : d % 5 === 0 ? '🔵' : d % 7 === 0 ? '🟣' : '';
          cells.push(`<div class="dayCard ${d === evDay ? 'now' : ''}" role="button" tabindex="0" data-act="ev${d}" aria-label="${MONTHS[m]} ${d}">${d}<br><span>${dot}</span></div>`);
        }
        for (let d = 1; d <= dim; d++) actions.set('ev' + d, () => { evDay = d; return `${MONTHS[m]} ${d} selected.`; });
        panel(80, 140, 640, 560, `<b style="font-size:1.7cqw">${MONTHS[m]} Events</b><div class="dayGrid">${cells.join('')}</div>`);
        panel(750, 140, 540, 560, festActive
          ? `<b style="font-size:1.7cqw">⭐ Starfruit Festival</b><p>Ends on the 15th · Selected: ${MONTHS[m]} ${evDay}</p>
             <p>🪙 1500 coins + 🌱 5 seeds</p><p>Progress ${prog}/5 runs this week ${'●'.repeat(prog)}${'○'.repeat(5 - prog)}</p>
             <p>${claimed(`evClaim:${y}-${m + 1}`) ? '✓ Reward claimed this month' : prog >= 5 ? `<button type="button" data-act="evClaim" style="${selStyle}">Claim 1500 Coins + 5 Seeds</button>` : p.claims.evJoin === '1' ? '✓ Joined — finish runs to reach 5!' : `<button type="button" data-act="evJoin">Join Event</button>`}</p>`
          : `<b style="font-size:1.7cqw">${MONTHS[m]} ${evDay}</b><p>No festival today — the Starfruit Festival runs on the 1st–15th.</p>`,
          );
        panel(750, 600, 540, 100, `<span>Upcoming: </span><button type="button" data-page="47">🏆 Weekend Cup · Sat–Sun</button> <button type="button" data-page="6">🎁 New Season Rewards</button>`);
        actions.set('evJoin', () => { p.claims.evJoin = '1'; return 'Joined the Starfruit Festival! Play matches to reach 5 runs ⭐'; });
        actions.set('evClaim', () => grant(`evClaim:${y}-${m + 1}`, 1500, 0, 5) ? 'Festival reward claimed: 1500 coins + 5 seeds! 🎉' : 'Festival reward already claimed this month.');
      } else if (page === 57) {
        // Share card from the latest real match, with copy/download/share.
        back();
        const last = [...p.history].sort((a, b) => b.at - a.at)[0];
        const li = last && last.mode >= 100 ? last.mode - 100 : Math.max(0, Math.min(19, trailCleared - 1));
        const stars = getStars(li);
        const score = last ? last.score : p.best;
        panel(230, 150, 920, 430, `<p style="text-align:center;font-size:2.6cqw">${stars ? '⭐'.repeat(stars) : '☆☆☆'}</p>
          <p style="text-align:center"><b style="font-size:2.2cqw">Level ${li + 1} Cleared!</b></p>
          <p style="text-align:center;font-size:1.5cqw">Score ${num(score)} · Best Combo ${last?.combo ?? 0}x<br>${CHAPTERS[Math.floor(li / 4)].name} · ${levels[li].name}</p>
          <p style="text-align:center"><small>Friends can claim 50 coins from your link — share and grow together! 🌱</small></p>`);
        const shareText = `🐍 I cleared Level ${li + 1} (${levels[li].name}) with ${stars}★ and ${num(score)} points in Snake Bloom!`;
        const copyLink = () => { void navigator.clipboard?.writeText(`${shareText} ${location.href}`).catch(() => {}); };
        btn(300, 610, 240, 58, '🔗 Share', 'shareNative');
        btn(565, 610, 240, 58, '📋 Copy Link', 'shareCopy');
        btn(830, 610, 240, 58, '🖼️ Save Image', 'shareSave');
        actions.set('shareCopy', () => { copyLink(); return 'Share link copied to clipboard ✓'; });
        actions.set('shareNative', () => {
          if (navigator.share) { void navigator.share({ title: 'Snake Bloom', text: shareText, url: location.href }).catch(() => {}); return 'Opening your share options…'; }
          copyLink(); return 'Share text copied (native share unavailable here) ✓';
        });
        actions.set('shareSave', () => {
          const cv = document.createElement('canvas'); cv.width = 1376; cv.height = 768;
          const ctx = cv.getContext('2d');
          const img = new Image();
          img.onload = () => {
            if (!ctx) return;
            ctx.drawImage(img, 0, 0, 1376, 768);
            ctx.fillStyle = 'rgba(52,34,17,0.88)'; ctx.beginPath(); ctx.roundRect(760, 250, 520, 250, 28); ctx.fill();
            ctx.fillStyle = '#fff6d2'; ctx.textAlign = 'center';
            ctx.font = '900 64px system-ui'; ctx.fillText(`Level ${li + 1} Cleared!`, 1020, 340);
            ctx.font = '700 40px system-ui';
            ctx.fillText(`Score ${num(score)} · Combo ${last?.combo ?? 0}x`, 1020, 410);
            ctx.fillText(levels[li].name, 1020, 465);
            cv.toBlob(b => {
              if (!b) return;
              const a = document.createElement('a');
              a.href = URL.createObjectURL(b); a.download = 'snake-bloom-share.png'; a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            });
          };
          img.src = '/enrich/23-share-card.png';
          return 'Rendering your share image… 🖼️';
        });
      } else if (page === 33) {
        // Friend garden list (local demo friends kept in this browser).
        back();
        const fs = getFriends();
        chip(1050, 90, 240, 66, `<span>Friends</span><b style="font-size:1.8cqw">${fs.length} / 50</b>`);
        panel(90, 130, 810, 540, fs.map((f, i) =>
          `<div class="p1Row"><span class="grow">🐍 <b>${f.name}</b><br><small>Lv.${f.level} · ${f.title}</small></span><span>${f.online ? '<span style="color:#356423">● Online</span>' : '<span style="color:#888">● Offline</span>'} <button type="button" data-act="fv${i}">Visit</button> <button type="button" data-act="fc${i}">💬</button> <button type="button" data-act="fp${i}">Profile</button></span></div>`).join('')
          + `<p style="text-align:center"><button type="button" data-page="59" style="${selStyle}">➕ Add Friends</button></p>`);
        panel(930, 130, 355, 540, `<b style="font-size:1.7cqw">Your Garden</b>
          <p>🐍 <b>${p.name}</b><br><small>Lv.${p.level} · ${titleNames[p.title]}</small></p>
          <p>🪙 ${num(p.coins)} · 💎 ${num(p.gems)} · 🌱 ${num(p.seeds)}</p>
          <p>🏆 Best score ${num(p.best)} · Wins ${num(p.wins)}</p>
          <p><button type="button" data-page="34">My Garden</button> <button type="button" data-page="35">Decorate</button></p>
          <p><small>Friends in this local version live on this device — visit, chat and gift right here. Nothing leaves your browser.</small></p>`);
        fs.forEach((f, i) => {
          actions.set('fv' + i, () => { selFriend = f.name; open(60); return `Visiting ${f.name}'s garden 🌸`; });
          actions.set('fc' + i, () => { selFriend = f.name; chatFriend = f.name; open(62); return `Chat with ${f.name} 💬`; });
          actions.set('fp' + i, () => { selFriend = f.name; open(61); return `${f.name}'s profile`; });
        });
      } else if (page === 59) {
        // Add friends: searchable local directory + pending requests.
        back(33);
        const DIRECTORY = [
          { name: 'PlayerA', id: '10020030', level: 15, title: 'Sprout Master' },
          { name: 'PlayerB', id: '10020031', level: 22, title: 'Bloom Herald' },
          { name: 'PlayerC', id: '10020032', level: 30, title: 'Star Collector' },
          { name: 'Sunny06', id: '10020033', level: 8, title: 'First Steps' },
          { name: 'MintyMeadow', id: '108756568', level: 12, title: 'Star Collector' },
        ];
        let requests: string[] = jget('friendRequests', ['Fern', 'Ollie', 'Juniper']);
        const fs = getFriends();
        const q = friendQuery;
        const sugg = DIRECTORY.filter(d => !fs.some(f => f.name === d.name) && (!q || d.name.toLowerCase().includes(q) || d.id.includes(q)));
        panel(90, 130, 640, 540, `<b style="font-size:1.7cqw">Search</b>
          <label for="friendSearch">Search by Player ID or Name</label>
          <input id="friendSearch" maxlength="40" placeholder="Name or ID…" value="${q.replace(/"/g, '&quot;')}">
          <p><button type="button" data-act="fsearch">Search</button></p>
          <p>▦ QR code scan is not available in this local version — search by name or ID instead.</p>
          <p><b>Suggested Friends</b></p>`
          + (sugg.length ? sugg.map((d, i) => `<div class="p1Row"><span class="grow">🐍 <b>${d.name}</b><br><small>Lv.${d.level} · ${d.title} · ID ${d.id}</small></span><span><button type="button" data-act="addf_${d.name}">Add</button></span></div>`).join('') : '<p>No matches — try another name or ID.</p>'));
        panel(760, 130, 525, 540, `<b style="font-size:1.7cqw">Friend Requests (${requests.length})</b>`
          + (requests.length ? requests.map((r, i) => `<div class="p1Row"><span class="grow">🐍 <b>${r}</b></span><span><button type="button" data-act="reqA${i}">Accept</button> <button type="button" data-act="reqR${i}">Decline</button></span></div>`).join('') : '<p>No pending requests.</p>')
          + `<p><small>Friends: ${fs.length}/50. Requests you accept join your Friend Garden.</small></p>`);
        actions.set('fsearch', () => { friendQuery = (dialog.querySelector<HTMLInputElement>('#friendSearch')?.value ?? '').trim().toLowerCase(); return friendQuery ? `Showing matches for “${friendQuery}”` : 'Showing all suggestions.'; });
        DIRECTORY.forEach(d => actions.set('addf_' + d.name, () => {
          const list = getFriends();
          if (list.some(f => f.name === d.name)) return `${d.name} is already your friend.`;
          if (list.length >= 50) return 'Friend list is full (50/50).';
          list.push({ name: d.name, level: d.level, title: d.title, online: true, score: d.level * 3000, wins: d.level * 9, likes: d.level * 7 });
          jset('friends', list); return `${d.name} added to your Friend Garden! 🌸`;
        }));
        requests.forEach((r, i) => {
          actions.set('reqA' + i, () => {
            const list = getFriends();
            if (!list.some(f => f.name === r)) list.push({ name: r, level: 10 + i * 2, title: 'Bloom Herald', online: i % 2 === 0, score: 30000 + i * 4000, wins: 80 + i * 15, likes: 50 + i * 12 });
            jset('friends', list);
            const req: string[] = jget('friendRequests', []); jset('friendRequests', req.filter(x => x !== r));
            return `${r} accepted and added! 🎉`;
          });
          actions.set('reqR' + i, () => {
            const req: string[] = jget('friendRequests', []); jset('friendRequests', req.filter(x => x !== r));
            return `Request from ${r} declined.`;
          });
        });
      } else if (page === 60) {
        // Visit a friend's garden: like + gift (once per day each), deco tokens.
        back(33);
        const f = findFriend(selFriend);
        chip(90, 90, 460, 86, `<span>🌸 ${f.name}</span><b>Lv.${f.level} · ${f.title}</b>`);
        const POS: [number, number][] = [[16, 46], [58, 30], [76, 52], [30, 72], [66, 76]];
        CHAPTER_DECO.forEach((d, ci) => {
          if (f.level < (ci + 1) * 4) return;
          const s = document.createElement('span');
          s.setAttribute('aria-hidden', 'true');
          s.style.cssText = `position:absolute;left:${POS[ci][0]}%;top:${POS[ci][1]}%;width:6%;opacity:.92;pointer-events:none`;
          s.innerHTML = d.svg.replace('<svg', '<svg width="100%"');
          s.title = `${f.name}'s ${d.label}`;
          root.append(s);
        });
        panel(880, 120, 405, 330, `<b style="font-size:1.7cqw">${f.name}'s Garden</b>
          <p>❤️ Likes: <b>${f.likes}</b></p>
          <p><button type="button" data-act="visitLike">🤎 Like Garden</button></p>
          <p><button type="button" data-act="visitGift">🎁 Give Gift · 20 🪙</button></p>
          <p><small>Local demo garden on this device. Decorations shown are ones ${f.name} has unlocked (Lv.${f.level}).</small></p>`);
        actions.set('visitLike', () => {
          const key = `likeDay:${f.name}`;
          if (p.claims[key] === today) return `You already liked ${f.name}'s garden today.`;
          p.claims[key] = today;
          const fr = findFriend(f.name); fr.likes++; saveFriend(fr);
          return `Liked ${f.name}'s garden! ❤️`;
        });
        actions.set('visitGift', () => {
          const key = `gift60:${f.name}`;
          if (p.claims[key] === today) return `Gift already sent to ${f.name} today.`;
          if (p.coins < 20) return 'A gift costs 20 coins — play a match to earn more!';
          p.coins -= 20; p.claims[key] = today;
          return `Gift sent to ${f.name}! 🎁 They will love it.`;
        });
      } else if (page === 61) {
        // Friend profile: seeded local stats + visit/chat/gift shortcuts.
        back(33);
        const f = findFriend(selFriend);
        panel(80, 130, 430, 540, `<p style="text-align:center;font-size:5cqw">🐍</p>
          <p style="text-align:center"><b style="font-size:1.9cqw">${f.name}</b><br><small>Lv.${f.level} · ${f.title}<br>ID: ${10000000 + f.level * 7919}</small></p>
          <p style="text-align:center"><button type="button" data-act="pfVisit" style="${selStyle}">Visit Garden</button></p>
          <p style="text-align:center"><button type="button" data-act="pfChat">Chat</button></p>
          <p style="text-align:center"><button type="button" data-act="pfGift">Send Gift · 50 🪙</button></p>`);
        panel(540, 130, 745, 540, `<b style="font-size:1.7cqw">Stats</b>
          <div class="p1Row"><span class="grow">🏆 Best Score</span><span><b>${num(f.score)}</b></span></div>
          <div class="p1Row"><span class="grow">🏅 Wins</span><span><b>${f.wins}</b></span></div>
          <div class="p1Row"><span class="grow">⭐ Level</span><span><b>${f.level}</b></span></div>
          <div class="p1Row"><span class="grow">🌿 Trail Stars (approx.)</span><span><b>${Math.min(60, f.level * 3)}</b></span></div>
          <div class="p1Row"><span class="grow">🐍 Skins Owned (approx.)</span><span><b>${Math.min(8, 2 + Math.floor(f.level / 3))}</b></span></div>
          <p><b>Recent Matches</b></p>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <div class="p1Row"><span class="grow">Garden Path · Duels</span><span>Victory 🐍</span></div>
          <p><small>Local demo profile — stats are simulated for this browser-only friend.</small></p>`);
        actions.set('pfVisit', () => { open(60); return `Visiting ${f.name}'s garden 🌸`; });
        actions.set('pfChat', () => { chatFriend = f.name; open(62); return `Chat with ${f.name} 💬`; });
        actions.set('pfGift', () => {
          const key = `gift61:${f.name}`;
          if (p.claims[key] === today) return `Gift already sent to ${f.name} today.`;
          if (p.coins < 50) return 'This gift costs 50 coins — play a match to earn more!';
          p.coins -= 50; p.claims[key] = today;
          return `Gift sent to ${f.name}! 🎁`;
        });
      } else if (page === 62) {
        // Chat: per-friend threads persisted locally, canned replies.
        back(33);
        const fs = getFriends();
        if (!chatFriend || !fs.some(f => f.name === chatFriend)) chatFriend = fs[0]?.name ?? 'Flora';
        type Msg = { from: 'me' | 'them'; text: string };
        const seedMsgs = (_name: string): Msg[] => [
          { from: 'them', text: `Hi ${p.name}! Your garden looks fantastic! 🌸` },
          { from: 'me', text: 'Thanks! Just working on my daily quests.' },
        ];
        let msgs: Msg[] = jget('chat:' + chatFriend, null);
        if (!Array.isArray(msgs)) { msgs = seedMsgs(chatFriend); jset('chat:' + chatFriend, msgs); }
        panel(80, 120, 360, 480, `<b style="font-size:1.7cqw">Chats</b>`
          + fs.map((f, i) => `<div class="p1Row"><span class="grow">🐍 <b>${f.name}</b><br><small>${f.online ? 'Online' : 'Offline'} · Lv.${f.level}</small></span><span>${f.name === chatFriend ? '<b>Open ✓</b>' : `<button type="button" data-act="ch${i}">Open</button>`}</span></div>`).join(''));
        panel(470, 120, 820, 480, `<b style="font-size:1.7cqw">💬 ${chatFriend}</b><div style="margin-top:.6cqw">`
          + msgs.map(m2 => m2.from === 'me' ? `<div class="chatMe"><span class="chatBubble">${m2.text}</span></div>` : `<div><span class="chatBubble">${m2.text}</span></div>`).join('')
          + `</div>`);
        panel(470, 620, 820, 110, `<label for="chatInput">Message ${chatFriend}</label>
          <div style="display:flex;gap:.6cqw"><input id="chatInput" maxlength="140" placeholder="Type a message…" style="flex:1;margin:.2cqw 0"><button type="button" data-act="chatSend" style="${selStyle}">Send</button></div>`);
        const REPLIES = [
          'That sounds lovely! 🌸',
          'Thanks! Just working on my daily quests too.',
          'Do you have any spare sunseeds? I\'m running low.',
          'Sure thing — good luck with the harvest! 🍀',
          'Nice! Race you to the next chapter? 🏁',
          'Your garden is blooming beautifully lately ✨',
        ];
        fs.forEach((f, i) => actions.set('ch' + i, () => { chatFriend = f.name; return `Chatting with ${f.name} 💬`; }));
        actions.set('chatSend', () => {
          const inp = dialog.querySelector<HTMLInputElement>('#chatInput');
          const v = (inp?.value ?? '').trim();
          if (!v) return 'Type a message first.';
          const thread: Msg[] = jget('chat:' + chatFriend, seedMsgs(chatFriend));
          thread.push({ from: 'me', text: v });
          thread.push({ from: 'them', text: REPLIES[thread.length % REPLIES.length] });
          jset('chat:' + chatFriend, thread.slice(-40));
          return `Message sent to ${chatFriend} 💌`;
        });
      } else if (page === 63) {
        // Online rankings (simulated board, real player score inserted).
        back();
        ['🌍 World', '👥 Friends'].forEach((t, i) => {
          const b = btn(560 + i * 200, 100, 180, 50, t, 'rank' + i);
          if (rankTab === i) b.classList.add('gold');
          actions.set('rank' + i, () => { rankTab = i; return i === 0 ? 'World rankings (demo board)' : 'Friend rankings'; });
        });
        const base = Math.max(p.best, 1000);
        const flags = ['🇺🇸', '🇯🇵', '🇬🇧', '🇰🇷', '🇩🇪', '🇧🇷', '🇫🇷', '🇨🇦'];
        const worldRows = [
          { name: 'TopPlayer1', score: Math.round(base * 3.1) }, { name: 'Challenger2', score: Math.round(base * 2.7) },
          { name: 'RunnerUp3', score: Math.round(base * 2.3) }, { name: 'PlayerFour', score: Math.round(base * 1.8) },
          { name: 'PlayerUp3', score: Math.round(base * 1.4) }, { name: 'PlayerSix', score: Math.round(base * 1.1) },
        ].map((r, i) => ({ ...r, flag: flags[i % flags.length] }));
        const rows = rankTab === 0
          ? [...worldRows, { name: p.name, score: p.best, flag: '⭐' }]
          : [...getFriends().map(f => ({ name: f.name, score: f.score, flag: '🐍' })), { name: p.name, score: p.best, flag: '⭐' }];
        rows.sort((a, b) => b.score - a.score);
        const myRank = rows.findIndex(r => r.name === p.name);
        panel(250, 175, 876, 490, `<b style="font-size:1.7cqw">${rankTab === 0 ? '🌍 World Ranking' : '👥 Friend Ranking'}</b>
          <p><small>Season ends Sunday · simulated rivals in this local version — your score is real.</small></p>`
          + rows.map((r, i) => `<div class="p1Row" ${r.name === p.name ? 'style="background:#ffe9b0;border-radius:.6cqw"' : ''}><span class="grow">#${i + 1} ${r.flag} <b>${r.name}</b>${r.name === p.name ? ' (You)' : ''}</span><span>${num(r.score)}</span></div>`).join('')
          + `<p>Your rank: <b>#${myRank + 1}</b> · Best score ${num(p.best)}</p>`);
      } else if (page === 64) {
        // How to play: 4 lessons + control style pick.
        back();
        const mode = p.claims.ctrlMode || helpCtrl;
        panel(140, 140, 1100, 420, `<b style="font-size:1.9cqw;text-align:center;display:block">How to Play 🐍</b>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">🐍 <b>Steer</b> — mouse, WASD/arrows, joystick or swipe. Coast in smooth curves!</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">🍎 <b>Eat Candy</b> — grow longer, score points, evolve. Combos multiply your score!</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">⚡ <b>Boost & Skills</b> — grab orbs: 1 Magnet · 2 Shield · Space Dash · E to attack with Fire/Ice.</span></div>
          <div class="p1Row" style="align-items:flex-start"><span class="grow">⚠️ <b>Avoid Rivals</b> — ram with dash/shield or get rammed. Steer clear of bigger snakes!</span></div>`);
        panel(140, 580, 1100, 130, `<span><b>Controls:</b> </span>`
          + ['Keyboard', 'Mouse', 'Touch'].map((c, i) => `<button type="button" data-act="hc${i}" style="${mode === c ? selStyle : ''}">${c === 'Keyboard' ? '⌨' : c === 'Mouse' ? '🖱' : '👆'} ${c}</button>`).join(' ')
          + ` <button type="button" data-act="hcPlay" style="${selStyle}">▶ Got it · Play</button>`);
        ['Keyboard', 'Mouse', 'Touch'].forEach((c, i) => actions.set('hc' + i, () => { helpCtrl = c; p.claims.ctrlMode = c; return `Controls: ${c}`; }));
        actions.set('hcPlay', () => { dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail: 0 })); return 'Good luck out there! 🐍'; });
      } else if (page === 65) {
        // Level briefing for the selected trail level (chapter story chips land here).
        back(49);
        if (!storyLevel) storyLevel = Math.min(19, trailCleared);
        const idx = Math.max(0, Math.min(19, storyLevel));
        const lv = levels[idx], ci = Math.floor(idx / 4);
        const mech: string[] = [];
        if (lv.portals) mech.push('🌀 Portals: step through to teleport across the grove');
        if (lv.movers) mech.push(`🪨 Moving rocks: ${lv.movers} boulders patrol the path`);
        if (lv.ice) mech.push('❄️ Ice: steering is slippery — plan turns early');
        if (!mech.length) mech.push('🌿 A peaceful grove — no special hazards');
        const stars = getStars(idx);
        const locked = idx > trailCleared;
        panel(90, 130, 560, 540, `<p style="text-align:center;font-size:6cqw;line-height:1.3">${ci === 0 ? '🌸' : ci === 1 ? '🍯' : ci === 2 ? '🌙' : ci === 3 ? '❄️' : '🌅'}</p>
          <p style="text-align:center"><b style="font-size:1.9cqw">${lv.name}</b><br><small>Chapter ${ci + 1} · ${CHAPTERS[ci].name}</small></p>`);
        panel(690, 130, 595, 540, `<b style="font-size:1.7cqw">Level ${idx + 1} · ${CHAPTERS[ci].name}</b>
          <p>🍎 <b>GOAL:</b> Collect ${lv.candy} candy in ${lv.seconds}s</p>`
          + mech.map(m2 => `<p>${m2}</p>`).join('')
          + `<p>⭐ Clear Level · Finish with 25% time left · 15x Combo</p>
             <p>Your stars: <b>${stars ? '★'.repeat(stars) : 'not cleared yet'}</b>${locked ? '<br>🔒 Clear the previous level to unlock this one.' : ''}</p>
             <p><button type="button" data-act="lvPrev" ${idx === 0 ? 'disabled' : ''}>◀ Prev</button> <button type="button" data-act="lvNext" ${idx === 19 ? 'disabled' : ''}>Next ▶</button> <button type="button" data-page="49">Chapter Story</button></p>`);
        btn(760, 600, 450, 62, locked ? '🔒 Locked' : '▶ PLAY LEVEL', 'lvPlay');
        actions.set('lvPrev', () => { storyLevel = Math.max(0, idx - 1); return `Level ${storyLevel + 1}: ${levels[storyLevel].name}`; });
        actions.set('lvNext', () => { storyLevel = Math.min(19, idx + 1); return `Level ${storyLevel + 1}: ${levels[storyLevel].name}`; });
        actions.set('lvPlay', () => {
          if (idx > trailCleared) return 'This level is locked — clear the previous level first.';
          dialog.close(); document.dispatchEvent(new CustomEvent('playmode', { detail: 100 + idx }));
          return `Level ${idx + 1} starting — good luck! 🍎`;
        });
      } else if (page === 66) {
        // Link account (local-only linking states) — reachable from Account page.
        back(11);
        const gOn = p.claims.linkGoogle === '1', ghOn = p.claims.linkGitHub === '1';
        panel(140, 150, 520, 470, `<b style="font-size:1.8cqw">Player Profile</b>
          <p>🐍 <b>${p.name}</b><br><small>ID: ${p.playerId} · Lv.${p.level}</small></p>
          <p><span style="background:#65c22d;color:#fff;padding:.2cqw .8cqw;border-radius:.6cqw">Local Save ✓</span></p>
          <label for="linkEmail">Email Address</label>
          <input id="linkEmail" type="email" maxlength="60" placeholder="example@email.com" value="${(p.claims.linkEmail ?? '').replace(/"/g, '&quot;')}">
          <p><button type="button" data-act="linkEmail">Link by Email</button></p>`);
        panel(720, 150, 520, 470, `<b style="font-size:1.8cqw">Social Linking</b>
          <div class="p1Row"><span class="grow">G Continue with Google<br><small>${gOn ? 'Linked ✓' : 'Not linked'}</small></span><span><button type="button" data-act="linkGoogle">${gOn ? 'Unlink' : 'Link'}</button></span></div>
          <div class="p1Row"><span class="grow">🐙 Continue with GitHub<br><small>${ghOn ? 'Linked ✓' : 'Not linked'}</small></span><span><button type="button" data-act="linkGitHub">${ghOn ? 'Unlink' : 'Link'}</button></span></div>
          <p><small>Demo linking in this local version: states are saved in this browser only — no real Google/GitHub sign-in happens, and your progress is safest here either way.</small></p>`);
        actions.set('linkEmail', () => {
          const v = dialog.querySelector<HTMLInputElement>('#linkEmail')?.value.trim() ?? '';
          if (!v.includes('@') || v.length < 5) return 'Enter a valid email address.';
          p.claims.linkEmail = v;
          return `Email linked locally: ${v} ✓`;
        });
        actions.set('linkGoogle', () => { p.claims.linkGoogle = gOn ? '' : '1'; return gOn ? 'Google unlinked.' : 'Google linked (local demo) ✓'; });
        actions.set('linkGitHub', () => { p.claims.linkGitHub = ghOn ? '' : '1'; return ghOn ? 'GitHub unlinked.' : 'GitHub linked (local demo) ✓'; });
      } else if (page === 67) {
        // More menu: every P1 page in one grid (hub “More” pill lands here).
        back();
        const GROUPS: [string, [string, number, string][]][] = [
          ['🌱 Grow & Collect', [
            ['My Garden', 34, '🌱'], ['Decorate', 35, '🎨'], ['Pet Companion', 46, '🐾'],
            ['Star Rewards', 38, '⭐'], ['Collection', 41, '🏆'], ['Wardrobe', 40, '🧥'],
          ]],
          ['🎡 Daily Fun', [
            ['Lucky Spin', 43, '🎡'], ['Monthly Calendar', 44, '📅'], ['Weekend Cup', 47, '🏆'],
            ['Event Calendar', 56, '🎪'], ['Gift Code', 48, '🎁'], ['Welcome Back', 45, '👋'],
          ]],
          ['👥 Social (local)', [
            ['Friend Garden', 33, '🌸'], ['Add Friends', 59, '➕'], ['Online Rankings', 63, '🌍'], ['Notifications', 39, '🔔'],
          ]],
          ['❓ Learn & Help', [
            ['How to Play', 64, '🐍'], ['Getting Started', 50, '🌟'], ['Chapter Stories', 49, '📖'],
            ['Practice Field', 51, '🌿'], ['Local Versus', 52, '⚔'], ['Map Workshop', 53, '🗺️'],
            ['Help & FAQ', 54, '💡'], ["What's New", 55, '📰'], ['Level Briefing', 65, '🍎'],
            ['Share Card', 57, '🔗'], ['Settings+', 42, '⚙'], ['Link Account', 66, '🔗'],
          ]],
        ];
        panel(150, 100, 1076, 580, `<b style="font-size:2cqw">✨ More in the Garden</b>`
          + GROUPS.map(([g, items]) => `<p style="margin-top:.7cqw"><b>${g}</b></p><p>`
            + items.map(([label, dest, icon]) => `<button type="button" data-page="${dest}">${icon} ${label}</button>`).join(' ') + `</p>`).join(''));
      }
      dialog.replaceChildren(root);
      return;
    }
    if (page === 34) {
      // My Garden: planting page over /enrich/01-planting-garden.png. Beds are
      // diamond hotspots at measured centers; seed state lives in claims.garden.
      const root=document.createElement('section');
      root.className='redoPage'; root.setAttribute('aria-label','My Garden');
      root.style.backgroundImage='url(/enrich/01-planting-garden.png)';
      const box=(el:HTMLElement,x:number,y:number,w:number,h:number)=>{el.style.cssText+=`left:${x/13.76}%;top:${y/7.68}%;width:${w/13.76}%;height:${h/7.68}%`;return el;};
      const chip=(x:number,y:number,w:number,h:number,html:string)=>{const d=document.createElement('div');d.className='redoChip';d.innerHTML=html;box(d,x,y,w,h);root.append(d);return d;};
      const btn=(x:number,y:number,w:number,h:number,label:string,act?:string)=>{const b=document.createElement('button');b.type='button';b.className='redoBtn';b.textContent=label;b.setAttribute('aria-label',label);if(act)b.dataset.act=act;box(b,x,y,w,h);root.append(b);return b;};
      const back=btn(22,16,118,46,'← Back'); back.dataset.page='-1';
      const out=document.createElement('output'); out.setAttribute('role','status'); out.textContent=message; root.append(out);
      const beds=gardenBeds(), now=Date.now();
      chip(1128,26,202,104,`<span>Seeds</span><b style="font-size:2cqw">${p.seeds}</b>`);
      chip(1122,150,208,86,`<span>Harvest Ready</span><b style="font-size:1.8cqw" id="gardenReady">${beds.filter(b=>bedState(b,now)==='ready').length}</b>`);
      const water=btn(1242,302,100,100,'💧','water'); water.className='redoBtn hotspot'; water.setAttribute('aria-label','Water growing crops');
      CROPS.forEach((crop,ti)=>{
        const b=btn([185,465,740,1025][ti],688,125,50,seedType===ti?'✔ Plant':'Plant','seed'+ti);
        if(seedType===ti) b.classList.add('gold');
        b.title=`${crop.name} · ${crop.seeds} seeds · grows in ${crop.grow}s`;
        b.setAttribute('aria-label',`Select ${crop.name}, costs ${crop.seeds} seeds, grows in ${crop.grow} seconds`);
      });
      beds.forEach((bed,i)=>{
        const b=document.createElement('button'); b.type='button'; b.className='bedBtn';
        b.style.cssText=`left:${BED_POS[i][0]}%;top:${BED_POS[i][1]}%;width:12%;height:14%`;
        b.dataset.act='bed'+i;
        const st=bedState(bed,now);
        b.setAttribute('aria-label',bed.t<0?`Empty bed ${i+1}. Plant selected ${CROPS[seedType].name}`:st==='ready'?`${CROPS[bed.t].name} ready to harvest`:`${CROPS[bed.t].name} growing, ${bedRemaining(bed,now)} seconds left`);
        b.innerHTML='<span class="bedState" data-bed-state="'+i+'"></span>';
        root.append(b);
      });
      actions.set('water',()=>{const bs=gardenBeds();const n=waterAll(bs,Date.now());saveGarden(bs);return n?`Watered ${n} crop${n>1?'s':''} — they will finish sooner 💧`:'No thirsty crops to water right now.';});
      CROPS.forEach((crop,ti)=>actions.set('seed'+ti,()=>{seedType=ti;return `${crop.icon} ${crop.name} selected · ${crop.seeds} seeds · ready in ${crop.grow}s. Tap an empty bed!`;}));
      beds.forEach((_,i)=>actions.set('bed'+i,()=>{
        const bs=gardenBeds(), now2=Date.now(), st=bedState(bs[i],now2);
        if(st==='ready'){const msg=harvestBed(p,bs,i,now2);saveGarden(bs);return msg;}
        if(st==='growing') return `${CROPS[bs[i].t].icon} ${CROPS[bs[i].t].name} is growing — ready in ${bedRemaining(bs[i],now2)}s. Water it with the can!`;
        const msg=plantBed(p,bs,seedType,i,now2); saveGarden(bs); return msg;
      }));
      dialog.replaceChildren(root); return;
    }
    if (page === 35) {
      // Decorate Garden: placement editor over /enrich/02-decor-editor.png.
      // Inventory is the five chapter decorations; layout lives in claims.decor.
      const root=document.createElement('section');
      root.className='redoPage'; root.setAttribute('aria-label','Decorate Garden');
      root.style.backgroundImage='url(/enrich/02-decor-editor.png)';
      const box=(el:HTMLElement,x:number,y:number,w:number,h:number)=>{el.style.cssText+=`left:${x/13.76}%;top:${y/7.68}%;width:${w/13.76}%;height:${h/7.68}%`;return el;};
      const panel=(x:number,y:number,w:number,h:number,html='')=>{const d=document.createElement('div');d.className='redoPanel';d.innerHTML=html;box(d,x,y,w,h);root.append(d);return d;};
      const btn=(x:number,y:number,w:number,h:number,label:string,act?:string)=>{const b=document.createElement('button');b.type='button';b.className='redoBtn';b.textContent=label;b.setAttribute('aria-label',label);if(act)b.dataset.act=act;box(b,x,y,w,h);root.append(b);return b;};
      const back=btn(22,16,118,46,'← Back'); back.dataset.page='-1';
      const out=document.createElement('output'); out.setAttribute('role','status'); out.textContent=message; root.append(out);
      const decor=decorState(), theme=decor.theme;
      if(selDeco<0||!decoUnlocked(selDeco)) selDeco=CHAPTER_DECO.findIndex((_,ci)=>decoUnlocked(ci));
      const scene=document.createElement('button'); scene.type='button';
      scene.className='decorSceneBtn'+(theme==='night'?' night':'');
      scene.style.cssText='left:7.6%;top:8.5%;width:59.6%;height:87.2%';
      scene.dataset.act='place';
      scene.setAttribute('aria-label','Garden scene. Activate to place the selected decoration there');
      CHAPTER_DECO.forEach((d,ci)=>{
        const pos=decor.placed[ci];
        if(!pos||!decoUnlocked(ci)) return;
        const tok=document.createElement('span');
        tok.className='decorToken'+(ci===selDeco?' sel':'');
        tok.style.cssText=`left:${pos.x}%;top:${pos.y}%`;
        tok.innerHTML=d.svg; tok.title=d.label;
        scene.append(tok);
      });
      root.append(scene);
      panel(955,68,382,497, `<b style="font-size:1.9cqw">My Decorations</b>` + CHAPTER_DECO.map((d,ci)=>{
        const un=decoUnlocked(ci), placed=un&&!!decor.placed[ci];
        return `<div class="decoItem${un?'':' locked'}"><span class="dic">${d.svg}</span><span><b>${d.label}</b><small>${un?(placed?'Placed in your garden':'Chapter reward · unlocked'):`🔒 Clear Chapter ${ci+1}: ${CHAPTERS[ci].name}`}</small></span><button type="button" data-act="selDeco${ci}" aria-label="${un?`Select ${d.label}`:`${d.label} locked`}">${un?(placed?'Move':'Place'):'Locked'}</button></div>`;
      }).join('') + '<p style="margin-top:.8cqw">Pick a decoration, then tap the garden to place it there.</p>');
      const dayBtn=btn(1022,622,118,42,'☀ Day','themeDay'); if(theme==='day') dayBtn.classList.add('gold');
      const nightBtn=btn(1152,622,118,42,'🌙 Night','themeNight'); if(theme==='night') nightBtn.classList.add('gold');
      btn(1042,672,222,48,'Save Layout','decorSave');
      actions.set('themeDay',()=>{const s=decorState();s.theme='day';saveDecor(s);return 'Day theme saved ☀';});
      actions.set('themeNight',()=>{const s=decorState();s.theme='night';saveDecor(s);return 'Night theme saved 🌙';});
      actions.set('decorSave',()=>{const s=decorState();saveDecor(s);return `Layout saved · ${s.theme==='night'?'Night 🌙':'Day ☀'} theme`;});
      CHAPTER_DECO.forEach((d,ci)=>actions.set('selDeco'+ci,()=>{
        if(!decoUnlocked(ci)) return `${d.label} is locked — clear Chapter ${ci+1} (${CHAPTERS[ci].name}) to unlock it.`;
        selDeco=ci;
        return decorState().placed[ci]?`${d.label} selected — tap the garden to move it.`:`${d.label} selected — tap the garden to place it.`;
      }));
      dialog.replaceChildren(root); return;
    }
    if (page === 37) {
      // Legal Center over /missing/07-legal-center.png. Texts adapted from the
      // legacy clubScene legal strings; agreement persists in claims.legalAgree.
      const LEGAL_DOCS=[
        {title:'Terms of Service',body:'<p>Welcome to Snake Bloom. Please review these terms carefully.</p><p>Your progress, coins and unlocks are stored only in this browser. Clearing site data deletes them.</p><p>This version offers no purchases with real money and charges nothing. Play is free and no server account is required.</p><p>Please do not tamper with local save data using automated tools. Local accounts and the Google/GitHub buttons are browser-only demos — no email is verified by those providers.</p>'},
        {title:'Privacy Policy',body:'<p>Your privacy is a priority. This game does not collect, send or sell personal data. There is no server account.</p><p>Game progress and your optional local sign-in are stored only in this browser.</p><p>Clearing site data deletes everything stored here.</p>'},
        {title:'Age Notice',body:'<p>No age verification is required for this local version.</p><p>The game is designed for general audiences. If you are under the age required in your region, please play with a parent or guardian\u2019s permission.</p><p>This version offers no chat with other players and no purchases with real money.</p>'},
      ];
      const root=document.createElement('section');
      root.className='redoPage'; root.setAttribute('aria-label','Legal Center');
      root.style.backgroundImage='url(/missing/07-legal-center.png)';
      const box=(el:HTMLElement,x:number,y:number,w:number,h:number)=>{el.style.cssText+=`left:${x/13.76}%;top:${y/7.68}%;width:${w/13.76}%;height:${h/7.68}%`;return el;};
      const panel=(x:number,y:number,w:number,h:number,html='')=>{const d=document.createElement('div');d.className='redoPanel';d.innerHTML=html;box(d,x,y,w,h);root.append(d);return d;};
      const btn=(x:number,y:number,w:number,h:number,label:string,act?:string)=>{const b=document.createElement('button');b.type='button';b.className='redoBtn';b.textContent=label;b.setAttribute('aria-label',label);if(act)b.dataset.act=act;box(b,x,y,w,h);root.append(b);return b;};
      const back=btn(22,16,118,46,'← Back'); back.dataset.page='11';
      const out=document.createElement('output'); out.setAttribute('role','status'); out.textContent=message; root.append(out);
      LEGAL_DOCS.forEach((doc,i)=>{
        const b=btn(128,[138,298,458][i],262,118,'','legal'+i);
        b.className='redoBtn hotspot';
        b.setAttribute('aria-label',`Read ${doc.title}`);
        if(i===legalDoc) b.style.boxShadow='inset 0 0 0 .4cqw #ffb52e';
      });
      const agreed=p.claims.legalAgree==='1', doc=LEGAL_DOCS[legalDoc];
      panel(438,112,838,578, `<h3 style="text-align:center;font-size:2cqw;margin:.2cqw 0 1cqw">${doc.title}</h3>` + doc.body
        + `<div style="display:flex;align-items:center;gap:1cqw;margin-top:1.4cqw;flex-wrap:wrap"><button type="button" data-act="legalAgree" aria-pressed="${agreed}">${agreed?'☑':'☐'} I have read and agree</button><button type="button" data-act="legalSave">Save</button><button type="button" data-page="11">Close</button></div>`);
      LEGAL_DOCS.forEach((d,i)=>actions.set('legal'+i,()=>{legalDoc=i;return `${d.title} — review it, then tick the box to agree.`;}));
      actions.set('legalAgree',()=>{p.claims.legalAgree=p.claims.legalAgree==='1'?'':'1';return p.claims.legalAgree==='1'?'Thanks — agreement recorded in this browser.':'Agreement removed.';});
      actions.set('legalSave',()=>`Legal preferences saved${p.claims.legalAgree==='1'?' · agreement on ✓':''}.`);
      dialog.replaceChildren(root); return;
    }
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
        const prof=panel(160,172,496,492,`<b>Player Profile</b><label for="acctName">Name</label><input id="acctName" maxlength="20"><p>ID: ${p.playerId}<br>Level ${p.level} · ${p.xpStatus}</p><p><button data-page="66">Link Account</button><button data-page="42">Settings+</button><button data-page="37">Legal Center</button></p><p><small>Local save only — your progress lives in this browser.</small></p>`);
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
    const title=names[page]??([8,31,32].includes(page)?'Local Rankings':page===33?'Friend Garden':page===36?'Local Records':page===34?'My Garden':page===35?'Decorate Garden':page===37?'Legal Center':'Garden Benefits');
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
    if(b.dataset.act==='place'){
      if(selDeco<0){ void alertBox({message:'No decoration selected yet — clear a trail chapter to unlock your first decoration.'}); return; }
      const r=b.getBoundingClientRect();
      const x=Math.round(Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100))*10)/10;
      const y=Math.round(Math.max(6,Math.min(94,(e.clientY-r.top)/r.height*100))*10)/10;
      const s=decorState(); s.placed[selDeco]={x,y}; saveDecor(s);
      render(`${CHAPTER_DECO[selDeco].label} placed in your garden 🎨`);
      return;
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
    const actResult=act() as unknown as string | undefined;
    const ok=p.commit(snapshot);
    checkAchievements(); refresh(); render(ok?(typeof actResult==='string'&&actResult?actResult:page===12?'Claimed 100 coins and 3 seeds':`Rewards received · ${p.xpStatus}`):'Save failed. Please try again'); tick();
  };
}
