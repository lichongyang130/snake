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
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      this.save = raw ? JSON.parse(raw) : null;
    } catch (e) { this.save = null; }
    if (!this.save || typeof this.save !== 'object') {
      this.save = {
        best: 0, coins: 0, kills: 0, games: 0,
        skin: 'blue-snake', region: 'meadow',
        bought: ['blue-snake'],
        sfx: true, music: false,
        musicVol: 0.55, sfxVol: 0.8,
        perf: false,
        tutorialSeen: false,
      };
    }
    if (!Array.isArray(this.save.bought)) this.save.bought = ['blue-snake'];
    if (typeof this.save.musicVol !== 'number') this.save.musicVol = 0.55;
    if (typeof this.save.sfxVol !== 'number') this.save.sfxVol = 0.8;
    if (typeof this.save.perf !== 'boolean') this.save.perf = false;
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
  },

  persist() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    this.refreshCoins();
    this.refreshStats();
  },

  /* ---------------- Boot ---------------- */
  init(game, onlineGame) {
    this.game = game;
    this.onlineGame = onlineGame || null;
    this._lastMode = 'solo';
    this.loadSave();
    this._applyPerf();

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
      this._lastMode === 'online' ? this.startOnline() : this.startGame();
    });
    $('#btnOnline').addEventListener('click', () => {
      AudioSys.init(); AudioSys.click();
      if (!NetClient.available()) {
        this.toast('Online server unavailable - run the Node server');
        return;
      }
      this._lastMode = 'online';
      if (!this.save.tutorialSeen) {
        this.save.tutorialSeen = true;
        this.persist();
        openModal('modalTutorial');
        return;
      }
      this.startOnline();
    });

    // Daily missions
    $('#btnQuests').addEventListener('click', () => {
      AudioSys.init(); AudioSys.click();
      this.renderQuests();
      openModal('modalQuests');
    });
    $('#btnQuestsClose').addEventListener('click', () => {
      AudioSys.click();
      closeModal('modalQuests');
    });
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
      this._lastMode === 'online' ? this.startOnline() : this.startGame();
    });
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

    // Settings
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
    $('#btnResetSave').addEventListener('click', () => {
      AudioSys.click();
      if (confirm('Reset all local progress? (coins, scores, skins)')) {
        localStorage.removeItem(SAVE_KEY);
        this.loadSave();
        AudioSys.setMusic(this.save.music);
        AudioSys.setSfx(this.save.sfx);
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
      if (e.key === 'Enter' || e.key === 'r' || e.key === 'R' || e.code === 'Space') {
        e.preventDefault();
        AudioSys.click();
        closeModal('modalEnd');
        this._lastMode === 'online' ? this.startOnline() : this.startGame();
      }
    });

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
    if (this.onlineGame) Object.assign(this.onlineGame.hooks, game.hooks);

    // Apply saved settings
    AudioSys.sfxOn = this.save.sfx;
    AudioSys.musicOn = this.save.music;
    AudioSys.setSfxVol(this.save.sfxVol);
    AudioSys.setMusicVol(this.save.musicVol);

    this.refreshAll();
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
      : 'Click RESUME, then use the arrow keys, WASD, mouse, or on-screen arrows.';
    openModal('modalPause');
  },

  refreshAll() {
    this.refreshCoins();
    this.refreshSettings();
    this.refreshStats();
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

  _resetBossHud() {
    $('#bossHud').classList.remove('show');
    $('#bossHp').style.width = '100%';
  },

  async startOnline() {
    this._lastMode = 'online';
    closeModal('modalPause');
    closeModal('modalEnd');
    this._shownScore = 0;
    this._resetBossHud();
    this.showPage('game');
    AudioSys.playMusic('game');
    try {
      await this.onlineGame.startOnline(this.save.skin, 'Player');
      Analytics.track('online_join', { skin: this.save.skin });
    } catch (e) {
      this.toast('Connection failed - play solo instead');
      this.showPage('home');
    }
  },

  startGame() {
    this._lastMode = 'solo';
    closeModal('modalPause');
    closeModal('modalEnd');
    this._shownScore = 0;
    this._resetBossHud();
    const region = REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    this.showPage('game');
    AudioSys.playMusic('game');
    this.game.start(region, this.save.skin);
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
      : mode === 'hold' ? 'Touch direction' : g._pointerActive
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

  /* ---------------- Daily missions ---------------- */
  renderQuests() {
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
    const reward = Math.max(E.coinMin, Math.floor(summary.score / E.coinDivisor));

    // New arena unlocks?
    const oldBest = s.best;
    s.best = Math.max(s.best, summary.score);
    s.coins += reward;
    s.kills += summary.kills;
    s.games += 1;

    // Mission progress for finished runs
    if (window.Quests) {
      Quests.event('score', Math.floor(summary.score) || 0);
      Quests.event('grow', Math.floor(summary.length) || 0);
      Quests.event('play', 1);
    }

    const unlocked = REGIONS.filter((r) => r.unlockAt > oldBest && r.unlockAt <= s.best);
    this.persist();

    $('#endTitle').textContent = summary.score >= oldBest && summary.score > 0 ? 'NEW RECORD!' : 'GAME OVER';
    $('#endScore').textContent = summary.score;
    $('#endStats').innerHTML =
      `KOs: <b>${summary.kills}</b> &middot; Survived: <b>${summary.time}s</b> &middot; ` +
      `Final length: <b>${summary.length}</b><br>Reward: <b>+${reward} coins</b>`;
    $('#endUnlock').textContent = unlocked.length
      ? `New arena unlocked: ${unlocked.map((r) => r.name).join(', ')}!`
      : '';
    if (unlocked.length) {
      AudioSys.coin();
      this._confetti();
    }
    AudioSys.playMusic('menu');

    openModal('modalEnd');
  },

  /* ---------------- Regions ---------------- */
  renderRegions() {
    const grid = $('#regionGrid');
    grid.innerHTML = REGIONS.map((r) => {
      const unlocked = this.save.best >= r.unlockAt;
      const selected = this.save.region === r.id;
      return `<div class="tile${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}">
        <img class="thumb" src="${r.thumb}" alt="${r.name}">
        <h3>${r.name}</h3>
        <p>${r.desc}</p>
        <p>${unlocked ? `BOSS at ${r.unlockAt === 0 ? 1400 : r.bossAt} pts` : `Reach ${r.unlockAt} best score`}</p>
        <button class="btn${selected ? ' gold' : ''}" data-region="${r.id}" ${unlocked ? '' : 'disabled'}>
          ${selected ? 'SELECTED' : unlocked ? 'SELECT' : 'LOCKED'}
        </button>
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = REGIONS.find((x) => x.id === btn.dataset.region);
        if (!r || this.save.best < r.unlockAt) return;
        AudioSys.click();
        this.save.region = r.id;
        this.persist();
        Analytics.regionSelect(r.id);
        this.renderRegions();
      });
    });
  },

  /* ---------------- Shop ---------------- */
  renderSkins() {
    const grid = $('#skinGrid');
    grid.innerHTML = Sprites.skinDefs.map((sk) => {
      const owned = this.save.bought.includes(sk.id);
      const selected = this.save.skin === sk.id;
      return `<div class="tile${selected ? ' selected' : ''}">
        ${owned ? '' : `<div class="price-tag">${sk.price} coins</div>`}
        <img class="skin-img" src="assets/skins/${sk.id}-head.png" alt="${sk.name}">
        <h3>${sk.name}</h3>
        <p>${owned ? (selected ? 'In use' : 'Owned') : 'Premium skin'}</p>
        <button class="btn${selected ? ' gold' : ''}" data-skin="${sk.id}">
          ${selected ? 'IN USE' : owned ? 'USE' : `BUY ${sk.price}`}
        </button>
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sk = Sprites.skinDefs.find((x) => x.id === btn.dataset.skin);
        if (!sk) return;
        if (!this.save.bought.includes(sk.id)) {
          if (this.save.coins < sk.price) {
            AudioSys.hurt();
            this.toast('Not enough coins!');
            return;
          }
          this.save.coins -= sk.price;
          this.save.bought.push(sk.id);
          AudioSys.coin();
          Analytics.skinBuy(sk.id, sk.price);
        } else {
          AudioSys.click();
        }
        this.save.skin = sk.id;
        this.persist();
        this.renderSkins();
      });
    });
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
    $('#statBest').textContent = s.best;
    $('#statKills').textContent = s.kills;
    $('#statGames').textContent = s.games;
    const unlockedCount = REGIONS.filter((r) => s.best >= r.unlockAt).length;
    $('#statRegions').textContent = `${unlockedCount} / ${REGIONS.length}`;
    $('#statSkin').textContent = skin ? skin.name : 'Blue Snake';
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
