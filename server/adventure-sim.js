/* ============ Authoritative solo-adventure simulation ============
 * Pure Node module. Ports the adventure layer of the client — pickups
 * (js/powerups.js), slow-zone hazards, Gene Evolution choices and the
 * Shadow Serpent boss (js/entities.js / js/game.js) — into a server-owned
 * simulation. Clients send inputs only ({a, b}, skill use, evolution choice);
 * the server derives every pickup, effect, phase transition and death, so
 * adventure results become trustworthy input for scores and claims.
 *
 * Balance numbers are shared from js/config.js; counters mirror the client
 * run summary (js/game.js _summary) so mission/challenge metrics line up.
 */
'use strict';

global.window = global;
require('../js/config.js');
const WorldModes = require('../js/world-modes.js');
const CFG = global.GameConfig;

const WORLD = CFG.world.size;
const HALF = WORLD / 2;

/* Slow-zone hazards mirror the client's treasure zones (js/powerups.js). */
const HAZARDS = [
  { x: HALF + 540, y: HALF - 300, r: 155 },
  { x: HALF - 600, y: HALF + 440, r: 165 },
  { x: HALF + 520, y: HALF + 680, r: 150 },
];

/* Item table mirrors AdventureCatalog ids/weights/durations. */
const ITEMS = [
  { id: 'mushroom', type: 'instant', weight: 15, duration: 0 },
  { id: 'coin', type: 'instant', weight: 13, duration: 0 },
  { id: 'crystal', type: 'instant', weight: 4, duration: 0 },
  { id: 'lucky', type: 'instant', weight: 7, duration: 12 },
  { id: 'fire', type: 'skill', weight: 8, duration: 7 },
  { id: 'ice', type: 'skill', weight: 6, duration: 2.5 },
  { id: 'shield', type: 'skill', weight: 8, duration: 12 },
  { id: 'lightning', type: 'skill', weight: 6, duration: 2.5 },
  { id: 'boots', type: 'skill', weight: 8, duration: 8 },
  { id: 'ghost', type: 'skill', weight: 5, duration: 6 },
  { id: 'magnet', type: 'skill', weight: 8, duration: 10 },
  { id: 'wings', type: 'skill', weight: 5, duration: 8 },
  { id: 'giant', type: 'skill', weight: 2, duration: 8 },
  { id: 'evolution', type: 'skill', weight: 2, duration: 7 },
  { id: 'prism', type: 'skill', weight: 6, duration: 10 },
  { id: 'mini', type: 'skill', weight: 6, duration: 8 },
  { id: 'honey', type: 'skill', weight: 6, duration: 10 },
  { id: 'gust', type: 'skill', weight: 6, duration: 0 },
  { id: 'seed', type: 'skill', weight: 6, duration: 0 },
  { id: 'comet', type: 'skill', weight: 5, duration: 2 },
];

const ITEM_BY_ID = new Map(ITEMS.map((item) => [item.id, item]));
const SKILL_SLOTS = 2;
const ITEM_SPAWN_EVERY = 5;      // seconds, mirrors client cadence
const TREASURE_EVERY = 25;       // chest respawn inside a slow zone
const RIVAL_COUNT = 3;
const EVOLVE_FIRST_AT = CFG.evolution.firstAt;
const EVOLVE_STEP = CFG.evolution.step;
const BOSS_AT_DEFAULT = 1400;    // meadow region bossAt

function rollItem(skillOnly = false, random = Math.random) {
  const pool = ITEMS.filter((item) => !skillOnly || item.type === 'skill');
  let total = 0;
  for (const item of pool) total += item.weight;
  let pick = random() * total;
  for (const item of pool) {
    pick -= item.weight;
    if (pick <= 0) return item.id;
  }
  return pool[pool.length - 1].id;
}

class Rival {
  constructor(id, random = Math.random) {
    const a = random() * Math.PI * 2;
    const r = 500 + random() * 900;
    this.id = id;
    this.name = `Rival${id}`;
    this.x = Math.max(120, Math.min(WORLD - 120, HALF + Math.cos(a) * r));
    this.y = Math.max(120, Math.min(WORLD - 120, HALF + Math.sin(a) * r));
    this.angle = random() * Math.PI * 2;
    this.lengthSegs = 24 + random() * 16;
    this.radius = CFG.snake.radius;
    this.alive = true;
    this.respawn = 0;
    this.think = 0;
    this.slowTime = 0;
    this.trail = [];
  }
}

class Boss {
  constructor(x, y) {
    const B = CFG.boss;
    this.type = 'shadow-serpent';
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.dashAngle = 0;
    this.hp = B.hp;
    this.maxHp = B.hp;
    this.invuln = 0;
    this.phase = 'chase';       // chase -> warning -> dash -> recover
    this.phaseTime = 0;
    this.radius = B.radius;
    this.alive = true;
    this.slowTime = 0;
    this.trail = [];
  }

  step(dt, target) {
    if (!this.alive) return;
    const slowed = this.slowTime > 0;
    this.slowTime = Math.max(0, this.slowTime - dt);
    if (slowed) dt *= 0.45;
    this.phaseTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    const B = CFG.boss;
    const aim = Math.atan2(target.y - this.y, target.x - this.x);
    if (this.phase === 'chase') {
      this.angle = aim;
      if (this.phaseTime >= B.chaseTime) { this.phase = 'warning'; this.phaseTime = 0; }
    } else if (this.phase === 'warning') {
      this.angle = aim;
      if (this.phaseTime >= B.warningTime) {
        this.phase = 'dash'; this.phaseTime = 0; this.dashAngle = this.angle;
      }
    } else if (this.phase === 'dash') {
      if (this.phaseTime >= B.dashTime) { this.phase = 'recover'; this.phaseTime = 0; }
    } else if (this.phase === 'recover') {
      if (this.phaseTime >= B.recoverTime) { this.phase = 'chase'; this.phaseTime = 0; }
    }

    const speed = this.phase === 'chase' ? B.chaseSpeed
      : this.phase === 'dash' ? B.dashSpeed : B.recoverSpeed;
    const ang = this.phase === 'dash' ? this.dashAngle : this.angle;
    this.x += Math.cos(ang) * speed * dt;
    this.y += Math.sin(ang) * speed * dt;
    this.x = Math.max(60, Math.min(WORLD - 60, this.x));
    this.y = Math.max(60, Math.min(WORLD - 60, this.y));

    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= 13) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    while (this.trail.length > 80) this.trail.pop();
  }

  takeHit() {
    if (this.invuln > 0 || !this.alive) return false;
    this.hp -= 1;
    this.invuln = CFG.boss.invuln;
    this.phase = 'recover';
    this.phaseTime = 0;
    if (this.hp <= 0) {
      this.alive = false;
      return true; // killed
    }
    return false;
  }
}

/* Second boss: the Storm Hawk. Unique phase loop — soar (orbit at range),
 * swoop (committed high-speed dive that kills on contact), stun (knocked
 * down after a hit or a finished dive). Same HP/invuln rules as the serpent. */
class HawkBoss {
  constructor(x, y, random = Math.random) {
    const B = CFG.boss;
    this.type = 'storm-hawk';
    this.x = x;
    this.y = y;
    this.angle = random() * Math.PI * 2;
    this.dashAngle = 0;
    this.hp = B.hp;
    this.maxHp = B.hp;
    this.invuln = 0;
    this.phase = 'soar';         // soar -> swoop -> stun
    this.phaseTime = 0;
    this.radius = B.radius * 0.85;
    this.alive = true;
    this.slowTime = 0;
    this.orbitDir = random() < 0.5 ? -1 : 1;
    this.trail = [];
  }

  step(dt, target) {
    if (!this.alive) return;
    const slowed = this.slowTime > 0;
    this.slowTime = Math.max(0, this.slowTime - dt);
    if (slowed) dt *= 0.45;
    this.phaseTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    const B = CFG.boss;
    let speed;
    if (this.phase === 'soar') {
      // Circle the player at a standoff range of ~460px.
      const standoff = Math.atan2(this.y - target.y, this.x - target.x) + 0.9 * this.orbitDir * dt;
      const goalX = target.x + Math.cos(standoff) * 460;
      const goalY = target.y + Math.sin(standoff) * 460;
      const aim = Math.atan2(goalY - this.y, goalX - this.x);
      const diff = Math.atan2(Math.sin(aim - this.angle), Math.cos(aim - this.angle));
      this.angle += Math.max(-3 * dt, Math.min(3 * dt, diff));
      speed = 115;
      if (this.phaseTime >= 4) {
        this.phase = 'swoop';
        this.phaseTime = 0;
        // Commit to the dive with a slight lead on the player's position.
        this.dashAngle = Math.atan2(target.y - this.y, target.x - this.x);
        this.angle = this.dashAngle;
      }
    } else if (this.phase === 'swoop') {
      speed = 420;
      this.angle = this.dashAngle;
      if (this.phaseTime >= 0.85) {
        this.phase = 'stun';
        this.phaseTime = 0;
        speed = 0;
      }
    } else {
      speed = 0; // stun: grounded and vulnerable
      if (this.phaseTime >= 1.5) {
        this.phase = 'soar';
        this.phaseTime = 0;
        this.orbitDir *= -1;
      }
    }

    this.x += Math.cos(this.angle) * speed * dt;
    this.y += Math.sin(this.angle) * speed * dt;
    this.x = Math.max(60, Math.min(WORLD - 60, this.x));
    this.y = Math.max(60, Math.min(WORLD - 60, this.y));
    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= 13) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    while (this.trail.length > 80) this.trail.pop();
  }

  takeHit() {
    if (this.invuln > 0 || !this.alive) return false;
    this.hp -= 1;
    this.invuln = CFG.boss.invuln;
    this.phase = 'stun';        // every hit knocks it out of the sky
    this.phaseTime = 0;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }
}

class AdventureSim {
  constructor(opts = {}) {
    this.seed = opts.seed || 'run';
    this.random = opts.seed !== undefined && opts.seed !== null && String(opts.seed).length
      ? WorldModes.seededRandom(this.seed) : Math.random;
    this.region = Object.prototype.hasOwnProperty.call(WorldModes.MECHANICS, opts.region)
      ? opts.region : 'meadow';
    this.bossAt = Number.isFinite(opts.bossAt) ? opts.bossAt : BOSS_AT_DEFAULT;
    this.bossType = opts.bossType === 'storm-hawk' ? 'storm-hawk' : 'shadow-serpent';
    this.player = {
      id: 'player',
      name: String(opts.name || 'Player').slice(0, 14),
      x: HALF, y: HALF, angle: 0, targetAngle: 0,
      boostInput: false, boostSmooth: 0,
      lengthSegs: CFG.snake.startSegs, peakLength: CFG.snake.startSegs,
      radius: CFG.snake.radius, score: 0, alive: true,
      trail: [], boostDropAcc: 0, spawnGuard: CFG.snake.spawnGuard,
      invulnHit: 0,
    };
    this.rivals = [];
    for (let i = 0; i < RIVAL_COUNT; i++) this.rivals.push(new Rival(i + 1, this.random));
    this.foods = [];
    for (let i = 0; i < 260; i++) this._spawnFood();
    this.items = [];            // {uid, id, x, y}
    this.hazards = HAZARDS;
    this.treasure = null;       // {uid, x, y} chest inside a hazard
    this.puddles = [];          // honey {x, y, r, remaining}
    this.effects = {};          // id -> remaining seconds (player)
    this.slots = [null, null];  // skill inventory, mirrors client two-slot kit
    this.genes = { speed: 0, shield: 0, magnet: 0, efficiency: 0, growth: 0 };
    this.nextEvolveAt = EVOLVE_FIRST_AT;
    this.boss = null;
    this.bossSpawned = false;
    this.tickCount = 0;
    this.elapsed = 0;
    this.itemTimer = 2.5;
    this.treasureTimer = TREASURE_EVERY;
    this.events = [];
    this.ended = false;

    // Run counters -> same names as the client run summary.
    this.counters = {
      itemsCollected: 0, itemsUsed: 0, evolutions: 0, bossKills: 0,
      rivalKills: 0, lootCoins: 0, bonusXp: 0, bossScore: 0, kills: 0,
    };

    // Initial pickups, mirroring the client's opening layout.
    this._put('mushroom', HALF + 180, HALF + 5);
    this._put(rollItem(true, this.random), HALF + 320, HALF - 95);
    this._spawnChest();
  }

  /* ---------------- inputs (all a client may send) ---------------- */
  setInput(angle, boost) {
    if (!this.player.alive || this.ended) return;
    if (typeof angle === 'number' && Number.isFinite(angle)) this.player.targetAngle = angle;
    this.player.boostInput = !!boost;
  }

  /* Activate a carried skill in slot 0/1. Consumes the item server-side. */
  useSkill(slot) {
    if (!this.player.alive || this.ended) return false;
    const index = Number(slot);
    if (index !== 0 && index !== 1) return false;
    const id = this.slots[index];
    if (!id) return false;
    const def = ITEM_BY_ID.get(id);
    if (!def || def.type !== 'skill') return false;
    this.slots[index] = null;
    this.counters.itemsUsed++;
    this._activate(id, def);
    this.events.push({ type: 'skill', id, at: this.elapsed });
    return true;
  }

  /* Gene Evolution choice: validated against score gate and level caps. */
  evolve(choice) {
    if (!this.player.alive || this.ended) return false;
    const E = CFG.evolution;
    if (this.player.score < this.nextEvolveAt) return false;
    const caps = { speed: E.speedMax, shield: E.shieldMax, magnet: E.magnetMax, efficiency: E.efficiencyMax, growth: 99 };
    if (!(choice in caps)) return false;
    if (this.genes[choice] >= caps[choice]) return false;
    this.genes[choice]++;
    this.counters.evolutions++;
    if (choice === 'growth') this._grow(E.growthSegs);
    this.nextEvolveAt += EVOLVE_STEP;
    this.events.push({ type: 'evolve', choice, level: this.genes[choice], at: this.elapsed });
    return true;
  }

  /* ---------------- simulation ---------------- */
  tick(dt) {
    if (this.ended || !this.player.alive) return;
    this.tickCount++;
    this.elapsed += dt;
    const p = this.player;
    if (this.region === 'abyss') {
      const gust = WorldModes.wind(this.region, this.seed, this.elapsed);
      for (const snake of [p, ...this.rivals]) {
        if (!snake.alive) continue;
        snake.x += gust.x * dt;
        snake.y += gust.y * dt;
      }
    }

    // effect expiry
    for (const [id, remaining] of Object.entries(this.effects)) {
      const left = remaining - dt;
      if (left <= 0) delete this.effects[id];
      else this.effects[id] = left;
    }

    this._rivalAI(dt);
    this._stepPlayer(dt);

    // magnet pulls food toward the player
    if (this.effects.magnet) {
      const range = 260;
      for (const f of this.foods) {
        const d = Math.hypot(f.x - p.x, f.y - p.y);
        if (d < range && d > 1) {
          const pull = 320 * dt;
          f.x += ((p.x - f.x) / d) * pull;
          f.y += ((p.y - f.y) / d) * pull;
        }
      }
    }

    this._eat();
    this._spawnItems(dt);
    this._pickupItems();
    this._stepBoss(dt);
    this._collide();

    while (this.foods.length < 260) this._spawnFood();
  }

  _stepPlayer(dt) {
    const p = this.player;
    const S = CFG.snake;
    let diff = Math.atan2(Math.sin(p.targetAngle - p.angle), Math.cos(p.targetAngle - p.angle));
    let turnRate = S.turnRate;
    if (this.effects.giant) turnRate *= 0.75;
    if (this.effects.mini) turnRate *= 1.3;
    if (this.genes.speed) turnRate *= 1; // genes never alter turn rate
    const maxTurn = turnRate * dt;
    p.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));

    let speedMul = 1;
    if (this.effects.boots) speedMul *= 1.4;
    if (this.effects.comet) speedMul *= 1.8;
    // Slow-zone hazard (wings ignore it)
    if (!this.effects.wings) {
      for (const zone of this.hazards) {
        if (Math.hypot(p.x - zone.x, p.y - zone.y) < zone.r) { speedMul *= 0.55; break; }
      }
    }
    const speedBase = S.speedBase * (1 + CFG.evolution.speedPerLevel * this.genes.speed) * speedMul;

    const target = p.boostInput && p.lengthSegs > S.minBoostSegs + 2 ? 1 : 0;
    p.boostSmooth += (target - p.boostSmooth) * Math.min(1, dt * S.boostEase);
    let speed = speedBase * (1 + (S.boostSpeedMul - 1) * p.boostSmooth);
    if (p.boostSmooth > 0.02) {
      const efficiency = Math.pow(S.boostCostEfficiency, this.genes.efficiency);
      const cheap = this.effects.evolution ? 0.5 : 1;
      const cost = S.boostCostPerSec * dt * p.boostSmooth * efficiency * cheap;
      p.lengthSegs = Math.max(S.minBoostSegs, p.lengthSegs - cost);
      p.boostDropAcc += cost;
    }

    p.x += Math.cos(p.angle) * speed * dt;
    p.y += Math.sin(p.angle) * speed * dt;

    const head = p.trail[0];
    if (!head || Math.hypot(p.x - head.x, p.y - head.y) >= S.spacing) {
      p.trail.unshift({ x: p.x, y: p.y });
    }
    const maxPts = Math.ceil(p.lengthSegs) + 2;
    while (p.trail.length > maxPts) p.trail.pop();
    p.spawnGuard = Math.max(0, p.spawnGuard - dt);
    p.invulnHit = Math.max(0, p.invulnHit - dt);
    p.peakLength = Math.max(p.peakLength, p.lengthSegs);

    // honey puddle follows the player while active
    if (this.effects.honey && (!this._honeyAnchor || Math.hypot(p.x - this._honeyAnchor.x, p.y - this._honeyAnchor.y) > 40)) {
      this._honeyAnchor = { x: p.x, y: p.y };
      this.puddles.push({ x: p.x, y: p.y, r: 70, remaining: 10 });
    }
    for (const puddle of this.puddles) puddle.remaining -= dt;
    this.puddles = this.puddles.filter((puddle) => puddle.remaining > 0);

    // boost orb drops (score crumbs, mirrors client)
    if (p.boostDropAcc >= CFG.snake.boostDropEvery) {
      p.boostDropAcc = 0;
      const tail = p.trail[Math.max(0, p.trail.length - 1)] || p;
      const d = CFG.food.boostDrop;
      this.foods.push({ x: tail.x, y: tail.y, r: d.r, value: d.value, score: d.score, glow: 4 });
    }
  }

  _rivalAI(dt) {
    for (const rival of this.rivals) {
      if (!rival.alive) {
        rival.respawn -= dt;
        if (rival.respawn <= 0) {
          const a = this.random() * Math.PI * 2;
          const r = 600 + this.random() * 1000;
          rival.x = Math.max(150, Math.min(WORLD - 150, HALF + Math.cos(a) * r));
          rival.y = Math.max(150, Math.min(WORLD - 150, HALF + Math.sin(a) * r));
          rival.angle = this.random() * Math.PI * 2;
          rival.trail = [];
          rival.lengthSegs = 22 + this.random() * 14;
          rival.alive = true;
          rival.slowTime = 0;
        }
        continue;
      }
      rival.slowTime = Math.max(0, rival.slowTime - dt);
      rival.think -= dt;
      if (rival.think <= 0) {
        rival.think = 0.4 + this.random() * 0.6;
        let best = null;
        let bestD = 700 * 700;
        for (const f of this.foods) {
          const d = (f.x - rival.x) ** 2 + (f.y - rival.y) ** 2;
          if (d < bestD) { bestD = d; best = f; }
        }
        let target = best ? Math.atan2(best.y - rival.y, best.x - rival.x)
          : rival.angle + (this.random() - 0.5);
        const margin = 300;
        if (rival.x < margin) target = 0;
        else if (rival.x > WORLD - margin) target = Math.PI;
        if (rival.y < margin) target = Math.PI / 2;
        else if (rival.y > WORLD - margin) target = -Math.PI / 2;
        rival.angle = target;
      }
      let speed = CFG.snake.speedBase * 0.92;
      if (rival.slowTime > 0) speed *= 0.45;
      rival.x += Math.cos(rival.angle) * speed * dt;
      rival.y += Math.sin(rival.angle) * speed * dt;
      const head = rival.trail[0];
      if (!head || Math.hypot(rival.x - head.x, rival.y - head.y) >= CFG.snake.spacing) {
        rival.trail.unshift({ x: rival.x, y: rival.y });
      }
      while (rival.trail.length > Math.ceil(rival.lengthSegs) + 2) rival.trail.pop();
    }
  }

  _spawnFood() {
    const F = CFG.food;
    const big = this.random() < F.bigChance;
    const spec = big ? F.big : F.small;
    this.foods.push({
      x: 60 + this.random() * (WORLD - 120),
      y: 60 + this.random() * (WORLD - 120),
      r: spec.r, value: spec.value, score: spec.score,
      glow: Math.floor(this.random() * 12),
    });
  }

  _eat() {
    const p = this.player;
    const pr = p.radius + 26;
    const pr2 = pr * pr;
    const lucky = this.effects.lucky ? 2 : 1;
    const prism = this.effects.prism ? 2 : 1;
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      const dx = f.x - p.x;
      const dy = f.y - p.y;
      if (dx * dx + dy * dy < pr2) {
        this.foods.splice(i, 1);
        this._grow(f.value * lucky);
        p.score += f.score * prism;
      }
    }
    // rivals eat too (keeps the world alive, no score credit)
    for (const rival of this.rivals) {
      if (!rival.alive) continue;
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        if ((f.x - rival.x) ** 2 + (f.y - rival.y) ** 2 < (rival.radius + 24) ** 2) {
          this.foods.splice(i, 1);
          rival.lengthSegs = Math.min(CFG.snake.maxSegs, rival.lengthSegs + f.value);
          break;
        }
      }
    }
  }

  _grow(v) {
    const p = this.player;
    p.lengthSegs = Math.min(CFG.snake.maxSegs, p.lengthSegs + v);
    p.peakLength = Math.max(p.peakLength, p.lengthSegs);
  }

  _put(id, x, y) {
    this.items.push({ uid: `i${this.items.length}-${this.random().toString(36).slice(2, 7)}`, id, x, y });
  }

  _spawnChest() {
    const zone = this.hazards[Math.floor(this.random() * this.hazards.length)];
    const angle = this.random() * Math.PI * 2;
    const radius = zone.r * 0.55;
    this.treasure = {
      uid: `chest-${Date.now().toString(36)}`,
      x: zone.x + Math.cos(angle) * radius,
      y: zone.y + Math.sin(angle) * radius,
    };
  }

  _spawnItems(dt) {
    this.itemTimer -= dt;
    if (this.itemTimer <= 0) {
      this.itemTimer = ITEM_SPAWN_EVERY;
      if (this.items.length < 10) {
        this._put(rollItem(false, this.random), 120 + this.random() * (WORLD - 240), 120 + this.random() * (WORLD - 240));
      }
    }
    this.treasureTimer -= dt;
    if (this.treasureTimer <= 0 && !this.treasure) {
      this.treasureTimer = TREASURE_EVERY;
      this._spawnChest();
    }
  }

  _pickupItems() {
    const p = this.player;
    const reach = p.radius + 26;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (Math.hypot(item.x - p.x, item.y - p.y) < reach) {
        this.items.splice(i, 1);
        this._collect(item.id);
      }
    }
    if (this.treasure && Math.hypot(this.treasure.x - p.x, this.treasure.y - p.y) < reach) {
      this.treasure = null;
      this.treasureTimer = TREASURE_EVERY;
      // Treasure: coins + a free skill directly into a slot.
      this.counters.lootCoins += 15;
      this._give(rollItem(true, this.random));
      this.events.push({ type: 'treasure', at: this.elapsed });
    }
  }

  _collect(id) {
    const def = ITEM_BY_ID.get(id);
    if (!def) return;
    this.counters.itemsCollected++;
    if (def.type === 'skill') {
      if (!this._give(id)) return; // slots full: item is lost, mirrors client
      this.events.push({ type: 'pickup', id, at: this.elapsed });
      return;
    }
    // instant effects
    if (id === 'mushroom') this._grow(15);
    else if (id === 'coin') this.counters.lootCoins += 5;
    else if (id === 'crystal') { this._grow(12); this.player.score += 60; this.counters.bonusXp += 15; }
    else if (id === 'lucky') this.effects.lucky = def.duration;
    this.events.push({ type: 'pickup', id, at: this.elapsed });
  }

  _give(id) {
    const index = this.slots.findIndex((slot) => slot === null);
    if (index === -1) return false;
    this.slots[index] = id;
    return true;
  }

  /* Server-side effect activation for carried skills. */
  _activate(id, def) {
    const p = this.player;
    switch (id) {
      case 'seed':
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          this.foods.push({
            x: Math.max(60, Math.min(WORLD - 60, p.x + Math.cos(a) * 120)),
            y: Math.max(60, Math.min(WORLD - 60, p.y + Math.sin(a) * 120)),
            r: CFG.food.small.r, value: CFG.food.small.value, score: CFG.food.small.score, glow: 8,
          });
        }
        break;
      case 'gust':
        for (const rival of this.rivals) {
          if (!rival.alive) continue;
          const d = Math.hypot(rival.x - p.x, rival.y - p.y);
          if (d < 320 && d > 1) {
            rival.x += ((rival.x - p.x) / d) * 140;
            rival.y += ((rival.y - p.y) / d) * 140;
            rival.slowTime = Math.max(rival.slowTime, 1.2);
          }
        }
        if (this.boss && this.boss.alive) this.boss.slowTime = Math.max(this.boss.slowTime, 1.5);
        break;
      case 'honey':
        this.effects.honey = def.duration;
        this._honeyAnchor = null;
        break;
      case 'fire':
      case 'ice':
      case 'lightning':
        this.effects[id] = def.duration;
        for (const rival of this.rivals) {
          if (rival.alive && Math.hypot(rival.x - p.x, rival.y - p.y) < 420) rival.slowTime = def.duration;
        }
        if (this.boss && this.boss.alive &&
            Math.hypot(this.boss.x - p.x, this.boss.y - p.y) < 520) {
          this.boss.slowTime = Math.max(this.boss.slowTime, def.duration * 0.8);
        }
        break;
      default:
        if (def.duration > 0) this.effects[id] = def.duration;
        break;
    }
  }

  _stepBoss(dt) {
    const p = this.player;
    if (!this.bossSpawned && p.score >= this.bossAt) {
      this.bossSpawned = true;
      const angle = this.random() * Math.PI * 2;
      const bx = Math.max(300, Math.min(WORLD - 300, p.x + Math.cos(angle) * 900));
      const by = Math.max(300, Math.min(WORLD - 300, p.y + Math.sin(angle) * 900));
      this.boss = this.bossType === 'storm-hawk' ? new HawkBoss(bx, by, this.random) : new Boss(bx, by);
      this.events.push({ type: 'boss_spawn', at: this.elapsed, boss: this.bossType });
    }
    if (!this.boss || !this.boss.alive) return;

    // fire/ice/lightning debuff also ticks the boss slow timer
    if (this.effects.fire || this.effects.ice || this.effects.lightning) {
      this.boss.slowTime = Math.max(this.boss.slowTime, 0.1);
    }
    for (const puddle of this.puddles) {
      if (Math.hypot(puddle.x - this.boss.x, puddle.y - this.boss.y) < puddle.r + this.boss.radius) {
        this.boss.slowTime = Math.max(this.boss.slowTime, 0.2);
      }
    }
    this.boss.step(dt, p);

    const dist = Math.hypot(this.boss.x - p.x, this.boss.y - p.y);
    const hawkStrike = this.boss.type === 'storm-hawk' && this.boss.phase === 'swoop';

    // A Storm Hawk dive is lethal on contact (unless shielded/evolution).
    if (hawkStrike && dist < this.boss.radius + p.radius &&
        p.alive && p.invulnHit <= 0 && p.spawnGuard <= 0) {
      if (this.effects.evolution) {
        p.invulnHit = 1;
      } else if (this.effects.shield) {
        delete this.effects.shield;
        p.invulnHit = 1.2;
        this.events.push({ type: 'shield_block', at: this.elapsed });
      } else {
        this._die('boss');
      }
    }

    // Boss head into the player's body: the boss takes the hit (core loop).
    if (!hawkStrike && dist < this.boss.radius + p.radius && p.spawnGuard <= 0) {
      if (this.effects.evolution || this.effects.shield) {
        // Contact protection: consume shield, boss is knocked to recover.
        if (this.effects.shield) delete this.effects.shield;
        this.boss.takeHit();
        this.events.push({ type: 'boss_block', at: this.elapsed });
      } else {
        const killed = this.boss.takeHit();
        if (killed) this._bossDefeated();
        else this.events.push({ type: 'boss_hit', hp: this.boss.hp, at: this.elapsed });
      }
      // knock the player away from the boss (boss may already be defeated)
      if (this.boss) {
        const push = Math.atan2(p.y - this.boss.y, p.x - this.boss.x);
        p.x += Math.cos(push) * 60;
        p.y += Math.sin(push) * 60;
      }
    }

    // Boss body crossing the player: player dies unless protected.
    if (this.boss && this.boss.alive && p.alive && p.invulnHit <= 0 && p.spawnGuard <= 0 &&
        this.boss.phase === 'dash') {
      for (let i = 6; i < this.boss.trail.length; i += 4) {
        const point = this.boss.trail[i];
        if (Math.hypot(point.x - p.x, point.y - p.y) < p.radius + this.boss.radius * 0.7) {
          if (this.effects.evolution) {
            p.invulnHit = 1;
            break;
          }
          if (this.effects.shield) {
            delete this.effects.shield;
            p.invulnHit = 1.2;
            this.events.push({ type: 'shield_block', at: this.elapsed });
            break;
          }
          this._die('boss');
          break;
        }
      }
    }
  }

  _bossDefeated() {
    this.counters.bossKills++;
    this.counters.bossScore += CFG.boss.scoreReward;
    this.player.score += CFG.boss.scoreReward;
    const D = CFG.food.bossDrop;
    for (let i = 0; i < CFG.food.bossDropCount; i++) {
      const a = this.random() * Math.PI * 2;
      const r = 40 + this.random() * 160;
      this.foods.push({
        x: Math.max(60, Math.min(WORLD - 60, this.boss.x + Math.cos(a) * r)),
        y: Math.max(60, Math.min(WORLD - 60, this.boss.y + Math.sin(a) * r)),
        r: D.r, value: D.value, score: D.score, glow: 10,
      });
    }
    this.boss = null;
    this.events.push({ type: 'boss_defeat', at: this.elapsed });
  }

  _collide() {
    const p = this.player;
    if (!p.alive) return;

    // Walls use the same regional geometry as the solo client replay.
    const wall = WorldModes.bounds(this.region, this.elapsed, WORLD) ||
      { minX: 30, minY: 30, maxX: WORLD - 30, maxY: WORLD - 30 };
    if (p.x < wall.minX || p.y < wall.minY || p.x > wall.maxX || p.y > wall.maxY) {
      this._die('wall');
      return;
    }

    const ghost = this.effects.ghost || this.effects.evolution;

    // head-on with rivals
    for (const rival of this.rivals) {
      if (!rival.alive || p.spawnGuard > 0) continue;
      if (Math.hypot(rival.x - p.x, rival.y - p.y) < rival.radius + p.radius) {
        if (ghost) continue;
        if (this.effects.shield) {
          delete this.effects.shield;
          p.invulnHit = 1.2;
          this.events.push({ type: 'shield_block', at: this.elapsed });
          continue;
        }
        this._die('rival');
        return;
      }
    }

    // head into rival bodies
    if (!ghost) {
      outer: for (const rival of this.rivals) {
        if (!rival.alive) continue;
        for (let j = 5; j < rival.trail.length; j += 3) {
          const point = rival.trail[j];
          if (Math.hypot(point.x - p.x, point.y - p.y) < p.radius + rival.radius * 0.72) {
            if (this.effects.shield) {
              delete this.effects.shield;
              p.invulnHit = 1.2;
              this.events.push({ type: 'shield_block', at: this.elapsed });
              break outer;
            }
            this._die('rival');
            return;
          }
        }
      }
    }

    // rival head into the player's body: rival dies (player gets the KO)
    if (!ghost) {
      for (const rival of this.rivals) {
        if (!rival.alive || p.spawnGuard > 0) continue;
        for (let j = 5; j < p.trail.length; j += 3) {
          const point = p.trail[j];
          if (Math.hypot(point.x - rival.x, point.y - rival.y) < rival.radius + p.radius * 0.72) {
            rival.alive = false;
            rival.respawn = CFG.bots.respawnDelay;
            this.counters.rivalKills++;
            this.counters.kills++;
            p.score += CFG.economy.killScore;
            this.events.push({ type: 'ko', id: rival.id, at: this.elapsed });
            break;
          }
        }
      }
    }
  }

  _die(reason) {
    const p = this.player;
    if (!p.alive) return;
    p.alive = false;
    this.ended = true;
    this.events.push({ type: 'end', reason, summary: this.summary() });
  }

  /* ---------------- results ---------------- */
  summary() {
    const p = this.player;
    return {
      score: Math.floor(p.score),
      kills: this.counters.kills,
      rivalKills: this.counters.rivalKills,
      time: Math.floor(this.elapsed),
      length: Math.floor(p.lengthSegs),
      peakLength: Math.floor(Math.max(p.peakLength || 0, p.lengthSegs)),
      evolutions: this.counters.evolutions,
      bossKills: this.counters.bossKills,
      bossScore: this.counters.bossScore,
      lootCoins: this.counters.lootCoins,
      bonusXp: this.counters.bonusXp,
      itemsCollected: this.counters.itemsCollected,
      itemsUsed: this.counters.itemsUsed,
      mode: 'solo',
      region: this.region,
      worldSeed: this.seed,
      trusted: true,   // produced by the authoritative simulation
    };
  }

  /* ---------------- snapshots ---------------- */
  snapshot() {
    const p = this.player;
    return {
      t: Date.now(),
      tick: this.tickCount,
      player: {
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        a: Math.round(p.angle * 1000) / 1000,
        len: Math.round(p.lengthSegs),
        score: Math.floor(p.score),
        alive: p.alive,
        boost: p.boostSmooth > 0.35 ? 1 : 0,
        radius: Math.round(p.radius * 100) / 100,
        effects: Object.fromEntries(Object.entries(this.effects).map(([id, left]) => [id, Math.round(left * 10) / 10])),
        slots: this.slots.slice(),
        genes: { ...this.genes },
        nextEvolveAt: this.nextEvolveAt,
        pts: sampleTrail(p.trail, 18),
      },
      rivals: this.rivals.filter((r) => r.alive).map((r) => ({
        id: r.id, name: r.name,
        x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10,
        a: Math.round(r.angle * 1000) / 1000,
        len: Math.round(r.lengthSegs),
        pts: sampleTrail(r.trail, 10),
      })),
      food: flatFoods(this.foods),
      items: this.items.map((item) => ({ id: item.id, x: Math.round(item.x), y: Math.round(item.y) })),
      treasure: this.treasure ? { x: Math.round(this.treasure.x), y: Math.round(this.treasure.y) } : null,
      hazards: this.hazards.map((zone) => ({ x: zone.x, y: zone.y, r: zone.r })),
      puddles: this.puddles.map((puddle) => ({ x: Math.round(puddle.x), y: Math.round(puddle.y), r: puddle.r })),
      boss: this.boss && this.boss.alive ? {
        type: this.boss.type,
        x: Math.round(this.boss.x * 10) / 10,
        y: Math.round(this.boss.y * 10) / 10,
        a: Math.round(this.boss.angle * 1000) / 1000,
        hp: this.boss.hp, maxHp: this.boss.maxHp,
        phase: this.boss.phase,
        pts: sampleTrail(this.boss.trail, 12),
      } : null,
    };
  }

  drainEvents() {
    const out = this.events.slice();
    this.events.length = 0;
    return out;
  }

  /* ---------------- test/debug hooks (not exposed on the wire) ---------------- */
  get debug() {
    return {
      spawnItemAt: (id, x, y) => this._put(id, x, y),
      setPlayerPos: (x, y) => { this.player.x = x; this.player.y = y; },
      setScore: (score) => { this.player.score = score; },
      forceBoss: () => {
        this.bossSpawned = true;
        this.boss = this.bossType === 'storm-hawk'
          ? new HawkBoss(this.player.x + 400, this.player.y, this.random)
          : new Boss(this.player.x + 400, this.player.y);
      },
      giveSkill: (id) => this._give(id),
      grantEffect: (id, seconds) => { this.effects[id] = seconds; },
      inHazard: () => this.hazards.some((zone) =>
        Math.hypot(this.player.x - zone.x, this.player.y - zone.y) < zone.r),
    };
  }
}

function sampleTrail(trail, n) {
  const out = [];
  if (!trail.length) return out;
  for (let i = 0; i < n; i++) {
    const idx = Math.round((i / (n - 1)) * (trail.length - 1));
    const point = trail[Math.min(idx, trail.length - 1)];
    out.push(Math.round(point.x * 10) / 10, Math.round(point.y * 10) / 10);
  }
  return out;
}

function flatFoods(foods) {
  const out = [];
  for (const food of foods) {
    out.push(Math.round(food.x), Math.round(food.y), food.r, food.glow || 0);
  }
  return out;
}

module.exports = { AdventureSim, ITEMS, HAZARDS, WORLD };
