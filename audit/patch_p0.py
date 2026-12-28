#!/usr/bin/env python3
"""P0 patch: planting garden (34), decor editor (35), legal center (37),
unified mode hall. Run from repo root."""
import io

def load(p):
    with io.open(p, encoding='utf-8') as f:
        return f.read()

def save(p, s):
    with io.open(p, 'w', encoding='utf-8') as f:
        f.write(s)

def rep(src, old, new, label):
    n = src.count(old)
    assert n == 1, f'{label}: expected 1 match, got {n}'
    return src.replace(old, new, 1)

# ---------------------------------------------------------------- club.ts
src = load('src/club.ts')

src = rep(src,
    "import { setMusicEnabled, setSfxEnabled } from './music.ts';\n",
    "import { setMusicEnabled, setSfxEnabled } from './music.ts';\n"
    "import { CROPS, parseBeds, serializeBeds, bedState, bedRemaining, plantBed, harvestBed, waterAll, parseDecor, serializeDecor, type Bed, type DecorState } from './gardenState.ts';\n",
    'import')

src = rep(src,
    "  const REDO_PAGES = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 31, 32];\n",
    "  const REDO_PAGES = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 31, 32];\n"
    "  const ENRICH_PAGES = [34, 35, 37];\n",
    'enrich pages')

src = rep(src,
    "  let category = 0, selected = 0, chest=0;\n",
    """  let category = 0, selected = 0, chest=0;
  let seedType = 0, selDeco = -1, legalDoc = 0;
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
""",
    'state helpers')

src = rep(src,
    "    const timer=dialog.querySelector('time');\n",
    "    if(page===34) refreshBedLabels();\n    const timer=dialog.querySelector('time');\n",
    'tick beds')

src = rep(src,
    "dialog.dataset.frame=String(page===-1?44:REDO_PAGES.includes(page)?'redo':page===9?21:0);",
    "dialog.dataset.frame=String(page===-1?44:(REDO_PAGES.includes(page)||ENRICH_PAGES.includes(page))?'redo':page===9?21:0);",
    'frame')

src = rep(src,
    "dialog.classList.toggle('redo',REDO_PAGES.includes(page));",
    "dialog.classList.toggle('redo',REDO_PAGES.includes(page)||ENRICH_PAGES.includes(page));",
    'redo class')

src = rep(src,
    "      add('Friend Garden',33,46.2,85.3,28.9,11.7);\n",
    """      add('Friend Garden',33,46.2,85.3,28.9,11.7);
      const pill=(label:string,dest:number,x:number,w:number)=>{const b=document.createElement('button');b.type='button';b.className='hubPill';b.textContent=label;b.setAttribute('aria-label',label);b.dataset.page=String(dest);b.style.cssText=`left:${x}%;top:84.6%;width:${w}%;height:6.2%`;root.append(b);};
      pill('🌱 My Garden',34,1.8,11.6);
      pill('🎨 Decorate',35,14.2,11.6);
""",
    'benefits pills')

ENRICH_BRANCHES = r'''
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
        const b=btn([185,465,740,1025][ti],688,125,50,seedType===ti?`✔ ${crop.name}`:'Plant','seed'+ti);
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
'''

src = rep(src,
    "    if (REDO_PAGES.includes(page)) {\n      const REDO_IMG",
    ENRICH_BRANCHES + "    if (REDO_PAGES.includes(page)) {\n      const REDO_IMG",
    'enrich branches')

src = rep(src,
    '<button data-act="link">Link Account</button>',
    '<button data-act="link">Link Account</button><button data-page="37">Legal Center</button>',
    'legal entry')

src = rep(src,
    "page===36?'Local Records':'Garden Benefits'",
    "page===36?'Local Records':page===34?'My Garden':page===35?'Decorate Garden':page===37?'Legal Center':'Garden Benefits'",
    'titles')

src = rep(src,
    "    if(b.hasAttribute('data-skins')) { dialog.close(); return draw(7); }\n",
    """    if(b.dataset.act==='place'){
      if(selDeco<0){ void alertBox({message:'No decoration selected yet — clear a trail chapter to unlock your first decoration.'}); return; }
      const r=b.getBoundingClientRect();
      const x=Math.round(Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100))*10)/10;
      const y=Math.round(Math.max(6,Math.min(94,(e.clientY-r.top)/r.height*100))*10)/10;
      const s=decorState(); s.placed[selDeco]={x,y}; saveDecor(s);
      render(`${CHAPTER_DECO[selDeco].label} placed in your garden 🎨`);
      return;
    }
    if(b.hasAttribute('data-skins')) { dialog.close(); return draw(7); }
""",
    'place handling')

src = rep(src,
    """    const snapshot=JSON.stringify(p);
    act();
    const ok=p.commit(snapshot);
    checkAchievements(); refresh(); render(ok?page===12?'Claimed 100 coins and 3 seeds':`Rewards received · ${p.xpStatus}`:'Save failed. Please try again'); tick();""",
    """    const snapshot=JSON.stringify(p);
    const actResult=act() as unknown as string | undefined;
    const ok=p.commit(snapshot);
    checkAchievements(); refresh(); render(ok?(typeof actResult==='string'&&actResult?actResult:page===12?'Claimed 100 coins and 3 seeds':`Rewards received · ${p.xpStatus}`):'Save failed. Please try again'); tick();""",
    'act message')

save('src/club.ts', src)
print('CLUB OK')

# ---------------------------------------------------------------- battle.ts
src = load('src/battle.ts')

src = rep(src,
    'import { day, type Game } from "./game.ts";\n',
    'import { day, type Game } from "./game.ts";\nimport { player } from \'./progress.ts\';\n',
    'battle import')

src = rep(src,
    'export const key = (i: number, date = day()) =>',
    """export const MODE_INFO = [
  { desc: 'Grow as long as you can!', goal: 'Reach 1,000 points', reward: 'Coins for every candy & KO' },
  { desc: 'Eat as many as possible before time runs out!', goal: '60 seconds on the clock', reward: 'Win bonus gems' },
  { desc: 'Work with others to control the board!', goal: 'Team totals decide the winner', reward: 'Team victory bonus' },
  { desc: 'Survive for as long as possible!', goal: 'Endless survival', reward: 'Rewards after 30 seconds' },
  { desc: 'A unique challenge every day!', goal: "Today's seeded garden", reward: 'Progresses Daily Quests' },
  { desc: 'First snake to eat 25 candy wins!', goal: 'First to 25 candy', reward: 'Race victory bonus' },
  { desc: 'Fight powerful bosses with special abilities!', goal: 'Outgrow the boss snake', reward: 'Boss victory bonus' },
];
export const key = (i: number, date = day()) =>""",
    'mode info')

start = src.index('  function modes() {')
end = src.index('  function quick() {')
NEW_MODES = """  function modes() {
    show("Choose Mode", "hall");
    const bestFor = (i: number) => i <= 4 ? high(i) : Math.max(0, ...player.history.filter(m => m.mode === i).map(m => m.score));
    const root = document.createElement('section');
    root.className = 'hallPage';
    root.setAttribute('aria-label', 'Choose Mode');
    // Card boxes measured on /enrich/04-mode-hall.png (1376x768).
    const zone: [number, number, number, number][] = [
      [150, 128, 180, 218], [355, 128, 180, 218], [560, 128, 180, 218], [765, 128, 180, 218],
      [265, 430, 180, 260], [470, 430, 180, 260], [675, 430, 180, 260],
    ];
    const cards: HTMLButtonElement[] = [];
    let sel = 5;
    const panelEl = document.createElement('div');
    panelEl.className = 'hallPanel';
    panelEl.style.cssText = 'left:73.8%;top:13.8%;width:22.8%;height:79.7%';
    const play = document.createElement('button');
    play.type = 'button';
    play.id = 'hallPlay';
    play.className = 'hallPlay';
    const renderPanel = () => {
      const info = MODE_INFO[sel];
      panelEl.innerHTML = `<h3>${labels[sel]}</h3><p class="desc">${info.desc}</p>`
        + `<div class="stat"><span>Best Score</span><b>${bestFor(sel).toLocaleString('en-US')}</b></div>`
        + `<div class="stat"><span>Goal</span><b class="sub">${info.goal}</b></div>`
        + `<div class="stat"><span>Reward</span><b class="sub">${info.reward}</b></div>`;
      panelEl.append(play);
      play.textContent = `Play ${labels[sel].replace(' Mode', '')}`;
      play.setAttribute('aria-label', `Play ${labels[sel]}`);
      cards.forEach((c, i) => c.classList.toggle('sel', i === sel));
    };
    labels.forEach((title, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = `mode${i}`;
      b.className = 'hallCard';
      const [x, y, w, h] = zone[i];
      b.style.cssText = `left:${x / 13.76}%;top:${y / 7.68}%;width:${w / 13.76}%;height:${h / 7.68}%`;
      b.setAttribute('aria-label', `Select ${title}. ${MODE_INFO[i].desc} Best score ${bestFor(i)}`);
      b.onclick = () => { sel = i; renderPanel(); };
      cards.push(b);
      root.append(b);
    });
    play.onclick = () => { hub.close(); choose(sel); };
    renderPanel();
    root.append(panelEl);
    $('choices').append(root);
  }
"""
src = src[:start] + NEW_MODES + src[end:]

src = rep(src,
    """      () => $("settings").click(),
    ];""",
    """      () => $("settings").click(),
      () => { $('club').dispatchEvent(new CustomEvent('store', { detail: 34 })); },
      () => { $('club').dispatchEvent(new CustomEvent('store', { detail: 35 })); },
    ];""",
    'quick actions')

src = rep(src,
    '      ["Settings", "Sound & controls"],\n',
    '      ["Settings", "Sound & controls"], ["My Garden", "Plant & harvest"], ["Decorate", "Place decorations"],\n',
    'quick cards')

src = rep(src,
    'card("shortcut" + i, "quick" + i, name, note, () => {',
    'card("shortcut" + i, i < 8 ? "quick" + i : "garden", name, note, () => {',
    'quick img')

save('src/battle.ts', src)
print('BATTLE OK')

# ---------------------------------------------------------------- CSS appends
CLUB_CSS = """
/* P0 enrich pages: benefits pills, planting beds, decor editor. */
#club .benefitsPage .hubPill {
  position:absolute; display:flex; align-items:center; justify-content:center;
  background:linear-gradient(#bdee55,#65c22d); border:.18cqw solid #fff7bb; border-radius:2cqw;
  color:#204c13; font:900 1.3cqw system-ui; cursor:pointer; box-shadow:0 .3cqw #398621; text-shadow:none;
}
#club .bedBtn {
  position:absolute; transform:translate(-50%,-50%); background:transparent; border:0; padding:0;
  clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%); cursor:pointer;
}
#club .bedBtn:focus-visible { filter:brightness(1.3) drop-shadow(0 0 .5cqw #fff); outline:none }
#club .bedState {
  position:absolute; left:50%; bottom:10%; transform:translateX(-50%);
  background:#342211d9; color:#fff6d2; font:900 1cqw system-ui;
  padding:.15cqw .55cqw; border-radius:1cqw; white-space:nowrap; pointer-events:none;
}
#club .bedState:empty { display:none }
#club .decorSceneBtn {
  position:absolute; background:transparent; border:0; padding:0; cursor:crosshair; overflow:hidden;
}
#club .decorSceneBtn.night { filter:brightness(.62) saturate(1.25) hue-rotate(8deg) }
#club .decorSceneBtn:focus-visible { outline:3px solid rgba(255,255,255,.9); outline-offset:-3px }
#club .decorToken {
  position:absolute; width:4.6cqw; height:4.6cqw; transform:translate(-50%,-50%);
  background:radial-gradient(circle at 35% 30%,#fff6e0,#f3dfae);
  border:.18cqw solid #a56532; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  pointer-events:none; box-shadow:0 .3cqw .6cqw #0006;
}
#club .decorToken svg { width:68%; height:68% }
#club .decorToken.sel { border-color:#ffb52e; box-shadow:0 0 0 .3cqw #ffd576,0 .3cqw .6cqw #0006 }
#club .decoItem {
  display:flex; align-items:center; gap:.8cqw; background:#fffdf0;
  border:.15cqw solid #c99a55; border-radius:.9cqw; padding:.55cqw .7cqw; margin-top:.55cqw; text-align:left;
}
#club .decoItem .dic {
  width:3.4cqw; height:3.4cqw; flex:none; display:flex; align-items:center; justify-content:center;
  background:#fff6d0; border:.15cqw solid #c99a55; border-radius:50%;
}
#club .decoItem .dic svg { width:70%; height:70% }
#club .decoItem small { display:block; color:#784008; font-size:1cqw }
#club .decoItem button { margin-left:auto; flex:none; font-size:1.15cqw; padding:.45cqw .85cqw }
#club .decoItem.locked { opacity:.62 }
"""
css = load('src/club.css')
if 'hubPill' not in css:
    save('src/club.css', css.rstrip() + '\n' + CLUB_CSS)
print('CLUB CSS OK')

HALL_CSS = """
/* Unified mode hall (#hub.hall) over /enrich/04-mode-hall.png: transparent
   hotspots on the baked cards + a DOM detail panel with real best scores. */
#hub.hall {
  position:fixed; inset:0; margin:auto; width:min(100vw,100dvh * 1376 / 768); height:auto;
  aspect-ratio:1376/768; max-width:none; max-height:none; padding:0; border:0; border-radius:0;
  box-shadow:none; overflow:hidden; container-type:inline-size;
  background:#101518 url('/enrich/04-mode-hall.png') center/100% 100%;
}
#hub.hall::backdrop { background:#101518 }
#hub.hall :is(h2,footer) { display:none }
#hub.hall #choices { display:contents }
#hub .hallPage { position:absolute; inset:0; container-type:inline-size }
#hub .hallCard {
  position:absolute; background:transparent; border:0; padding:0; cursor:pointer; border-radius:1.4cqw;
}
#hub .hallCard.sel { box-shadow:inset 0 0 0 .45cqw #ffcf3f, 0 0 1.6cqw #ffcf3fcc }
#hub .hallCard:focus-visible { outline:3px solid #fff; outline-offset:-3px }
#hub .hallCard:active { filter:brightness(.94) }
#hub .hallPanel {
  position:absolute; display:flex; flex-direction:column; color:#5d3410; font-family:system-ui;
  background:linear-gradient(#fff8e6,#ffedbe); border:.22cqw solid #9a6428; border-radius:1.2cqw;
  box-shadow:inset 0 0 0 .35cqw #ffe9b0, 0 .4cqw 1cqw #0006; padding:1.2cqw;
}
#hub .hallPanel h3 { font-size:2.2cqw; margin:.2cqw 0 .6cqw; text-align:center }
#hub .hallPanel .desc { font-size:1.35cqw; font-weight:700; line-height:1.4; margin:0 }
#hub .hallPanel .stat {
  background:#fffdf0; border:.15cqw solid #c99a55; border-radius:.9cqw;
  padding:.7cqw; margin-top:.8cqw; text-align:center;
}
#hub .hallPanel .stat span { display:block; font-size:1.1cqw; font-weight:700; color:#784008 }
#hub .hallPanel .stat b { display:block; font-size:1.8cqw; margin-top:.2cqw }
#hub .hallPanel .stat b.sub { font-size:1.3cqw }
#hub .hallPlay {
  margin-top:auto; width:100%; padding:1cqw; border-radius:1.2cqw; cursor:pointer;
  background:linear-gradient(#bdee55,#65c22d); border:.2cqw solid #fff7bb;
  color:#204c13; font:900 1.7cqw system-ui; box-shadow:0 .35cqw #398621;
}
#hub .hallPlay:focus-visible { outline:3px solid #fff; outline-offset:2px }
#hub.hall #dismiss {
  position:absolute; left:1.4%; top:2.4%; width:3.6cqw; height:3.6cqw; border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#c98d54,#7c4a21); color:#ffe9b0;
  font:900 2cqw/1 system-ui; z-index:6; cursor:pointer;
}
@media (orientation:portrait) {
  #hub.hall { width:100vw; height:min(100dvh,calc(205vw*768/1376)); overflow:auto }
  #hub .hallPage { width:205vw; height:calc(205vw*768/1376) }
}
"""
css = load('src/battle.css')
if 'hallPage' not in css:
    save('src/battle.css', css.rstrip() + '\n' + HALL_CSS)
print('BATTLE CSS OK')

# ---------------------------------------------------------------- package/check
pkg = load('package.json')
old = '"test": "node --experimental-strip-types --test test.mjs progress.test.mjs"'
assert pkg.count(old) == 1, 'package test script'
save('package.json', pkg.replace(old, '"test": "node --experimental-strip-types --test test.mjs progress.test.mjs garden.test.mjs"'))

chk = load('check.mjs')
old1 = 'await p.click("#mode0");'
assert chk.count(old1) == 1, 'check mode0'
chk = chk.replace(old1, old1 + '\n    await p.click("#hallPlay");')
old2 = 'await p.click("#mode" + i);'
assert chk.count(old2) == 1, 'check mode i'
chk = chk.replace(old2, old2 + '\n      await p.click("#hallPlay");')
save('check.mjs', chk)
print('PKG/CHECK OK')
print('ALL PATCHES OK')
