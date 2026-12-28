import { player } from './progress.ts';
export const levels = [
  { name: 'First Bud', candy: 6, seconds: 30 },
  { name: 'Honey Trail', candy: 15, seconds: 35 },
  { name: 'Petal Drift', candy: 25, seconds: 40 },
  { name: 'Moon Orchard', candy: 40, seconds: 50 },
  { name: 'Full Bloom', candy: 60, seconds: 60 },
];

const prefix = 'bloom:guest:trail:';
export const levelKey = (index: number) => prefix + index;
export let cleared = 0;
try {
  const count = Number(localStorage.getItem(prefix + 'cleared'));
  if (Number.isInteger(count) && count > 0 && count <= levels.length) cleared = count;
} catch {}
const saved = Number(player.claims.trail);
if (Number.isInteger(saved) && saved > cleared && saved <= levels.length) cleared = saved;

export function clearLevel(index: number) {
  if (index !== cleared || !levels[index]) return '';
  const snapshot = JSON.stringify(player);
  player.claims.trail = String(index + 1);
  const reward = player.awardXP(30);
  if (!player.commit(snapshot)) return null;
  cleared++;
  try { localStorage.setItem(prefix + 'cleared', String(cleared)); } catch {}
  return reward;
}

export function trailButton(choices: HTMLElement, play: (index: number) => void) {
  const entry = document.createElement('button');
  entry.id = 'trail';
  entry.style.cssText = 'left:37%;top:77%;width:58%;height:10%;background:#ffe299;color:#573219;text-align:center;font:bold 2cqw sans-serif;border-radius:3cqw;box-shadow:0 .35cqw #a56532';
  entry.textContent = `Bloom Trail · ${cleared}/${levels.length} cleared`;
  entry.onclick = () => {
    choices.replaceChildren();
    levels.forEach((level, i) => {
      const button = document.createElement('button');
      button.style.cssText = entry.style.cssText;
      button.style.top = `${26 + i * 13}%`;
      button.style.fontSize = '1.65cqw';
      button.disabled = i > cleared;
      if (button.disabled) button.style.background = '#ddd2bd';
      let best = 0;
      try { best = Number(localStorage.getItem(levelKey(i))) || 0; } catch {}
      button.textContent = `${i + 1}. ${level.name} · ${level.candy} candy in ${level.seconds}s · ${button.disabled ? 'Locked' : `Best ${best}`}`;
      button.onclick = () => play(i);
      choices.append(button);
    });
    choices.querySelector('button')?.focus();
  };
  choices.append(entry);
}
