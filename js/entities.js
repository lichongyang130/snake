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

    this.trail = [];            // body path points (head first)
    this.spacing = 9;           // distance between path points
    this.lengthSegs = opts.lengthSegs || 24;
    this.radius = opts.radius || 13;

    this.speedBase = opts.speedBase || 148;
    this.turnRate = opts.turnRate || 3.4;
    this.alive = true;
    this.score = 0;
    this.kills = 0;

    this.boosting = false;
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
    this.spawnGuard = 1.2;
  }

  get maxSpeed() { return this.speedBase * (1 + this.up.speed * 0.10); }

  pickupRadius() { return (this.radius + 26) * (1 + this.up.magnet * 0.35); }

  step(dt, world) {
    if (!this.alive) return;

    // Steer toward target angle with limited turn rate
    let diff = Math.atan2(Math.sin(this.targetAngle - this.angle),
                          Math.cos(this.targetAngle - this.angle));
    const maxTurn = this.turnRate * dt;
    this.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));

    let speed = this.maxSpeed;
    if (this.boosting) {
      speed *= 1.78;
      const cost = 2.2 * Math.pow(0.8, this.up.efficiency);
      this.lengthSegs = Math.max(16, this.lengthSegs - cost * dt);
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

  grow(v) { this.lengthSegs = Math.min(420, this.lengthSegs + v); }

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

function updateBotAI(snake, world, dt, foods, snakes) {
  if (!snake.alive) return;
  snake.think -= dt;

  if (snake.think <= 0) {
    snake.think = 0.35 + Math.random() * 0.75;

    // 1) Seek nearest food cluster
    let best = null, bestD = 620 * 620;
    for (const f of foods) {
      const dx = f.x - snake.x, dy = f.y - snake.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = f; }
    }
    let target = best
      ? Math.atan2(best.y - snake.y, best.x - snake.x)
      : snake.angle + (Math.random() - 0.5) * 1.2;

    // 2) Wall avoidance
    const margin = 260;
    if (snake.x < margin) target = 0;
    else if (snake.x > world.size - margin) target = Math.PI;
    if (snake.y < margin) target = Math.PI / 2;
    else if (snake.y > world.size - margin) target = -Math.PI / 2;

    // 3) Three-probe obstacle avoidance (bodies / boss)
    const probe = 105;
    const dirs = [target - 0.7, target, target + 0.7];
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
    snake.boosting = snake.lengthSegs > 45 && Math.random() < 0.12;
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
        snake.targetAngle = snake.angle + (Math.random() < 0.5 ? 1 : -1) * 1.1;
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
    this.hp = 8;
    this.maxHp = 8;
    this.invuln = 0;
    this.phase = 'chase';        // chase -> warning -> dash -> recover
    this.phaseTime = 0;
    this.trail = [];
    this.radius = 30;
    this.alive = true;
  }

  step(dt, player) {
    if (!this.alive) return;
    this.phaseTime += dt;
    this.invuln = Math.max(0, this.invuln - dt);

    const aim = Math.atan2(player.y - this.y, player.x - this.x);

    if (this.phase === 'chase') {
      this.angle = aim;
      if (this.phaseTime >= 3.4) { this.phase = 'warning'; this.phaseTime = 0; }
    } else if (this.phase === 'warning') {
      this.angle = aim;
      if (this.phaseTime >= 1.05) {
        this.phase = 'dash'; this.phaseTime = 0;
        this.dashAngle = this.angle;
        if (window.AudioSys) AudioSys.boss();
      }
    } else if (this.phase === 'dash') {
      if (this.phaseTime >= 0.75) { this.phase = 'recover'; this.phaseTime = 0; }
    } else if (this.phase === 'recover') {
      if (this.phaseTime >= 1.15) { this.phase = 'chase'; this.phaseTime = 0; }
    }

    const v = this.phase === 'chase' ? 88 : this.phase === 'dash' ? 330 : 12;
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
    this.invuln = 1.4;
    this.phase = 'recover';
    this.phaseTime = 0;
    return true;
  }
}
