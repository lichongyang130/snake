/* ============ Optional per-run objectives ============
 * Goals and rewards are local solo progression; daily challenges keep their
 * published rules and rewards, and online matches never receive these goals.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RunObjectives = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFINITIONS = [
    { id: 'snack-attack', type: 'eat', target: 18, title: 'SNACK ATTACK', description: 'Eat 18 food orbs', reward: 30 },
    { id: 'item-hunter', type: 'collect', target: 4, title: 'ITEM HUNTER', description: 'Collect 4 adventure items', reward: 35 },
    { id: 'skill-practice', type: 'use', target: 3, title: 'SKILL PRACTICE', description: 'Use 3 adventure skills', reward: 40 },
    { id: 'rival-rumble', type: 'ko', target: 2, title: 'RIVAL RUMBLE', description: 'Knock out 2 rivals', reward: 45 },
    { id: 'long-haul', type: 'survive', target: 75, title: 'LONG HAUL', description: 'Survive for 75 seconds', reward: 35 },
  ];

  /* World goals make each arena a different short-run promise. Direct
   * callers that omit regionId keep the original seeded catalog. */
  const REGION_GOALS = {
    meadow: { id: 'meadow-golden', type: 'collect', target: 12,
      title: 'GOLDEN HARVEST', description: 'Collect 12 golden trail coins', reward: 30 },
    'neon-city': { id: 'candy-survive', type: 'survive', target: 60,
      title: 'SWEET SURVIVAL', description: 'Survive 60 seconds', reward: 35 },
    desert: { id: 'desert-survive', type: 'survive', target: 75,
      title: 'ISLAND KEEPER', description: 'Survive 75 seconds', reward: 40 },
    factory: { id: 'forest-firefly', type: 'collect', target: 8,
      title: 'FIREFLY TRAIL', description: 'Collect 8 firefly coins', reward: 35 },
    abyss: { id: 'abyss-survive', type: 'survive', target: 90,
      title: 'SKY RUNNER', description: 'Survive 90 seconds', reward: 45 },
  };

  function seededRandom(seed) {
    let hash = 2166136261;
    for (const char of String(seed || 'run-objective')) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    let state = hash >>> 0 || 1;
    return function random() {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  class Objective {
    constructor(seed, guidedDefinition = null, regionId = null) {
      const random = seededRandom(seed);
      const regionalGoal = regionId && REGION_GOALS[regionId] ? REGION_GOALS[regionId] : null;
      const definition = guidedDefinition || regionalGoal ||
        DEFINITIONS[Math.floor(random() * DEFINITIONS.length)] || DEFINITIONS[0];
      Object.assign(this, definition);
      this.guided = !!guidedDefinition;
      this.region = regionId || null;
      this.progress = 0;
      this.complete = false;
    }

    record(type, amount = 1) {
      if (this.complete || type !== this.type || !Number.isFinite(amount) || amount <= 0) return false;
      this.progress = Math.min(this.target, this.progress + amount);
      this.complete = this.progress >= this.target;
      return this.complete;
    }

    update(elapsed) {
      if (this.type !== 'survive' || this.complete || !Number.isFinite(elapsed)) return false;
      this.progress = Math.min(this.target, Math.max(this.progress, Math.floor(elapsed)));
      this.complete = this.progress >= this.target;
      return this.complete;
    }

    snapshot() {
      return {
        id: this.id, title: this.title, description: this.description,
        type: this.type, target: this.target, progress: this.progress,
        reward: this.reward, complete: this.complete,
      };
    }
  }

  return { DEFINITIONS, REGION_GOALS, Objective, seededRandom };
});
