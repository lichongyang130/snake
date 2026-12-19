/* ============ OnlineGame: multiplayer mode ============
 * Server-authoritative. The client predicts its own snake (same kinematics
 * as the server, shared config numbers) and renders every other snake from
 * interpolated 15 Hz snapshots. Reuses the solo renderer via inheritance.
 */
class OnlineGame extends Game {
  constructor(canvas) {
    super(canvas);
    this._snaps = [];        // recent snapshots for interpolation
    this._serverSelf = null; // authoritative copy of our own snake
    this._board = null;
    this._inputAcc = 0;
    this._netId = null;
    this._waitingForSelf = true;
    this.online = true;
  }

  async startOnline(skinId, name = 'Player', options = {}) {
    // Starting a new match must not reuse a socket already attached to the
    // previous match. Automatic reconnection is handled separately.
    if (NetClient.socket) NetClient.disconnect();
    this._resetInput();
    this.region = REGIONS[0];
    // A previous Solo stage belongs to the other client, never to a room.
    this.activeStage = null;
    // Adventure power-ups and local daily rules are solo-only until implemented by the server.
    this.adventure = null;
    this.challenge = null;
    // Online rooms never inherit Solo retention, risk, checkpoint or ghost state.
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
    this.world.adventure = null;
    this.foods = [];
    this.snakes = [];
    this.boss = null;
    this.world.boss = null;
    this.running = true;
    this.paused = false;
    this.elapsed = 0;
    this.rankTimer = 0;
    Effects.clear();
    this.lowQuality = false;
    this._dying = 0;
    this._deathSummary = null;
    this._snaps = [];
    this._serverSelf = null;
    this._board = null;
    this._netId = null;
    this._waitingForSelf = true;
    this._inputAcc = 0;
    this._koStreak = 0;
    this._lastKoMs = -Infinity;
    this.comboWindowBonus = 0;

    this.player = new Snake(this.world.size / 2, this.world.size / 2, 0, {
      name: 'You', skin: skinId, isPlayer: true,
      color: '#4fc9ff', lengthSegs: GameConfig.snake.startSegs,
    });
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.view = this._cameraView(this.player.lengthSegs);
    this.hexPattern = Sprites.buildHexPattern(this.ctx, this.region.base, this.region.line);

    // Network callbacks
    NetClient.onWelcome = (d) => this._onWelcome(d);
    NetClient.onSnapshot = (d) => this._onSnapshot(d);
    NetClient.onFood = (d) => this._onFood(d);
    NetClient.onEvent = (ev) => this._onEvent(ev);
    NetClient.onDied = (ev) => this._onDied(ev);
    NetClient.onJoinError = (data) => {
      // Initial failures reject connect(); a later reconnect failure exits safely.
      if (this._netId === null) return;
      this.stop();
      NetClient.disconnect();
      if (this.hooks.onNetworkError) this.hooks.onNetworkError(data && data.message);
    };
    NetClient.onDisconnect = () => {
      this._waitingForSelf = true;
      this._serverSelf = null;
      if (this.player) this.player.boosting = false;
      if (this.hooks.toast) this.hooks.toast('Connection lost - reconnecting...');
    };

    this._beginLoop();
    this.focusInput();

    const welcome = await NetClient.connect({ name, skin: skinId, ...options });
    if (window.Analytics) Analytics.gameStart(this.region.id, skinId, { mode: 'online' });
    if (this.hooks.toast) this.hooks.toast('Online: connected - good luck!');
    if (window.AudioSys) AudioSys.init();
    return welcome;
  }

  pause() {
    super.pause();
    // Never leave the boost input latched server-side
    if (this.player) NetClient.sendInput(this.player.targetAngle, false);
  }

  /* ---------------- network input ---------------- */
  _onWelcome(d) {
    const reconnecting = this._netId !== null;
    this._netId = d.id;
    if (Number.isFinite(d.world) && d.world > 0) this.world.size = d.world;
    this._waitingForSelf = true;
    this._serverSelf = null;
    this._snaps = [];
    if (this.hooks.onRoom) this.hooks.onRoom(d);
    if (reconnecting && this.hooks.toast) {
      this.hooks.toast(d.ended ? 'Reconnected - your run ended' :
        d.resumed ? 'Reconnected - control restored' : 'Reconnected - new snake spawned');
    }
  }

  _onSnapshot(d) {
    this._snaps.push(d);
    if (this._snaps.length > 10) this._snaps.shift();
    this._board = d.board;
    if (this._netId) {
      const me = d.snakes.find((s) => s.id === this._netId);
      if (me) {
        this._serverSelf = me;
        if (this._waitingForSelf) {
          // Start or resume prediction from the actual server position and
          // heading instead of pulling a locally spawned snake across the map.
          const p = this.player;
          const heldTarget = p.targetAngle;
          p.x = me.x; p.y = me.y; p.angle = me.a;
          p.targetAngle = ['keys', 'hold', 'pad', 'joystick'].includes(this.steerMode) ? heldTarget : me.a;
          p.lengthSegs = me.len; p.score = me.score; p.kills = me.kills;
          p.trail = [];
          this.cam.x = me.x; this.cam.y = me.y;
          this._inputAcc = 0;
          this._waitingForSelf = false;
        }
      }
    }
  }

  _onFood(d) {
    const f = d.food || [];
    const foods = [];
    for (let i = 0; i < f.length; i += 4) {
      foods.push({
        x: f[i], y: f[i + 1], r: f[i + 2], value: 0.34, score: 3,
        glow: f[i + 3], phase: (i * 0.7) % 6.28,
      });
    }
    this.foods = foods;
  }

  _onEvent(ev) {
    if (ev.type !== 'ko') return;
    const hue = (Sprites.skinDefs.find((d) => d.id === ev.skin) || {}).hue || '#ffffff';
    Effects.deathBurst(ev.x, ev.y, hue, false);
    if (ev.by === this._netId) {
      Effects.text(ev.x, ev.y - 22, `+${ev.score}`, '#ffe148', 16);
      if (window.AudioSys) AudioSys.kill();
      const now = performance.now();
      this._koStreak = now - this._lastKoMs <= 6000 ? this._koStreak + 1 : 1;
      this._lastKoMs = now;
      const streak = this._koStreak === 2 ? 'DOUBLE KO! ' : this._koStreak >= 3 ? `${this._koStreak}x KO STREAK! ` : '';
      if (this.hooks.toast) this.hooks.toast(`${streak}${ev.name}  +${ev.score}`);
    }
  }

  _onDied(ev) {
    // A death may arrive both from the live event queue and from reconnect
    // recovery. Settle it once rather than restarting the death animation.
    if (this._deathSummary) return;
    this._deathSummary = {
      score: ev.score,
      kills: ev.kills,
      time: Number.isFinite(ev.time) ? ev.time : null,
      length: ev.length,
      peakLength: Number.isFinite(ev.peakLength) ? ev.peakLength : null,
      placement: Number.isFinite(ev.placement) ? ev.placement : null,
      population: Number.isFinite(ev.population) ? ev.population : null,
      evolutions: null,
      bossKills: null,
      bossScore: null,
      mode: 'online',
      reason: ev.reason,
      region: this.region.id,
    };
    this.player.alive = false;
    this.player.boosting = false;
    if (window.AudioSys) AudioSys.end();
    Effects.deathBurst(this.player.x, this.player.y, this.player.color, true);
    Effects.addShake(10);
    Effects.haptic([40, 60, 80]);
    this._dying = 0.85;
  }

  /* ---------------- per-frame update (prediction + interpolation) ---- */
  _update(dt, realDt = dt, notify = true) {
    Effects.update(dt);
    // Do not predict or send input against an unknown or stale server state.
    if (this.player.alive && !this._waitingForSelf && NetClient.joined) {
      this._steerPlayer(dt);
      // Smooth local prediction runs every render frame; the server remains
      // authoritative and can correct accumulated positional error below.
      this.player.step(dt, this.world);

      // Soft-correct toward the authoritative copy
      const ss = this._serverSelf;
      if (ss) {
        const err = Math.hypot(this.player.x - ss.x, this.player.y - ss.y);
        if (err > 220) {
          this.player.x = ss.x;
          this.player.y = ss.y;
          this.player.trail = [];
        } else {
          // Use a time-based blend so high-refresh displays do not apply a
          // stronger pull toward an older snapshot on every extra frame.
          const blend = 1 - Math.exp(-4 * dt);
          this.player.x += (ss.x - this.player.x) * blend;
          this.player.y += (ss.y - this.player.y) * blend;
        }
        this.player.lengthSegs += (ss.len - this.player.lengthSegs) * 0.12;
        this.player.score += (ss.score - this.player.score) * 0.22;
        this.player.kills = ss.kills;
      }

      // Upstream inputs at ~20 Hz
      this._inputAcc += dt;
      if (this._inputAcc >= 0.05) {
        this._inputAcc = 0;
        NetClient.sendInput(this.player.targetAngle, this.player.boosting);
      }
    }

    // Build interpolated remote snakes
    const ghosts = this._buildGhosts();
    this.snakes = [this.player, ...ghosts];

    // Camera
    const CAM = GameConfig.camera;
    const view = this._cameraView(this.player.lengthSegs);
    const lambda = Math.min(1, dt * CAM.followLambda);
    this.cam.x += (this.player.x - this.cam.x) * lambda;
    this.cam.y += (this.player.y - this.cam.y) * lambda;
    this.view = view;

    // Leaderboard (throttled)
    this.rankTimer -= dt;
    if (this.rankTimer <= 0 && this._board) {
      this.rankTimer = 0.35;
      const rows = this._board.map((r) => ({
        name: r.name, score: r.score, you: r.id === this._netId,
      }));
      if (this.hooks.onLeaderboard) this.hooks.onLeaderboard(rows);
    }

    if (notify && this.hooks.updateHud) this.hooks.updateHud(this);
  }

  /* ---------------- snapshot interpolation ---------------- */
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

    const mapA = new Map(a.snakes.map((s) => [s.id, s]));
    const out = [];
    for (const sb of b.snakes) {
      if (sb.id === this._netId) continue;
      out.push(this._lerpGhost(mapA.get(sb.id) || sb, sb, k));
    }
    return out;
  }

  _lerpGhost(sa, sb, k) {
    const pa = sa.pts || sb.pts || [];
    const pb = sb.pts || pa;
    const n = Math.floor(Math.min(pa.length, pb.length) / 2);
    const pts = [];
    for (let i = 0; i < n; i++) {
      pts.push({
        x: pa[i * 2] + (pb[i * 2] - pa[i * 2]) * k,
        y: pa[i * 2 + 1] + (pb[i * 2 + 1] - pa[i * 2 + 1]) * k,
      });
    }
    const ang = lerpAngle(sa.a, sb.a, k);
    return {
      x: sa.x + (sb.x - sa.x) * k,
      y: sa.y + (sb.y - sa.y) * k,
      angle: ang,
      targetAngle: ang,
      name: sb.name,
      skin: sb.skin,
      color: (Sprites.skinDefs.find((d) => d.id === sb.skin) || {}).hue || '#4fc9ff',
      isPlayer: false,
      alive: true,
      trail: pts,
      lengthSegs: sa.len + (sb.len - sa.len) * k,
      spacing: GameConfig.snake.spacing,
      radius: GameConfig.snake.radius,
      boostSmooth: (sa.boost || 0) + ((sb.boost || 0) - (sa.boost || 0)) * k,
      spawnGuard: 0,
      up: { shield: 0 },
    };
  }
}

function lerpAngle(a, b, k) {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * k;
}
