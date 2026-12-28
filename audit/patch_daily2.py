def edit(path, reps):
    s = open(path).read()
    for old, new in reps:
        assert s.count(old) == 1, f'{path}: NOT FOUND x{s.count(old)}: {old[:70]!r}'
        s = s.replace(old, new)
    open(path, 'w').write(s)
    print('edited', path)

edit('src/daily.ts', [
    ("""import { player as p } from './progress.ts';
import { checkAchievements } from './achievements.ts';""",
     """import { player as p } from './progress.ts';
import { checkAchievements } from './achievements.ts';
import { alertBox, confirmBox } from './dialog.ts';"""),
    ("""      b.className = 'dailyBadge ghost' + (st.ready ? ' ready' : '');""",
     """      b.className = 'dailyBadge ghost' + (st.ready ? ' ready' : '') + (st.claimed ? ' claimed' : '');"""),
    ("""      if (st.ready) b.onclick = () => {
        if (p.claims[`4:${i}`] === period) return;
        p.coins += q.amt;
        p.earned += q.amt;
        p.claims[`4:${i}`] = period;
        p.awardXP(15);
        p.save();
        checkAchievements();
        build();
        trimDashes();
      };""",
     """      b.onclick = async () => {
        const prog = `${values[i].toLocaleString('en-US')}/${q.goal.toLocaleString('en-US')}`;
        if (st.claimed) {
          await alertBox({ title: q.name, message: `Progress ${prog} · Reward +${q.amt} coins\\n\\nAlready claimed today. Come back tomorrow!`, confirmLabel: 'OK' });
          return;
        }
        if (!st.ready) {
          await alertBox({ title: q.name, message: `Progress ${prog} · Reward +${q.amt} coins\\n\\nKeep playing — finish this quest to claim your reward.`, confirmLabel: 'Got it' });
          return;
        }
        const ok = await confirmBox({ title: q.name, message: `Progress ${prog} complete!\\n\\nClaim +${q.amt} coins?`, confirmLabel: 'Claim' });
        if (!ok || p.claims[`4:${i}`] === period) return;
        p.coins += q.amt;
        p.earned += q.amt;
        p.claims[`4:${i}`] = period;
        p.awardXP(15);
        p.save();
        checkAchievements();
        build();
      };"""),
])
edit('src/home.css', [
    (""".dailyBadge.ghost { background:transparent; border:0; box-shadow:none; color:transparent; text-shadow:none; font-size:0 }""",
     """.dailyBadge.ghost { background:transparent; border:0; box-shadow:none; color:transparent; text-shadow:none; font-size:0; cursor:pointer }
.dailyBadge.ghost.claimed { background:rgba(70,50,20,.30); border-radius:50% }
.dailyBadge.ghost.ready { border-radius:50%; box-shadow:inset 0 0 0 .3cqw #ffdf6b,0 0 2cqw rgba(255,181,46,.85); animation:dailyGlow 1.5s ease-in-out infinite }
#dailyBox .dailyBadge:focus-visible { outline:.25cqw solid rgba(255,255,255,.9); outline-offset:-.2cqw }
@keyframes dailyGlow { 0%,100% { box-shadow:inset 0 0 0 .3cqw #ffdf6b,0 0 1.2cqw rgba(255,181,46,.65) } 50% { box-shadow:inset 0 0 0 .3cqw #ffdf6b,0 0 2.6cqw rgba(255,181,46,.95) } }"""),
])
print('DAILY FUNCTIONAL PATCH OK')
