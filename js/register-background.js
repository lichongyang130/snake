/* A small, self-contained living backdrop for the registration preview.
 * It deliberately owns its canvas and animation loop: the rest of the game
 * keeps its existing renderer and audio lifecycle untouched. */
(function () {
  'use strict';

  const RegisterBackground = {
    canvas: null,
    ctx: null,
    raf: 0,
    last: 0,
    width: 0,
    height: 0,
    dpr: 1,
    parts: [],
    flowers: [],
    motion: null,

    init() {
      if (this.canvas) { this.sync(); return; }
      this.canvas = document.getElementById('registerBackground');
      if (!this.canvas || !this.canvas.getContext) return;
      this.ctx = this.canvas.getContext('2d');
      if (!this.ctx) return;
      this.motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
      this.seed();
      this.resize();
      this.sync();
      window.addEventListener('resize', () => { this.resize(); this.drawStatic(); }, { passive: true });
      document.addEventListener('visibilitychange', () => this.sync());
      if (this.motion) {
        const change = () => this.sync();
        if (this.motion.addEventListener) this.motion.addEventListener('change', change);
        else if (this.motion.addListener) this.motion.addListener(change);
      }
    },

    active() {
      const page = document.getElementById('page-register');
      return !!page && page.classList.contains('active') && !document.hidden;
    },

    reduced() {
      return (this.motion && this.motion.matches) ||
        !!(window.__UI && window.__UI.save && window.__UI.save.perf);
    },

    seed() {
      // Fixed seeds make the scene stable across reloads and screenshots.
      let seed = 73129;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      this.parts = [];
      for (let i = 0; i < 18; i += 1) {
        this.parts.push({
          kind: i % 4 === 0 ? 'petal' : 'mist',
          x: random(), y: random(), phase: random() * Math.PI * 2,
          size: 2 + random() * 5, speed: 0.25 + random() * 0.65,
          drift: (random() - 0.5) * 0.035, rotation: random() * Math.PI,
        });
      }
      this.birds = [
        { x: 0.08, y: 0.16, speed: 0.009, phase: 0.4 },
        { x: 0.53, y: 0.09, speed: 0.007, phase: 2.1 },
        { x: 0.82, y: 0.22, speed: 0.006, phase: 4.2 },
      ];
      this.butterflies = [
        { x: 0.08, y: 0.57, phase: 0.2 }, { x: 0.91, y: 0.48, phase: 2.8 },
        { x: 0.15, y: 0.78, phase: 4.1 }, { x: 0.86, y: 0.75, phase: 5.3 },
      ];
      this.flowers = [];
      for (let i = 0; i < 12; i += 1) {
        this.flowers.push({ x: i < 6 ? 0.025 + random() * 0.12 : 0.84 + random() * 0.12,
          y: 0.66 + random() * 0.3, size: 3 + random() * 4, phase: random() * 6.28,
          color: i % 3 === 0 ? '#fff8dc' : i % 3 === 1 ? '#ffd6d2' : '#fff1a8' });
      }
    },

    resize() {
      if (!this.canvas || !this.ctx) return;
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(this.width * this.dpr);
      const h = Math.round(this.height * this.dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    sync() {
      if (!this.ctx) return;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.last = 0;
      if (!this.active()) { this.clear(); return; }
      this.resize();
      if (this.reduced()) { this.drawStatic(); return; }
      this.raf = requestAnimationFrame((time) => this.draw(time));
    },

    clear() {
      if (!this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    },

    drawStatic() {
      if (!this.active() || !this.ctx) return;
      this.resize();
      this.paint(0, true);
    },

    draw(now) {
      this.raf = 0;
      if (!this.active() || this.reduced()) { this.clear(); return; }
      const dt = Math.min(50, now - (this.last || now)) / 16.67;
      this.last = now;
      this.resize();
      this.paint(now / 1000, false, dt);
      this.raf = requestAnimationFrame((time) => this.draw(time));
    },

    paint(time, still, dt = 1) {
      const ctx = this.ctx, w = this.width, h = this.height;
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // A translucent river along the edges keeps the parchment readable.
      const river = ctx.createLinearGradient(0, h * 0.55, w, h);
      river.addColorStop(0, 'rgba(111, 198, 196, 0.08)');
      river.addColorStop(0.5, 'rgba(126, 211, 205, 0.17)');
      river.addColorStop(1, 'rgba(80, 170, 181, 0.07)');
      ctx.fillStyle = river;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.bezierCurveTo(w * 0.18, h * 0.61, w * 0.28, h * 0.88, w * 0.52, h * 0.79);
      ctx.bezierCurveTo(w * 0.72, h * 0.7, w * 0.82, h * 0.91, w, h * 0.78);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      // Flowing water is drawn as moving dashed ripples rather than a video.
      for (let row = 0; row < 4; row += 1) {
        const y = h * (0.77 + row * 0.045);
        ctx.strokeStyle = `rgba(233, 255, 244, ${0.28 - row * 0.045})`;
        ctx.lineWidth = 1.4 + row * 0.25;
        ctx.setLineDash([18 + row * 5, 15 + row * 4]);
        ctx.lineDashOffset = still ? 0 : -time * (22 + row * 7);
        ctx.beginPath();
        ctx.moveTo(-30, y);
        ctx.bezierCurveTo(w * 0.22, y - 22, w * 0.38, y + 18, w * 0.58, y - 4);
        ctx.bezierCurveTo(w * 0.76, y - 22, w * 0.9, y + 12, w + 30, y - 8);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // A soft waterfall at the far right, with no opaque overlay on inputs.
      const fallX = w * 0.93, fallY = h * 0.12, fallH = h * 0.48;
      const fall = ctx.createLinearGradient(fallX - 16, 0, fallX + 16, 0);
      fall.addColorStop(0, 'rgba(190, 244, 238, 0)');
      fall.addColorStop(0.5, 'rgba(213, 252, 247, 0.22)');
      fall.addColorStop(1, 'rgba(190, 244, 238, 0)');
      ctx.fillStyle = fall;
      ctx.beginPath();
      ctx.moveTo(fallX - 13, fallY); ctx.lineTo(fallX + 13, fallY);
      ctx.lineTo(fallX + 25, fallY + fallH); ctx.lineTo(fallX - 25, fallY + fallH);
      ctx.closePath(); ctx.fill();
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = 'rgba(244, 255, 250, 0.3)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([8, 13]);
        ctx.lineDashOffset = still ? i * 5 : -time * (35 + i * 9);
        ctx.beginPath(); ctx.moveTo(fallX - 7 + i * 7, fallY);
        ctx.lineTo(fallX - 13 + i * 13, fallY + fallH); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Drifting mist and petals use normalized coordinates for all screens.
      for (const p of this.parts) {
        if (!still) {
          p.y -= p.speed * 0.00009 * dt;
          p.x += p.drift * 0.00008 * dt;
          if (p.y < -0.04) p.y = 1.04;
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;
          p.rotation += 0.008 * dt;
        }
        const x = p.x * w + (still ? 0 : Math.sin(time * 0.7 + p.phase) * 8);
        const y = p.y * h;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rotation);
        if (p.kind === 'petal') {
          ctx.fillStyle = 'rgba(255, 190, 184, 0.52)';
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(239, 255, 239, 0.16)';
          ctx.beginPath(); ctx.arc(0, 0, p.size * 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Flower stems sway very slightly; reduced-motion mode leaves them still.
      for (const f of this.flowers) {
        const x = f.x * w, y = f.y * h;
        const sway = still ? 0 : Math.sin(time * 1.1 + f.phase) * 2;
        ctx.strokeStyle = 'rgba(70, 130, 70, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.quadraticCurveTo(x + sway, y + 7, x + sway, y); ctx.stroke();
        for (let petal = 0; petal < 5; petal += 1) {
          const a = petal * Math.PI * 2 / 5;
          ctx.fillStyle = f.color;
          ctx.beginPath(); ctx.ellipse(x + sway + Math.cos(a) * f.size, y + Math.sin(a) * f.size,
            f.size * 0.75, f.size * 0.48, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#e7b955'; ctx.beginPath(); ctx.arc(x + sway, y, f.size * 0.55, 0, Math.PI * 2); ctx.fill();
      }

      // Tiny butterflies add a flower-atmosphere cue without using sprites.
      for (const b of this.butterflies) {
        const x = b.x * w + (still ? 0 : Math.sin(time * 0.8 + b.phase) * 13);
        const y = b.y * h + (still ? 0 : Math.cos(time * 1.1 + b.phase) * 8);
        const flap = still ? 0.65 : 0.35 + Math.abs(Math.sin(time * 7 + b.phase)) * 0.65;
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255, 218, 130, 0.72)';
        ctx.beginPath(); ctx.ellipse(-4, 0, 5 * flap, 3.5, -0.45, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(4, 0, 5 * flap, 3.5, 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8b6b4d'; ctx.fillRect(-0.7, -3, 1.4, 7); ctx.restore();
      }

      // Small birds cross the open sky in loose, looping paths.
      for (const b of this.birds) {
        const x = still ? b.x * w : ((b.x + time * b.speed) % 1.18 - 0.09) * w;
        const y = b.y * h + (still ? 0 : Math.sin(time * 0.45 + b.phase) * 8);
        const flap = still ? 4 : 3 + Math.sin(time * 5 + b.phase) * 2;
        ctx.strokeStyle = 'rgba(90, 91, 70, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x - 4, y - flap, x, y);
        ctx.quadraticCurveTo(x + 4, y - flap, x + 9, y); ctx.stroke();
      }
      ctx.restore();
    },
  };

  window.RegisterBackground = RegisterBackground;
})();
