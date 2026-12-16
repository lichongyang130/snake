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
 * cycle rewards only. */
const CHECKIN_REWARDS = [15, 20, 25, 30, 40, 50, 75];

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
  return { today: todayStr, days, streak, cycleDay, nextDay, nextStreak, reward: CHECKIN_REWARDS[nextDay - 1] };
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
};
