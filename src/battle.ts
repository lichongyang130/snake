import { day, type Game } from "./game.ts";
import { player } from './progress.ts';
export const classicTarget = 1000;
export const labels = [
  "Classic Mode",
  "Time Rush",
  "Team Battle",
  "Endless",
  "Daily Challenge",
  "Race",
  "Boss Run",
];
export const MODE_INFO = [
  { desc: 'Grow as long as you can!', goal: 'Reach 1,000 points', reward: 'Coins for every candy & KO' },
  { desc: 'Eat as many as possible before time runs out!', goal: '60 seconds on the clock', reward: 'Win bonus gems' },
  { desc: 'Work with others to control the board!', goal: 'Team totals decide the winner', reward: 'Team victory bonus' },
  { desc: 'Survive for as long as possible!', goal: 'Endless survival', reward: 'Rewards after 30 seconds' },
  { desc: 'A unique challenge every day!', goal: "Today's seeded garden", reward: 'Progresses Daily Quests' },
  { desc: 'First snake to eat 25 candy wins!', goal: 'First to 25 candy', reward: 'Race victory bonus' },
  { desc: 'Fight powerful bosses with special abilities!', goal: 'Outgrow the boss snake', reward: 'Boss victory bonus' },
];
export const key = (i: number, date = day()) =>
  "forest6:" +
  (i === 4 ? date : i === 0 ? 0 : ["", "rush", "teams", "endless"][i]);
export function high(i: number) {
  try {
    return Number(localStorage.getItem(key(i))) || 0;
  } catch {
    return 0;
  }
}
export function teams(g: Game) {
  const scores = [0, 0, 0];
  for (const s of g.snakes) scores[s.id % 3] += s.score;
  return scores;
}
export function openHub(choose: (i: number) => void) {
  const $ = (id: string) => document.getElementById(id)!,
    hub = $("hub") as HTMLDialogElement;
  function show(title: string, layout: string) {
    $("hubTitle").textContent = title;
    hub.className = layout;
    $("choices").replaceChildren();
    if (!hub.open) hub.showModal();
  }
  function card(
    id: string,
    img: string,
    label: string,
    note: string,
    action: () => void,
  ) {
    const b = document.createElement("button");
    b.id = id;
    b.innerHTML = `<img alt="" src="/battle/${img}.webp"><strong>${label}</strong><small>${note}</small>`;
    b.onclick = action;
    $("choices").append(b);
  }
  function modes() {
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
  function quick() {
    show("Quick Access", "shortcuts");
    const actions = [
      ...[9,0,7,8,-1,12,4].map(detail => () => {
        $('club').dispatchEvent(new CustomEvent('store',{detail}));
      }),
      () => $("settings").click(),
      () => { $('club').dispatchEvent(new CustomEvent('store', { detail: 34 })); },
      () => { $('club').dispatchEvent(new CustomEvent('store', { detail: 35 })); },
    ];
    [
      ["Shop", "Boosts & skins"], ["Daily Rewards", "Check in & claim"], ["Achievements", "Titles & goals"], ["Local Rankings", "Your best & history"], ["Garden Benefits", "Rewards hub"], ["Mail", "Daily gift"], ["Quests", "Daily & weekly"],
      ["Settings", "Sound & controls"], ["My Garden", "Plant & harvest"], ["Decorate", "Place decorations"],
    ].forEach(([name, note], i) =>
      card("shortcut" + i, i < 8 ? "quick" + i : "garden", name, note, () => {
        hub.close();
        actions[i]();
      }),
    );
  }
  $("dismiss").onclick = () => hub.close();
  $("quick").onclick = quick;
  $("benefits").onclick = () => { hub.close(); $("rewards").click(); };
  return modes;
}
