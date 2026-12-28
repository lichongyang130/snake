import { player as p } from './progress.ts';
import { checkAchievements } from './achievements.ts';
import { alertBox, confirmBox } from './dialog.ts';

// Daily Challenge: the winding-path artwork itself is the interface.
// No live values are drawn over daily-art3.png.
// The baked gold number coins double as invisible claim buttons (a wide
// transparent hotspot over each medallion). No other elements --
// everything else, labels included, is baked into the artwork.
const QUESTS = [
  { name: 'Eat Apples', goal: 20, amt: 50 },
  { name: 'Match Score', goal: 5000, amt: 100 },
  { name: 'Finish Matches', goal: 3, amt: 80 },
  { name: 'Collect Stars', goal: 10, amt: 60 },
  { name: 'Use Speed Boosts', goal: 5, amt: 40 },
];
// Numbered badges below each node disc (design px outer rects).
const BADGES: [number, number, number, number][] = [
  [186, 479, 120, 120],
  [455, 349, 120, 120],
  [657, 404, 120, 120],
  [902, 512, 120, 120],
  [1115, 433, 120, 120],
];

const pct = (v: number, total: number) => `${(v / total * 100).toFixed(2)}%`;
const rect = (x: number, y: number, w: number, h: number) =>
  `left:${pct(x, 1376)};top:${pct(y, 768)};width:${pct(w, 1376)};height:${pct(h, 768)}`;

function dailyState() {
  const period = new Date().toDateString();
  const runs = Number(p.days[period]) || 0;
  const keys = Number(p.claims.keys) || 0;
  const c = p.claims;
  const stat = (field: string) => (c.daily === period ? Number(c[`daily${field}`]) || 0 : 0);
  const values = [
    stat('fruit'), stat('score'), runs,
    c.starDate === period ? Number(c.stars) || 0 : 0, stat('boost'),
  ];
  return { period, runs, keys, values };
}

export function openDaily() {
  const dlg = document.getElementById('dailyBox') as HTMLDialogElement;
  const stage = document.getElementById('dailyStage')!;

  function build() {
    const { period, runs, values } = dailyState();
    const state = QUESTS.map((q, i) => {
      const claimed = p.claims[`4:${i}`] === period;
      const ready = !claimed && values[i] >= q.goal;
      return { claimed, ready, frac: claimed ? 1 : Math.min(1, values[i] / q.goal) };
    });

    stage.innerHTML = '';

    QUESTS.forEach((q, i) => {
      const [bx, by, bw, bh] = BADGES[i];
      const st = state[i];
      const b = document.createElement('button');
      b.className = 'dailyBadge ghost' + (st.ready ? ' ready' : '') + (st.claimed ? ' claimed' : '');
      b.style.cssText = rect(bx, by, bw, bh);
      b.textContent = String(i + 1);
      b.title = `${q.name} ${values[i].toLocaleString('en-US')}/${q.goal.toLocaleString('en-US')} · +${q.amt} coins` +
        (st.claimed ? ' · Claimed' : st.ready ? ' · Tap to claim' : '');
      b.setAttribute('aria-label', b.title);
      b.onclick = async () => {
        const prog = `${values[i].toLocaleString('en-US')}/${q.goal.toLocaleString('en-US')}`;
        if (st.claimed) {
          await alertBox({ title: q.name, message: `Progress ${prog} · Reward +${q.amt} coins\n\nAlready claimed today. Come back tomorrow!`, confirmLabel: 'OK' });
          return;
        }
        if (!st.ready) {
          await alertBox({ title: q.name, message: `Progress ${prog} · Reward +${q.amt} coins\n\nKeep playing — finish this quest to claim your reward.`, confirmLabel: 'Got it' });
          return;
        }
        const ok = await confirmBox({ title: q.name, message: `Progress ${prog} complete!\n\nClaim +${q.amt} coins?`, confirmLabel: 'Claim' });
        if (!ok || p.claims[`4:${i}`] === period) return;
        p.coins += q.amt;
        p.earned += q.amt;
        p.claims[`4:${i}`] = period;
        p.awardXP(15);
        p.save();
        checkAchievements();
        build();
      };
      stage.append(b);
    });
  }

  function trimDashes() {
    // Progress path intentionally absent; baked coins are the only markers.
  }

  document.getElementById('dailyBack')!.onclick = () => dlg.close();
  build();
  if (!dlg.open) dlg.showModal();
  trimDashes();
}
