import { day, type Game } from "./game.ts";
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
    show("Choose Mode", "select");
    const best = high(0).toLocaleString('en-US');
    labels.slice(0, 4).forEach((title, i) => {
      const button = document.createElement('button');
      button.id = `mode${i}`;
      button.style.setProperty('--x', String(510 + 202 * i));
      if (!i) button.dataset.goal = `Goal: ${classicTarget} points`;
      button.setAttribute('aria-label', `Play ${title} ${[`${button.dataset.goal}. Best Score: ${best}`, '60 Seconds', 'AI teams', 'Adventure'][i]}`);
      button.onclick = () => {
        hub.close();
        choose(i);
      };
      $('choices').append(button);
    });
    // Glyph bounds in the score strip of the original artwork.
    const glyphs: Record<string, number[]> = {
      '1':[636,9], '2':[645,11], ',':[656,5], '3':[661,10], '5':[671,10], '0':[681,13],
    };
    const score = document.createElement('span');
    let width = 0;
    for (const char of best) {
      width += glyphs[char]?.[1] ?? 10;
      const digit = document.createElement('b');
      if (glyphs[char]) {
        const [x, width] = glyphs[char];
        digit.style.setProperty('--digit', String(x));
        digit.style.setProperty('--width', String(width));
      } else digit.textContent = char;
      score.append(digit);
    }
    score.style.transformOrigin = 'left';
    score.style.transform = `scaleX(${Math.min(1, 58 / width)})`;
    $('mode0').append(score);
  }
  function quick() {
    show("Quick Access", "shortcuts");
    const actions = [
      ...[9,0,7,8,-1,12,4].map(detail => () => {
        $('club').dispatchEvent(new CustomEvent('store',{detail}));
      }),
      () => $("settings").click(),
    ];
    [
      ["Shop", "Boosts & skins"], ["Daily Rewards", "Check in & claim"], ["Achievements", "Titles & goals"], ["Local Rankings", "Your best & history"], ["Garden Benefits", "Rewards hub"], ["Mail", "Daily gift"], ["Quests", "Daily & weekly"],
      ["Settings", "Sound & controls"],
    ].forEach(([name, note], i) =>
      card("shortcut" + i, "quick" + i, name, note, () => {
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
