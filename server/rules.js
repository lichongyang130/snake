/* ============ Server-side mirrors of the local reward rules ============
 * The browser implements these rules device-locally (js/quests.js,
 * js/retention.js, js/challenges.js, js/season.js). The API re-implements
 * them with the server clock so claims become cross-device and structurally
 * validated. Numbers must stay in sync with the client modules — unit-test.js
 * asserts the mirror against the originals.
 */
'use strict';

const DAY_MS = 86400000;

function today(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

/* Monday-based UTC week start, matching Quests._week(). */
function weekStart(now = Date.now()) {
  const date = new Date(now);
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return new Date(midnight - ((date.getUTCDay() + 6) % 7) * DAY_MS).toISOString().slice(0, 10);
}

function fnv1a(text) {
  let hash = 2166136261;
  for (const char of String(text)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash >>> 0;
}

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
}

/* ---- daily missions (mirror of Quests.POOL / _roll) ---- */
const MISSION_POOL = [
  { type: 'eat', mode: 'sum', target: 120, reward: 25, title: 'Snack Time', desc: 'Eat 120 light points in solo' },
  { type: 'eat', mode: 'sum', target: 200, reward: 40, title: 'Feast', desc: 'Eat 200 light points in solo' },
  { type: 'ko', mode: 'sum', target: 3, reward: 35, title: 'Head Hunter', desc: 'Knock out 3 snakes in solo' },
  { type: 'grow', mode: 'max', target: 45, reward: 30, title: 'Long Haul', desc: 'Reach length 45 in one finished run' },
  { type: 'grow', mode: 'max', target: 60, reward: 50, title: 'Colossus', desc: 'Reach length 60 in one finished run' },
  { type: 'score', mode: 'max', target: 800, reward: 40, title: 'High Roller', desc: 'Score 800 points in one finished run' },
  { type: 'boss', mode: 'sum', target: 1, reward: 30, title: 'Big Game', desc: 'Summon the Shadow Serpent in solo' },
  { type: 'evolve', mode: 'sum', target: 4, reward: 25, title: 'Adaptation', desc: 'Choose 4 Gene Evolution upgrades in solo' },
  { type: 'play', mode: 'sum', target: 3, reward: 20, title: 'Warm Up', desc: 'Finish 3 solo or online runs' },
  { type: 'skill', mode: 'sum', target: 4, reward: 30, title: 'Magic Practice', desc: 'Activate 4 adventure skills in solo' },
  { type: 'collect', mode: 'sum', target: 6, reward: 30, title: 'Treasure Finder', desc: 'Collect 6 adventure items in solo' },
];

const WEEKLY_POOL = [
  { type: 'play', mode: 'sum', target: 5, reward: 100, title: 'Keep Exploring', desc: 'Finish 5 solo or online runs this week' },
  { type: 'skill', mode: 'sum', target: 12, reward: 120, title: 'Skill Showcase', desc: 'Activate 12 adventure skills in solo' },
  { type: 'bossDefeat', mode: 'sum', target: 1, reward: 150, title: 'Shadow Breaker', desc: 'Defeat the Shadow Serpent in solo' },
];

function missionRoll(date) {
  const next = lcg(fnv1a(date));
  const pool = MISSION_POOL.slice();
  const out = [];
  const used = new Set();
  while (out.length < 3 && pool.length) {
    const def = pool.splice(next() % pool.length, 1)[0];
    if (used.has(def.type)) continue;
    used.add(def.type);
    out.push({ ...def, id: `day-${date}-${def.type}`, progress: 0, claimed: false });
  }
  return out;
}

function weeklyDefs(week) {
  return WEEKLY_POOL.map((def) => ({ ...def, id: `week-${week}-${def.type}`, progress: 0, claimed: false }));
}

/* ---- daily solo challenge (mirror of DailyChallenge) ---- */
const CHALLENGE_RULES = [
  { id: 'sprout', metric: 'peakLength', target: 60, reward: 100 },
  { id: 'rainbow', metric: 'score', target: 700, reward: 100 },
  { id: 'treasure', metric: 'itemsCollected', target: 6, reward: 100 },
  { id: 'rivals', metric: 'rivalKills', target: 3, reward: 100 },
  { id: 'shadow', metric: 'bossKills', target: 1, reward: 150 },
];

function challengeForDate(date) {
  return { ...CHALLENGE_RULES[fnv1a(date) % CHALLENGE_RULES.length], date };
}

/* ---- seven-claim check-in cycle (mirror of LocalRetention) ----
 * The device-local pink-cat compensation (+100 coins for players who already
 * own the skin at claim day 3) stays client-side: it depends on the local
 * collection state the server does not track. The server mirrors the base
 * cycle rewards plus the consecutive-streak milestones. */
const CHECKIN_REWARDS = [15, 20, 25, 30, 40, 50, 75];
/* Mirror of LocalRetention.streakMilestones: consecutive-day bonuses. */
const STREAK_MILESTONES = { 3: 30, 7: 80, 14: 200 };

function checkinStatus(player, now = Date.now()) {
  const todayStr = today(now);
  const daily = player.retention && typeof player.retention === 'object' ? player.retention : {};
  const last = typeof daily.lastClaim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(daily.lastClaim) ? daily.lastClaim : '';
  const previous = last ? Date.parse(`${last}T00:00:00Z`) : NaN;
  const days = Number.isFinite(previous) ? (Date.parse(`${todayStr}T00:00:00Z`) - previous) / DAY_MS : Infinity;
  const streak = Number.isFinite(daily.streak) ? Math.max(0, Math.floor(daily.streak)) : 0;
  const cycleDay = Number.isInteger(daily.cycleDay) && daily.cycleDay >= 0 && daily.cycleDay <= 7
    ? daily.cycleDay : last && streak ? ((streak - 1) % 7) + 1 : 0;
  const nextDay = cycleDay >= 7 ? 1 : cycleDay + 1;
  const nextStreak = days === 1 ? streak + 1 : 1;
  const streakBonus = STREAK_MILESTONES[nextStreak] || 0;
  return { today: todayStr, days, streak, cycleDay, nextDay, nextStreak,
    reward: CHECKIN_REWARDS[nextDay - 1] + streakBonus, streakBonus };
}

/* ---- local practice pass (mirror of LocalSeason) ---- */
const SEASON_ANCHOR = Date.UTC(2026, 0, 5);
const SEASON_DURATION = 28 * DAY_MS;
const SEASON_TIERS = [
  { id: 1, xp: 50, reward: 25 },
  { id: 2, xp: 150, reward: 40 },
  { id: 3, xp: 300, reward: 60 },
  { id: 4, xp: 500, reward: 90 },
  { id: 5, xp: 800, reward: 125 },
];

function seasonPeriod(now = Date.now()) {
  const id = Math.floor((now - SEASON_ANCHOR) / SEASON_DURATION);
  const start = SEASON_ANCHOR + id * SEASON_DURATION;
  return { id, start, end: start + SEASON_DURATION };
}

function seasonState(player, now = Date.now()) {
  const period = seasonPeriod(now);
  let state = player.season;
  if (!state || typeof state !== 'object' || !Number.isSafeInteger(state.cycle) || state.cycle < period.id) {
    state = { cycle: period.id, xp: 0, claimed: [] };
    player.season = state;
  }
  // A clock rollback must not erase newer progress or re-award tiers.
  if (state.cycle > period.id) return { state, period, blocked: true };
  if (!Number.isFinite(state.xp) || state.xp < 0) state.xp = 0;
  if (!Array.isArray(state.claimed)) state.claimed = [];
  return { state, period, blocked: false };
}

/* Plausibility gate for client-reported run summaries. */
function runSummaryPlausible(summary) {
  if (!summary || typeof summary !== 'object' || Array.isArray(summary)) return false;
  const score = summary.score;
  if (!Number.isFinite(score) || score < 0 || score > 500000 || Math.floor(score) !== score) return false;
  const durationMs = summary.durationMs;
  if (durationMs !== undefined && (!Number.isFinite(durationMs) || durationMs < 0 || durationMs > 12 * 3600000)) return false;
  // 400 points/second is far beyond human play; anything faster is rejected.
  if (durationMs && durationMs >= 10000 && score / (durationMs / 1000) > 400) return false;
  const bonus = summary.bonusXp;
  if (bonus !== undefined && (!Number.isFinite(bonus) || bonus < 0 || bonus > 500)) return false;
  return true;
}

/* Evolution gates mirror js/config.js GameConfig.evolution (firstAt 350,
 * step 420): a summary may claim at most one evolution per gate its score
 * has actually passed. */
const EVOLVE_FIRST_AT = 350;
const EVOLVE_STEP = 420;
/* Bosses: one per run, earliest possible spawn is the shadow challenge's
 * 650-point gate (regions spawn at 1400+). */
const BOSS_KILL_MAX = 1;
const BOSS_SCORE_MIN = 650;
/* Replay ceiling: world luck between the client's run and the server's
 * re-simulation (different food layouts) is absorbed by a 3x multiplier
 * plus a flat allowance for very short runs. */
const REPLAY_SLACK = 3;
const REPLAY_FLOOR = 600;

function maxEvolutionsFor(score) {
  if (!Number.isFinite(score) || score < EVOLVE_FIRST_AT) return 0;
  return 1 + Math.floor((score - EVOLVE_FIRST_AT) / EVOLVE_STEP);
}

/* Structural gate for the input trace attached to a score submission. */
function traceStructurallyValid(trace, durationMs) {
  if (!trace || typeof trace !== 'object' || Array.isArray(trace)) return false;
  if (typeof trace.seed !== 'string' || trace.seed.length < 1 || trace.seed.length > 64) return false;
  const events = trace.events;
  if (!Array.isArray(events) || events.length > 13000) return false;
  const durationSec = (Number(durationMs) || 0) / 1000;
  let lastT = 0;
  for (const event of events) {
    if (!Array.isArray(event) || event.length < 3) return false;
    const t = event[0];
    const a = event[1];
    const b = event[2];
    if (!Number.isFinite(t) || t < 0 || t < lastT || t > durationSec + 2) return false;
    if (!Number.isFinite(a)) return false;
    if (b !== 0 && b !== 1 && b !== true && b !== false) return false;
    lastT = t;
  }
  return true;
}

/**
 * Decide whether a claimed summary is consistent with the server's
 * re-simulation of the submitted trace.
 * @param {{score: number, evolutions?: number, bossKills?: number,
 *          durationMs?: number}} claimed
 * @param {{summary: Object, replayedSeconds: number}} replay
 */
function replayAccepts(claimed, replay) {
  const score = claimed.score;
  const replayed = replay.summary;
  const replayedSeconds = Math.max(Number(replay.replayedSeconds) || 0, 1);
  const durationSec = Math.max((Number(claimed.durationMs) || 0) / 1000, 1);
  // A replay cut short by the time budget scales its ceiling linearly.
  const scale = Math.min(4, Math.max(1, durationSec / replayedSeconds));
  const ceiling = replayed.score * scale * REPLAY_SLACK + REPLAY_FLOOR;
  if (score > ceiling) return { ok: false, reason: 'score-above-replay' };
  if (Number.isFinite(claimed.evolutions) && claimed.evolutions > maxEvolutionsFor(score)) {
    return { ok: false, reason: 'evolutions-over-gate' };
  }
  if (Number.isFinite(claimed.bossKills)) {
    if (claimed.bossKills > BOSS_KILL_MAX) return { ok: false, reason: 'boss-kills-impossible' };
    if (claimed.bossKills > 0 && score < BOSS_SCORE_MIN) {
      return { ok: false, reason: 'boss-before-gate' };
    }
  }
  return { ok: true };
}

module.exports = {
  DAY_MS,
  today,
  weekStart,
  fnv1a,
  MISSION_POOL,
  WEEKLY_POOL,
  missionRoll,
  weeklyDefs,
  CHALLENGE_RULES,
  challengeForDate,
  CHECKIN_REWARDS,
  checkinStatus,
  SEASON_ANCHOR,
  SEASON_DURATION,
  SEASON_TIERS,
  seasonPeriod,
  seasonState,
  runSummaryPlausible,
  maxEvolutionsFor,
  traceStructurallyValid,
  replayAccepts,
};
