import {
  player as p,
  TRIAL_SECONDS,
  trialTime,
  skins,
  prices,
  currency,
  titleNames,
  paintColors,
} from "./progress.ts";
import { labels } from "./battle.ts";
import { alertBox } from './dialog.ts';
import './frames.css';
import { gardenPage } from './garden.ts';
const el = (id: string) => document.getElementById(id)!,
  panel = el("locker") as HTMLDialogElement;
const pages = [
  "Player Profile",
  "Skins",
  "Titles",
  "Battle Records",
  "Skin Trial",
  "Equip Skin",
  "Unlock Skins",
  "Skin Offers",
];
const tabs = [
  "Profile",
  "Skins",
  "Titles",
  "Records",
  "Trial",
  "Owned",
  "Unlock",
  "Offers",
];
const img = (name: string | number) =>
  `<img src="/player/${name}.webp" alt="">`;
const btn = (action: string, label: string, id = 0, disabled = false) =>
  `<button data-action="${action}" data-i="${id}" ${disabled ? "disabled" : ""}>${label}</button>`;
let selected = 1,
  page = 0;
const price = (i: number) => `${prices[i]} ${currency(i)}`;
function glyph(i: number) {
  return `<div class="sample" style="--tone:${paintColors[i]}">${img(i)}</div>`;
}
function homeBadge() {
  const name = el("homeName"),
    level = el("homeLevel"),
    coins = el("homeCoins"),
    avatar = el("homeAvatar") as HTMLImageElement,
    base = 25 * (p.level - 1) ** 2;
  // The landscape artwork already shows the default avatar; portrait CSS always displays this one.
  avatar.hidden = p.avatar === 0;
  avatar.src = `/player/${p.avatar}.webp`;
  name.textContent = p.name;
  // CJK glyphs take about twice the width of Latin ones.
  name.style.setProperty(
    "--chars",
    String([...p.name].reduce((n, c) => n + (c > "\u2e80" ? 1.8 : 1), 0)),
  );
  level.textContent = `Lv. ${p.level}`;
  level.style.setProperty("--chars", String(level.textContent.length));
  el("homeXp").style.setProperty(
    "--xp",
    `${((p.xp - base) / (25 * p.level ** 2 - base)) * 100}%`,
  );
  coins.textContent = p.coins.toLocaleString("en-US");
  coins.style.setProperty("--chars", String(coins.textContent.length));
  name.parentElement!.setAttribute(
    "aria-label",
    `Player Profile: ${p.name}, level ${p.level}`,
  );
  coins.parentElement!.setAttribute(
    "aria-label",
    `Coins and rewards: ${coins.textContent} coins`,
  );
}
export function refreshBadge() {
  el("who").textContent = p.name;
  el("badgeTitle").textContent = `Lv.${p.level} · ${titleNames[p.title]}`;
  el("avatar").innerHTML = img(p.avatar);
  homeBadge();
  el("trialTag").hidden = !p.remaining;
  el("trialTag").textContent =
    `${skins[p.trial]} · Trial ${trialTime(p.remaining)}`;
}
export function draw(next = page) {
  page = next;
  panel.dataset.frame=String([13,14,15,16,18,19,20,22][page]);
  refreshBadge();
  el("pageName").textContent = pages[page];
  el("wallet").textContent = `● ${p.coins} coins   ◆ ${p.gems} gems`;
  el("tabs").innerHTML = tabs
    .map((t, i) => btn("tab", t, i, page === i))
    .join("");
  const area = el("sheet");
  area.dataset.page = String(page);
  area.scrollTop = 0;
  const metrics = (values: (string | number)[]) =>
    `<div class="metrics">${values.map((v, i) => `<div><b>${v}</b>${["Games", "Wins", "Win Rate", "Best", "Candy", "KOs", "Combo", "Coins earned"][i]}</div>`).join("")}</div>`;
  const stats = metrics([
    p.runs,
    p.wins,
    Math.round((p.wins / Math.max(1, p.runs)) * 100) + "%",
    p.best,
    p.candy,
    p.kills,
    p.combo,
    p.earned,
  ]);
  if (page === 0) {
    area.innerHTML = `<div class="split"><aside>${img("portrait")}<b>Level ${p.level} · ${titleNames[p.title]}</b><input id="nickname" aria-label="Player name" placeholder="Player name" maxlength="16">${btn("name", "Save Name")}</aside><article><h3>Choose Avatar</h3><div class="avatars">${skins.map((s, i) => `<button data-action="avatar" data-i="${i}" aria-label="${s}" aria-pressed="${p.avatar === i}">${img(i)}</button>`).join("")}</div><h3>Career Stats</h3>${stats}${btn("tab", "Battle Records", 3)}</article></div>`;
    (el("nickname") as HTMLInputElement).value = p.name;
    area.querySelector('aside img')!.setAttribute('src', `/player/${p.avatar}.webp`);
  }
  if (page === 1 || page === 5 || page === 7) {
    area.innerHTML =
      (page === 5
        ? `<div class="feature">${img("owned")}<div>Equipped: <strong>${skins[p.skin]}</strong><br>Change skins between runs.</div></div>`
        : "") +
      `<div class="catalog">${skins
        .map((s, i) => {
          const owned = p.owned.includes(i);
          if (page === 5 && !owned) return "";
          return `<article>${glyph(i)}<strong>${s}</strong><small>${owned ? "Owned" : price(i)}</small>${owned ? btn("equip", i === p.skin && !p.remaining ? "Equipped" : "Equip", i, i === p.skin && !p.remaining) : btn("preview", "Try", i) + btn("unlock", "Unlock", i)}</article>`;
        })
        .join("")}</div>`;
    if (page === 1) {
      const grid = area.firstElementChild!;
      const split = document.createElement('div');
      split.className = 'split';
      split.innerHTML = `<aside>${glyph(p.skin)}<strong>${skins[p.skin]}</strong>Equipped</aside>`;
      split.append(grid);
      area.append(split);
      split.querySelector('aside')!.insertAdjacentHTML('beforeend',btn('store','Item Shop',9)+btn('store','Earn Coins & Gems',10));
    }
  }
  if (page === 2)
    area.innerHTML = `<div class="split"><aside>${img("title")}<strong>${titleNames[p.title]}</strong>Active title</aside><article>${p.goals.map(([v, max, text], i) => `<div class="goal"><div><b>${titleNames[i]}</b><small>${text} · ${Math.min(v, max)} / ${max}</small><progress value="${v}" max="${max}"></progress></div>${btn("title", i === p.title ? "Equipped" : v < max ? "Locked" : "Equip", i, v < max || i === p.title)}</div>`).join("")}</article></div>`;
  if (page === 3) {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      return {
        label: d.toLocaleDateString("en", { weekday: "short" }),
        n: p.days[d.toDateString()] || 0,
      };
    });
    const peak = Math.max(1, ...days.map((d) => d.n));
    area.innerHTML = `<div class="split"><aside>${img("records")}<b>Runs · Last 7 Days</b><div class="week">${days.map((d) => `<div>${d.n}<i style="height:${2 + (d.n / peak) * 48}px"></i>${d.label}</div>`).join("")}</div></aside><article>${stats}<h3>Recent Matches</h3>${p.history.map((m) => `<div class="goal"><div>${labels[m.mode]}<small>${new Date(m.at).toLocaleDateString("en")} · ${m.seconds}s · ${m.candy} candy</small></div><b>${m.score}</b>${m.result ?? (m.win ? "WIN" : m.mode === 1 || m.mode === 2 ? "LOSS" : "DONE")}</div>`).join("") || "Finish a run to see your first result."}</article></div>`;
  }
  if (page === 4 || page === 6) {
    const trial = page === 4,
      i = selected,
      owned = p.owned.includes(i),
      cost = prices[i],
      bal = p[currency(i)];
    area.innerHTML = `<div class="split"><aside>${img(trial ? "trial" : "unlock")}<strong>${trial ? `${TRIAL_SECONDS} seconds of play` : "Earn as you play"}</strong>${trial ? "Pause freezes the clock. Your equipped skin returns automatically." : "2 coins per candy · 10 per KO. Earn 1 gem per 20 candy in a run and 5 per timed win."}</aside><article>${glyph(i)}<h3>${skins[i]}</h3>${owned ? btn("equip", "Equip", i) : trial ? btn("try", p.trial === i ? "Continue Trial" : "Start Trial", i) + btn("unlock", "Unlock", i) : `<p>${price(i)} · ${bal < cost ? `Need ${cost - bal} more` : "Ready to unlock"}</p>${btn("buy", "Unlock & Equip", i, bal < cost)}${btn("preview", "Try", i)}`}</article></div><div class="avatars">${skins.map((s, k) => `<button data-action="select" data-i="${k}" aria-label="${s}" aria-pressed="${k === i}">${img(k)}</button>`).join("")}</div>`;
  }
  if(page===7) {
    area.querySelectorAll('aside > img,.feature img').forEach(node=>node.remove());
    area.querySelectorAll<HTMLImageElement>('img').forEach(node=>{
      const id=Number(node.src.split('/').pop()!.split('.')[0]);
      node.src=`/frames/skin${id}.png`;
      node.alt=skins[id];
    });
  }
  panel.querySelector('.gardenPage')?.remove();
  panel.querySelector('.artStage')?.remove();
  gardenPage(panel,Number(panel.dataset.frame),selected);
  if (!panel.open) panel.showModal();
}
export function mountProfile(play: () => void) {
  el("account").onclick = () => draw(0);
  el("wardrobe").onclick = () => draw(1);
  el("closeLocker").onclick = () => panel.close();
  panel.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>(
      "button[data-action]",
    );
    if (!b || !panel.contains(b)) return;
    const i = Number(b.dataset.i);
    switch (b.dataset.action) {
      case 'exit': return panel.close();
      case 'edit':
        panel.querySelector('.gardenPage')?.remove();
        panel.dataset.frame='0';
        return;
      case 'store':
        panel.close();
        el('club').dispatchEvent(new CustomEvent('store',{detail:i}));
        return;
      case "tab":
        if (i === 6) selected = 4;
        return draw(i);
      case "avatar":
        p.avatar = i;
        break;
      case "name":
        p.name =
          (el("nickname") as HTMLInputElement).value.trim().slice(0, 16) ||
          "Player One";
        break;
      case "title":
        if (p.goals[i][0] >= p.goals[i][1]) p.title = i;
        break;
      case "select":
        selected = i;
        break;
      case "preview":
        selected = i;
        return draw(4);
      case "unlock":
        selected = i;
        return draw(6);
      case "try":
        if (p.trial !== i) p.trySkin(i);
        panel.close();
        play();
        return;
      case "equip":
        p.equip(i);
        return draw(5);
      case "buy":
        if (p.buy(i)) return draw(5);
        void alertBox({message:'Insufficient balance, already owned, or save failed. Nothing was charged.'});
        break;
    }
    p.save();
    draw();
  };
  refreshBadge();
}
