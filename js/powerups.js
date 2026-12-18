/* ============ Solo Adventure: pickups, two-slot skills and treasure ============
 * Original item artwork and rules. Online rooms remain server-authoritative
 * classic matches; this local system is never applied to online players.
 */
window.AdventureCatalog = [
  { id: 'mushroom', name: 'Growth Mushroom', short: 'GROW', type: 'instant', color: '#ffb95d', weight: 15, duration: 0, desc: 'Instantly grow 15 segments.' },
  { id: 'coin', name: 'Coin', short: 'COIN', type: 'instant', color: '#ffd54e', weight: 13, duration: 0, desc: 'Bank 5 coins immediately on this device.' },
  { id: 'crystal', name: 'Rainbow Crystal', short: 'CRYSTAL', type: 'instant', color: '#d18cff', weight: 4, duration: 0, desc: 'Grow 12, gain 60 score and 15 pass XP when the run ends.' },
  { id: 'lucky', name: 'Lucky Star', short: '2x GROW', type: 'instant', color: '#ffe269', weight: 7, duration: 12, desc: 'Double growth from food for 12 seconds.' },
  { id: 'fire', name: 'Fire Flower', short: 'FIRE', type: 'skill', color: '#ff8c66', weight: 8, duration: 7, desc: 'Launch fireballs for 7 seconds; slow rivals and hit the boss.' },
  { id: 'ice', name: 'Frost Flower', short: 'FROST', type: 'skill', color: '#91e7ff', weight: 6, duration: 2.5, desc: 'Freeze nearby rivals for 2.5 seconds; slow the boss.' },
  { id: 'shield', name: 'Bubble Shield', short: 'SHIELD', type: 'skill', color: '#8ce6ff', weight: 8, duration: 12, desc: 'Block one lethal collision within 12 seconds.' },
  { id: 'lightning', name: 'Lightning', short: 'SPARK', type: 'skill', color: '#ffe45f', weight: 6, duration: 2.5, desc: 'Slow nearby rivals for 2.5 seconds with an electric pulse.' },
  { id: 'boots', name: 'Wind Boots', short: 'WIND', type: 'skill', color: '#7ecbff', weight: 8, duration: 8, desc: 'Move 40% faster for 8 seconds.' },
  { id: 'ghost', name: 'Ghost Fruit', short: 'GHOST', type: 'skill', color: '#cfb8ff', weight: 5, duration: 6, desc: 'Pass through snakes for 6 seconds; your body cannot KO them.' },
  { id: 'magnet', name: 'Magnet Fruit', short: 'MAGNET', type: 'skill', color: '#ff9fa8', weight: 8, duration: 10, desc: 'Pull nearby food toward you for 10 seconds.' },
  { id: 'wings', name: 'Sky Wings', short: 'WINGS', type: 'skill', color: '#ffe9a9', weight: 5, duration: 8, desc: 'Cross slow zones freely for 8 seconds, not walls.' },
  { id: 'giant', name: 'Giant Mushroom', short: 'GIANT', type: 'skill', color: '#d9a0f5', weight: 2, duration: 8, desc: 'Grow wider and shove rivals, but turn more slowly for 8 seconds.' },
  { id: 'evolution', name: 'Evolution Star', short: 'STAR', type: 'skill', color: '#ffe176', weight: 2, duration: 7, desc: 'Golden protection and a low-cost boost for 7 seconds; no contact KOs.' },
  { id: 'prism', name: 'Prism Candy', short: '2x SCORE', type: 'skill', color: '#ffb4d8', weight: 6, duration: 10, desc: 'Double score from food for 10 seconds.' },
  { id: 'mini', name: 'Mini Macaron', short: 'MINI', type: 'skill', color: '#f5a5ca', weight: 6, duration: 8, desc: 'Shrink your collision radius and turn faster for 8 seconds.' },
  { id: 'honey', name: 'Honey Jar', short: 'HONEY', type: 'skill', color: '#ffc754', weight: 6, duration: 10, desc: 'Leave a honey puddle that slows rivals and the boss for 10 seconds.' },
  { id: 'gust', name: 'Gust Fan', short: 'GUST', type: 'skill', color: '#a6e9ed', weight: 6, duration: 0, desc: 'Push nearby rivals away and briefly slow the boss.' },
  { id: 'seed', name: 'Garden Seeds', short: 'SEEDS', type: 'skill', color: '#b7e593', weight: 6, duration: 0, desc: 'Plant a circle of 8 tasty food orbs nearby.' },
  { id: 'comet', name: 'Comet Pepper', short: 'COMET', type: 'skill', color: '#ff987b', weight: 5, duration: 2, desc: 'Dash at 80% extra speed for 2 seconds; walls still hurt.' },
];

window.AdventureItem = (id) => AdventureCatalog.find((item) => item.id === id) || null;
window.AdventureSupplies = [
  { id: 'shield', price: 45 },
  { id: 'magnet', price: 40 },
  { id: 'boots', price: 40 },
];

class AdventurePowerups {
  constructor(game, supplies = []) {
    this.game = game;
    this.slots = [null, null];
    supplies.filter((id) => AdventureItem(id) && AdventureItem(id).type === 'skill').slice(0, 2)
      .forEach((id, index) => { this.slots[index] = id; });
    this.effects = {};
    this.items = [];
    this.projectiles = [];
    this.puddles = [];
    this.coins = 0;
    this.bonusXp = 0;
    this.itemsCollected = 0;
    this.itemsUsed = 0;
    this.sizeFactor = 1;
    this.fireTimer = 0;
    this.spawnTimer = game.challenge && game.challenge.id === 'treasure' ? 2.5 : 5;
    this.chestTimer = 25;
    this._fullNoticeAt = -100;
    const c = game.world.size / 2;
    // Treasure sits in a clearly marked slow zone, so wings have a real use.
    this.hazards = [
      { x: c + 540, y: c - 300, r: 155 },
      { x: c - 600, y: c + 440, r: 165 },
      { x: c + 520, y: c + 680, r: 150 },
    ];
    this._put('mushroom', c + 180, c + 5, 45);
    this._put(this._roll(true), c + 320, c - 95, 40);
    for (let i = 0; i < 3; i++) this.spawnRandom();
    this._spawnChest();
  }

  has(id) { return !!this.effects[id] && this.effects[id].remaining > 0; }
  _roll(skillOnly = false) {
    const list = AdventureCatalog.filter((item) => !skillOnly || item.type === 'skill');
    let choice = Math.random() * list.reduce((sum, item) => sum + item.weight, 0);
    for (const item of list) {
      choice -= item.weight;
      if (choice <= 0) return item.id;
    }
    return list[list.length - 1].id;
  }

  _put(id, x, y, life = 36) {
    const margin = 100, size = this.game.world.size;
    this.items.push({ id, x: Math.max(margin, Math.min(size - margin, x)),
      y: Math.max(margin, Math.min(size - margin, y)), life, phase: Math.random() * Math.PI * 2 });
  }

  spawnRandom() {
    if (this.items.filter((item) => item.id !== 'chest').length >= 9) return;
    const p = this.game.player;
    const angle = p.angle + (Math.random() - 0.5) * 2.8;
    const distance = 280 + Math.random() * 650;
    this._put(this._roll(), p.x + Math.cos(angle) * distance, p.y + Math.sin(angle) * distance);
  }

  _spawnChest() {
    if (this.items.some((item) => item.id === 'chest')) return;
    const zone = this.hazards[Math.floor(Math.random() * this.hazards.length)];
    this._put('chest', zone.x, zone.y, 45);
  }

  _effect(id) {
    const item = AdventureItem(id);
    if (!item || !item.duration) return;
    this.effects[id] = { remaining: item.duration, duration: item.duration };
  }

  _feedback(item, message, stored = false) {
    const p = this.game.player;
    const giant = !stored && item.id === 'giant';
    const grow = item.id === 'mushroom';
    const big = giant || grow;
    const label = stored ? `${item.short} READY` : giant ? 'GIANT MODE!' : grow ? '+15 GROW!' : item.short;
    p.pickupFx = { id: item.id, color: item.color, at: this.game.elapsed, big };
    Effects.ring(p.x, p.y, item.color, big ? 142 : 84, 0.58);
    Effects.spark(p.x, p.y, item.color, big ? 22 : 10, big ? 260 : 165);
    Effects.text(p.x, p.y - 66, label, big ? '#fff39a' : item.color, big ? 31 : 21);
    if (big) {
      Effects.ring(p.x, p.y, '#fffaca', 84, 0.35);
      if (!this.game.lowQuality && !this.game.reduceMotion) Effects.addShake(giant ? 5 : 2);
      if (giant) p.growthPulse = 0.7;
    }
    if (window.AudioSys) {
      if (big) AudioSys.transformCue?.(giant);
      else AudioSys.coin();
    }
    Effects.haptic(giant ? [24, 36, 32] : 18);
    if (this.game.hooks.toast) this.game.hooks.toast(message || item.name);
  }

  _collected(item) {
    this.itemsCollected++;
    if (this.game.recordRunObjective) this.game.recordRunObjective('collect', 1);
    if (this.game.hooks.onItem) this.game.hooks.onItem(item.id, 'collect', item.type === 'instant');
    if (window.Quests) Quests.event('collect', 1);
    if (window.Analytics) Analytics.track('item_collect', { item: item.id });
  }

  collect(id) {
    const item = AdventureItem(id);
    const p = this.game.player;
    if (!item || !p.alive) return false;
    if (item.type === 'skill') {
      const index = this.slots.indexOf(null);
      if (index < 0) {
        if (this.game.elapsed - this._fullNoticeAt > 2) {
          this._fullNoticeAt = this.game.elapsed;
          if (this.game.hooks.toast) this.game.hooks.toast('Both skill slots are full - use one first');
        }
        return false;
      }
      this.slots[index] = id;
      this._collected(item);
      this._feedback(item, `${item.name} stored in slot ${index + 1}`, true);
      return true;
    }
    if (id === 'mushroom') {
      p.grow(15);
      p.growthPulse = 0.7;
      this._feedback(item, 'Growth Mushroom +15 length');
    } else if (id === 'coin') {
      this.coins += 5;
      if (this.game.hooks.onCoinPickup) this.game.hooks.onCoinPickup(5);
      this._feedback(item, '+5 coins banked');
    } else if (id === 'crystal') {
      p.grow(12);
      p.score += 60;
      p.growthPulse = 0.7;
      this.bonusXp += 15;
      this._feedback(item, 'Rainbow Crystal +15 pass XP on finish');
    } else if (id === 'lucky') {
      this._effect(id);
      this._feedback(item, 'Lucky Star - double food growth!');
    }
    this._collected(item);
    return true;
  }

  use(index) {
    const g = this.game, p = g.player;
    if (!g.running || g.paused || !p || !p.alive || (index !== 0 && index !== 1)) return false;
    const id = this.slots[index];
    const item = AdventureItem(id);
    if (!item) return false;
    this.slots[index] = null;
    this.itemsUsed++;
    if (g.recordRunObjective) g.recordRunObjective('use', 1);
    // Opposite size transformations replace one another instead of stacking.
    if (id === 'mini') delete this.effects.giant;
    if (id === 'giant') delete this.effects.mini;
    this._effect(id);
    if (id === 'fire') this.fireTimer = 0;
    if (id === 'ice' || id === 'lightning') this._pulse(id);
    if (id === 'honey') this._dropHoney();
    if (id === 'gust') this._gust();
    if (id === 'seed') this._plantSeeds();
    if (g.hooks.onItem) g.hooks.onItem(id, 'use', false);
    if (window.Quests) Quests.event('skill', 1);
    if (window.Analytics) Analytics.track('item_use', { item: id });
    this._feedback(item, `${item.name} activated!`);
    return true;
  }

  _dropHoney() {
    const p = this.game.player, size = this.game.world.size;
    this.puddles.push({ x: Math.max(50, Math.min(size - 50, p.x - Math.cos(p.angle) * 70)),
      y: Math.max(50, Math.min(size - 50, p.y - Math.sin(p.angle) * 70)), r: 120, life: 10 });
    if (this.puddles.length > 6) this.puddles.shift();
  }

  _gust() {
    const g = this.game, p = g.player, radius = 250;
    for (const rival of g.snakes) {
      if (!rival.isPlayer && rival.alive && Math.hypot(rival.x - p.x, rival.y - p.y) < radius) this.shove(rival, 115);
    }
    if (g.boss && g.boss.alive && Math.hypot(g.boss.x - p.x, g.boss.y - p.y) < radius + g.boss.radius) {
      g.boss.slowTime = Math.max(g.boss.slowTime || 0, 2);
    }
    Effects.ring(p.x, p.y, '#b6f3ed', radius);
  }

  _plantSeeds() {
    const g = this.game, p = g.player, size = g.world.size;
    for (let i = 0; i < 8; i++) {
      const angle = p.angle + i * Math.PI / 4;
      g.foods.push({ x: Math.max(40, Math.min(size - 40, p.x + Math.cos(angle) * 85)),
        y: Math.max(40, Math.min(size - 40, p.y + Math.sin(angle) * 85)),
        r: 6, value: 1.4, score: 12, glow: i % Sprites.foodGlows.length, phase: angle });
    }
  }

  _pulse(id) {
    const g = this.game, p = g.player;
    const radius = id === 'ice' ? 245 : 280;
    for (const s of g.snakes) {
      if (s.isPlayer || !s.alive || Math.hypot(s.x - p.x, s.y - p.y) > radius) continue;
      if (id === 'ice') s.freezeTime = Math.max(s.freezeTime || 0, 2.5);
      else s.slowTime = Math.max(s.slowTime || 0, 2.5);
      Effects.spark(s.x, s.y, id === 'ice' ? '#c4f7ff' : '#ffe767', 5, 110);
    }
    if (g.boss && g.boss.alive && Math.hypot(g.boss.x - p.x, g.boss.y - p.y) < radius + g.boss.radius) {
      g.boss.slowTime = Math.max(g.boss.slowTime || 0, id === 'ice' ? 1.5 : 1.1);
    }
    Effects.ring(p.x, p.y, id === 'ice' ? '#a5efff' : '#ffec72', radius);
  }

  /* Returns true if an ability or gene absorbs this player's lethal hit. */
  blockCollision(reason) {
    const p = this.game.player;
    let source = '';
    if (this.has('evolution')) source = 'Evolution Star';
    else if (this.has('shield')) { delete this.effects.shield; source = 'Bubble Shield'; }
    else if (p.up.shield > 0) { p.up.shield--; source = 'Shield Gene'; }
    if (!source) return false;
    p.spawnGuard = Math.max(p.spawnGuard, 1);
    if (reason === 'wall') {
      p.x = Math.max(100, Math.min(this.game.world.size - 100, p.x));
      p.y = Math.max(100, Math.min(this.game.world.size - 100, p.y));
      p.targetAngle = Math.atan2(this.game.world.size / 2 - p.y, this.game.world.size / 2 - p.x);
      p.angle = p.targetAngle;
    }
    Effects.ring(p.x, p.y, '#abf3ff', 55);
    Effects.text(p.x, p.y - 30, 'BLOCKED!', '#dcffff', 15);
    if (this.game.hooks.toast) this.game.hooks.toast(`${source} blocked a hit!`);
    Effects.haptic(25);
    return true;
  }

  shove(enemy, distance = 75) {
    if (!enemy || !enemy.alive) return;
    const p = this.game.player;
    let dx = enemy.x - p.x, dy = enemy.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.001) { dx = Math.cos(p.angle); dy = Math.sin(p.angle); }
    else { dx /= d; dy /= d; }
    const nx = Math.max(55, Math.min(this.game.world.size - 55, enemy.x + dx * distance));
    const ny = Math.max(55, Math.min(this.game.world.size - 55, enemy.y + dy * distance));
    const shiftX = nx - enemy.x, shiftY = ny - enemy.y;
    enemy.x = nx; enemy.y = ny;
    // Move the entire body so the player does not stay inside the obstacle.
    for (const point of enemy.trail) { point.x += shiftX; point.y += shiftY; }
    enemy.targetAngle = Math.atan2(dy, dx);
    enemy.spawnGuard = Math.max(enemy.spawnGuard, 0.8);
    Effects.ring(enemy.x, enemy.y, '#e6baff', 45);
  }

  update(dt) {
    const g = this.game, p = g.player;
    if (!p || !p.alive) return;
    for (const [id, effect] of Object.entries(this.effects)) {
      effect.remaining -= dt;
      if (effect.remaining <= 0) delete this.effects[id];
    }
    const targetSize = this.has('giant') ? 1.55 : this.has('mini') ? 0.65 : 1;
    this.sizeFactor += (targetSize - this.sizeFactor) * Math.min(1, dt * 5);
    p.radius = p.baseRadius * this.sizeFactor;
    p.adventureSpeed = (this.has('boots') ? 1.4 : 1) * (this.has('evolution') ? 1.18 : 1) * (this.has('comet') ? 1.8 : 1);
    p.adventureTurn = this.has('giant') ? 0.68 : this.has('mini') ? 1.35 : 1;
    p.adventureBoostCost = this.has('evolution') ? 0.2 : 1;
    const inSlowZone = (snake) => this.hazards.some((zone) =>
      Math.hypot(zone.x - snake.x, zone.y - snake.y) < zone.r);
    p.inSlowZone = inSlowZone(p);
    if (p.inSlowZone && !this.has('wings')) p.adventureSpeed *= 0.62;
    for (const snake of g.snakes) {
      if (!snake.isPlayer) snake.adventureSpeed = (inSlowZone(snake) ? 0.62 : 1) *
        (g.challenge && g.challenge.id === 'rivals' ? 1.2 : 1);
    }
    for (let i = this.puddles.length - 1; i >= 0; i--) {
      const puddle = this.puddles[i];
      puddle.life -= dt;
      if (puddle.life <= 0) { this.puddles.splice(i, 1); continue; }
      for (const snake of g.snakes) {
        if (!snake.isPlayer && snake.alive && Math.hypot(snake.x - puddle.x, snake.y - puddle.y) < puddle.r + snake.radius) {
          snake.slowTime = Math.max(snake.slowTime || 0, 0.3);
        }
      }
      if (g.boss && g.boss.alive && Math.hypot(g.boss.x - puddle.x, g.boss.y - puddle.y) < puddle.r + g.boss.radius) {
        g.boss.slowTime = Math.max(g.boss.slowTime || 0, 0.3);
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = g.challenge && g.challenge.id === 'treasure' ? 2.5 + Math.random() : 5 + Math.random() * 2;
      this.spawnRandom();
    }
    this.chestTimer -= dt;
    if (this.chestTimer <= 0) { this.chestTimer = 25; this._spawnChest(); }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.life -= dt;
      if (item.life <= 0) { this.items.splice(i, 1); continue; }
      if (Math.hypot(item.x - p.x, item.y - p.y) < p.radius + (item.id === 'chest' ? 32 : 24)) {
        const reward = item.id === 'chest' ? (Math.random() < 0.5 ? 'giant' : 'evolution') : item.id;
        if (this.collect(reward)) {
          if (item.id === 'chest') {
            Effects.ring(item.x, item.y, '#ffe48c', 115);
            this.chestTimer = 25;
          }
          this.items.splice(i, 1);
          continue;
        }
      }
      // A bot can actually claim a chest; it receives growth and score.
      if (item.id === 'chest') {
        const bot = g.snakes.find((s) => !s.isPlayer && s.alive && Math.hypot(item.x - s.x, item.y - s.y) < s.radius + 25);
        if (bot) {
          bot.grow(16); bot.score += 60;
          Effects.spark(item.x, item.y, '#ffe48c', 8, 120);
          this.items.splice(i, 1); this.chestTimer = 25;
          if (g.hooks.toast) g.hooks.toast(`${bot.name} claimed the treasure!`);
        }
      }
    }
    if (this.has('fire')) {
      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        this.fireTimer = 0.65;
        this.projectiles.push({ x: p.x + Math.cos(p.angle) * p.radius * 2,
          y: p.y + Math.sin(p.angle) * p.radius * 2,
          vx: Math.cos(p.angle) * 420, vy: Math.sin(p.angle) * 420, life: 1.1 });
      }
    }
    this._updateProjectiles(dt);
  }

  _updateProjectiles(dt) {
    const g = this.game;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const shot = this.projectiles[i];
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life -= dt;
      let hit = shot.life <= 0 || shot.x < 0 || shot.y < 0 || shot.x > g.world.size || shot.y > g.world.size;
      if (!hit && g.boss && g.boss.alive && Math.hypot(shot.x - g.boss.x, shot.y - g.boss.y) < g.boss.radius + 12) {
        // Ghost form cannot damage the boss or use its body to score a KO.
        if (!this.has('ghost') && g.boss.takeHit()) {
          Effects.spark(g.boss.x, g.boss.y, '#ff9a62', 8, 160);
          if (g.boss.hp <= 0) g._killBoss();
        }
        hit = true;
      }
      if (!hit) {
        for (const s of g.snakes) {
          if (s.isPlayer || !s.alive) continue;
          let touching = Math.hypot(shot.x - s.x, shot.y - s.y) < s.radius + 12;
          for (let j = 4; !touching && j < s.trail.length; j += 4) {
            touching = Math.hypot(shot.x - s.trail[j].x, shot.y - s.trail[j].y) < s.radius + 10;
          }
          if (touching) {
            s.slowTime = Math.max(s.slowTime || 0, 2);
            Effects.spark(shot.x, shot.y, '#ffac65', 5, 110);
            hit = true; break;
          }
        }
      }
      if (hit) this.projectiles.splice(i, 1);
    }
  }

  drawFloor(ctx) {
    for (const puddle of this.puddles) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, puddle.life);
      ctx.fillStyle = '#ffc95488'; ctx.strokeStyle = '#fff0a6cc'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(puddle.x, puddle.y, puddle.r, puddle.r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff7c788';
      ctx.beginPath(); ctx.ellipse(puddle.x - 30, puddle.y - 22, 25, 10, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const zone of this.hazards) {
      ctx.save();
      ctx.fillStyle = '#f5a74b3b';
      ctx.strokeStyle = '#d7833e99';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.arc(zone.x, zone.y, zone.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#8c512fa8'; ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui';
      ctx.fillText('SLOW ZONE', zone.x, zone.y + zone.r - 22);
      ctx.restore();
    }
  }

  drawItems(ctx, time) {
    for (const item of this.items) {
      if (Math.abs(item.x - this.game.cam.x) > this.game._viewHalf.w ||
          Math.abs(item.y - this.game.cam.y) > this.game._viewHalf.h) continue;
      const def = AdventureItem(item.id), color = def ? def.color : '#ffe08a';
      const bob = Math.sin(time * 3 + item.phase) * 4;
      const img = Sprites.img(`power-${item.id}`);
      ctx.save();
      const player = this.game.player;
      const dx = player.x - item.x, dy = player.y - item.y;
      const pull = item.id === 'mushroom' ? Math.max(0, 1 - Math.hypot(dx, dy) / 110) : 0;
      ctx.translate(item.x + dx * pull, item.y + bob + dy * pull);
      if (item.id === 'mushroom' || item.id === 'giant') {
        const pulse = 1.15 + bob * 0.025;
        ctx.scale(pulse, pulse);
        if (!this.game.lowQuality) { ctx.shadowColor = color; ctx.shadowBlur = 16; }
        ctx.fillStyle = '#fffbb2';
        for (let k = 0; k < 5; k++) {
          const angle = time * 1.5 + k * Math.PI * 0.4;
          ctx.fillRect(40 * Math.cos(angle) - 2, 40 * Math.sin(angle) - 2, 4, 4);
        }
      }
      ctx.fillStyle = color + '55';
      ctx.beginPath(); ctx.arc(0, 0, item.id === 'chest' ? 36 : 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 2;
      ctx.stroke();
      const size = item.id === 'chest' ? 76 : 62;
      if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    for (const shot of this.projectiles) {
      ctx.save();
      ctx.fillStyle = '#ff8e54'; ctx.strokeStyle = '#fff2a0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(shot.x, shot.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
}
window.AdventurePowerups = AdventurePowerups;
