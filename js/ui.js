/* ============ UI: pages / shop / modals / save data ============ */

const SAVE_KEY = 'snake-evo-save-v1';
const STEER_DIRECTIONS = { up: -Math.PI / 2, left: Math.PI, right: 0, down: Math.PI / 2 };

const UPGRADE_POOL = [
  { id: 'speed',      icon: 'icon-speed',      name: 'Speed Gene',
    desc: '+10% movement speed', max: 5,
    apply: (s) => { s.up.speed++; } },
  { id: 'shield',     icon: 'icon-defense',    name: 'Shield Gene',
    desc: 'Gain one shield charge that absorbs a hit', max: 3,
    apply: (s) => { s.up.shield++; } },
  { id: 'magnet',     icon: 'icon-magnet',     name: 'Magnet Gene',
    desc: '+35% orb pickup range', max: 5,
    apply: (s) => { s.up.magnet++; } },
  { id: 'efficiency', icon: 'effect-magnet',   name: 'Efficiency Gene',
    desc: 'Boosting burns 20% less length', max: 3,
    apply: (s) => { s.up.efficiency++; } },
  { id: 'growth',     icon: 'effect-levelup',  name: 'Growth Gene',
    desc: 'Instantly grow +15 body segments', max: 99,
    apply: (s) => { s.grow(15); } },
];

const UI = {
  game: null,
  save: null,
  toastTimer: 0,

  /* ---------------- Save data ---------------- */
  loadSave() {
    let previous = null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      previous = raw ? JSON.parse(raw) : null;
    } catch (e) { previous = null; }
    const defaults = {
      best: 0, coins: 0, kills: 0, games: 0, playerName: 'Player',
      skin: 'blue-snake', region: 'meadow', bought: ['blue-snake'],
      sfx: true, music: false, musicVol: 0.55, sfxVol: 0.8,
      perf: false, tutorialSeen: false,
      controlStyle: 'arrows', steerSide: 'left',
      history: [], bosses: 0, evolutionsTotal: 0,
      daily: { lastClaim: '', streak: 0 }, season: null,
    };
    // Keep the original key and every existing field when adding 2.0 data.
    this.save = Object.assign({}, defaults,
      previous && typeof previous === 'object' && !Array.isArray(previous) ? previous : {});
    const s = this.save;
    for (const key of ['best', 'coins', 'kills', 'games', 'bosses', 'evolutionsTotal']) {
      if (!Number.isFinite(s[key]) || s[key] < 0) s[key] = defaults[key];
    }
    if (typeof s.playerName !== 'string') s.playerName = defaults.playerName;
    s.playerName = s.playerName.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 14) || defaults.playerName;
    if (!Array.isArray(s.bought)) s.bought = ['blue-snake'];
    s.bought = [...new Set([...s.bought, 'blue-snake'])];
    if (!Sprites.skinDefs.some((skin) => skin.id === s.skin)) s.skin = 'blue-snake';
    if (!s.bought.includes(s.skin)) s.bought.push(s.skin);
    if (!REGIONS.some((region) => region.id === s.region)) s.region = 'meadow';
    if (!Array.isArray(s.history)) s.history = [];
    s.history = s.history.slice(0, 20);
    if (!s.daily || typeof s.daily !== 'object' || Array.isArray(s.daily)) s.daily = defaults.daily;
    if (s.controlStyle !== 'joystick') s.controlStyle = 'arrows';
    if (s.steerSide !== 'right') s.steerSide = 'left';
    if (typeof s.musicVol !== 'number') s.musicVol = defaults.musicVol;
    if (typeof s.sfxVol !== 'number') s.sfxVol = defaults.sfxVol;
    if (typeof s.perf !== 'boolean') s.perf = false;
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  },

  persist() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    this.refreshCoins();
    this.refreshStats();
    this.refreshHome();
  },

  /* ---------------- Boot ---------------- */
  init(game, onlineGame) {
    this.game = game;
    this.onlineGame = onlineGame || null;
    this._lastMode = 'solo';
    this._pendingTrialSkin = null;
    this._currentTrialSkin = null;
    this._pendingOnlineOptions = {};
    this._lastOnlineOptions = {};
    this._inviteCode = new URLSearchParams(location.search).get('room') || '';
    if (this._inviteCode) $('#onlineLabel').textContent = 'JOIN PRIVATE ROOM';
    this.loadSave();
    this._applyPerf();
    this._applyControls();

    // Page navigation
    document.querySelectorAll('[data-page]').forEach((el) => {
      el.addEventListener('click', () => {
        AudioSys.init(); AudioSys.click();
        this.showPage(el.dataset.page);
      });
    });

    // Home
    $('#btnStart').addEventListener('click', () => {
      AudioSys.init(); AudioSys.click();
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      if (!this.save.tutorialSeen) {
        this.save.tutorialSeen = true;
        this.persist();
        openModal('modalTutorial');
        return;
      }
      this.startGame();
    });
    $('#btnTutorialOk').addEventListener('click', () => {
      AudioSys.select();
      closeModal('modalTutorial');
      Analytics.tutorialDone();
      const trial = this._pendingTrialSkin;
      this._pendingTrialSkin = null;
      this._lastMode === 'online' ? this.startOnline(this._pendingOnlineOptions) : this.startGame(trial);
    });
    const beginOnline = (options) => {
      AudioSys.init(); AudioSys.click();
      if (!NetClient.available()) {
        this.toast('Online server unavailable - run the Node server');
        return;
      }
      this._lastMode = 'online';
      this._pendingTrialSkin = null;
      this._pendingOnlineOptions = options;
      if (!this.save.tutorialSeen) {
        this.save.tutorialSeen = true;
        this.persist();
        openModal('modalTutorial');
        return;
      }
      this.startOnline(options);
    };
    $('#btnOnline').addEventListener('click', () => beginOnline(this._inviteCode ? { roomCode: this._inviteCode } : {}));
    $('#btnPrivate').addEventListener('click', () => beginOnline({ createPrivate: true }));
    $('#btnInvite').addEventListener('click', () => this.openInvite());
    $('#btnInviteClose').addEventListener('click', () => {
      closeModal('modalInvite');
      if (this.onlineGame.running) this.onlineGame.resume();
    });
    $('#btnCopyInvite').addEventListener('click', () => this.copyInvite());

    // Local practice pass and daily missions
    $('#btnSeason').addEventListener('click', () => {
      AudioSys.init(); AudioSys.click();
      this.renderSeason();
      openModal('modalSeason');
    });
    $('#btnSeasonClose').addEventListener('click', () => closeModal('modalSeason'));
    $('#btnQuests').addEventListener('click', () => {
      AudioSys.init(); AudioSys.click();
      this.renderQuests();
      openModal('modalQuests');
    });
    $('#btnQuestsClose').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalQuests');
    });
    $('#btnCheckin').addEventListener('click', () => this.claimCheckin());
    if (window.Quests) {
      Quests.onChange(() => {
        if ($('#modalQuests').classList.contains('show')) this.renderQuests();
      });
    }

    // Pause
    $('#btnPause').addEventListener('click', () => {
      AudioSys.click();
      this._pauseActiveGame();
    });
    $('#btnResume').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalPause');
      this._activeGame().resume();
    });
    $('#btnQuit').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalPause');
      this._leaveMatch();
      this.showPage('home');
    });

    // End
    $('#btnRestart').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalEnd');
      this._lastMode === 'online' ? this.startOnline(this._lastOnlineOptions) : this.startGame(this._currentTrialSkin);
    });
    $('#btnShare').addEventListener('click', () => this.shareResult());
    $('#btnHome').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalEnd');
      this._leaveMatch();
      this.showPage('home');
    });

    // Boost button (press & hold)
    const boost = $('#btnBoost');
    const boostOn = (e) => { e.preventDefault(); AudioSys.init(); this._activeGame().setBoost(true); };
    const boostOff = () => this._activeGame().setBoost(false);
    boost.addEventListener('pointerdown', boostOn);
    boost.addEventListener('pointerup', boostOff);
    boost.addEventListener('pointercancel', boostOff);
    boost.addEventListener('pointerleave', boostOff);

    // On-screen arrows also provide an explicit mouse/touch fallback in a
    // preview iframe where keyboard focus may belong to the parent page.
    const pad = $('#steerPad');
    this._steerButtons = Array.from(pad.querySelectorAll('[data-steer]'));
    const steerWithPad = (e) => {
      const button = e.target.closest('[data-steer]');
      const game = this._activeGame();
      if (!button || !pad.contains(button) || !game || !game.running || game.paused) return;
      e.preventDefault();
      const origin = e.pointerType && e.pointerType !== 'touch' ? { x: e.clientX, y: e.clientY } : null;
      game.setDirection(STEER_DIRECTIONS[button.dataset.steer], origin);
      game.focusInput();
    };
    pad.addEventListener('pointerdown', steerWithPad);
    pad.addEventListener('click', (e) => {
      if (e.detail === 0) steerWithPad(e); // keyboard or assistive technology
    });

    // The joystick owns only its own pointer; a second finger can hold boost.
    const stick = $('#joystick');
    const knob = $('#joystickKnob');
    let stickPointer = null;
    const moveStick = (e) => {
      if (e.pointerId !== stickPointer) return;
      const g = this._activeGame();
      if (!g || !g.running || g.paused || !g.player || !g.player.alive) return;
      e.preventDefault();
      const r = stick.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const distance = Math.hypot(dx, dy);
      const max = r.width * 0.32;
      const scale = distance ? Math.min(distance, max) / distance : 0;
      knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
      if (distance > 8) g.setDirection(Math.atan2(dy, dx), null, 'joystick');
    };
    const releaseStick = (e) => {
      if (e && e.pointerId !== stickPointer) return;
      stickPointer = null;
      knob.style.transform = '';
    };
    stick.addEventListener('pointerdown', (e) => {
      if (stickPointer !== null) return;
      const g = this._activeGame();
      if (!g || !g.running || g.paused || !g.player || !g.player.alive) return;
      e.preventDefault();
      stickPointer = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      moveStick(e);
    });
    stick.addEventListener('pointermove', moveStick);
    stick.addEventListener('pointerup', releaseStick);
    stick.addEventListener('pointercancel', releaseStick);
    stick.addEventListener('lostpointercapture', releaseStick);
    window.addEventListener('blur', () => releaseStick());

    // Settings
    $('#nameInput').addEventListener('change', (event) => {
      this.save.playerName = event.target.value.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 14) || 'Player';
      this.persist();
      this.refreshSettings();
    });
    $('#soundToggle').addEventListener('click', () => {
      AudioSys.init();
      this.save.sfx = !this.save.sfx;
      AudioSys.setSfx(this.save.sfx);
      this.persist();
      this.refreshSettings();
      Analytics.settingsChange('sfx', this.save.sfx);
      if (this.save.sfx) AudioSys.click();
    });
    $('#musicToggle').addEventListener('click', () => {
      AudioSys.init();
      this.save.music = !this.save.music;
      AudioSys.setMusic(this.save.music);
      this.persist();
      this.refreshSettings();
      Analytics.settingsChange('music', this.save.music);
    });
    $('#musicVol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      AudioSys.setMusicVol(v);
      this.save.musicVol = v;
      this.persist();
    });
    $('#sfxVol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      AudioSys.setSfxVol(v);
      this.save.sfxVol = v;
      this.persist();
    });
    $('#perfToggle').addEventListener('click', () => {
      AudioSys.click();
      this.save.perf = !this.save.perf;
      this.persist();
      this._applyPerf();
      Analytics.settingsChange('perf', this.save.perf);
    });
    $('#controlToggle').addEventListener('click', () => {
      this.save.controlStyle = this.save.controlStyle === 'arrows' ? 'joystick' : 'arrows';
      releaseStick();
      this._applyControls();
      this.persist();
      this.refreshSettings();
    });
    $('#handToggle').addEventListener('click', () => {
      this.save.steerSide = this.save.steerSide === 'left' ? 'right' : 'left';
      releaseStick();
      this._applyControls();
      this.persist();
      this.refreshSettings();
    });
    $('#btnResetSave').addEventListener('click', () => {
      AudioSys.click();
      if (confirm('Reset all local progress? (coins, scores, skins)')) {
        localStorage.removeItem(SAVE_KEY);
        if (window.Quests) { localStorage.removeItem(Quests.KEY); Quests.state = null; }
        this.loadSave();
        this._previewSkin = null;
        this._applyControls();
        AudioSys.setMusic(this.save.music);
        AudioSys.setSfx(this.save.sfx);
        AudioSys.setMusicVol(this.save.musicVol);
        AudioSys.setSfxVol(this.save.sfxVol);
        Analytics.resetSave();
        this.refreshAll();
      }
    });

    // Escape pauses the active client, in either mode.
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._pauseActiveGame();
    });

    // Quick restart: Enter / R / Space on the end screen
    window.addEventListener('keydown', (e) => {
      if (!$('#modalEnd').classList.contains('show')) return;
      if (e.target && e.target.closest && e.target.closest('button, input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Enter' || e.key === 'r' || e.key === 'R' || e.code === 'Space') {
        e.preventDefault();
        AudioSys.click();
        closeModal('modalEnd');
        this._lastMode === 'online' ? this.startOnline(this._lastOnlineOptions) : this.startGame(this._currentTrialSkin);
      }
    });

    // Shop spotlight actions are separate from previewing the collection.
    $('#skinAction').addEventListener('click', () => this.useOrBuySkin());
    $('#skinTry').addEventListener('click', () => this.trySkin());

    // Game hooks
    game.hooks.updateHud = (g) => this.updateHud(g);
    game.hooks.onLeaderboard = (rows) => this.renderLeaderboard(rows);
    game.hooks.onBoss = (active) => {
      $('#bossHud').classList.toggle('show', active);
      if (!active) $('#bossHp').style.width = '100%';
      AudioSys.playMusic(active ? 'boss' : 'game');
    };
    game.hooks.toast = (msg) => this.toast(msg);
    game.hooks.showUpgrade = (fromBoss) => this.showUpgrade(fromBoss);
    game.hooks.showEnd = (summary) => this.showEnd(summary);
    game.hooks.autoPause = () => this._pauseActiveGame();
    game.hooks.onRoom = (info) => { $('#btnInvite').hidden = !info.inviteCode; };
    game.hooks.onNetworkError = (message) => {
      closeModal('modalInvite');
      closeModal('modalPause');
      this.showPage('home');
      this.toast(message || 'Connection to the room was lost');
    };
    if (this.onlineGame) Object.assign(this.onlineGame.hooks, game.hooks);

    // Apply saved settings
    AudioSys.sfxOn = this.save.sfx;
    AudioSys.musicOn = this.save.music;
    AudioSys.setSfxVol(this.save.sfxVol);
    AudioSys.setMusicVol(this.save.musicVol);

    this.refreshAll();
    this._animatePreviews();
  },

  _activeGame() {
    return this._lastMode === 'online' && this.onlineGame ? this.onlineGame : this.game;
  },

  _pauseActiveGame() {
    const game = this._activeGame();
    if (!game || !game.running || game.paused) return;
    game.pause();
    $('#pauseMessage').textContent = game.online
      ? 'The online match continues while this menu is open. Click RESUME to regain control.'
      : 'Click RESUME, then use the arrow keys, WASD, mouse, or on-screen controls.';
    openModal('modalPause');
  },

  refreshAll() {
    this.refreshCoins();
    this.refreshSettings();
    this.refreshStats();
    this.refreshHome();
    this.renderRegions();
    this.renderSkins();
  },

  /* ---------------- Pages ---------------- */
  showPage(name) {
    document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
    const page = $(`#page-${name}`);
    if (page) page.classList.add('active');
    if (name === 'regions') this.renderRegions();
    if (name === 'shop') this.renderSkins();
    if (name === 'stats') this.refreshStats();
    if (name !== 'game') AudioSys.playMusic('menu');
    if (name === 'home') {
      this.refreshHome();
      // Keep the match from running invisibly in the background
      if (this.game.running && !$('#modalEnd').classList.contains('show')) {
        this.game.stop();
      }
      if (this.onlineGame && this.onlineGame.running &&
          !$('#modalEnd').classList.contains('show')) {
        this.onlineGame.stop();
        NetClient.disconnect();
      }
    }
  },

  _leaveMatch() {
    this.game.stop();
    if (this.onlineGame) this.onlineGame.stop();
    NetClient.disconnect();
  },

  /* Force or release the reduced-effects renderer */
  _applyPerf() {
    const on = !!this.save.perf;
    if (this.game) this.game.forceLow = on;
    if (this.onlineGame) this.onlineGame.forceLow = on;
    if (window.Effects) Effects.setLite(on);
    const t = $('#perfToggle');
    if (t) t.textContent = on ? 'ON' : 'OFF';
  },

  _applyControls() {
    const hud = $('#gameHud');
    hud.classList.toggle('use-joystick', this.save.controlStyle === 'joystick');
    hud.classList.toggle('steer-on-right', this.save.steerSide === 'right');
    $('.touch-hint').textContent = this.save.controlStyle === 'joystick'
      ? 'Drag the joystick; hold bolt to boost' : 'Drag or tap the arrows to steer';
  },

  _animatePreviews() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = 0;
    const draw = (now) => {
      if (now - last >= (reduced ? 250 : 40)) {
        last = now;
        const phase = reduced ? 0 : now;
        if ($('#page-home').classList.contains('active')) Sprites.drawPreview($('#heroCanvas'), this.save.skin, phase);
        if ($('#page-shop').classList.contains('active')) Sprites.drawPreview($('#skinPreview'), this._previewSkin || this.save.skin, phase);
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  },

  refreshHome() {
    const region = REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    $('#homePlayer').textContent = this.save.playerName;
    $('#homeRegion').textContent = region.name;
    $('#homeBest').textContent = this.save.best.toLocaleString('en-US');
  },

  _resetBossHud() {
    $('#bossHud').classList.remove('show');
    $('#bossHp').style.width = '100%';
  },

  async startOnline(options = {}) {
    this._lastMode = 'online';
    this._lastOnlineOptions = { ...options };
    $('#btnInvite').hidden = true;
    this._currentTrialSkin = null;
    closeModal('modalPause');
    closeModal('modalEnd');
    $('#rankTitle').textContent = 'ROOM RANKING';
    $('#rankList').textContent = '';
    this._shownScore = 0;
    this._resetBossHud();
    this.showPage('game');
    AudioSys.playMusic('game');
    try {
      await this.onlineGame.startOnline(this.save.skin, this.save.playerName, options);
      if (NetClient.privateCode) this._lastOnlineOptions = { roomCode: NetClient.privateCode };
      Analytics.track('online_join', { skin: this.save.skin });
    } catch (e) {
      this.onlineGame.stop();
      NetClient.disconnect();
      this.showPage('home');
      this.toast(e && e.message || 'Connection failed - play solo instead');
    }
  },

  openInvite() {
    if (!NetClient.privateCode || !this.onlineGame.running) return;
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('room', NetClient.privateCode);
    $('#inviteUrl').value = url.toString();
    $('#inviteStatus').textContent = '';
    this.onlineGame.pause();
    openModal('modalInvite');
  },

  async copyInvite() {
    const input = $('#inviteUrl');
    input.focus();
    input.select();
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(input.value);
      $('#inviteStatus').textContent = 'Link copied. Share it with someone you trust.';
    } catch (e) {
      $('#inviteStatus').textContent = 'Select and copy the link above.';
    }
  },

  startGame(trialSkin = null) {
    this._lastMode = 'solo';
    this._currentTrialSkin = Sprites.skinDefs.some((s) => s.id === trialSkin) &&
      !this.save.bought.includes(trialSkin) ? trialSkin : null;
    closeModal('modalPause');
    closeModal('modalEnd');
    $('#rankTitle').textContent = 'ARENA RANKING - AI';
    $('#btnInvite').hidden = true;
    $('#rankList').textContent = '';
    this._shownScore = 0;
    this._resetBossHud();
    const region = REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    this.showPage('game');
    AudioSys.playMusic('game');
    this.game.start(region, this._currentTrialSkin || this.save.skin);
    if (this._currentTrialSkin) this.toast('Skin trial - solo run only');
  },

  /* ---------------- HUD ---------------- */
  updateHud(g) {
    // Smoothly roll the big score toward its real value
    const target = Math.floor(g.player.score);
    if (typeof this._shownScore !== 'number') this._shownScore = target;
    this._shownScore += (target - this._shownScore) * 0.16;
    if (Math.abs(target - this._shownScore) < 1) this._shownScore = target;
    $('#hudScore').textContent = Math.floor(this._shownScore);
    $('#hudLength').textContent = Math.floor(g.player.lengthSegs);
    $('#hudKills').textContent = g.player.kills;

    const mode = g.steerMode;
    const status = mode === 'keys' ? 'Keyboard' : mode === 'pad' ? 'Screen arrows'
      : mode === 'joystick' ? 'Joystick' : mode === 'hold' ? 'Touch direction' : g._pointerActive
        ? (g._lastPointerType === 'touch' ? 'Touch' : 'Mouse') : 'Ready';
    const indicator = $('#steerStatus');
    if (indicator.textContent !== status) indicator.textContent = status;
    for (const button of this._steerButtons || []) {
      const diff = g.player.targetAngle - STEER_DIRECTIONS[button.dataset.steer];
      const selected = (mode === 'keys' || mode === 'pad') &&
        Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff))) <= Math.PI / 4 + 0.001;
      if (button.classList.contains('is-selected') !== selected) {
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
    }

    const boost = $('#btnBoost');
    const low = g.player.lengthSegs <= GameConfig.snake.minBoostSegs + 2;
    boost.classList.toggle('is-boosting', !!g.player.boosting);
    boost.classList.toggle('low-fuel', low);
    const boostText = g.player.boosting ? 'BOOSTING - BURNS LENGTH' : low ? 'LOW LENGTH' : 'HOLD TO BOOST';
    if ($('#boostHint').textContent !== boostText) $('#boostHint').textContent = boostText;

    const B = g.boss;
    if (B && B.alive) {
      $('#bossHp').style.width = `${Math.max(0, (B.hp / B.maxHp) * 100)}%`;
      const msg = B.phase === 'warning' ? 'DASH WARNING!'
        : B.phase === 'dash' ? 'BOSS DASH!'
        : B.phase === 'recover' ? 'Boss is recovering...'
        : 'Shadow Serpent - make it crash into your body!';
      $('#bossMessage').textContent = msg;
    }
  },

  renderLeaderboard(rows) {
    $('#rankList').innerHTML = rows.map((r, i) =>
      `<div class="row${r.you ? ' you' : ''}"><span>${i + 1}. ${escapeHtml(r.name)}</span><span>${r.score}</span></div>`
    ).join('');
  },

  toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  },

  /* ---------------- Gene evolution ---------------- */
  showUpgrade(fromBoss) {
    const s = this.game.player;
    // Pick 3 random upgrades, respecting level caps
    let pool = UPGRADE_POOL.filter((u) => {
      if (u.id === 'growth') return true;
      const lvl = u.id === 'shield' ? s.up.shield : s.up[u.id] || 0;
      return lvl < u.max;
    });
    const picks = [];
    while (picks.length < 3 && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool[idx]);
      pool.splice(idx, 1);
    }

    $('#upgradeCards').innerHTML = picks.map((u, i) => {
      const lvl = u.id === 'shield' ? s.up.shield : u.id === 'growth' ? '' : (s.up[u.id] || 0);
      const lvlText = u.id === 'growth' ? 'Instant' : `Lv ${lvl} / ${u.max}`;
      return `<div class="upgrade-card" data-idx="${i}">
        <img src="assets/ui/${u.icon}.png" alt="${u.name}">
        <h3>${u.name}</h3>
        <p>${u.desc}</p>
        <span class="lvl">${lvlText}</span>
      </div>`;
    }).join('');

    $('#upgradeCards').querySelectorAll('.upgrade-card').forEach((card) => {
      card.addEventListener('click', () => {
        const u = picks[Number(card.dataset.idx)];
        if (!u) return;
        AudioSys.select();
        u.apply(this.game.player);
        this.game.evolutions = (this.game.evolutions || 0) + 1;
        if (window.Quests) Quests.event('evolve', 1);
        Analytics.evolutionPick(u.id);
        closeModal('modalUpgrade');
        if (fromBoss) this.toast(`${u.name} acquired!`);
        this.game.resume();
      }, { once: true });
    });

    AudioSys.levelup();
    openModal('modalUpgrade');
  },

  /* ---------------- Device-local practice pass ---------------- */
  renderSeason() {
    const now = Date.now();
    const status = LocalSeason.sync(this.save, now);
    if (status.changed) this.persist();
    const date = (ms) => new Date(ms).toISOString().slice(0, 10);
    $('#seasonDates').textContent = `${date(status.period.start)} - ${date(status.period.end - 1)}`;
    $('#seasonXp').textContent = status.blocked ? 'N/A' : status.state.xp.toLocaleString('en-US');
    $('#seasonEvent').textContent = status.blocked ? 'Check the device clock to resume local rewards.'
      : LocalSeason.isWeekend(now) ? `WEEKEND BONUS ACTIVE - +${GameConfig.economy.weekendSoloCoins} COINS PER SOLO RUN`
        : `WEEKEND BONUS - +${GameConfig.economy.weekendSoloCoins} COINS PER SOLO RUN ON SATURDAY AND SUNDAY UTC`;
    const list = $('#seasonList');
    list.innerHTML = LocalSeason.tiers.map((tier) => {
      const claimed = !status.blocked && status.state.claimed.includes(tier.id);
      const ready = !status.blocked && status.state.xp >= tier.xp;
      return `<div class="season-tier"><div class="season-tier-info"><strong>TIER ${tier.id}</strong><small>${tier.xp} XP &bull; ${tier.reward} COINS</small></div>` +
        `<button class="btn${ready && !claimed ? ' gold' : ''}" data-tier="${tier.id}" ${!ready || claimed ? 'disabled' : ''}>${claimed ? 'CLAIMED' : ready ? `CLAIM +${tier.reward}` : 'LOCKED'}</button></div>`;
    }).join('');
    list.querySelectorAll('[data-tier]').forEach((button) => {
      button.addEventListener('click', () => {
        const reward = LocalSeason.claim(this.save, Number(button.dataset.tier));
        if (reward > 0) {
          this.save.coins += reward;
          this.persist();
          AudioSys.coin();
          this.toast(`Local pass reward +${reward} coins`);
        }
        this.renderSeason();
      });
    });
  },

  /* ---------------- Daily missions and local check-in ---------------- */
  _checkinStatus() {
    const today = new Date().toISOString().slice(0, 10);
    const daily = this.save.daily;
    const last = typeof daily.lastClaim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(daily.lastClaim)
      ? daily.lastClaim : '';
    const previous = last ? Date.parse(`${last}T00:00:00Z`) : NaN;
    const days = Number.isFinite(previous) ? (Date.parse(`${today}T00:00:00Z`) - previous) / 86400000 : Infinity;
    const streak = Number.isFinite(daily.streak) ? Math.max(0, Math.floor(daily.streak)) : 0;
    const nextStreak = days === 1 ? streak + 1 : 1;
    const rewards = [15, 20, 25, 30, 40, 50, 75];
    return { today, days, streak, nextStreak, reward: rewards[(nextStreak - 1) % rewards.length] };
  },

  renderCheckin() {
    const state = this._checkinStatus();
    const button = $('#btnCheckin');
    if (state.days <= 0) {
      $('#checkinStreak').textContent = state.days === 0 ? `Day ${state.streak} claimed` : 'Check device clock';
      $('#checkinNote').textContent = state.days === 0 ? 'Come back after 00:00 UTC.' : 'The last claim is in the future.';
      button.textContent = state.days === 0 ? 'CLAIMED' : 'UNAVAILABLE';
      button.disabled = true;
      return;
    }
    $('#checkinStreak').textContent = `Day ${state.nextStreak} reward`;
    $('#checkinNote').textContent = 'Claim once per UTC day on this device. Rewards repeat every 7 days.';
    button.textContent = `CLAIM +${state.reward}`;
    button.disabled = false;
  },

  claimCheckin() {
    const state = this._checkinStatus();
    if (state.days <= 0) return;
    this.save.daily = { lastClaim: state.today, streak: state.nextStreak };
    this.save.coins += state.reward;
    this.persist();
    this.renderCheckin();
    AudioSys.coin();
    this.toast(`Daily check-in +${state.reward} coins`);
  },

  renderQuests() {
    this.renderCheckin();
    const list = $('#questList');
    const items = window.Quests ? Quests.list() : [];
    list.innerHTML = items.map((q) => {
      const pct = Math.min(100, Math.round(q.progress / q.target * 100));
      const done = q.progress >= q.target;
      return `<div class="quest-row">
        <div class="quest-info">
          <h3>${q.title}</h3>
          <p>${q.desc}</p>
          <div class="quest-bar"><div class="quest-fill" style="width:${pct}%"></div></div>
          <span class="quest-count">${Math.min(q.progress, q.target)} / ${q.target}</span>
        </div>
        <button class="btn quest-claim" data-id="${q.id}" ${q.claimed ? 'disabled' : ''}>
          ${q.claimed ? 'DONE' : done ? `CLAIM +${q.reward}` : `+${q.reward} coins`}
        </button>
      </div>`;
    }).join('');

    list.querySelectorAll('.quest-claim').forEach((b) => {
      b.addEventListener('click', () => {
        const reward = window.Quests ? Quests.claim(b.dataset.id) : 0;
        if (reward > 0) {
          this.save.coins += reward;
          this.persist();
          AudioSys.coin();
          this.toast(`Mission reward +${reward} coins`);
        }
        this.renderQuests();
      }, { once: true });
    });
  },

  /* ---------------- End of match ---------------- */
  showEnd(summary) {
    const s = this.save;
    const E = GameConfig.economy;
    const num = (n) => Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
    const score = num(summary.score), kills = num(summary.kills);
    const time = Number.isFinite(summary.time) ? num(summary.time) : null;
    const length = num(summary.length);
    const peakLength = Number.isFinite(summary.peakLength) ? num(summary.peakLength) : null;
    const placement = Number.isFinite(summary.placement) && summary.placement > 0 ? num(summary.placement) : null;
    const population = Number.isFinite(summary.population) && summary.population >= placement ? num(summary.population) : null;
    const mode = summary.mode === 'online' ? 'online' : 'solo';
    const evolutions = Number.isFinite(summary.evolutions) ? num(summary.evolutions) : null;
    const bossKills = Number.isFinite(summary.bossKills) ? num(summary.bossKills) : null;
    const bossScore = Number.isFinite(summary.bossScore) ? num(summary.bossScore) : null;
    const baseCoins = Math.max(E.coinMin, Math.floor(score / E.coinDivisor));
    const geneCoins = (evolutions || 0) * E.evolutionCoins;
    const bossCoins = (bossKills || 0) * E.bossCoins;
    const now = Date.now();
    const pass = LocalSeason.addXp(s, score, now);
    const weekendCoins = !pass.blocked && mode === 'solo' && LocalSeason.isWeekend(now) ? E.weekendSoloCoins : 0;
    const reward = baseCoins + geneCoins + bossCoins + weekendCoins;
    const oldBest = s.best;
    s.best = Math.max(oldBest, score);
    s.coins += reward;
    s.kills += kills;
    s.games += 1;
    s.bosses += bossKills || 0;
    s.evolutionsTotal += evolutions || 0;

    if (window.Quests) {
      Quests.event('score', score);
      Quests.event('grow', peakLength === null ? length : peakLength);
      Quests.event('play', 1);
    }
    const unlocked = REGIONS.filter((r) => r.unlockAt > oldBest && r.unlockAt <= s.best);
    const region = REGIONS.find((r) => r.id === summary.region) || REGIONS[0];
    s.history.unshift({
      date: new Date().toISOString(), mode, region: region.id, score, kills, time,
      length, peakLength, placement, population, evolutions, bossKills, reward,
      weekendCoins, passXp: pass.gain,
    });
    s.history = s.history.slice(0, 20);
    this.persist();
    // A saved online result must neither hold a room slot nor be paid again
    // after a reload. Play Again retains the room code, not the old token.
    if (mode === 'online') NetClient.disconnect();

    const placeLabel = placement && population ? `#${placement} / ${population}` : 'N/A';
    const geneLabel = evolutions === null ? 'N/A' : String(evolutions);
    const bossLabel = bossKills === null ? 'N/A' : String(bossKills);
    const isRecord = score > oldBest && score > 0;
    $('#endTitle').textContent = isRecord ? 'NEW PERSONAL BEST!' : 'RUN COMPLETE';
    $('#endMode').textContent = mode === 'online' ? 'ONLINE ROOM' : this._currentTrialSkin ? 'SOLO - SKIN TRIAL' : 'SOLO ARENA';
    $('#endScore').textContent = score.toLocaleString('en-US');
    const stat = (label, value) => `<div class="result-stat"><b>${value}</b><small>${label}</small></div>`;
    $('#endStats').innerHTML =
      stat(mode === 'online' ? 'ROOM PLACE' : 'ARENA PLACE', placeLabel) +
      stat('KOs', kills) + stat('PEAK LENGTH', peakLength === null ? 'N/A' : peakLength) +
      stat('SURVIVED', time === null ? 'N/A' : `${time}s`) + stat('FINAL LENGTH', length) +
      stat('GENES CHOSEN', geneLabel) + stat('BOSSES DEFEATED', bossLabel) +
      stat('PERSONAL BEST', s.best.toLocaleString('en-US')) +
      `<div class="result-reward"><b>+${reward} COINS</b> &nbsp; ` +
      (mode === 'online' ? `Run ${baseCoins} (genes and bosses unavailable)` : `Run ${baseCoins} + genes ${geneCoins} + boss ${bossCoins}`) +
      (weekendCoins ? ` + weekend ${weekendCoins}` : '') +
      (bossScore ? `<br>Boss score bonus: +${bossScore} (included above)` : '') +
      (pass.blocked ? '<br>Local pass unavailable: check device clock.' : `<br>Local practice pass: +${pass.gain} XP`) + '</div>';
    $('#endUnlock').textContent = unlocked.length
      ? `New arena unlocked: ${unlocked.map((r) => r.name).join(', ')}!` : '';
    $('#shareResult').textContent = '';
    this._lastShareText = `I scored ${score} in SNAKE: Evolution Zone (${mode === 'online' ? 'online room' : 'solo arena'}).` +
      (placement && population ? ` Placement #${placement} of ${population}.` : '') +
      ` ${kills} KOs${peakLength === null ? '' : `, peak length ${peakLength}`}.`;
    if (unlocked.length) { AudioSys.coin(); this._confetti(); }
    AudioSys.playMusic('menu');
    openModal('modalEnd');
  },

  async shareResult() {
    if (!this._lastShareText) return;
    const message = this._lastShareText;
    const url = `${location.origin}${location.pathname}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SNAKE: Evolution Zone', text: message, url });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(`${message} ${url}`);
        $('#shareResult').textContent = 'Result copied to clipboard.';
        return;
      } catch (error) { /* Show selectable text instead. */ }
    }
    $('#shareResult').textContent = `${message} ${url}`;
    $('#shareResult').style.userSelect = 'text';
  },

  /* ---------------- Regions ---------------- */
  renderRegions() {
    const grid = $('#regionGrid');
    grid.innerHTML = REGIONS.map((r) => {
      const unlocked = this.save.best >= r.unlockAt;
      const selected = this.save.region === r.id;
      const progress = r.unlockAt ? Math.min(100, Math.floor(this.save.best / r.unlockAt * 100)) : 100;
      return `<div class="tile${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}">
        <img class="thumb" src="${r.thumb}" alt="${r.name}">
        <h3>${r.name}</h3><p>${r.desc}</p>
        <p class="arena-boss">SHADOW SERPENT &bull; ${r.bossAt} SCORE</p>
        <div class="arena-progress" aria-hidden="true"><span style="width:${progress}%"></span></div>
        <p>${unlocked ? 'Arena unlocked' : `Best score ${this.save.best} / ${r.unlockAt}`}</p>
        <button class="btn${selected ? ' gold' : ''}" data-region="${r.id}" ${unlocked ? '' : 'disabled'}>
          ${selected ? 'SELECTED' : unlocked ? 'SELECT' : 'LOCKED'}
        </button>
      </div>`;
    }).join('');
    grid.querySelectorAll('[data-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const region = REGIONS.find((r) => r.id === btn.dataset.region);
        if (!region || this.save.best < region.unlockAt) return;
        AudioSys.click();
        this.save.region = region.id;
        this.persist();
        Analytics.regionSelect(region.id);
        this.renderRegions();
      });
    });
  },

  /* ---------------- Shop ---------------- */
  renderSkins() {
    const skins = Sprites.skinDefs;
    if (!skins.some((skin) => skin.id === this._previewSkin)) this._previewSkin = this.save.skin;
    const selected = skins.find((skin) => skin.id === this._previewSkin) || skins[0];
    const owned = this.save.bought.includes(selected.id);
    const equipped = this.save.skin === selected.id;
    $('#skinName').textContent = selected.name;
    $('#skinDescription').textContent = selected.description;
    $('#skinEffect').textContent = `${selected.effect.toUpperCase()} - COSMETIC ONLY`;
    $('#skinRarity').textContent = selected.rarity.toUpperCase();
    $('#skinRarity').dataset.rarity = selected.rarity;
    $('#skinCount').textContent = `${skins.filter((sk) => this.save.bought.includes(sk.id)).length} / ${skins.length} OWNED`;
    const action = $('#skinAction');
    action.textContent = equipped ? 'IN USE' : owned ? 'USE SKIN' : `BUY FOR ${selected.price} COINS`;
    action.disabled = equipped;
    const trial = $('#skinTry');
    trial.disabled = owned;
    trial.textContent = owned ? 'OWNED' : 'TRY IN SOLO';
    Sprites.drawPreview($('#skinPreview'), selected.id);

    const grid = $('#skinGrid');
    grid.innerHTML = skins.map((sk) => {
      const hasSkin = this.save.bought.includes(sk.id);
      const label = this.save.skin === sk.id ? 'IN USE' : hasSkin ? 'OWNED' : `${sk.price} COINS`;
      return `<button class="skin-card${sk.id === selected.id ? ' is-preview' : ''}" data-preview-skin="${sk.id}" aria-pressed="${sk.id === selected.id}">
        <img src="assets/skins/${sk.id}-head.png" alt=""><strong>${sk.name}</strong><small>${sk.rarity.toUpperCase()} &bull; ${label}</small>
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-preview-skin]').forEach((button) => {
      button.addEventListener('click', () => {
        this._previewSkin = button.dataset.previewSkin;
        AudioSys.click();
        this.renderSkins();
      });
    });
  },

  useOrBuySkin() {
    const skin = Sprites.skinDefs.find((sk) => sk.id === this._previewSkin);
    if (!skin || this.save.skin === skin.id) return;
    if (!this.save.bought.includes(skin.id)) {
      if (this.save.coins < skin.price) {
        AudioSys.hurt();
        this.toast('Not enough coins for this skin');
        return;
      }
      this.save.coins -= skin.price;
      this.save.bought.push(skin.id);
      AudioSys.coin();
      Analytics.skinBuy(skin.id, skin.price);
    } else {
      AudioSys.click();
    }
    this.save.skin = skin.id;
    this.persist();
    this.renderSkins();
  },

  trySkin() {
    const skin = Sprites.skinDefs.find((sk) => sk.id === this._previewSkin);
    if (!skin || this.save.bought.includes(skin.id)) return;
    AudioSys.init(); AudioSys.click();
    this._lastMode = 'solo';
    this._pendingTrialSkin = skin.id;
    if (!this.save.tutorialSeen) {
      this.save.tutorialSeen = true;
      this.persist();
      openModal('modalTutorial');
      return;
    }
    const trial = this._pendingTrialSkin;
    this._pendingTrialSkin = null;
    this.startGame(trial);
  },

  /* Celebration confetti inside the end dialog */
  _confetti() {
    const dialog = document.querySelector('#modalEnd .dialog');
    if (!dialog) return;
    const holder = document.createElement('div');
    holder.className = 'confetti';
    const colors = ['#ffe148', '#ff719b', '#6adfff', '#91ff71', '#bf8cff', '#ff9a56'];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('i');
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = `${1.6 + Math.random() * 1.7}s`;
      piece.style.animationDelay = `${Math.random() * 0.9}s`;
      holder.appendChild(piece);
    }
    dialog.appendChild(holder);
    setTimeout(() => holder.remove(), 4500);
  },

  /* ---------------- Stats & settings ---------------- */
  refreshCoins() {
    document.querySelectorAll('.coins').forEach((el) => {
      el.textContent = this.save.coins;
    });
  },

  refreshStats() {
    const s = this.save;
    const skin = Sprites.skinDefs.find((x) => x.id === s.skin);
    $('#statName').textContent = s.playerName;
    $('#statBest').textContent = s.best;
    $('#statKills').textContent = s.kills;
    $('#statGames').textContent = s.games;
    const unlockedCount = REGIONS.filter((r) => s.best >= r.unlockAt).length;
    $('#statRegions').textContent = `${unlockedCount} / ${REGIONS.length}`;
    $('#statSkin').textContent = skin ? skin.name : 'Blue Snake';
    const achievements = [
      { name: 'First Run', detail: 'Finish a run', earned: s.games >= 1 },
      { name: 'Arena Hunter', detail: 'Earn 10 total KOs', earned: s.kills >= 10 },
      { name: 'Rising Star', detail: 'Reach a 1,500 best score', earned: s.best >= 1500 },
      { name: 'Genetic Explorer', detail: 'Choose 5 genes (tracked from 2.0)', earned: s.evolutionsTotal >= 5 },
      { name: 'Shadow Breaker', detail: 'Defeat the boss (tracked from 2.0)', earned: s.bosses >= 1 },
      { name: 'Zone Voyager', detail: 'Unlock all 5 arenas', earned: unlockedCount === REGIONS.length },
    ];
    $('#achievementList').innerHTML = achievements.map((item) =>
      `<div class="achievement-row${item.earned ? ' is-earned' : ''}"><div><b>${item.name}</b><br><span>${item.detail}</span></div><span>${item.earned ? 'EARNED' : 'LOCKED'}</span></div>`
    ).join('');
    const runs = s.history.filter((run) => run && typeof run === 'object').slice(0, 20);
    $('#historyList').innerHTML = runs.length ? runs.map((run) => {
      const region = REGIONS.find((r) => r.id === run.region) || REGIONS[0];
      const mode = run.mode === 'online' ? 'Online room' : 'Solo';
      const date = typeof run.date === 'string' ? escapeHtml(run.date.slice(0, 10)) : '';
      const score = Number.isFinite(run.score) ? Math.max(0, Math.floor(run.score)) : 0;
      const place = Number.isFinite(run.placement) && Number.isFinite(run.population)
        ? ` &bull; #${Math.floor(run.placement)} / ${Math.floor(run.population)}` : '';
      return `<div class="history-row"><div><b>${mode} &bull; ${region.name}</b><br><small>${date}${place}</small></div><b>${score}</b></div>`;
    }).join('') : '<div class="history-row"><small>No recorded runs yet.</small></div>';
  },

  refreshSettings() {
    const snd = $('#soundToggle');
    const mus = $('#musicToggle');
    snd.textContent = this.save.sfx ? 'ON' : 'OFF';
    snd.classList.toggle('off', !this.save.sfx);
    mus.textContent = this.save.music ? 'ON' : 'OFF';
    mus.classList.toggle('off', !this.save.music);
    $('#musicVol').value = Math.round(this.save.musicVol * 100);
    $('#sfxVol').value = Math.round(this.save.sfxVol * 100);
    $('#nameInput').value = this.save.playerName;
    $('#controlToggle').textContent = this.save.controlStyle.toUpperCase();
    $('#handToggle').textContent = this.save.steerSide.toUpperCase();
  },
};

/* ---------------- Small helpers ---------------- */
function $(sel) { return document.querySelector(sel); }
function openModal(id) { $(`#${id}`).classList.add('show'); }
function closeModal(id) { $(`#${id}`).classList.remove('show'); }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
