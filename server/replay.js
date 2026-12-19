/* ============ Deterministic run replay (score hardening) ============
 * Re-simulates a recorded solo run: the client submits the seed and the
 * input trace ({t, a, b} events) of its run, and the server plays those
 * inputs back through the authoritative AdventureSim under a seeded RNG.
 * The resulting summary is the score ceiling the trace can honestly earn
 * (rules.replayAccepts); anything above it never reaches the leaderboard.
 *
 * Math.random is swapped only for the synchronous duration of the replay
 * and restored in a finally block — Node runs this block without awaiting,
 * so no other request can observe the seeded generator.
 */
'use strict';

const { AdventureSim, WORLD } = require('./adventure-sim');
const WorldModes = require('../js/world-modes.js');
const { fnv1a } = require('./rules');

const TICK = 1 / 30;          // matches the live room tick rate
const MAX_TICKS = 108000;     // replay budget: one hour of run per request

/* Small deterministic PRNG (mulberry32) returning floats in [0, 1). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Play a recorded trace back through the simulation.
 * @param {{seed: string, events: Array, durationMs: number, region?: string,
 *          bossAt?: number, bossType?: string, name?: string}} run
 * @returns {{summary: Object, replayedSeconds: number, ticks: number,
 *            probe: Object}}
 */
function replayRun(run) {
  const seed = String(run.seed || 'run');
  const events = Array.isArray(run.events) ? run.events : [];
  const seconds = Math.max(0, Math.min((Number(run.durationMs) || 0) / 1000, MAX_TICKS * TICK));
  const originalRandom = Math.random;
  Math.random = mulberry32(fnv1a(seed) || 1);
  try {
    const sim = new AdventureSim({
      seed,
      region: run.region,
      bossAt: run.bossAt,
      bossType: run.bossType,
      name: run.name || 'Replay',
    });
    let index = 0;
    let ticks = 0;
    while (sim.elapsed < seconds && ticks < MAX_TICKS && !sim.ended && sim.player.alive) {
      const t = ticks * TICK;
      while (index < events.length && Number(events[index][0]) <= t) {
        const event = events[index];
        const angle = Number(event[1]);
        if (Number.isFinite(angle)) {
          sim.setInput(angle, event[2] === true || event[2] === 1);
        }
        index += 1;
      }
      sim.tick(TICK);
      ticks += 1;
    }
    return {
      summary: sim.summary(),
      replayedSeconds: sim.elapsed,
      ticks,
      // World fingerprint so tests can prove the seed shapes the replay.
      probe: {
        food0: sim.foods[0] ? { x: Math.round(sim.foods[0].x), y: Math.round(sim.foods[0].y) } : null,
        world: {
          region: sim.region,
          bounds: WorldModes.bounds(sim.region, sim.elapsed, WORLD),
          wind: WorldModes.wind(sim.region, seed, sim.elapsed),
        },
      },
    };
  } finally {
    Math.random = originalRandom;
  }
}

module.exports = { replayRun, mulberry32, TICK, MAX_TICKS };
