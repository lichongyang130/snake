/* ============ World mechanics, run pacing and shareable seeds ============
 * Pure browser/CommonJS helpers. The director owns its RNG so cosmetic or
 * pickup events never perturb the gameplay RNG used by the arena.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WorldModes = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MECHANICS = {
    meadow: {
      id: 'golden-chain', name: 'GOLDEN CHAIN', color: '#ffd75e',
      description: 'Follow golden coin trails. Complete a trail for a bonus.',
      eventTitle: 'GOLDEN STORM', eventMessage: 'A golden trail is blooming nearby!',
      goal: { id: 'meadow-golden', type: 'collect', target: 12,
        title: 'GOLDEN HARVEST', description: 'Collect 12 golden trail coins', reward: 30 },
    },
    'neon-city': {
      id: 'candy-walls', name: 'CANDY WALLS', color: '#ff8fba',
      description: 'Candy walls breathe inward. Watch the glowing border.',
      eventTitle: 'CANDY SURGE', eventMessage: 'The candy walls are surging inward!',
      goal: { id: 'candy-survive', type: 'survive', target: 60,
        title: 'SWEET SURVIVAL', description: 'Survive 60 seconds', reward: 35 },
    },
    desert: {
      id: 'rising-tide', name: 'RISING TIDE', color: '#79c8c0',
      description: 'The tide closes in. Move toward the center when it rises.',
      eventTitle: 'HIGH TIDE', eventMessage: 'High tide is closing around the island!',
      goal: { id: 'desert-survive', type: 'survive', target: 75,
        title: 'ISLAND KEEPER', description: 'Survive 75 seconds', reward: 40 },
    },
    factory: {
      id: 'firefly-mist', name: 'FIREFLY MIST', color: '#b7e593',
      description: 'Fireflies reveal a path through the mist. Collect their coins.',
      eventTitle: 'FIREFLY BLOOM', eventMessage: 'Fireflies are lighting a treasure trail!',
      goal: { id: 'forest-firefly', type: 'collect', target: 8,
        title: 'FIREFLY TRAIL', description: 'Collect 8 firefly coins', reward: 35 },
    },
    abyss: {
      id: 'sky-wind', name: 'SKY WIND', color: '#cfe7f7',
      description: 'Wind pushes every snake. Steer against it and use the gusts.',
      eventTitle: 'SKY GUST', eventMessage: 'A strong sky gust is pushing every snake!',
      goal: { id: 'abyss-survive', type: 'survive', target: 90,
        title: 'SKY RUNNER', description: 'Survive 90 seconds', reward: 45 },
    },
  };

  function hashSeed(seed) {
    let hash = 2166136261;
    for (const char of String(seed || 'world')) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0 || 1;
  }

  function seededRandom(seed) {
    let state = hashSeed(seed);
    return function random() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function regionId(value) {
    return Object.prototype.hasOwnProperty.call(MECHANICS, value) ? value : 'meadow';
  }

  function mechanic(value) { return MECHANICS[regionId(value)]; }
  function seedForDate(date) { return `daily-${String(date || 'unknown')}`; }

  function movingBounds(size, time, amplitude, period, phase = 0) {
    const offset = (edge) => amplitude * (0.5 - 0.5 * Math.cos(
      2 * Math.PI * time / period + phase + edge * Math.PI / 2));
    const left = 30 + offset(0), top = 30 + offset(1);
    const right = 30 + offset(2), bottom = 30 + offset(3);
    return { minX: left, minY: top, maxX: size - right, maxY: size - bottom,
      insets: { left, top, right, bottom }, kind: 'moving' };
  }

  /* Null means that the classic Arena modifier should handle the boundary. */
  function bounds(value, elapsed, worldSize) {
    const id = regionId(value);
    const size = Number.isFinite(worldSize) ? worldSize : 4200;
    const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    if (id === 'neon-city') return movingBounds(size, time, 125, 24, 0.35);
    if (id === 'desert') {
      // A symmetrical tide: open at the start, high at mid-cycle, open again.
      const wave = 0.5 - 0.5 * Math.cos(2 * Math.PI * time / 32);
      const inset = 30 + 165 * wave;
      return { minX: inset, minY: inset, maxX: size - inset, maxY: size - inset,
        insets: { left: inset, top: inset, right: inset, bottom: inset }, kind: 'tide' };
    }
    return null;
  }

  function wind(value, seed, elapsed) {
    if (regionId(value) !== 'abyss') return { x: 0, y: 0, strength: 0, angle: 0 };
    const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    const phase = (hashSeed(seed) % 10000) / 10000 * Math.PI * 2;
    const angle = phase + time * 0.18;
    const strength = 14 + 8 * (0.5 + 0.5 * Math.sin(time * 0.37 + phase));
    return { x: Math.cos(angle) * strength,
      y: Math.sin(angle * 0.83 + phase) * strength * 0.65,
      strength, angle };
  }

  function mist(value, elapsed) {
    if (regionId(value) !== 'factory') return 0;
    const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    return 0.16 + 0.055 * (0.5 + 0.5 * Math.sin(time * 0.42));
  }

  function status(value, seed, elapsed) {
    const id = regionId(value);
    const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    if (id === 'neon-city') return `WALLS BREATHE · ${Math.round(125)} PX`;
    if (id === 'desert') {
      const wave = 0.5 - 0.5 * Math.cos(2 * Math.PI * time / 32);
      return wave > 0.55 ? 'HIGH TIDE · MOVE INWARD' : 'TIDE RECEDING · KEEP MOVING';
    }
    if (id === 'factory') return `FIREFLY VISIBILITY · ${Math.round(mist(id, time) * 100)}%`;
    if (id === 'abyss') {
      const gust = wind(id, seed, time);
      return `WIND ${Math.round(gust.strength)} · STEER WITH CARE`;
    }
    return 'GOLDEN TRAILS · FOLLOW THE COINS';
  }

  class Director {
    constructor(seed, value, options = {}) {
      this.seed = String(seed || 'run').slice(0, 64);
      this.regionId = regionId(value);
      this.mechanic = mechanic(this.regionId);
      this.random = seededRandom(`${this.seed}:${this.regionId}:world`);
      this.nextTrailAt = Number.isFinite(options.firstTrailAt) ? options.firstTrailAt : 7;
      this.trailCount = 0;
      this.chainTarget = 3;
      this.chains = {};
      this.active = null;
      this.warning = null;
      this.schedule = [
        { id: 'food-surge', warningAt: 18, startAt: 20, endAt: 34,
          title: 'FOOD SURGE', message: 'A bonus coin trail is coming!' },
        { id: 'world-burst', warningAt: 57, startAt: 60, endAt: 76,
          title: this.mechanic.eventTitle, message: this.mechanic.eventMessage },
        { id: 'rival-rush', warningAt: 117, startAt: 120, endAt: 136,
          title: 'RIVAL RUSH', message: 'Extra rivals are entering the arena!' },
      ];
      this._phase = this.schedule.map(() => 0);
    }

    update(elapsed) {
      const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
      const events = [];
      this.schedule.forEach((event, index) => {
        const phase = this._phase[index];
        if (phase === 0 && time >= event.warningAt) {
          this._phase[index] = 1;
          this.warning = { ...event, type: 'warning', startAt: event.startAt };
          events.push(this.warning);
        }
        if (this._phase[index] <= 1 && time >= event.startAt) {
          this._phase[index] = 2;
          this.active = { ...event, type: 'start' };
          this.warning = null;
          events.push(this.active);
        }
        if (this._phase[index] === 2 && time >= event.endAt) {
          this._phase[index] = 3;
          if (this.active && this.active.id === event.id) this.active = null;
          events.push({ ...event, type: 'end' });
        }
      });
      // Meadow and forest have a recurring trail between the big set pieces.
      if ((this.regionId === 'meadow' || this.regionId === 'factory') &&
          time >= this.nextTrailAt && !this.active && !this.warning) {
        this.trailCount += 1;
        const trail = { id: `trail-${this.trailCount}`, type: 'trail', startAt: time,
          endAt: time + 18, title: this.regionId === 'meadow' ? 'GOLDEN TRAIL' : 'FIREFLY TRAIL',
          message: this.regionId === 'meadow' ? 'Follow the golden coins!' : 'Follow the fireflies!' };
        this.nextTrailAt = time + 14 + this.random() * 5;
        events.push(trail);
      }
      return events;
    }

    makeTrail(event, player, worldSize) {
      if (!player || !event || event.id === 'rival-rush') return [];
      const size = Number.isFinite(worldSize) ? worldSize : 4200;
      const count = event.id === 'world-burst' ? 6 : 4;
      const gust = this.regionId === 'abyss' ? wind(this.regionId, this.seed, player.elapsed || 0) : null;
      const angle = gust && gust.strength ? gust.angle : player.angle + (this.random() - 0.5) * 0.65;
      const centerX = this.regionId === 'desert' ? size / 2 : player.x + Math.cos(angle) * 130;
      const centerY = this.regionId === 'desert' ? size / 2 : player.y + Math.sin(angle) * 130;
      const clamp = (v) => Math.max(80, Math.min(size - 80, v));
      const items = [];
      for (let index = 0; index < count; index++) {
        const along = (index - (count - 1) / 2) * 72;
        const side = (this.random() - 0.5) * 44;
        const x = clamp(centerX + Math.cos(angle) * along + Math.cos(angle + Math.PI / 2) * side);
        const y = clamp(centerY + Math.sin(angle) * along + Math.sin(angle + Math.PI / 2) * side);
        items.push({ id: 'coin', x, y, life: 18, phase: this.random() * Math.PI * 2,
          worldEvent: event.id, coinValue: 2 });
      }
      return items;
    }

    collect(item) {
      if (!item || !item.worldEvent) return null;
      const id = item.worldEvent;
      this.chains[id] = (this.chains[id] || 0) + 1;
      const count = this.chains[id];
      if (count % this.chainTarget !== 0) return null;
      return { id, count, bonus: 5 };
    }

    snapshot() {
      return { seed: this.seed, region: this.regionId, mechanic: this.mechanic.id,
        active: this.active ? this.active.id : null, warning: this.warning ? this.warning.id : null,
        trails: this.trailCount };
    }
  }

  return { MECHANICS, Director, mechanic, bounds, wind, mist, status,
    seededRandom, seedForDate, hashSeed };
});
