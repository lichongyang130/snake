/* ============ Solo adventure field events ============
 * Small, seed-stable reward moments. Events only add local coin pickups, so
 * they do not change replay-validated score, kills, or boss results.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FieldEvents = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFINITIONS = [
    { id: 'golden-rain', title: 'GOLDEN RAIN', message: 'Three coins landed nearby!', duration: 12, pattern: 'scatter' },
    { id: 'coin-trail', title: 'GOLDEN TRAIL', message: 'Follow the glittering coin trail!', duration: 16, pattern: 'trail' },
    { id: 'treasure-bloom', title: 'TREASURE BLOOM', message: 'A slow-zone treasure has bloomed!', duration: 18, pattern: 'hazard' },
  ];
  function hashSeed(seed) {
    let hash = 2166136261;
    for (const char of String(seed || 'field-event')) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0 || 1;
  }

  function seededRandom(seed) {
    let state = hashSeed(seed);
    return function random() {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  class Director {
    constructor(seed, options = {}) {
      this.random = seededRandom(seed);
      this.firstAt = Number.isFinite(options.firstAt) ? Math.max(0, options.firstAt) : 24;
      this.intervalMin = Number.isFinite(options.intervalMin) ? Math.max(1, options.intervalMin) : 38;
      this.intervalMax = Number.isFinite(options.intervalMax)
        ? Math.max(this.intervalMin, options.intervalMax) : 52;
      this.coinCount = Number.isFinite(options.coinCount) ? Math.max(0, Math.floor(options.coinCount)) : 3;
      this.coinLifetime = Number.isFinite(options.coinLifetime) ? Math.max(1, options.coinLifetime) : 32;
      this.nextAt = this.firstAt;
      this.active = null;
      this.lastId = '';
    }

    update(elapsed) {
      const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
      let ended = null;
      if (this.active && time >= this.active.endsAt) {
        ended = this.active;
        this.active = null;
        const gap = this.intervalMin + this.random() * (this.intervalMax - this.intervalMin);
        this.nextAt = time + gap;
      }
      if (!this.active && time >= this.nextAt) {
        const pool = DEFINITIONS.filter((event) => event.id !== this.lastId);
        const event = pool[Math.floor(this.random() * pool.length)] || DEFINITIONS[0];
        this.lastId = event.id;
        this.active = {
          ...event,
          startedAt: time,
          endsAt: time + event.duration,
          targetX: null,
          targetY: null,
          coinsSpawned: 0,
        };
        return { started: this.active, ended };
      }
      return { started: null, ended };
    }

    spawnCoins(game, event) {
      const player = game && game.player;
      const powers = game && game.adventure;
      if (!player || !powers || !event) return 0;

      const size = game.world.size;
      const clamp = (value) => Math.max(100, Math.min(size - 100, value));
      let centerX = player.x;
      let centerY = player.y;
      let zone = null;
      if (event.pattern === 'hazard' && powers.hazards && powers.hazards.length) {
        zone = powers.hazards[Math.floor(this.random() * powers.hazards.length)];
        centerX = zone.x;
        centerY = zone.y;
      } else if (event.pattern === 'trail') {
        centerX = clamp(player.x + Math.cos(player.angle) * 300);
        centerY = clamp(player.y + Math.sin(player.angle) * 300);
      }
      event.targetX = centerX;
      event.targetY = centerY;

      const added = [];
      for (let index = 0; index < this.coinCount; index++) {
        const angle = this.random() * Math.PI * 2;
        const radius = event.pattern === 'trail' ? 24 + this.random() * 30 : 72 + this.random() * 68;
        const spread = event.pattern === 'trail' ? (index - 1) * 88 : 0;
        const x = clamp(centerX + Math.cos(event.pattern === 'trail' ? player.angle : angle) * (radius + spread));
        const y = clamp(centerY + Math.sin(event.pattern === 'trail' ? player.angle : angle) * (radius + spread));
        const coin = {
          id: 'coin', x, y, life: this.coinLifetime,
          phase: this.random() * Math.PI * 2,
          fieldEvent: event.id,
        };
        powers.items.push(coin);
        added.push(coin);
      }
      event.coinsSpawned = added.length;
      return added.length;
    }
  }

  return { DEFINITIONS, Director, seededRandom };
});
