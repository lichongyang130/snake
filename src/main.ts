import { mountProfile, refreshBadge } from "./player.ts";
import { player as career, settleBoosts, type Receipt } from "./progress.ts";
import './round.css';
import { classicTarget, openHub, key, teams, labels } from "./battle.ts";
import { Game, day, events, powers, mods } from "./game.ts";
import { levels, levelKey, clearLevel, trailButton } from './levels.ts';
import { View, type Quality } from "./render.ts";
import { names, colors, titles } from "./world.ts";
const $ = (id: string) => document.getElementById(id)!;
const panel = $("panel") as HTMLDialogElement,
  rewardDlg = $("reward") as HTMLDialogElement,
  pad = $("joy"),
  canvas = $("scene") as HTMLCanvasElement,
  skills = Array.from(
    document.querySelectorAll<HTMLButtonElement>("#skills button"),
  ),
  map = ($("map") as HTMLCanvasElement).getContext("2d")!;
function readPref(key: string) {
  try {
    return localStorage.getItem("bloom:" + key);
  } catch {
    return null;
  }
}
function init() {
  try {
    return new View();
  } catch (e) {
    $("boot").textContent =
      "Enable WebGL 2 and hardware acceleration, then reload.";
    throw e;
  }
}
const view = init(),
  held = new Set<string>();
let mode: "home" | "run" | "pause" | "revive" | "end" = "home",
  daily = false,
  g = new Game(),
  last = performance.now(),
  carry = 0,
  sound = readPref("sound") !== "off",
  audio: AudioContext | undefined,
  stick = -1,
  mouse: number[] | null = null,
  swipe: { id: number; x: number; y: number } | null = null,
  best = 0,
  ui = 0,
  frames = 0,
  stamp = last;
let variant = 0,
  prior = 0,
  used = false,
  deadline = 0,
  beat = 0,
  notes = 0,
  previousLife = 3;
let music = readPref("music") === "on",
  buzz = readPref("buzz") === "on";
const storageKey = () => g.goal ? levelKey(g.levelIndex) : key(variant, g.seed);
const timed = () => variant === 1 || variant === 2;
const total = () => (g.team ? teams(g)[0] : g.player.score);
const endlessMinimum = 30;
const endlessEarned = () => variant === 3 && g.time >= endlessMinimum;
const classicWon = () => variant === 0 && !g.goal && total() >= classicTarget;
function switches() {
  for (const [id, name, on] of [
    ["sfx", "Sound", sound],
    ["music", "Music", music],
    ["buzz", "Vibration", buzz],
  ] as const) {
    $(id).textContent = name + ": " + (on ? "On" : "Off");
    $(id).setAttribute("aria-pressed", String(on));
  }
  try {
    localStorage.setItem("bloom:music", music ? "on" : "off");
    localStorage.setItem("bloom:buzz", buzz ? "on" : "off");
  } catch {}
}
$("sfx").onclick = () => {
  sound = !sound;
  syncPrefs();
  switches();
};
$("music").onclick = () => {
  music = !music;
  switches();
};
$("buzz").onclick = () => {
  buzz = !buzz;
  switches();
  if (buzz) navigator.vibrate?.(40);
};

function record() {
  if (total() > best) {
    best = total();
    try {
      localStorage.setItem(storageKey(), String(best));
    } catch {}
  }
}
function beep(freq: number, tune = false) {
  if ((tune ? !music : !sound) || !audio) return;
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.1);
  v.gain.value = 0.037;
  v.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(t + 0.15);
}
function reset() {
  held.clear();
  mouse = swipe = null;
  stick = -1;
  (pad.firstElementChild as HTMLElement).style.transform = "";
  carry = 0;
  last = performance.now();
}
function setup() {
  reset();
  view.particles.length = 0;
  g = new Game(daily ? day() : undefined);
  if (variant >= 5) g.levelIndex = variant - 5;
  g.team = variant === 2;
  used = false;
  beat = 0;
  previousLife = 3;
  best = 0;
  try {
    best = Number(localStorage.getItem(storageKey())) || 0;
  } catch {}
  view.zoom = 1;
  view.cx = view.cz = 0;
}
function home() {
  leaveEndless();
  refreshBadge();
  record();
  panel.close();
  mode = "home";
  variant = daily ? 4 : 0;
  setup();
  $("play").hidden = true;
  $("home").hidden = false;
  $("classic").hidden = !daily;
  $("daily").hidden = daily;
  $("home").classList.toggle("challenge", daily);
  $("start").textContent = daily ? "PLAY DAILY" : "PLAY";

  $("desc").textContent = daily ? mods[g.mod] : "Explore the forest · 8 rivals";
  $("best").textContent = (daily ? "Daily" : "Personal") + " best  ★ " + best;
}
function start(next = variant) {
  leaveEndless();
  refreshBadge();
  record();
  if (rewardDlg.open) rewardDlg.close();
  variant = next;
  daily = variant === 4;
  setup();
  const pack = g.goal ? 0 : career.queued;
  if (pack) {
    career.queued = pack & settleBoosts;
    if (career.save()) g.applyPack(pack);
    else career.queued = pack;
  }
  prior = best;
  panel.close();
  mode = "run";
  $("play").hidden = false;
  $("home").hidden = true;
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {}
  beep(520);
  hud();
}
function modal() {
  reset();
  record();
  const help = mode === "home",
    dead = mode === "end";
  $("title").textContent = help ? "How to Play" : dead ? "Game Over" : "Paused";
  $("info").textContent = help
    ? "Steer with the mouse, WASD, arrow keys or the joystick.\nEat candy to evolve. Grab orbs or chests for powers.\n1 Magnet · 2 Shield · Space Dash\nPress E to attack with Fire or Ice.\nDash or shield to ram rivals. Otherwise, steer clear!\nScroll to zoom · Esc to pause"
    : `Score: ${g.player.score}  Best: ${best}\nCandy: ${g.player.eaten}  KOs: ${g.kills}  Best combo: ${g.maxCombo}\n${titles[g.player.level]} · ${Math.floor(g.time)}s`;
  $("again").hidden = help;
  $("resume").hidden = mode !== 'pause';
  const revive = mode === "revive";
  panel.className = mode;
  panel.classList.toggle("endless", variant === 3);
  $("switches").hidden = mode !== "pause";
  $("finishRun").hidden = mode !== "pause";
  switches();
  $("record").hidden = !dead || total() <= prior;
  $("back").hidden = revive;
  $("again").hidden = help || revive;
  $("again").textContent = dead ? "Play Again" : "Restart";
  for (const id of ["revive", "giveup", "countdown"]) $(id).hidden = !revive;
  if (revive) {
    $("title").textContent = "Revive?";
    $("info").textContent = "Revive for 100 gems";
    $("countdown").textContent = '';
    deadline = performance.now() + 5000;
  } else if (!help) {
    const [a, b, c] = teams(g);
    const result = dead && !g.goal ? matchResult : undefined;
    const win = result === 'WIN';
    panel.classList.toggle('won', dead && win);
    $("title").textContent = dead
      ? win
        ? "Victory!"
        : g.team
          ? "Team Results"
          : variant === 0 && result === 'LOSS' ? 'Defeat' : "Run Complete"
      : "Paused";
    $("info").textContent =
      `${labels[variant]} · ${Math.floor(g.time)}s\n${g.team ? "Team " : ""}Score: ${total()}   Best: ${best}\nCandy: ${g.player.eaten}   KOs: ${g.kills}   Combo: ${g.maxCombo}` +
      (g.team ? `\nMint ${a} · Rose ${b} · Sky ${c}` : "");
  }
  if (dead && g.goal) {
    const lastLevel = g.levelIndex === levels.length - 1;
    $('title').textContent = g.cleared ? (lastLevel ? 'Trail Complete!' : 'Level Clear!') : 'Level Failed';
    $('info').textContent = `${g.goal.name} · ${g.player.eaten}/${g.goal.candy} candy in ${g.goal.seconds}s\nScore: ${total()}   Best: ${best}`;
    $('again').textContent = !g.cleared ? 'Retry' : lastLevel ? 'Replay' : 'Next Level';
  }
  if (panel.classList.contains('won')) {
    $('info').replaceChildren();
    [total(), best, g.player.eaten, career.coins].forEach((value,i) => {
      const field = document.createElement('span');
      artworkText(field,value.toLocaleString('en-US'),['12,350','12,350','42','580'][i]);
      field.style.setProperty('--chars', String(field.textContent.length || 1));
      $('info').append(field);
    });
    panel.classList.toggle('noRecord',total() <= prior);
    panel.setAttribute('aria-label',`Victory! Three stars. ${total()>prior?'New record!':''} Score ${total()}, best ${best}, apples ${g.player.eaten}, coins ${career.coins}`);
  } else if (mode === 'pause') {
    const score = total().toLocaleString('en-US');
    const info = $('info');
    info.replaceChildren();
    // Horizontal bounds of each glyph in the original score strip.
    const glyphs: Record<string, number[]> = {
      '1':[746,13], ',':[759,7], '2':[766,16], '5':[782,15], '0':[797,19],
    };
    let width = 0;
    for (const char of score) {
      const digit = document.createElement('span');
      const [x, w] = glyphs[char] ?? [0,16];
      width += w;
      digit.style.setProperty('--w', String(w));
      if (x) digit.style.setProperty('--x', String(x));
      else digit.textContent = char;
      info.append(digit);
    }
    info.style.setProperty('--scale', String(Math.min(1, 70 / width)));
    panel.setAttribute('aria-label', `Paused. Current Score: ${score}`);
  } else panel.removeAttribute('aria-label');
  if (!panel.open) panel.showModal();
  if (mode === 'pause') $('resume').focus({ preventScroll: true });
  if (dead) {
    $("again").focus();
    beep(784);
  }
  const initial = revive ? $('revive') : mode === 'pause' ? $('resume') : panel.classList.contains('won') ? $('again') : null;
  if (initial && document.activeElement === initial) {
    panel.classList.add('initialFocus');
    initial.addEventListener('blur', () => panel.classList.remove('initialFocus'), { once: true });
  }
}
function pause() {
  if (mode === "run") {
    mode = "pause";
    modal();
  } else if (mode === "pause") {
    panel.close();
    mode = "run";
    reset();
  }
}
const modes = openHub(start);
import { mountClub } from './club.ts';
mountClub(refreshBadge);
$("start").onclick = () => {
  if (daily) return start(4);
  modes();
  trailButton($('choices'), i => {
    ($('hub') as HTMLDialogElement).close();
    start(5 + i);
  });
};
let trailSaved = true;
$("again").onclick = () => start(trailSaved && g.cleared && levels[g.levelIndex + 1] ? variant + 1 : variant);
let matchResult: 'WIN' | 'LOSS' | 'DONE' | undefined;
function openRewards(r: Receipt) {
  $('rewardTitle').textContent = r.saved ? 'Rewards Received' : 'Rewards';
  $('rewardNote').textContent = r.saved
    ? 'Added to your account' + (r.levelUp ? ` · Lv.${career.level}` : '')
    : r.note;
  const list = $('rewardList');
  list.replaceChildren();
  const items: [string, string][] = r.saved
    ? [['Coins', `+${r.coins}`], ['Gems', `+${r.gems}`], ['XP', `+${r.xp}`]]
    : [['Rewards', r.note]];
  if (r.saved && r.levelUp) items.push([`Level ${career.level} bonus`, `+${r.levelUp * 50} coins`]);
  for (const [label, value] of items) {
    const row = document.createElement('div');
    const k = document.createElement('span');
    k.textContent = label;
    const v = document.createElement('b');
    v.textContent = value;
    row.append(k, v);
    list.append(row);
  }
  rewardDlg.setAttribute('aria-label',
    `Rewards received. Coins +${r.coins}, gems +${r.gems}, XP +${r.xp}` +
    (r.levelUp ? `, level ${career.level}` : '') + '. Claim rewards to continue.');
  if (!rewardDlg.open) {
    rewardDlg.showModal();
    $('claimRewards').focus({ preventScroll: true });
  }
}
$('claimRewards').onclick = () => {
  if (!rewardDlg.open) return;
  rewardDlg.close();
  modal();
};
rewardDlg.oncancel = (e) => e.preventDefault();
function settleRun(win: boolean, result: 'WIN' | 'LOSS' | 'DONE') {
  return career.settle({
    at: Date.now(),
    mode: variant,
    score: total(),
    candy: g.player.eaten,
    kills: g.kills,
    combo: g.maxCombo,
    seconds: Math.floor(g.time),
    win,
    result,
  }, g.pack, g.player.count);
}
function leaveEndless() {
  if (mode !== 'pause' || !endlessEarned()) return;
  const reward = settleRun(false, 'DONE');
  if (!reward.saved) alert(reward.note);
}
function finish() {
  if (mode === "end" || mode === "home") return;
  matchResult = undefined;
  if (mode === 'pause' && !endlessEarned()) {
    mode = 'end';
    modal();
    $('title').textContent = 'Run ended · No rewards';
    if (variant === 3) $('info').textContent += `\nPlay ${endlessMinimum}s to earn rewards`;
    if (variant === 0 && !g.goal) {
      const snapshot = JSON.stringify(career);
      career.recordMatch({
        at: Date.now(), mode: variant, score: total(), candy: g.player.eaten,
        kills: g.kills, combo: g.maxCombo, seconds: Math.floor(g.time),
        win: false, result: 'DONE',
      });
      if (!career.commit(snapshot)) $('info').textContent += '\n存档失败，战绩未保存';
    }
    return;
  }
  if (g.goal) {
    const reward = g.cleared ? clearLevel(g.levelIndex) : '';
    trailSaved = reward !== null;
    mode = 'end';
    modal();
    if (reward) $('info').textContent += '\n' + reward;
    if (!trailSaved) {
      $('info').textContent += '\n存档失败，请重新挑战';
      $('again').textContent = 'Retry';
    }
    refreshBadge();
    return;
  }
  const [a, b, c] = teams(g);
  const win = classicWon() || (timed() && g.time >= 59.999 && g.life > 0 && (!g.team || a > Math.max(b, c)));
  mode = 'end';
  matchResult = win ? 'WIN' : timed() || (variant === 0 && !g.life) ? 'LOSS' : 'DONE';
  const reward = settleRun(win, matchResult);
  if (matchResult === 'WIN') openRewards(reward);
  else {
    modal();
    $("info").textContent += "\n" + reward.note;
  }
  refreshBadge();
}
$("giveup").onclick = finish;
$("finishRun").onclick = finish;
$("revive").onclick = () => {
  if (mode !== "revive" || used) return;
  if (performance.now() >= deadline) {
    finish();
    return;
  }
  if (career.gems < 100) return alert('钻石不足，复活需要 100 颗钻石。');
  if (!confirm('确认消耗 100 颗钻石复活？倒计时仍在继续。')) return;
  if (performance.now() >= deadline) return finish();
  career.gems -= 100;
  if (!career.save()) {
    career.gems += 100;
    return alert('存档失败，未扣除钻石。');
  }
  used = true;
  g.life = previousLife = 1;
  g.hit = 0;
  g.player.safe = 5;
  g.say("Revived · Shield 5s");
  panel.close();
  reset();
  mode = "run";
  hud();
  beep(880);
};

$("help").onclick = modal;
$("pause").onclick = $("resume").onclick = pause;
$("back").onclick = home;
$("classic").onclick = () => {
  daily = false;
  home();
};
$("daily").onclick = () => {
  daily = true;
  home();
};
const prefs = $("prefs") as HTMLDialogElement;
const qualities: Quality[] = ["Low", "Medium", "High"];
let quality = qualities.find((q) => q === readPref("art")) ?? "Medium";
let ctl = readPref("controls") === "swipe" ? "swipe" : "joystick";
function syncPrefs() {
  $("audio").setAttribute("aria-pressed", String(music));
  $("sfxToggle").setAttribute("aria-pressed", String(sound));
  document.querySelectorAll("#quality").forEach((b) => {
    const level = qualities.indexOf(quality);
    b.setAttribute("aria-pressed", String(Number((b as HTMLElement).dataset.q) === level));
  });
  $("ctlJoystick").setAttribute("aria-pressed", String(ctl === "joystick"));
  $("ctlSwipe").setAttribute("aria-pressed", String(ctl === "swipe"));
  $("play").classList.toggle("swipe", ctl === "swipe");
  view.setQuality(quality);
  try {
    localStorage.setItem("bloom:sound", sound ? "on" : "off");
    localStorage.setItem("bloom:art", quality);
    localStorage.setItem("bloom:controls", ctl);
  } catch {}
}
$("settings").onclick = () => {
  syncPrefs();
  prefs.showModal();
};
$("audio").onclick = () => {
  music = !music;
  switches();
  syncPrefs();
};
$("sfxToggle").onclick = () => {
  sound = !sound;
  syncPrefs();
};
document.querySelectorAll("#quality").forEach((b) => {
  (b as HTMLElement).onclick = () => {
    quality = qualities[Number((b as HTMLElement).dataset.q)];
    syncPrefs();
  };
});
$("ctlJoystick").onclick = () => {
  ctl = "joystick";
  syncPrefs();
};
$("ctlSwipe").onclick = () => {
  ctl = "swipe";
  syncPrefs();
};
syncPrefs();
$("prefsBack").onclick = $("done").onclick = () => prefs.close();
$("accountManage").onclick = () => {
  prefs.close();
  $("account").click();
};
$("replay").onclick = () => location.reload();
panel.oncancel = (e) => {
  e.preventDefault();
  if (mode === "home") panel.close();
  else pause();
};
skills.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (mode === "run") g.skill(i);
    }),
);
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (document.querySelector("dialog[open]:not(#panel)")) return;
  if ((k === "p" || k === "escape") && !e.repeat) {
    e.preventDefault();
    pause();
    return;
  }
  if (mode !== "run") return;
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  held.add(k);
  if (["w", "a", "s", "d"].includes(k) || k.startsWith("arrow")) mouse = null;
  const i = ["1", "2", " ", "e"].indexOf(k);
  if (i >= 0 && !e.repeat) g.skill(i);
});
addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
addEventListener("blur", () => {
  if (mode === "run") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "run") pause();
  else if (mode === "home" && daily && g.seed !== day()) home();
});
canvas.onpointerdown = canvas.onpointermove = (e) => {
  if (ctl === "swipe" && e.pointerType !== "mouse") {
    if (mode !== "run") return;
    if (e.type === "pointerdown") {
      mouse = null;
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    } else if (swipe?.id === e.pointerId) {
      const x = e.clientX - swipe.x,
        y = e.clientY - swipe.y;
      if (Math.hypot(x, y) < 24) return;
      g.player.goal = Math.atan2(y / 0.73, x);
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    return;
  }
  if (mode === "run" && stick < 0 && (e.pointerType === "mouse" || e.buttons))
    mouse = [e.clientX, e.clientY];
};
canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (swipe?.id === e.pointerId) swipe = null;
  if (e.pointerType !== "mouse") mouse = null;
};
canvas.onwheel = (e) => {
  if (mode === "run")
    view.zoom = Math.min(
      1.7,
      Math.max(0.72, view.zoom + 0.08 * Math.sign(e.deltaY)),
    );
};
function drag(e: PointerEvent) {
  if (e.pointerId !== stick) return;
  const b = pad.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    y = e.clientY - b.y - b.height / 2,
    r = Math.hypot(x, y),
    k = Math.min(1, (b.width * 0.26) / (r || 1));
  (pad.firstElementChild as HTMLElement).style.transform =
    `translate(${x * k}px,${y * k}px)`;
  if (r > 5) g.player.goal = Math.atan2(y / 0.73, x);
}
pad.onpointerdown = (e) => {
  if (stick !== -1) return;
  stick = e.pointerId;
  pad.setPointerCapture(stick);
  mouse = null;
  drag(e);
};
pad.onpointermove = drag;
pad.onlostpointercapture = () => {
  stick = -1;
  (pad.firstElementChild as HTMLElement).style.transform = "";
};
function input() {
  const p = g.player,
    press = (k: string, a: string) =>
      Number(held.has(k) || held.has("arrow" + a)),
    x = press("d", "right") - press("a", "left"),
    y = press("s", "down") - press("w", "up");
  if (x || y) p.goal = Math.atan2(y, x);
  else if (mouse) {
    const dx = (mouse[0] - innerWidth / 2) / view.scale + view.cx - p.x,
      dz =
        ((mouse[1] - innerHeight / 2) / view.scale + p.radius * 0.68) / 0.73 +
        view.cz -
        p.z;
    if (Math.hypot(dx, dz) > 0.2) p.goal = Math.atan2(dz, dx);
  }
}
// Keep the native glyphs only while the live value matches the printed artwork.
function artworkText(node: HTMLElement, value: string, printed: string) {
  node.setAttribute('aria-label',value);
  node.textContent = value === printed ? '' : value;
  node.style.setProperty('--chars',String(value.length));
}
function hud() {
  record();
  const p = g.player;
  artworkText($('match'),
    g.goal ? `L${g.levelIndex + 1} · ${Math.max(0, Math.ceil(g.goal.seconds - 1e-8 - g.time))}s` : labels[variant] +
    (timed() ? ` · ${Math.max(0, Math.ceil(60 - g.time))}s` : ""), 'Classic Mode');
  artworkText($('stats'),variant === 0 ? `Goal: ${p.score}/${classicTarget}` : `Score: ${p.score.toLocaleString('en-US')}`, 'Score: 1,250');
  if (g.goal) $('stats').textContent = `Candy ${p.eaten}/${g.goal.candy}`;
  artworkText($('battleCoins'),career.coins.toLocaleString('en-US'),'580');
  $("rank").innerHTML =
    "Top 3" +
    [...g.snakes]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(
        (s, i) => `<div>${i + 1}. ${names[s.id]}<span>${s.score}</span></div>`,
      )
      .join("");
  if (g.team)
    $("rank").innerHTML =
      "Team scores" +
      teams(g)
        .map(
          (v, i) =>
            `<div>${["Mint (you)", "Rose", "Sky"][i]}<span>${v}</span></div>`,
        )
        .join("");
  $("toast").textContent = g.notice > 0 ? g.msg : "";
  $("status").textContent = [
    g.combo > 2 ? `${g.combo}x combo` : "",
    g.power >= 0 ? powers[g.power] + " " + Math.ceil(g.left) + "s" : "",
    g.event >= 0 ? events[g.event] + " " + Math.ceil(g.timer) + "s" : "",
  ]
    .filter(Boolean)
    .join("\n");
  skills.forEach((b, i) => {
    b.hidden = i === 3 && ![2, 3].includes(g.power);
    b.disabled = g.cd[i] > 0;
    b.textContent =
      ["Magnet", "Shield", "Boost", g.power === 2 ? "Fireball" : "Freeze"][i] +
      (g.cd[i] > 0 ? "\n" + g.cd[i].toFixed(1) : "");
  });
  map.fillStyle = "#75c779";
  map.fillRect(0, 0, 190, 190);
  for (const s of g.snakes) {
    if (g.event === 3 && s.id) continue;
    map.fillStyle = colors[g.team ? [0, 1, 4][s.id % 3] : s.id];
    map.strokeStyle = "white";
    map.lineWidth = 3;
    map.beginPath();
    map.arc(95 + s.x * 3, 95 + s.z * 3, s.id ? 5 : 9, 0, Math.PI * 2);
    map.fill();
    map.stroke();
  }
}
function frame(now: number) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  if (mode === "revive") {
    const left = Math.ceil((deadline - performance.now()) / 1000);
    if (left <= 0) finish();
    else artworkText($('countdown'),String(left),'5');
  }
  if (mode === "run") {
    input();
    carry += dt;
    while (carry >= 1 / 60) {
      g.tick(1 / 60);
      const trial = career.remaining;
      career.tick(1 / 60);
      if (Math.ceil(trial) !== Math.ceil(career.remaining)) {
        refreshBadge();
        if (!career.remaining) g.say("Trial ended · Skin restored");
      }
      carry -= 1 / 60;
      if (g.life < previousLife && buzz) navigator.vibrate?.(60);
      if (variant === 3) g.life = 3;
      previousLife = g.life;
      if (g.trailOver || classicWon() || !g.life || (timed() && g.time >= 59.999)) break;
    }
    for (const e of g.effects) beep(e.tone);
    if (now > ui || !g.life) {
      hud();
      ui = now + 90;
    }
    if (g.trailOver || classicWon()) {
      hud();
      finish();
    } else if (timed() && g.time >= 59.999) {
      g.time = 60;
      finish();
    } else if (!g.life) {
      if (used) finish();
      else {
        mode = "revive";
        modal();
      }
    } else if (music && g.time >= beat) {
      beat = g.time + 0.38;
      beep([262, 330, 392, 523, 440, 392, 330, 294][notes++ % 8], true);
    }
  }
  if (mode === "run") {
    view.draw(g, g.time, false, dt);
    frames++;
    if (now - stamp >= 1000) {
      canvas.dataset.fps = String(Math.round((frames * 1000) / (now - stamp)));
      canvas.dataset.calls = String(view.renderer.info.render.calls);
      frames = 0;
      stamp = now;
    }
  }
  requestAnimationFrame(frame);
}
export function ready() {
  mountProfile(() => start(0));
  addEventListener("pagehide", () => career.save());
  view.draw(g, 0, false, 0);
  home();
  requestAnimationFrame(frame);
}
