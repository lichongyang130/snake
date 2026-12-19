/* Registration-only environment sound. The shared AudioSys context is reused,
 * but this bus is independent of music and SFX switches. No network audio is
 * fetched and no AudioContext is resumed before the first user gesture. */
(function () {
  'use strict';

  const RegisterAmbience = {
    enabled: true,
    unlocked: false,
    started: false,
    ctx: null,
    master: null,
    water: null,
    waterSource: null,
    birdTimer: 0,

    init() {
      this.sync();
      document.addEventListener('visibilitychange', () => this.sync());
    },

    active() {
      const page = document.getElementById('page-register');
      return !!page && page.classList.contains('active') && !document.hidden;
    },

    lowPerformance() {
      return !!(window.__UI && window.__UI.save && window.__UI.save.perf);
    },

    unlock() {
      this.unlocked = true;
      if (window.AudioSys) AudioSys.init();
      this.sync();
    },

    sync() {
      if (!this.unlocked || !this.enabled || !this.active() || this.lowPerformance()) {
        this.stop();
        return;
      }
      if (!window.AudioSys) return;
      AudioSys.init();
      this.ctx = AudioSys.ctx;
      if (!this.ctx) return;
      this.ensureGraph();
      if (!this.master) return;
      if (this.ctx.state === 'suspended') {
        const resumed = this.ctx.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
      }
      this.started = true;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.7, now, 0.18);
      this.scheduleBird();
    },

    ensureGraph() {
      if (this.master || !this.ctx) return;
      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(AudioSys._limiter || ctx.destination);

      // Brown-ish noise through a low-pass filter makes a soft running-water
      // bed. It is generated locally, so registration works offline.
      const length = Math.max(1, Math.floor(ctx.sampleRate * 3));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let previous = 0;
      for (let i = 0; i < length; i += 1) {
        previous = (previous + (Math.random() * 2 - 1) * 0.035) * 0.985;
        data[i] = previous;
      }
      this.waterSource = ctx.createBufferSource();
      this.waterSource.buffer = buffer;
      this.waterSource.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1050;
      filter.Q.value = 0.7;
      this.water = ctx.createGain();
      this.water.gain.value = 0.055;
      this.waterSource.connect(filter).connect(this.water).connect(this.master);
      this.waterSource.start();

      // A slow filter modulation keeps the water from sounding like static.
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();
      this.lfo = lfo;
    },

    scheduleBird() {
      if (this.birdTimer) clearTimeout(this.birdTimer);
      this.birdTimer = 0;
      if (!this.started || !this.enabled || !this.active() || document.hidden || this.lowPerformance()) return;
      const delay = 2400 + Math.random() * 4200;
      this.birdTimer = setTimeout(() => {
        this.birdTimer = 0;
        if (!this.started || !this.enabled || !this.active() || document.hidden || this.lowPerformance()) return;
        this.chirp();
        this.scheduleBird();
      }, delay);
    },

    chirp() {
      if (!this.ctx || !this.master || !this.enabled) return;
      const ctx = this.ctx, now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = 1250 + Math.random() * 500;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain).connect(this.master);
      osc.start(now); osc.stop(now + 0.26);
      // A quieter answering note gives the bird a little distance and character.
      const answer = ctx.createOscillator();
      const answerGain = ctx.createGain();
      answer.type = 'sine'; answer.frequency.value = base * 1.18;
      answerGain.gain.setValueAtTime(0.0001, now + 0.31);
      answerGain.gain.exponentialRampToValueAtTime(0.055, now + 0.34);
      answerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      answer.connect(answerGain).connect(this.master);
      answer.start(now + 0.31); answer.stop(now + 0.5);
    },

    stop() {
      this.started = false;
      if (this.birdTimer) clearTimeout(this.birdTimer);
      this.birdTimer = 0;
      if (!this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.0001, now, 0.08);
    },

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) this.stop();
      else if (this.unlocked) this.sync();
      this.updateButton();
      return this.enabled;
    },

    updateButton() {
      const button = document.getElementById('btnRegisterSound');
      if (!button) return;
      button.setAttribute('aria-pressed', String(this.enabled));
      button.setAttribute('aria-label', this.enabled ? 'Mute environment sound' : 'Enable environment sound');
      button.title = this.enabled ? 'Mute environment sound' : 'Enable environment sound';
      const text = button.querySelector('.register-sound-text');
      if (text) text.textContent = this.enabled ? 'Sound on' : 'Sound off';
    },
  };

  window.RegisterAmbience = RegisterAmbience;
})();
