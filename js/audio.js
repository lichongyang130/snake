/* ============ Audio engine (WebAudio synth, no audio files) ============ */
window.AudioSys = {
  ctx: null,
  sfxOn: true,
  musicOn: false,
  _musicNodes: null,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.musicOn && !this._musicNodes) this._startMusic();
  },

  /* Basic tone helper */
  _tone(freq, dur, { type = 'sine', vol = 0.16, slide = 0, delay = 0 } = {}) {
    if (!this.ctx || !this.sfxOn) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },

  click()  { this._tone(660, 0.05, { type: 'triangle', vol: 0.12 }); },
  eat()    { this._tone(520 + Math.random() * 260, 0.07, { type: 'triangle', vol: 0.10 }); },
  kill()   {
    this._tone(420, 0.16, { type: 'square', vol: 0.12, slide: -260 });
    this._tone(240, 0.2, { type: 'triangle', vol: 0.12, delay: 0.08 });
  },
  hurt()   { this._tone(180, 0.22, { type: 'sawtooth', vol: 0.16, slide: -90 }); },
  levelup() {
    [523, 659, 784, 1046].forEach((f, i) =>
      this._tone(f, 0.14, { type: 'triangle', vol: 0.15, delay: i * 0.09 }));
  },
  select() {
    this._tone(880, 0.1, { type: 'triangle', vol: 0.15 });
    this._tone(1174, 0.12, { type: 'triangle', vol: 0.12, delay: 0.08 });
  },
  boss()   {
    this._tone(110, 0.55, { type: 'sawtooth', vol: 0.18, slide: -45 });
    this._tone(220, 0.4, { type: 'square', vol: 0.08, delay: 0.12 });
  },
  coin()   {
    this._tone(988, 0.09, { type: 'triangle', vol: 0.13 });
    this._tone(1319, 0.14, { type: 'triangle', vol: 0.11, delay: 0.07 });
  },
  end()    {
    [392, 330, 262, 196].forEach((f, i) =>
      this._tone(f, 0.24, { type: 'triangle', vol: 0.15, delay: i * 0.16 }));
  },
  victory() {
    [523, 659, 784, 1046, 1319].forEach((f, i) =>
      this._tone(f, 0.18, { type: 'triangle', vol: 0.15, delay: i * 0.11 }));
  },

  /* Ambient music: slow two-oscillator pad */
  _startMusic() {
    if (!this.ctx || this._musicNodes) return;
    const master = this.ctx.createGain();
    master.gain.value = 0.045;
    master.connect(this.ctx.destination);
    const freqs = [130.8, 196.0, 261.6];
    const oscs = freqs.map((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      g.gain.value = i === 2 ? 0.35 : 0.7;
      osc.connect(g).connect(master);
      osc.start();
      return osc;
    });
    // Slow swell
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(master.gain);
    lfo.start();
    this._musicNodes = { master, oscs, lfo };
  },

  _stopMusic() {
    if (!this._musicNodes) return;
    const { master, oscs, lfo } = this._musicNodes;
    try {
      master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
      oscs.forEach(o => o.stop(this.ctx.currentTime + 0.8));
      lfo.stop(this.ctx.currentTime + 0.8);
    } catch (e) { /* noop */ }
    this._musicNodes = null;
  },

  setMusic(on) {
    this.musicOn = on;
    if (!this.ctx) return;
    if (on) this._startMusic();
    else this._stopMusic();
  },

  setSfx(on) { this.sfxOn = on; },
};
