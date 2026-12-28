// Procedural music engine: generative Web-Audio tracks tailored to each
// chapter theme and game mode. No audio files — everything is synthesized
// live from scale degrees, diatonic chord progressions and motif
// templates. A lookahead scheduler drives 16th-note steps.

type Track = {
  bpm: number; root: number; scale: number[];
  prog: number[]; // chord-root scale degrees, one per bar
  motif: number[]; // 32 steps (2 bars) of scale degrees, -1 = rest
  lead: OscillatorType; leadGain: number; cutoff: number;
  bass: OscillatorType; bassGain: number;
  bassMode: 'half' | 'quarter' | 'drive' | 'pulse';
  padGain: number; echo?: boolean;
  pluck?: boolean; sparkle?: boolean; pizz?: boolean;
};
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const PENT = [0, 2, 4, 7, 9];
const MINP = [0, 3, 5, 7, 10];
const MIN = [0, 2, 3, 5, 7, 8, 10];
const HMIN = [0, 2, 3, 5, 7, 8, 11];
const LYD = [0, 2, 4, 6, 7, 9, 11];
// Motif templates in scale degrees (transferred across scales/roots).
const A = [7,-1,5,-1,4,-1,5,-1, 7,-1,9,-1,7,-1,4,-1, 5,-1,4,-1,2,-1,4,-1, 5,-1,4,-1,2,-1,-1,-1]; // bright
const B = [4,-1,-1,5,-1,4,-1,-1, 2,-1,-1,4,-1,-1,2,-1, 4,-1,-1,5,-1,7,-1,-1, 5,-1,4,-1,2,-1,-1,-1]; // gentle
const C = [0,-1,-1,-1, 1,-1,-1,-1, 0,-1,-1,3,-1,-1,-1,-1, 0,-1,-1,-1, 1,-1,2,-1, 3,-1,2,1,0,-1,-1,-1]; // tense sparse
const D = [4,-1,5,-1,7,-1,5,-1, 4,-1,5,-1,7,-1,9,-1, 10,-1,9,-1,7,-1,5,-1, 4,-1,5,-1,4,-1,2,-1]; // driving
const TRACKS: Record<string, Track> = {
  home:   { bpm: 92,  root: 60, scale: PENT, prog: [0, 4, 3, 2], motif: B, lead: 'triangle', leadGain: .20, cutoff: 4200, bass: 'triangle', bassGain: .17, bassMode: 'quarter', padGain: .038, pluck: true, sparkle: true, pizz: true },
  meadow: { bpm: 116, root: 55, scale: PENT, prog: [0, 3, 4, 2], motif: A, lead: 'triangle', leadGain: .13, cutoff: 4200, bass: 'triangle', bassGain: .20, bassMode: 'quarter', padGain: .035, pluck: true, sparkle: true, pizz: true },
  honey:  { bpm: 106, root: 65, scale: LYD,  prog: [0, 1, 4, 5], motif: B, lead: 'triangle', leadGain: .19, cutoff: 4000, bass: 'triangle', bassGain: .18, bassMode: 'quarter', padGain: .045, pluck: true, sparkle: true, pizz: true },
  moon:   { bpm: 82,  root: 62, scale: MINP, prog: [0, 3, 4, 2], motif: B, lead: 'sine',     leadGain: .17, cutoff: 3600, bass: 'sine',     bassGain: .15, bassMode: 'half',    padGain: .06, pluck: true },
  frost:  { bpm: 122, root: 64, scale: MIN,  prog: [0, 5, 3, 4], motif: A, lead: 'triangle', leadGain: .11, cutoff: 4200, bass: 'triangle', bassGain: .19, bassMode: 'quarter', padGain: .035, echo: true, pluck: true },
  dusk:   { bpm: 110, root: 57, scale: MINP, prog: [0, 0, 4, 3], motif: D, lead: 'sawtooth', leadGain: .07, cutoff: 1500, bass: 'triangle', bassGain: .24, bassMode: 'drive',   padGain: .05 },
  race:   { bpm: 142, root: 60, scale: MAJ,  prog: [0, 4, 5, 3], motif: D, lead: 'square',   leadGain: .11, cutoff: 2200, bass: 'triangle', bassGain: .24, bassMode: 'drive',   padGain: .05 },
  boss:   { bpm: 134, root: 52, scale: HMIN, prog: [0, 0, 1, 0], motif: C, lead: 'sawtooth', leadGain: .12, cutoff: 1100, bass: 'sawtooth', bassGain: .20, bassMode: 'pulse',   padGain: .04 },
};
let ctx: AudioContext | null = null, master: GainNode | null = null;
let timer = 0, step = 0, nextNote = 0, current: Track | null = null, enabled = true, sfxEnabled = true, gestureBound = false;
let eatStreak = 0, lastEatAt = 0;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const degSemi = (scale: number[], deg: number) =>
  scale[((deg % scale.length) + scale.length) % scale.length] + 12 * Math.floor(deg / scale.length);
function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    if (!gestureBound) {
      gestureBound = true;
      addEventListener('pointerdown', () => { if (ctx && ctx.state === 'suspended') void ctx.resume(); }, { passive: true });
    }
    return ctx;
  } catch { return null; }
}
function tone(midi: number, t: number, dur: number, type: OscillatorType, gain: number, cutoff?: number) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = mtof(midi);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain * 0.35), t + Math.min(0.09, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  if (cutoff) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    o.connect(f);
    f.connect(g);
  } else o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}
// Marimba / music-box voice: triangle fundamental plus a quiet octave
// harmonic with a fast decay — the bright, crystalline pluck of casual
// match-3 scores, as opposed to the sustained synth pads used by Race/Boss.
function pluck(midi: number, t: number, gain: number, cutoff = 5200) {
  tone(midi, t, .3, 'triangle', gain, cutoff);
  tone(midi + 12, t, .16, 'sine', gain * .32, cutoff);
  tone(midi + 19, t, .09, 'sine', gain * .09, cutoff);
}
function playStep(s: number, t: number) {
  const tr = current!;
  const bar = Math.floor(s / 16);
  const rootDeg = tr.prog[bar % tr.prog.length];
  const rootMidi = tr.root + degSemi(tr.scale, rootDeg);
  const stepDur = 60 / tr.bpm / 4;
  if (s % 16 === 0)
    for (const d of [0, 2, 4])
      tone(rootMidi + degSemi(tr.scale, rootDeg + d) - degSemi(tr.scale, rootDeg), t, stepDur * 16, 'triangle', tr.padGain, 1800);
  const bassHit = tr.bassMode === 'half' ? s % 16 === 0 || s % 16 === 8
    : tr.bassMode === 'quarter' ? s % 4 === 0
    : s % 2 === 0;
  const pizzBounce = tr.pizz && (s % 16 === 6 || s % 16 === 14);
  if (bassHit || pizzBounce) {
    const oct = tr.bassMode === 'drive' && s % 16 === 14 ? 12 : 0;
    const midi = rootMidi - 12 + oct + (pizzBounce ? 7 : 0);
    const gain = tr.bassGain * (pizzBounce ? .55 : 1);
    if (tr.pizz) tone(midi, t, stepDur * 1.3, 'triangle', gain, 1000);
    else tone(midi, t, stepDur * (tr.bassMode === 'half' ? 7 : 1.8), tr.bass, gain, tr.bass === 'sawtooth' ? 700 : undefined);
  }
  const deg = tr.motif[s % 32];
  if (deg >= 0) {
    const midi = tr.root + 12 + degSemi(tr.scale, deg);
    if (tr.pluck) pluck(midi, t, tr.leadGain * 1.15, tr.cutoff + 1600);
    else tone(midi, t, stepDur * 1.9, tr.lead, tr.leadGain, tr.cutoff);
    if (tr.sparkle) pluck(midi + 12, t + stepDur * .5, tr.leadGain * .3, tr.cutoff + 2200);
    if (tr.echo && tr.pluck) pluck(midi + 12, t + stepDur * .75, tr.leadGain * .35, tr.cutoff + 1800);
    else if (tr.echo) tone(midi + 12, t + stepDur * 0.75, stepDur * 1.4, tr.lead, tr.leadGain * 0.4, tr.cutoff);
  }
}
function schedule() {
  if (!ctx || !current || ctx.state !== 'running') return;
  if (nextNote < ctx.currentTime - 0.25) nextNote = ctx.currentTime + 0.05;
  const spb = 60 / current.bpm / 4;
  while (nextNote < ctx.currentTime + 0.14) {
    playStep(step, nextNote);
    step++;
    nextNote += spb;
  }
}
function startTimer() { if (!timer) timer = window.setInterval(schedule, 40); }
function stopTimer() { if (timer) { window.clearInterval(timer); timer = 0; } }
export function setMusicEnabled(on: boolean) {
  enabled = on;
  if (!on) stopTimer();
  else if (current && ac() && ctx) {
    nextNote = ctx.currentTime + 0.06;
    startTimer();
  }
}
export function setTrack(name: string | null) {
  current = name ? (TRACKS[name] ?? null) : null;
  step = 0;
  if (current && enabled) {
    if (ac() && ctx) {
      nextNote = ctx.currentTime + 0.06;
      startTimer();
    }
  } else stopTimer();
}
export function setSfxEnabled(on: boolean) {
  sfxEnabled = on;
  if (!on) { eatStreak = 0; lastEatAt = 0; }
}
export function resetEatStreak() { eatStreak = 0; lastEatAt = 0; }
function sfxReady(): boolean { return sfxEnabled && !!ac() && !!ctx; }
// Eating walks up the current track's scale: rapid consecutive bites climb
// higher and gain a sparkling octave/fifth shimmer, mirroring the rising
// pitch ladder of match-3 combo sounds.
export function eatSound(combo = 0) {
  if (!sfxReady()) return;
  const now = ctx!.currentTime;
  eatStreak = now - lastEatAt < 1.6 ? Math.min(15, eatStreak + 1) : 0;
  lastEatAt = now;
  const base = current ? current.root + 12 : 72;
  const scale = current ? current.scale : PENT;
  const deg = Math.min(18, eatStreak + Math.floor(Math.max(0, combo) / 4));
  const midi = base + degSemi(scale, deg);
  const t = now + deg * .004;
  const gain = .13 + Math.min(.07, eatStreak * .008 + Math.max(0, combo) * .001);
  pluck(midi, t, gain, 5200);
  if (eatStreak >= 3) pluck(midi + 12, t + .035, gain * .45, 6400);
  if (eatStreak >= 6) tone(midi + 7, t + .07, .16, 'sine', gain * .25, 4200);
}
export function powerSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  [69, 72, 76].forEach((m, i) => pluck(m, t0 + i * .055, .15, 5200));
}
export function chestSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  [72, 76, 79, 84, 88].forEach((m, i) => pluck(m, t0 + i * .07, .16, 5600));
  tone(96, t0 + .38, .25, 'sine', .05, 6000);
}
export function evolveSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  [72, 79, 84, 91].forEach((m, i) => pluck(m, t0 + i * .08, .15, 5400));
}
export function skillSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  pluck(76, t0, .14, 5200);
  pluck(88, t0 + .05, .1, 6000);
}
export function portalSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  pluck(74, t0, .12, 4800);
  pluck(86, t0 + .06, .12, 6000);
}
export function koSound(mine = true) {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  if (mine) [79, 76, 72].forEach((m, i) => pluck(m, t0 + i * .06, .13, 4800));
  else { tone(55, t0, .18, 'triangle', .08, 900); tone(50, t0 + .07, .2, 'triangle', .07, 800); }
}
export function hurtSound() {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + .01;
  tone(50, t0, .18, 'sawtooth', .1, 500);
  tone(45, t0 + .05, .22, 'triangle', .12, 700);
}
export function jingle(kind: 'clear' | 'clear3' | 'reward' | 'ach' | 'over') {
  if (!sfxReady()) return;
  const t0 = ctx!.currentTime + 0.02;
  const seq: [number, number][] = kind === 'clear' ? [[72, 0], [76, .09], [79, .18], [84, .27], [79, .42], [84, .55]]
    : kind === 'clear3' ? [[72, 0], [76, .08], [79, .16], [84, .24], [88, .36], [84, .5], [91, .62]]
    : kind === 'reward' ? [[79, 0], [84, .07], [88, .14], [91, .21]]
    : kind === 'ach' ? [[72, 0], [79, .1], [84, .2], [88, .3]]
    : [[67, 0], [64, .16], [60, .32], [55, .5]];
  for (const [m, dt] of seq) {
    if (kind === 'over') tone(m, t0 + dt, .3, 'triangle', .18, 2200);
    else pluck(m, t0 + dt, .17, 5600);
  }
  if (kind === 'clear3') { pluck(72, t0 + .62, .1, 5000); pluck(79, t0 + .62, .1, 5000); }
}
