/* ============ Audio engine ============
 * Music: pre-rendered multi-track OGG/MP3 loops (see tools/make_music.py),
 * played gapless through WebAudio buffers with crossfading between scenes.
 * SFX: small WebAudio synth cues (no audio files needed).
 */
window.AudioSys = {
  ctx: null,
  sfxOn: true,
  musicOn: false,
  sfxVol: 0.8,
  musicVol: 0.55,
  voiceOn: true,
  voiceVol: 0.9,

  _musicGain: null,
  _sfxGain: null,
  _music: { buffers: {}, current: null, wanted: null, src: null, gain: null, loaded: false },
  _comboLevel: 0,
  _bossAtmosphere: false,
  _performance: false,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._musicGain = this.ctx.createGain();
      this._musicGain.gain.value = this.musicOn ? this.musicVol : 0;
      this._sfxGain = this.ctx.createGain();
      this._sfxGain.gain.value = this.sfxVol;
      // Mixer chain: music -> duck -> limiter, sfx -> limiter -> out
      this._duck = this.ctx.createGain();
      this._duck.gain.value = 1;
      this._limiter = this.ctx.createDynamicsCompressor();
      this._limiter.threshold.value = -14;
      this._limiter.knee.value = 24;
      this._limiter.ratio.value = 6;
      this._limiter.attack.value = 0.003;
      this._limiter.release.value = 0.18;
      this._musicGain.connect(this._duck).connect(this._limiter);
      this._sfxGain.connect(this._limiter);
      this._limiter.connect(this.ctx.destination);
      // Two quiet synthesized layers sit on top of the recorded loops. They
      // share the music bus, so Music OFF and Performance Mode stay silent.
      this._layerBus = this.ctx.createGain();
      this._layerBus.gain.value = 1;
      this._layerBus.connect(this._musicGain);
      this._comboOsc = this.ctx.createOscillator();
      this._comboOsc.type = 'triangle';
      this._comboOsc.frequency.value = 220;
      this._comboGain = this.ctx.createGain();
      this._comboGain.gain.value = 0;
      this._comboOsc.connect(this._comboGain).connect(this._layerBus);
      this._comboOsc.start();
      this._bossOsc = this.ctx.createOscillator();
      this._bossOsc.type = 'sine';
      this._bossOsc.frequency.value = 55;
      this._bossGain = this.ctx.createGain();
      this._bossGain.gain.value = 0;
      this._bossOsc.connect(this._bossGain).connect(this._layerBus);
      this._bossOsc.start();
    }
    if (this.ctx.state === 'suspended') {
      const resumed = this.ctx.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }
  },

  /* ---- Music tracks ---- */
  async loadMusic() {
    this.init();
    if (!this.ctx || this._music.loaded) return;
    const probe = document.createElement('audio');
    const ext = probe.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
    try {
      for (const name of ['menu', 'game', 'boss']) {
        const res = await fetch(`assets/audio/${name}.${ext}`);
        const raw = await res.arrayBuffer();
        this._music.buffers[name] = await this.ctx.decodeAudioData(raw);
      }
      this._music.loaded = true;
      // Start whatever track was requested before loading finished
      if (this.musicOn && this._music.wanted) this.playMusic(this._music.wanted);
    } catch (e) {
      console.warn('Music load failed, falling back to synth pad:', e);
      this._music.loaded = false;
    }
  },

  playMusic(name, fade = 1.1) {
    if (name === 'menu') {
      this.setComboLayer(0);
      this.setBossAtmosphere(false);
    }
    this._music.wanted = name;
    if (!this.ctx || !this.musicOn || !this._music.loaded) return;
    if (this._music.current === name && this._music.src) return;
    this._music.current = name;
    const buf = this._music.buffers[name];
    if (!buf) return;

    const t = this.ctx.currentTime;
    // Fade out the previous track
    if (this._music.src) {
      const oldSrc = this._music.src;
      const oldGain = this._music.gain;
      try {
        oldGain.gain.setTargetAtTime(0.0001, t, fade / 3);
        oldSrc.stop(t + fade + 0.1);
      } catch (e) { /* already stopped */ }
    }

    // Start the new one with a fade-in
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(1, t + fade);
    src.connect(gain).connect(this._musicGain);
    src.start();
    this._music.src = src;
    this._music.gain = gain;
  },

  setMusic(on) {
    this.musicOn = on;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (on) {
      this._musicGain.gain.setTargetAtTime(this.musicVol, t, 0.3);
      this.playMusic(this._music.wanted || 'menu');
    } else {
      this._musicGain.gain.setTargetAtTime(0.0001, t, 0.3);
    }
    this.setComboLayer(this._comboLevel);
    this.setBossAtmosphere(this._bossAtmosphere);
  },

  setMusicVol(v) {
    this.musicVol = Math.max(0, Math.min(1, v));
    if (this.ctx && this.musicOn) {
      this._musicGain.gain.setTargetAtTime(Math.max(0.0001, this.musicVol), this.ctx.currentTime, 0.08);
    }
  },

  setComboLayer(level) {
    this._comboLevel = Math.max(0, Math.floor(Number(level) || 0));
    if (!this.ctx || !this._comboGain) return;
    const t = this.ctx.currentTime;
    const audible = this.musicOn && !this._performance && this._comboLevel >= 3;
    const amount = audible ? Math.min(0.045, 0.008 + Math.floor(this._comboLevel / 5) * 0.006) : 0;
    this._comboGain.gain.setTargetAtTime(amount, t, 0.12);
    this._comboOsc.frequency.setTargetAtTime(220 + Math.min(20, this._comboLevel) * 8, t, 0.15);
  },

  setBossAtmosphere(active) {
    this._bossAtmosphere = !!active;
    if (!this.ctx || !this._bossGain) return;
    const t = this.ctx.currentTime;
    const amount = this.musicOn && !this._performance && this._bossAtmosphere ? 0.022 : 0;
    this._bossGain.gain.setTargetAtTime(amount, t, 0.35);
    this._bossOsc.frequency.setTargetAtTime(this._bossAtmosphere ? 55 : 82, t, 0.4);
  },

  setPerformanceMode(on) {
    this._performance = !!on;
    this.setComboLayer(this._comboLevel);
    this.setBossAtmosphere(this._bossAtmosphere);
  },

  setSfx(on) { this.sfxOn = on; },

  /* Short arpeggio that follows the music slider, routed through its own
     gain so the preview stays audible even while the soundtrack is off. */
  previewMusic() {
    this.init();
    if (!this.ctx) return;
    const bus = this.ctx.createGain();
    bus.gain.value = Math.max(0.0001, this.musicVol);
    bus.connect(this.ctx.destination);
    [523, 659, 784].forEach((freq, i) => {
      const t0 = this.ctx.currentTime + i * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain).connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
    setTimeout(() => bus.disconnect(), 900);
  },

  setSfxVol(v) {
    this.sfxVol = Math.max(0, Math.min(1, v));
    if (this.ctx && this._sfxGain) {
      this._sfxGain.gain.setTargetAtTime(Math.max(0.0001, this.sfxVol), this.ctx.currentTime, 0.05);
    }
  },

  /* ---- Voiceover lines (cute English intros; assets/audio/voice) ----
     Pre-rendered by tools/make_voice.py (Piper TTS) from tools/voice-lines.json
     plus the AdventureCatalog. loadVoice() reads the manifest and decodes every
     line; playVoice(id) interrupts the previous line and ducks the music. */
  voice: { buffers: {}, loaded: false, last: null },
  _voiceSrc: null,
  _voiceGain: null,

  async loadVoice() {
    this.init();
    if (!this.ctx || this.voice.loaded) return;
    if (!this._voiceLoading) {
      // One in-flight preload: boot, first gesture and the daily greeting
      // can all ask before decoding finishes.
      this._voiceLoading = this._loadVoiceNow().finally(() => { this._voiceLoading = null; });
    }
    return this._voiceLoading;
  },

  async _loadVoiceNow() {
    const probe = document.createElement('audio');
    const ext = probe.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
    try {
      const res = await fetch('assets/audio/voice/manifest.json');
      if (!res.ok) return;
      const manifest = await res.json();
      for (const line of manifest.lines) {
        const clip = await fetch(`assets/audio/voice/${line.id}.${ext}`);
        if (!clip.ok) continue;
        const raw = await clip.arrayBuffer();
        this.voice.buffers[line.id] = await this.ctx.decodeAudioData(raw);
      }
      this.voice.loaded = true;
    } catch (e) {
      console.warn('Voice load failed, intros stay silent:', e);
    }
  },

  setVoice(on) {
    this.voiceOn = !!on;
    if (!this.voiceOn) this.stopVoice();
  },

  setVoiceVol(v) {
    this.voiceVol = Math.max(0, Math.min(1, v));
    if (this.ctx && this._voiceGain) {
      this._voiceGain.gain.setTargetAtTime(this.voiceVol, this.ctx.currentTime, 0.05);
    }
  },

  stopVoice() {
    if (this._voiceSrc) {
      try { this._voiceSrc.stop(); } catch (e) { /* already stopped */ }
      this._voiceSrc = null;
    }
  },

  playVoice(id) {
    const buf = this.voice.buffers[id];
    if (!this.voiceOn || !this.ctx || !buf) return false;
    this.stopVoice();
    if (!this._voiceGain) {
      this._voiceGain = this.ctx.createGain();
      this._voiceGain.gain.value = this.voiceVol;
      this._voiceGain.connect(this._limiter);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this._voiceGain);
    src.onended = () => {
      if (this._voiceSrc === src) this._voiceSrc = null;
    };
    this.duck(0.35, Math.min(buf.duration + 0.2, 5));
    src.start();
    this._voiceSrc = src;
    this.voice.last = id;
    return true;
  },

  /* Temporarily pull the music down (death cam, boss roar) */
  duck(amount = 0.45, hold = 1.4) {
    if (!this.ctx || !this._duck) return;
    const t = this.ctx.currentTime, g = this._duck.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(1 - amount, t + 0.12);
    g.linearRampToValueAtTime(1, t + hold);
  },

  /* ---- Synth SFX ---- */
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
    osc.connect(gain).connect(this._sfxGain || this.ctx.destination);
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
};
