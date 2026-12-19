/* ============ Game entities: Snake / Bot AI / Boss ============ */

/* ---------------- Snake ---------------- */
class Snake {
  constructor(x, y, angle, opts = {}) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.targetAngle = angle;
    this.name = opts.name || 'Snake';
    this.skin = opts.skin || 'blue-snake';
    this.color = opts.color || '#4fc9ff';
    this.isPlayer = !!opts.isPlayer;

    const C = GameConfig.snake;
    this.trail = [];            // body path points (head first)
    this.spacing = C.spacing;   // distance between path points
    this.lengthSegs = opts.lengthSegs || C.startSegs;
    this.peakLength = this.lengthSegs;
    this.radius = opts.radius || C.radius;
    this.baseRadius = this.radius;
    this.adventureSpeed = 1;
    this.adventureTurn = 1;
    this.adventureBoostCost = 1;
    this.slowTime = 0;
    this.freezeTime = 0;
    this.growthPulse = 0;
    this.eatFlash = 0;
    this.eatBurst = 0;

    this.speedBase = opts.speedBase || C.speedBase;
    this.turnRate = opts.turnRate || C.turnRate;
    this.alive = true;
    this.score = 0;
    this.kills = 0;

    this.boosting = false;
    this.boostSmooth = 0;       // eased boost factor [0..1]
    this.boostDropAcc = 0;

    // In-run gene upgrades
    this.up = {
      speed: 0,      // +10% move speed per level
      shield: 0,     // shield charges (absorb one hit)
      magnet: 0,     // +35% pickup radius per level
      efficiency: 0, // -20% boost cost per level
    };

    // AI state
    this.think = 0;
    this.aiTarget = null;

    // Spawn protection
    this.spawnGuard = GameConfig.snake.spawnGuard;
  }

  get maxSpeed() {
    return this.speedBase * (1 + this.up.speed * GameConfig.evolution.speedPerLevel);
  }

  pickupRadius() {
    return (this.radius + 26) * (1 + this.up.magnet * GameConfig.evolution.magnetPerLevel);
  }

  step(dt, world) {
    if (!this.alive) return;

    // Temporary effects use simulation time and therefore pause with the game.
    const frozen = this.freezeTime > 0;
    const slowed = this.slowTime > 0;
    this.freezeTime = Math.max(0, this.freezeTime - dt);
    this.slowTime = Math.max(0, this.slowTime - dt);
    this.growthPulse = Math.max(0, this.growthPulse - dt);
    this.eatFlash = Math.max(0, this.eatFlash - dt);
    this.eatBurst = Math.max(0, this.eatBurst - dt);

    // Steer toward target angle with limited turn rate.
    let diff = Math.atan2(Math.sin(this.targetAngle - this.angle),
                          Math.cos(this.targetAngle - this.angle));
    const maxTurn = this.turnRate * this.adventureTurn * (frozen ? 0 : 1) * dt;
    this.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));

    // Eased boost: speed ramps in/out instead of snapping.
    const S = GameConfig.snake;
    const target = this.boosting ? 1 : 0;
    this.boostSmooth += (target - this.boostSmooth) * Math.min(1, dt * S.boostEase);
    let speed = this.maxSpeed * (1 + (S.boostSpeedMul - 1) * this.boostSmooth) * this.adventureSpeed;
    speed *= frozen ? 0 : slowed ? 0.55 : 1;
    if (this.boosting && !frozen) {
      const cost = S.boostCostPerSec * Math.pow(S.boostCostEfficiency, this.up.efficiency) * this.adventureBoostCost;
      this.lengthSegs = Math.max(S.minBoostSegs, this.lengthSegs - cost * dt);
      this.boostDropAcc += cost * dt;
    }

    this.x += Math.cos(this.angle) * speed * dt;
    this.y += Math.sin(this.angle) * speed * dt;

    // Record path points at fixed spacing
    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= this.spacing) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    const maxPts = Math.ceil(this.lengthSegs) + 2;
    while (this.trail.length > maxPts) this.trail.pop();

    this.spawnGuard = Math.max(0, this.spawnGuard - dt);
  }

  grow(v) {
    this.lengthSegs = Math.min(GameConfig.snake.maxSegs, this.lengthSegs + v);
    this.peakLength = Math.max(this.peakLength, this.lengthSegs);
  }

  /* Body segment position (0 = nearest the head) */
  segment(i) {
    return this.trail[Math.min(i, this.trail.length - 1)] || { x: this.x, y: this.y };
  }
}

/* ---------------- Bot AI ---------------- */
const BOT_NAMES = ['Bubbles', 'Flash', 'Mochi', 'Galaxy', 'Meow', 'Lucky',
                   'Gulu', 'Skittles', 'Moon', 'Bean', 'Zephyr', 'Jelly',
                   'SnakeKing', 'Evolution', 'Player007', 'Legend',
                   'zampara', 'Yvonne'];

function updateBotAI(snake, world, dt, foods, snakes, random = Math.random) {
  if (!snake.alive) return;
  snake.think -= dt;

  if (snake.think <= 0) {
    snake.think = 0.35 + random() * 0.75;

    // 1) Seek nearest food cluster
    let best = null, bestD = 620 * 620;
    for (const f of foods) {
      // Optional risk-trail orbs are player-only objectives, not bot food.
      if (f.riskTrailId) continue;
      const dx = f.x - snake.x, dy = f.y - snake.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = f; }
    }
    let target = best
      ? Math.atan2(best.y - snake.y, best.x - snake.x)
      : snake.angle + (random() - 0.5) * 1.2;
    // Nearby treasure is a real contest: bots can approach and claim it too.
    const chest = world.adventure && world.adventure.items.find((item) =>
      item.id === 'chest' && Math.hypot(item.x - snake.x, item.y - snake.y) < 480);
    if (chest) target = Math.atan2(chest.y - snake.y, chest.x - snake.x);

    // 2) Wall avoidance
    const margin = 260;
    if (snake.x < margin) target = 0;
    else if (snake.x > world.size - margin) target = Math.PI;
    if (snake.y < margin) target = Math.PI / 2;
    else if (snake.y > world.size - margin) target = -Math.PI / 2;

    // 3) Three-probe obstacle avoidance (bodies / boss)
    const probe = 105;
    const dirs = [target, target - 0.7, target + 0.7];
    let chosen = target, chosenScore = -Infinity;
    for (const d of dirs) {
      const px = snake.x + Math.cos(d) * probe;
      const py = snake.y + Math.sin(d) * probe;
      let score = 1;
      if (px < 80 || py < 80 || px > world.size - 80 || py > world.size - 80) score -= 3;
      for (const other of snakes) {
        if (other === snake || !other.alive) continue;
        for (let j = 4; j < other.trail.length; j += 5) {
          const p = other.trail[j];
          if (Math.abs(p.x - px) < 42 && Math.abs(p.y - py) < 42) {
            score -= 2.5;
            break;
          }
        }
      }
      if (world.boss) {
        const B = world.boss;
        if (Math.hypot(B.x - px, B.y - py) < 90) score -= 3;
      }
      if (score > chosenScore) { chosenScore = score; chosen = d; }
    }
    snake.targetAngle = chosen;

    // 4) Occasional boost (only when long enough)
    snake.boosting = snake.lengthSegs > 45 && random() < 0.12;
  }

  // Continuous emergency dodge (quick body check ahead)
  const ahead = 58;
  const ax = snake.x + Math.cos(snake.angle) * ahead;
  const ay = snake.y + Math.sin(snake.angle) * ahead;
  for (const other of snakes) {
    if (other === snake || !other.alive) continue;
    for (let j = 4; j < other.trail.length; j += 6) {
      const p = other.trail[j];
      if (Math.hypot(p.x - ax, p.y - ay) < 34) {
        snake.targetAngle = snake.angle + (random() < 0.5 ? 1 : -1) * 1.1;
        snake.boosting = false;
        break;
      }
    }
  }
}

/* ---------------- Boss ---------------- */
class Boss {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.dashAngle = 0;
    const B = GameConfig.boss;
    this.hp = B.hp;
    this.maxHp = B.hp;
    this.invuln = 0;
    this.phase = 'chase';        // chase -> warning -> dash -> recover
    this.phaseTime = 0;
    this.trail = [];
    this.radius = B.radius;
    this.alive = true;
    this.slowTime = 0;
  }

  step(dt, player) {
    if (!this.alive) return;
    const slowed = this.slowTime > 0;
    this.slowTime = Math.max(0, this.slowTime - dt);
    if (slowed) dt *= 0.45;
    this.phaseTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    const aim = Math.atan2(player.y - this.y, player.x - this.x);

    const B = GameConfig.boss;
    if (this.phase === 'chase') {
      this.angle = aim;
      if (this.phaseTime >= B.chaseTime) { this.phase = 'warning'; this.phaseTime = 0; }
    } else if (this.phase === 'warning') {
      this.angle = aim;
      if (this.phaseTime >= B.warningTime) {
        this.phase = 'dash'; this.phaseTime = 0;
        this.dashAngle = this.angle;
        if (window.AudioSys) AudioSys.boss();
        if (window.Effects) Effects.haptic([30, 40, 60]);
      }
    } else if (this.phase === 'dash') {
      if (this.phaseTime >= B.dashTime) { this.phase = 'recover'; this.phaseTime = 0; }
    } else if (this.phase === 'recover') {
      if (this.phaseTime >= B.recoverTime) { this.phase = 'chase'; this.phaseTime = 0; }
    }

    const v = this.phase === 'chase' ? B.chaseSpeed
            : this.phase === 'dash' ? B.dashSpeed : B.recoverSpeed;
    const ang = this.phase === 'dash' ? this.dashAngle : this.angle;
    this.x += Math.cos(ang) * v * dt;
    this.y += Math.sin(ang) * v * dt;

    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= 13) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    while (this.trail.length > 80) this.trail.pop();
  }

  takeHit() {
    if (this.invuln > 0) return false;
    this.hp -= 1;
    this.invuln = GameConfig.boss.invuln;
    this.phase = 'recover';
    this.phaseTime = 0;
    return true;
  }
}

/* ---------------- Boss 2: Storm Hawk ----------------
 * Unique phase loop: soar (orbit the player at range), swoop (a committed
 * dive that kills on contact), stun (knocked down after a hit or a finished
 * dive). Shares the Boss interface (step/takeHit) so the HUD, collisions
 * and the authoritative server sim stay in step. */
class HawkBoss {
  constructor(x, y, random = Math.random) {
    this.x = x;
    this.y = y;
    this.type = 'storm-hawk';
    this.angle = random() * Math.PI * 2;
    this.dashAngle = 0;
    const B = GameConfig.boss;
    this.hp = B.hp;
    this.maxHp = B.hp;
    this.invuln = 0;
    this.phase = 'soar';          // soar -> swoop -> stun
    this.phaseTime = 0;
    this.radius = B.radius * 0.85;
    this.alive = true;
    this.slowTime = 0;
    this.orbitDir = random() < 0.5 ? -1 : 1;
    this.trail = [];
  }

  step(dt, player) {
    if (!this.alive) return;
    const slowed = this.slowTime > 0;
    this.slowTime = Math.max(0, this.slowTime - dt);
    if (slowed) dt *= 0.45;
    this.phaseTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    let speed;
    if (this.phase === 'soar') {
      // Circle the player at a standoff range of ~460px.
      const standoff = Math.atan2(this.y - player.y, this.x - player.x) + 0.9 * this.orbitDir * dt;
      const goalX = player.x + Math.cos(standoff) * 460;
      const goalY = player.y + Math.sin(standoff) * 460;
      const aim = Math.atan2(goalY - this.y, goalX - this.x);
      const diff = Math.atan2(Math.sin(aim - this.angle), Math.cos(aim - this.angle));
      this.angle += Math.max(-3 * dt, Math.min(3 * dt, diff));
      speed = 115;
      if (this.phaseTime >= 4) {
        this.phase = 'swoop';
        this.phaseTime = 0;
        this.dashAngle = Math.atan2(player.y - this.y, player.x - this.x);
        this.angle = this.dashAngle;
        if (window.AudioSys) AudioSys.boss();
        if (window.Effects) Effects.haptic([30, 40, 60]);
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
      speed = 0;
      if (this.phaseTime >= 1.5) {
        this.phase = 'soar';
        this.phaseTime = 0;
        this.orbitDir *= -1;
      }
    }

    this.x += Math.cos(this.angle) * speed * dt;
    this.y += Math.sin(this.angle) * speed * dt;
    this.x = Math.max(60, Math.min(GameConfig.world.size - 60, this.x));
    this.y = Math.max(60, Math.min(GameConfig.world.size - 60, this.y));

    const head = this.trail[0];
    if (!head || Math.hypot(this.x - head.x, this.y - head.y) >= 13) {
      this.trail.unshift({ x: this.x, y: this.y });
    }
    while (this.trail.length > 80) this.trail.pop();
  }

  takeHit() {
    if (this.invuln > 0) return false;
    this.hp -= 1;
    this.invuln = GameConfig.boss.invuln;
    this.phase = 'stun';          // every hit knocks it out of the sky
    this.phaseTime = 0;
    return true;
  }
}
