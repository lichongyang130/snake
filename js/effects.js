/* ============ Effects: particles / screen shake / haptics ============ */
window.Effects = {
  parts: [],
  maxParts: 160,
  lite: false,
  _shake: 0,
  flash: 0,
  flashColor: '#ffffff',

  reducedMotion() {
    return !!(typeof window !== 'undefined' && window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  },

  /* Low-end mode: fewer, cheaper particles */
  setLite(on) {
    this.lite = !!on;
    this.maxParts = this.lite ? 80 : 160;
    if (this.parts.length > this.maxParts) this.parts.splice(0, this.parts.length - this.maxParts);
  },

  /* ---- Particle spawners (world space) ---- */
  ring(x, y, color, size = 26, life = 0.45) {
    this._push({ type: 'ring', x, y, color, size, life, maxLife: life });
  },

  spark(x, y, color, count = 6, speed = 160) {
    if (this.lite) count = Math.ceil(count / 2);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this._push({
        type: 'spark', x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        color, size: 2.2 + Math.random() * 2.4,
        life: 0.35 + Math.random() * 0.3, maxLife: 0.65,
      });
    }
  },

  dot(x, y, color, size = 5, life = 0.3) {
    this._push({ type: 'dot', x, y, color, size, life, maxLife: life });
  },

  /* One particle draws many rays, keeping a big starburst inexpensive. */
  starburst(x, y, color, size = 70, life = 0.45) {
    this._push({
      type: 'starburst', x, y, color, size, life, maxLife: life,
      rays: this.lite ? 8 : 14, rotation: Math.random() * Math.PI * 2,
    });
  },

  /* A shared, deliberately conspicuous pickup effect. Game rules are not
   * touched here: this only creates transient visual feedback. */
  pickupBurst(x, y, color, options = {}) {
    const big = !!options.big;
    const label = options.label || '';
    this.ring(x, y, color, big ? 88 : 46, big ? 0.72 : 0.52);
    this.ring(x, y, '#ffffff', big ? 48 : 25, big ? 0.48 : 0.34);
    if (big) this.ring(x, y, '#fff3a6', 126, 0.85);
    this.starburst(x, y, big ? '#fff7b0' : color, big ? 105 : 58, big ? 0.58 : 0.4);
    this.spark(x, y, color, big ? 26 : 10, big ? 330 : 230);
    this.spark(x, y, '#ffffff', big ? 8 : 4, big ? 210 : 150);
    this.dot(x, y, '#ffffff', big ? 12 : 7, big ? 0.28 : 0.2);
    if (label) {
      this.text(x, y - (big ? 62 : 36), label,
        big ? '#fff7b0' : color, big ? 26 : 18, big ? 1.15 : 0.75);
    }
    this.flashColor = color;
    if (!this.reducedMotion()) {
      this.flash = Math.max(this.flash, big ? (this.lite ? 0.1 : 0.22) : (this.lite ? 0.035 : 0.08));
    }
    // Callers own screen shake so ordinary food keeps its established tuning.
  },

  eatPop(x, y, color, label = '') {
    this.pickupBurst(x, y, color, { label });
  },

  /* Floating score text (world space) */
  text(x, y, str, color = '#ffffff', size = 15, life = 0.95) {
    this._push({
      type: 'text', x, y, str, color, size,
      vy: -52, life, maxLife: life,
    });
  },

  deathBurst(x, y, color, big = false) {
    this.ring(x, y, color, big ? 60 : 34, big ? 0.6 : 0.45);
    this.spark(x, y, color, big ? 14 : 9, big ? 240 : 170);
  },

  spawnRing(x, y, color) {
    this.ring(x, y, color, 46, 0.55);
    this.ring(x, y, '#ffffff', 26, 0.35);
  },

  _push(p) {
    if (this.parts.length >= this.maxParts) this.parts.shift();
    this.parts.push(p);
  },

  /* ---- Screen shake (screen px) ---- */
  addShake(mag) {
    if (this.reducedMotion()) return;
    const amount = this.lite ? mag * 0.5 : mag;
    this._shake = Math.min(14, this._shake + amount);
  },

  shakeOffset() {
    if (this._shake <= 0.05) return { x: 0, y: 0 };
    const s = this._shake;
    return {
      x: (Math.random() - 0.5) * 2 * s,
      y: (Math.random() - 0.5) * 2 * s,
    };
  },

  /* ---- Haptics (best-effort; silently no-op where unsupported) ---- */
  haptic(pattern) {
    try {
      if (!navigator.vibrate) return;
      // Performance Mode keeps a short key-action tap instead of long patterns.
      const value = this.lite && Array.isArray(pattern) ? pattern[0] || 0 : pattern;
      if (value) navigator.vibrate(value);
    } catch (e) { /* unsupported */ }
  },

  /* ---- Frame update & draw ---- */
  update(dt) {
    this._shake = Math.max(0, this._shake - dt * 26);
    this.flash = Math.max(0, this.flash - dt * 2.4);
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      if (p.type === 'spark') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= (1 - dt * 3.2);
        p.vy *= (1 - dt * 3.2);
      } else if (p.type === 'text') {
        p.y += p.vy * dt;
        p.vy *= (1 - dt * 1.1);
      }
    }
  },

  draw(ctx) {
    for (const p of this.parts) {
      const k = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = k;
      if (p.type === 'ring') {
        const r = p.size * (1.6 - k * 0.6);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.2 * k + 0.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'starburst') {
        const progress = 1 - k;
        const radius = p.size * (0.35 + progress * 0.65);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation + progress * 0.35);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5 * k + 1;
        for (let i = 0; i < p.rays; i++) {
          const a = i * Math.PI * 2 / p.rays;
          const inner = radius * 0.28;
          const outer = radius * (i % 2 ? 0.76 : 1);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
          ctx.stroke();
        }
        ctx.restore();
      } else if (p.type === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + k * 0.7), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'text') {
        ctx.font = `bold ${p.size}px system-ui`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0a2c3aaa';
        ctx.strokeText(p.str, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.str, p.x, p.y);
      } else { // dot pop
        const r = p.size * (2 - k);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  },

  /* Screen-space color flash, drawn after the world and vignette. */
  drawScreen(ctx, w, h) {
    if (this.flash <= 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(0.3, this.flash) * (this.lite ? 0.55 : 1);
    ctx.fillStyle = this.flashColor;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  },

  clear() {
    this.parts = [];
    this._shake = 0;
    this.flash = 0;
  },
};
