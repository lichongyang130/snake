/* ============ Authoritative server-side simulation ============
 * Pure Node module. Movement rules mirror the client (shared numbers from
 * js/config.js) so client-side prediction stays consistent. Clients only
 * send {angle, boost} — the server owns all positions, eating and deaths,
 * which is the anti-cheat foundation.
 */
'use strict';

// Reuse the client balance config without duplication
global.window = global;
require('../js/config.js');
const CFG = global.GameConfig;

const WORLD = CFG.world.size;
const FOOD_COUNT = 420;

let nextId = 1;

class Snake {
  constructor(opts) {
    this.id = opts.id || `s${nextId++}`;
    this.name = String(opts.name || 'Snake').slice(0, 14);
    this.skin = opts.skin || 'blue-snake';
    this.isBot = !!opts.isBot;
    this.x = opts.x;
    this.y = opts.y;
    this.angle = opts.angle || 0;
    this.targetAngle = this.angle;
    this.boostInput = false;
    this.boostSmooth = 0;
    this.trail = [];
    this.spacing = CFG.snake.spacing;
    this.radius = CFG.snake.radius;
    this.lengthSegs = opts.lengthSegs || CFG.snake.startSegs;
    this.peakLength = this.lengthSegs;
    this.lifetime = 0;
    this.deathEvent = null;
    this.speedBase = CFG.snake.speedBase;
    this.turnRate = CFG.snake.turnRate;
    this.alive = true;
    this.score = 0;
    this.kills = 0;
    this.boostDropAcc = 0;
    this.think = 0;
    this.spawnGuard = CFG.snake.spawnGuard;
  }

  step(dt) {
    if (!this.alive) return;
    this.lifetime += dt;
    let diff = Math.atan2(Math.sin(this.targetAngle - this.angle),
                          Math.cos(this.targetAngle - this.angle));
    const maxTurn = this.turnRate * dt;
    this.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));

    const S = CFG.snake;
    const target = this.boostInput && this.lengthSegs > S.minBoostSegs + 2 ? 1 : 0;
    this.boostSmooth += (target - this.boostSmooth) * Math.min(1, dt * S.boostEase);
    let speed = this.speedBase * (1 + (S.boostSpeedMul - 1) * this.boostSmooth);
    if (this.boostSmooth > 0.02) {
      const cost = S.boostCostPerSec * dt * this.boostSmooth;
      this.lengthSegs = Math.max(S.minBoostSegs, this.lengthSegs - cost);
      this.boostDropAcc += cost;
    }

    this.x += Math.cos(this.angle) * speed * dt;
    this.y += Math.sin(this.angle) * speed * dt;

    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= this.spacing) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    const maxPts = Math.ceil(this.lengthSegs) + 2;
    while (this.trail.length > maxPts) this.trail.pop();

    this.spawnGuard = Math.max(0, this.spawnGuard - dt);
  }

  grow(v) {
    this.lengthSegs = Math.min(CFG.snake.maxSegs, this.lengthSegs + v);
    this.peakLength = Math.max(this.peakLength, this.lengthSegs);
  }
}

class GameSim {
  constructor() {
    this.snakes = new Map();
    this.foods = [];
    this.events = [];
    this.tickCount = 0;
    for (let i = 0; i < FOOD_COUNT; i++) this._spawnFood();
    // A couple of bots so a solo player never feels alone; more are added
    // automatically as humans join (and removed when they leave).
    this._botTarget = 6;
    this._syncBots();
  }

  /* ---------------- lifecycle ---------------- */
  join(name, skin) {
    const a = Math.random() * Math.PI * 2;
    const r = 400 + Math.random() * (WORLD / 2 - 500);
    const s = new Snake({
      name, skin,
      x: WORLD / 2 + Math.cos(a) * r,
      y: WORLD / 2 + Math.sin(a) * r,
      angle: a + Math.PI,
    });
    this.snakes.set(s.id, s);
    this.events.push({ type: 'spawn', id: s.id });
    this._syncBots();
    return s;
  }

  leave(id) {
    const s = this.snakes.get(id);
    if (!s) return;
    this.snakes.delete(id);
    this._syncBots();
  }

  setInput(id, angle, boost) {
    const s = this.snakes.get(id);
    if (!s || !s.alive) return;
    if (typeof angle === 'number' && isFinite(angle)) s.targetAngle = angle;
    s.boostInput = !!boost && s.lengthSegs > CFG.snake.minBoostSegs + 2;
  }

  _syncBots() {
    const humans = [...this.snakes.values()].filter((s) => !s.isBot);
    const bots = [...this.snakes.values()].filter((s) => s.isBot);
    const want = Math.max(4, Math.min(this._botTarget, 12 - humans.length));
    while (bots.length > want) {
      const b = bots.pop();
      this.snakes.delete(b.id);
    }
    while (bots.length < want) {
      const a = Math.random() * Math.PI * 2;
      const b = new Snake({
        isBot: true,
        name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
        skin: SKINS[Math.floor(Math.random() * SKINS.length)],
        x: WORLD / 2 + Math.cos(a) * (600 + Math.random() * 1000),
        y: WORLD / 2 + Math.sin(a) * (600 + Math.random() * 1000),
        angle: Math.random() * Math.PI * 2,
        lengthSegs: 22 + Math.random() * 24,
      });
      this.snakes.set(b.id, b);
      bots.push(b);
    }
  }

  /* ---------------- simulation tick ---------------- */
  tick(dt) {
    this.tickCount++;

    for (const s of this.snakes.values()) {
      if (s.isBot) this._botAI(s, dt);
      s.step(dt);
    }

    this._eat();
    this._collide();

    while (this.foods.length < FOOD_COUNT) this._spawnFood();

    // Boost orb drops
    for (const s of this.snakes.values()) {
      if (s.alive && s.boostDropAcc >= CFG.snake.boostDropEvery) {
        s.boostDropAcc = 0;
        const tail = s.trail[Math.max(0, s.trail.length - 1)] || s;
        const d = CFG.food.boostDrop;
        this.foods.push({
          x: tail.x, y: tail.y, r: d.r, value: d.value, score: d.score,
          glow: Math.floor(Math.random() * 12),
        });
      }
    }

    // Bot respawn
    for (const s of this.snakes.values()) {
      if (s.isBot && !s.alive) {
        s.respawnTimer = (s.respawnTimer || CFG.bots.respawnDelay) - dt;
        if (s.respawnTimer <= 0) {
          const a = Math.random() * Math.PI * 2;
          const r = 600 + Math.random() * 1100;
          s.x = Math.max(150, Math.min(WORLD - 150, WORLD / 2 + Math.cos(a) * r));
          s.y = Math.max(150, Math.min(WORLD - 150, WORLD / 2 + Math.sin(a) * r));
          s.angle = Math.random() * Math.PI * 2;
          s.targetAngle = s.angle;
          s.trail = [];
          s.lengthSegs = 22 + Math.random() * 20;
          s.peakLength = s.lengthSegs;
          s.lifetime = 0;
          s.score = 0;
          s.kills = 0;
          s.alive = true;
          s.spawnGuard = CFG.snake.spawnGuard;
        }
      }
    }
  }

  _spawnFood() {
    const F = CFG.food;
    const big = Math.random() < F.bigChance;
    const spec = big ? F.big : F.small;
    this.foods.push({
      x: 60 + Math.random() * (WORLD - 120),
      y: 60 + Math.random() * (WORLD - 120),
      r: spec.r,
      value: spec.value,
      score: spec.score,
      glow: Math.floor(Math.random() * 12),
    });
  }

  _eat() {
    for (const s of this.snakes.values()) {
      if (!s.alive) continue;
      const pr = (s.radius + 26);
      const pr2 = pr * pr;
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        const dx = f.x - s.x, dy = f.y - s.y;
        if (dx * dx + dy * dy < pr2) {
          this.foods.splice(i, 1);
          s.grow(f.value);
          s.score += f.score;
        }
      }
    }
  }

  _collide() {
    const list = [...this.snakes.values()].filter((s) => s.alive);

    // Head-on: both die
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (a.spawnGuard > 0 || b.spawnGuard > 0) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius) {
          this._kill(a, b, 'head-on');
          if (b.alive) this._kill(b, a, 'head-on');
        }
      }
    }

    // Head into body
    for (const h of list) {
      if (!h.alive || h.spawnGuard > 0) continue;
      for (const body of list) {
        if (body === h || !body.alive) continue;
        for (let j = 5; j < body.trail.length; j += 3) {
          const p = body.trail[j];
          if (Math.hypot(h.x - p.x, h.y - p.y) < h.radius + body.radius * 0.72) {
            this._kill(h, body, 'body');
            break;
          }
        }
        if (!h.alive) break;
      }
    }

    // Walls
    for (const s of list) {
      if (!s.alive) continue;
      if (s.x < 30 || s.y < 30 || s.x > WORLD - 30 || s.y > WORLD - 30) {
        this._kill(s, null, 'wall');
      }
    }
  }

  _kill(victim, killer, reason) {
    if (!victim.alive) return;
    // Placement is a snapshot of this room at elimination, not a global rank.
    const ranked = [...this.snakes.values()].filter((s) => s.alive)
      .sort((a, b) => b.score - a.score || b.lengthSegs - a.lengthSegs);
    const placement = ranked.indexOf(victim) + 1;
    const population = ranked.length;
    victim.alive = false;

    // Corpse orbs
    const D = CFG.food.corpseDrop;
    for (let i = 2; i < victim.trail.length; i += 3) {
      const p = victim.trail[i];
      this.foods.push({
        x: p.x + (Math.random() - 0.5) * 14,
        y: p.y + (Math.random() - 0.5) * 14,
        r: D.r, value: D.value, score: D.score,
        glow: Math.floor(Math.random() * 12),
      });
    }

    if (killer && killer.alive) {
      killer.score += CFG.economy.killScore;
      killer.kills++;
    }

    this.events.push({
      type: 'ko',
      x: victim.x, y: victim.y,
      id: victim.id, name: victim.name, skin: victim.skin,
      by: killer ? killer.id : null,
      byName: killer ? killer.name : null,
      score: CFG.economy.killScore,
      reason,
      isPlayer: !victim.isBot,
    });
    if (!victim.isBot) {
      // Keep the authoritative result with the snake during the reconnect
      // window, even if it is eliminated while its owner is disconnected.
      victim.deathEvent = {
        type: 'died',
        to: victim.id,
        reason,
        score: Math.floor(victim.score),
        kills: victim.kills,
        length: Math.floor(victim.lengthSegs),
        peakLength: Math.floor(Math.max(victim.peakLength, victim.lengthSegs)),
        time: Math.floor(victim.lifetime),
        placement, population,
      };
      this.events.push(victim.deathEvent);
    }
  }

  /* ---------------- bot AI ---------------- */
  _botAI(s, dt) {
    s.think -= dt;
    if (s.think > 0) return;
    s.think = 0.35 + Math.random() * 0.75;

    let best = null, bestD = 620 * 620;
    for (const f of this.foods) {
      const dx = f.x - s.x, dy = f.y - s.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = f; }
    }
    let target = best
      ? Math.atan2(best.y - s.y, best.x - s.x)
      : s.angle + (Math.random() - 0.5) * 1.2;

    const margin = 260;
    if (s.x < margin) target = 0;
    else if (s.x > WORLD - margin) target = Math.PI;
    if (s.y < margin) target = Math.PI / 2;
    else if (s.y > WORLD - margin) target = -Math.PI / 2;

    // Probe three directions for bodies
    const probe = 105;
    const dirs = [target - 0.7, target, target + 0.7];
    let chosen = target, chosenScore = -Infinity;
    for (const d of dirs) {
      const px = s.x + Math.cos(d) * probe;
      const py = s.y + Math.sin(d) * probe;
      let score = 1;
      if (px < 80 || py < 80 || px > WORLD - 80 || py > WORLD - 80) score -= 3;
      for (const other of this.snakes.values()) {
        if (other === s || !other.alive) continue;
        for (let j = 4; j < other.trail.length; j += 5) {
          const p = other.trail[j];
          if (Math.abs(p.x - px) < 42 && Math.abs(p.y - py) < 42) {
            score -= 2.5;
            break;
          }
        }
      }
      if (score > chosenScore) { chosenScore = score; chosen = d; }
    }
    s.targetAngle = chosen;
    s.boostInput = s.lengthSegs > 45 && Math.random() < 0.12;
  }

  /* ---------------- snapshots ---------------- */
  snapshot() {
    const snakes = [];
    for (const s of this.snakes.values()) {
      if (!s.alive) continue;
      snakes.push({
        id: s.id,
        name: s.name,
        skin: s.skin,
        x: Math.round(s.x * 10) / 10,
        y: Math.round(s.y * 10) / 10,
        a: Math.round(s.angle * 1000) / 1000,
        len: Math.round(s.lengthSegs),
        score: Math.floor(s.score),
        kills: s.kills,
        boost: s.boostSmooth > 0.35 ? 1 : 0,
        pts: sampleTrail(s.trail, 16),
      });
    }
    const board = [...this.snakes.values()]
      .filter((s) => s.alive)
      .sort((a, b) => b.score - a.score || b.lengthSegs - a.lengthSegs)
      .slice(0, 5)
      .map((s) => ({ id: s.id, name: s.name, score: Math.floor(s.score) }));
    return { t: Date.now(), snakes, board };
  }

  foodSnapshot() {
    const out = [];
    for (const f of this.foods) {
      out.push(Math.round(f.x), Math.round(f.y), f.r, f.glow);
    }
    return { t: Date.now(), food: out, count: this.foods.length };
  }
}

function sampleTrail(trail, n) {
  const out = [];
  if (!trail.length) return out;
  for (let i = 0; i < n; i++) {
    const idx = Math.round((i / (n - 1)) * (trail.length - 1));
    const p = trail[Math.min(idx, trail.length - 1)];
    out.push(Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10);
  }
  return out;
}

const BOT_NAMES = ['Bubbles', 'Flash', 'Mochi', 'Galaxy', 'Meow', 'Lucky',
                   'Gulu', 'Skittles', 'Moon', 'Bean', 'Zephyr', 'Jelly',
                   'SnakeKing', 'Evolution', 'Player007', 'Legend'];
const SKINS = ['blue-snake', 'pink-cat', 'tiger', 'snow-fox',
  'emerald-viper', 'golden-king', 'crimson-shark', 'frost-dragon',
  'galaxy-worm', 'lava-serpent'];

module.exports = { GameSim, Snake, WORLD };
