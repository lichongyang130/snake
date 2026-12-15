/* ============ Effects: particles / screen shake / haptics ============ */
window.Effects = {
  parts: [],
  maxParts: 160,
  lite: false,
  _shake: 0,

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

  eatPop(x, y, color) {
    if (this.parts.length > this.maxParts - 10) return;
    this.dot(x, y, color, 4.5, 0.22);
    if (!this.lite && Math.random() < 0.3) this.spark(x, y, color, 2, 55);
  },

  /* Floating score text (world space) */
  text(x, y, str, color = '#ffffff', size = 15) {
    this._push({
      type: 'text', x, y, str, color, size,
      vy: -52, life: 0.95, maxLife: 0.95,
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
    this._shake = Math.min(14, this._shake + mag);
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
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) { /* unsupported */ }
  },

  /* ---- Frame update & draw ---- */
  update(dt) {
    this._shake = Math.max(0, this._shake - dt * 26);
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

  clear() {
    this.parts = [];
    this._shake = 0;
  },
};
