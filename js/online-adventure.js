/* ============ OnlineAdventureGame: server-authoritative solo runs ============
 * The /adventure namespace runs the full AdventureSim on the server; this
 * client only streams inputs and renders 15 Hz snapshots. Nothing here
 * decides pickups, damage, evolution gates or boss hits — every authoritative
 * result arrives as an adv_event / adv_end message (see server/PROTOCOL.md).
 * Prediction mirrors OnlineGame: step the local snake with the shared
 * kinematics and blend toward the server copy.
 */

/* Powers view backed by snapshots: same interface AdventurePowerups exposes
 * to the renderer and HUD, but with no local simulation behind it. */
class OnlineAdventureView extends AdventurePowerups {
  constructor(game) {
    super(game, []);
    // Drop everything the solo constructor spawned; the first snapshot
    // replaces it with the server's world.
    this.items = [];
    this.puddles = [];
    this.projectiles = [];
    this.hazards = [];
    this.slots = [null, null];
    this.effects = {};
    this.coins = 0;
    this.bonusXp = 0;
    this.itemsCollected = 0;
    this.itemsUsed = 0;
    this.online = true;
  }

  applySnapshot(d) {
    this.slots = (d.player.slots || []).slice();
    const effects = {};
    for (const [id, left] of Object.entries(d.player.effects || {})) {
      const def = typeof AdventureItem === 'function' ? AdventureItem(id) : null;
      effects[id] = { remaining: left, duration: (def && def.duration) || left };
    }
    this.effects = effects;
    this.items = (d.items || []).map((item, index) => ({
      id: item.id, x: item.x, y: item.y, phase: (index * 1.7) % 6.28,
    }));
    if (d.treasure) this.items.push({ id: 'chest', x: d.treasure.x, y: d.treasure.y, phase: 0.6 });
    this.hazards = (d.hazards || []).map((zone) => ({ x: zone.x, y: zone.y, r: zone.r }));
    this.puddles = (d.puddles || []).map((puddle) => ({ x: puddle.x, y: puddle.y, r: puddle.r, remaining: 10 }));
  }

  /* Server consumes the slot; the HUD refreshes from the next snapshot. */
  use(slot) {
    if (window.NetClient) NetClient.sendAdventureSkill(slot);
  }

  /* No local collision resolution: the server decides every death. */
  blockCollision() { return false; }

  /* Local item timers (spawn waves, projectiles) are server-owned. */
  update() {}
}

class OnlineAdventureGame extends OnlineGame {
  constructor(canvas) {
    super(canvas);
    this.online = true;
    this.trusted = true;
    this._snaps = [];
    this._serverSelf = null;
    this._serverGenes = null;
    this._serverNextEvolveAt = GameConfig.evolution.firstAt;
    this._netReady = false;
    this._inputAcc = 0;
    this._upgradePending = false;
    this._finalSummary = null;
    this._deathPending = false;
    this._bossShown = false;
    this._lastRivals = new Map();
  }

  async startOnlineAdventure({ skin, name, region, bossType } = {}) {
    if (NetClient.advSocket) NetClient.disconnectAdventure();
    this._resetInput();
    this.region = region || REGIONS[0];
    // Do not leak a previously selected Solo painting into server play.
    this.activeStage = null;
    this.challenge = null;
    this.retentionAllowed = false;
    this.retention = null;
    this.friendGhost = null;
    this._ghostRender = null;
    this._ghostPath = [];
    this._lastGhostPathAt = -Infinity;
    this.riskPortals = [];
    this._activeRiskOffer = null;
    this._activeBuildDraft = null;
    this._bossJustSpawned = false;
    this.checkpointRestoreFailed = false;
    this.runOptions = {};
    this.friendSeed = null;
    this.runObjective = null;
    this.onboarding = null;
    this.comboCount = 0;
    this.comboBest = 0;
    this._lastComboAt = -Infinity;
    this._comboPaid = new Set();
    this._goldenPaid = new Set();
    this.worldDirector = null;
    this.fieldEvents = null;
    this.worldMechanic = null;
    this.worldEvent = null;
    this.worldWarning = null;
    this.worldEventLog = [];
    this.explorationRun = null;
    this.explorationChests = [];
    this.activeZone = null;
    this.activeLevel = null;
    if (window.AudioSys) {
      if (AudioSys.setComboLayer) AudioSys.setComboLayer(0);
      if (AudioSys.setBossAtmosphere) AudioSys.setBossAtmosphere(false);
    }
    this.bossType = bossType === 'storm-hawk' ? 'storm-hawk' : 'shadow-serpent';

    this.foods = [];
    this.snakes = [];
    this.boss = null;
    this.world.boss = null;
    this.bossSpawned = false;
    this.elapsed = 0;
    this.evolutions = 0;
    this.bossKills = 0;
    this.rivalKills = 0;
    this.bossScore = 0;
    this._koStreak = 0;
    this._lastKoAt = -Infinity;
    this.comboWindowBonus = 0;
    this.running = true;
    this.paused = false;
    Effects.clear();
    this.lowQuality = false;
    this._fpsAcc = 0; this._fpsN = 0; this._fpsTime = 0;
    this._dying = 0;
    this._deathSummary = null;
    this._finalSummary = null;
    this._deathPending = false;
    this._upgradePending = false;
    this._bossShown = false;
    this._snaps = [];
    this._serverSelf = null;
    this._serverGenes = null;
    this._serverNextEvolveAt = GameConfig.evolution.firstAt;
    this._netReady = false;
    this._inputAcc = 0;
    this._lastRivals = new Map();

    const cx = this.world.size / 2;
    this.player = new Snake(cx, cx, 0, {
      name: 'You', skin: skin || 'blue-snake', isPlayer: true,
      color: '#4fc9ff', lengthSegs: GameConfig.snake.startSegs,
    });
    this.player.kills = 0;
    this.snakes.push(this.player);
    this.adventure = new OnlineAdventureView(this);
    this.world.adventure = this.adventure;

    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.view = this._cameraView(this.player.lengthSegs);
    this.hexPattern = Sprites.buildHexPattern(this.ctx, this.region.base, this.region.line);

    NetClient.onAdvWelcome = (d) => this._onAdvWelcome(d);
    NetClient.onAdvSnapshot = (d) => this._onAdvSnapshot(d);
    NetClient.onAdvEvent = (ev) => this._onAdvEvent(ev);
    NetClient.onAdvEnd = (summary) => this._completeRun(summary);
    NetClient.onAdvError = (data) => {
      if (this.hooks.toast) this.hooks.toast((data && data.message) || 'The run could not start');
    };
    NetClient.onAdvDisconnect = () => {
      if (!this.running || this._finalSummary) return;
      this.stop();
      if (this.hooks.onNetworkError) this.hooks.onNetworkError('Connection lost - the trusted run ended');
    };

    this._beginLoop();
    this.focusInput();
    if (window.Analytics) Analytics.gameStart(this.region.id, skin, { mode: 'online' });
    if (window.AudioSys) AudioSys.init();

    const welcome = await NetClient.connectAdventure({
      name, bossAt: this.region.bossAt, bossType: this.bossType,
    });
    if (this.hooks.toast) this.hooks.toast('Trusted run - the server simulates this arena');
    return welcome;
  }

  stop() {
    super.stop();
    NetClient.leaveAdventure();
  }

  pause() {
    super.pause();
    // Never leave the boost input latched server-side
    if (this.player) NetClient.sendAdventureInput(this.player.targetAngle, false);
  }

  /* Gene levels shown in the evolution dialog come from the server. */
  geneLevel(id) {
    if (!this._serverGenes) return 0;
    return this._serverGenes[id] || 0;
  }

  /* Card picked in the evolution dialog: the local apply keeps prediction in
   * step with the feel, the server validates the real gene. */
  onlineEvolve(choice) {
    this._upgradePending = false;
    NetClient.sendAdventureEvolve(choice);
  }

  /* ---------------- server messages ---------------- */
  _onAdvWelcome(d) {
    if (d && d.world) this._applySnapshot(d.world, true);
  }

  _onAdvSnapshot(d) {
    if (!d || !d.player) return;
    this._snaps.push(d);
    if (this._snaps.length > 8) this._snaps.shift();
    this._applySnapshot(d, false);
  }

  _applySnapshot(d, first) {
    const p = d.player;
    this._serverSelf = { x: p.x, y: p.y, a: p.a, len: p.len, score: p.score, boost: p.boost };
    this._serverGenes = p.genes || this._serverGenes;
    if (Number.isFinite(p.nextEvolveAt)) this._serverNextEvolveAt = p.nextEvolveAt;
    this.adventure.applySnapshot(d);

    // Foods (visual only; the server owns eating)
    const f = d.food || [];
    const foods = [];
    for (let i = 0; i < f.length; i += 4) {
      foods.push({
        x: f[i], y: f[i + 1], r: f[i + 2], value: 0.34, score: 3,
        glow: f[i + 3], phase: (i * 0.7) % 6.28,
      });
    }
    this.foods = foods;

    // Rivals keep a skin for the shared ghost renderer
    const skins = Sprites.skinDefs.map((s) => s.id);
    this._lastRivals = new Map();
    for (const r of d.rivals || []) {
      const hash = Array.from(String(r.id)).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
      r.skin = skins[hash % skins.length];
      this._lastRivals.set(r.id, r);
    }

    // Boss: mirror the authoritative object so the shared renderer, HUD and
    // dive line all read server truth.
    if (d.boss) {
      if (!this.boss || this.boss.type !== d.boss.type) {
        this.boss = d.boss.type === 'storm-hawk'
          ? new HawkBoss(d.boss.x, d.boss.y)
          : new Boss(d.boss.x, d.boss.y);
        this.world.boss = this.boss;
        this.bossType = d.boss.type;
      }
      const b = this.boss;
      b.x = d.boss.x;
      b.y = d.boss.y;
      b.angle = d.boss.a;
      b.hp = d.boss.hp;
      b.maxHp = d.boss.maxHp;
      b.phase = d.boss.phase;
      b.alive = true;
      if (b.type === 'storm-hawk') b.dashAngle = d.boss.a;
      const pts = d.boss.pts || [];
      const trail = [];
      for (let i = 0; i + 1 < pts.length; i += 2) trail.push({ x: pts[i], y: pts[i + 1] });
      b.trail = trail;
      if (!this._bossShown) {
        this._bossShown = true;
        if (this.hooks.onBoss) this.hooks.onBoss(true);
      }
    } else if (this.boss) {
      this.boss.alive = false;
      this.boss = null;
      this.world.boss = null;
      if (this._bossShown) {
        this._bossShown = false;
        if (this.hooks.onBoss) this.hooks.onBoss(false);
      }
    }

    // First authoritative state: snap the predicted snake into place.
    if (first || !this._netReady) {
      const heldTarget = this.player.targetAngle;
      this.player.x = p.x;
      this.player.y = p.y;
      this.player.angle = p.a;
      this.player.targetAngle = ['keys', 'hold', 'pad', 'joystick'].includes(this.steerMode) ? heldTarget : p.a;
      this.player.lengthSegs = p.len;
      this.player.score = p.score;
      this.player.trail = [];
      this.cam.x = p.x;
      this.cam.y = p.y;
      this._inputAcc = 0;
      this._netReady = true;
    }

    if (!p.alive && this.player.alive) this._beginServerDeath();
  }

  _onAdvEvent(ev) {
    if (!ev) return;
    const P = this.player;
    switch (ev.type) {
      case 'pickup': {
        if (this.hooks.onItem) {
          const def = typeof AdventureItem === 'function' ? AdventureItem(ev.id) : null;
          this.hooks.onItem(ev.id, 'collect', !!(def && def.type === 'instant'));
        }
        const def = typeof AdventureItem === 'function' ? AdventureItem(ev.id) : null;
        Effects.spark(P.x, P.y, (def && def.color) || '#ffe08a', 8, 180);
        if (window.AudioSys) AudioSys.coin();
        break;
      }
      case 'skill':
        break;
      case 'evolve':
        this._upgradePending = false;
        this.evolutions = (this.evolutions || 0) + 1;
        break;
      case 'evolve_rejected':
        this._upgradePending = false;
        if (this.hooks.toast) this.hooks.toast('Evolution refused by the server - pick another gene');
        break;
      case 'boss_spawn':
        break; // the next snapshot creates the boss and raises the meter
      case 'boss_hit':
        if (this.boss) {
          Effects.spark(this.boss.x, this.boss.y, '#ff7ad9', 10, 220);
          Effects.addShake(5);
          Effects.haptic(25);
          if (window.AudioSys) AudioSys.hurt();
        }
        break;
      case 'boss_block':
      case 'shield_block':
        Effects.ring(P.x, P.y, '#abf3ff', 55);
        Effects.haptic(25);
        break;
      case 'boss_defeat': {
        const pos = this.boss ? { x: this.boss.x, y: this.boss.y } : { x: P.x, y: P.y };
        if (this._bossShown) {
          this._bossShown = false;
          if (this.hooks.onBoss) this.hooks.onBoss(false);
        }
        this.boss = null;
        this.world.boss = null;
        Effects.deathBurst(pos.x, pos.y, '#c44fff', true);
        Effects.addShake(10);
        if (window.AudioSys) AudioSys.victory();
        if (this.hooks.toast) this.hooks.toast('BOSS defeated!');
        // A boss kill grants a bonus evolution pick only when the server's
        // score gate also allows the gene to land.
        if (P.alive && this.player.score >= this._serverNextEvolveAt && !this._upgradePending) {
          this._upgradePending = true;
          this.pause();
          if (this.hooks.showUpgrade) this.hooks.showUpgrade(true);
        }
        break;
      }
      case 'treasure':
        Effects.ring(P.x, P.y, '#ffd166', 70);
        if (window.AudioSys) AudioSys.coin();
        if (this.hooks.toast) this.hooks.toast('Treasure claimed!');
        break;
      case 'ko': {
        const rival = this._lastRivals.get(ev.id);
        const pos = rival ? { x: rival.x, y: rival.y } : { x: P.x, y: P.y };
        Effects.deathBurst(pos.x, pos.y, '#ffffff', false);
        Effects.text(pos.x, pos.y - 22, '+KO', '#ffe148', 16);
        if (window.AudioSys) AudioSys.kill();
        if (this.hooks.toast) this.hooks.toast('Rival down!');
        break;
      }
      case 'end':
        this._completeRun(ev.summary);
        break;
      default:
        break;
    }
  }

  /* ---------------- death & run end ---------------- */
  _beginServerDeath() {
    if (this._deathSummary || this._finalSummary) return;
    this.player.alive = false;
    this.player.boosting = false;
    if (window.AudioSys) { AudioSys.end(); AudioSys.duck(0.5, 1.7); }
    Effects.deathBurst(this.player.x, this.player.y, this.player.color, true);
    Effects.addShake(10);
    Effects.haptic([40, 60, 80]);
    this._dying = 0.85;
  }

  _completeRun(summary) {
    if (this._finalSummary || !summary) return;
    this._finalSummary = summary;
    if (this.player.alive) this._beginServerDeath();
    if (this._dying > 0) return;   // the slow-motion cam finalizes on finish
    this._finalizeDeath();
  }

  _finalizeDeath() {
    if (!this._finalSummary) {
      // The authoritative summary has not arrived yet; hold the death cam's
      // end state until adv_end lands (it is emitted with the same tick that
      // records the death).
      this._deathPending = true;
      this._dying = 0;
      return;
    }
    this._dying = 0;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this._draw();
    const summary = Object.assign({}, this._finalSummary, {
      region: this.region.id,
      mode: 'solo',
    });
    if (window.Analytics) Analytics.gameEnd(summary);
    if (this.hooks.showEnd) this.hooks.showEnd(summary);
  }

  /* ---------------- per-frame update (prediction + rendering state) ------ */
  _update(dt, realDt = dt, notify = true) {
    Effects.update(dt);
    if (this.player.alive && this._netReady && NetClient.advJoined) {
      this._steerPlayer(dt);
      this.player.step(dt, this.world);

      const ss = this._serverSelf;
      if (ss) {
        const err = Math.hypot(this.player.x - ss.x, this.player.y - ss.y);
        if (err > 220) {
          this.player.x = ss.x;
          this.player.y = ss.y;
          this.player.trail = [];
        } else {
          const blend = 1 - Math.exp(-4 * dt);
          this.player.x += (ss.x - this.player.x) * blend;
          this.player.y += (ss.y - this.player.y) * blend;
        }
        this.player.lengthSegs += (ss.len - this.player.lengthSegs) * 0.12;
        this.player.score += (ss.score - this.player.score) * 0.22;
      }

      this._inputAcc += dt;
      if (this._inputAcc >= 0.05) {
        this._inputAcc = 0;
        NetClient.sendAdventureInput(this.player.targetAngle, this.player.boosting);
      }

      // Evolution dialog opens at the server's gate, never before it.
      if (!this._upgradePending && this.player.score >= this._serverNextEvolveAt) {
        this._upgradePending = true;
        this.pause();
        if (this.hooks.showUpgrade) this.hooks.showUpgrade();
      }
    }

    // Interpolated rivals from the newest snapshot pair
    this.snakes = [this.player, ...this._buildGhosts()];

    const CAM = GameConfig.camera;
    const view = this._cameraView(this.player.lengthSegs);
    const lambda = Math.min(1, dt * CAM.followLambda);
    this.cam.x += (this.player.x - this.cam.x) * lambda;
    this.cam.y += (this.player.y - this.cam.y) * lambda;
    this.view = view;

    if (notify && this.hooks.updateHud) this.hooks.updateHud(this);
  }

  _buildGhosts() {
    const snaps = this._snaps;
    if (!snaps.length) return [];
    const latest = snaps[snaps.length - 1];
    const rt = latest.t - 120;   // render 120 ms behind for smoothness

    let a = latest, b = latest;
    if (snaps.length > 1) {
      a = snaps[0];
      b = snaps[1];
      for (let i = snaps.length - 1; i > 0; i--) {
        if (snaps[i - 1].t <= rt) {
          a = snaps[i - 1];
          b = snaps[Math.min(i, snaps.length - 1)];
          break;
        }
      }
    }
    const span = Math.max(1, b.t - a.t);
    const k = Math.max(0, Math.min(1, (rt - a.t) / span));

    const mapA = new Map((a.rivals || []).map((r) => [r.id, r]));
    const out = [];
    for (const rb of b.rivals || []) {
      const ra = mapA.get(rb.id) || rb;
      out.push(this._lerpGhost(
        { x: ra.x, y: ra.y, a: ra.a, len: ra.len, pts: ra.pts, boost: 0 },
        { x: rb.x, y: rb.y, a: rb.a, len: rb.len, pts: rb.pts, boost: 0, skin: rb.skin, name: rb.name },
        k,
      ));
    }
    return out;
  }
}

window.OnlineAdventureView = OnlineAdventureView;
window.OnlineAdventureGame = OnlineAdventureGame;
