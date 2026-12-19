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
      sfx: true, music: false, musicVol: 0.55, sfxVol: 0.8, voiceOn: true, voiceVol: 0.9,
      greetedOn: '', firstSeenAt: 0, onboarding: null,
      perf: false, render3d: false, adventure3d: true, stage3d: true, tutorialSeen: false, loginSeen: false, landscapeLock: false,
      controlStyle: 'arrows', steerSide: 'left',
      history: [], bosses: 0, evolutionsTotal: 0, supplies: [], giftInbox: [],
      exploration: window.WorldExploration ? WorldExploration.emptyState() : { visited: [], completed: [], chests: [] },
      worldAtlas: window.WorldAtlas ? WorldAtlas.emptyState() : null,
      openWorld: window.OpenWorld ? OpenWorld.emptyState() : null,
      candyMeadow3d: window.CandyMeadowAdventure ? CandyMeadowAdventure.emptyState() : null,
      stageProgress: window.StageCatalog ? StageCatalog.emptyState() : { completed: [] },
      daily: { lastClaim: '', streak: 0 }, season: null,
      lastGoal: null, retentionProgress: 0,
    };
    // Keep the original key and every existing field when adding 2.0 data.
    this.save = Object.assign({}, defaults,
      previous && typeof previous === 'object' && !Array.isArray(previous) ? previous : {});
    const s = this.save;
    // Existing saves predate the login gate. Treat them as returning players
    // rather than taking away their progress; only a genuinely new save starts
    // with loginSeen=false and sees the first-visit screen.
    const hasPreviousSave = previous && typeof previous === 'object' && !Array.isArray(previous);
    if (hasPreviousSave && !Object.prototype.hasOwnProperty.call(previous, 'loginSeen')) s.loginSeen = true;
    if (typeof s.loginSeen !== 'boolean') s.loginSeen = false;
    for (const key of ['best', 'coins', 'kills', 'games', 'bosses', 'evolutionsTotal']) {
      if (!Number.isFinite(s[key]) || s[key] < 0) s[key] = defaults[key];
    }
    if (typeof s.playerName !== 'string') s.playerName = defaults.playerName;
    const cleanName = typeof Moderation !== 'undefined'
      ? Moderation.sanitizeNickname(s.playerName)
      : { name: s.playerName.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 14) };
    s.playerName = cleanName.name || defaults.playerName;
    if (!Array.isArray(s.bought)) s.bought = ['blue-snake'];
    s.bought = [...new Set([...s.bought, 'blue-snake'])];
    if (!Sprites.skinDefs.some((skin) => skin.id === s.skin)) s.skin = 'blue-snake';
    if (!s.bought.includes(s.skin)) s.bought.push(s.skin);
    if (!REGIONS.some((region) => region.id === s.region)) s.region = 'meadow';
    s.exploration = window.WorldExploration
      ? WorldExploration.normalizeState(s.exploration) : { visited: [], completed: [], chests: [] };
    if (window.WorldAtlas) {
      // The defaults above contain an empty atlas. Do not mistake that default
      // for an existing versioned atlas when importing an older save.
      if (!previous || !Object.prototype.hasOwnProperty.call(previous, 'worldAtlas')) s.worldAtlas = null;
      // Migrate legacy zone IDs once into the independent eight-world atlas.
      // The original `exploration` field remains untouched for old Solo runs.
      WorldAtlas.migrateSave(s);
      s.worldAtlas = WorldAtlas.normalizeState(s.worldAtlas);
    } else if (!s.worldAtlas) s.worldAtlas = null;
    if (window.OpenWorld) {
      // Open World has its own persistent inventory and quest chain. Older
      // saves simply start with an empty Candy Meadow state.
      s.openWorld = previous && Object.prototype.hasOwnProperty.call(previous, 'openWorld')
        ? OpenWorld.normalizeState(s.openWorld) : OpenWorld.emptyState();
    } else s.openWorld = null;
    if (window.CandyMeadowAdventure) {
      s.candyMeadow3d = previous && Object.prototype.hasOwnProperty.call(previous, 'candyMeadow3d')
        ? CandyMeadowAdventure.normalizeState(s.candyMeadow3d) : CandyMeadowAdventure.emptyState();
    } else s.candyMeadow3d = null;
    s.stageProgress = window.StageCatalog
      ? StageCatalog.normalizeState(s.stageProgress) : { completed: [] };
    if (!Array.isArray(s.history)) s.history = [];
    s.history = s.history.slice(0, 20);
    if (!Array.isArray(s.supplies)) s.supplies = [];
    s.supplies = s.supplies.filter((id) => AdventureSupplies.some((item) => item.id === id)).slice(0, 2);
    if (!Array.isArray(s.giftInbox)) s.giftInbox = [];
    s.giftInbox = s.giftInbox.filter((id) => AdventureItem(id) && AdventureItem(id).type === 'skill');
    if (!s.daily || typeof s.daily !== 'object' || Array.isArray(s.daily)) s.daily = defaults.daily;
    if (s.controlStyle !== 'joystick') s.controlStyle = 'arrows';
    if (s.steerSide !== 'right') s.steerSide = 'left';
    if (typeof s.musicVol !== 'number') s.musicVol = defaults.musicVol;
    if (typeof s.sfxVol !== 'number') s.sfxVol = defaults.sfxVol;
    if (typeof s.voiceOn !== 'boolean') s.voiceOn = defaults.voiceOn;
    if (typeof s.voiceVol !== 'number') s.voiceVol = defaults.voiceVol;
    if (typeof s.greetedOn !== 'string') s.greetedOn = defaults.greetedOn;
    if (typeof s.perf !== 'boolean') s.perf = false;
    if (typeof s.render3d !== 'boolean') s.render3d = false;
    // Ordinary Play Adventure uses the real 3D renderer by default. This is
    // independent from the legacy lobby renderer and the forty-stage setting.
    if (typeof s.adventure3d !== 'boolean') s.adventure3d = true;
    // Forty-stage runs are immersive by default. This is separate from the
    // legacy experimental renderer so old saves keep their original default.
    if (typeof s.stage3d !== 'boolean') s.stage3d = true;
    if (typeof s.landscapeLock !== 'boolean') s.landscapeLock = false;
    if (!Number.isFinite(s.firstSeenAt) || s.firstSeenAt <= 0) {
      // Older saves have no true cohort start. Start measuring at this upgrade
      // instead of treating their previous lastSeen as a fabricated first run.
      s.firstSeenAt = Date.now();
    }
    if (window.Onboarding) Onboarding.ensure(s, previous);
    LocalProgress.ensure(s);
    if (!Number.isFinite(s.retentionProgress) || s.retentionProgress < 0) s.retentionProgress = 0;
    if (!s.lastGoal || typeof s.lastGoal !== 'object' || Array.isArray(s.lastGoal)) s.lastGoal = null;
    // Import the old quest key once, keeping its current-day progress and flags.
    Quests.bind(s, SAVE_KEY);
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  },

  persist() {
    // Deliberately uncaught: callers (world select, challenge rollover, reward
    // commits) detect a failed write by the throw and roll back with their own
    // player-facing message. Uncaught paths surface via the global error toast.
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    this.refreshCoins();
    this.refreshStats();
    this.refreshHome();
    $('#supplyCount').textContent = `${this.save.supplies.length} / 2`;
    // Debounced cloud push; a no-op unless the cloudSync feature is enabled.
    if (window.CloudSync && !CloudSync._applying) CloudSync.schedulePush(this.save);
  },

  // Currency, inventory and claim flags are committed together; restore memory on failure.
  commitLocalReward(mutate, failureMessage = 'Unable to save the reward on this device. Please try again.') {
    const before = JSON.stringify(this.save);
    let result;
    try {
      result = mutate();
      if (!result) return null;
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch (e) {
      this.save = JSON.parse(before);
      Quests.rebind(this.save);
      this.toast(failureMessage);
      return null;
    }
    this.refreshCoins(); this.refreshStats(); this.refreshHome();
    $('#supplyCount').textContent = `${this.save.supplies.length} / 2`;
    return result;
  },

  /* ---------------- Boot ---------------- */
  init(game, onlineGame, trustedGame) {
    this.game = game;
    this.onlineGame = onlineGame || null;
    this.trustedGame = trustedGame || null;
    // Coin pulses clean themselves up so the next change can animate too.
    document.addEventListener('animationend', (e) => {
      if (e.animationName === 'coin-bump' && e.target.classList) e.target.classList.remove('bumped');
    });
    // Concept paintings are optional decoration. Use the original item icon
    // when one exists, or hide only the failed decorative image.
    document.addEventListener('error', (event) => {
      const img = event.target;
      if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-art-fallback')) return;
      const fallback = img.dataset.artFallback;
      if (fallback && img.src !== new URL(fallback, document.baseURI).href) img.src = fallback;
      else img.hidden = true;
    }, true);
    this._lastMode = 'solo';
    this._missionTab = 'today';
    this._pendingTrialSkin = null;
    this._currentTrialSkin = null;
    this._tutorialReplay = false;
    this._rookieView = 'welcome';
    this._rookieStep = 1;
    this._rookieSummary = null;
    this._rookieTutorialPending = false;
    this._returnerGift = null;
    this._nextGoal = null;
    this._lastSummary = null;
    this._checkpointRecord = null;
    this._lastGhostShareUrl = '';
    this._returnGoal = null;
    this._unlockPreview = null;
    this._pendingOnlineOptions = {};
    this._lastOnlineOptions = {};
    this._pendingSoloOptions = null;
    this._lastSoloOptions = {};
    const query = new URLSearchParams(location.search);
    const friendSeed = (query.get('seed') || '').trim().slice(0, 64);
    const friendRegion = query.get('world') || '';
    const friendGhost = window.RetentionSession ? RetentionSession.decodeGhost(query.get('ghost') || '') : null;
    this._friendSeed = friendSeed;
    this._friendRegion = friendRegion;
    if (friendSeed || friendGhost) {
      this._pendingSoloOptions = {};
      if (friendSeed) this._pendingSoloOptions.seed = friendSeed;
      if (friendGhost) this._pendingSoloOptions.friendGhost = friendGhost;
      if (friendRegion && REGIONS.some((region) => region.id === friendRegion)) {
        this._pendingSoloOptions.regionId = friendRegion;
      }
    }
    this._inviteCode = query.get('room') || '';
    if (this._inviteCode) $('#onlineLabel').textContent = 'JOIN PRIVATE ROOM';
    this.loadSave();
    if (this._pendingSoloOptions && this._pendingSoloOptions.regionId) {
      this.save.region = this._pendingSoloOptions.regionId;
    }
    // ?render=3d seeds the in-memory save so deep links and tests can open
    // the arena in the experimental 3D layer without touching stored data.
    if (new URLSearchParams(location.search).get('render') === '3d') this.save.render3d = true;
    // Returning-player gift: tiers out after 3 / 7 days away, once per gap.
    // Commit the timestamp, coins and items together. A blocked storage write
    // must not leave a gift in memory or make it look successfully claimed.
    const beforeBootRetention = JSON.stringify(this.save);
    const returner = LocalRetention.returnerGift(this.save);
    let bootRetentionSaved = true;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch (e) {
      bootRetentionSaved = false;
      this.save = JSON.parse(beforeBootRetention);
      Quests.rebind(this.save);
      this.toast('Unable to save returning-player progress on this device. Please try again.');
    }
    if (bootRetentionSaved) {
      this.refreshCoins(); this.refreshStats(); this.refreshHome();
      $('#supplyCount').textContent = `${this.save.supplies.length} / 2`;
      if (window.CloudSync && !CloudSync._applying) CloudSync.schedulePush(this.save);
      if (returner) {
        this._returnerGift = returner;
        const itemNames = returner.items.map((id) => {
          const item = AdventureItem(id);
          return item ? item.name : id;
        }).join(', ');
        Analytics.track('returner_gift', { tier: returner.tier, coins: returner.coins, items: returner.items.slice() });
        this.toast(`Welcome back! +${returner.coins} coins + ${itemNames}`);
      }
      if (window.Analytics) Analytics.retention(this.save);
    }
    this._tickUtcCountdown();
    setInterval(() => this._tickUtcCountdown(), 1000);
    this._applyPerf();
    this._applyRender3d();
    this._applyControls();

    // Page navigation
    document.querySelectorAll('[data-page]').forEach((el) => {
      el.addEventListener('click', () => {
        this.showPage(el.dataset.page);
        const target = el.dataset.page === 'home' ? $('#btnStart') : $(`#page-${el.dataset.page} .heading button`);
        if (target) target.focus();
      });
    });
    $('#worldConfirm').addEventListener('click', () => {
      this.showPage('home');
      $('#btnStart').focus({ preventScroll: true });
    });

    // First-visit login gate. Provider buttons intentionally explain their
    // unavailable state instead of pretending that an OAuth login succeeded.
    $('#btnGoogleLogin').addEventListener('click', () => this._loginUnavailable('Google sign-in'));
    $('#btnGithubLogin').addEventListener('click', () => this._loginUnavailable('GitHub sign-in'));
    $('#btnLoginRegister').addEventListener('click', () => this.openRegistration());
    $('#btnRegisterBack').addEventListener('click', () => this.closeRegistration());
    $('#btnRegisterLogin').addEventListener('click', () => this.closeRegistration());
    $('#btnRegisterSound').addEventListener('click', () => {
      if (window.RegisterAmbience) RegisterAmbience.toggle();
    });
    $('#registerForm').addEventListener('submit', (event) => this._submitRegistration(event));
    $('#registerForm').addEventListener('input', (event) => {
      if (event.target && event.target.matches('input')) event.target.removeAttribute('aria-invalid');
    });
    $('#btnGuestContinue').addEventListener('click', () => this.continueAsGuest());

    // Home
    $('#btnStart').addEventListener('click', () => {
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      if (!this.save.tutorialSeen && !this._pendingSoloOptions) {
        this._rememberTutorial();
        this._openFirstGuide();
        return;
      }
      this._launchSolo();
    });
    $('#btnOpenWorld').addEventListener('click', () => this.startOpenWorld());
    $('#btnCandyMeadow3D').addEventListener('click', () => this.startCandyMeadow3D());
    $('#btnOpenWorldInteract').addEventListener('click', () => this.openOpenWorldInteraction());
    $('#btnCandyFight').addEventListener('click', () => this.fightCandyBoss());
    $('#btnOpenWorldClose').addEventListener('click', () => this.closeOpenWorld());
    $('#openWorldDialogActions').addEventListener('click', (event) => {
      const button = event.target.closest('[data-open-world-action]');
      if (button) this.performOpenWorldAction(button.dataset.openWorldAction);
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key.toLowerCase() !== 'e') return;
      const target = event.target;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const game = this._activeGame();
      if (!game || !game.openWorldRun || !game.openWorld || !game.running || game.paused || $('#modalOpenWorld').classList.contains('show')) return;
      event.preventDefault();
      this.openOpenWorldInteraction();
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key.toLowerCase() !== 'f') return;
      const target = event.target;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const game = this._activeGame();
      if (!game || !game.candyMeadowRun || !game.openWorld || !game.running || game.paused ||
          $('#modalOpenWorld').classList.contains('show')) return;
      event.preventDefault();
      this.fightCandyBoss();
    });
    $('#btnTutorialOk').addEventListener('click', () => { AudioSys.select(); this._finishTutorial(false); });
    $('#btnTutorialSkip').addEventListener('click', () => { this._finishTutorial(true); });
    $('#btnRookieStart').addEventListener('click', () => { AudioSys.select(); this._startFromRookie(); });
    $('#btnRookieRetry').addEventListener('click', () => this._retryFromRookie());
    $('#btnRookieSkip').addEventListener('click', () => this._finishRookie(true));
    $('#btnRookieResults').addEventListener('click', () => this._showRookieResults());
    $('#btnRookieMissions').addEventListener('click', () => this._openRookieDestination('missions'));
    $('#btnRookiePass').addEventListener('click', () => this._openRookieDestination('season'));
    $('#btnRookieCheckin').addEventListener('click', () => this._openRookieDestination('checkin'));
    const beginOnline = (options) => {
      if (!NetClient.available()) {
        this.toast('Online server unavailable - run the Node server');
        return;
      }
      this._lastMode = 'online';
      this._pendingTrialSkin = null;
      this._pendingOnlineOptions = options;
      if (!this.save.tutorialSeen) {
        this._rememberTutorial();
        this._openFirstGuide();
        return;
      }
      this.startOnline(options);
    };
    $('#btnOnline').addEventListener('click', () => beginOnline(this._inviteCode ? { roomCode: this._inviteCode } : {}));
    $('#btnPrivate').addEventListener('click', () => beginOnline({ createPrivate: true }));
    $('#btnTrusted').addEventListener('click', () => { this.startTrustedAdventure(); });
    this.refreshLaunch();
    if (window.RemoteConfig && RemoteConfig.onChange) RemoteConfig.onChange(() => this.refreshLaunch());
    $('#btnInvite').addEventListener('click', () => this.openInvite());
    $('#btnInviteClose').addEventListener('click', () => {
      closeModal('modalInvite');
      if (this.onlineGame.running) this.onlineGame.resume();
    });
    $('#btnCopyInvite').addEventListener('click', () => this.copyInvite());
    $('#btnGuideHome').addEventListener('click', () => this.openGuide(false));
    $('#btnExploreHome').addEventListener('click', () => this.openExploration(this.save.region));
    $('#btnStageAtlasHome').addEventListener('click', () => this.openStageAtlas());
    $('#btnStagesClose').addEventListener('click', () => {
      this._stageLaunchToken = (this._stageLaunchToken || 0) + 1;
      closeModal('modalStages');
    });
    $('#stageGrid').addEventListener('click', (event) => {
      const button = event.target.closest('[data-stage-id]');
      if (!button || button.disabled || !window.StageCatalog) return;
      this._launchStage(StageCatalog.getStage(button.dataset.stageId));
    });
    document.querySelectorAll('.world-explore').forEach((button) =>
      button.addEventListener('click', () => this.openExploration(this.save.region)));
    $('#btnExplorationClose').addEventListener('click', () => closeModal('modalExploration'));
    $('#explorationZones').addEventListener('click', (event) => {
      const worldButton = event.target.closest('[data-explore-world]');
      if (worldButton) { this.renderExploration(worldButton.dataset.exploreWorld); return; }
      const levelButton = event.target.closest('[data-level-id]');
      if (!levelButton || levelButton.disabled) return;
      const level = window.WorldExploration && WorldExploration.getLevel(levelButton.dataset.levelId);
      if (!level) return;
      const region = REGIONS.find((item) => item.id === level.regionId);
      if (!region || this.save.best < region.unlockAt) {
        this.toast('This exploration level is locked. Reach the required world best score first.');
        return;
      }
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      const started = this._launchSolo(null, false, false, { regionId: level.regionId, levelId: level.id });
      if (started) {
        closeModal('modalExploration');
        this.game.focusInput();
      }
    });
    $('#btnGuideGame').addEventListener('click', () => this.openGuide(true));
    $('#btnGuideClose').addEventListener('click', () => {
      closeModal('modalGuide');
      if (this._guidePaused && this.game.running) this.game.resume();
      this._guidePaused = false;
    });
    $('#btnSupplies').addEventListener('click', () => {
      AudioSys.init(); this.renderSupplies(); openModal('modalSupplies');
    });
    $('#btnSuppliesClose').addEventListener('click', () => closeModal('modalSupplies'));
    document.querySelectorAll('.ability-slot').forEach((button) => {
      button.addEventListener('click', () => {
        const game = this._activeGame();
        if (game !== this.game || !game.running || game.paused || !game.adventure) return;
        AudioSys.init(); game.adventure.use(Number(button.dataset.slot));
        this.renderAdventureHud(game);
        game.focusInput();
      });
    });
    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
          !['1', '2', 'Numpad1', 'Numpad2'].includes(e.key) && !['Numpad1', 'Numpad2'].includes(e.code)) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const game = this._activeGame();
      if (game !== this.game || !game.running || game.paused || !game.adventure) return;
      e.preventDefault();
      game.adventure.use(e.key === '2' || e.code === 'Numpad2' ? 1 : 0);
      this.renderAdventureHud(game);
    });

    // Local practice pass and daily missions
    $('#btnSeason').addEventListener('click', () => {
      this.renderSeason();
      openModal('modalSeason');
    });
    $('#btnSeasonClose').addEventListener('click', () => closeModal('modalSeason'));
    $('#btnQuests').addEventListener('click', () => {
      this.renderQuests();
      openModal('modalQuests');
      $('.mission-content').scrollTop = 0;
    });
    $('#btnQuestsClose').addEventListener('click', () => {
      closeModal('modalQuests');
    });
    // One shared click blip for every button (capture phase, so it lands
    // before any handler-specific sounds). Per-handler AudioSys.click
    // calls are removed to keep a press single-shot.
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element
        ? event.target.closest('button, [role="button"]') : null;
      if (!target || target.disabled) return;
      AudioSys.init();
      AudioSys.click();
    }, true);
    $('#btnCheckin').addEventListener('click', () => this.claimCheckin());
    const milestoneList = $('#milestoneList');
    if (milestoneList) {
      milestoneList.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-milestone]');
        if (!button || button.disabled) return;
        const reward = this.commitLocalReward(() => LocalProgress.claimMilestone(this.save, button.dataset.milestone));
        if (!reward) return;
        AudioSys.coin();
        Analytics.track('milestone_claim', { id: button.dataset.milestone, coins: reward });
        this.toast(`Milestone complete +${reward} coins`);
      });
    }
    const missionTabs = [...document.querySelectorAll('[data-mission-tab]')];
    missionTabs.forEach((button, index) => {
      button.addEventListener('click', () => {
        this._missionTab = button.dataset.missionTab;
        this.renderQuests();
        $('.mission-content').scrollTop = 0;
      });
      button.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? missionTabs.length - 1 :
          (index + (event.key === 'ArrowRight' ? 1 : -1) + missionTabs.length) % missionTabs.length;
        missionTabs[next].click(); missionTabs[next].focus();
      });
    });
    document.querySelectorAll('[data-profile-jump]').forEach((button) => {
      button.addEventListener('click', () => {
        const panel = $('#profilePanel');
        const target = document.getElementById(button.dataset.profileJump);
        if (!target || !panel.contains(target)) return;
        panel.scrollTop += target.getBoundingClientRect().top - panel.getBoundingClientRect().top - 12;
        target.focus({ preventScroll: true });
      });
    });
    $('#btnChallengeStart').addEventListener('click', () => this.beginDailyChallenge());
    $('#btnChallengeClaim').addEventListener('click', () => this.claimDailyChallenge());
    $('#btnChallengeRetry').addEventListener('click', () => {
      const hadFocus = document.activeElement === $('#btnChallengeRetry');
      this.renderQuests();
      if (hadFocus && $('#btnChallengeRetry').hidden) {
        ($('#btnChallengeStart').disabled ? $('#missionTabChallenge') : $('#btnChallengeStart')).focus({ preventScroll: true });
      }
    });
    if (window.Quests) {
      Quests.onChange(() => {
        if ($('#modalQuests').classList.contains('show')) this.renderQuests();
      });
    }

    // Pause
    $('#btnPause').addEventListener('click', () => {
      this._pauseActiveGame();
    });
    $('#btnResume').addEventListener('click', () => {
      closeModal('modalPause');
      this._activeGame().resume();
    });
    $('#btnQuit').addEventListener('click', () => {
      closeModal('modalPause');
      this._leaveMatch();
      this.showPage('home');
      $('#btnStart').focus({ preventScroll: true });
    });

    // End
    $('#btnRestart').addEventListener('click', () => {
      closeModal('modalEnd');
      this.restartMatch('button');
    });
    $('#btnShare').addEventListener('click', () => this.shareResult());
    $('#btnFriendShare').addEventListener('click', () => this.shareFriendSeed());
    $('#btnGhostShare').addEventListener('click', () => this.shareGhost());
    $('#btnContinue').addEventListener('click', () => this.continueCheckpoint());
    $('#btnReturnGoal').addEventListener('click', () => this.openReturnGoal());
    $('#btnUnlockPreview').addEventListener('click', () => this.openUnlockPreview());
    $('#btnRiskAccept').addEventListener('click', () => this.resolveRiskChoice(true));
    $('#btnRiskDecline').addEventListener('click', () => this.resolveRiskChoice(false));
    window.addEventListener('resize', () => { if ($('#modalEnd').classList.contains('show')) this.updateResultScrollHint(); });
    $('#btnHome').addEventListener('click', () => {
      closeModal('modalEnd');
      this._leaveMatch();
      this.showPage('home');
      $('#btnStart').focus({ preventScroll: true });
    });
    $('#btnNextGoal').addEventListener('click', () => this.openNextGoal());
    $('#btnSkipOnboarding').addEventListener('click', () => this.skipOnboarding());
    $('#btnReturnerClose').addEventListener('click', () => closeModal('modalReturner'));
    $('#btnReturnerSupplies').addEventListener('click', () => this.openReturnerDestination('supplies'));
    $('#btnReturnerMissions').addEventListener('click', () => this.openReturnerDestination('missions'));
    $('#btnReturnerPass').addEventListener('click', () => this.openReturnerDestination('season'));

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
      const touchCfg = (window.GameConfig && GameConfig.touch) || {};
      const deadzone = Number.isFinite(touchCfg.joystickDeadzone) ? touchCfg.joystickDeadzone : 8;
      const maxRatio = Number.isFinite(touchCfg.joystickMaxRatio) ? touchCfg.joystickMaxRatio : 0.32;
      const max = r.width * maxRatio;
      const scale = distance ? Math.min(distance, max) / distance : 0;
      knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
      if (distance > deadzone) g.setDirection(Math.atan2(dy, dx), null, 'joystick');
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
      const clean = typeof Moderation !== 'undefined'
        ? Moderation.sanitizeNickname(event.target.value)
        : { name: event.target.value.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 14) };
      this.save.playerName = clean.name || 'Player';
      if (clean.name && clean.name !== event.target.value) event.target.value = this.save.playerName;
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
      $('#musicVolValue').value = `${Math.round(v * 100)}%`;
      e.target.style.setProperty('--range-progress', `${Math.round(v * 100)}%`);
      this.persist();
      if (!this._musicPreviewAt || Date.now() - this._musicPreviewAt > 300) {
        this._musicPreviewAt = Date.now();
        AudioSys.previewMusic();
      }
    });
    $('#sfxVol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      AudioSys.setSfxVol(v);
      this.save.sfxVol = v;
      $('#sfxVolValue').value = `${Math.round(v * 100)}%`;
      e.target.style.setProperty('--range-progress', `${Math.round(v * 100)}%`);
      this.persist();
      if (!this._sfxPreviewAt || Date.now() - this._sfxPreviewAt > 300) {
        this._sfxPreviewAt = Date.now();
        AudioSys.click();
      }
    });
    $('#voiceToggle').addEventListener('click', () => {
      AudioSys.init();
      this.save.voiceOn = !this.save.voiceOn;
      AudioSys.setVoice(this.save.voiceOn);
      this.persist();
      this.refreshSettings();
      if (this.save.voiceOn) AudioSys.playVoice('guide_intro');
      Analytics.settingsChange('voice', this.save.voiceOn);
    });
    $('#voiceVol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      AudioSys.setVoiceVol(v);
      this.save.voiceVol = v;
      $('#voiceVolValue').value = `${Math.round(v * 100)}%`;
      e.target.style.setProperty('--range-progress', `${Math.round(v * 100)}%`);
      this.persist();
      if (!this._voicePreviewAt || Date.now() - this._voicePreviewAt > 800) {
        this._voicePreviewAt = Date.now();
        AudioSys.playVoice('guide_intro');
      }
    });
    $('#analyticsToggle').addEventListener('click', () => {
      const granted = Analytics.consent !== 'granted';
      Analytics.setConsent(granted ? 'granted' : 'denied');
      this.refreshSettings();
      Analytics.settingsChange('analytics', granted ? 'granted' : 'denied');
    });
    $('#perfToggle').addEventListener('click', () => {
      this.save.perf = !this.save.perf;
      this.persist();
      this._applyPerf();
      Analytics.settingsChange('perf', this.save.perf);
    });
    $('#render3dToggle').addEventListener('click', () => {
      const { stageActive, ordinarySoloActive, openWorldActive } = this._render3dContext();
      // The same visible switch is context-sensitive during a match. At the
      // home/settings screens it retains the original legacy-lobby behavior.
      const next = stageActive ? this.save.stage3d === false
        : openWorldActive ? this.game.runOptions.openWorld3d === false
          : ordinarySoloActive ? this.save.adventure3d === false : !this.save.render3d;
      if (stageActive) this.save.stage3d = next;
      else if (openWorldActive) this.game.runOptions.openWorld3d = next;
      else if (ordinarySoloActive) this.save.adventure3d = next;
      else this.save.render3d = next;
      this.persist();
      this._applyRender3d();
      Analytics.settingsChange(stageActive ? 'stage3d' : openWorldActive ? 'openWorld3d' : ordinarySoloActive ? 'adventure3d' : 'render3d', next);
    });
    $('#adventure3dToggle').addEventListener('click', () => {
      this.save.adventure3d = !this.save.adventure3d;
      this.persist();
      this._applyRender3d();
      this.refreshSettings();
      Analytics.settingsChange('adventure3d', this.save.adventure3d);
    });
    $('#btnBlockAdd').addEventListener('click', async () => {
      const name = Moderation.sanitizeNickname($('#blockInput').value).name;
      if (!name) { this.toast('Enter a player nickname to block.'); return; }
      if (!window.CloudSync || !CloudSync.token) { this.toast('Cloud features are offline.'); return; }
      const blocks = await CloudSync.getBlocks();
      const saved = await CloudSync.setBlocks([...new Set([...blocks, name])]);
      if (!saved) { this.toast('Could not update the block list.'); return; }
      this._blocks = saved;
      $('#blockInput').value = '';
      this.refreshSettings();
      this.toast(`${name} blocked.`);
    });
    $('#btnReport').addEventListener('click', async () => {
      const name = Moderation.sanitizeNickname($('#reportInput').value).name;
      if (!name) { this.toast('Enter a player nickname to report.'); return; }
      if (!window.CloudSync || !CloudSync.token) { this.toast('Cloud features are offline.'); return; }
      const reason = $('#reportReason').value;
      const result = await CloudSync.report(name, reason);
      if (!result || result.error) { this.toast('Could not send the report.'); return; }
      $('#reportInput').value = '';
      this.toast('Report submitted. Thank you.');
    });
    $('#btnReplayTutorial').addEventListener('click', () => { this._openTutorial(true); });
    $('#landscapeToggle').addEventListener('click', () => {
      this.save.landscapeLock = !this.save.landscapeLock;
      this.persist();
      this.refreshSettings();
      Analytics.settingsChange('landscapeLock', this.save.landscapeLock);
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
      openConfirm({
        title: 'RESET LOCAL SAVE?',
        message: 'This erases coins, scores, skins and missions on this device. It cannot be undone.',
        okLabel: 'RESET',
        danger: true,
      }).then((ok) => {
        if (!ok) return;
        localStorage.removeItem(SAVE_KEY);
        if (window.Quests) { localStorage.removeItem(Quests.KEY); Quests.state = null; }
        this.loadSave();
        this._previewSkin = null;
        this._applyControls();
        AudioSys.setMusic(this.save.music);
        AudioSys.setSfx(this.save.sfx);
        AudioSys.setMusicVol(this.save.musicVol);
        AudioSys.setSfxVol(this.save.sfxVol);
        AudioSys.setVoice(this.save.voiceOn);
        AudioSys.setVoiceVol(this.save.voiceVol);
        Analytics.resetSave();
        this.refreshAll();
        this.toast('Local save reset.');
      });
    });

    // Escape toggles the active client's pause menu; online play continues on the server.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const closeButtons = {
        modalGuide: 'btnGuideClose', modalSupplies: 'btnSuppliesClose',
        modalInvite: 'btnInviteClose', modalReturner: 'btnReturnerClose',
        modalSeason: 'btnSeasonClose', modalQuests: 'btnQuestsClose',
        modalTutorial: 'btnTutorialSkip', modalRookie: 'btnRookieSkip', modalConfirm: 'btnConfirmCancel', modalRisk: 'btnRiskDecline',
        modalExploration: 'btnExplorationClose', modalAtlas: 'btnAtlasClose', modalStages: 'btnStagesClose',
        modalOpenWorld: 'btnOpenWorldClose',
      };
      const openId = Object.keys(closeButtons).find((id) => $(`#${id}`).classList.contains('show'));
      if (openId) { e.preventDefault(); $(`#${closeButtons[openId]}`).click(); return; }
      const skinPreview = $('#skinPreviewToggle');
      if ($('#page-shop').classList.contains('active') && skinPreview.getAttribute('aria-expanded') === 'true') {
        e.preventDefault(); skinPreview.click(); skinPreview.focus(); return;
      }
      if ($('#modalPause').classList.contains('show')) {
        closeModal('modalPause');
        this._activeGame().resume();
      } else this._pauseActiveGame();
    });

    // Keep keyboard focus inside the active match or storybook menu dialog.
    // Hidden tabs and disabled buttons must not be included in the loop.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const modal = $('#modalEnd.show') || $('#modalPause.show') || $('#modalTutorial.show') ||
        $('#modalRookie.show') || $('#modalGuide.show') || $('#modalSupplies.show') || $('#modalInvite.show') ||
        $('#modalReturner.show') || $('#modalSeason.show') || $('#modalQuests.show') || $('#modalUpgrade.show') || $('#modalRisk.show') ||
        $('#modalExploration.show') || $('#modalAtlas.show') || $('#modalStages.show') || $('#modalOpenWorld.show');
      if (!modal) return;
      const controls = [...modal.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')]
        .filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      if (modal.id === 'modalEnd') {
        // Keep the original first/last result controls stable while inserting
        // optional actions between Play Again and Home. Hidden actions are
        // filtered out, so online and legacy result layouts keep their cycle.
        const ordered = ['btnRestart', 'btnContinue', 'btnNextGoal', 'btnShare', 'btnFriendShare', 'btnGhostShare', 'btnAtlasBaseEnd', 'btnHome']
          .map((id) => document.getElementById(id))
          .filter((el) => el && !el.disabled && el.getClientRects().length);
        if (ordered.length) {
          e.preventDefault();
          const index = ordered.indexOf(document.activeElement);
          const nextIndex = index < 0
            ? (e.shiftKey ? ordered.length - 1 : 0)
            : (index + (e.shiftKey ? -1 : 1) + ordered.length) % ordered.length;
          ordered[nextIndex].focus();
          return;
        }
      }
      if (!controls.length) { e.preventDefault(); return; }
      const first = controls[0], last = controls[controls.length - 1];
      const focused = document.activeElement;
      if (!modal.contains(focused) || (e.shiftKey && (focused === first || focused === modal))) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (!e.shiftKey && focused === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Quick restart: Enter / R / Space on the end screen
    window.addEventListener('keydown', (e) => {
      if (!$('#modalEnd').classList.contains('show')) return;
      if (e.target === $('#modalEnd') && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) {
        const card = $('#modalEnd .result-dialog');
        const distance = e.key.startsWith('Page') ? card.clientHeight * 0.8 : 48;
        card.scrollTop += e.key.endsWith('Down') ? distance : -distance;
        e.preventDefault();
        return;
      }
      if (e.target && e.target.closest && e.target.closest('button, input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Enter' || e.key === 'r' || e.key === 'R' || e.code === 'Space') {
        e.preventDefault();
        AudioSys.click();
        closeModal('modalEnd');
        this.restartMatch('keyboard');
      }
    });

    // Shop spotlight actions are separate from previewing the collection.
    $('#skinAction').addEventListener('click', () => this.useOrBuySkin());
    $('#skinTry').addEventListener('click', () => this.trySkin());
    $('#skinPreviewToggle').addEventListener('click', () => {
      const button = $('#skinPreviewToggle');
      const expanded = button.classList.toggle('is-expanded');
      button.setAttribute('aria-expanded', String(expanded));
      const name = $('#skinName').textContent;
      button.setAttribute('aria-label', `${expanded ? 'Shrink' : 'Enlarge'} in-game preview of ${name}`);
      button.title = `${expanded ? 'Shrink' : 'Enlarge'} the actual in-game skin preview`;
      button.querySelector('b').textContent = expanded ? '−' : '+';
    });

    // Game hooks
    game.hooks.updateHud = (g) => this.updateHud(g);
    game.hooks.onLeaderboard = (rows) => this.renderLeaderboard(rows);
    game.hooks.onBoss = (active) => {
      $('#bossHud').classList.toggle('show', active);
      if (!active) $('#bossHp').style.width = '100%';
      // The boss object is cleared before the defeat hook, so remember the
      // type at encounter time for the collection entry and the title. Read
      // the active run so solo, room and trusted runs all report their own.
      const activeGame = this._activeGame() || game;
      if (active) this._bossType = activeGame.bossType || (activeGame.boss && activeGame.boss.type) || 'shadow-serpent';
      const hawk = this._bossType === 'storm-hawk';
      $('.boss-title').textContent = hawk ? 'BOSS: STORM HAWK' : 'BOSS: SHADOW SERPENT';
      $('#bossBar').setAttribute('aria-label', hawk ? 'Storm Hawk health' : 'Shadow Serpent health');
      LocalProgress.recordBoss(this.save, active ? 'encounter' : 'defeat', this._bossType);
      this.persist();
      AudioSys.playMusic(active ? 'boss' : 'game');
    };
    game.hooks.onItem = (id, action, instant) => {
      LocalProgress.recordItem(this.save, id, action, instant);
      this.persist();
    };
    game.hooks.toast = (msg) => this.toast(msg);
    game.hooks.onCoinPickup = (amount) => {
      // Coins are banked immediately, including if the player quits a run.
      this.save.coins += amount;
      this.persist();
    };
    game.hooks.showUpgrade = (fromBoss) => this.showUpgrade(fromBoss);
    game.hooks.showBuildUpgrade = (draft) => this.showBuildUpgrade(draft);
    game.hooks.showRiskChoice = (offer) => this.showRiskChoice(offer);
    game.hooks.onRetentionProgress = (reward) => this._onRetentionProgress(reward);
    game.hooks.onCheckpoint = (activeGame, reason) => this._saveCheckpoint(activeGame, reason);
    game.hooks.showEnd = (summary) => this.showEnd(summary);
    game.hooks.onExploration = (event, detail) => this._onExploration(event, detail);
    game.hooks.onAtlasResource = (node, amount) => window.AtlasUI
      ? AtlasUI.onResource(node, amount) : false;
    game.hooks.onOpenWorld = (type, detail) => this._onOpenWorldEvent(type, detail);
    game.hooks.ko = (info) => this._koPopup(info);
    game.hooks.hurt = (reason, source) => this._hitDirection(reason, source);
    game.hooks.autoPause = () => this._pauseActiveGame();
    game.hooks.onRoom = (info) => { $('#btnInvite').hidden = !info.inviteCode; };
    game.hooks.onNetworkError = (message) => {
      closeModal('modalInvite');
      closeModal('modalPause');
      this.showPage('home');
      this.toast(message || 'Connection to the room was lost');
    };
    if (this.onlineGame) Object.assign(this.onlineGame.hooks, game.hooks);
    if (this.trustedGame) Object.assign(this.trustedGame.hooks, game.hooks);

    // Apply saved settings
    AudioSys.sfxOn = this.save.sfx;
    AudioSys.musicOn = this.save.music;
    AudioSys.setSfxVol(this.save.sfxVol);
    AudioSys.setMusicVol(this.save.musicVol);
    AudioSys.setVoice(this.save.voiceOn);
    AudioSys.setVoiceVol(this.save.voiceVol);

    this.refreshAll();
    if (window.AtlasUI) AtlasUI.init(this);
    this._animatePreviews();
    this._initHome3D();
    if (this._returnerGift) this.showReturnerGift(this._returnerGift);
    if (!this.save.loginSeen) {
      this.showPage('login');
      $('#loginTitle').focus({ preventScroll: true });
    }
  },

  _loginUnavailable(action) {
    const message = `${action} is not configured yet. Continue as a guest to play.`;
    $('#loginStatus').textContent = message;
    this.toast(message);
  },

  openRegistration() {
    this.showPage('register');
    $('#registerTitle').focus({ preventScroll: true });
    if (window.SnakeUI) window.SnakeUI.updateSoundButtons();
  },

  closeRegistration() {
    this.showPage('login');
    $('#registerStatus').textContent = '';
    $('#registerForm').elements.password.value = '';
    $('#registerForm').elements.confirmPassword.value = '';
    $('#btnLoginRegister').focus({ preventScroll: true });
    if (window.SnakeUI) window.SnakeUI.updateSoundButtons();
  },

  _submitRegistration(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.playerName;
    const email = form.elements.email;
    const password = form.elements.password;
    const confirmation = form.elements.confirmPassword;
    const terms = form.elements.terms;
    const error = $('#registerStatus');
    const invalid = (field, message) => {
      field.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      field.focus();
      return false;
    };
    if (name.value.trim().length < 2) return invalid(name, 'Please enter a player name with at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return invalid(email, 'Please enter a valid email address.');
    if (password.value.length < 8) return invalid(password, 'Password must be at least 8 characters.');
    if (password.value !== confirmation.value) return invalid(confirmation, 'The two passwords do not match.');
    if (!terms.checked) return invalid(terms, 'Please agree to the Terms and Privacy Policy to continue.');
    error.textContent = 'Preview only — no account data was sent. Return to login or continue as a guest.';
    // Intentionally no network request: this is a static registration preview.
    form.elements.password.value = '';
    form.elements.confirmPassword.value = '';
    return true;
  },

  continueAsGuest() {
    const before = JSON.stringify(this.save);
    this.save.loginSeen = true;
    try { this.persist(); }
    catch (error) {
      this.save = JSON.parse(before);
      if (window.Quests) Quests.rebind(this.save);
      const message = 'Unable to save guest progress on this device. Please try again.';
      $('#loginStatus').textContent = message;
      this.toast(message);
      return false;
    }
    this.showPage('home');
    $('#btnStart').focus({ preventScroll: true });
    return true;
  },

  _rememberTutorial() {
    // As with other local progress, a failed write must not leave a false
    // in-memory success or prevent the player from opening the guide.
    return this.commitLocalReward(() => {
      this.save.tutorialSeen = true;
      return true;
    }, 'Unable to save guide progress on this device.');
  },

  _openFirstGuide() {
    const context = window.Onboarding && Onboarding.runContext(this.save);
    this._rookieTutorialPending = !!window.Onboarding;
    if (window.Onboarding) this._showRookie('welcome', context ? Number(context.step) : 1);
    else this._openTutorial();
  },

  _showRookie(view = 'welcome', stepNumber = 1, summary = null) {
    const step = Onboarding.STEPS[Number(stepNumber) - 1] || Onboarding.STEPS[0];
    const retry = view === 'retry';
    const briefing = view === 'briefing';
    const artwork = retry ? '05-retry.png' : briefing ? `0${step.run + 1}-${step.type === 'eat' ? 'eat' : step.type === 'survive' ? 'survive' : 'collect'}.png` : '01-welcome.png';
    const art = $('#rookieArt');
    const source = `assets/onboarding/${artwork}`;
    if (art.getAttribute('src') !== source) art.src = source;
    this._rookieView = view;
    this._rookieStep = step.run;
    this._rookieSummary = summary;
    $('#modalRookie').dataset.view = view;
    $('#rookieKicker').textContent = retry ? `ROOKIE RUN ${step.run} / ${Onboarding.TOTAL_RUNS} - TRY AGAIN`
      : briefing ? `ROOKIE RUN ${step.run} / ${Onboarding.TOTAL_RUNS}` : 'A SMALL SNAKE. A BIG ADVENTURE.';
    $('#rookieTitle').textContent = retry ? 'KEEP PRACTICING' : briefing ? step.title : 'ROOKIE PATH';
    const objective = summary && summary.objective;
    const target = step.target;
    const progress = briefing ? 0 : objective && Number.isFinite(Number(objective.progress))
      ? Math.max(0, Math.min(target, Math.floor(Number(objective.progress)))) : 0;
    const unit = step.type === 'eat' ? 'FOOD' : step.type === 'survive' ? 'SECONDS' : 'ADVENTURE ITEMS';
    $('#rookieMessage').textContent = retry
      ? "You're making progress! Try again to complete this step."
      : briefing ? step.description : 'Complete these first steps and begin your journey!';
    $('#rookieProgress').hidden = !briefing && !retry;
    $('#rookieProgress').setAttribute('aria-valuemax', String(target));
    $('#rookieProgress').setAttribute('aria-valuenow', String(progress));
    $('#rookieProgressText').textContent = `${progress} / ${target} ${unit}`;
    $('#rookieProgressTitle').textContent = step.title;
    $('#rookieProgressBar').style.width = `${target ? progress / target * 100 : 0}%`;
    $('#btnRookieStart').hidden = retry;
    $('#btnRookieStart').textContent = briefing ? `START RUN ${step.run}` : 'START ADVENTURE';
    $('#btnRookieRetry').hidden = !retry;
    $('#btnRookieResults').hidden = !retry;
    $('#btnRookieSkip').hidden = false;
    $('#rookieNextGoals').hidden = !retry;
    if (!$('#modalRookie').classList.contains('show')) openModal('modalRookie');
    else (retry ? $('#btnRookieRetry') : $('#btnRookieStart')).focus({ preventScroll: true });
    $('#modalRookie').scrollTop = 0;
    AudioSys.stopVoice();
  },

  _launchSolo(trialSkin = null, fromRookie = false, showBriefing = false, options = null) {
    if (options) this._pendingSoloOptions = { ...options };
    const runOptions = options || this._pendingSoloOptions || {};
    const context = !runOptions.seed && window.Onboarding && Onboarding.runContext(this.save);
    if (context && showBriefing && !fromRookie) {
      this._showRookie('briefing', Number(context.step));
      return false;
    }
    const started = this.startGame(trialSkin, null, runOptions);
    this._pendingSoloOptions = null;
    return started !== false;
  },

  _startFromRookie() {
    if (!$('#modalRookie').classList.contains('show')) return;
    if (this._rookieView === 'retry') { this._retryFromRookie(); return; }
    if (this._rookieView === 'welcome' && this._lastMode === 'solo' && window.Onboarding) {
      const context = Onboarding.runContext(this.save);
      if (context) { this._showRookie('briefing', Number(context.step)); return; }
    }
    this._finishRookie(false);
  },

  _retryFromRookie() {
    if (this._rookieView !== 'retry') return;
    const trial = this._pendingTrialSkin;
    const step = this._rookieStep;
    this._pendingTrialSkin = null;
    closeModal('modalRookie');
    this._leaveMatch();
    Analytics.track('onboarding_retry', { step });
    this.startGame(trial, null, this._pendingSoloOptions || {});
    this._pendingSoloOptions = null;
  },

  _skipRookieGuide() {
    const before = JSON.stringify(this.save);
    if (!window.Onboarding || !Onboarding.skip(this.save)) return true;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); }
    catch (e) {
      this.save = JSON.parse(before);
      Quests.rebind(this.save);
      this.toast('Unable to save rookie guide progress on this device. Please try again.');
      return false;
    }
    if (this.game) {
      this.game.onboarding = null;
      if (this.game.runObjective && this.game.runObjective.guided) this.game.runObjective = null;
    }
    $('#onboardingHud').hidden = true;
    Analytics.track('onboarding_skipped', { source: 'rookie' });
    return true;
  },

  _finishRookie(skipped) {
    if (!$('#modalRookie').classList.contains('show')) return;
    const view = this._rookieView;
    const mode = this._lastMode;
    const trial = this._pendingTrialSkin;
    const context = window.Onboarding && Onboarding.runContext(this.save);
    const trackTutorial = this._rookieTutorialPending;
    if (skipped && mode === 'solo' && !this._skipRookieGuide()) return;
    if (!skipped && view === 'welcome' && mode === 'solo' && context) {
      this._showRookie('briefing', Number(context.step));
      return;
    }
    this._rookieTutorialPending = false;
    closeModal('modalRookie');
    this._pendingTrialSkin = null;
    if (skipped) {
      if (trackTutorial) Analytics.track('tutorial_skipped', {});
    } else if (trackTutorial) Analytics.tutorialDone();
    if (mode === 'online') this.startOnline(this._pendingOnlineOptions);
    else if (mode === 'challenge') this.startDailyChallenge();
    else {
      this.startGame(trial, null, this._pendingSoloOptions || {});
      this._pendingSoloOptions = null;
    }
  },

  _showRookieResults() {
    if (this._rookieView !== 'retry') return;
    closeModal('modalRookie');
    openModal('modalEnd');
    $('#modalEnd .result-dialog').scrollTop = 0;
    this.updateResultScrollHint();
    $('#modalEnd').focus({ preventScroll: true });
  },

  _openRookieDestination(destination) {
    closeModal('modalRookie');
    this._leaveMatch();
    this.showPage('home');
    if (destination === 'season') {
      this.renderSeason();
      openModal('modalSeason');
      return;
    }
    this._missionTab = 'today';
    this.renderQuests();
    openModal('modalQuests');
  },

  _openTutorial(replay = false) {
    this._tutorialReplay = replay;
    $('#btnTutorialSkip').setAttribute('aria-label', replay ? 'Close guide' : 'Skip guide and start');
    openModal('modalTutorial');
    // A previous visit on a short screen may have been scrolled to the buttons.
    $('#modalTutorial').scrollTop = 0;
    // The rookie guide is text-only. Stop any greeting that is still playing,
    // without changing the player's other voice or sound settings.
    AudioSys.stopVoice();
  },

  _finishTutorial(skipped) {
    if (!$('#modalTutorial').classList.contains('show')) return;
    const replay = this._tutorialReplay;
    this._tutorialReplay = false;
    closeModal('modalTutorial');
    if (replay && skipped) return; // Return to settings without starting a match or changing the save.
    if (replay) {
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      if (!this.save.tutorialSeen) this._rememberTutorial();
    }
    if (skipped) Analytics.track('tutorial_skipped', {});
    else Analytics.tutorialDone();
    const trial = this._pendingTrialSkin;
    if (this._lastMode === 'online') {
      this._pendingTrialSkin = null;
      this.startOnline(this._pendingOnlineOptions);
    } else if (this._lastMode === 'challenge') {
      this._pendingTrialSkin = null;
      this.startDailyChallenge();
    } else if (replay) {
      // Replaying the detailed controls should not add another briefing step.
      this.startGame(trial);
    } else {
      const started = this._launchSolo(trial);
      if (started) this._pendingTrialSkin = null;
    }
  },

  _activeGame() {
    if (this._lastMode === 'trusted' && this.trustedGame) return this.trustedGame;
    return this._lastMode === 'online' && this.onlineGame ? this.onlineGame : this.game;
  },

  _pauseActiveGame() {
    const game = this._activeGame();
    if (!game || !game.running || game.paused) return;
    game.pause();
    const touchFirst = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches;
    $('#pauseMessage').textContent = game.online
      ? 'The online match continues while this menu is open. Click RESUME to regain control.'
      : touchFirst
        ? 'Click RESUME, then drag anywhere to steer, or use the on-screen controls.'
        : 'Click RESUME, then use the arrow keys, WASD, mouse, or on-screen controls.';
    openModal('modalPause');
    $('#btnResume').focus({ preventScroll: true });
  },

  _onExploration(key, id) {
    // Discovery and chest pickups are safe to keep even if a run is abandoned.
    // Level completion is merged only by showEnd, alongside the other Solo
    // results, so online rooms and replay submissions keep their old rules.
    if (this._lastMode !== 'solo' || !['visited', 'chests'].includes(key)) return;
    const active = this._activeGame();
    const atlas = !!(active && active.atlasRun && window.WorldAtlas);
    const catalog = atlas ? WorldAtlas : window.WorldExploration;
    if (!catalog) return;
    const container = atlas ? this.save.worldAtlas && this.save.worldAtlas.exploration : this.save.exploration;
    if (!container) return;
    const before = JSON.stringify(container);
    const changed = catalog.add(container, key, id);
    if (!changed) return;
    try { this.persist(); }
    catch (error) {
      const restored = JSON.parse(before);
      if (atlas) this.save.worldAtlas.exploration = WorldAtlas.normalizeExploration(restored);
      else this.save.exploration = WorldExploration.normalizeState(restored);
      this.toast('Unable to save exploration progress on this device. Please try again.');
    }
  },

  openStageAtlas() {
    if (!window.StageCatalog) return;
    this._stageLaunchToken = (this._stageLaunchToken || 0) + 1;
    this.renderStageAtlas();
    openModal('modalStages');
  },

  renderStageAtlas() {
    if (!window.StageCatalog) return;
    const progress = StageCatalog.progress(this.save);
    const next = StageCatalog.STAGES.find((stage) => StageCatalog.isUnlocked(this.save, stage) &&
      !StageCatalog.isCompleted(this.save, stage));
    $('#stageAtlasSummary').textContent = `${progress.completed} / ${progress.total} stages complete · ` +
      'Reach each score goal to unlock the next immersive 3D map.';
    $('#stageGrid').innerHTML = StageCatalog.STAGES.map((stage) => {
      const unlocked = StageCatalog.isUnlocked(this.save, stage);
      const complete = StageCatalog.isCompleted(this.save, stage);
      const current = next && next.id === stage.id;
      const status = complete ? 'REPLAY' : unlocked ? 'PLAY' : 'LOCKED';
      const classes = `stage-card${complete ? ' is-complete' : ''}${current ? ' is-current' : ''}`;
      return `<button type="button" class="${classes}" data-stage-id="${stage.id}" ${unlocked ? '' : 'disabled'} ` +
        `aria-label="Stage ${stage.number}: ${escapeHtml(stage.name)}, ${status}, target ${stage.target} points">` +
        `<span class="stage-art"><img src="${stage.src}" alt="" loading="lazy"></span>` +
        `<span class="stage-copy"><b>${String(stage.number).padStart(2, '0')} · ${escapeHtml(stage.name)}</b>` +
        `<small>${escapeHtml(stage.chapter)} · 3D · TARGET ${stage.target} POINTS</small>` +
        `<span class="stage-state">${status}</span></span></button>`;
    }).join('');
  },

  _launchStage(stage) {
    if (!stage || !StageCatalog.isUnlocked(this.save, stage)) {
      this.toast('Complete the previous stage to unlock this map.');
      return false;
    }
    const token = (this._stageLaunchToken || 0) + 1;
    this._stageLaunchToken = token;
    const launch = () => {
      if (token !== this._stageLaunchToken) return;
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      const started = this._launchSolo(null, false, false, { stageId: stage.id, regionId: stage.regionId });
      if (started) {
        closeModal('modalStages');
        this.game.focusInput();
      }
    };
    if (window.StageCatalog.load) StageCatalog.load(stage).then(launch);
    else launch();
    return true;
  },

  openExploration(regionId) {
    if (!window.WorldExploration) return;
    this.renderExploration(regionId || this.save.region || 'meadow');
    openModal('modalExploration');
  },

  renderExploration(regionId) {
    if (!window.WorldExploration) return;
    const world = WorldExploration.getWorld(regionId) || WorldExploration.getWorld('meadow');
    const regionMeta = REGIONS.find((region) => region.id === world.id);
    const worldUnlocked = !!regionMeta && this.save.best >= regionMeta.unlockAt;
    const state = WorldExploration.normalizeState(this.save.exploration);
    const progress = WorldExploration.regionProgress(state, world.id);
    $('#explorationTitle').textContent = `${world.name.toUpperCase()} - EXPLORATION`;
    $('#explorationSummary').textContent = `${progress.visited} / ${progress.zones} regions discovered · ` +
      `${progress.completed} / ${progress.levels} levels complete · ${progress.chests} / ${progress.zones} hidden chests · ${progress.percent}%` +
      (worldUnlocked ? '' : ` · WORLD LOCKED: REACH BEST ${regionMeta.unlockAt.toLocaleString('en-US')}`);
    const tabs = WorldExploration.WORLDS.map((item) => {
      const meta = REGIONS.find((region) => region.id === item.id);
      const unlocked = !!meta && this.save.best >= meta.unlockAt;
      return `<button type="button" class="exploration-world${item.id === world.id ? ' active' : ''}" data-explore-world="${item.id}" aria-pressed="${item.id === world.id}" ${unlocked ? '' : 'disabled'}>${escapeHtml(item.name)}</button>`;
    }).join('');
    const zones = world.zones.map((zone) => {
      const map = window.Artwork ? Artwork.mapFor(world.id, zone.id) : null;
      const zoneOpen = worldUnlocked && WorldExploration.canEnterZone(state, world.id, zone);
      const visited = WorldExploration.has(state, 'visited', zone.key);
      const chestFound = WorldExploration.has(state, 'chests', zone.chest.id);
      const levels = zone.levels.map((level) => {
        const status = worldUnlocked ? WorldExploration.levelStatus(state, world.id, level)
          : { locked: true, reason: 'world-locked', completed: WorldExploration.has(state, 'completed', level.id) };
        const label = status.completed ? 'REPLAY' : status.locked ? status.reason.replace(/-/g, ' ').toUpperCase() : 'PLAY';
        return `<button type="button" class="exploration-level" data-level-id="${level.id}" ${status.locked ? 'disabled' : ''}>` +
          `<b>${escapeHtml(level.name)}</b><small>${status.completed ? 'COMPLETE' : status.locked ? label : `TARGET ${level.target || 'BOSS'}`}</small></button>`;
      }).join('');
      const zoneStatus = !worldUnlocked ? 'WORLD LOCKED' : visited ? 'DISCOVERED' : zoneOpen ? 'READY TO EXPLORE' : 'LOCKED';
      const zoneText = !worldUnlocked ? `Reach best ${regionMeta.unlockAt.toLocaleString('en-US')} to unlock this world.`
        : zoneOpen ? `Hidden chest: ${chestFound ? 'FOUND' : 'NOT FOUND'}` : 'Complete the previous region objective to open this area.';
      const mapArt = map ? `<img class="exploration-zone-art" src="${map.src}" alt="" title="${map.name}" data-map="${map.id}" data-art-fallback="${map.fallbackSrc || ''}">` : '';
      return `<section class="exploration-zone ${zoneOpen ? '' : 'locked'} ${visited ? 'visited' : ''}" data-zone="${zone.key}"${map ? ` data-map-id="${map.id}"` : ''}>` +
        `${mapArt}<div class="exploration-zone-heading"><b>${escapeHtml(zone.name)}</b><span>${zoneStatus}</span></div>` +
        `<p>${zoneText}</p><div class="exploration-levels">${levels}</div></section>`;
    }).join('');
    $('#explorationZones').innerHTML = `<div class="exploration-worlds">${tabs}</div><div class="exploration-zone-list">${zones}</div>`;
  },

  refreshAll() {
    this.refreshCoins();
    this.refreshSettings();
    this.refreshStats();
    this.refreshHome();
    this.renderRegions();
    this.renderSkins();
    $('#supplyCount').textContent = `${this.save.supplies.length} / 2`;
  },

  /* ---------------- Pages ---------------- */
  showPage(name) {
    if (name !== 'shop' && $('#skinPreviewToggle').getAttribute('aria-expanded') === 'true') {
      $('#skinPreviewToggle').click();
    }
    document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
    const page = $(`#page-${name}`);
    if (page) page.classList.add('active');
    if (name !== 'game') {
      const openWorldPanel = $('#openWorldHud');
      if (openWorldPanel) openWorldPanel.hidden = true;
      if ($('#modalOpenWorld').classList.contains('show')) closeModal('modalOpenWorld');
      if (this._openWorldPaused && this.game && this.game.openWorldRun && this.game.running) this.game.resume();
      this._openWorldPaused = false;
    }
    if (window.RegisterBackground) RegisterBackground.sync();
    if (window.RegisterAmbience) RegisterAmbience.sync();
    if (name === 'regions') this.renderRegions();
    if (name === 'shop') this.renderSkins();
    if (name === 'stats') {
      this.refreshStats();
      $('#profilePanel').scrollTop = 0;
    }
    if (name !== 'game') AudioSys.playMusic('menu');
    if (name === 'home') {
      this.refreshHome();
      // Keep the match from running invisibly in the background
      if (this.game.running && !$('#modalEnd').classList.contains('show')) {
        this.game.stop();
        if (window.RetentionSession) RetentionSession.clearCheckpoint();
        this._checkpointRecord = null;
      }
      if (this.onlineGame && this.onlineGame.running &&
          !$('#modalEnd').classList.contains('show')) {
        this.onlineGame.stop();
        NetClient.disconnect();
      }
    }
    if (this._syncPreviewAnimation) this._syncPreviewAnimation();
  },

  _leaveMatch() {
    this.game.stop();
    if (window.RetentionSession) RetentionSession.clearCheckpoint();
    this._checkpointRecord = null;
    if (this.onlineGame) this.onlineGame.stop();
    if (this.trustedGame) this.trustedGame.stop();
    NetClient.disconnect();
  },

  /* Force or release the reduced-effects renderer */
  _applyPerf() {
    const on = !!this.save.perf;
    if (this.game) this.game.forceLow = on;
    if (this.onlineGame) this.onlineGame.forceLow = on;
    if (window.Effects) Effects.setLite(on);
    if (window.AudioSys && AudioSys.setPerformanceMode) AudioSys.setPerformanceMode(on);
    $('#page-home').classList.toggle('home-motion-off', on);
    $('#page-settings').classList.toggle('settings-motion-off', on);
    if (this._syncPreviewAnimation) this._syncPreviewAnimation();
    if (this._kickHome3D) this._kickHome3D();
    const t = $('#perfToggle');
    if (t) {
      t.textContent = on ? 'ON' : 'OFF';
      t.classList.toggle('off', !on);
      t.setAttribute('aria-pressed', String(on));
    }
  },

  _render3dContext() {
    const game = this.game;
    return {
      stageActive: !!(game && game.running && game.activeStage && !game.online && !game.challenge),
      ordinarySoloActive: !!(game && game.running && !game.online && !game.challenge &&
        !(game.runOptions && game.runOptions.online) && !game.atlasRun && !game.activeStage && !game.openWorldRun),
      atlasActive: !!(game && game.running && game.atlasRun),
      openWorldActive: !!(game && game.running && game.openWorldRun),
    };
  },

  /* Show or hide the Three.js arena overlay. Ordinary Solo adventures have
     their own default-on setting; stages and the legacy lobby keep theirs. */
  _applyRender3d() {
    const legacyOn = !!this.save.render3d;
    const { stageActive, ordinarySoloActive, atlasActive, openWorldActive } = this._render3dContext();
    const stageOn = stageActive && this.save.stage3d !== false;
    const adventureOn = openWorldActive
      ? this.game.runOptions.openWorld3d !== false
      : ordinarySoloActive && this.save.adventure3d !== false;
    // Atlas runs deliberately stay on their existing renderer. Stage
    // immersion takes precedence only for an active Solo stage.
    const on = atlasActive ? false : stageActive ? stageOn : openWorldActive ? adventureOn : ordinarySoloActive ? adventureOn : legacyOn;
    if (this.game) {
      this.game.renderer3dEnabled = on;
      if (!on && this.game.renderer3d) this.game.disposeRenderer3d();
    }
    const layer = document.getElementById('canvas3d');
    if (layer) layer.hidden = !on;
    // Stage 5: the home lobby turntable rides the legacy flag, not a stopped
    // stage's stale activeStage reference.
    const heroArt = document.querySelector('#page-home .hero-art');
    if (heroArt) heroArt.classList.toggle('lobby-3d', legacyOn);
    const lobbyCanvas = document.getElementById('lobbyCanvas');
    if (lobbyCanvas) lobbyCanvas.hidden = !legacyOn;
    if (!legacyOn && this._lobby) {
      try { this._lobby.dispose(); } catch (error) { /* context already gone */ }
      this._lobby = null;
    }
    const t = $('#render3dToggle');
    if (t) {
      t.textContent = on ? 'ON' : 'OFF';
      t.classList.toggle('off', !on);
      t.setAttribute('aria-pressed', String(on));
    }
    const adventureToggle = $('#adventure3dToggle');
    if (adventureToggle) {
      const enabled = this.save.adventure3d !== false;
      adventureToggle.textContent = enabled ? 'ON' : 'OFF';
      adventureToggle.classList.toggle('off', !enabled);
      adventureToggle.setAttribute('aria-pressed', String(enabled));
    }
  },

  _applyControls() {
    const hud = $('#gameHud');
    hud.classList.toggle('use-joystick', this.save.controlStyle === 'joystick');
    hud.classList.toggle('steer-on-right', this.save.steerSide === 'right');
    $('.touch-hint').textContent = this.save.controlStyle === 'joystick'
      ? 'Drag the joystick; hold bolt to boost' : 'Drag or tap the arrows to steer';
  },

  /* Stage 5: drive the home lobby turntable from the preview loop.
     Lazy-builds the scene, renders the equipped skin, and gives up
     quietly (mascot fallback) if WebGL is unavailable. */
  _paintLobby() {
    if (!this.save.render3d || this._lobbyFailed || !window.Lobby3D) return;
    const canvas = document.getElementById('lobbyCanvas');
    if (!canvas || canvas.hidden) return;
    if (!this._lobby) {
      try {
        this._lobby = new window.Lobby3D(canvas);
      } catch (error) {
        console.warn('Lobby3D unavailable, keeping the mascot:', error);
        this._lobbyFailed = true;
        return;
      }
    }
    try {
      this._lobby.render(this.save);
    } catch (error) {
      console.warn('Lobby3D render failed, keeping the mascot:', error);
      try { this._lobby.dispose(); } catch (disposed) { /* already gone */ }
      this._lobby = null;
      this._lobbyFailed = true;
    }
  },

  _animatePreviews() {
    const motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const home = $('#page-home'), shop = $('#page-shop'), settings = $('#page-settings');
    let frame = 0, last = 0;
    const isStatic = () => this.save.perf || (motion && motion.matches);
    const hasPreview = () => home.classList.contains('active') || shop.classList.contains('active');
    const paint = (phase) => {
      if (home.classList.contains('active')) {
        this._paintLobby();
        Sprites.drawPreview($('#heroCanvas'), this.save.skin, phase);
      }
      if (shop.classList.contains('active')) Sprites.drawPreview($('#skinPreview'), this._previewSkin || this.save.skin, phase);
    };
    const draw = (now) => {
      frame = 0;
      if (document.hidden || isStatic() || !hasPreview()) return;
      if (now - last >= 40) { last = now; paint(now); }
      frame = requestAnimationFrame(draw);
    };
    this._syncPreviewAnimation = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = 0;
      if (document.hidden || !hasPreview()) return;
      if (isStatic()) paint(0); // Still show the current equipped or selected skin.
      else frame = requestAnimationFrame(draw);
    };
    const syncVisibility = () => {
      home.classList.toggle('home-motion-paused', document.hidden);
      if (settings) settings.classList.toggle('settings-motion-paused', document.hidden);
      this._syncPreviewAnimation();
    };
    document.addEventListener('visibilitychange', syncVisibility);
    if (motion) {
      if (motion.addEventListener) motion.addEventListener('change', this._syncPreviewAnimation);
      else if (motion.addListener) motion.addListener(this._syncPreviewAnimation);
    }
    home.classList.add('home-motion-ready');
    if (settings) settings.classList.add('settings-motion-ready');
    syncVisibility();
  },

  /* 2.5D home scene: a pointer-driven tilt on the art stage plus a
     depth-projected ambient canvas (glowing orbs and petals drifting at
     different scales). The tilt only engages while the mouse is over the
     art stage, so buttons and tests that hover the action rail never move
     the scene. Static under performance mode or reduced motion. */
  _initHome3D() {
    const home = $('#page-home');
    const stage = home && home.querySelector('.home-stage');
    const canvas = home && home.querySelector('#homeAmbient');
    if (!home || !stage || !canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const landscape = window.matchMedia ? window.matchMedia('(min-aspect-ratio: 1/1)') : null;
    const finePointer = window.matchMedia ? window.matchMedia('(pointer: fine)') : null;
    const tint = { line: '#d6f4c7', vignette: '#73b997', sprite: null };
    const state = { tx: 0, ty: 0, cx: 0, cy: 0, raf: 0, last: 0, w: 0, h: 0, dpr: 1, parts: [] };

    const isStatic = () => !!this.save.perf || (motion && motion.matches) ||
      home.classList.contains('home-motion-off');
    const tiltAllowed = () => !isStatic() &&
      (!landscape || landscape.matches) && (!finePointer || finePointer.matches);

    const seed = () => {
      state.parts = [];
      for (let i = 0; i < 24; i++) {
        state.parts.push({ kind: 'orb', x: Math.random(), y: Math.random(),
          z: 0.2 + Math.random() * 0.8, r: 2 + Math.random() * 4.5,
          vx: (Math.random() - 0.5) * 0.02, vy: -0.006 - Math.random() * 0.01,
          ph: Math.random() * 6.28 });
      }
      for (let i = 0; i < 9; i++) {
        state.parts.push({ kind: 'petal', x: Math.random(), y: Math.random(),
          z: 0.45 + Math.random() * 0.55, r: 3 + Math.random() * 3,
          vx: (Math.random() - 0.5) * 0.024, vy: -0.005 - Math.random() * 0.009,
          ph: Math.random() * 6.28, rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.04 });
      }
    };

    const hex = (value) => {
      const match = /^#([0-9a-f]{6})$/i.exec(value || '');
      if (!match) return [255, 255, 255];
      const n = parseInt(match[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };

    const buildSprite = () => {
      const [r, g, b] = hex(tint.line);
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 48;
      const sctx = sprite.getContext('2d');
      if (!sctx) { tint.sprite = null; return; }
      const grad = sctx.createRadialGradient(24, 24, 0, 24, 24, 24);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
      grad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.35)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 48, 48);
      tint.sprite = sprite;
    };

    const resize = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width === pw && canvas.height === ph) return true;
      canvas.width = pw;
      canvas.height = ph;
      state.w = w;
      state.h = h;
      state.dpr = dpr;
      return true;
    };

    const stop = (clear) => {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.last = 0;
      state.tx = 0;
      state.ty = 0;
      state.cx = 0;
      state.cy = 0;
      stage.style.setProperty('--tilt-x', '0deg');
      stage.style.setProperty('--tilt-y', '0deg');
      if (clear) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const draw = (now) => {
      state.raf = 0;
      if (document.hidden || !home.classList.contains('active') || isStatic()) {
        stop(true);
        return;
      }
      if (!tiltAllowed()) {
        state.tx = 0;
        state.ty = 0;
      }
      if (!resize()) {
        state.raf = requestAnimationFrame(draw);
        return;
      }
      if (!state.parts.length) seed();
      if (!tint.sprite) buildSprite();
      if (!tint.sprite) {
        state.raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(50, now - (state.last || now)) / 16.7;
      state.last = now;
      state.cx += (state.tx - state.cx) * Math.min(1, 0.14 * dt);
      state.cy += (state.ty - state.cy) * Math.min(1, 0.14 * dt);
      if (Math.abs(state.cx) < 0.02) state.cx = 0;
      if (Math.abs(state.cy) < 0.02) state.cy = 0;
      stage.style.setProperty('--tilt-x', `${state.cx.toFixed(3)}deg`);
      stage.style.setProperty('--tilt-y', `${state.cy.toFixed(3)}deg`);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, state.w, state.h);
      const [pr, pg, pb] = hex(tint.vignette);
      for (const p of state.parts) {
        p.x += (p.vx / 60) * dt;
        p.y += (p.vy / 60) * dt;
        if (p.x < -0.05) p.x = 1.05;
        else if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.kind === 'petal') p.rot += p.vr * dt;
        // Depth parallax: nearer motes travel further with the tilt.
        const bob = Math.sin(now / 1100 + p.ph) * 5;
        const sx = p.x * state.w + state.cx * p.z * 1.6;
        const sy = p.y * state.h + state.cy * p.z * 1.6 + bob;
        const scale = 0.55 + p.z * 0.8;
        const alpha = Math.min(0.55, 0.12 + p.z * 0.4);
        if (p.kind === 'orb') {
          const size = p.r * scale * 4;
          ctx.globalAlpha = alpha;
          ctx.drawImage(tint.sprite, sx - size / 2, sy - size / 2, size, size);
        } else {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(p.rot);
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.9)`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * scale, p.r * scale * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      state.raf = requestAnimationFrame(draw);
    };

    const kick = () => {
      if (state.raf) return;
      if (document.hidden || !home.classList.contains('active') || isStatic()) {
        stop(true);
        return;
      }
      state.last = 0;
      state.raf = requestAnimationFrame(draw);
    };
    this._kickHome3D = kick;
    this._home3DTint = (line, vignette) => {
      if (line) tint.line = line;
      if (vignette) tint.vignette = vignette;
      tint.sprite = null;
      kick();
    };

    home.addEventListener('pointermove', (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      if (!tiltAllowed()) {
        state.tx = 0;
        state.ty = 0;
        return;
      }
      const rect = stage.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) {
        state.tx = 0;
        state.ty = 0;
        return;
      }
      const px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      state.tx = Math.max(-8, Math.min(8, px * 10));
      state.ty = Math.max(-6, Math.min(6, -py * 8));
    }, { passive: true });
    home.addEventListener('pointerleave', () => {
      state.tx = 0;
      state.ty = 0;
    }, { passive: true });
    document.addEventListener('visibilitychange', kick);
    const onQueryChange = () => kick();
    for (const query of [motion, landscape, finePointer]) {
      if (!query) continue;
      if (query.addEventListener) query.addEventListener('change', onQueryChange);
      else if (query.addListener) query.addListener(onQueryChange);
    }
    kick();
  },

  refreshHome() {
    const region = REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    const skin = Sprites.skinDefs.find((item) => item.id === this.save.skin);
    const skinName = skin ? skin.name : 'Blue Snake';
    $('#homePlayer').textContent = this.save.playerName;
    $('#homeRegion').textContent = region.name;
    if (this._home3DTint) this._home3DTint(region.line, region.vignette);
    $('#homeBest').textContent = fmtNum(this.save.best);
    $('#homeSkin').textContent = skinName;
    $('#heroCanvas').setAttribute('aria-label', `Equipped skin preview: ${skinName}`);
    if (this._syncPreviewAnimation) this._syncPreviewAnimation();
    for (const id of ['homePlayer', 'homeRegion', 'homeBest', 'homeSkin']) {
      const element = $(`#${id}`);
      element.title = element.textContent;
    }
    if (this.refreshSafety) this.refreshSafety();
    this.renderRetentionHome();
  },

  _resetBossHud() {
    $('#bossHud').classList.remove('show');
    $('#bossHud').dataset.phase = 'chase';
    $('#bossHp').style.width = '100%';
    $('#bossBar').setAttribute('aria-valuemax', String(GameConfig.boss.hp));
    $('#bossBar').setAttribute('aria-valuenow', String(GameConfig.boss.hp));
    $('#bossHpText').textContent = `${GameConfig.boss.hp} / ${GameConfig.boss.hp}`;
    $('#bossMessage').textContent = 'Make it crash into your body!';
  },

  async startOnline(options = {}) {
    this._lastMode = 'online';
    if (this.game && this.game.openWorldRun) this.game.stop();
    closeModal('modalOpenWorld');
    this._openWorldPaused = false;
    this.renderOpenWorldHud(null);
    if (window.RetentionSession) RetentionSession.clearCheckpoint();
    this._checkpointRecord = null;
    this._lastSummary = null;
    this._lastOnlineOptions = { ...options };
    $('#adventureHud').hidden = true;
    $('#challengeHud').hidden = true;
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

  /* Server-authoritative solo run, gated by the onlineAdventure feature. */
  async startTrustedAdventure() {
    this._lastMode = 'trusted';
    if (this.game && this.game.openWorldRun) this.game.stop();
    closeModal('modalOpenWorld');
    this._openWorldPaused = false;
    this.renderOpenWorldHud(null);
    if (window.RetentionSession) RetentionSession.clearCheckpoint();
    this._checkpointRecord = null;
    this._lastSummary = null;
    this._currentTrialSkin = null;
    closeModal('modalPause');
    closeModal('modalEnd');
    $('#rankTitle').textContent = 'TRUSTED RUN';
    $('#rankList').textContent = '';
    $('#btnInvite').hidden = true;
    $('#challengeHud').hidden = true;
    this._shownScore = 0;
    this._resetBossHud();
    const region = REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    const regionIndex = Math.max(0, REGIONS.findIndex((r) => r.id === region.id));
    // Same world-driven boss alternation as the solo client.
    const bossType = regionIndex % 2 === 1 ? 'storm-hawk' : 'shadow-serpent';
    this.showPage('game');
    this._applyLandscapeLock();
    AudioSys.playMusic('game');
    try {
      await this.trustedGame.startOnlineAdventure({
        skin: this.save.skin, name: this.save.playerName, region, bossType,
      });
      $('#adventureHud').hidden = false;
      this._effectSignature = null;
      this._hudUpdateAt = 0;
      this.renderAdventureHud(this.trustedGame);
    } catch (e) {
      this.trustedGame.stop();
      NetClient.disconnectAdventure();
      this.showPage('home');
      this.toast((e && e.message) || 'Connection failed - play solo instead');
    }
  },

  /* The trusted-run entry appears only when remote config enables it. */
  refreshLaunch() {
    const btn = $('#btnTrusted');
    if (!btn) return;
    btn.hidden = !(window.RemoteConfig && RemoteConfig.feature('onlineAdventure'));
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

  restartMatch(source = 'button') {
    Analytics.track('result_replay', { source, nextGoal: this._nextGoal ? this._nextGoal.id : 'none' });
    if (this._lastMode === 'trusted') this.startTrustedAdventure();
    else if (this._lastMode === 'online') this.startOnline(this._lastOnlineOptions);
    else if (this._lastMode === 'challenge') this.startDailyChallenge();
    else this._launchSolo(this._currentTrialSkin, false, false, this._lastSoloOptions || {});
  },

  _prepareOnboarding(challenge) {
    if (challenge || !window.Onboarding) return null;
    const before = JSON.stringify(this.save);
    const result = Onboarding.begin(this.save);
    if (!result.context) return null;
    if (result.started) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (e) {
        this.save = JSON.parse(before);
        Quests.rebind(this.save);
        this.toast('Unable to save rookie guide progress on this device. Please try again.');
        return null;
      }
      Analytics.track('onboarding_start', { step: result.context.step });
    }
    return result.context;
  },

  // A new UTC period must be persisted before a challenge can start. If local
  // storage is unavailable, retain the previous state and let the user retry.
  _syncDailyChallenge() {
    const before = JSON.stringify(this.save);
    const status = DailyChallenge.sync(this.save);
    if (!status.changed) return status;
    try { this.persist(); return status; }
    catch (e) {
      this.save = JSON.parse(before);
      Quests.rebind(this.save);
      this.toast('Unable to save the challenge on this device. Please try again.');
      return { ...status, blocked: true, saveFailed: true };
    }
  },

  beginDailyChallenge() {
    const status = this._syncDailyChallenge();
    if (status.saveFailed) { this.renderChallenge(); return; }
    if (status.blocked) { this.toast('Check the device clock to play for local challenge rewards'); return; }
    closeModal('modalQuests');
    this._lastMode = 'challenge';
    this._pendingTrialSkin = null;
    if (!this.save.tutorialSeen) {
      this._rememberTutorial();
      this._openFirstGuide();
    } else this.startDailyChallenge();
  },

  startDailyChallenge() {
    const status = this._syncDailyChallenge();
    if (status.saveFailed) { this.showPage('home'); return; }
    if (status.blocked) { this.showPage('home'); this.toast('Check the device clock to resume challenges'); return; }
    Analytics.track('daily_challenge_start', { challenge: status.rule.id, date: status.rule.date });
    this.startGame(null, status.rule);
  },

  startOpenWorld() {
    if ((this.onlineGame && this.onlineGame.running) || (this.trustedGame && this.trustedGame.running)) {
      this.toast('Leave the online room before starting Open World.');
      return false;
    }
    const options = { openWorld: true, openWorld3d: true, regionId: 'meadow', noExploration: true };
    this._lastMode = 'solo';
    this._pendingTrialSkin = null;
    if (!this.save.tutorialSeen) {
      this._pendingSoloOptions = { ...options };
      this._rememberTutorial();
      this._openFirstGuide();
      return;
    }
    this._launchSolo(null, false, false, options);
  },

  startCandyMeadow3D() {
    if (!window.CandyMeadowAdventure) {
      this.toast('The Candy Meadow 3D adventure is unavailable. Please reload and try again.');
      return false;
    }
    if ((this.onlineGame && this.onlineGame.running) || (this.trustedGame && this.trustedGame.running)) {
      this.toast('Leave the online room before starting Candy Meadow 3D.');
      return false;
    }
    const options = { openWorld: true, candyMeadow3d: true, openWorld3d: true, regionId: 'meadow', noExploration: true };
    this._lastMode = 'solo';
    this._pendingTrialSkin = null;
    if (!this.save.tutorialSeen) {
      this._pendingSoloOptions = { ...options };
      this._rememberTutorial();
      this._openFirstGuide();
      return;
    }
    return this._launchSolo(null, false, false, options);
  },

  fightCandyBoss() {
    const game = this._activeGame();
    if (!game || !game.candyMeadowRun || !game.openWorld || !game.running || game.paused) return false;
    const result = game.openWorld.attackBoss(game);
    if (!result.ok) { this.toast(result.message); return false; }
    this.renderOpenWorldHud(game);
    return true;
  },

  _onOpenWorldEvent(type, detail) {
    if (type === 'resource' && detail) this.toast(`+${detail.amount} ${String(detail.resource).toUpperCase()}`);
    else if (type === 'quest' && detail && detail.status === 'completed') this.toast('QUEST COMPLETE · REWARD ADDED');
    else if (type === 'build' && detail) this.toast(`CANDY HOME · LEVEL ${detail.level}`);
    else if (type === 'discover' && detail) this.toast(`AREA DISCOVERED · ${detail.name}`);
    else if (type === 'travel' && detail) this.toast(detail.destination === 'starlit-orchard' ? 'STARLIT ORCHARD UNLOCKED' : 'RETURNED TO CANDY VILLAGE');
    else if (type === 'boss-started') this.toast('BOSS CHALLENGE · GET CLOSE AND PRESS F OR BOOST');
    else if (type === 'combat' && detail) this.toast(`BOSS HIT · ${detail.hp} / ${detail.maxHp} HP`);
    else if (type === 'boss-defeated') this.toast('BOSS DEFEATED · SNAKE GREW · NEW WORLD UNLOCKED');
    else if (type === 'unlock' && detail) this.toast(`${String(detail.name || detail.world).toUpperCase()} UNLOCKED`);
    else if (type === 'hurt' && detail) this.toast(`SNAKE HIT · ${detail.health} / 3 HEALTH`);
    else if (type === 'collision' && detail) this.toast(detail.reason === 'water' ? 'THE RIVER IS DEEP · USE A BRIDGE' : 'TERRAIN BLOCKED · TRY ANOTHER PATH');
    else if (type === 'save-error') this.toast('Could not save Open World progress. Please try again.');
    this.renderOpenWorldHud(this.game);
  },

  renderOpenWorldHud(game = this.game) {
    const panel = $('#openWorldHud');
    if (!panel) return;
    const active = !!(game && game.openWorldRun && game.openWorld && game.running);
    panel.hidden = !active;
    if (!active) return;
    const hud = game.openWorld.getHud();
    const candy = !!game.candyMeadowRun;
    $('#openWorldQuest').textContent = hud.title;
    $('#openWorldProgress').textContent = hud.progress;
    $('#openWorldInventory').textContent = hud.inventory;
    $('#openWorldHome').textContent = `HOME LEVEL ${hud.homeLevel}`;
    const extra = $('#openWorldExtra');
    extra.hidden = !candy;
    if (candy) {
      $('#openWorldWorld').textContent = String(hud.world || 'CANDY MEADOW').toUpperCase();
      const health = Math.max(0, Math.min(3, Number(hud.health) || 0));
      $('#openWorldHealth').textContent = '♥'.repeat(health) + '♡'.repeat(3 - health);
      $('#openWorldHealth').setAttribute('aria-label', `Snake health ${health} of 3`);
    }
    const button = $('#btnOpenWorldInteract');
    button.hidden = !hud.nearby;
    button.textContent = hud.nearby;
    button.disabled = !!game.paused;
    const fight = $('#btnCandyFight');
    fight.hidden = !candy || !hud.canFight;
    fight.disabled = !!game.paused;
  },

  openOpenWorldInteraction() {
    const game = this._activeGame();
    if (!game || !game.openWorldRun || !game.openWorld || !game.running || game.paused) return false;
    const result = game.openWorld.interact();
    if (!result.ok) { this.toast(result.message); return false; }
    this.renderOpenWorldDialog(result.dialogue);
    return true;
  },

  renderOpenWorldDialog(dialogue) {
    if (!dialogue) return;
    $('#openWorldDialogTitle').textContent = dialogue.title;
    $('#openWorldDialogText').textContent = dialogue.text;
    const actions = $('#openWorldDialogActions');
    actions.textContent = '';
    for (const action of dialogue.actions || []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn ${action.style === 'primary' ? 'gold' : ''}`;
      button.dataset.openWorldAction = action.id;
      button.textContent = action.label;
      actions.appendChild(button);
    }
    const modal = $('#modalOpenWorld');
    if (!this._openWorldPaused && this.game && this.game.running && !this.game.paused) {
      this.game.pause();
      this._openWorldPaused = true;
    }
    if (!modal.classList.contains('show')) openModal('modalOpenWorld');
    const first = actions.querySelector('button') || $('#btnOpenWorldClose');
    if (first) first.focus({ preventScroll: true });
  },

  performOpenWorldAction(actionId) {
    const game = this._activeGame();
    if (!game || !game.openWorldRun || !game.openWorld) return false;
    const result = game.openWorld.perform(actionId);
    if (!result.ok) { this.toast(result.message); return false; }
    if (actionId === 'portal-return-village') {
      this.closeOpenWorld();
      this.renderOpenWorldHud(game);
      return true;
    }
    const current = game.openWorld.interact();
    if (current.ok) this.renderOpenWorldDialog(current.dialogue);
    else this.closeOpenWorld();
    this.renderOpenWorldHud(game);
    return true;
  },

  closeOpenWorld() {
    closeModal('modalOpenWorld');
    const game = this._activeGame();
    if (this._openWorldPaused && game && game.openWorldRun && game.running) game.resume();
    this._openWorldPaused = false;
    if (game && game.openWorld) game.focusInput();
  },

  startGame(trialSkin = null, challenge = null, options = {}) {
    const atlasRequested = !challenge && !!(options && options.atlasWorldId);
    const onlineActive = !!((this.onlineGame && this.onlineGame.running) ||
      (this.trustedGame && this.trustedGame.running));
    if (options && options.openWorld && (challenge || options.online || options.stageId || atlasRequested ||
      onlineActive || options.levelId || options.zoneId)) {
      this.toast('Open World 3D is a local Solo mode. Use its dedicated entry.');
      return false;
    }
    if (atlasRequested && !window.WorldAtlas) {
      this.toast('The world atlas is unavailable. Please reload and try again.');
      return false;
    }
    if (atlasRequested && (options.online || options.stageId)) {
      this.toast('World Atlas runs are local Solo only.');
      return false;
    }
    const atlasWorld = atlasRequested && window.WorldAtlas ? WorldAtlas.getWorld(options.atlasWorldId) : null;
    const atlasRegion = atlasWorld ? REGIONS.find((region) => region.id === atlasWorld.simulationRegion) : null;
    const atlasLevel = atlasRequested && window.WorldAtlas ? WorldAtlas.getLevel(options.atlasLevelId) : null;
    const atlasZone = atlasRequested && window.WorldAtlas ? WorldAtlas.getZone(atlasWorld && atlasWorld.id, options.atlasZoneId) : null;
    const atlasState = atlasRequested && window.WorldAtlas
      ? WorldAtlas.normalizeState(this.save.worldAtlas).exploration : null;
    const atlasStatus = atlasLevel && atlasWorld ? WorldAtlas.levelStatus(atlasState, atlasWorld.id, atlasLevel) : null;
    const explorationLevel = !challenge && !atlasRequested && options && options.levelId && window.WorldExploration
      ? WorldExploration.getLevel(options.levelId) : null;
    const explorationRegion = explorationLevel && REGIONS.find((region) => region.id === explorationLevel.regionId);
    const stage = !challenge && options && options.stageId && window.StageCatalog
      ? StageCatalog.getStage(options.stageId) : null;
    const stageRegion = stage && REGIONS.find((region) => region.id === stage.regionId);
    const requestedRegion = atlasRequested ? atlasRegion : options && options.regionId
      ? REGIONS.find((region) => region.id === options.regionId) : stageRegion || explorationRegion;
    if (atlasRequested && (!atlasWorld || !atlasRegion ||
      (options.regionId && options.regionId !== atlasRegion.id) ||
      !WorldAtlas.isWorldUnlocked(this.save, atlasWorld) ||
      (options.atlasLevelId && (!atlasLevel || !atlasStatus || atlasStatus.locked)) ||
      (options.atlasZoneId && (!atlasZone || !WorldAtlas.canEnterZone(atlasState, atlasWorld.id, atlasZone))) ||
      (atlasLevel && atlasZone && atlasLevel.zoneId !== atlasZone.id))) {
      this.toast('This atlas world, region or objective is locked or invalid.');
      return false;
    }
    if (!challenge && !atlasRequested && options && options.levelId && (!explorationLevel || !requestedRegion ||
      explorationLevel.regionId !== requestedRegion.id || this.save.best < requestedRegion.unlockAt)) {
      this.toast('This exploration level is locked. Reach the required world best score first.');
      return false;
    }
    if (!challenge && options && options.stageId && (!stage || !stageRegion ||
      (options.regionId && options.regionId !== stage.regionId) || !StageCatalog.isUnlocked(this.save, stage))) {
      this.toast('Complete the previous stage to unlock this map.');
      return false;
    }
    const resuming = !!(options && options.checkpoint);
    this._lastMode = challenge ? 'challenge' : 'solo';
    this._lastSoloOptions = challenge ? {} : resuming && options.resumeOptions
      ? { ...options.resumeOptions } : { ...options };
    this._currentTrialSkin = !challenge && !resuming && Sprites.skinDefs.some((s) => s.id === trialSkin) &&
      !this.save.bought.includes(trialSkin) ? trialSkin : null;
    closeModal('modalPause');
    closeModal('modalEnd');
    closeModal('modalRisk');
    closeModal('modalUpgrade');
    closeModal('modalAtlas');
    closeModal('modalOpenWorld');
    this._openWorldPaused = false;
    $('#rankTitle').textContent = options && options.candyMeadow3d && !challenge
      ? 'CANDY MEADOW · 3D' : options && options.openWorld && !challenge
      ? 'CANDY MEADOW · OPEN WORLD' : challenge ? 'DAILY CHALLENGE - AI' : 'ARENA RANKING - AI';
    $('#challengeHud').hidden = !challenge;
    $('#btnInvite').hidden = true;
    $('#rankList').hidden = !!(options && options.openWorld && !challenge);
    $('#rankList').textContent = '';
    this._shownScore = 0;
    this._resetBossHud();
    const region = challenge ? REGIONS[0] : requestedRegion ||
      REGIONS.find((r) => r.id === this.save.region) || REGIONS[0];
    const adventure3d = this.save.adventure3d !== false;
    const explorationOptions = !challenge && (window.WorldExploration || atlasRequested) ? {
      ...options,
      explorationState: this.save.exploration,
      ...(atlasRequested ? {
        atlasState: WorldAtlas.normalizeState(this.save.worldAtlas).exploration,
        atlasWorldBuilds: WorldAtlas.normalizeState(this.save.worldAtlas).worldBuilds,
        atlasBonuses: WorldAtlas.baseBonuses(this.save.worldAtlas),
        atlasProjectBonuses: WorldAtlas.projectBonuses(this.save.worldAtlas, atlasWorld.id),
        atlasSeed: options.atlasSeed || WorldAtlas.normalizeState(this.save.worldAtlas).seed,
      } : {}),
      regionUnlocked: atlasRequested ? WorldAtlas.isWorldUnlocked(this.save, atlasWorld) : this.save.best >= region.unlockAt,
      noExploration: !!options.stageId,
      online: false,
      render3d: !!this.save.render3d,
      stage3d: this.save.stage3d !== false,
      adventure3d,
    } : { ...options, noExploration: true, render3d: !!this.save.render3d, stage3d: this.save.stage3d !== false, adventure3d };
    this.showPage('game');
    this._applyLandscapeLock();
    AudioSys.playMusic('game');
    const sharedSeed = !challenge && typeof options.seed === 'string' && options.seed.trim().length > 0;
    // Shared-seed runs use the same empty loadout on every device. Inventory
    // remains a normal solo/challenge choice and is never consumed by a friend run.
    const purchased = challenge || sharedSeed || resuming ? [] : this.save.supplies.slice();
    // Gifts wait safely in the inbox if both purchased slots are occupied.
    const gifts = challenge || sharedSeed || resuming ? [] : this.save.giftInbox.slice(0, Math.max(0, 2 - purchased.length));
    this.game.onboarding = !options.seed && !options.stageId && !resuming && !atlasRequested && !options.openWorld
      ? this._prepareOnboarding(challenge) : null;
    if (!resuming) {
      if (window.RetentionSession) RetentionSession.clearCheckpoint();
      this._checkpointRecord = null;
      this._lastSummary = null;
    }
    this.game.start(region, this._currentTrialSkin || this.save.skin, purchased.concat(gifts), challenge, explorationOptions);
    if (resuming && this.game.checkpointRestoreFailed) {
      if (window.RetentionSession) RetentionSession.clearCheckpoint();
      this._checkpointRecord = null;
      this.toast('That checkpoint was invalid, so a fresh Solo run started.');
    }
    this._applyRender3d();
    if (window.AtlasUI) AtlasUI.renderHud(this.game);
    this.renderOpenWorldHud(this.game);
    if (purchased.length || gifts.length) {
      this.save.supplies = [];
      this.save.giftInbox.splice(0, gifts.length);
      this.persist();
    }
    $('#adventureHud').hidden = false;
    this._effectSignature = null;
    this._hudUpdateAt = 0;
    this.renderAdventureHud(this.game);
    this.renderOnboardingHud(this.game);
    if (this._currentTrialSkin) this.toast('Skin trial - solo run only');
    else if (challenge) this.toast(`${challenge.title}: ${challenge.objective}`);
  },

  /* ---------------- HUD ---------------- */
  updateHud(g) {
    // Smoothly roll the big score toward its real value
    const target = Math.floor(g.player.score);
    if (typeof this._shownScore !== 'number') this._shownScore = target;
    this._shownScore += (target - this._shownScore) * 0.16;
    if (Math.abs(target - this._shownScore) < 1) this._shownScore = target;
    const scoreText = String(Math.floor(this._shownScore));
    const scoreDisplay = $('#hudScore');
    if (scoreDisplay.textContent !== scoreText) {
      scoreDisplay.textContent = scoreText;
      // Keep long live scores inside the fixed HUD plate on narrow phones.
      scoreDisplay.style.fontSize = scoreText.length > 3 ? `${3 / scoreText.length}em` : '';
    }
    $('#hudLength').textContent = Math.floor(g.player.lengthSegs);
    $('#hudKills').textContent = g.player.kills;
    if (g.elapsed >= (this._hudUpdateAt || 0)) {
      this._hudUpdateAt = g.elapsed + 0.1;
      this.renderFieldEventHud(g);
      this.renderRunObjectiveHud(g);
      this.renderOnboardingHud(g);
      this.renderComboHud(g);
      this.renderRetentionHud(g);
      this.renderGhostHud(g);
      this.renderRiskHud(g);
      if (window.AtlasUI) AtlasUI.renderHud(g);
      this.renderOpenWorldHud(g);
      if (g.adventure) this.renderAdventureHud(g);
      if (g.adventure && g.challenge) {
        const value = DailyChallenge.progress(g.challenge, g._summary());
        $('#challengeHud').textContent = `${g.challenge.objective}: ${value} / ${g.challenge.target}`;
      }
    }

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
      const maxHp = Math.max(1, B.maxHp);
      const hp = Math.max(0, Math.min(maxHp, B.hp));
      $('#bossHp').style.width = `${hp / maxHp * 100}%`;
      $('#bossBar').setAttribute('aria-valuemax', String(maxHp));
      $('#bossBar').setAttribute('aria-valuenow', String(hp));
      $('#bossHpText').textContent = `${hp} / ${maxHp}`;
      $('#bossHud').dataset.phase = B.phase;
      const hawk = B.type === 'storm-hawk';
      const msg = hawk
        ? (B.phase === 'swoop' ? 'DIVE INCOMING - MOVE!'
          : B.phase === 'stun' ? 'STUNNED - HIT IT NOW!'
            : 'It circles overhead - wait for the dive!')
        : (B.phase === 'warning' ? 'DASH WARNING!'
          : B.phase === 'dash' ? 'BOSS DASH!'
            : B.phase === 'recover' ? 'BOSS RECOVERING'
              : 'Make it crash into your body!');
      if ($('#bossMessage').textContent !== msg) $('#bossMessage').textContent = msg;
    }
    this._updateOffArrow(g);
  },

  renderFieldEventHud(g) {
    const panel = $('#fieldEventHud');
    const kicker = $('#fieldEventKicker');
    if (!g || g.challenge || g.online || !g.player || !g.player.alive) {
      panel.hidden = true;
      return;
    }
    const worldEvent = g.worldWarning || g.worldEvent;
    if (worldEvent) {
      panel.hidden = false;
      if (kicker) kicker.textContent = worldEvent.type === 'warning' ? 'INCOMING' : 'WORLD EVENT';
      $('#fieldEventTitle').textContent = worldEvent.title;
      const warning = worldEvent.type === 'warning';
      const endAt = warning ? worldEvent.startAt : worldEvent.endAt;
      const remaining = Number.isFinite(endAt) ? Math.max(0, Math.ceil(endAt - g.elapsed)) : 0;
      const detail = warning ? `STARTS IN ${remaining}s · ${worldEvent.message}` : `${remaining}s LEFT · ${worldEvent.message}`;
      const detailEl = $('#fieldEventDetail');
      if (detailEl.textContent !== detail) detailEl.textContent = detail;
      return;
    }
    const event = g.fieldEvents && g.fieldEvents.active;
    if (event) {
      panel.hidden = false;
      if (kicker) kicker.textContent = 'FIELD EVENT';
      $('#fieldEventTitle').textContent = event.title;
      const remaining = Math.max(0, Math.ceil(event.endsAt - g.elapsed));
      const remainingCoins = g.adventure
        ? g.adventure.items.filter((item) => item.fieldEvent === event.id).length : event.coinsSpawned;
      let detail = `${remainingCoins} COINS · ${remaining}s LEFT`;
      if (event.pattern === 'hazard' && Number.isFinite(event.targetX) && Number.isFinite(event.targetY)) {
        const dx = event.targetX - g.player.x, dy = event.targetY - g.player.y;
        const angle = Math.atan2(dy, dx) - g.player.angle;
        const directions = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
        const bearing = directions[Math.round((((angle / (Math.PI / 4)) % 8) + 8) % 8) % 8];
        detail = `${bearing} ${Math.round(Math.hypot(dx, dy))} AWAY · ${remaining}s LEFT`;
      }
      const detailEl = $('#fieldEventDetail');
      if (detailEl.textContent !== detail) detailEl.textContent = detail;
      return;
    }
    if (g.worldDirector && g.worldMechanic && window.WorldModes) {
      panel.hidden = false;
      if (kicker) kicker.textContent = 'WORLD MECHANIC';
      $('#fieldEventTitle').textContent = g.worldMechanic.name;
      const detail = `${g.friendSeed ? 'FRIEND SEED · ' : ''}${WorldModes.status(g.region.id, g.runSeed, g.elapsed)}`;
      const detailEl = $('#fieldEventDetail');
      if (detailEl.textContent !== detail) detailEl.textContent = detail;
      return;
    }
    panel.hidden = true;
  },

  renderRunObjectiveHud(g) {
    const panel = $('#runObjectiveHud');
    const objective = g && g.runObjective;
    if (!objective || g.challenge || !g.player || !g.player.alive) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    $('#runObjectiveTitle').textContent = objective.title;
    $('#runObjectiveProgress').textContent = `${objective.progress} / ${objective.target}`;
    $('#runObjectiveBar').style.width = `${Math.max(0, Math.min(100, objective.progress / objective.target * 100))}%`;
  },

  renderComboHud(g) {
    const panel = $('#comboHud');
    const windowSec = g && typeof g._comboWindow === 'function' ? g._comboWindow() : (GameConfig.combo && GameConfig.combo.windowSec) || 4;
    const remaining = g && g.comboCount ? windowSec - (g.elapsed - g._lastComboAt) : 0;
    if (!g || !g.comboCount || g.comboCount < 3 || remaining <= 0 || !g.player.alive) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    $('#comboTitle').textContent = `FOOD COMBO x${g.comboCount}`;
    const rewards = GameConfig.combo && GameConfig.combo.rewards || {};
    const next = Object.keys(rewards).map(Number).filter((target) => target > g.comboCount).sort((a, b) => a - b)[0];
    $('#comboDetail').textContent = next
      ? `NEXT BONUS AT ${next} · ${remaining.toFixed(1)}s`
      : `KEEP IT GOING · ${remaining.toFixed(1)}s`;
  },

  _onRetentionProgress(reward) {
    if (!reward) return;
    this.commitLocalReward(() => {
      this.save.retentionProgress = (Number(this.save.retentionProgress) || 0) + Math.max(0, Number(reward.unlock) || 0);
      LocalProgress.ensure(this.save).xp += Math.max(0, Number(reward.xp) || 0);
      return true;
    }, 'Unable to save milestone progress on this device.');
  },

  _saveCheckpoint(game, reason = 'pause') {
    if (!window.RetentionSession || game !== this.game || this._lastMode !== 'solo' ||
        !game.retentionAllowed || !game.player || !game.player.alive) return false;
    let record = null;
    try {
      const state = game.captureCheckpoint();
      if (!state) return false;
      const options = { ...(game.runOptions || {}) };
      for (const key of ['checkpoint', 'resumeOptions', 'explorationState', 'friendGhost']) delete options[key];
      options.regionId = game.region.id;
      if (game.activeStage) options.stageId = game.activeStage.id;
      record = RetentionSession.makeCheckpoint(state, {
        runId: game.runSeed, reason, options, save: this.save, createdAt: Date.now(),
      });
      if (record && RetentionSession.writeCheckpoint(record)) {
        this._checkpointRecord = record;
        return true;
      }
    } catch (error) {
      console.warn('Unable to serialize the retention checkpoint.', error);
    }
    if (!this._checkpointWarningAt || Date.now() - this._checkpointWarningAt > 10000) {
      this._checkpointWarningAt = Date.now();
      this.toast('Checkpoint could not be saved on this device.');
    }
    return false;
  },

  continueCheckpoint() {
    if (!window.RetentionSession) return false;
    const record = RetentionSession.readCheckpoint();
    if (!record || !this._lastSummary || record.runId !== this._lastSummary.runSeed) {
      this.toast('This checkpoint is no longer available.');
      return false;
    }
    record.state.retention = RetentionSession.normalizeState(record.state.retention, record.runId);
    record.state.retention.continuation += 1;
    if (!RetentionSession.writeCheckpoint(record)) {
      this.toast('This checkpoint could not be updated on this device.');
      return false;
    }
    // Restore the save from the same instant as the simulation. This prevents
    // a death settlement or post-checkpoint pickup from being paid twice.
    const previousSave = this.save;
    this.save = RetentionSession.clone(record.save);
    if (window.Quests) Quests.rebind(this.save);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); }
    catch (error) {
      this.save = previousSave;
      if (window.Quests) Quests.rebind(this.save);
      this.toast('Unable to restore the checkpoint save on this device.');
      return false;
    }
    closeModal('modalEnd');
    closeModal('modalPause');
    closeModal('modalUpgrade');
    closeModal('modalRisk');
    this._lastMode = 'solo';
    this._currentTrialSkin = null;
    const started = this.startGame(null, null, {
      ...record.options, checkpoint: record.state, resumeOptions: record.options,
    });
    if (started === false || this.game.checkpointRestoreFailed) return false;
    this._lastSoloOptions = { ...record.options };
    this._checkpointRecord = record;
    // The end-screen summary belongs to the dead attempt. Clear it so a
    // stale Continue click cannot restore the same checkpoint twice.
    this._lastSummary = null;
    this.toast('Continue this run');
    return true;
  },

  showBuildUpgrade(draft) {
    const g = this._activeGame() || this.game;
    if (!g || g !== this.game || !g.retentionAllowed || !draft ||
        !Array.isArray(draft.options) || !draft.options.length) return;
    const picks = draft.options;
    $('#upgradeArt').hidden = true;
    $('#modalUpgrade').classList.remove('boss-evolution');
    $('#modalUpgrade').classList.add('build-evolution');
    $('#upgradeTitle').textContent = 'BUILD CHOICE';
    const description = $('#modalUpgrade .upgrade-copy > p');
    if (description) description.textContent = draft.description || 'Pick one build and resume immediately.';
    $('#upgradeCards').innerHTML = picks.map((option, index) => `<div class="upgrade-card" data-idx="${index}">
      <img src="assets/ui/${escapeHtml(option.icon)}.png" alt="${escapeHtml(option.name)}">
      <h3>${escapeHtml(option.name)}</h3><p>${escapeHtml(option.desc)}</p>
      <span class="lvl">${escapeHtml(option.build.toUpperCase())} BUILD</span></div>`).join('');
    $('#upgradeCards').querySelectorAll('.upgrade-card').forEach((card) => {
      card.addEventListener('click', () => {
        const option = picks[Number(card.dataset.idx)];
        if (g._activeBuildDraft !== draft || !g.paused || !g.player || !g.player.alive) return;
        if (!option || !RetentionSession.applyBuild(g, option.id)) return;
        if (g.retention) g.retention.upgrades.push(option.id);
        g.evolutions = (g.evolutions || 0) + 1;
        g._activeBuildDraft = null;
        if (window.Quests) Quests.event('evolve', 1);
        if (window.Analytics) Analytics.track('build_pick', { id: option.id, build: option.build });
        closeModal('modalUpgrade');
        AudioSys.select();
        if (window.Effects) Effects.haptic(18);
        this.toast(`${option.name} acquired — resume!`);
        g.resume();
      }, { once: true });
    });
    AudioSys.levelup();
    openModal('modalUpgrade');
  },

  resolveRiskChoice(accept) {
    const game = this.game;
    const offer = game && game._activeRiskOffer;
    const resumeIfUnobstructed = () => {
      if (game && game.running && !document.querySelector('.modal.show')) game.resume();
    };
    if (!game || !offer) {
      closeModal('modalRisk');
      resumeIfUnobstructed();
      return false;
    }
    const resolved = accept ? game.acceptRiskEvent(offer) : game.declineRiskEvent();
    closeModal('modalRisk');
    if (!resolved && game.running) {
      // A stale offer must not leave the simulation paused with no visible
      // dialog. Discard it and continue the ordinary Solo run.
      game._activeRiskOffer = null;
      resumeIfUnobstructed();
    }
    return resolved;
  },

  showRiskChoice(offer) {
    const g = this._activeGame() || this.game;
    if (!g || g !== this.game || !g.retentionAllowed || !offer) return;
    $('#riskChoiceTitle').textContent = offer.title;
    $('#riskChoiceDescription').textContent = 'Choose whether to take this optional Solo challenge.';
    $('#riskChoiceRisk').textContent = offer.risk;
    $('#riskChoiceReward').textContent = offer.reward;
    openModal('modalRisk');
    $('#btnRiskAccept').focus({ preventScroll: true });
  },

  renderRetentionHome() {
    if (!window.RetentionSession || !this.save) return;
    try {
      this._returnGoal = RetentionSession.returnGoal(this.save);
      this._unlockPreview = RetentionSession.unlockPreview(this.save);
      const goalButton = $('#btnReturnGoal');
      goalButton.textContent = `${this._returnGoal.title} · ${this._returnGoal.description}`;
      goalButton.title = this._returnGoal.description;
      const preview = this._unlockPreview;
      const unlockButton = $('#btnUnlockPreview');
      unlockButton.textContent = preview.stage ? `NEXT UNLOCK · STAGE ${preview.stage.number}`
        : preview.skin ? `NEXT UNLOCK · ${preview.skin.name}` : 'EXPLORATION PROGRESS';
      unlockButton.title = [preview.stage && preview.stage.description, preview.skin && preview.skin.description,
        preview.exploration && preview.exploration.description].filter(Boolean).join(' ');
    } catch (error) {
      $('#btnReturnGoal').textContent = 'NEXT SOLO GOAL';
      $('#btnUnlockPreview').textContent = '40 STAGES';
    }
  },

  openUnlockPreview() {
    const preview = this._unlockPreview || (window.RetentionSession
      ? RetentionSession.unlockPreview(this.save) : null);
    if (preview && !preview.stage && preview.skin) {
      this.showPage('shop');
      return;
    }
    if (preview && !preview.stage && !preview.skin && preview.exploration) {
      this.openExploration(this.save.region || 'meadow');
      return;
    }
    this.openStageAtlas();
  },

  openReturnGoal() {
    const goal = this._returnGoal || (window.RetentionSession ? RetentionSession.returnGoal(this.save) : null);
    if (!goal) return;
    if (goal.action === 'stage') { this.openStageAtlas(); return; }
    this._leaveMatch();
    this._lastMode = 'solo';
    this._pendingTrialSkin = null;
    this._launchSolo(null, false, false, goal.options || {});
  },

  renderRetentionHud(g) {
    const panel = $('#milestoneHud');
    if (!panel) return;
    if (!g || !g.retentionAllowed || !g.retention || !g.player || !g.player.alive || g.challenge || g.online) {
      panel.hidden = true;
      return;
    }
    const status = RetentionSession.milestoneProgress(g.retention, g.elapsed, g.comboBest);
    const candidates = [status.nextTime, status.nextCombo].filter(Boolean);
    candidates.sort((a, b) => (b.progress / b.target) - (a.progress / a.target));
    const target = candidates[0];
    if (!target) { panel.hidden = true; return; }
    panel.hidden = false;
    $('#milestoneTitle').textContent = target.track === 'time' ? `NEXT: ${target.target}s · +${target.coins} COINS` : `NEXT: ${target.title} · +${target.coins}`;
    const combo = status.nextCombo;
    $('#milestoneDetail').textContent = target.track === 'time'
      ? `${target.progress} / ${target.target}s${combo ? ` · COMBO TARGET x${combo.target}` : ''}`
      : `${target.progress} / ${target.target} BEST COMBO`;
    $('#milestoneBar').style.width = `${Math.min(100, target.progress / target.target * 100)}%`;
  },

  renderGhostHud(g) {
    const panel = $('#ghostHud');
    if (!panel) return;
    const ghost = g && g.friendGhost;
    panel.hidden = !ghost;
    if (!ghost) return;
    $('#ghostName').textContent = ghost.name;
    const ahead = g.player.score > ghost.score;
    $('#ghostTarget').textContent = `TARGET ${ghost.score} · ${ahead ? 'AHEAD — KEEP GOING' : 'CHASE THE GHOST'}`;
  },

  renderRiskHud(g) {
    const panel = $('#riskHud');
    if (!panel) return;
    const risk = g && g.retention && g.retention.activeRisk;
    panel.hidden = !risk;
    if (!risk) return;
    $('#riskTitle').textContent = risk.title;
    const remaining = Number.isFinite(risk.expiresAt) ? ` · ${Math.max(0, Math.ceil(risk.expiresAt - g.elapsed))}s` : '';
    $('#riskDetail').textContent = `${risk.reward}${remaining}`;
  },

  _itemIcon(id, online = false) {
    const concept = !online && window.Artwork && Artwork.effectForItem(id);
    return concept ? concept.src : `assets/powerups/${id}.svg`;
  },

  renderAdventureHud(g) {
    const powers = g.adventure;
    if (!powers) return;
    document.querySelectorAll('.ability-slot').forEach((button, index) => {
      const item = AdventureItem(powers.slots[index]);
      const id = item ? item.id : '';
      if (button.dataset.item === id) return;
      button.dataset.item = id;
      const img = button.querySelector('img');
      img.hidden = !item;
      img.dataset.artFallback = item ? `assets/powerups/${item.id}.svg` : '';
      if (item) img.src = this._itemIcon(item.id, g.online);
      else img.removeAttribute('src');
      button.querySelector('span').textContent = item ? item.short : 'EMPTY';
      button.setAttribute('aria-label', item ? `Use slot ${index + 1}: ${item.name}` : `Skill slot ${index + 1}, empty`);
      button.classList.toggle('filled', !!item);
    });
    const entries = Object.entries(powers.effects).filter(([, effect]) => effect.remaining > 0);
    const signature = entries.map(([id]) => id).sort().join(',');
    const panel = $('#activeEffects');
    if (signature !== this._effectSignature) {
      this._effectSignature = signature;
      panel.innerHTML = entries.map(([id]) => {
        const item = AdventureItem(id);
        const icon = this._itemIcon(id, g.online);
        return item ? `<div class="effect-chip" data-effect="${id}" title="${item.name}"><img src="${icon}" alt="" data-art-fallback="assets/powerups/${id}.svg"><div><b>${item.short}</b><small></small><div class="effect-track"><i style="background:${item.color}"></i></div></div></div>` : '';
      }).join('');
    }
    for (const [id, effect] of entries) {
      const chip = panel.querySelector(`[data-effect="${id}"]`);
      if (!chip) continue;
      chip.querySelector('small').textContent = `${Math.ceil(effect.remaining)}s`;
      chip.querySelector('i').style.width = `${Math.max(0, Math.min(100, effect.remaining / effect.duration * 100))}%`;
    }
    const chest = powers.items.find((item) => item.id === 'chest');
    const hint = $('#chestHint');
    hint.hidden = !chest;
    if (chest) {
      const dx = chest.x - g.player.x, dy = chest.y - g.player.y;
      const arrows = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
      const direction = arrows[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
      hint.textContent = `TREASURE ${direction} - ${Math.round(Math.hypot(dx, dy) / 10) * 10}m - SLOW`;
    }
  },

  openGuide(fromGame) {
    // A repeated open must not forget that this guide paused the match.
    if ($('#modalGuide').classList.contains('show')) return;
    this._guidePaused = !!(fromGame && this.game.running && !this.game.paused);
    if (this._guidePaused) this.game.pause();
    const grid = $('#guideGrid');
    $('#guideCount').textContent = AdventureCatalog.length;
    $('#guideMobileCount').textContent = AdventureCatalog.length;
    $('#guideAnnouncement').textContent = '';
    $('.guide-stage').classList.remove('guide-user-selected');
    grid.innerHTML = AdventureCatalog.map((item) =>
      `<button type="button" class="guide-item" data-guide-item="${escapeHtml(item.id)}" aria-pressed="false"><img src="${this._itemIcon(item.id)}" alt="" data-art-fallback="assets/powerups/${escapeHtml(item.id)}.svg"><span class="guide-item-copy"><strong>${escapeHtml(item.name)}</strong><small>${item.type === 'skill' ? 'STORED SKILL' : 'INSTANT PICKUP'}</small><span class="guide-inline-description">${escapeHtml(item.desc)}</span></span></button>`
    ).join('');
    grid.querySelectorAll('[data-guide-item]').forEach((button) => button.addEventListener('click', () => {
      $('.guide-stage').classList.add('guide-user-selected');
      this.selectGuideItem(button.dataset.guideItem, true);
      // Expansion can make a previously visible card taller on a phone.
      requestAnimationFrame(() => {
        if (button.isConnected && $('#modalGuide').classList.contains('show')) {
          button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });
      AudioSys.select();
    }));
    this.selectGuideItem(AdventureItem('shield') ? 'shield' : AdventureCatalog[0]?.id);
    openModal('modalGuide');
    AudioSys.playVoice('guide_intro');
    // The scroll container has no layout while the modal is hidden.
    grid.scrollTop = 0;
  },

  selectGuideItem(id, announce = false) {
    const item = AdventureItem(id);
    if (!item) return;
    $('#guideGrid').querySelectorAll('[data-guide-item]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.guideItem === item.id));
    });
    $('#guideDetailIcon').src = `assets/powerups/${item.id}.svg`;
    const concept = window.Artwork && Artwork.effectForItem(item.id);
    const detailArt = $('#guideDetailArt');
    detailArt.hidden = !concept;
    if (concept) detailArt.src = concept.src;
    $('#guideDetailName').textContent = item.name;
    $('#guideDetailType').textContent = item.type === 'skill' ? 'SOLO SKILL' : 'INSTANT PICKUP';
    $('#guideDetailDescription').textContent = item.desc;
    if (announce) $('#guideAnnouncement').textContent = `${item.name}. ${item.type === 'skill' ? 'Stored skill.' : 'Instant pickup.'} ${item.desc}`;
    // Narrate user-initiated picks; the programmatic initial selection stays silent.
    if (announce) AudioSys.playVoice(`item_${item.id}`);
  },

  renderSupplies() {
    const gifts = this.save.giftInbox.length;
    $('#supplyGiftNote').textContent = gifts
      ? `${gifts} CHECK-IN GIFT${gifts === 1 ? '' : 'S'} WAITING IN INBOX`
      : 'NO CHECK-IN GIFTS WAITING IN INBOX';
    const slots = $('#supplySlots');
    slots.innerHTML = [0, 1].map((index) => {
      const item = AdventureItem(this.save.supplies[index]);
      const supply = item && AdventureSupplies.find((entry) => entry.id === item.id);
      return item && supply ? `<div class="supply-slot" role="group" aria-label="Starter slot ${index + 1}: ${escapeHtml(item.name)}"><img src="assets/powerups/${escapeHtml(item.id)}.svg" alt=""><span class="supply-slot-copy"><b>${escapeHtml(item.name)}</b><small>NEXT SOLO</small></span><button type="button" data-refund="${index}" aria-label="Refund ${escapeHtml(item.name)} for ${supply.price} coins">REFUND</button></div>` :
        `<div class="supply-slot empty"><span>EMPTY SLOT ${index + 1}</span></div>`;
    }).join('');
    slots.querySelectorAll('[data-refund]').forEach((button) => button.addEventListener('click', () => {
      const index = Number(button.dataset.refund);
      const supply = AdventureSupplies.find((entry) => entry.id === this.save.supplies[index]);
      if (!supply) return;
      const hadFocus = document.activeElement === button;
      const saved = this.commitLocalReward(() => {
        this.save.supplies.splice(index, 1);
        this.save.coins += supply.price;
        return true;
      }, 'Unable to save the supply refund on this device. Please try again.');
      if (!saved) return;
      this.renderSupplies();
      if (hadFocus) [...$('#supplyList').querySelectorAll('[data-buy-supply]')]
        .find((candidate) => candidate.dataset.buySupply === supply.id)?.focus();
      this.toast(`${supply.price} coins refunded`);
    }));
    const full = this.save.supplies.length >= 2;
    const list = $('#supplyList');
    list.innerHTML = AdventureSupplies.map((supply) => {
      const item = AdventureItem(supply.id);
      const label = full ? `${item.name}, ${supply.price} coins, both slots full` :
        `Buy ${item.name} for ${supply.price} coins. ${item.desc}`;
      return `<button class="supply-option" type="button" data-buy-supply="${escapeHtml(item.id)}" aria-label="${escapeHtml(label)}" ${full ? 'disabled' : ''}><img src="assets/powerups/${escapeHtml(item.id)}.svg" alt=""><b>${escapeHtml(item.id.toUpperCase())}</b><small>${full ? 'FULL' : `${supply.price} COINS`}</small></button>`;
    }).join('');
    list.querySelectorAll('[data-buy-supply]').forEach((button) => button.addEventListener('click', () => {
      const supply = AdventureSupplies.find((entry) => entry.id === button.dataset.buySupply);
      if (!supply || this.save.supplies.length >= 2) return;
      if (this.save.coins < supply.price) { AudioSys.hurt(); this.toast('Not enough coins for this supply'); return; }
      const hadFocus = document.activeElement === button;
      const saved = this.commitLocalReward(() => {
        this.save.coins -= supply.price;
        this.save.supplies.push(supply.id);
        return true;
      }, 'Unable to save the supply purchase on this device. Please try again.');
      if (!saved) return;
      this.renderSupplies();
      if (hadFocus) {
        const again = [...$('#supplyList').querySelectorAll('[data-buy-supply]')]
          .find((candidate) => candidate.dataset.buySupply === supply.id && !candidate.disabled);
        (again || $('#supplySlots [data-refund]') || $('#btnSuppliesClose')).focus();
      }
      AudioSys.coin(); this.toast(`${AdventureItem(supply.id).name} ready for your next solo run`);
    }));
  },

  /* KO popup: a short-lived center banner for eliminations and streaks. */
  _koPopup({ streak = 1, name = '', score = 0 } = {}) {
    const el = $('#koPopup');
    if (!el) return;
    $('#koMain').textContent = streak >= 3 ? `${streak}x KO STREAK!` : streak === 2 ? 'DOUBLE KO!' : 'KO!';
    $('#koSub').textContent = `${name}  +${score}`;
    el.hidden = false;
    el.classList.remove('is-on');
    void el.offsetWidth; // restart the pop animation on rapid KOs
    el.classList.add('is-on');
    clearTimeout(this._koTimer);
    this._koTimer = setTimeout(() => {
      el.hidden = true;
      el.classList.remove('is-on');
    }, 1100);
  },

  /* Directional hit flash: point the red edge glow at whatever landed the
     blow (rival, boss) or at the wall the player struck. */
  _hitDirection(reason, source) {
    const el = $('#hitFlash');
    const g = this.game;
    if (!el || !g || !g.player) return;
    let dx = 0;
    let dy = 0;
    if (source) {
      dx = source.x - g.player.x;
      dy = source.y - g.player.y;
    } else if (reason === 'boss' && g.boss && g.boss.alive) {
      dx = g.boss.x - g.player.x;
      dy = g.boss.y - g.player.y;
    } else {
      // Wall: aim at the nearest edge the player ran into.
      const size = (g.world && g.world.size) || 4200;
      const edges = [
        { d: g.player.x, x: -1, y: 0 },
        { d: size - g.player.x, x: 1, y: 0 },
        { d: g.player.y, x: 0, y: -1 },
        { d: size - g.player.y, x: 0, y: 1 },
      ];
      edges.sort((a, b) => a.d - b.d);
      dx = edges[0].x;
      dy = edges[0].y;
    }
    if (!dx && !dy) dy = -1;
    // CSS gradients measure 0deg toward the top; world and screen share axes.
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    el.style.setProperty('--hit-angle', `${angle}deg`);
    el.classList.remove('is-on');
    void el.offsetWidth;
    el.classList.add('is-on');
    if (window.AudioSys) AudioSys.hurt();
  },

  /* Off-screen arrow: track the boss, else the nearest rival, whenever the
     target leaves the visible playfield. */
  _updateOffArrow(g) {
    const arrow = $('#offArrow');
    if (!arrow || !g || !g.player || !g.player.alive) return;
    let target = null;
    if (g.boss && g.boss.alive) {
      target = g.boss;
    } else {
      let best = Infinity;
      for (const snake of g.snakes || []) {
        if (!snake.alive || snake.isPlayer) continue;
        const d = Math.hypot(snake.x - g.player.x, snake.y - g.player.y);
        if (d < best) { best = d; target = snake; }
      }
    }
    const canvas = document.getElementById('canvas');
    if (!target || !canvas) { arrow.hidden = true; return; }
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 40 || h < 40) { arrow.hidden = true; return; }
    const scale = w / (g.view || 1200);
    const sx = (target.x - g.cam.x) * scale + w / 2;
    const sy = (target.y - g.cam.y) * scale + h / 2;
    const margin = 46;
    if (sx >= margin && sx <= w - margin && sy >= margin && sy <= h - margin) {
      arrow.hidden = true;
      return;
    }
    const cx = w / 2;
    const cy = h / 2;
    const dx = sx - cx;
    const dy = sy - cy;
    const tx = dx !== 0 ? (w / 2 - margin) / Math.abs(dx) : Infinity;
    const ty = dy !== 0 ? (h / 2 - margin) / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty, 1);
    const px = rect.left + cx + dx * t;
    const py = rect.top + cy + dy * t;
    const deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    arrow.style.left = `${Math.round(px)}px`;
    arrow.style.top = `${Math.round(py)}px`;
    arrow.style.transform = `translate(-50%, -50%) rotate(${Math.round(deg)}deg)`;
    arrow.hidden = false;
  },

  renderLeaderboard(rows) {
    const previous = this._rankPos || {};
    const next = {};
    rows.forEach((row, i) => { next[row.name] = i; });
    const hadPrevious = Object.keys(previous).length > 0;
    $('#rankList').innerHTML = rows.map((row, i) => {
      const before = previous[row.name];
      const move = hadPrevious && before !== undefined && before !== i
        ? ` data-move="${before > i ? 'up' : 'down'}"` : '';
      return `<div class="row${row.you ? ' you' : ''}"${move}><span>${i + 1}. ${escapeHtml(row.name)}</span><span>${fmtNum(row.score)}</span></div>`;
    }).join('');
    this._rankPos = next;
  },

  toast(msg) {
    const t = $('#toast');
    if (!t._hoverWired) {
      // Reading a long message must not race its timer.
      t._hoverWired = true;
      t.addEventListener('mouseenter', () => clearTimeout(this.toastTimer));
      t.addEventListener('mouseleave', () => {
        if (t.classList.contains('show')) {
          clearTimeout(this.toastTimer);
          this.toastTimer = setTimeout(() => this._hideToast(), this._toastDur || 2200);
        }
      });
    }
    const now = Date.now();
    // A message displaced within 400ms barely got read; replay it once the
    // new one finishes so rapid kill toasts stay readable (one message deep).
    if (t.classList.contains('show') && this._toastShownAt && now - this._toastShownAt < 400) {
      this._pendingToast = this._lastToastMsg;
      this._pendingAt = now;
    }
    clearTimeout(this.toastTimer);
    this._toastShownAt = now;
    this._lastToastMsg = msg;
    t.textContent = msg;
    t.classList.add('show');
    this._toastDur = Math.min(3400, Math.max(2000, 700 + String(msg).length * 40));
    this.toastTimer = setTimeout(() => this._hideToast(), this._toastDur);
  },
  _hideToast() {
    const t = $('#toast');
    t.classList.remove('show');
    const next = this._pendingToast;
    const fresh = this._pendingAt && Date.now() - this._pendingAt < 3500;
    this._pendingToast = null;
    if (next && fresh) setTimeout(() => this.toast(next), 120);
  },

  /* ---------------- Gene evolution ---------------- */
  showUpgrade(fromBoss) {
    // Operate on the active run: solo, classic room or the trusted run.
    $('#upgradeTitle').textContent = 'GENE EVOLUTION';
    const geneDescription = $('#modalUpgrade .upgrade-copy > p');
    if (geneDescription) geneDescription.textContent = 'Pick one upgrade to empower your snake';
    const g = this._activeGame() || this.game;
    const s = g.player;
    const concept = !g.online && window.Artwork ? Artwork.effectByNumber(fromBoss ? 20 : 11) : null;
    const upgradeArt = $('#upgradeArt');
    upgradeArt.hidden = !concept;
    if (concept) upgradeArt.src = concept.src;
    $('#modalUpgrade').classList.remove('build-evolution');
    $('#modalUpgrade').classList.toggle('boss-evolution', !!(fromBoss && concept));
    const levelOf = (u) => (g.geneLevel ? g.geneLevel(u.id)
      : u.id === 'shield' ? s.up.shield : u.id === 'growth' ? 0 : (s.up[u.id] || 0));
    // Pick 3 random upgrades, respecting level caps
    let pool = UPGRADE_POOL.filter((u) => {
      if (u.id === 'growth') return true;
      return levelOf(u) < u.max;
    });
    const picks = [];
    while (picks.length < 3 && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool[idx]);
      pool.splice(idx, 1);
    }

    $('#upgradeCards').innerHTML = picks.map((u, i) => {
      const lvl = u.id === 'growth' ? '' : levelOf(u);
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
        u.apply(g.player);
        // The trusted run sends the pick to the server, which owns the real
        // gene level and may refuse it at the gate.
        if (g.onlineEvolve) g.onlineEvolve(u.id);
        g.evolutions = (g.evolutions || 0) + 1;
        if (window.Quests) Quests.event('evolve', 1);
        Analytics.evolutionPick(u.id);
        closeModal('modalUpgrade');
        if (fromBoss) this.toast(`${u.name} acquired!`);
        g.resume();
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
    const xp = status.blocked ? 0 : status.state.xp;
    const nextTier = LocalSeason.tiers.find((tier) => tier.xp > xp);
    const progress = nextTier
      ? Math.min(100, Math.max(0, xp / nextTier.xp * 100))
      : LocalSeason.tiers.length ? 100 : 0;
    const progressText = status.blocked ? 'Device clock unavailable'
      : nextTier ? `${xp} of ${nextTier.xp} XP toward tier ${nextTier.id}`
        : `All ${LocalSeason.tiers.length} tiers unlocked`;
    $('#seasonProgress').setAttribute('aria-valuenow', String(Math.round(progress)));
    $('#seasonProgress').setAttribute('aria-valuetext', progressText);
    $('#seasonProgress').title = progressText;
    $('#seasonProgressFill').style.width = `${progress}%`;
    $('#seasonEvent').textContent = status.blocked ? 'Check the device clock to resume local rewards.'
      : LocalSeason.isWeekend(now) ? `WEEKEND BONUS ACTIVE - +${GameConfig.economy.weekendSoloCoins} COINS PER SOLO RUN`
        : `WEEKEND BONUS - +${GameConfig.economy.weekendSoloCoins} COINS PER SOLO RUN ON SATURDAY AND SUNDAY UTC`;
    const list = $('#seasonList');
    const focusedTier = list.contains(document.activeElement) ? document.activeElement.dataset.tier : null;
    list.innerHTML = LocalSeason.tiers.map((tier) => {
      const claimed = !status.blocked && status.state.claimed.includes(tier.id);
      const ready = !status.blocked && status.state.xp >= tier.xp;
      return `<div class="season-tier"><div class="season-tier-info"><strong>TIER ${tier.id}</strong><small>${tier.xp} XP &bull; ${tier.reward} COINS</small></div>` +
        `<button class="btn${ready && !claimed ? ' gold' : ''}" data-tier="${tier.id}" ${!ready || claimed ? 'disabled' : ''}>${claimed ? 'CLAIMED' : ready ? `CLAIM +${tier.reward}` : 'LOCKED'}</button></div>`;
    }).join('');
    list.querySelectorAll('[data-tier]').forEach((button) => {
      button.addEventListener('click', () => {
        const reward = this.commitLocalReward(() => {
          const amount = LocalSeason.claim(this.save, Number(button.dataset.tier));
          if (!amount) return 0;
          this.save.coins += amount;
          return amount;
        });
        if (reward > 0) {
          AudioSys.coin();
          Analytics.track('season_claim', { tier: Number(button.dataset.tier), reward });
          this.toast(`Local pass reward +${reward} coins`);
        }
        this.renderSeason();
      });
    });
    if (focusedTier) {
      const next = [...list.querySelectorAll('[data-tier]')].find((button) => button.dataset.tier === focusedTier);
      (next && !next.disabled ? next : $('#btnSeasonClose')).focus({ preventScroll: true });
    }
  },

  /* ---------------- Local check-in, missions and shared daily rules ---------------- */
  _checkinStatus() { return LocalRetention.status(this.save); },

  /* Live countdown to the next 00:00 UTC reset (mission/check-in day). */
  _tickUtcCountdown() {
    const el = $('#utcCountdown');
    if (!el) return;
    const now = Date.now();
    const remaining = Math.max(0, Math.ceil((Math.ceil(now / 86400000) * 86400000 - now) / 1000));
    const hours = String(Math.floor(remaining / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    const text = `NEXT RESET IN ${hours}:${minutes}:${seconds}`;
    if (el.textContent !== text) el.textContent = text;
  },

  renderCheckin() {
    const state = this._checkinStatus();
    const button = $('#btnCheckin');
    // A completed cycle stays visible on its claim day and restarts on the next claim.
    const visibleDay = state.cycleDay === 7 && state.days > 0 ? 0 : state.cycleDay;
    const gift = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M13 33h54v38H13z" fill="#eab788" stroke="#a86f51" stroke-width="4"/><path d="M10 26h60v12H10z" fill="#f9d5a7" stroke="#a86f51" stroke-width="4"/><path d="M36 28v42h9V28z" fill="#d78977"/><path d="M40 27C18 27 17 7 27 8c8 0 12 10 13 19Zm1 0C63 27 64 7 54 8c-8 0-12 10-13 19Z" fill="#edb19c" stroke="#a86f51" stroke-width="4"/></svg>';
    $('#checkinDays').innerHTML = LocalRetention.rewards.map((reward, index) => {
      const day = index + 1;
      const extra = day === 3 ? ', plus Pink Cat or 100 bonus coins if already owned' :
        day === 7 ? ', plus a Giant Mushroom starter gift' : '';
      const special = day === 3 ? '<img src="assets/cute/skin-shop-spotlight-cat.webp" alt="">' :
        day === 7 ? '<img src="assets/powerups/giant.svg" alt="">' : '';
      return `<div class="checkin-day${day <= visibleDay ? ' is-done' : ''}${state.days > 0 && day === state.nextDay ? ' is-next' : ''}" role="listitem" aria-label="Day ${day}: ${reward} coins${extra}${day <= visibleDay ? ', claimed' : ''}"><span class="checkin-gift-art" aria-hidden="true">${gift}${special}</span><b>DAY ${day}</b><small>+${reward}</small>${day <= visibleDay ? '<span class="checkin-tick" aria-hidden="true">&#10003;</span>' : ''}</div>`;
    }).join('');
    if (state.days <= 0) {
      $('#checkinStreak').textContent = state.days === 0 ? `Day ${state.cycleDay} of 7 claimed` : 'Check device clock';
      $('#checkinNote').textContent = state.days === 0 ? 'Come back after 00:00 UTC. Missed days never erase this cycle.' : 'The last claim is in the future.';
      button.textContent = state.days === 0 ? 'CLAIMED' : 'UNAVAILABLE';
      button.disabled = true;
      return;
    }
    $('#checkinStreak').textContent = `Day ${state.nextDay} of 7 reward`;
    const milestone = LocalRetention.streakMilestones[state.nextStreak] || 0;
    $('#checkinNote').textContent = (state.nextDay === 3
      ? state.bonusCoins ? 'Pink Cat already owned: includes 100 bonus coins.' : 'Includes the Pink Cat skin.'
      : state.nextDay === 7 ? 'Includes a Giant Mushroom starter gift.'
        : 'Missed days do not erase progress. One claim per UTC day.')
      + (milestone ? ` Streak milestone at ${state.nextStreak} days: +${milestone} coins.` : '');
    this._tickUtcCountdown();
    button.textContent = `CLAIM +${state.reward}`;
    button.disabled = false;
  },

  claimCheckin() {
    const hadFocus = document.activeElement === $('#btnCheckin');
    const reward = this.commitLocalReward(() => LocalRetention.claim(this.save));
    if (!reward) return;
    this.renderCheckin();
    if (hadFocus) $('[data-mission-tab="today"]').focus({ preventScroll: true });
    AudioSys.coin();
    Analytics.track('checkin_claim', { day: reward.day, coins: reward.coins, streakBonus: reward.streakBonus || 0,
      skin: reward.skin || null, gift: reward.gift || null });
    const extra = reward.skin ? ' and Pink Cat unlocked!' : reward.gift ? ' and a Giant Mushroom gift!' : ' coins';
    const streakNote = reward.streakBonus ? ` (streak milestone +${reward.streakBonus})` : '';
    this.toast(`Daily check-in +${reward.coins}${extra}${streakNote}`);
  },

  renderMissionList(selector, kind) {
    const list = $(selector);
    const focusedId = list.contains(document.activeElement) ? document.activeElement.dataset.id : null;
    const items = Quests.list(kind);
    const blocked = Quests.blocked(kind);
    const icons = { eat: 'assets/cute/tutorial-orb.webp', skill: 'assets/cute/tutorial-skill.webp',
      play: 'assets/cute/world-map-mascot.webp', grow: 'assets/powerups/mushroom.svg',
      score: 'assets/powerups/lucky.svg', ko: 'assets/powerups/fire.svg',
      boss: 'assets/boss/boss-head.png', bossDefeat: 'assets/boss/boss-head.png',
      evolve: 'assets/powerups/evolution.svg', collect: 'assets/powerups/chest.svg' };
    list.innerHTML = items.map((q) => {
      const target = Number.isFinite(q.target) && q.target > 0 ? q.target : 1;
      const progress = Number.isFinite(q.progress) ? Math.max(0, Math.min(q.progress, target)) : 0;
      const pct = Math.min(100, Math.round(progress / target * 100));
      const done = progress >= target;
      const reward = Number.isFinite(q.reward) ? Math.max(0, Math.floor(q.reward)) : 0;
      const state = q.claimed ? 'done' : blocked ? 'blocked' : done ? 'ready' : 'progress';
      const title = String(q.title || 'Mission');
      const action = q.claimed ? 'reward already claimed' : blocked ? 'check device clock' :
        done ? `claim ${reward} coins` : `${reward} coins, not yet complete`;
      const icon = Object.prototype.hasOwnProperty.call(icons, q.type) ? icons[q.type] : 'assets/powerups/lucky.svg';
      return `<div class="quest-row is-${state}"><img class="quest-icon" src="${icon}" alt=""><div class="quest-info"><h3>${escapeHtml(title)}</h3>` +
        `<p>${escapeHtml(String(q.desc || ''))}</p><div class="quest-bar" role="progressbar" aria-label="${escapeHtml(title)} progress" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${progress}"><div class="quest-fill" style="width:${pct}%"></div></div>` +
        `<span class="quest-count">${progress} / ${target}</span></div><span class="quest-reward" aria-hidden="true">+${reward}</span>` +
        `<button class="btn quest-claim${done && !q.claimed && !blocked ? ' gold' : ''}" data-id="${escapeHtml(String(q.id))}" aria-label="${escapeHtml(`${title}: ${action}`)}" ${q.claimed || !done || blocked ? 'disabled' : ''}>` +
        `${q.claimed ? 'DONE' : blocked ? 'CHECK CLOCK' : done ? 'CLAIM' : `<span class="quest-lock-label">IN PROGRESS</span><span class="quest-amount">+${reward}</span>`}</button></div>`;
    }).join('');
    list.querySelectorAll('.quest-claim').forEach((button) => button.addEventListener('click', () => {
      const reward = Quests.claim(button.dataset.id);
      if (reward > 0) {
        this.refreshCoins(); this.refreshStats(); this.refreshHome();
        AudioSys.coin();
        Analytics.track('mission_claim', { period: kind, reward, id: button.dataset.id });
        this.toast(`Mission reward +${reward} coins`);
      } else this.toast('Mission reward could not be saved. Please try again.');
      this.renderQuests();
    }));
    if (focusedId) {
      const next = [...list.querySelectorAll('[data-id]')].find((button) => button.dataset.id === focusedId);
      (next && !next.disabled ? next : $(`[data-mission-tab="${this._missionTab}"]`)).focus({ preventScroll: true });
    }
  },

  renderChallenge() {
    const status = this._syncDailyChallenge();
    const { rule, state, blocked, saveFailed } = status;
    $('#challengeDate').textContent = `${rule.date} UTC`;
    $('#challengeTitle').textContent = rule.title;
    $('#challengeRule').textContent = rule.rule;
    $('#challengeGoal').textContent = rule.objective;
    $('#challengeReward').textContent = `REWARD: ${rule.reward} COINS`;
    const best = blocked ? 0 : Math.min(rule.target, Math.max(0, Math.floor(state.best)));
    const bestText = saveFailed ? 'Unable to save' : blocked ? 'Check device clock' : `Best ${best} / ${rule.target}`;
    $('#challengeBest').textContent = bestText;
    $('#challengeFill').style.width = `${Math.round(best / rule.target * 100)}%`;
    $('#challengeProgress').setAttribute('aria-valuemax', String(rule.target));
    $('#challengeProgress').setAttribute('aria-valuenow', String(best));
    $('#challengeProgress').setAttribute('aria-valuetext', bestText);
    $('#btnChallengeStart').disabled = blocked;
    const claim = $('#btnChallengeClaim');
    claim.disabled = blocked || !state.completed || state.claimed;
    claim.textContent = saveFailed ? 'SAVE FAILED' : blocked ? 'CHECK CLOCK' : state.claimed ? 'CLAIMED' : state.completed ? `CLAIM +${rule.reward}` : 'REWARD LOCKED';
    claim.classList.toggle('gold', !claim.disabled);
    $('.quest-stage').dataset.challengeState = saveFailed ? 'save-failed' : blocked ? 'blocked' : state.claimed ? 'claimed' : state.completed ? 'ready' : 'progress';
    const warning = $('#challengeWarning');
    warning.hidden = !blocked;
    $('#challengeWarningText').textContent = saveFailed ? 'Challenge unavailable: unable to save on this device. Please try again.' :
      blocked ? 'Challenge reward unavailable. Check the device clock.' : '';
    $('#btnChallengeRetry').hidden = !saveFailed;
  },

  claimDailyChallenge() {
    const hadFocus = document.activeElement === $('#btnChallengeClaim');
    const reward = this.commitLocalReward(() => DailyChallenge.claim(this.save));
    if (!reward) return;
    AudioSys.coin();
    Analytics.track('daily_challenge_claim', { reward });
    this.toast(`Daily challenge +${reward} coins`);
    this.renderQuests();
    if (hadFocus) $('[data-mission-tab="challenge"]').focus({ preventScroll: true });
  },

  renderQuests() {
    const tab = ['today', 'weekly', 'challenge'].includes(this._missionTab) ? this._missionTab : 'today';
    const stage = $('.quest-stage');
    stage.classList.toggle('is-today', tab === 'today');
    stage.classList.toggle('is-weekly', tab === 'weekly');
    stage.classList.toggle('is-challenge', tab === 'challenge');
    document.querySelectorAll('[data-mission-tab]').forEach((button) => {
      const selected = button.dataset.missionTab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $('#missionToday').hidden = tab !== 'today';
    $('#missionWeekly').hidden = tab !== 'weekly';
    $('#missionChallenge').hidden = tab !== 'challenge';
    this.renderCheckin();
    this.renderMissionList('#questList', 'daily');
    this.renderMissionList('#weeklyList', 'weekly');
    const start = Quests.state.weekly.start;
    const end = new Date(Date.parse(`${start}T00:00:00Z`) + 6 * 86400000).toISOString().slice(0, 10);
    $('#weeklyDates').textContent = Quests.blocked('weekly') ? 'Check device clock' : `${start} - ${end} UTC`;
    this.renderChallenge();
  },

  /* ---------------- End of match ---------------- */
  showEnd(summary) {
    // A trusted run can end while the pause menu or a bonus evolution dialog
    // is open (the server keeps ticking); the result screen wins.
    closeModal('modalPause');
    closeModal('modalUpgrade');
    closeModal('modalRisk');
    // The pre-death checkpoint is intentionally retained for Continue. The
    // death settlement updates this.save, while the checkpoint keeps its own
    // pre-settlement save so continuing cannot pay that settlement twice.
    this._lastSummary = summary;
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
    const atlasMode = mode === 'solo' && !summary.challenge && !!summary.atlasWorldId && !!window.WorldAtlas;
    const atlasResultWorld = atlasMode ? WorldAtlas.getWorld(summary.atlasWorldId) : null;
    const evolutions = Number.isFinite(summary.evolutions) ? num(summary.evolutions) : null;
    const bossKills = Number.isFinite(summary.bossKills) ? num(summary.bossKills) : null;
    const bossScore = Number.isFinite(summary.bossScore) ? num(summary.bossScore) : null;
    const lootCoins = mode === 'solo' ? num(summary.lootCoins) : 0;
    const bonusXp = mode === 'solo' ? num(summary.bonusXp) : 0;
    const runObjective = mode === 'solo' && !summary.challenge && summary.objective &&
      typeof summary.objective === 'object' ? summary.objective : null;
    const objectiveCoins = runObjective && runObjective.complete ? num(runObjective.reward) : 0;
    const guidedObjective = !!(runObjective && summary.onboarding);
    const stageResult = mode === 'solo' && summary.stageId && window.StageCatalog
      ? StageCatalog.recordRun(s, summary) : null;
    const summaryRegion = REGIONS.find((item) => item.id === summary.region) || REGIONS[0];
    let world = mode === 'solo' && !summary.challenge && window.WorldModes
      ? summary.world && typeof summary.world === 'object' ? summary.world : (() => {
        const mechanic = WorldModes.mechanic(summaryRegion.id);
        return { id: mechanic.id, name: mechanic.name, description: mechanic.description };
      })() : null;
    if (atlasResultWorld) {
      world = { id: atlasResultWorld.id, name: atlasResultWorld.name,
        description: 'Local World Atlas exploration, resources and restoration.' };
    }
    const friendSeed = mode === 'solo' && typeof summary.friendSeed === 'string' && summary.friendSeed
      ? summary.friendSeed : '';
    const shareSeed = atlasMode ? '' : (mode === 'solo' && !summary.challenge && typeof summary.runSeed === 'string'
      ? summary.runSeed : friendSeed);
    const baseCoins = Math.max(E.coinMin, Math.floor(score / E.coinDivisor));
    const geneCoins = (evolutions || 0) * E.evolutionCoins;
    const bossCoins = (bossKills || 0) * E.bossCoins;
    const now = Date.now();
    const onboardingResult = mode === 'solo' && !summary.challenge && window.Onboarding
      ? Onboarding.recordRun(s, summary, now) : null;
    if (onboardingResult) {
      Analytics.track('onboarding_run_complete', {
        step: onboardingResult.step, runs: onboardingResult.step,
        completed: onboardingResult.completed, goalComplete: onboardingResult.goalComplete,
        retry: onboardingResult.retry,
      });
      if (onboardingResult.retry) Analytics.track('onboarding_retry_shown', { step: onboardingResult.step });
      if (onboardingResult.completed) Analytics.track('onboarding_complete', { runs: onboardingResult.step });
    }
    const pass = LocalSeason.addXp(s, score, now, bonusXp);
    const playerXp = LocalProgress.addRun(s, score, bossKills || 0);
    const challengeResult = mode === 'solo' && summary.challenge
      ? DailyChallenge.record(s, summary.challenge, summary, now) : null;
    if (challengeResult) Analytics.track('daily_challenge_finish', {
      challenge: summary.challenge.id, completed: challengeResult.completed, expired: challengeResult.expired,
    });
    let explorationResult = null;
    let explorationCoins = 0;
    let atlasOldBest = 0;
    const atlasExploration = atlasMode && summary.exploration && summary.exploration.atlas;
    if (atlasMode) {
      if (!s.worldAtlas) s.worldAtlas = WorldAtlas.emptyState();
      s.worldAtlas = WorldAtlas.normalizeState(s.worldAtlas);
      atlasOldBest = s.worldAtlas.best;
      s.worldAtlas.best = Math.max(s.worldAtlas.best, score);
    }
    if (atlasExploration) {
      explorationResult = WorldAtlas.recordRun(s.worldAtlas.exploration, summary.exploration);
      s.worldAtlas.exploration = explorationResult.state;
      explorationCoins = explorationResult.completed.reduce((sum, id) => {
        const level = WorldAtlas.getLevel(id);
        return sum + (level ? num(level.reward) : 0);
      }, 0);
    } else if (mode === 'solo' && !summary.challenge && summary.exploration && window.WorldExploration) {
      explorationResult = WorldExploration.recordRun(s.exploration, summary.exploration);
      s.exploration = explorationResult.state;
      explorationCoins = explorationResult.completed.reduce((sum, id) => {
        const level = WorldExploration.getLevel(id);
        return sum + (level ? num(level.reward) : 0);
      }, 0);
    }
    const weekendCoins = !pass.blocked && mode === 'solo' && LocalSeason.isWeekend(now) ? E.weekendSoloCoins : 0;
    const finishCoins = baseCoins + geneCoins + bossCoins + weekendCoins + objectiveCoins + explorationCoins;
    const reward = finishCoins + lootCoins;
    const oldBest = s.best;
    if (!atlasMode) s.best = Math.max(oldBest, score);
    // Loot coins were already persisted at pickup; never pay them twice.
    s.coins += finishCoins;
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
      date: new Date(now).toISOString(), mode: challengeResult ? 'challenge' : mode, region: region.id, score, kills, time,
      length, peakLength, placement, population, evolutions, bossKills, reward,
      stageId: summary.stageId || null,
      ...(summary.atlasWorldId ? { atlasWorldId: summary.atlasWorldId } : {}),
      lootCoins, bonusXp, weekendCoins, explorationCoins, objective: runObjective, comboBest: num(summary.comboBest),
      passXp: pass.gain, playerXp,
      challenge: challengeResult ? summary.challenge : null,
    });
    s.history = s.history.slice(0, 20);
    if (mode === 'solo' && !summary.challenge) {
      const goalTitle = runObjective && runObjective.title || (summary.stageId && StageCatalog.getStage(summary.stageId)?.name) || region.name;
      s.lastGoal = {
        title: goalTitle,
        description: runObjective ? `Continue ${goalTitle}: ${num(runObjective.progress)} / ${num(runObjective.target)}.`
          : `Continue your Solo goal in ${region.name}.`,
        progress: runObjective ? `${num(runObjective.progress)} / ${num(runObjective.target)}` : 'NEXT SOLO RUN',
        regionId: region.id,
        stageId: summary.stageId || null,
        levelId: summary.exploration && summary.exploration.levelId || null,
      };
    }
    this.persist();
    if (stageResult && stageResult.newlyCompleted) {
      const next = StageCatalog.STAGES.find((stage) => stage.number === stageResult.stage.number + 1);
      this.toast(next ? `STAGE ${stageResult.stage.number} COMPLETE! ${next.name} unlocked.` :
        `STAGE ${stageResult.stage.number} COMPLETE! Atlas mastered.`);
    }
    // Best-effort leaderboard submission (feature-gated). The server replays
    // the run's recorded input trace and rejects summaries the trace cannot
    // earn, so a fabricated score never reaches the daily board.
    if (mode === 'solo' && summary.trace && !summary.atlasWorldId && !summary.openWorld && window.CloudSync) {
      CloudSync.submitScore({
        score,
        durationMs: Math.max(0, Math.round(((time || 0) + 1) * 1000)),
        evolutions: evolutions || 0,
        bossKills: bossKills || 0,
        kills,
        trace: summary.trace,
      }, 'solo');
    }
    // A saved online result must neither hold a room slot nor be paid again
    // after a reload. Play Again retains the room code, not the old token.
    if (mode === 'online') NetClient.disconnect();

    const placeLabel = placement && population ? `#${placement} / ${population}` : 'N/A';
    const geneLabel = evolutions === null ? 'N/A' : String(evolutions);
    const bossLabel = bossKills === null ? 'N/A' : String(bossKills);
    const isRecord = atlasMode ? score > atlasOldBest && score > 0 : score > oldBest && score > 0;
    $('#endTitle').textContent = isRecord ? 'NEW PERSONAL BEST!' : 'RUN COMPLETE';
    $('#endMode').textContent = mode === 'online' ? 'ONLINE ROOM' : atlasMode ? 'WORLD ATLAS · SOLO'
      : summary.openWorld && summary.openWorld.worldId === 'candy-meadow-3d' ? 'CANDY MEADOW · 3D ADVENTURE'
      : summary.openWorld ? 'CANDY MEADOW · OPEN WORLD' : challengeResult ? 'DAILY CHALLENGE'
        : this._currentTrialSkin ? 'SOLO - SKIN TRIAL' : 'SOLO ARENA';
    // Count-up: the results score rolls from zero to its final value.
    const scoreEl = $('#endScore');
    if (this._scoreAnim) cancelAnimationFrame(this._scoreAnim);
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || score <= 0) {
      scoreEl.textContent = fmtNum(score);
      this._scoreAnim = 0;
    } else {
      const startedAt = performance.now();
      const duration = 750;
      const tickScore = (now) => {
        const t = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - (1 - t) ** 3;
        scoreEl.textContent = fmtNum(Math.round(score * eased));
        if (t < 1) {
          this._scoreAnim = requestAnimationFrame(tickScore);
        } else {
          scoreEl.textContent = fmtNum(score);
          this._scoreAnim = 0;
        }
      };
      scoreEl.textContent = fmtNum(0);
      this._scoreAnim = requestAnimationFrame(tickScore);
    }
    const reasonLabels = {
      wall: 'ENDED BY: THE WALL', body: 'ENDED BY: A SNAKE BODY',
      'head-on': 'ENDED BY: HEAD-ON COLLISION', boss: 'ENDED BY: THE BOSS',
    };
    const endedBy = summary.killerName ? `ENDED BY: ${summary.killerName}`
      : reasonLabels[summary.reason] || '';
    const reasonEl = $('#endReason');
    if (reasonEl) { reasonEl.textContent = endedBy; reasonEl.hidden = !endedBy; }
    const worldEl = $('#endWorld');
    if (worldEl) {
      let worldText = '';
      if (world) {
        worldText = `${world.name || 'WORLD'}: ${world.description || 'A new world mechanic is active.'}`;
        if (runObjective) {
          worldText += ` ${runObjective.title || 'Run goal'}: ${runObjective.complete
            ? `COMPLETE (+${objectiveCoins} coins)` : `${num(runObjective.progress)} / ${num(runObjective.target)} — try again for the reward`}.`;
        }
        if (Array.isArray(summary.worldEvents) && summary.worldEvents.length) {
          worldText += ` Last event: ${summary.worldEvents[summary.worldEvents.length - 1].title}.`;
        }
        if (shareSeed) worldText += ` ${friendSeed ? 'Friend seed' : 'Map seed'}: ${shareSeed}.`;
        if (!atlasMode) {
          const regionIndex = REGIONS.findIndex((item) => item.id === region.id);
          const nextRegion = regionIndex >= 0 ? REGIONS[regionIndex + 1] : null;
          if (nextRegion && window.WorldModes) {
            const nextMechanic = WorldModes.mechanic(nextRegion.id);
            worldText += ` Next world: ${nextRegion.name} — ${nextMechanic.name}: ${nextMechanic.description}`;
          }
        }
      }
      const runExploration = summary.exploration && typeof summary.exploration === 'object' ? summary.exploration : null;
      if (runExploration && (runExploration.visited.length || runExploration.completed.length || runExploration.chests.length)) {
        const atlasResult = runExploration.atlas && window.WorldAtlas;
        const level = runExploration.levelId && (atlasResult ? WorldAtlas.getLevel(runExploration.levelId)
          : window.WorldExploration ? WorldExploration.getLevel(runExploration.levelId) : null);
        worldText += ` Exploration: ${runExploration.visited.length} region${runExploration.visited.length === 1 ? '' : 's'}, ` +
          `${runExploration.chests.length} chest${runExploration.chests.length === 1 ? '' : 's'}, ` +
          `${runExploration.completed.length} level${runExploration.completed.length === 1 ? '' : 's'} complete` +
          (level && runExploration.completed.includes(level.id) ? ` — ${level.name} complete.` : '.');
      }
      if (summary.friendGhost) {
        worldText += ` Friend ghost ${summary.friendGhost.name}: target ${summary.friendGhost.score}; ` +
          `${summary.ghostBeaten ? 'challenge beaten!' : 'challenge not beaten yet.'}`;
      }
      worldEl.textContent = worldText;
      worldEl.hidden = !worldText;
    }
    const restartButton = $('#btnRestart');
    if (restartButton) restartButton.textContent = world && runObjective && !runObjective.complete
      ? 'RETRY THIS WORLD' : 'PLAY AGAIN';
    const canContinue = mode === 'solo' && !summary.challenge && !!this._checkpointRecord;
    $('#btnContinue').hidden = !canContinue;
    const atlasBaseButton = $('#btnAtlasBaseEnd');
    if (atlasBaseButton) atlasBaseButton.hidden = !summary.atlasWorldId;
    $('#btnGhostShare').hidden = mode !== 'solo' || !!summary.challenge ||
      !Array.isArray(summary.ghostPath) || !summary.ghostPath.length;
    if (canContinue) {
      $('#btnContinue').textContent = `CONTINUE · ${Math.floor(summary.elapsed)}s`;
      $('#btnContinue').title = 'Restore the device checkpoint and continue this run';
    }
    const stat = (label, value) => `<div class="result-stat"><b>${value}</b><small>${label}</small></div>`;
    $('#endStats').innerHTML =
      stat(mode === 'online' ? 'ROOM PLACE' : 'ARENA PLACE', placeLabel) +
      stat('KOs', kills) + stat('PEAK LENGTH', peakLength === null ? 'N/A' : peakLength) +
      stat('SURVIVED', time === null ? 'N/A' : time < 1 ? '<1s' : `${time}s`) + stat('FINAL LENGTH', length) +
      stat(evolutions === 1 ? 'GENE CHOSEN' : 'GENES CHOSEN', geneLabel) + stat('BOSSES DEFEATED', bossLabel) +
      (mode === 'solo' ? stat('BOSS PROGRESS', `${Math.min(score, region.bossAt)} / ${region.bossAt}`) : '') +
      stat('PERSONAL BEST', (summary.atlasWorldId && s.worldAtlas ? s.worldAtlas.best : s.best).toLocaleString('en-US')) +
      `<div class="result-reward"><b>+${reward} COINS</b> &nbsp; ` +
      (mode === 'online' ? `Run ${baseCoins} (genes and bosses unavailable)` : `Run ${baseCoins} + genes ${geneCoins} + boss ${bossCoins}`) +
      (objectiveCoins ? ` + goal ${objectiveCoins}` : '') +
      (explorationCoins ? ` + levels ${explorationCoins}` : '') +
      (weekendCoins ? ` + weekend ${weekendCoins}` : '') +
      (lootCoins ? ` + found ${lootCoins} (already banked)` : '') +
      (bossScore ? `<br>Boss score bonus: +${bossScore} (included above)` : '') +
      (pass.blocked ? '<br>Local pass unavailable: check device clock.' : `<br>Local practice pass: +${pass.gain} XP${bonusXp ? ` (includes ${bonusXp} crystal XP)` : ''}`) +
      `<br>Local player level: +${playerXp} XP` +
      (runObjective ? `<br>${escapeHtml(runObjective.title || 'Run Goal')}: ${runObjective.complete ? guidedObjective ? 'COMPLETE' : `COMPLETE (+${objectiveCoins} coins)` : `${num(runObjective.progress)} / ${num(runObjective.target)}`}` : '') +
      (num(summary.comboBest) >= 3 ? `<br>Best food combo: x${num(summary.comboBest)}` : '') +
      (challengeResult ? challengeResult.expired ? '<br>Challenge expired at the UTC reset.' :
        challengeResult.claimed ? '<br>Challenge reward already claimed. You can play again.' :
          challengeResult.completed ? '<br>Challenge complete! Claim in Daily Challenge.' :
            `<br>${escapeHtml(challengeResult.title)}: ${challengeResult.progress} / ${challengeResult.target}. Try again before UTC reset.` : '') +
      (mode === 'online' ? '<br>Placement is for this room, not a global ranking.' :
        this._currentTrialSkin ? '<br>Trial appearance is not permanently unlocked.' : '') + '</div>';
    $('#endUnlock').textContent = unlocked.length
      ? `New arena unlocked: ${unlocked.map((r) => r.name).join(', ')}!` : '';
    $('#shareResult').textContent = '';
    $('#onboardingHud').hidden = true;
    this.renderNextGoal(summary);
    this._lastShareText = `I scored ${score} in SNAKE: Evolution Adventure (${mode === 'online' ? 'online room' : 'solo adventure'}).` +
      (placement && population ? ` Placement #${placement} of ${population}.` : '') +
      ` ${kills} KOs${peakLength === null ? '' : `, peak length ${peakLength}`}.` +
      (shareSeed ? ` Map seed: ${shareSeed}.` : '');
    const shareUrl = new URL(location.href);
    shareUrl.search = ''; shareUrl.hash = '';
    const friendUrl = new URL(shareUrl.toString());
    if (shareSeed) {
      friendUrl.searchParams.set('friend', '1');
      friendUrl.searchParams.set('seed', shareSeed);
      friendUrl.searchParams.set('world', summary.region || region.id);
    }
    this._lastShareUrl = shareUrl.toString();
    this._lastFriendShareUrl = shareSeed ? friendUrl.toString() : '';
    this._lastFriendShareText = this._lastFriendShareUrl
      ? `${this._lastShareText} Friend map: ${this._lastFriendShareUrl}` : '';
    this._lastGhostShareUrl = '';
    this._lastGhostShareText = '';
    if (mode === 'solo' && !summary.challenge && !atlasMode && Array.isArray(summary.ghostPath) && summary.ghostPath.length &&
        window.RetentionSession) {
      // Share the current player's replay, not the incoming friend's target.
      // Deliberately omit `seed`: a ghost is a read-only overlay, never a
      // shared-seed gameplay modifier.
      const ghost = RetentionSession.makeGhost({
        ...summary, runSeed: summary.runSeed, time: time || 0,
        ghostPath: summary.ghostPath, skin: summary.skin,
      }, 'You');
      RetentionSession.saveGhost(ghost);
      const encoded = RetentionSession.encodeGhost(ghost);
      if (encoded) {
        const ghostUrl = new URL(shareUrl.toString());
        ghostUrl.searchParams.set('friend', '1');
        ghostUrl.searchParams.set('ghost', encoded);
        this._lastGhostShareUrl = ghostUrl.toString();
        this._lastGhostShareText = `I scored ${score} in SNAKE: Evolution Adventure. Ghost challenge: ${this._lastGhostShareUrl}`;
      }
    }
    $('#btnGhostShare').hidden = !this._lastGhostShareUrl;
    const friendShareButton = $('#btnFriendShare');
    if (friendShareButton) friendShareButton.hidden = !this._lastFriendShareUrl;
    if (unlocked.length) { AudioSys.coin(); this._confetti(); }
    AudioSys.playMusic('menu');
    if (onboardingResult && onboardingResult.retry) {
      this._showRookie('retry', onboardingResult.step, summary);
    } else {
      openModal('modalEnd');
      $('#modalEnd .result-dialog').scrollTop = 0;
      this.updateResultScrollHint();
      $('#modalEnd').focus({ preventScroll: true });
    }
  },

  renderOnboardingHud(g) {
    const panel = $('#onboardingHud');
    if (!panel) return;
    const context = g && g.onboarding;
    if (!context || g.challenge || !g.running || !window.Onboarding) {
      panel.hidden = true;
      return;
    }
    const step = Onboarding.STEPS[Number(context.step) - 1];
    if (!step) { panel.hidden = true; return; }
    const objective = g.runObjective;
    panel.hidden = false;
    $('#onboardingStep').textContent = `ROOKIE RUN ${context.step} / ${Onboarding.TOTAL_RUNS}`;
    $('#onboardingTitle').textContent = step.title;
    const progress = objective ? Math.max(0, Math.min(step.target, Number(objective.progress) || 0)) : 0;
    $('#onboardingProgress').textContent = objective
      ? `${progress} / ${step.target} - ${step.description}` : step.description;
    const track = $('#onboardingTrack');
    track.hidden = !objective;
    track.setAttribute('aria-valuemax', String(step.target));
    track.setAttribute('aria-valuenow', String(progress));
    $('#onboardingBar').style.width = `${step.target ? progress / step.target * 100 : 0}%`;
  },

  renderNextGoal(summary) {
    const panel = $('#nextGoal');
    if (!panel) return;
    if (!window.NextGoal) { panel.hidden = true; this._nextGoal = null; return; }
    const goal = NextGoal.next(this.save, summary, Date.now());
    this._nextGoal = goal;
    panel.hidden = !goal;
    if (!goal) return;
    $('#nextGoalTitle').textContent = goal.title;
    $('#nextGoalText').textContent = goal.description;
    $('#nextGoalProgress').textContent = goal.progress;
    $('#btnNextGoal').textContent = goal.actionLabel;
    Analytics.track('next_goal_shown', { id: goal.id, kind: goal.kind, action: goal.action });
  },

  openNextGoal() {
    const goal = this._nextGoal;
    if (!goal) return;
    Analytics.track('next_goal_open', { id: goal.id, kind: goal.kind, action: goal.action });
    closeModal('modalEnd');
    this._leaveMatch();
    if (goal.action === 'play') {
      this._lastMode = 'solo';
      this._pendingTrialSkin = null;
      Analytics.track('result_replay', { source: 'next_goal', nextGoal: goal.id });
      Analytics.track('next_goal_play', { id: goal.id });
      this._launchSolo(null, false, true);
      return;
    }
    // A result opened over the arena must not leave a stopped game canvas
    // behind the missions/pass dialog. Return to the same home destination as
    // the ordinary result buttons before opening the existing local system.
    this.showPage('home');
    if (goal.action === 'season') {
      this.renderSeason();
      openModal('modalSeason');
      return;
    }
    this._missionTab = goal.tab || (goal.kind === 'weekly' ? 'weekly' : goal.kind === 'challenge' ? 'challenge' : 'today');
    this.renderQuests();
    openModal('modalQuests');
  },

  showReturnerGift(gift) {
    if (!gift) return;
    const names = gift.items.map((id) => {
      const item = AdventureItem(id);
      return item ? item.name : id;
    });
    $('#returnerMessage').textContent = `Your welcome-back gift includes ${gift.coins} coins and ${names.join(', ')}. ` +
      'Try the skills in your next solo run, then use the existing missions or Local Practice Pass to keep exploring.';
    $('#returnerItems').innerHTML = gift.items.map((id) => {
      const item = AdventureItem(id);
      const name = item ? item.name : id;
      return `<div class="returner-item"><img src="assets/powerups/${escapeHtml(id)}.svg" alt=""><span><b>${escapeHtml(name)}</b><small>STARTER SKILL - NEXT SOLO RUN</small></span></div>`;
    }).join('');
    openModal('modalReturner');
  },

  openReturnerDestination(destination) {
    Analytics.track('returner_gift_action', { destination });
    closeModal('modalReturner');
    if (destination === 'supplies') {
      this.renderSupplies();
      openModal('modalSupplies');
    } else if (destination === 'season') {
      this.renderSeason();
      openModal('modalSeason');
    } else {
      this._missionTab = 'today';
      this.renderQuests();
      openModal('modalQuests');
    }
  },

  skipOnboarding() {
    const before = JSON.stringify(this.save);
    if (!Onboarding.skip(this.save)) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch (e) {
      this.save = JSON.parse(before);
      Quests.rebind(this.save);
      this.toast('Unable to save rookie guide progress on this device. Please try again.');
      return;
    }
    if (this.game) {
      this.game.onboarding = null;
      if (this.game.runObjective && this.game.runObjective.guided) this.game.runObjective = null;
    }
    $('#onboardingHud').hidden = true;
    Analytics.track('onboarding_skipped', {});
    this.toast('Rookie path skipped. The basic guide is available in Settings.');
  },

  updateResultScrollHint() {
    $('#endScrollHint').hidden = true;
    requestAnimationFrame(() => {
      const card = $('#modalEnd .result-dialog');
      $('#endScrollHint').hidden = !$('#modalEnd').classList.contains('show') || card.scrollHeight <= card.clientHeight + 1;
    });
  },

  async shareResult() {
    if (!this._lastShareText) return;
    const message = this._lastShareText;
    const url = this._lastShareUrl || `${location.origin}${location.pathname}`;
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
        this.updateResultScrollHint();
        return;
      } catch (error) { /* Show selectable text instead. */ }
    }
    $('#shareResult').textContent = `${message} ${url}`;
    $('#shareResult').style.userSelect = 'text';
    this.updateResultScrollHint();
  },

  async shareFriendSeed() {
    const url = this._lastFriendShareUrl;
    if (!url) return;
    const message = this._lastFriendShareText || url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(message);
        $('#shareResult').textContent = 'Friend map and score copied to clipboard.';
        this.updateResultScrollHint();
        return;
      } catch (error) { /* Show a selectable link instead. */ }
    }
    $('#shareResult').textContent = message;
    $('#shareResult').style.userSelect = 'text';
    this.updateResultScrollHint();
  },

  async shareGhost() {
    const url = this._lastGhostShareUrl;
    if (!url) return;
    const message = this._lastGhostShareText || url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(message);
        $('#shareResult').textContent = 'Ghost challenge copied to clipboard.';
        this.updateResultScrollHint();
        return;
      } catch (error) { /* Show a selectable link instead. */ }
    }
    $('#shareResult').textContent = message;
    $('#shareResult').style.userSelect = 'text';
    this.updateResultScrollHint();
  },

  /* ---------------- Regions ---------------- */
  renderRegions() {
    const grid = $('#regionGrid');
    const focusedRegion = grid.contains(document.activeElement) ? document.activeElement.dataset.region : null;
    const legacyArtwork = {
      meadow: 'meadow', 'neon-city': 'candy', desert: 'coral', factory: 'forest', abyss: 'sky',
    };
    const best = this.save.best.toLocaleString('en-US');
    const current = REGIONS.find((region) => region.id === this.save.region) || REGIONS[0];
    $('#worldBest').textContent = best;
    $('#worldCurrentName').textContent = current.name.toUpperCase();
    $('#worldCurrentInfo').textContent = this.save.best < current.unlockAt
      ? `NEED BEST ${current.unlockAt.toLocaleString('en-US')}`
      : current.unlockAt ? `UNLOCKED AT BEST ${current.unlockAt.toLocaleString('en-US')}` : 'OPEN FROM THE START';
    const lock = `<svg class="world-lock" viewBox="0 0 48 58" aria-hidden="true"><path d="M12 25v-7C12 8 17 3 24 3s12 5 12 15v7h-7v-7c0-5-2-7-5-7s-5 2-5 7v7Z"/><rect x="5" y="22" width="38" height="32" rx="7"/><circle cx="24" cy="35" r="4"/><path d="m24 38-2 7h4Z"/></svg>`;
    grid.innerHTML = REGIONS.map((r) => {
      const unlocked = this.save.best >= r.unlockAt;
      const selected = this.save.region === r.id;
      const threshold = r.unlockAt.toLocaleString('en-US');
      const status = selected ? 'SELECTED' : unlocked ? 'UNLOCKED' : `NEED BEST ${threshold}`;
      const accessibleStatus = unlocked ? 'World unlocked' : `Best ${best} / ${threshold}`;
      const legacyImage = r.id === 'meadow' && selected ? 'meadow-selected' : legacyArtwork[r.id];
      const legacySrc = `assets/cute/world-map-${legacyImage}.webp`;
      const map = window.Artwork ? Artwork.regionMap(r.id) : null;
      const imageSrc = map ? map.src : legacySrc;
      const fallbackSrc = map && map.fallbackSrc ? map.fallbackSrc : legacySrc;
      return `<article class="tile${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}" data-world="${r.id}"${map ? ` data-map-id="${map.id}"` : ''}>
        <div class="region-art${map ? ' concept-region-art' : ''}"><img class="thumb" src="${imageSrc}" alt="" title="${map ? map.name : ''}" data-art-fallback="${fallbackSrc}">${unlocked ? '' : lock}</div>
        <div class="region-details"><div class="region-caption"><h3>${r.name}</h3>
          <p class="region-unlock"><span aria-hidden="true">${status}</span><span class="world-sr-only">${accessibleStatus}</span></p></div>
          <button type="button" class="btn world-select" data-region="${r.id}" aria-label="${selected ? 'Selected' : unlocked ? 'Select' : 'Locked'}: ${r.name}${unlocked ? '' : `, best score ${threshold} required`}" aria-pressed="${selected}" ${unlocked ? '' : 'disabled'}>${selected ? 'SELECTED' : unlocked ? 'SELECT' : 'LOCKED'}</button>
        </div>
      </article>`;
    }).join('');
    grid.querySelectorAll('[data-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const region = REGIONS.find((r) => r.id === btn.dataset.region);
        if (!region || this.save.best < region.unlockAt) return;
        const saved = this.commitLocalReward(() => {
          this.save.region = region.id;
          return true;
        }, 'Unable to save the world on this device. Please try again.');
        if (!saved) return;
        Analytics.regionSelect(region.id);
        this.renderRegions();
      });
    });
    if (focusedRegion) grid.querySelector(`[data-region="${focusedRegion}"]`)?.focus({ preventScroll: true });
  },

  /* ---------------- Shop ---------------- */
  renderSkins() {
    const skins = Sprites.skinDefs;
    // The reference shop features Pink Cat while the starter Blue Snake stays
    // equipped. A returning player with another equipped skin sees that skin.
    if (!skins.some((skin) => skin.id === this._previewSkin)) {
      this._previewSkin = this.save.skin === 'blue-snake' && skins.some((skin) => skin.id === 'pink-cat')
        ? 'pink-cat' : this.save.skin;
    }
    const selected = skins.find((skin) => skin.id === this._previewSkin) || skins[0];
    const owned = this.save.bought.includes(selected.id);
    const equipped = this.save.skin === selected.id;
    $('#skinName').textContent = selected.name;
    $('#skinDescription').textContent = selected.description;
    $('#skinEffect').textContent = 'COSMETIC ONLY';
    $('#skinEffect').title = `${selected.effect}; cosmetic only`;
    $('#skinRarity').textContent = selected.rarity.toUpperCase();
    $('#skinRarity').dataset.rarity = selected.rarity;
    $('#skinCount').textContent = `${skins.filter((sk) => this.save.bought.includes(sk.id)).length} / ${skins.length} OWNED`;
    const art = $('#skinIllustration');
    const isFullPortrait = selected.id === 'pink-cat' || selected.id === 'blue-snake';
    art.src = selected.id === 'pink-cat' ? 'assets/cute/skin-shop-spotlight-cat.webp'
      : selected.id === 'blue-snake' ? 'assets/cute/home-mascot.webp'
        : `assets/cute/skin-shop-portrait-${selected.id}.webp`;
    art.classList.toggle('is-card-portrait', !isFullPortrait);
    art.dataset.skin = selected.id;
    const action = $('#skinAction');
    action.dataset.state = equipped ? 'equipped' : owned ? 'owned' : 'buy';
    action.innerHTML = equipped ? 'EQUIPPED' : owned ? 'USE SKIN'
      : `BUY <span class="shop-buy-for">FOR </span><span class="coin-icon" aria-hidden="true"></span><span>${selected.price.toLocaleString('en-US')}</span>`;
    action.setAttribute('aria-label', equipped ? `${selected.name} is equipped`
      : owned ? `Equip ${selected.name}` : `Buy and equip ${selected.name} for ${selected.price} coins`);
    action.disabled = equipped;
    const trial = $('#skinTry');
    trial.disabled = owned;
    trial.textContent = owned ? 'OWNED' : 'TRY IN SOLO';
    $('#skinPreview').setAttribute('aria-label', `In-game preview: ${selected.name}`);
    const expanded = $('#skinPreviewToggle').getAttribute('aria-expanded') === 'true';
    $('#skinPreviewToggle').setAttribute('aria-label', `${expanded ? 'Shrink' : 'Enlarge'} in-game preview of ${selected.name}`);
    Sprites.drawPreview($('#skinPreview'), selected.id);

    const grid = $('#skinGrid');
    const board = $('#page-shop .shop-layout');
    const scrollTop = board.scrollTop;
    const focusedSkin = grid.contains(document.activeElement) ? document.activeElement.dataset.previewSkin : null;
    const shortNames = {
      'blue-snake': 'BLUE', 'pink-cat': 'CAT', tiger: 'TIGER', 'snow-fox': 'FOX',
      'shadow-lynx': 'SHADOW LYNX', 'emerald-viper': 'VIPER', 'golden-king': 'KING',
      'crimson-shark': 'SHARK', 'frost-dragon': 'DRAGON', 'galaxy-worm': 'GALAXY',
      'lava-serpent': 'LAVA', 'aurora-phoenix': 'AURORA PHOENIX',
    };
    grid.innerHTML = skins.map((sk) => {
      const hasSkin = this.save.bought.includes(sk.id);
      const isEquipped = this.save.skin === sk.id;
      const isSelected = selected.id === sk.id;
      const label = isEquipped ? 'equipped' : hasSkin ? 'owned' : `${sk.price} coins`;
        const badge = isEquipped ? (sk.id === 'blue-snake' ? 'IN USE' : 'EQUIPPED')
          : isSelected ? (hasSkin ? 'OWNED' : 'PREVIEW') : (sk.id === 'blue-snake' ? 'OWNED' : '');
      return `<button type="button" class="skin-card${isSelected ? ' is-preview' : ''}${hasSkin ? ' is-owned' : ''}${isEquipped ? ' is-equipped' : ''}" data-preview-skin="${sk.id}" aria-pressed="${isSelected}" aria-label="${sk.name}, ${sk.rarity}, ${label}${isSelected ? ', selected for preview' : ''}">
        ${badge ? `<span class="skin-badge" aria-hidden="true">${badge}</span>` : ''}
        <span class="skin-art"><img src="assets/cute/skin-shop-card-${sk.id}.webp" alt=""></span>
        <strong><span class="skin-short">${shortNames[sk.id] || sk.name}</span><span class="skin-full">${sk.name}</span></strong>
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-preview-skin]').forEach((button) => {
      button.addEventListener('click', () => {
        this._previewSkin = button.dataset.previewSkin;
        this.renderSkins();
      });
    });
    board.scrollTop = scrollTop;
    if (focusedSkin) grid.querySelector(`[data-preview-skin="${focusedSkin}"]`)?.focus({ preventScroll: true });
  },

  useOrBuySkin() {
    const skin = Sprites.skinDefs.find((sk) => sk.id === this._previewSkin);
    if (!skin || this.save.skin === skin.id) return;
    const buying = !this.save.bought.includes(skin.id);
    if (buying && this.save.coins < skin.price) {
      AudioSys.hurt();
      const action = $('#skinAction');
      if (action) {
        action.classList.remove('shake');
        void action.offsetWidth;
        action.classList.add('shake');
      }
      this.toast(`Not enough coins for this skin (need ${fmtNum(skin.price - this.save.coins)} more)`);
      return;
    }
    const finishBuy = () => {
      const saved = this.commitLocalReward(() => {
        if (buying) {
          this.save.coins -= skin.price;
          this.save.bought.push(skin.id);
        }
        this.save.skin = skin.id;
        return true;
      }, 'Unable to save the skin on this device. Please try again.');
      if (!saved) return;
      if (buying) {
        AudioSys.coin();
        Analytics.skinBuy(skin.id, skin.price);
      }
      // The action becomes disabled once equipped; keep keyboard focus on a
      // meaningful, still-operable control instead of dropping it on the body.
      const actionHadFocus = document.activeElement === $('#skinAction');
      this.renderSkins();
      if (actionHadFocus) $(`#skinGrid [data-preview-skin="${skin.id}"]`)?.focus({ preventScroll: true });
      this.toast(`${skin.name} ${buying ? 'purchased and equipped' : 'equipped'}`);
    };
    // Big purchases confirm first so a stray tap never spends a saved balance.
    if (buying && skin.price >= 500) {
      openConfirm({
        title: 'BUY THIS SKIN?',
        message: `${skin.name} costs ${fmtNum(skin.price)} coins. You have ${fmtNum(this.save.coins)}.`,
        okLabel: 'BUY',
      }).then((ok) => { if (ok) finishBuy(); });
      return;
    }
    finishBuy();
  },

  trySkin() {
    const skin = Sprites.skinDefs.find((sk) => sk.id === this._previewSkin);
    if (!skin || this.save.bought.includes(skin.id)) return;
    this._lastMode = 'solo';
    this._pendingTrialSkin = skin.id;
    if (!this.save.tutorialSeen) {
      this._rememberTutorial();
      this._openFirstGuide();
      return;
    }
    const started = this._launchSolo(this._pendingTrialSkin);
    if (started) this._pendingTrialSkin = null;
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
    const previous = this._shownCoins;
    const value = this.save.coins;
    document.querySelectorAll('.coins').forEach((el) => {
      el.textContent = fmtNum(value);
    });
    $('#shopWallet').textContent = fmtNum(value);
    $('#page-shop .topbar').classList.toggle('is-long', String(value).length > 8);
    // A short pulse marks every balance change without delaying the number
    // itself (tests and players both read the final value immediately). The
    // class is removed on animationend, so no forced reflow is needed here.
    if (previous !== undefined && previous !== value) {
      document.querySelectorAll('.coins').forEach((el) => el.classList.add('bumped'));
    }
    this._shownCoins = value;
  },

  refreshStats() {
    const s = this.save;
    const skin = Sprites.skinDefs.find((x) => x.id === s.skin);
    const level = LocalProgress.status(s);
    $('#statName').textContent = s.playerName;
    $('#profileLevel').textContent = `LEVEL ${level.level}`;
    $('#profileTitle').textContent = level.title;
    $('#profileXp').textContent = `${level.inLevel} / ${level.needed} XP`;
    $('#profileXpFill').style.width = `${Math.max(0, Math.min(100, level.inLevel / level.needed * 100))}%`;
    $('#profileXpBar').setAttribute('aria-valuemax', String(level.needed));
    $('#profileXpBar').setAttribute('aria-valuenow', String(level.inLevel));
    $('#profileNextTitle').textContent = level.nextTitle ? `Next title: ${level.nextTitle.name} at level ${level.nextTitle.level}` : 'All local titles unlocked';
    $('#statBest').textContent = fmtNum(s.best);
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
    $('#profileAchievementCount').textContent = `${achievements.filter((item) => item.earned).length} / ${achievements.length} EARNED`;
    $('#achievementList').innerHTML = achievements.map((item) =>
      `<div class="achievement-row${item.earned ? ' is-earned' : ''}"><div><b>${item.name}</b><br><span>${item.detail}</span></div><span>${item.earned ? 'EARNED' : 'LOCKED'}</span></div>`
    ).join('');
    const discovered = AdventureCatalog.filter((item) => {
      const entry = s.collection.items[item.id];
      return entry && (entry.collected > 0 || entry.used > 0);
    }).length;
    const owned = Sprites.skinDefs.filter((item) => s.bought.includes(item.id)).length;
    $('#profileItemCount').textContent = `${discovered} / ${AdventureCatalog.length} DISCOVERED`;
    $('#collectionSummary').textContent = `${discovered} / ${AdventureCatalog.length} items discovered  |  ${owned} / ${Sprites.skinDefs.length} skins owned`;
    $('#itemCollection').innerHTML = AdventureCatalog.map((item) => {
      const entry = s.collection.items[item.id] || {};
      const collected = Number.isFinite(entry.collected) ? Math.max(0, Math.floor(entry.collected)) : 0;
      const used = Number.isFinite(entry.used) ? Math.max(0, Math.floor(entry.used)) : 0;
      const found = collected > 0 || used > 0;
      const tier = LocalProgress.itemTier(used);
      const badge = found && tier ? `<span class="tier-badge tier-${tier.toLowerCase()}">${tier}</span>` : '';
      return `<div class="collection-item${found ? ' is-found' : ''}"><img src="assets/powerups/${item.id}.svg" alt=""><div><b>${item.name}</b><small>${found ? `Found ${collected} &bull; Used ${used}` : 'Not discovered yet'}</small>${badge}</div></div>`;
    }).join('');
    const shadow = s.collection.bosses.shadow || {};
    const encounters = Number.isFinite(shadow.encountered) ? Math.max(0, Math.floor(shadow.encountered)) : 0;
    const defeats = Number.isFinite(shadow.defeated) ? Math.max(0, Math.floor(shadow.defeated)) : 0;
    // Boss names, tiers and counts are static strings plus integers, so the
    // badge spans are safe to interpolate.
    const shadowTier = LocalProgress.bossTier(defeats);
    let bossLine = `SHADOW SERPENT${shadowTier ? ` <span class="tier-badge tier-${shadowTier.toLowerCase()}">${shadowTier}</span>` : ''}  |  Encounters ${encounters}  |  Defeated ${defeats}`;
    const hawk = s.collection.bosses.hawk;
    if (hawk && ((Number.isFinite(hawk.encountered) && hawk.encountered > 0) ||
                 (Number.isFinite(hawk.defeated) && hawk.defeated > 0))) {
      const hawkEncounters = Number.isFinite(hawk.encountered) ? Math.max(0, Math.floor(hawk.encountered)) : 0;
      const hawkDefeats = Number.isFinite(hawk.defeated) ? Math.max(0, Math.floor(hawk.defeated)) : 0;
      const hawkTier = LocalProgress.bossTier(hawkDefeats);
      bossLine += `  //  STORM HAWK${hawkTier ? ` <span class="tier-badge tier-${hawkTier.toLowerCase()}">${hawkTier}</span>` : ''}  |  Encounters ${hawkEncounters}  |  Defeated ${hawkDefeats}`;
    }
    $('#collectionBoss').innerHTML = bossLine;
    // Growth system: milestone rows with a live progress bar and claim button.
    const milestoneList = $('#milestoneList');
    if (milestoneList) {
      milestoneList.innerHTML = LocalProgress.milestones(s).map((m) => {
        const shown = Math.min(m.current, m.target);
        const pct = Math.min(100, Math.round((m.current / m.target) * 100));
        const state = m.claimed ? 'CLAIMED' : m.ready ? `CLAIM +${m.coins}` : 'LOCKED';
        const rowClass = m.claimed ? ' is-claimed' : m.ready ? ' is-ready' : '';
        return `<div class="milestone-row${rowClass}"><div class="milestone-info"><b>${m.label}</b><small>${shown} / ${m.target}</small></div><div class="milestone-bar" aria-hidden="true"><span style="width:${pct}%"></span></div><button type="button" data-milestone="${m.id}"${m.ready && !m.claimed ? '' : ' disabled'}>${state}</button></div>`;
      }).join('');
    }
    const runs = s.history.filter((run) => run && typeof run === 'object').slice(0, 20);
    $('#profileRunCount').textContent = `${runs.length} RECORDED`;
    $('#historyList').innerHTML = runs.length ? runs.map((run) => {
      const region = REGIONS.find((r) => r.id === run.region) || REGIONS[0];
      const mode = run.mode === 'online' ? 'Online room' : run.mode === 'challenge' ? 'Daily challenge' : 'Solo';
      const date = typeof run.date === 'string' ? escapeHtml(run.date.slice(0, 10)) : '';
      const score = Number.isFinite(run.score) ? Math.max(0, Math.floor(run.score)) : 0;
      const place = Number.isFinite(run.placement) && Number.isFinite(run.population)
        ? ` &bull; #${Math.floor(run.placement)} / ${Math.floor(run.population)}` : '';
      return `<div class="history-row"><div><b>${mode} &bull; ${region.name}</b><br><small>${date}${place}</small></div><b>${fmtNum(score)}</b></div>`;
    }).join('') : '<div class="history-row"><small>No recorded runs yet.</small></div>';
  },

  refreshSettings() {
    const snd = $('#soundToggle');
    const mus = $('#musicToggle');
    snd.textContent = this.save.sfx ? 'ON' : 'OFF';
    snd.classList.toggle('off', !this.save.sfx);
    snd.setAttribute('aria-pressed', String(!!this.save.sfx));
    mus.textContent = this.save.music ? 'ON' : 'OFF';
    mus.classList.toggle('off', !this.save.music);
    mus.setAttribute('aria-pressed', String(!!this.save.music));
    $('#musicVol').value = Math.round(this.save.musicVol * 100);
    $('#sfxVol').value = Math.round(this.save.sfxVol * 100);
    $('#musicVolValue').value = `${Math.round(this.save.musicVol * 100)}%`;
    $('#sfxVolValue').value = `${Math.round(this.save.sfxVol * 100)}%`;
    $('#musicVol').style.setProperty('--range-progress', `${Math.round(this.save.musicVol * 100)}%`);
    $('#sfxVol').style.setProperty('--range-progress', `${Math.round(this.save.sfxVol * 100)}%`);
    const vce = $('#voiceToggle');
    vce.textContent = this.save.voiceOn ? 'ON' : 'OFF';
    vce.classList.toggle('off', !this.save.voiceOn);
    vce.setAttribute('aria-pressed', String(!!this.save.voiceOn));
    $('#voiceVol').value = Math.round(this.save.voiceVol * 100);
    $('#voiceVolValue').value = `${Math.round(this.save.voiceVol * 100)}%`;
    $('#voiceVol').style.setProperty('--range-progress', `${Math.round(this.save.voiceVol * 100)}%`);
    const analyticsToggle = $('#analyticsToggle');
    if (analyticsToggle && window.Analytics) {
      const granted = Analytics.consent === 'granted';
      analyticsToggle.textContent = granted ? 'ON' : 'OFF';
      analyticsToggle.classList.toggle('off', !granted);
      analyticsToggle.setAttribute('aria-pressed', String(granted));
    }
    this._applyPerf();
    $('#nameInput').value = this.save.playerName;
    $('#controlToggle').textContent = this.save.controlStyle.toUpperCase();
    $('#controlToggle').setAttribute('aria-label', `On-screen steering: ${this.save.controlStyle}`);
    $('#handToggle').textContent = this.save.steerSide.toUpperCase();
    $('#handToggle').setAttribute('aria-label', `Steering side: ${this.save.steerSide}`);
    const adventureToggle = $('#adventure3dToggle');
    if (adventureToggle) {
      const enabled = this.save.adventure3d !== false;
      adventureToggle.textContent = enabled ? 'ON' : 'OFF';
      adventureToggle.classList.toggle('off', !enabled);
      adventureToggle.setAttribute('aria-pressed', String(enabled));
    }
    const landscape = $('#landscapeToggle');
    if (landscape) {
      landscape.textContent = this.save.landscapeLock ? 'ON' : 'OFF';
      landscape.classList.toggle('off', !this.save.landscapeLock);
      landscape.setAttribute('aria-pressed', String(!!this.save.landscapeLock));
    }
    this.refreshSafety();
  },

  /* Device matrix: optional landscape lock on phones. Browsers only honor
   * orientation locks in fullscreen; failures are silent by design. */
  _applyLandscapeLock() {
    if (!this.save.landscapeLock) return;
    try {
      const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
      const orientation = typeof screen !== 'undefined' && screen.orientation;
      if (coarse && orientation && typeof orientation.lock === 'function') {
        const result = orientation.lock('landscape');
        if (result && typeof result.catch === 'function') result.catch(() => {});
      }
    } catch (e) { /* unsupported browser: play in whatever orientation we have */ }
  },

  /* Online safety rows: cloud status text + cached block list. */
  refreshSafety() {
    const status = $('#cloudStatus');
    if (status) {
      const cloud = window.CloudSync;
      const on = cloud && cloud.status === 'signed-in' && window.RemoteConfig && RemoteConfig.feature('cloudSync');
      status.textContent = on ? 'ON' : (cloud && cloud.status === 'signed-in' ? 'FEATURE OFF' : (cloud ? String(cloud.status).toUpperCase() : 'OFF'));
      status.dataset.state = on ? 'on' : 'offline';
    }
    // The home strip surfaces sync trouble without a trip to settings.
    const pill = $('#homeCloud');
    if (pill) {
      const cloudState = window.CloudSync ? CloudSync.status : 'idle';
      const failed = cloudState === 'offline' || cloudState === 'error';
      pill.hidden = !failed;
      pill.textContent = cloudState === 'error' ? 'SYNC ERROR' : 'NO SYNC';
      pill.dataset.state = cloudState;
    }
    const list = $('#blockList');
    if (list) {
      const blocks = Array.isArray(this._blocks) ? this._blocks : [];
      list.textContent = blocks.length ? blocks.join(', ') : 'EMPTY';
    }
  },
};

/* ---------------- Small helpers ---------------- */
function $(sel) { return document.querySelector(sel); }
function fmtNum(n) { return Number(n).toLocaleString('en-US'); }
const FOCUS_MANAGED_MODALS = new Set(['modalGuide', 'modalSupplies', 'modalInvite', 'modalReturner', 'modalSeason', 'modalQuests', 'modalTutorial', 'modalRookie', 'modalConfirm', 'modalExploration', 'modalAtlas', 'modalStages', 'modalRisk', 'modalOpenWorld']);
function syncModalScrollLock() {
  document.body.classList.toggle('modal-open', !!document.querySelector('.modal.show'));
}
function openModal(id) {
  const modal = $(`#${id}`);
  if (FOCUS_MANAGED_MODALS.has(id) && !modal.classList.contains('show')) modal._returnFocus = document.activeElement;
  modal.classList.add('show');
  syncModalScrollLock();
  if (FOCUS_MANAGED_MODALS.has(id)) modal.focus({ preventScroll: true });
}
function closeModal(id) {
  const modal = $(`#${id}`);
  const wasOpen = modal.classList.contains('show');
  modal.classList.remove('show');
  syncModalScrollLock();
  if (wasOpen && FOCUS_MANAGED_MODALS.has(id)) {
    const target = modal._returnFocus;
    modal._returnFocus = null;
    if (target && target.isConnected && target.getClientRects().length) target.focus({ preventScroll: true });
  }
}
/* Promise-based confirmation; replaces native confirm() so the dialog matches
 * the game's visual language and stays keyboard accessible. */
function openConfirm({ title, message, okLabel = 'CONFIRM', danger = false }) {
  return new Promise((resolve) => {
    $('#confirmTitle').textContent = title;
    $('#confirmMessage').textContent = message;
    const ok = $('#btnConfirmOk');
    ok.textContent = okLabel;
    ok.classList.toggle('danger', !!danger);
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      ok.removeEventListener('click', onOk);
      $('#btnConfirmCancel').removeEventListener('click', onCancel);
      closeModal('modalConfirm');
      resolve(value);
    };
    const onOk = () => done(true);
    const onCancel = () => done(false);
    ok.addEventListener('click', onOk);
    $('#btnConfirmCancel').addEventListener('click', onCancel);
    openModal('modalConfirm');
  });
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
