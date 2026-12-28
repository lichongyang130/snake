import { player } from './progress.ts';

// Bloom Trail: 5 chapters x 4 levels = 20 levels. Each level carries its
// own world parameters (theme, size, obstacle count, speed, layout seed)
// so chapters feel different while sharing one engine.
export type Level = {
  name: string; candy: number; seconds: number;
  theme: string; size: number; trees: number; speed: number; seed: number;
  portals?: boolean; movers?: number; ice?: boolean;
};
const L = (name: string, candy: number, seconds: number, theme: string, size: number, trees: number, speed: number, seed: number, extra?: Partial<Level>): Level =>
  ({ name, candy, seconds, theme, size, trees, speed, seed, ...extra });
export const levels: Level[] = [
  L('Sprout Field', 6, 30, 'meadow', 29, 145, 1, 101),
  L('Daisy Dash', 10, 35, 'meadow', 28, 150, 1, 202),
  L('Petal Drift', 15, 40, 'meadow', 29, 160, 1.05, 303),
  L('Sunbeam Meadow', 20, 45, 'meadow', 27, 155, 1.05, 404),
  L('Honey Trail', 18, 40, 'honey', 28, 165, 1.05, 505),
  L('Buzz Garden', 24, 45, 'honey', 27, 175, 1.1, 606),
  L('Nectar Maze', 30, 50, 'honey', 26, 205, 1.1, 707, { portals: true }),
  L("Queen's Grove", 38, 55, 'honey', 28, 170, 1.15, 808),
  L('Twilight Orchard', 32, 45, 'moon', 27, 160, 1.1, 909),
  L('Starfruit Hollow', 38, 50, 'moon', 26, 170, 1.15, 1010, { movers: 2 }),
  L('Moonpetal Vale', 44, 55, 'moon', 27, 165, 1.15, 1111, { portals: true }),
  L('Lunar Crown', 52, 60, 'moon', 25, 180, 1.2, 1212),
  L('Crystal Hollow', 40, 50, 'frost', 26, 175, 1.15, 1313),
  L('Icecap Run', 46, 55, 'frost', 25, 185, 1.2, 1414, { ice: true }),
  L('Aurora Cave', 52, 60, 'frost', 27, 175, 1.2, 1515, { movers: 3 }),
  L('Frozen Crown', 60, 65, 'frost', 26, 190, 1.25, 1616, { ice: true }),
  L('Ember Garden', 48, 55, 'dusk', 28, 180, 1.2, 1717),
  L('Sunset Grove', 55, 60, 'dusk', 29, 185, 1.25, 1818, { movers: 2 }),
  L("Dragon's Rest", 62, 65, 'dusk', 27, 195, 1.25, 1919),
  L('Full Bloom', 70, 75, 'dusk', 30, 200, 1.3, 2020),
];
export const CHAPTERS = [
  { name: 'Meadow', theme: 'meadow' },
  { name: 'Honey Garden', theme: 'honey' },
  { name: 'Moon Orchard', theme: 'moon' },
  { name: 'Frost Cavern', theme: 'frost' },
  { name: 'Dusk Grove', theme: 'dusk' },
];
export const PER_CHAPTER = 4;

const prefix = 'bloom:guest:trail:';
export const levelKey = (index: number) => prefix + index;
const starKey = (index: number) => prefix + 'stars:' + index;
export let cleared = 0;
try {
  const count = Number(localStorage.getItem(prefix + 'cleared'));
  if (Number.isInteger(count) && count > 0 && count <= levels.length) cleared = count;
} catch {}
const saved = Number(player.claims.trail);
if (Number.isInteger(saved) && saved > cleared && saved <= levels.length) cleared = saved;
export function getStars(index: number) {
  try { return Number(localStorage.getItem(starKey(index))) || 0; } catch { return 0; }
}
const storeStars = (index: number, stars: number) => {
  try {
    const s = Math.min(3, Math.max(0, Math.floor(stars)));
    if (s > getStars(index)) localStorage.setItem(starKey(index), String(s));
  } catch {}
};
export function clearLevel(index: number, stars = 1) {
  if (!levels[index] || index > cleared) return '';
  if (index < cleared) { // replay: only star improvement counts
    storeStars(index, stars);
    return '';
  }
  const snapshot = JSON.stringify(player);
  player.claims.trail = String(index + 1);
  const reward = player.awardXP(30);
  if (!player.commit(snapshot)) return null;
  cleared++;
  storeStars(index, stars);
  try { localStorage.setItem(prefix + 'cleared', String(cleared)); } catch {}
  return reward;
}
const chapterDone = (ci: number) =>
  Math.max(0, Math.min(PER_CHAPTER, cleared - ci * PER_CHAPTER));
const chapterStars = (ci: number) =>
  Array.from({ length: PER_CHAPTER }, (_, k) => getStars(ci * PER_CHAPTER + k)).reduce((a, b) => a + b, 0);

// Trail artwork platforms host the five chapter gates.
const SPOTS: { btn: [number, number, number, number]; plate: [number, number, number, number]; lock?: [number, number, number, number] }[] = [
  { btn: [40.8, 72.8, 19.4, 22.7], plate: [44.1, 84.3, 11.4, 10.4] },
  { btn: [25.3, 64.8, 18.4, 21.2], plate: [27.2, 72.3, 11.4, 12.9] },
  { btn: [55.3, 53.8, 19.4, 16.7], plate: [57.8, 63.8, 12.4, 6.2], lock: [62.2, 57.8, 4.3, 6.0] },
  { btn: [70.3, 39.8, 16.4, 16.2], plate: [72.8, 49.3, 12.4, 6.2], lock: [78.2, 44.3, 4.3, 5.8] },
  { btn: [43.3, 26.8, 17.4, 16.7], plate: [44.8, 36.8, 12.4, 6.2], lock: [49.7, 31.3, 4.3, 5.8] },
];
function rel(inner: [number, number, number, number], outer: [number, number, number, number]) {
  return `left:${(((inner[0] - outer[0]) / outer[2]) * 100).toFixed(2)}%;top:${(((inner[1] - outer[1]) / outer[3]) * 100).toFixed(2)}%;width:${((inner[2] / outer[2]) * 100).toFixed(2)}%;height:${((inner[3] / outer[3]) * 100).toFixed(2)}%`;
}
let playCb: ((i: number) => void) | null = null;
function openChapter(ci: number) {
  const box = document.getElementById('chapterBox') as HTMLDialogElement;
  const list = document.getElementById('chapterLevels')!;
  document.getElementById('chapterTitle')!.textContent = `${ci + 1}. ${CHAPTERS[ci].name}`;
  list.replaceChildren();
  for (let k = 0; k < PER_CHAPTER; k++) {
    const i = ci * PER_CHAPTER + k, lv = levels[i];
    const locked = i > cleared, done = i < cleared, stars = getStars(i);
    let best = 0;
    try { best = Number(localStorage.getItem(levelKey(i))) || 0; } catch {}
    const b = document.createElement('button');
    b.className = 'chLevel';
    b.disabled = locked;
    b.setAttribute('aria-label', `Level ${i + 1} ${lv.name}, ${lv.candy} candy in ${lv.seconds} seconds, ${locked ? 'locked' : done ? `${stars} stars, best ${best}` : 'available'}`);
    b.innerHTML = `<span class="chName">${i + 1}. ${lv.name}</span>` +
      `<span class="chGoal">${locked ? '🔒' : `${lv.candy} candy · ${lv.seconds}s`}</span>` +
      `<span class="stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></span>` +
      `<span class="chBest">${done ? 'Best ' + best : ''}</span>`;
    if (!locked) b.onclick = () => { box.close(); playCb?.(i); };
    list.append(b);
  }
  document.getElementById('chapterBack')!.onclick = () => { box.close(); openTrail(); };
  if (!box.open) box.showModal();
}
export function openTrail() {
  const dlg = document.getElementById('trail') as HTMLDialogElement;
  const zone = document.getElementById('trailLevels')!;
  zone.replaceChildren();
  document.getElementById('trailProgress')!.textContent = `${cleared}/${levels.length}`;
  CHAPTERS.forEach((ch, ci) => {
    const s = SPOTS[ci];
    const locked = ci * PER_CHAPTER > cleared;
    const done = chapterDone(ci);
    const b = document.createElement('button');
    b.className = 'trailLv';
    b.style.cssText = `left:${s.btn[0]}%;top:${s.btn[1]}%;width:${s.btn[2]}%;height:${s.btn[3]}%`;
    b.disabled = locked;
    b.setAttribute('aria-label', `Chapter ${ci + 1} ${ch.name}, ${done} of ${PER_CHAPTER} levels cleared${locked ? ', locked' : ''}`);
    if (!locked && s.lock) {
      const patch = document.createElement('span');
      patch.className = 'trailLockPatch';
      patch.style.cssText = rel(s.lock, s.btn);
      b.append(patch);
    }
    const plate = document.createElement('span');
    plate.className = 'trailPlate ' + (locked ? 'locked' : done === PER_CHAPTER ? 'done' : 'current');
    plate.style.cssText = rel(s.plate, s.btn);
    plate.innerHTML = `<b>${ci + 1}. ${ch.name}</b><small>${locked ? '\\u{1F512} Locked' : `${done}/${PER_CHAPTER} · ★${chapterStars(ci)}`}</small>`;
    b.append(plate);
    if (!locked) b.onclick = () => { dlg.close(); openChapter(ci); };
    zone.append(b);
  });
  document.getElementById('trailBack')!.onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
}
export function trailButton(choices: HTMLElement, play: (i: number) => void) {
  playCb = play;
  const entry = document.createElement('button');
  entry.id = 'trail';
  entry.style.cssText = 'left:37%;top:77%;width:58%;height:10%;background:#ffe299;color:#573219;text-align:center;font:bold 2cqw sans-serif;border-radius:3cqw;box-shadow:0 .35cqw #a56532';
  entry.textContent = `Bloom Trail · ${cleared}/${levels.length} cleared`;
  entry.onclick = () => openTrail();
  choices.append(entry);
}
