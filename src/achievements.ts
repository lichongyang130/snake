import { player as p } from './progress.ts';
import { jingle } from './music.ts';
import { cleared, levels, getStars } from './levels.ts';

// Achievement definitions are pure predicates over the saved progress, so
// they fire automatically at the next check point (match settle, level
// clear, daily claim, club open). Unlocked ids persist in p.claims.ach.
type Def = { id: string; icon: string; name: string; desc: string; test: () => boolean };
const dailyClaims = () => Object.keys(p.claims).filter((k) => k.startsWith('4:')).length;
export const ACH: Def[] = [
  { id: 'first-run', icon: '🌱', name: 'First Steps', desc: 'Complete a run', test: () => p.runs >= 1 },
  { id: 'candy100', icon: '🍬', name: 'Sweet Tooth', desc: 'Collect 100 candy in total', test: () => p.candy >= 100 },
  { id: 'candy1000', icon: '🍭', name: 'Candy Hoarder', desc: 'Collect 1,000 candy in total', test: () => p.candy >= 1000 },
  { id: 'combo30', icon: '🔥', name: 'On Fire', desc: 'Reach a 30× combo', test: () => p.combo >= 30 },
  { id: 'score20k', icon: '🏆', name: 'High Scorer', desc: 'Reach a best score of 20,000', test: () => p.best >= 20000 },
  { id: 'wins10', icon: '⚔️', name: 'Winner', desc: 'Win 10 matches', test: () => p.wins >= 10 },
  { id: 'wins200', icon: '👑', name: 'Champion', desc: 'Win 200 matches', test: () => p.wins >= 200 },
  { id: 'kills50', icon: '💥', name: 'Predator', desc: 'Defeat 50 rival snakes', test: () => p.kills >= 50 },
  { id: 'earner', icon: '💰', name: 'Earner', desc: 'Earn 5,000 coins in total', test: () => p.earned >= 5000 },
  { id: 'rich', icon: '🪙', name: 'Riches', desc: 'Hold 3,000 coins at once', test: () => p.coins >= 3000 },
  { id: 'level5', icon: '⭐', name: 'Rising Star', desc: 'Reach Lv.5', test: () => p.level >= 5 },
  { id: 'trail1', icon: '🛤️', name: 'Trailblazer', desc: 'Clear your first trail level', test: () => cleared >= 1 },
  { id: 'trail5', icon: '🌼', name: 'Trail Walker', desc: 'Clear 5 trail levels', test: () => cleared >= 5 },
  { id: 'trail20', icon: '🌸', name: 'Full Bloom', desc: 'Clear all 20 trail levels', test: () => cleared >= 20 },
  { id: 'stars30', icon: '★', name: 'Star Collector', desc: 'Earn 30 trail stars', test: () => levels.reduce((a, _, i) => a + getStars(i), 0) >= 30 },
  { id: 'skins4', icon: '🎨', name: 'Stylish', desc: 'Own 4 skins', test: () => p.owned.length >= 4 },
  { id: 'skins8', icon: '🌈', name: 'Rainbow Wardrobe', desc: 'Own all 8 skins', test: () => p.owned.length >= 8 },
  { id: 'daily5', icon: '📅', name: 'Daily Regular', desc: 'Claim 5 daily quests', test: () => dailyClaims() >= 5 },
  { id: 'sign7', icon: '🔥', name: 'Week Streak', desc: 'Reach a 7-day sign-in streak', test: () => Number(p.claims.streak || 0) >= 7 },
  { id: 'race1', icon: '🏁', name: 'Pole Position', desc: 'Win a Race', test: () => p.claims.race === '1' },
  { id: 'boss1', icon: '🐉', name: 'Dragonslayer', desc: 'Defeat the Boss Snake', test: () => p.claims.boss === '1' },
];
export function unlockedAch(): Set<string> {
  return new Set(String(p.claims.ach || '').split(',').filter(Boolean));
}

let toastEl: HTMLDivElement | null = null;
let toastTimer = 0;
const queue: string[] = [];
let showing = false;
function showNext() {
  if (showing || !queue.length) return;
  showing = true;
  const text = queue.shift()!;
  if (!toastEl || !document.body.contains(toastEl)) {
    toastEl = document.createElement('div');
    toastEl.className = 'achToast';
    toastEl.setAttribute('role', 'status');
  }
  const host = document.querySelector('dialog[open]') ?? document.body;
  host.append(toastEl);
  toastEl.textContent = '🏅 ' + text;
  requestAnimationFrame(() => toastEl?.classList.add('show'));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl?.classList.remove('show');
    window.setTimeout(() => { showing = false; showNext(); }, 300);
  }, 2600);
}
export function checkAchievements() {
  const have = unlockedAch();
  const fresh: Def[] = [];
  for (const d of ACH) {
    if (!have.has(d.id) && d.test()) { have.add(d.id); fresh.push(d); }
  }
  if (!fresh.length) return fresh;
  p.claims.ach = [...have].join(',');
  p.awardXP(10 * fresh.length);
  p.save();
  for (const d of fresh) queue.push(`${d.name} — ${d.desc}`);
  jingle('ach');
  showNext();
  return fresh;
}
export function achBodyHTML() {
  const have = unlockedAch();
  const stars = levels.reduce((a, _, i) => a + getStars(i), 0);
  return `<p>Achievements ${have.size}/${ACH.length} · Trail ★${stars}/${levels.length * 3} · Skins ${p.owned.length}/8 · Titles unlocked in Garden</p>` +
    ACH.map((d) => `<article><span>${d.icon} ${d.name}</span><small>${d.desc}</small><b>${have.has(d.id) ? '✓ Done' : '···'}</b></article>`).join('');
}
