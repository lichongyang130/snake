/* ============ Game core: world / collisions / rendering ============ */

const POINTER_TAKEOVER_PX = 24;
// Preserve the original IDs and unlock thresholds so existing saves still work.
const REGIONS = [
  { id: 'meadow', name: 'Sunny Meadow', desc: 'A fresh field full of surprises',
    unlockAt: 0, bossAt: 1400, thumb: 'assets/arenas/adventure-meadow.jpg', floor: 'arena-meadow',
    base: '#b8e9b8', line: '#d6f4c7', vignette: '#73b997' },
  { id: 'neon-city', name: 'Candy Garden', desc: 'A sweet and colorful playground',
    unlockAt: 1500, bossAt: 1900, thumb: 'assets/arenas/adventure-candy.jpg', floor: 'arena-candy',
    base: '#f8c8bc', line: '#ffe2ce', vignette: '#db9689' },
  { id: 'desert', name: 'Coral Island', desc: 'Warm sand and sparkling shallows',
    unlockAt: 3000, bossAt: 2400, thumb: 'assets/arenas/adventure-island.jpg', floor: 'arena-island',
    base: '#f6e7bd', line: '#fff4d1', vignette: '#79c8c0' },
  { id: 'factory', name: 'Enchanted Forest', desc: 'A bright woodland of tiny wonders',
    unlockAt: 5000, bossAt: 2900, thumb: 'assets/arenas/adventure-forest.jpg', floor: 'arena-forest',
    base: '#bee7b8', line: '#d9f4d4', vignette: '#8ab69d' },
  { id: 'abyss', name: 'Rainbow Skies', desc: 'A dreamy garden above the clouds',
    unlockAt: 8000, bossAt: 3400, thumb: 'assets/arenas/adventure-sky.jpg', floor: 'arena-sky',
    base: '#cfe7f7', line: '#f1e8fd', vignette: '#a49ad1' },
];

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = { size: GameConfig.world.size, boss: null };
    this.running = false;
    this.paused = false;
    this.last = 0;
    this.raf = 0;
    this.cam = { x: 2100, y: 2100 };
    this.pointer = { x: 0, y: 0 };
    this.keys = {};
    this.hooks = {};   // updateHud / showUpgrade / showEnd / toast / onLeaderboard / onBoss / autoPause
    // Optional Three.js overlay (stage 2): UI flips renderer3dEnabled and
    // the first _draw lazily builds the layer from the same game state.
    this.renderer3dEnabled = false;
    this.renderer3d = null;
    this._renderer3dFailed = false;
    this.openWorld = null;
    this.openWorldRun = false;
    this.candyMeadowRun = false;
    this.hexPattern = null;
    this.rankTimer = 0;

    // Performance watchdog state
    this.lowQuality = false;
    this.forceLow = false;
    this.steerMode = 'mouse';     // 'mouse' | 'keys' | 'pad' | 'joystick' | 'hold'
    this._pointerActive = false;
    this._pointerClient = null;
    this._mouseClient = null;
    this._mouseTakeoverOrigin = null;
    this._steerTouchId = null;
    this._lastPointerType = null;
    this._fpsAcc = 0;
    this._fpsN = 0;
    this._fpsTime = 0;

    // Slow-motion death cam state
    this._dying = 0;
    this._deathSummary = null;

    // Input trace for server-side replay validation of score submissions.
    this.trace = null;
    // Set by UI for a regular solo run in the optional three-run rookie path.
    // Direct game.start callers and online/challenge runs leave this null.
    this.onboarding = null;
    this._random = () => Math.random();
    this.worldDirector = null;
    this.worldEvent = null;
    this.worldWarning = null;
    this.worldEventLog = [];

    // Device-local retention state is deliberately separate from online state.
    this.retention = null;
    this.retentionAllowed = false;
    this.friendGhost = null;
    this.riskPortals = [];
    this._ghostPath = [];
    this._lastGhostPathAt = -Infinity;
    this._lastAutoCheckpointAt = 0;
    this._activeBuildDraft = null;
    this._activeRiskOffer = null;
    this._bossJustSpawned = false;
    this._ghostRender = null;
    this.checkpointRestoreFailed = false;

    this._bindInput();
  }

  /* ---------------- Match lifecycle ---------------- */
  /* Exploration is a local Solo layer. It never changes online rules or the
   * legacy world-selection thresholds; the caller supplies an immutable copy
   * of save progress and commits the result through the existing result flow. */
  _initExploration(options) {
    const atlasRequested = !!options.atlasWorldId;
    const atlasWorld = atlasRequested && window.WorldAtlas && !this.challenge && !options.stageId &&
      !options.online && !this.online ? WorldAtlas.getWorld(options.atlasWorldId) : null;
    const atlasEnabled = !!atlasWorld && options.regionUnlocked !== false && !!options.atlasState;
    const enabled = !atlasRequested && !this.challenge && !options.stageId && !!window.WorldExploration &&
      !options.online && !this.online && !options.noExploration && options.regionUnlocked !== false &&
      !!options.explorationState;
    this.explorationCatalog = null;
    this.explorationRegionId = null;
    this.atlasWorld = null;
    this.atlasRun = null;
    this.atlasGenerated = null;
    this.atlasResources = [];
    this.atlasBonuses = null;
    this.atlasProjectBonuses = null;
    this.atlasDirector = null;
    this.atlasEnvironment = null;
    this.atlasEvent = null;
    this._atlasEventId = null;
    if (!atlasEnabled && !enabled) {
      this.activeZone = null;
      this.activeLevel = null;
      this.explorationRun = null;
      this.explorationKnownState = null;
      this.explorationChests = [];
      return null;
    }
    const catalog = atlasEnabled ? WorldAtlas : WorldExploration;
    const catalogRegion = atlasEnabled ? atlasWorld.id : this.region.id;
    const source = atlasEnabled ? WorldAtlas.normalizeExploration(options.atlasState)
      : WorldExploration.normalizeState(options.explorationState);
    this.explorationCatalog = catalog;
    this.explorationRegionId = catalogRegion;
    this.explorationKnownState = source;
    this.atlasWorld = atlasEnabled ? atlasWorld : null;
    const requestedLevel = catalog.getLevel(atlasEnabled ? options.atlasLevelId : options.levelId);
    const levelAllowed = requestedLevel && requestedLevel.regionId === catalogRegion &&
      !catalog.levelStatus(source, catalogRegion, requestedLevel).locked;
    const level = levelAllowed ? requestedLevel : null;
    const requestedZoneId = atlasEnabled ? options.atlasZoneId : options.zoneId;
    const requestedZone = level ? catalog.getZone(catalogRegion, level.zoneId)
      : requestedZoneId ? catalog.getZone(catalogRegion, requestedZoneId) : null;
    const heart = catalog.getZone(catalogRegion, 'heart');
    const targetZone = requestedZone && catalog.canEnterZone(source, catalogRegion, requestedZone)
      ? requestedZone : heart;
    this.activeZone = targetZone || null;
    this.activeLevel = level;
    this.explorationRun = {
      region: catalogRegion,
      levelId: level ? level.id : null,
      zoneId: targetZone ? targetZone.key : null,
      visited: [], completed: [], chests: [],
      collected: {},
      picked: { normal: 0, elite: 0, hidden: 0 },
      ...(atlasEnabled ? { atlas: true, resources: [] } : {}),
    };
    this.atlasRun = atlasEnabled ? this.explorationRun : null;
    // Entering a Solo run discovers its starting area immediately. A level
    // starts at that area's center rather than silently playing in the heart.
    if (targetZone) this._discoverZone(targetZone.key);
    this.explorationChests = [];
    for (const chest of catalog.chests(catalogRegion)) {
      if (catalog.has(source, 'chests', chest.id)) continue;
      this.explorationChests.push({ ...chest, x: chest.x * this.world.size, y: chest.y * this.world.size,
        opened: false, revealed: false });
    }
    if (atlasEnabled) {
      const bonuses = { shield: 0, resourceMul: 1, speed: 1, growth: 0, boostEfficiency: 0, reveal: false,
        ...(options.atlasBonuses || {}) };
      this.atlasBonuses = bonuses;
      this.atlasProjectBonuses = { restored: 0, resourceMul: 1, ...(options.atlasProjectBonuses || {}) };
      if (bonuses.reveal) for (const chest of this.explorationChests) chest.revealed = true;
      const generated = WorldAtlas.generateRegion(catalogRegion, options.atlasSeed || this.runSeed, {
        ...source, worldBuilds: options.atlasWorldBuilds || {},
      });
      this.atlasGenerated = generated;
      this.atlasResources = generated ? generated.resources.map((resource) => ({
        ...resource, x: resource.x * this.world.size, y: resource.y * this.world.size, collected: false,
      })) : [];
      this.atlasDirector = window.AtlasSystems ? AtlasSystems.createDirector(catalogRegion, options.atlasSeed || this.runSeed) : null;
    }
    return this.explorationRun;
  }

  _discoverZone(zoneKey) {
    const catalog = this.explorationCatalog || (window.WorldExploration ? WorldExploration : null);
    const regionId = this.explorationRegionId || this.region.id;
    if (!catalog || !this.explorationRun || this.explorationRun.visited.includes(zoneKey)) return false;
    const zone = catalog.getZone(regionId, zoneKey);
    if (!zone || !catalog.canEnterZone(this.explorationKnownState, regionId, zone)) return false;
    this.explorationRun.visited.push(zoneKey);
    catalog.add(this.explorationKnownState, 'visited', zoneKey);
    if (this.hooks.toast) this.hooks.toast(`REGION DISCOVERED: ${zone.name}`);
    if (this.hooks.onExploration) this.hooks.onExploration('visited', zoneKey);
    return true;
  }

  _updateExploration() {
    const catalog = this.explorationCatalog || (window.WorldExploration ? WorldExploration : null);
    const regionId = this.explorationRegionId || this.region.id;
    if (!catalog || !this.explorationRun || !this.player || !this.player.alive) return;
    const P = this.player;
    const zone = catalog.zoneAt(regionId, P.x, P.y, this.world.size);
    if (zone && zone.regionId === regionId && catalog.canEnterZone(this.explorationKnownState, regionId, zone)) {
      this._discoverZone(zone.key);
      this.activeZone = zone;
    }
    for (const chest of this.explorationChests) {
      if (chest.opened) continue;
      const chestZone = catalog.getZone(regionId, chest.zoneKey || chest.zoneId);
      if (chestZone && !catalog.canEnterZone(this.explorationKnownState, regionId, chestZone)) continue;
      const activeHidden = this.activeLevel && this.activeLevel.type === 'hidden' &&
        this.activeLevel.zoneKey === chest.zoneKey;
      const revealed = chest.revealed || this.explorationRun.visited.includes(chest.zoneKey) || activeHidden;
      if (!revealed) continue;
      chest.revealed = true;
      const radius = P.pickupRadius() + 24;
      if ((P.x - chest.x) ** 2 + (P.y - chest.y) ** 2 > radius * radius) continue;
      chest.opened = true;
      this.explorationRun.chests.push(chest.id);
      catalog.add(this.explorationKnownState, 'chests', chest.id);
      if (this.hooks.onExploration) this.hooks.onExploration('chests', chest.id);
      const reward = chest.reward || 10;
      if (this.adventure) this.adventure.coins += reward;
      if (this.hooks.onCoinPickup) this.hooks.onCoinPickup(reward);
      if (this.hooks.toast) this.hooks.toast(`HIDDEN CHEST FOUND! +${reward} COINS`);
      if (window.Effects) Effects.text(chest.x, chest.y - 30, `+${reward}`, '#ffe148', 18);
      if (window.AudioSys) AudioSys.coin();
    }
    if (this.atlasRun) this._updateAtlasResources();
    if (!this.activeLevel || catalog.has({ completed: this.explorationRun.completed }, 'completed', this.activeLevel.id)) return;
    const type = this.activeLevel.type;
    let complete = false;
    if (type === 'normal' || type === 'elite' || type === 'hidden') {
      complete = this.explorationRun.picked[type] >= this.activeLevel.target;
    } else if (type === 'boss') complete = this.bossKills > 0;
    if (!complete) return;
    this.explorationRun.completed.push(this.activeLevel.id);
    if (this.hooks.toast) this.hooks.toast(`${this.activeLevel.name.toUpperCase()} COMPLETE!`);
  }

  _updateAtlasResources() {
    if (!this.atlasRun || !window.WorldAtlas || !this.player || !this.player.alive) return;
    const P = this.player;
    for (const node of this.atlasResources) {
      if (node.collected) continue;
      const zone = WorldAtlas.getZone(this.explorationRegionId, node.zoneKey);
      if (!zone || !WorldAtlas.canEnterZone(this.explorationKnownState, this.explorationRegionId, zone)) continue;
      const radius = P.pickupRadius() + 18;
      if ((P.x - node.x) ** 2 + (P.y - node.y) ** 2 > radius * radius) continue;
      const eventMultiplier = this.atlasEnvironment && this.atlasEnvironment.resourceMul || 1;
      const projectMultiplier = this.atlasProjectBonuses && this.atlasProjectBonuses.resourceMul || 1;
      const baseMultiplier = this.atlasBonuses && this.atlasBonuses.resourceMul || 1;
      const amount = Math.max(1, Math.round(node.amount * eventMultiplier * projectMultiplier * baseMultiplier));
      let accepted = true;
      if (this.hooks.onAtlasResource) {
        try { accepted = this.hooks.onAtlasResource(node, amount) !== false; }
        catch (error) { accepted = false; }
      }
      if (!accepted) continue;
      node.collected = true;
      this.explorationRun.resources.push(node.id);
      if (this.hooks.toast) this.hooks.toast(`${node.name.toUpperCase()} +${amount}`);
      if (window.Effects) Effects.text(node.x, node.y - 24, `+${amount} ${node.type.toUpperCase()}`, '#d8f5b0', 16);
      if (window.AudioSys) AudioSys.coin();
    }
  }

  _updateAtlasSystems() {
    if (!this.atlasRun || !this.atlasDirector) return;
    const sample = this.atlasDirector.update(this.elapsed);
    this.atlasEnvironment = sample;
    this.atlasEvent = sample.event || null;
    if (sample.started && sample.started.id !== this._atlasEventId) {
      this._atlasEventId = sample.started.id;
      if (this.hooks.toast) this.hooks.toast(`MAP EVENT: ${sample.started.title}`);
      if (sample.started.type === 'chest-pulse') {
        for (const chest of this.explorationChests) chest.revealed = true;
      } else if (sample.started.type === 'monster-migration') this._spawnRivalRush();
    }
  }

  _applyAtlasBonuses() {
    if (!this.atlasRun || !this.player || !this.player.alive || !window.WorldAtlas) return;
    const P = this.player;
    const terrain = WorldAtlas.terrainAt(this.explorationRegionId, P.x, P.y, this.world.size, this.activeZone);
    const bonuses = this.atlasBonuses || {};
    P.adventureSpeed *= (Number(bonuses.speed) || 1) * (Number(terrain.speed) || 1);
    P.adventureBoostCost *= Math.max(0.5, 1 - (Number(bonuses.boostEfficiency) || 0));
  }

  _drawAtlasTerrain(ctx) {
    if (!this.atlasRun || !this.atlasWorld || !this.atlasGenerated || !window.WorldAtlas) return;
    const generated = this.atlasGenerated;
    const size = this.world.size;
    const colorFor = (type) => type === 'wood' ? '#8fc77e' : type === 'stone' ? '#b2b2c0' : '#c38be8';
    ctx.save();
    // Connected regions are real routes on the playable terrain.
    ctx.strokeStyle = '#f7f1c9';
    ctx.lineWidth = 18;
    ctx.globalAlpha = 0.55;
    ctx.setLineDash([28, 22]);
    for (const zone of generated.zones) {
      for (const connection of zone.connections) {
        const other = generated.zones.find((item) => item.id === connection);
        if (!other) continue;
        ctx.beginPath(); ctx.moveTo(zone.x * size, zone.y * size);
        ctx.lineTo(other.x * size, other.y * size); ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    for (const zone of generated.zones) {
      const x = zone.x * size, y = zone.y * size, radius = zone.r * size;
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = zone.terrainInfo.color;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = zone.terrainInfo.color;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(zone.name, x, y - radius * 0.62);
      for (const landmark of zone.landmarks) {
        const lx = landmark.x * size, ly = landmark.y * size;
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = ['river', 'water', 'ocean'].includes(landmark.type) ? '#65c8e8'
          : landmark.type === 'cave' || landmark.type === 'ship' ? '#71617f'
            : landmark.type === 'crystal' || landmark.type === 'portal' ? '#c38be8'
              : landmark.type === 'mountain' || landmark.type === 'volcano' ? '#9b8790' : '#77ad78';
        ctx.beginPath();
        if (['river', 'water', 'ocean'].includes(landmark.type)) ctx.ellipse(lx, ly, landmark.r * size, landmark.r * size * 0.55, 0, 0, Math.PI * 2);
        else if (landmark.type === 'village') ctx.rect(lx - 28, ly - 22, 56, 44);
        else ctx.arc(lx, ly, landmark.r * size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(landmark.name, lx, ly + 42);
      }
    }
    // Restored projects leave a visible golden landmark in the world.
    for (const project of generated.projects) {
      const zone = generated.zones[project.id.endsWith(':village') ? 0 : project.id.endsWith(':bridge') ? 1 : 2];
      if (!zone) continue;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#ffe38a'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(zone.x * size, zone.y * size, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff2b0'; ctx.font = 'bold 20px sans-serif';
      ctx.fillText('RESTORED', zone.x * size, zone.y * size + 92);
    }
    for (const node of this.atlasResources) {
      if (node.collected) continue;
      const zone = WorldAtlas.getZone(this.explorationRegionId, node.zoneKey);
      if (!zone || !WorldAtlas.canEnterZone(this.explorationKnownState, this.explorationRegionId, zone)) continue;
      const pulse = 1 + Math.sin(this.elapsed * 4 + node.x) * 0.12;
      ctx.save(); ctx.translate(node.x, node.y); ctx.rotate(Math.PI / 4); ctx.scale(pulse, pulse);
      ctx.globalAlpha = 0.95; ctx.fillStyle = colorFor(node.type);
      ctx.fillRect(-17, -17, 34, 34);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.strokeRect(-17, -17, 34, 34);
      ctx.restore();
    }
    ctx.restore();
  }

  _drawAtlasWeather(ctx, w, h) {
    if (!this.atlasRun || !this.atlasEnvironment) return;
    const environment = this.atlasEnvironment;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (environment.weather === 'fog') {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, 'rgba(225,238,235,0.08)');
      gradient.addColorStop(1, 'rgba(225,238,235,0.42)');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    }
    if (['rain', 'snow', 'embers', 'wind'].includes(environment.weather)) {
      const count = this.lowQuality ? 18 : 42;
      ctx.fillStyle = environment.weatherColor;
      for (let index = 0; index < count; index++) {
        const speed = environment.weather === 'rain' ? 420 : 70;
        const x = ((index * 97 + this.elapsed * (environment.weather === 'wind' ? 130 : 24)) % (w + 80)) - 40;
        const y = ((index * 53 + this.elapsed * speed) % (h + 60)) - 30;
        ctx.globalAlpha = 0.25 + (index % 4) * 0.1;
        if (environment.weather === 'snow') { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(x, y, environment.weather === 'rain' ? 2 : 5, environment.weather === 'rain' ? 18 : 5);
      }
    }
    ctx.restore();
  }

  _drawExplorationChests(ctx) {
    if (!this.explorationRun || !this.explorationChests) return;
    for (const chest of this.explorationChests) {
      if (chest.opened || (!chest.revealed && !this.explorationRun.visited.includes(chest.zoneKey) &&
        !(this.activeLevel && this.activeLevel.type === 'hidden' && this.activeLevel.zoneKey === chest.zoneKey))) continue;
      const bob = Math.sin(this.elapsed * 3 + chest.x) * 4;
      ctx.save();
      ctx.translate(chest.x, chest.y + bob);
      ctx.fillStyle = '#6d421f'; ctx.strokeStyle = '#ffe17b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-19, -12, 38, 25, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f3bd45'; ctx.fillRect(-20, -5, 40, 6);
      ctx.fillStyle = '#fff1a6'; ctx.fillRect(-3, -3, 6, 10);
      ctx.restore();
    }
  }

  start(region, skinId, supplies = [], challenge = null, options = {}) {
    this._resetInput();
    this.region = region;
    // The challenge is pinned to its start date and never affects online play.
    this.challenge = challenge ? { ...challenge } : null;
    this.runOptions = options && typeof options === 'object' ? { ...options } : {};
    this.activeStage = !this.challenge && !this.runOptions.online && this.runOptions.stageId && window.StageCatalog
      ? StageCatalog.getStage(this.runOptions.stageId) : null;
    this.candyMeadowRun = !!(this.runOptions.openWorld && this.runOptions.candyMeadow3d &&
      window.CandyMeadowAdventure && !this.challenge && !this.runOptions.online && !this.online &&
      !this.activeStage && !this.runOptions.atlasWorldId);
    this.openWorldRun = !!(this.runOptions.openWorld && (window.OpenWorld || this.candyMeadowRun) && !this.challenge &&
      !this.runOptions.online && !this.online && !this.activeStage && !this.runOptions.atlasWorldId);
    this.world.size = this.candyMeadowRun ? CandyMeadowAdventure.WORLD.size
      : this.openWorldRun && window.OpenWorld ? OpenWorld.WORLD.size : GameConfig.world.size;
    this.openWorld = null;
    if (this.openWorldRun) {
      // Open World is a real 3D level. WebGL failure still falls back to the
      // interactive 2D rendering path in Game._draw.
      this.renderer3dEnabled = this.runOptions.openWorld3d !== false;
    } else if (this.activeStage) {
      // A stage has its own immersion setting. The legacy renderer flag must
      // not accidentally re-enable WebGL after stage3d has been switched off.
      this.renderer3dEnabled = this.runOptions.stage3d !== false;
    } else if (typeof this.runOptions.render3d === 'boolean') {
      this.renderer3dEnabled = !!this.runOptions.render3d;
    }
    const requestedSeed = typeof this.runOptions.seed === 'string'
      ? this.runOptions.seed.trim().slice(0, 64) : '';
    const dailySeed = this.challenge && this.challenge.date ? `daily-${this.challenge.date}` : '';
    const checkpoint = this.runOptions.checkpoint && typeof this.runOptions.checkpoint === 'object'
      ? this.runOptions.checkpoint : null;
    const checkpointState = checkpoint && checkpoint.state ? checkpoint.state : checkpoint;
    const checkpointEligible = !!(window.RetentionSession && checkpointState && !this.challenge && !this.openWorldRun &&
      !this.runOptions.online && !this.online && !requestedSeed && !this.runOptions.atlasWorldId);
    const checkpointId = checkpoint && typeof checkpoint.runId === 'string' ? checkpoint.runId : '';
    const checkpointSeed = checkpointEligible && (checkpointId || checkpointState.runSeed)
      ? String(checkpointId || checkpointState.runSeed) : '';
    const seed = requestedSeed || dailySeed || checkpointSeed || Math.random().toString(36).slice(2, 10);
    this.runSeed = seed;
    this.checkpointRestoreFailed = false;
    this.friendSeed = requestedSeed || null;
    // Ordinary runs retain the original Math.random behavior. Explicit friend
    // seeds and daily challenges use a local, reproducible gameplay RNG.
    this._random = requestedSeed || dailySeed
      ? (window.WorldModes ? WorldModes.seededRandom(seed) : () => Math.random())
      : () => Math.random();
    this.trace = { seed, events: [], partial: false, region: region.id, worldSeed: seed };
    this.exploration = this._initExploration(this.openWorldRun
      ? { ...this.runOptions, noExploration: true, atlasWorldId: null } : (this.runOptions || {}));
    if (this.openWorldRun) this.renderer3dEnabled = this.runOptions.openWorld3d !== false;
    else if (this.atlasRun) this.renderer3dEnabled = false;
    else if (!this.activeStage && !this.challenge && !this.runOptions.online && !this.online &&
      typeof this.runOptions.adventure3d === 'boolean') {
      // Ordinary Play Adventure has its own default-on 3D preference. Direct
      // legacy callers that only supply render3d keep the old behavior.
      this.renderer3dEnabled = this.runOptions.adventure3d;
    }
    this.foods = [];
    this.snakes = [];
    this.boss = null;
    this.world.boss = null;
    this.bossSpawned = false;
    this.elapsed = 0;
    // Daily challenge runs stay deterministic; field events are for regular
    // solo adventures only and never affect online or replay-scored matches.
    const fieldEventConfig = GameConfig.fieldEvents || {};
    this.fieldEvents = !this.challenge && fieldEventConfig.enabled !== false && window.FieldEvents
      ? new FieldEvents.Director(this.trace.seed, fieldEventConfig) : null;
    if (this.atlasRun || this.openWorldRun) this.fieldEvents = null;
    this.fieldEvent = null;
    this.worldMechanic = !this.atlasRun && !this.openWorldRun && window.WorldModes ? WorldModes.mechanic(region.id) : null;
    this.worldDirector = !this.challenge && !this.atlasRun && !this.openWorldRun && window.WorldModes
      ? new WorldModes.Director(seed, region.id) : null;
    this.worldEvent = null;
    this.worldWarning = null;
    this.worldEventLog = [];
    this._bossJustSpawned = false;
    this._activeBuildDraft = null;
    this._activeRiskOffer = null;
    this.riskPortals = [];
    this._lastAutoCheckpointAt = 0;
    this.retentionAllowed = !!(window.RetentionSession && !this.challenge && !this.openWorldRun && !this.runOptions.online &&
      !this.online && !requestedSeed && !this.atlasRun);
    this.retention = this.retentionAllowed ? RetentionSession.createState(seed) : null;
    this.friendGhost = null;
    this._ghostRender = null;
    if (window.RetentionSession && !this.challenge && !this.openWorldRun && !this.runOptions.online && !this.online) {
      const requestedGhost = this.runOptions.friendGhost || (requestedSeed && RetentionSession.getGhost(requestedSeed));
      this.friendGhost = requestedGhost ? RetentionSession.normalizeGhost(requestedGhost) : null;
    }
    const objectiveConfig = GameConfig.runObjectives || {};
    const guidedStep = this.onboarding && !this.challenge && window.Onboarding
      ? window.Onboarding.STEPS[Number(this.onboarding.step) - 1] : null;
    // Guided objectives are required even when optional run goals are disabled;
    // otherwise a player could never complete the first-run path.
    this.runObjective = !this.challenge && !this.atlasRun && !this.openWorldRun && (objectiveConfig.enabled !== false || guidedStep) && window.RunObjectives
      ? new RunObjectives.Objective(this.trace.seed, guidedStep ? { ...guidedStep, reward: 0 } : null, this.region.id) : null;
    if (this.activeStage && window.RunObjectives) {
      this.runObjective = new RunObjectives.Objective(this.trace.seed, {
        id: this.activeStage.id, type: 'score', target: this.activeStage.target,
        title: `STAGE ${String(this.activeStage.number).padStart(2, '0')} · ${this.activeStage.name}`,
        description: `Reach ${this.activeStage.target} points`, reward: this.activeStage.reward,
      }, this.region.id);
      this.runObjective.guided = false;
      this._stageScore = 0;
    } else this._stageScore = 0;
    if (this.onboarding && !this.challenge) {
      this.onboarding = { ...this.onboarding, runId: this.trace.seed };
    } else this.onboarding = null;
    this.comboCount = 0;
    this.comboBest = 0;
    this.comboWindowBonus = 0;
    this._lastComboAt = -Infinity;
    this._comboPaid = new Set();
    this._goldenPaid = new Set();
    this.evolutions = 0;
    this.bossKills = 0;
    this.rivalKills = 0;
    this.bossScore = 0;
    this._koStreak = 0;
    this._lastKoAt = -Infinity;
    this.upgradeAt = GameConfig.evolution.firstAt;
    this.running = true;
    this.paused = false;
    Effects.clear();
    this.lowQuality = false;
    this._fpsAcc = 0; this._fpsN = 0; this._fpsTime = 0;
    this._dying = 0;
    this._deathSummary = null;
    if (window.AudioSys) {
      if (AudioSys.setComboLayer) AudioSys.setComboLayer(0);
      if (AudioSys.setBossAtmosphere) AudioSys.setBossAtmosphere(false);
    }

    const cx = this.activeZone ? this.activeZone.x * this.world.size : this.world.size / 2;
    const cy = this.activeZone ? this.activeZone.y * this.world.size : this.world.size / 2;
    this.player = new Snake(cx, cy, 0, {
      name: 'You', skin: skinId, isPlayer: true,
      color: '#4fc9ff', lengthSegs: GameConfig.snake.startSegs,
    });
    this.snakes.push(this.player);
    if (this.atlasRun && this.atlasBonuses) {
      this.player.up.shield += Math.max(0, Math.floor(Number(this.atlasBonuses.shield) || 0));
      const growth = Math.max(0, Number(this.atlasBonuses.growth) || 0);
      if (growth) this.player.grow(growth);
    }
    this._stageScore = Math.floor(this.player.score || 0);
    this._ghostPath = [{ t: 0, x: this.player.x, y: this.player.y, a: this.player.angle }];
    this._lastGhostPathAt = 0;

    const skins = Sprites.skinDefs.map(s => s.id);
    const colors = Sprites.skinDefs.map(s => s.hue);
    const botCount = this.openWorldRun ? 0 : GameConfig.bots.count;
    for (let i = 0; i < botCount; i++) {
      const a = this._random() * Math.PI * 2;
      const r = 500 + this._random() * 1200;
      const segs = GameConfig.snake.botSegsMin +
        this._random() * (GameConfig.snake.botSegsMax - GameConfig.snake.botSegsMin);
      const s = new Snake(
        cx + Math.cos(a) * r, cy + Math.sin(a) * r,
        this._random() * Math.PI * 2,
        {
          name: BOT_NAMES[i % BOT_NAMES.length],
          skin: skins[(i + 1) % skins.length],
          color: colors[(i + 1) % colors.length],
          lengthSegs: segs,
        });
      this.snakes.push(s);
    }

    this.adventure = new AdventurePowerups(this, supplies);
    this.world.adventure = this.adventure;
    if (this.openWorldRun) {
      const uiController = window.__UI || (typeof UI !== 'undefined' ? UI : null);
      const saveKey = this.candyMeadowRun ? 'candyMeadow3d' : 'openWorld';
      const catalog = this.candyMeadowRun ? CandyMeadowAdventure : OpenWorld;
      const initialState = this.runOptions.openWorldState ||
        (this.runOptions.candyMeadowState && this.candyMeadowRun ? this.runOptions.candyMeadowState :
          uiController && uiController.save && uiController.save[saveKey]);
      const onChange = (state, reason, reward, previous) => {
        if (this.runOptions.onOpenWorldChange) {
          this.runOptions.onOpenWorldChange(state, reason, reward, this);
          return;
        }
        // A failed write (or a cloud merge) can replace UI.save. Always commit
        // to the current object so later quests cannot write into a stale save.
        const save = uiController && uiController.save;
        if (!save) return;
        const before = JSON.stringify({ ...save, [saveKey]: previous || save[saveKey] });
        save[saveKey] = state;
        if (reward && reward.coins) save.coins += Math.max(0, Math.floor(reward.coins));
        try { uiController.persist(); }
        catch (error) {
          uiController.save = JSON.parse(before);
          if (window.Quests) Quests.rebind(uiController.save);
          throw error;
        }
      };
      this.openWorld = catalog.create({
        state: initialState,
        onChange,
        onEvent: (type, detail) => {
          if (this.hooks.onOpenWorld) this.hooks.onOpenWorld(type, detail, this);
        },
        onError: () => {
          if (uiController && uiController.save && this.openWorld) uiController.save[saveKey] = this.openWorld.state;
        },
      });
      this.openWorld.attach(this);
    }
    if (this.candyMeadowRun && this.openWorld) this.openWorld.populateFood(this);
    else for (let i = 0; i < GameConfig.world.foodCount; i++) this._spawnFood();
    Effects.spawnRing(this.player.x, this.player.y, '#4fc9ff');
    const renderWorld = this.atlasWorld || region;
    this.hexPattern = Sprites.buildHexPattern(this.ctx, renderWorld.base, renderWorld.line);
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.view = this._cameraView(this.player.lengthSegs);

    if (checkpointEligible) {
      try { this.restoreCheckpoint(checkpointState); }
      catch (error) {
        // Restoration can fail after partially assigning nested state. Start a
        // genuinely fresh run instead of leaving a half-restored player behind.
        const fallbackOptions = { ...(this.runOptions || {}) };
        delete fallbackOptions.checkpoint;
        delete fallbackOptions.resumeOptions;
        delete fallbackOptions.friendGhost;
        this.start(region, skinId, supplies, challenge, fallbackOptions);
        this.checkpointRestoreFailed = true;
        console.warn('Retention checkpoint could not be restored; starting fresh.', error);
        return;
      }
    }
    if (window.Analytics) Analytics.gameStart(this.region.id, skinId, {
      mode: this.challenge ? 'challenge' : 'solo',
      guideStep: this.onboarding ? this.onboarding.step : null,
    });
    if (this.boss && this.boss.alive && window.AudioSys && AudioSys.setBossAtmosphere) {
      AudioSys.setBossAtmosphere(true);
    }
    this._beginLoop();
    this.focusInput();
    if (window.AudioSys) AudioSys.init();
  }

  /* ---------------- Device-local retention ---------------- */
  _retentionActive() {
    return !!(this.retentionAllowed && this.retention && this.player && this.player.alive &&
      !this.challenge && !this.online && !(this.runOptions && this.runOptions.online) && !this.friendSeed);
  }

  _requestCheckpoint(reason) {
    if (!this._retentionActive() || !this.hooks.onCheckpoint) return false;
    try { return this.hooks.onCheckpoint(this, reason) !== false; }
    catch (error) {
      // Persistence is an enhancement; a quota or serialization failure must
      // never interrupt the simulation or its input handling.
      console.warn('Retention checkpoint failed; continuing without it.', error);
      return false;
    }
  }

  _grantRetentionReward(reward, label = '') {
    if (!reward) return;
    const coins = Math.max(0, Math.floor(Number(reward.coins) || 0));
    if (coins) {
      if (this.adventure) this.adventure.coins += coins;
      if (this.hooks.onCoinPickup) this.hooks.onCoinPickup(coins);
      if (window.AudioSys) AudioSys.coin();
    }
    const xp = Math.max(0, Math.floor(Number(reward.xp) || 0));
    if (xp && this.hooks.onRetentionProgress) this.hooks.onRetentionProgress({ xp, unlock: 1 });
    if (reward.item && this.adventure && this.player && this.player.alive) {
      this.adventure.collect(reward.item);
    }
    if (label && this.hooks.toast) this.hooks.toast(label);
    if (window.Effects) Effects.haptic(this.lowQuality ? 8 : [12, 20, 28]);
  }

  _recordGhostPath() {
    if (!this.player || !Array.isArray(this._ghostPath)) return;
    if (this.elapsed - this._lastGhostPathAt < 0.5 && this.player.alive) return;
    // Keep the beginning and end while bounding the shared URL payload.
    if (this._ghostPath.length >= 96) {
      this._ghostPath = this._ghostPath.filter((point, index) => index % 2 === 0);
    }
    this._ghostPath.push({ t: Math.round(this.elapsed * 100) / 100,
      x: Math.round(this.player.x * 10) / 10, y: Math.round(this.player.y * 10) / 10,
      a: Math.round(this.player.angle * 1000) / 1000 });
    this._lastGhostPathAt = this.elapsed;
  }

  _updateFriendGhost() {
    const ghost = this.friendGhost;
    if (!ghost || !window.RetentionSession) { this._ghostRender = null; return; }
    const point = RetentionSession.ghostAt(ghost, this.elapsed);
    if (!point) { this._ghostRender = null; return; }
    const past = (ghost.path || []).filter((item) => item.t <= this.elapsed).slice(-10).reverse();
    // Keep the serialized challenge immutable. Only this separate render copy
    // receives derived trail/visibility fields; it is never added to snakes.
    this._ghostRender = Object.assign({}, ghost, point, {
      visible: true, alive: true, isGhost: true, isPlayer: false,
      targetAngle: point.a, radius: 13, baseRadius: 13,
      spacing: GameConfig.snake.spacing, color: ghost.color || '#8dc9dc',
      up: { speed: 0, shield: 0, magnet: 0, efficiency: 0 },
      lengthSegs: Math.max(4, Math.min(40, ghost.length || 26)),
      boosting: false, boostSmooth: 0, spawnGuard: 0,
      trail: [{ x: point.x, y: point.y }, ...past.map((item) => ({ x: item.x, y: item.y }))],
    });
  }

  _drawFriendGhost(ctx) {
    const ghost = this._ghostRender;
    if (!ghost || !ghost.visible || !ghost.trail || ghost.trail.length < 2) return;
    ctx.save();
    ctx.globalAlpha = this.lowQuality ? 0.24 : 0.42;
    this._drawSnake(ctx, ghost);
    ctx.restore();
    ctx.save();
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#173c55aa';
    const label = `GHOST ${ghost.name} · ${ghost.score}`;
    ctx.strokeText(label, ghost.x, ghost.y - 42);
    ctx.fillStyle = '#e8f7ff';
    ctx.fillText(label, ghost.x, ghost.y - 42);
    ctx.restore();
  }

  _comboWindow() {
    const configured = GameConfig.combo && GameConfig.combo.windowSec || 4;
    const bonus = this.retentionAllowed && this.retention && !this.challenge && !this.online &&
      !this.friendSeed && !(this.runOptions && this.runOptions.online)
      ? Math.max(0, this.comboWindowBonus || 0) : 0;
    return configured + bonus;
  }

  _scoreMultiplier(snake) {
    const eligible = this.retentionAllowed && this.retention && !this.challenge && !this.online && !this.friendSeed &&
      !(this.runOptions && this.runOptions.online);
    return eligible ? Math.max(1, Number(snake && snake.retentionScoreMul) || 1) : 1;
  }

  _updateRetention() {
    if (!this._retentionActive()) return;
    const completed = RetentionSession.updateMilestones(this.retention, this.elapsed, this.comboBest);
    for (const reward of completed) {
      this._grantRetentionReward(reward, `MILESTONE: ${reward.title}  +${reward.coins} COINS`);
    }
    this._updateRiskState();
    if (this.paused || !this.player.alive) return;
    const choice = RetentionSession.scheduleChoice(this.retention, this.elapsed, {
      bossJustSpawned: this._bossJustSpawned,
      hasActiveRisk: !!(this.retention && this.retention.activeRisk),
    });
    this.retention = choice.state;
    this._bossJustSpawned = false;
    if (choice.type === 'upgrade' && this.hooks.showBuildUpgrade) {
      this._activeBuildDraft = choice.draft;
      this.pause();
      this.hooks.showBuildUpgrade(choice.draft);
    } else if (choice.type === 'risk' && this.hooks.showRiskChoice) {
      this._activeRiskOffer = choice.offer;
      this.pause();
      this.hooks.showRiskChoice(choice.offer);
    }
  }

  _completeRisk(risk, message) {
    if (!risk || !this.retention || this.retention.activeRisk !== risk) return;
    this.retention.completedRisks.push(risk.id);
    this.retention.completedRisks = this.retention.completedRisks.slice(-30);
    this.retention.activeRisk = null;
    this.riskPortals = this.riskPortals.filter((portal) => portal.riskId !== risk.id);
    if (risk.type === 'hidden') {
      this.snakes = this.snakes.filter((snake) => snake.guardRiskId !== risk.id);
    }
    if (risk.coins) this._grantRetentionReward({ coins: risk.coins, xp: 3 }, message || `RISK REWARD: +${risk.coins} COINS`);
    else if (message && this.hooks.toast) this.hooks.toast(message);
  }

  _updateRiskState() {
    const risk = this.retention && this.retention.activeRisk;
    if (!risk || !this.player || !this.player.alive) return;
    if (risk.type === 'elite') {
      risk.remaining = this.snakes.filter((snake) => snake.alive && snake.eliteRiskId === risk.id).length;
      if (risk.remaining === 0) this._completeRisk(risk, `ELITE WAVE CLEARED! +${risk.coins} COINS`);
      return;
    }
    if (risk.type === 'golden') {
      const remaining = this.foods.filter((food) => food.riskTrailId === risk.id);
      risk.remaining = remaining.length;
      if (this.elapsed >= risk.expiresAt) {
        this.foods = this.foods.filter((food) => food.riskTrailId !== risk.id);
        this._completeRisk(risk, 'GOLDEN TRAIL EXPIRED — NO PENALTY');
      } else if (!remaining.length) {
        if (risk.collected >= risk.total) this._completeRisk(risk, `GOLDEN TRAIL COMPLETE! +${risk.coins} COINS`);
        else this._completeRisk(risk, 'GOLDEN TRAIL ENDED — NO PENALTY');
      }
      return;
    }
    if (risk.type === 'hidden') {
      const portal = this.riskPortals.find((item) => item.riskId === risk.id);
      if (!portal) { this.retention.activeRisk = null; return; }
      risk.remaining = 1;
      if (Math.hypot(this.player.x - portal.x, this.player.y - portal.y) < this.player.radius + portal.r) {
        this._completeRisk(risk, `HIDDEN ENTRANCE OPENED! +${risk.coins} COINS`);
      } else if (this.elapsed >= risk.expiresAt) {
        this.riskPortals = this.riskPortals.filter((item) => item.riskId !== risk.id);
        this._completeRisk(risk, 'HIDDEN ENTRANCE CLOSED — NO PENALTY');
      }
    }
  }

  acceptRiskEvent(offer) {
    const riskOffer = this._activeRiskOffer;
    if (!this._retentionActive() || !riskOffer || !this.retention ||
        (offer && offer.id && offer.id !== riskOffer.id)) return false;
    const risk = { ...riskOffer, acceptedAt: this.elapsed, remaining: 0, collected: 0, total: 0 };
    this.retention.activeRisk = risk;
    if (risk.type === 'elite') {
      risk.total = 2;
      for (let index = 0; index < 2; index++) {
        const angle = this._random() * Math.PI * 2;
        const snake = new Snake(
          Math.max(100, Math.min(this.world.size - 100, this.player.x + Math.cos(angle) * 430)),
          Math.max(100, Math.min(this.world.size - 100, this.player.y + Math.sin(angle) * 430)),
          angle + Math.PI,
          { name: `Elite ${index + 1}`, skin: 'crimson-shark', color: '#ff5a4f', lengthSegs: 64 });
        snake.isElite = true;
        snake.eliteRiskId = risk.id;
        snake.speedBase *= 1.18;
        snake.spawnGuard = 1.5;
        this.snakes.push(snake);
      }
    } else if (risk.type === 'golden') {
      risk.total = 8;
      risk.expiresAt = this.elapsed + risk.duration;
      for (let index = 0; index < 8; index++) {
        const along = (index - 3.5) * 68;
        const x = Math.max(70, Math.min(this.world.size - 70,
          this.player.x + Math.cos(this.player.angle) * (180 + along)));
        const y = Math.max(70, Math.min(this.world.size - 70,
          this.player.y + Math.sin(this.player.angle) * (180 + along)));
        this.foods.push({ x, y, r: 6, value: 1.2, score: 12, glow: 1,
          phase: index * 0.4, riskTrailId: risk.id });
      }
    } else if (risk.type === 'hidden') {
      risk.expiresAt = this.elapsed + risk.duration;
      const angle = this.player.angle + Math.PI / 2;
      const portal = {
        id: `portal-${risk.id}`, riskId: risk.id, coins: risk.coins,
        x: Math.max(100, Math.min(this.world.size - 100, this.player.x + Math.cos(angle) * 420)),
        y: Math.max(100, Math.min(this.world.size - 100, this.player.y + Math.sin(angle) * 420)), r: 42,
      };
      this.riskPortals.push(portal);
      const guard = new Snake(portal.x + 90, portal.y, Math.PI,
        { name: 'Portal Guard', skin: 'shadow-lynx', color: '#7d8cff', lengthSegs: 44 });
      guard.isRiskGuard = true;
      guard.guardRiskId = risk.id;
      guard.speedBase *= 1.1;
      this.snakes.push(guard);
    }
    this._activeRiskOffer = null;
    if (this.hooks.toast) this.hooks.toast(`${risk.title} ACCEPTED — ${risk.reward}`);
    this.resume();
    return true;
  }

  declineRiskEvent() {
    if (!this._retentionActive() || !this.retention || !this._activeRiskOffer) return false;
    this.retention.declinedRisks += 1;
    this._activeRiskOffer = null;
    this.resume();
    if (this.hooks.toast) this.hooks.toast('Risk declined — no penalty, keep exploring.');
    return true;
  }

  _drawRetentionRisks(ctx) {
    for (const portal of this.riskPortals || []) {
      const pulse = this.lowQuality ? 0 : Math.sin(this.elapsed * 4) * 4;
      ctx.save();
      ctx.translate(portal.x, portal.y);
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, portal.r + pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, portal.r - 9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff3bd';
      ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(`HIDDEN +${portal.coins}`, 0, -portal.r - 12);
      ctx.restore();
    }
    for (const snake of this.snakes || []) {
      if (!snake.alive || !snake.isElite) continue;
      ctx.save();
      ctx.strokeStyle = '#ff5a4f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(snake.x, snake.y, snake.radius + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  /* Shared render/update loop (solo + online) */
  _beginLoop() {
    this._resize();
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    // Keep the old collision-safe step size, but do not let a slow renderer
    // slow the simulation down with it. A 3D frame can take hundreds of ms on
    // a low-end device; without catch-up, the snake appears to only turn while
    // barely moving. Rendering still happens once per animation frame.
    const maxStep = 0.034;
    const maxCatchup = 0.5;
    let accumulator = 0;
    const loop = (t) => {
      if (!this.running) return;
      const realDt = Math.max(0.001, (t - this.last) / 1000 || 0.016);
      this.last = t;
      if (!this.paused) {
        // Bound catch-up after a suspended tab or a long blocking frame. The
        // excess is discarded rather than causing a runaway spiral of death.
        accumulator = Math.min(maxCatchup, accumulator + realDt);
        let remaining = accumulator;
        while (remaining > 0 && this.running && !this.paused) {
          const dt = Math.min(maxStep, remaining);
          remaining = Math.max(0, remaining - dt);
          const finalStep = remaining <= 0.000001;
          if (finalStep) remaining = 0;
          if (this._dying > 0) {
            // Slow-motion death cam: world crawls while the timer ticks normally
            this.elapsed += dt * 0.22;
            this._dying -= dt;
            this._update(dt * 0.22, finalStep ? realDt : 0, finalStep);
            if (this._dying <= 0) this._finalizeDeath();
          } else {
            this.elapsed += dt;
            this._update(dt, finalStep ? realDt : 0, finalStep);
          }
        }
        accumulator = this.paused || !this.running ? 0 : remaining;
      } else accumulator = 0;
      this._draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    this.paused = false;
    if (this.player) this.player.boosting = false;
    this._resetInput();
    cancelAnimationFrame(this.raf);
  }

  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    if (this.player) this.player.boosting = false;
    this._resetInput();
    this._requestCheckpoint('pause');
  }

  resume() {
    if (!this.running) return;
    this.paused = false;
    this.last = performance.now();
    this.focusInput();
  }

  focusInput() {
    this.canvas.focus({ preventScroll: true });
  }

  setDirection(angle, pointer, mode = 'pad') {
    if (!this.running || this.paused || !this.player || !this.player.alive || !Number.isFinite(angle)) return;
    this.player.targetAngle = angle;
    this.steerMode = mode === 'joystick' ? 'joystick' : 'pad';
    this._pointerActive = false;
    this._mouseTakeoverOrigin = pointer || (this._mouseClient && { ...this._mouseClient });
  }

  setBoost(on) {
    if (this.player && this.player.alive && !this.paused) {
      if (on && !this.player.boosting) Effects.haptic(12);
      this.player.boosting = !!on;
    }
  }

  /* ---------------- Input ---------------- */
  _resetInput() {
    this.keys = {};
    this.steerMode = 'mouse';
    this._pointerActive = false;
    this._pointerClient = null;
    this._mouseTakeoverOrigin = null;
    this._steerTouchId = null;
    this._lastPointerType = null;
  }

  _steeringKeysHeld() {
    return ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd']
      .some((key) => this.keys[key]);
  }

  _steeringKey(e) {
    const key = typeof e.key === 'string' ? e.key.toLowerCase() : '';
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(key)) {
      return key;
    }
    // An active input method may report "Process" instead of the character.
    return {
      ArrowLeft: 'arrowleft', ArrowRight: 'arrowright', ArrowUp: 'arrowup', ArrowDown: 'arrowdown',
      KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd',
    }[e.code] || '';
  }

  _setPointer(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    // Translate viewport coordinates into the canvas's CSS coordinate space.
    this.pointer.x = (clientX - r.left) * this.canvas.clientWidth / r.width;
    this.pointer.y = (clientY - r.top) * this.canvas.clientHeight / r.height;
    this._pointerClient = { x: clientX, y: clientY };
    return true;
  }

  _bindInput() {
    const c = this.canvas;
    // Track pointer aiming outside the canvas too, but never treat UI buttons
    // as steering input. A separate steering finger can coexist with BOOST.
    const trackPointer = (e) => {
      const mouse = e.pointerType !== 'touch';
      if (mouse) this._mouseClient = { x: e.clientX, y: e.clientY };
      if (!this.running || this.paused || !this.player || !this.player.alive) return;

      // Keyboard steering takes priority while a direction is held. Even a
      // one-pixel trackpad movement must not take control away from the key.
      if (mouse && this.steerMode === 'keys' && this._steeringKeysHeld()) {
        this._mouseTakeoverOrigin = { x: e.clientX, y: e.clientY };
        if (e.type === 'pointerdown' && e.target === c) this.focusInput();
        return;
      }
      if (e.target && e.target.closest && e.target.closest('button, #steerPad, #joystick')) return;
      if (mouse && e.type === 'pointermove' && ['keys', 'pad', 'joystick'].includes(this.steerMode)) {
        if (!this._mouseTakeoverOrigin) {
          this._mouseTakeoverOrigin = { x: e.clientX, y: e.clientY };
          return;
        }
        // After releasing a key, only a deliberate mouse move takes over.
        const dx = e.clientX - this._mouseTakeoverOrigin.x;
        const dy = e.clientY - this._mouseTakeoverOrigin.y;
        if (Math.hypot(dx, dy) < POINTER_TAKEOVER_PX) return;
      }
      if (e.type === 'pointermove' && mouse && this.steerMode === 'mouse' &&
          this._lastPointerType === e.pointerType && this._pointerClient &&
          e.clientX === this._pointerClient.x && e.clientY === this._pointerClient.y) return;
      if (e.type === 'pointerdown' && e.target === c) this.focusInput();
      if (e.pointerType === 'touch') {
        if (e.type === 'pointerdown') {
          if (this._steerTouchId !== null) return;
          const r = c.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right ||
              e.clientY < r.top || e.clientY > r.bottom) return;
          this._steerTouchId = e.pointerId;
        } else if (e.pointerId !== this._steerTouchId) {
          return;
        }
      }
      if (!this._setPointer(e.clientX, e.clientY)) return;
      this._pointerActive = true;
      this._lastPointerType = e.pointerType;
      this._mouseTakeoverOrigin = null;
      this.steerMode = 'mouse';
      // Also handle taps and quick input that can occur between two frames.
      this._steerPlayer();
    };
    const releaseTouch = (e) => {
      if (e.pointerType !== 'touch' || e.pointerId !== this._steerTouchId) return;
      this._steerTouchId = null;
      if (this.steerMode === 'mouse' && this._lastPointerType === 'touch') {
        this._pointerActive = false;
        this.steerMode = 'hold';
      }
    };
    window.addEventListener('pointermove', trackPointer);
    window.addEventListener('pointerdown', trackPointer);
    window.addEventListener('pointerup', releaseTouch);
    window.addEventListener('pointercancel', releaseTouch);
    window.addEventListener('keydown', (e) => {
      if (!this.running || this.paused || !this.player || !this.player.alive) return;
      const target = e.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = this._steeringKey(e);
      if (e.code === 'Space' && (!target || target.tagName !== 'BUTTON')) {
        e.preventDefault();
        this.setBoost(true);
      }
      if (key) {
        e.preventDefault();
        if (!this.keys[key]) {
          this.steerMode = 'keys';
          this._mouseTakeoverOrigin = this._mouseClient && { ...this._mouseClient };
        }
        this.keys[key] = true;
        if (this.steerMode === 'keys') this._steerPlayer();
      }
    });
    window.addEventListener('keyup', (e) => {
      const key = this._steeringKey(e);
      if (e.code === 'Space') this.setBoost(false);
      if (key) this.keys[key] = false;
    });
    window.addEventListener('resize', () => this._resize());
    const loseFocus = () => {
      this._resetInput();
      if (this.player) this.player.boosting = false;
      if (this.running && !this.paused && this.hooks.autoPause) this.hooks.autoPause();
    };
    window.addEventListener('blur', loseFocus);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') loseFocus();
    });
  }

  _steerPlayer(dt = 0.016) {
    const p = this.player;
    if (!p || !p.alive) return;
    const k = this.keys;

    // ---- Keyboard mode: ABSOLUTE directions (classic snake feel) ----
    // Up points the snake north, Left west, etc.; combos give diagonals.
    // Releasing every key holds the heading. The mouse can take over after a
    // deliberate move, but never while a direction key is still held.
    if (this.steerMode === 'keys') {
      const ax = (k['arrowright'] || k['d'] ? 1 : 0) - (k['arrowleft'] || k['a'] ? 1 : 0);
      const ay = (k['arrowdown'] || k['s'] ? 1 : 0) - (k['arrowup'] || k['w'] ? 1 : 0);
      if (ax || ay) p.targetAngle = Math.atan2(ay, ax);
      return;
    }
    if (['hold', 'pad', 'joystick'].includes(this.steerMode)) return;

    // ---- Mouse / touch mode: slither-style directional aim ----
    // The aim is the pointer direction from the snake's true screen
    // position (not screen center), so it stays accurate while the camera
    // is still catching up after a hard turn.
    if (!this._pointerActive) return; // no pointer yet: keep current heading
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return; // canvas not laid out yet: keep current heading
    const worldPerCss = (this.view || 1200) / w;
    const wx = (this.pointer.x - w / 2) * worldPerCss + this.cam.x;
    const wy = (this.pointer.y - h / 2) * worldPerCss + this.cam.y;
    const dx = wx - p.x, dy = wy - p.y;
    // deadzone in screen px (world delta / worldPerCss = screen px)
    if (Math.hypot(dx, dy) / worldPerCss > 24) p.targetAngle = Math.atan2(dy, dx);
  }

  /* ---------------- Local checkpoint continuation ---------------- */
  captureCheckpoint() {
    if (!this._retentionActive() || !this.player || !this.player.alive) return null;
    const copy = (value) => window.RetentionSession ? RetentionSession.clone(value) : value;
    const adventureKeys = ['slots', 'effects', 'items', 'projectiles', 'puddles', 'coins', 'bonusXp',
      'itemsCollected', 'itemsUsed', 'sizeFactor', 'fireTimer', 'spawnTimer', 'chestTimer',
      '_fullNoticeAt', 'hazards'];
    const adventure = {};
    if (this.adventure) for (const key of adventureKeys) adventure[key] = copy(this.adventure[key]);
    const directorKeys = ['nextTrailAt', 'trailCount', 'chainTarget', 'chains', 'active', 'warning', 'schedule', '_phase'];
    const worldDirector = {};
    if (this.worldDirector) for (const key of directorKeys) worldDirector[key] = copy(this.worldDirector[key]);
    const fieldKeys = ['firstAt', 'intervalMin', 'intervalMax', 'coinCount', 'coinLifetime', 'nextAt', 'active', 'lastId'];
    const fieldEvents = {};
    if (this.fieldEvents) for (const key of fieldKeys) fieldEvents[key] = copy(this.fieldEvents[key]);
    return copy({
      version: 1,
      runSeed: this.runSeed,
      regionId: this.region && this.region.id,
      stageId: this.activeStage ? this.activeStage.id : null,
      activeStage: this.activeStage || null,
      elapsed: this.elapsed,
      player: this.player,
      snakes: this.snakes,
      foods: this.foods,
      boss: this.boss,
      bossType: this.bossType || null,
      bossSpawned: this.bossSpawned,
      adventure,
      runObjective: this.runObjective || null,
      explorationRun: this.explorationRun || null,
      explorationKnownState: this.explorationKnownState || null,
      explorationChests: this.explorationChests || [],
      activeZone: this.activeZone || null,
      activeLevel: this.activeLevel || null,
      worldDirector,
      fieldEvents,
      worldEvent: this.worldEvent || null,
      worldWarning: this.worldWarning || null,
      fieldEvent: this.fieldEvent || null,
      worldEventLog: this.worldEventLog || [],
      trace: this.trace || null,
      onboarding: this.onboarding || null,
      comboCount: this.comboCount,
      comboBest: this.comboBest,
      comboWindowBonus: this.comboWindowBonus || 0,
      _lastComboAt: this._lastComboAt,
      _comboPaid: [...(this._comboPaid || [])],
      _goldenPaid: [...(this._goldenPaid || [])],
      evolutions: this.evolutions,
      bossKills: this.bossKills,
      rivalKills: this.rivalKills,
      bossScore: this.bossScore,
      _koStreak: this._koStreak,
      _lastKoAt: this._lastKoAt,
      upgradeAt: this.upgradeAt,
      _stageScore: this._stageScore || 0,
      retention: this.retention,
      friendGhost: this.friendGhost || null,
      riskPortals: this.riskPortals || [],
      ghostPath: this._ghostPath || [],
      _lastGhostPathAt: this._lastGhostPathAt,
      _lastAutoCheckpointAt: this._lastAutoCheckpointAt,
    });
  }

  restoreCheckpoint(state) {
    if (!this.retentionAllowed || !window.RetentionSession ||
        !RetentionSession.validCheckpointState(state, this.runSeed)) {
      throw new Error('Invalid retention checkpoint');
    }
    if (state.regionId && (!this.region || state.regionId !== this.region.id)) {
      throw new Error('Checkpoint region does not match the run');
    }
    const copy = (value) => RetentionSession.clone(value);
    this.runSeed = state.runSeed;
    this.elapsed = state.elapsed;
    if (state.stageId) {
      const stage = window.StageCatalog && StageCatalog.getStage(state.stageId);
      if (!stage) throw new Error('Checkpoint stage is no longer available');
      this.activeStage = stage;
    } else this.activeStage = null;
    this.trace = copy(state.trace) || { seed: this.runSeed, events: [], partial: false,
      region: this.region.id, worldSeed: this.runSeed };
    this.snakes = state.snakes.map((data) => {
      const snake = new Snake(0, 0, 0, {});
      return Object.assign(snake, copy(data));
    });
    this.player = this.snakes.find((snake) => snake.isPlayer) || this.snakes[0];
    if (state.player) Object.assign(this.player, copy(state.player));
    this.player.isPlayer = true;
    if (!this.snakes.includes(this.player)) this.snakes.unshift(this.player);
    for (const snake of this.snakes) {
      if (!snake.up) snake.up = { speed: 0, shield: 0, magnet: 0, efficiency: 0 };
      if (!Array.isArray(snake.trail)) snake.trail = [{ x: snake.x, y: snake.y }];
    }
    this.foods = copy(state.foods) || [];
    if (state.boss) {
      const prototype = state.boss.type === 'storm-hawk' ? HawkBoss.prototype : Boss.prototype;
      this.boss = Object.assign(Object.create(prototype), copy(state.boss));
    } else this.boss = null;
    this.world.boss = this.boss;
    if (state.adventure && this.adventure) {
      Object.assign(this.adventure, copy(state.adventure));
      this.adventure.game = this;
      this.world.adventure = this.adventure;
    }
    if (state.runObjective && window.RunObjectives) {
      const objective = new RunObjectives.Objective(this.trace.seed, null, this.region.id);
      this.runObjective = Object.assign(objective, copy(state.runObjective));
    } else this.runObjective = copy(state.runObjective) || null;
    const scalarKeys = ['bossType', 'bossSpawned', 'explorationRun', 'explorationKnownState',
      'explorationChests', 'activeZone', 'activeLevel', 'worldEvent', 'worldWarning', 'fieldEvent',
      'worldEventLog', 'onboarding', 'comboCount', 'comboBest', 'comboWindowBonus',
      'evolutions', 'bossKills', 'rivalKills', 'bossScore', '_koStreak', 'upgradeAt', '_stageScore',
      'riskPortals', '_lastGhostPathAt', '_lastAutoCheckpointAt'];
    for (const key of scalarKeys) if (Object.prototype.hasOwnProperty.call(state, key)) this[key] = copy(state[key]);
    this._lastComboAt = state._lastComboAt == null ? -Infinity : copy(state._lastComboAt);
    this._lastKoAt = state._lastKoAt == null ? -Infinity : copy(state._lastKoAt);
    this._ghostPath = copy(state.ghostPath) || [{ t: 0, x: this.player.x, y: this.player.y, a: this.player.angle }];
    this._comboPaid = new Set(copy(state._comboPaid) || []);
    this._goldenPaid = new Set(copy(state._goldenPaid) || []);
    if (state.worldDirector && this.worldDirector) Object.assign(this.worldDirector, copy(state.worldDirector));
    if (state.fieldEvents && this.fieldEvents) Object.assign(this.fieldEvents, copy(state.fieldEvents));
    this.retention = RetentionSession.normalizeState(state.retention, this.runSeed);
    this.retentionAllowed = true;
    this.friendGhost = state.friendGhost ? RetentionSession.normalizeGhost(state.friendGhost) : null;
    this._ghostRender = null;
    this._deathSummary = null;
    this._dying = 0;
    this._bossJustSpawned = false;
    this._activeBuildDraft = null;
    this._activeRiskOffer = null;
    this.running = true;
    this.paused = false;
    this._resetInput();
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.view = this._cameraView(this.player.lengthSegs);
    this._updateFriendGhost();
    return true;
  }

  /* Record the run's input trace for server-side replay validation.
   * Change-based with a 0.25 s floor (boost flips record immediately) so
   * continuous mouse aim cannot flood the payload; capped at 13000 events
   * to stay inside the API body limit — an over-cap trace is marked
   * partial and the server validates it as-is. */
  _recordTrace() {
    const trace = this.trace;
    if (!trace || !this.player || !this.player.alive) return;
    // The first frame can land a hair before the loop's start timestamp.
    const t = Math.max(0, Math.round(this.elapsed * 100) / 100);
    const a = Math.round(this.player.targetAngle * 1000) / 1000;
    const b = this.player.boosting ? 1 : 0;
    const last = trace.events[trace.events.length - 1];
    if (last && last[2] === b) {
      if (last[1] === a || t - last[0] < 0.25) return;
    }
    if (trace.events.length >= 13000) { trace.partial = true; return; }
    trace.events.push([t, a, b]);
  }

  /* ---------------- Update ---------------- */
  _update(dt, realDt = dt, notify = true) {
    if (this.candyMeadowRun) {
      this._updateCandyMeadow(dt, realDt, notify);
      return;
    }
    if (this.adventure) this.adventure.update(dt);
    this._applyAtlasBonuses();
    // A projectile can defeat the boss and open an evolution modal mid-tick.
    if (this.paused) return;
    this._bossJustSpawned = false;
    this._syncStageScore();
    if (this.player.alive) {
      if (this.runObjective) this.runObjective.update(this.elapsed);
      if (this.comboCount && this.elapsed - this._lastComboAt > this._comboWindow()) {
        this.comboCount = 0;
        this._comboPaid.clear();
        this._goldenPaid.clear();
        if (window.AudioSys) AudioSys.setComboLayer(0);
      }
    }
    this._updateWorldDirector();
    this._updateAtlasSystems();
    this._updateFieldEvents();
    this._updateExploration();
    this._steerPlayer(dt);
    this._recordTrace();
    this._applyWorldPhysics(dt);

    for (const s of this.snakes) {
      if (s.isPlayer) continue;
      updateBotAI(s, this.world, dt, this.foods, this.snakes, this._random);
    }
    for (const s of this.snakes) {
      const wasBoost = s.boosting;
      s.peakLength = Math.max(s.peakLength || 0, s.lengthSegs);
      s.step(dt, this.world);
      // Boost drops orbs at the tail
      if (s.alive && wasBoost && s.boostDropAcc >= GameConfig.snake.boostDropEvery) {
        s.boostDropAcc = 0;
        const tail = s.segment(s.trail.length - 1);
        const d = GameConfig.food.boostDrop;
        this.foods.push({
          x: tail.x, y: tail.y, r: d.r, value: d.value, score: d.score, glow: 3,
          phase: this._random() * Math.PI * 2,
        });
        // Boost afterimage sparks at the tail
        if (s.boostSmooth > 0.25) {
          const hue = (Sprites.skinDefs.find((sd) => sd.id === s.skin) || {}).hue || s.color;
          Effects.dot(tail.x, tail.y, hue, 5, 0.28);
        }
      }
    }
    this._recordGhostPath();
    this._updateFriendGhost();
    Effects.update(dt);

    if (this.boss) {
      this.boss.step(dt, this.player);
      this.world.boss = this.boss;
    }

    this._collide(dt);
    if (this.paused) return;
    this._magnetPull(dt);
    this._eatFood();
    if (this.openWorld) this.openWorld.update(this, dt);

    // A daily solo rule can summon the same boss earlier, without changing the world.
    const bossAt = this.challenge && this.challenge.id === 'shadow' ? 650 : this.region.bossAt;
    if (!this.bossSpawned && this.player.score >= bossAt) {
      this.bossSpawned = true;
      this._bossJustSpawned = true;
      const a = this._random() * Math.PI * 2;
      const bx = Math.max(120, Math.min(this.world.size - 120, this.player.x + Math.cos(a) * 560));
      const by = Math.max(120, Math.min(this.world.size - 120, this.player.y + Math.sin(a) * 560));
      // Alternate bosses per world: odd worlds (Candy Garden, Enchanted
      // Forest) field the Storm Hawk; the shadow challenge always summons
      // the Shadow Serpent.
      const regionIndex = Math.max(0, REGIONS.findIndex((r) => r.id === this.region.id));
      const useHawk = !(this.challenge && this.challenge.id === 'shadow') && regionIndex % 2 === 1;
      this.bossType = useHawk ? 'storm-hawk' : 'shadow-serpent';
      this.boss = useHawk ? new HawkBoss(bx, by, this._random) : new Boss(bx, by);
      this.world.boss = this.boss;
      // The live boss meter announces the encounter without a large toast
      // covering the player during the first moments of the fight.
      if (this.hooks.onBoss) this.hooks.onBoss(true);
      if (window.AudioSys) { AudioSys.boss(); AudioSys.duck(0.35, 1.2); AudioSys.setBossAtmosphere(true); }
      if (window.Analytics) Analytics.bossSpawn(this.region.id);
      if (window.Quests) Quests.event('boss', 1);
    }

    // Gene evolution trigger
    if (this.player.alive && this.player.score >= this.upgradeAt) {
      this.upgradeAt += GameConfig.evolution.step;
      this.pause();
      if (this.hooks.showUpgrade) this.hooks.showUpgrade();
    }

    this._updateRetention();

    // Keep the food population full
    while (this.foods.length < GameConfig.world.foodCount) this._spawnFood();

    // Bot respawn
    for (let i = 0; i < this.snakes.length; i++) {
      const s = this.snakes[i];
      if (!s.alive && !s.isPlayer && !s.isElite && !s.isRiskGuard) {
        s.respawnTimer = (s.respawnTimer || GameConfig.bots.respawnDelay) - dt;
        if (s.respawnTimer <= 0) {
          const a = this._random() * Math.PI * 2;
          const r = 600 + this._random() * 1100;
          const segs = GameConfig.snake.botSegsMin +
            this._random() * (GameConfig.snake.botSegsMax - GameConfig.snake.botSegsMin) * 0.6;
          const fresh = new Snake(
            Math.max(150, Math.min(this.world.size - 150, this.player.x + Math.cos(a) * r)),
            Math.max(150, Math.min(this.world.size - 150, this.player.y + Math.sin(a) * r)),
            this._random() * Math.PI * 2,
            { name: s.name, skin: s.skin, color: s.color, lengthSegs: segs });
          Object.assign(s, fresh);
        }
      }
    }

    // Camera
    const CAM = GameConfig.camera;
    const view = this._cameraView(this.player.lengthSegs);
    const lambda = Math.min(1, dt * CAM.followLambda);
    this.cam.x += (this.player.x - this.cam.x) * lambda;
    this.cam.y += (this.player.y - this.cam.y) * lambda;
    this.view = view;

    // Throttled leaderboard refresh
    this.rankTimer -= dt;
    if (this.rankTimer <= 0) {
      this.rankTimer = 0.3;
      const ranked = this.snakes.filter(s => s.alive)
        .sort((a, b) => b.score - a.score || b.lengthSegs - a.lengthSegs)
        .slice(0, 5)
        .map(s => ({ name: s.name, score: Math.floor(s.score), you: s.isPlayer }));
      if (this.hooks.onLeaderboard) this.hooks.onLeaderboard(ranked);
    }
    // Performance watchdog: auto-reduce effects quality if fps drops. Catch-up
    // steps pass zero for realDt; only the final step samples the render frame.
    if (realDt > 0) {
      this._fpsAcc += realDt;
      this._fpsN += 1;
      this._fpsTime += realDt;
      if (this._fpsTime >= GameConfig.perf.qualitySampleSec) {
        const fps = this._fpsN / this._fpsAcc;
        this.lowQuality = this.forceLow || fps < GameConfig.perf.targetFps;
        if (window.Effects) Effects.setLite(this.lowQuality);
        this._fpsAcc = 0; this._fpsN = 0; this._fpsTime = 0;
      }
    }

    if (this._retentionActive() && !this.paused &&
        this.elapsed - this._lastAutoCheckpointAt >= 30) {
      this._lastAutoCheckpointAt = this.elapsed;
      this._requestCheckpoint('auto');
    }
    if (notify && this.hooks.updateHud) this.hooks.updateHud(this);
  }

  _updateCandyMeadow(dt, realDt = dt, notify = true) {
    const player = this.player;
    if (this.paused) return;
    if (player && player.alive) {
      // Keep the same input path as the other local modes. In particular, the
      // keyboard and pointer handlers only set an angle; something must apply
      // that angle before Snake.step can move the player.
      this._steerPlayer(dt);
      this._recordTrace();
      if (this.openWorld) this.openWorld.movePlayer(this, dt);
      // Eating still grows the snake, but resources, quests and the boss are
      // driven by the adventure controller rather than arena bot rules.
      this._eatFood();
      if (window.Effects) Effects.update(dt);
      if (this.openWorld) this.openWorld.update(this, dt);
      if (this.comboCount && this.elapsed - this._lastComboAt > this._comboWindow()) {
        this.comboCount = 0;
        this._comboPaid.clear();
        this._goldenPaid.clear();
        if (window.AudioSys) AudioSys.setComboLayer(0);
      }
    } else if (window.Effects) Effects.update(dt);
    const CAM = GameConfig.camera;
    const view = this._cameraView(player ? player.lengthSegs : 18);
    const lambda = Math.min(1, dt * CAM.followLambda);
    if (player) {
      this.cam.x += (player.x - this.cam.x) * lambda;
      this.cam.y += (player.y - this.cam.y) * lambda;
    }
    this.view = view;
    if (notify && this.hooks.updateHud) this.hooks.updateHud(this);
  }

  _updateFieldEvents() {
    if (!this.fieldEvents || !this.player || !this.player.alive) return;
    const { started, ended } = this.fieldEvents.update(this.elapsed);
    if (ended) {
      this.fieldEvent = null;
      if (this.hooks.onFieldEvent) this.hooks.onFieldEvent(null, 'end', ended);
    }
    if (started) {
      const count = this.fieldEvents.spawnCoins(this, started);
      this.fieldEvent = started;
      if (this.hooks.onFieldEvent) this.hooks.onFieldEvent(started, 'start');
      if (count && this.hooks.toast) this.hooks.toast(`${started.title}! ${started.message}`);
    }
  }

  _updateWorldDirector() {
    if (!this.worldDirector || !this.player || !this.player.alive) return;
    if (this.worldEvent && Number.isFinite(this.worldEvent.endAt) && this.elapsed >= this.worldEvent.endAt) {
      this.worldEvent = null;
    }
    const events = this.worldDirector.update(this.elapsed);
    for (const event of events) {
      if (event.type === 'warning') {
        this.worldWarning = event;
        if (this.hooks.toast) this.hooks.toast(`WARNING: ${event.title} in ${Math.max(0, Math.ceil(event.startAt - this.elapsed))}s`);
        if (this.hooks.onWorldEvent) this.hooks.onWorldEvent(event, 'warning');
        continue;
      }
      if (event.type === 'end') {
        if (this.worldEvent && this.worldEvent.id === event.id) this.worldEvent = null;
        if (this.hooks.onWorldEvent) this.hooks.onWorldEvent(event, 'end');
        continue;
      }
      this.worldWarning = null;
      this.worldEvent = event;
      this.worldEventLog.push({ id: event.id, title: event.title, at: Math.floor(this.elapsed) });
      this.worldEventLog = this.worldEventLog.slice(-12);
      const items = this.worldDirector.makeTrail(event, this.player, this.world.size);
      this._addWorldPickups(items);
      if (event.id === 'rival-rush') this._spawnRivalRush();
      if (this.hooks.toast && event.type !== 'trail') this.hooks.toast(`${event.title}! ${event.message}`);
      if (this.hooks.onWorldEvent) this.hooks.onWorldEvent(event, 'start');
    }
  }

  _addWorldPickups(items) {
    if (!this.adventure || !Array.isArray(items) || !items.length) return;
    const available = Math.max(0, 24 - this.adventure.items.length);
    this.adventure.items.push(...items.slice(0, available));
  }

  _spawnRivalRush() {
    if (!this.player || !this.player.alive || !this.snakes) return;
    const count = Math.min(2, Math.max(0, 16 - this.snakes.length));
    for (let index = 0; index < count; index++) {
      const angle = this._random() * Math.PI * 2;
      const distance = 650 + this._random() * 250;
      const skins = Sprites.skinDefs.map((skin) => skin.id);
      const snake = new Snake(
        Math.max(150, Math.min(this.world.size - 150, this.player.x + Math.cos(angle) * distance)),
        Math.max(150, Math.min(this.world.size - 150, this.player.y + Math.sin(angle) * distance)),
        angle + Math.PI,
        { name: `Rush ${index + 1}`, skin: skins[(this.snakes.length + index) % skins.length],
          color: '#ff9fba', lengthSegs: 26 });
      snake.spawnGuard = 2;
      this.snakes.push(snake);
    }
  }

  _applyWorldPhysics(dt) {
    if (this.atlasRun && this.atlasEnvironment) {
      const wind = this.atlasEnvironment.wind;
      for (const snake of this.snakes) {
        if (!snake.alive) continue;
        snake.x += wind.x * dt * 0.18;
        snake.y += wind.y * dt * 0.18;
      }
      return;
    }
    if (!this.worldDirector || this.region.id !== 'abyss' || !window.WorldModes) return;
    const gust = WorldModes.wind(this.region.id, this.runSeed, this.elapsed);
    for (const snake of this.snakes) {
      if (!snake.alive) continue;
      snake.x += gust.x * dt;
      snake.y += gust.y * dt;
    }
  }

  _worldBounds() {
    if (this.worldDirector && window.WorldModes) {
      const regional = WorldModes.bounds(this.region.id, this.elapsed, this.world.size);
      if (regional) return regional;
    }
    return window.Arena
      ? Arena.bounds(GameConfig, this.elapsed, this.world.size)
      : { minX: 30, minY: 30, maxX: this.world.size - 30, maxY: this.world.size - 30 };
  }

  recordWorldPickup(item) {
    if (!this.worldDirector || !item || !item.worldEvent) return null;
    if (this.runObjective && ['meadow-golden', 'forest-firefly'].includes(this.runObjective.id)) {
      this.recordRunObjective('collect', 1);
    }
    const chain = this.worldDirector.collect(item);
    if (!chain) return null;
    if (this.adventure) this.adventure.coins += chain.bonus;
    if (this.hooks.onCoinPickup) this.hooks.onCoinPickup(chain.bonus);
    if (this.hooks.toast) this.hooks.toast(`${this.worldMechanic.name} CHAIN COMPLETE! +${chain.bonus} COINS`);
    if (window.AudioSys) AudioSys.coin();
    return chain;
  }

  recordRunObjective(type, amount = 1) {
    if (!this.runObjective) return false;
    const completed = this.runObjective.record(type, amount);
    if (completed && this.hooks.toast) {
      this.hooks.toast(this.runObjective.guided
        ? `GUIDE GOAL COMPLETE! ${this.runObjective.title}`
        : `RUN GOAL COMPLETE! +${this.runObjective.reward} COINS`);
    }
    return completed;
  }

  _syncStageScore() {
    if (!this.activeStage || !this.player) return;
    const score = Math.floor(this.player.score || 0);
    const previous = Number.isFinite(this._stageScore) ? this._stageScore : 0;
    if (score <= previous) return;
    this.recordRunObjective('score', score - previous);
    this._stageScore = score;
  }

  _advanceCombo() {
    const cfg = GameConfig.combo || {};
    const windowSec = this._comboWindow();
    this.comboCount = this.elapsed - this._lastComboAt <= windowSec ? this.comboCount + 1 : 1;
    this._lastComboAt = this.elapsed;
    this.comboBest = Math.max(this.comboBest, this.comboCount);
    if (window.AudioSys) AudioSys.setComboLayer(this.comboCount);
    this.recordRunObjective('eat', 1);

    const reward = cfg.rewards && cfg.rewards[this.comboCount];
    if (reward && !this.challenge && !this._comboPaid.has(this.comboCount)) {
      this._comboPaid.add(this.comboCount);
      if (this.adventure) this.adventure.coins += reward;
      if (this.hooks.onCoinPickup) this.hooks.onCoinPickup(reward);
      if (window.AudioSys) AudioSys.coin();
      if (this.hooks.toast) this.hooks.toast(`${this.comboCount} FOOD COMBO! +${reward} COINS`);
    }
    // Sunny Meadow's signature: while a golden trail is active, every three
    // consecutive foods pays a small local chain bonus. The existing combo
    // milestones remain unchanged on every other world.
    const goldenEventId = this.worldEvent ? String(this.worldEvent.id || '') : '';
    const goldenTrail = this.region.id === 'meadow' && this.worldEvent &&
      (this.worldEvent.type === 'trail' || goldenEventId === 'food-surge' ||
        goldenEventId === 'world-burst' || goldenEventId.startsWith('trail-'));
    if (goldenTrail) {
      this._goldenPaid = this._goldenPaid || new Set();
      const chainStep = Math.floor(this.comboCount / 3) * 3;
      if (chainStep > 0 && !this._goldenPaid.has(chainStep)) {
        this._goldenPaid.add(chainStep);
        const bonus = 2 + chainStep / 3;
        if (this.adventure) this.adventure.coins += bonus;
        if (this.hooks.onCoinPickup) this.hooks.onCoinPickup(bonus);
        if (this.hooks.toast) this.hooks.toast(`GOLDEN CHAIN x${chainStep}! +${bonus} COINS`);
        if (window.AudioSys) AudioSys.coin();
      }
    }
  }

  _spawnFood() {
    const F = GameConfig.food;
    const big = this._random() < F.bigChance;
    const spec = big ? F.big : F.small;
    this.foods.push({
      x: 60 + this._random() * (this.world.size - 120),
      y: 60 + this._random() * (this.world.size - 120),
      r: spec.r,
      value: spec.value,
      score: spec.score,
      glow: Math.floor(this._random() * Sprites.foodGlows.length),
      phase: this._random() * Math.PI * 2,
    });
  }

  /* Magnet Gene: pull nearby orbs toward the player's head */
  _magnetPull(dt) {
    const P = this.player;
    const fruit = this.adventure && this.adventure.has('magnet');
    if (!P.alive || (P.up.magnet <= 0 && !fruit)) return;
    const pullR = fruit ? Math.max(240, P.pickupRadius() * 2.3) : P.pickupRadius() * 2.3;
    const pullR2 = pullR * pullR;
    const speed = (fruit ? 300 : 175) + P.up.magnet * 65;
    for (const f of this.foods) {
      const dx = P.x - f.x, dy = P.y - f.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < pullR2 && d2 > 9) {
        const d = Math.sqrt(d2);
        const k = (1 - d / pullR) * speed * dt / d;
        f.x += dx * k;
        f.y += dy * k;
      }
    }
  }

  _eatFood() {
    for (const s of this.snakes) {
      if (!s.alive) continue;
      const pr = s.pickupRadius();
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        // Risk-trail orbs are a fair, player-only challenge; bots never steal them.
        if (f.riskTrailId && !s.isPlayer) continue;
        const dx = f.x - s.x, dy = f.y - s.y;
        if (dx * dx + dy * dy < pr * pr) {
          this.foods.splice(i, 1);
          if (s.isPlayer && f.riskTrailId && this.retention && this.retention.activeRisk &&
              this.retention.activeRisk.id === f.riskTrailId) {
            const risk = this.retention.activeRisk;
            risk.collected = Math.min(risk.total, (risk.collected || 0) + 1);
          }
          const growth = (s.isPlayer && this.adventure && this.adventure.has('lucky') ? 2 : 1) *
            (s.isPlayer && this.challenge && this.challenge.id === 'sprout' ? 1.5 : 1);
          const score = (s.isPlayer && this.adventure && this.adventure.has('prism') ? 2 : 1) *
            (s.isPlayer && this.challenge && this.challenge.id === 'rainbow' ? 2 : 1) *
            (s.isPlayer ? this._scoreMultiplier(s) : 1);
          s.grow(f.value * growth);
          s.score += f.score * score;
          if (s.isPlayer) {
            if (this.explorationRun && this.explorationCatalog) {
              const catalog = this.explorationCatalog;
              const regionId = this.explorationRegionId || this.region.id;
              const zone = catalog.zoneAt(regionId, f.x, f.y, this.world.size);
              if (zone) {
                this._discoverZone(zone.key);
                if (this.activeLevel && this.activeLevel.zoneId === zone.id) {
                  const kind = this.activeLevel.type === 'boss' ? 'elite' : this.activeLevel.type;
                  if (['normal', 'elite', 'hidden'].includes(kind) && !f.explorationCounted) {
                    f.explorationCounted = true;
                    this.explorationRun.picked[kind] = (this.explorationRun.picked[kind] || 0) + 1;
                    this.explorationRun.collected[f.id || `${f.x}:${f.y}`] = 1;
                  }
                }
              }
            }
            const foodColor = (Sprites.foodGlows[f.glow] || {}).color || '#ffffff';
            const foodLabel = `+${Math.max(1, Math.round(f.score * score))}`;
            Effects.eatPop(f.x, f.y, foodColor, foodLabel);
            s.growthPulse = Math.max(s.growthPulse, 0.5);
            s.eatFlash = 0.34;
            s.eatBurst = 0.5;
            s.eatBurstColor = foodColor;
            Effects.addShake(this.lowQuality ? 2 : 4);
            Effects.haptic(this.lowQuality ? 5 : 9);
            if (window.AudioSys && Math.random() < 0.45) AudioSys.eat();
            if (window.Quests) Quests.event('eat', 1);
            this._advanceCombo();
          }
        }
      }
    }
  }

  _collide(dt) {
    const P = this.player;

    // Head-on head collisions: both die
    for (let i = 0; i < this.snakes.length; i++) {
      for (let j = i + 1; j < this.snakes.length; j++) {
        const a = this.snakes[i], b = this.snakes[j];
        if (!a.alive || !b.alive || a.spawnGuard > 0 || b.spawnGuard > 0) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius) {
          const player = a.isPlayer ? a : b.isPlayer ? b : null;
          const rival = player === a ? b : a;
          if (player && this.adventure && this.adventure.has('ghost')) continue;
          if (player && this.adventure && this.adventure.has('giant')) {
            this.adventure.shove(rival);
            continue;
          }
          // Resolve the player's protection first: a shield is defensive,
          // not a way to ram and eliminate an opponent for free.
          const first = player || a, second = first === a ? b : a;
          const killed = this._kill(first, second, 'head-on');
          if (killed && second.alive) this._kill(second, first, 'head-on');
        }
      }
    }

    // Head hits a body: head dies
    for (const h of this.snakes) {
      if (!h.alive || h.spawnGuard > 0) continue;
      for (const body of this.snakes) {
        if (body === h || !body.alive) continue;
        if (this.adventure && ((h.isPlayer && this.adventure.has('ghost')) ||
            (body.isPlayer && (body.spawnGuard > 0 || this.adventure.has('ghost') || this.adventure.has('evolution'))))) continue;
        for (let j = 5; j < body.trail.length; j += 3) {
          const p = body.trail[j];
          if (Math.hypot(h.x - p.x, h.y - p.y) < h.radius + body.radius * 0.72) {
            if (this.adventure && this.adventure.has('giant') && (h.isPlayer || body.isPlayer)) {
              this.adventure.shove(h.isPlayer ? body : h);
              // Brief separation prevents repeated impacts on the same body.
              if (h.isPlayer) h.spawnGuard = Math.max(h.spawnGuard, 0.6);
            } else this._kill(h, body, 'body');
            break;
          }
        }
        if (!h.alive || h.spawnGuard > 0) break;
      }
    }

    // Out of bounds (regional mechanics and the optional modifier share one
    // authoritative rectangle for collision and rendering).
    const wall = this._worldBounds();
    for (const s of this.snakes) {
      if (!s.alive) continue;
      if (s.x < wall.minX || s.y < wall.minY || s.x > wall.maxX || s.y > wall.maxY) {
        this._kill(s, null, 'wall');
      }
    }

    // Boss interactions
    const B = this.boss;
    if (B && B.alive && P.alive) {
      // Ghost and golden protection are defensive, not an offensive KO.
      const canDamageBoss = P.spawnGuard <= 0 &&
        (!this.adventure || (!this.adventure.has('ghost') && !this.adventure.has('evolution')));
      // A Storm Hawk dive commits to the kill: no body-slam trade during it.
      const hawkDive = B.type === 'storm-hawk' && B.phase === 'swoop';
      // Boss head crashes into the player's body -> boss takes damage.
      for (let j = 7; canDamageBoss && !hawkDive && j < P.trail.length; j += 3) {
        const p = P.trail[j];
        if (Math.hypot(B.x - p.x, B.y - p.y) < B.radius + P.radius * 0.6) {
          if (B.takeHit()) {
            if (window.AudioSys) AudioSys.hurt();
            if (this.hooks.toast) this.hooks.toast('Direct hit on the BOSS!');
            Effects.spark(B.x, B.y, '#ff7ad9', 10, 220);
            Effects.ring(B.x, B.y, '#ff7ad9', 48);
            Effects.addShake(5);
            Effects.haptic(25);
            B.x -= Math.cos(B.angle) * 90;
            B.y -= Math.sin(B.angle) * 90;
            if (B.hp <= 0) this._killBoss();
          }
          break;
        }
      }
      // Boss body hits the player's head; shields can absorb the collision.
      // The hawk only kills with the dive itself — its soaring trail is a
      // flight path, not a body.
      if (B.alive && P.alive && P.spawnGuard <= 0 && !(this.adventure && this.adventure.has('ghost'))) {
        if (hawkDive) {
          if (Math.hypot(P.x - B.x, P.y - B.y) < P.radius + B.radius) this._kill(P, null, 'boss');
        } else {
          for (let j = 3; j < B.trail.length; j += 4) {
            const p = B.trail[j];
            if (Math.hypot(P.x - p.x, P.y - p.y) < P.radius + B.radius * 0.8) {
              this._kill(P, null, 'boss');
              break;
            }
          }
        }
      }
    }
  }

  _kill(victim, killer, reason = 'unknown') {
    if (!victim.alive) return false;
    if (victim.isPlayer && this.adventure && this.adventure.blockCollision(reason)) {
      // The hit was absorbed: flash the danger direction at the player.
      if (this.hooks.hurt) {
        const source = killer && !killer.isPlayer ? { x: killer.x, y: killer.y } : null;
        this.hooks.hurt(reason, source);
      }
      return false;
    }
    // Save the still-live state immediately before a fatal hit. UI settlement
    // happens later; Continue restores both this snapshot and its pre-settlement
    // save, so the death rewards are never granted a second time.
    if (victim.isPlayer) this._requestCheckpoint('death');
    // This is the live arena placement at the instant of elimination.
    const ranked = victim.isPlayer ? this.snakes.filter((s) => s.alive)
      .sort((a, b) => b.score - a.score || b.lengthSegs - a.lengthSegs) : null;
    const placement = ranked ? ranked.indexOf(victim) + 1 : null;
    const population = ranked ? ranked.length : null;
    victim.alive = false;
    victim.boosting = false;

    // Death VFX
    Effects.deathBurst(victim.x, victim.y, victim.color, victim.isPlayer);
    if (victim.isPlayer) {
      Effects.addShake(10);
      Effects.haptic([40, 60, 80]);
    }

    // Body becomes orbs
    const D = GameConfig.food.corpseDrop;
    for (let i = 2; i < victim.trail.length; i += 3) {
      const p = victim.trail[i];
      this.foods.push({
        x: p.x + (this._random() - 0.5) * 14,
        y: p.y + (this._random() - 0.5) * 14,
        r: D.r, value: D.value, score: D.score,
        glow: Math.floor(this._random() * Sprites.foodGlows.length),
        phase: this._random() * Math.PI * 2,
      });
    }
    if (killer && killer.alive) {
      killer.score += GameConfig.economy.killScore * (killer.isPlayer ? this._scoreMultiplier(killer) : 1);
      killer.kills++;
      if (killer.isPlayer) {
        this.rivalKills++;
        if (window.AudioSys) AudioSys.kill();
        if (window.Quests) Quests.event('ko', 1);
        this.recordRunObjective('ko', 1);
        this._koStreak = this.elapsed - this._lastKoAt <= 6 ? this._koStreak + 1 : 1;
        this._lastKoAt = this.elapsed;
        const streak = this._koStreak === 2 ? 'DOUBLE KO! ' : this._koStreak >= 3 ? `${this._koStreak}x KO STREAK! ` : '';
        if (this.hooks.toast) {
          this.hooks.toast(`${streak}${victim.name}  +${GameConfig.economy.killScore}`);
        }
        if (this.hooks.ko) {
          this.hooks.ko({ streak: this._koStreak, name: victim.name, score: GameConfig.economy.killScore });
        }
        Effects.spark(victim.x, victim.y, '#ffe148', 6);
        Effects.text(victim.x, victim.y - 22,
          `+${GameConfig.economy.killScore}`, '#ffe148', 16);
        Effects.haptic(25);
      } else if (victim.isPlayer && window.AudioSys) {
        AudioSys.hurt();
      }
    }
    if (victim.isPlayer) {
      this._recordGhostPath();
      if (window.AudioSys) { AudioSys.end(); AudioSys.duck(0.5, 1.7); }
      // Enter slow-motion death cam; the end screen shows when it finishes
      this._deathSummary = Object.assign(this._summary(), {
        reason, region: this.region.id, placement, population,
        killerName: killer && !killer.isPlayer ? killer.name : null,
      });
      this._dying = 0.85;
    }
    return true;
  }

  _finalizeDeath() {
    this._dying = 0;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this._draw();
    const summary = this._deathSummary || this._summary();
    summary.trace = this.trace;
    if (window.Analytics) Analytics.gameEnd(summary);
    if (this.hooks.showEnd) this.hooks.showEnd(summary);
  }

  _killBoss() {
    const B = this.boss;
    if (!B || !B.alive) return;
    const CFG = GameConfig.boss;
    this.bossKills++;
    this.bossScore += CFG.scoreReward;
    B.alive = false;
    this.boss = null;
    this.world.boss = null;
    this.player.score += CFG.scoreReward * this._scoreMultiplier(this.player);
    this.player.kills += CFG.killCredit;

    // Boss death VFX
    Effects.deathBurst(B.x, B.y, '#c44fff', true);
    Effects.text(B.x, B.y - 46, `+${CFG.scoreReward}`, '#ffdf6b', 22);
    Effects.addShake(12);
    Effects.haptic([50, 50, 90]);

    const D = GameConfig.food.bossDrop;
    for (let i = 0; i < GameConfig.food.bossDropCount; i++) {
      this.foods.push({
        x: B.x + (this._random() - 0.5) * 220,
        y: B.y + (this._random() - 0.5) * 220,
        r: D.r, value: D.value, score: D.score,
        glow: Math.floor(this._random() * Sprites.foodGlows.length),
        phase: this._random() * Math.PI * 2,
      });
    }
    if (this.hooks.onBoss) this.hooks.onBoss(false);
    if (window.AudioSys) AudioSys.setBossAtmosphere(false);
    if (this.hooks.toast) this.hooks.toast(`BOSS defeated!  +${CFG.scoreReward}`);
    if (window.AudioSys) AudioSys.victory();
    if (window.Analytics) Analytics.bossKill(this._summary());
    if (window.Quests) Quests.event('bossDefeat', 1);
    // Bonus evolution on boss kill
    this.pause();
    if (this.hooks.showUpgrade) this.hooks.showUpgrade(true);
  }

  _summary() {
    // Snapshot immediately as well as during updates: a player can reach the
    // target and die in the same tick, before another alive-only update runs.
    this._syncStageScore();
    return {
      score: Math.floor(this.player.score),
      kills: this.player.kills,
      rivalKills: this.rivalKills,
      time: Math.floor(this.elapsed),
      length: Math.floor(this.player.lengthSegs),
      peakLength: Math.floor(Math.max(this.player.peakLength || 0, this.player.lengthSegs)),
      evolutions: this.evolutions,
      bossKills: this.bossKills,
      bossScore: this.bossScore,
      lootCoins: this.adventure ? this.adventure.coins : 0,
      bonusXp: this.adventure ? this.adventure.bonusXp : 0,
      itemsCollected: this.adventure ? this.adventure.itemsCollected : 0,
      itemsUsed: this.adventure ? this.adventure.itemsUsed : 0,
      challenge: this.challenge ? { id: this.challenge.id, date: this.challenge.date } : null,
      objective: this.runObjective ? this.runObjective.snapshot() : null,
      onboarding: this.onboarding && !this.challenge ? { ...this.onboarding } : null,
      comboBest: this.comboBest,
      region: this.region ? this.region.id : 'meadow',
      ...(this.atlasRun ? { atlasWorldId: this.explorationRegionId } : {}),
      exploration: this.explorationRun ? {
        region: this.explorationRun.region, levelId: this.explorationRun.levelId,
        zoneId: this.explorationRun.zoneId, visited: this.explorationRun.visited.slice(),
        completed: this.explorationRun.completed.slice(), chests: this.explorationRun.chests.slice(),
        ...(this.atlasRun ? { atlas: true, resources: this.explorationRun.resources.slice() } : {}),
      } : null,
      world: this.worldMechanic ? {
        id: this.worldMechanic.id, name: this.worldMechanic.name,
        mechanic: this.worldMechanic.id, description: this.worldMechanic.description,
      } : null,
      worldEvents: this.worldEventLog ? this.worldEventLog.slice() : [],
      runSeed: this.runSeed || (this.trace && this.trace.seed) || '',
      friendSeed: this.friendSeed || null,
      ghostPath: (this._ghostPath || []).slice(-96),
      skin: this.player.skin,
      friendGhost: this.friendGhost ? {
        name: this.friendGhost.name, score: this.friendGhost.score, time: this.friendGhost.time,
      } : null,
      ghostBeaten: !!(this.friendGhost && this.player.score > this.friendGhost.score),
      continued: !!(this.retention && this.retention.continuation > 0),
      checkpointResume: !!(this.runOptions && this.runOptions.checkpoint),
      stageId: this.activeStage ? this.activeStage.id : null,
      openWorld: this.openWorld ? this.openWorld.snapshot() : null,
      mode: 'solo',
    };
  }

  /* ---------------- Rendering ---------------- */
  _cameraView(length) {
    const camera = GameConfig.camera;
    const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
    // Keep the shorter screen dimension comparably zoomed in portrait and landscape.
    const portraitScale = width && height ? Math.min(1, width / height) : 1;
    return (camera.baseView + Math.min(camera.viewMaxExtra, length * camera.viewPerSeg)) * portraitScale;
  }

  disposeRenderer3d() {
    if (this.renderer3d) {
      this.renderer3d.dispose();
      this.renderer3d = null;
    }
    this._renderer3dFailed = false;
  }

  _resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
    this.cssW = w;
    this.cssH = h;
    if (this._pointerActive && this._pointerClient) {
      this._setPointer(this._pointerClient.x, this._pointerClient.y);
    }
    // Cache the screen-space vignette gradient (was rebuilt every frame)
    const pw = this.canvas.width, ph = this.canvas.height;
    const vig = this.ctx.createRadialGradient(
      pw / 2, ph / 2, Math.min(pw, ph) * 0.42,
      pw / 2, ph / 2, Math.max(pw, ph) * 0.72);
    vig.addColorStop(0, '#00000000');
    vig.addColorStop(1, this.region && this.region.id === 'meadow' ? '#58632c30' : '#00102644');
    this._vigGrad = vig;
  }

  /* Small, deterministic motifs enrich each world without obscuring pickups. */
  _drawFloorDetails(ctx) {
    const size = this.world.size;
    const daisy = this.region.id === 'meadow' && Sprites.img('meadow-daisy');
    if (daisy) {
      // These are ground decoration only: their locations follow the world,
      // unlike the foreground trim and unlike collectible food or items.
      const step = 330;
      const minX = Math.max(0, Math.floor((this.cam.x - this._viewHalf.w) / step));
      const maxX = Math.min(Math.ceil(size / step), Math.ceil((this.cam.x + this._viewHalf.w) / step));
      const minY = Math.max(0, Math.floor((this.cam.y - this._viewHalf.h) / step));
      const maxY = Math.min(Math.ceil(size / step), Math.ceil((this.cam.y + this._viewHalf.h) / step));
      for (let ix = minX; ix <= maxX; ix++) for (let iy = minY; iy <= maxY; iy++) {
        const hash = (Math.imul(ix + 31, 73856093) ^ Math.imul(iy + 47, 19349663)) >>> 0;
        if (hash % 4 === 0) continue;
        const x = ix * step + 30 + hash % 260;
        const y = iy * step + 30 + (hash >>> 8) % 260;
        if (x >= size || y >= size) continue;
        const diameter = 24 + (hash >>> 16) % 10;
        ctx.drawImage(daisy, x - diameter / 2, y - diameter / 2, diameter, diameter);
      }
      return;
    }
    const step = 200;
    const theme = Math.max(0, REGIONS.findIndex((region) => region.id === this.region.id));
    const minX = Math.max(0, Math.floor((this.cam.x - this._viewHalf.w) / step));
    const maxX = Math.min(Math.ceil(size / step), Math.ceil((this.cam.x + this._viewHalf.w) / step));
    const minY = Math.max(0, Math.floor((this.cam.y - this._viewHalf.h) / step));
    const maxY = Math.min(Math.ceil(size / step), Math.ceil((this.cam.y + this._viewHalf.h) / step));
    ctx.save();
    ctx.globalAlpha = 0.52;
    for (let ix = minX; ix <= maxX; ix++) for (let iy = minY; iy <= maxY; iy++) {
      const hash = (Math.imul(ix + 31, 73856093) ^ Math.imul(iy + 47, 19349663) ^ Math.imul(theme + 1, 83492791)) >>> 0;
      if (hash % 5 === 0) continue;
      const x = ix * step + 25 + hash % 145;
      const y = iy * step + 25 + (hash >>> 8) % 145;
      if (x >= size || y >= size) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate((hash % 8) * Math.PI / 4);
      if (theme === 0 || theme === 3) {
        // Meadow daisies and woodland clovers.
        ctx.fillStyle = theme === 0 ? '#fffdf0' : '#87bd8b';
        for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) {
          ctx.beginPath(); ctx.ellipse(dx, dy, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = theme === 0 ? '#f7c868' : '#dff3b5';
        ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      } else if (theme === 1) {
        // Candy-colored confetti sprinkles.
        ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const [dx, dy, color] of [[-7, -5, '#f299a9'], [7, 3, '#94cdd8'], [-4, 9, '#fff5bc']]) {
          ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(dx - 4, dy); ctx.lineTo(dx + 4, dy); ctx.stroke();
        }
      } else if (theme === 2) {
        // Shell-shaped arcs in the sand.
        ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 3;
        for (let r = 4; r <= 12; r += 4) { ctx.beginPath(); ctx.arc(0, 3, r, Math.PI, 0); ctx.stroke(); }
      } else {
        // Soft clouds and tiny sunlit stars.
        ctx.fillStyle = '#fffdf7';
        ctx.beginPath(); ctx.arc(-7, 3, 6, 0, Math.PI * 2); ctx.arc(1, 0, 9, 0, Math.PI * 2);
        ctx.arc(10, 3, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawWorldMechanics(ctx) {
    if (!this.worldDirector || !this.region || !window.WorldModes) return;
    const mechanic = this.worldMechanic;
    if (this.adventure) {
      ctx.save();
      ctx.strokeStyle = mechanic.color;
      ctx.lineWidth = 3;
      for (const item of this.adventure.items) {
        if (!item.worldEvent) continue;
        const pulse = 18 + Math.sin(this.elapsed * 5 + (item.phase || 0)) * 4;
        ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.arc(item.x, item.y, pulse, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    if (this.region.id === 'abyss') {
      const gust = WorldModes.wind(this.region.id, this.runSeed, this.elapsed);
      ctx.save();
      ctx.strokeStyle = '#e8fbff';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.32;
      for (let index = 0; index < 9; index++) {
        const x = this.cam.x - 700 + ((index * 173 + this.elapsed * gust.strength * 4) % 1400);
        const y = this.cam.y - 500 + index * 115;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + gust.x * 5, y + gust.y * 5); ctx.stroke();
      }
      ctx.restore();
    }
    if (this.region.id === 'factory') {
      ctx.save();
      ctx.fillStyle = '#efffc4';
      for (let index = 0; index < 14; index++) {
        const x = this.cam.x + Math.sin(index * 91 + this.elapsed * 0.7) * 520;
        const y = this.cam.y + Math.cos(index * 57 + this.elapsed * 0.9) * 360;
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(this.elapsed * 3 + index);
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawWorldAtmosphere(ctx, w, h) {
    if (!this.worldDirector || this.region.id !== 'factory' || !window.WorldModes) return;
    const alpha = WorldModes.mist(this.region.id, this.elapsed);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const gradient = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.18,
      w / 2, h / 2, Math.max(w, h) * 0.72);
    gradient.addColorStop(0, 'rgba(20,50,35,0)');
    gradient.addColorStop(1, `rgba(20,50,35,${alpha})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _conceptMap() {
    // OnlineGame and OnlineAdventureGame inherit this renderer. Concept maps
    // are Solo-only so network snapshots and the classic room stay unchanged.
    if (this.online || !this.region || this.atlasRun) return null;
    if (this.activeStage && window.StageCatalog) return this.activeStage;
    if (!window.Artwork) return null;
    // Ordinary runs keep one backdrop per legacy region. Exploration levels
    // use their current zone's painting; exploration cards use the same map.
    const exploringLevel = !!(this.activeLevel || (this.explorationRun && this.explorationRun.levelId));
    const manuallySelectedZone = this.activeZone && !this.explorationRun;
    return exploringLevel || manuallySelectedZone
      ? Artwork.mapFor(this.region.id, this.activeZone && this.activeZone.id)
      : Artwork.regionMap(this.region.id);
  }

  _drawConceptBackdrop(ctx, w, h, map) {
    const image = map && (map.stage && window.StageCatalog
      ? StageCatalog.image(map) : Sprites.img(`concept-map-${map.number}`));
    if (!image) return false;
    // Draw the sharp painting at full opacity. There is deliberately no old
    // floor, translucent sheet or blurred derivative over this backdrop.
    const cover = Math.max(w / image.width, h / image.height);
    const dw = image.width * cover, dh = image.height * cover;
    const rangeX = Math.max(0, (dw - w) / 2), rangeY = Math.max(0, (dh - h) / 2);
    const size = this.world.size || 1;
    const offsetX = Math.max(-rangeX, Math.min(rangeX, (this.cam.x / size - 0.5) * rangeX));
    const offsetY = Math.max(-rangeY, Math.min(rangeY, (this.cam.y / size - 0.5) * rangeY));
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.drawImage(image, (w - dw) / 2 + offsetX, (h - dh) / 2 + offsetY, dw, dh);
    ctx.restore();
    return true;
  }

  _draw() {
    // Stage 2 render seam: with the flag on, the overlay layer paints the
    // frame from this same state and the 2D draw is skipped entirely.
    if (!this.renderer3dEnabled && this.renderer3d) this.disposeRenderer3d();
    if (this.renderer3dEnabled) {
      if (!this.renderer3d && !this._renderer3dFailed && window.Renderer3D) {
        try {
          this.renderer3d = new window.Renderer3D(document.getElementById('canvas3d'));
        } catch (error) {
          this._renderer3dFailed = true;
          console.warn('3D renderer unavailable; keeping the 2D view.', error);
        }
      }
      if (this.renderer3d) {
        if (this.renderer3d.render(this)) return;
        if (!this.renderer3d.renderer) {
          // The layer disabled itself after an error; fall back to 2D.
          this.renderer3d = null;
          this._renderer3dFailed = true;
        }
      }
    }
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    const scale = w / (this.view || 1200);
    const shake = Effects.shakeOffset();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.atlasWorld ? this.atlasWorld.base : this.region.base;
    ctx.fillRect(0, 0, w, h);
    const conceptMap = this._conceptMap();
    this.currentConceptMap = conceptMap ? conceptMap.id : null;
    const hasConceptBackdrop = this._drawConceptBackdrop(ctx, w, h, conceptMap);

    ctx.setTransform(scale, 0, 0, scale,
      w / 2 - this.cam.x * scale + shake.x,
      h / 2 - this.cam.y * scale + shake.y);

    // Viewport bounds for culling (world units, padded)
    this._viewHalf = {
      w: w / scale * 0.62 + 140,
      h: h / scale * 0.62 + 140,
    };

    // A sharp stage painting replaces the floor instead of sitting underneath
    // a translucent legacy texture. The original floor is only the fallback.
    if (!hasConceptBackdrop) {
      const meadow = this.region.id === 'meadow' && Sprites.img('meadow-floor');
      const floor = Sprites.img(this.atlasWorld ? this.atlasWorld.floor : this.region.floor);
      ctx.save();
      if (meadow) {
        if (!this._meadowPattern) this._meadowPattern = ctx.createPattern(meadow, 'repeat');
        ctx.fillStyle = this._meadowPattern;
        ctx.fillRect(0, 0, this.world.size, this.world.size);
      } else if (floor) ctx.drawImage(floor, 0, 0, this.world.size, this.world.size);
      else if (this.hexPattern) {
        ctx.fillStyle = this.hexPattern;
        ctx.fillRect(0, 0, this.world.size, this.world.size);
      }
      ctx.restore();
      this._drawFloorDetails(ctx);
      // Illustrated foliage is only used with the original arena renderer.
      const frame = meadow && Sprites.img('meadow-frame');
      if (frame && w / h > 1.2) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(frame, 0, 0, w, h);
        ctx.restore();
      }
    }
    if (this.adventure) this.adventure.drawFloor(ctx);
    this._drawAtlasTerrain(ctx);
    this._drawExplorationChests(ctx);
    if (this.openWorld) this.openWorld.draw2D(ctx, this);
    this._drawWorldMechanics(ctx);
    this._drawRetentionRisks(ctx);

    // Arena border (regional mechanics and moving walls draw danger bands).
    const wallBounds = this._worldBounds();
    const movingWalls = !!wallBounds && (wallBounds.kind === 'moving' || wallBounds.kind === 'tide' ||
      (window.Arena && Arena.isEnabled(GameConfig)));
    ctx.strokeStyle = this.atlasWorld ? this.atlasWorld.vignette : this.region.vignette;
    ctx.lineWidth = 26;
    if (movingWalls) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#ff5a4f';
      ctx.fillRect(0, 0, this.world.size, wallBounds.minY);
      ctx.fillRect(0, wallBounds.maxY, this.world.size, this.world.size - wallBounds.maxY);
      ctx.fillRect(0, wallBounds.minY, wallBounds.minX, wallBounds.maxY - wallBounds.minY);
      ctx.fillRect(wallBounds.maxX, wallBounds.minY, this.world.size - wallBounds.maxX, wallBounds.maxY - wallBounds.minY);
      ctx.restore();
      ctx.strokeRect(wallBounds.minX - 13, wallBounds.minY - 13,
        (wallBounds.maxX - wallBounds.minX) + 26, (wallBounds.maxY - wallBounds.minY) + 26);
    } else {
      ctx.strokeRect(13, 13, this.world.size - 26, this.world.size - 26);
    }
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff66';
    ctx.strokeRect(24, 24, this.world.size - 48, this.world.size - 48);

    // Food orbs
    const glows = Sprites.foodGlows;
    const glowMul = this.lowQuality ? 3.1 : 4;
    const pulseT = this.elapsed * 2.3;
    for (const f of this.foods) {
      if (Math.abs(f.x - this.cam.x) > w / scale || Math.abs(f.y - this.cam.y) > h / scale) continue;
      const g = glows[f.glow] || glows[0];
      const pulse = this.lowQuality ? 1 : 1 + 0.13 * Math.sin(pulseT + (f.phase || 0));
      const size = f.r * glowMul * pulse;
      ctx.drawImage(g.canvas, f.x - size, f.y - size, size * 2, size * 2);
      if (f.riskTrailId) {
        ctx.save();
        ctx.strokeStyle = '#fff08a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r + 7, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // Pickups and projectiles sit above the floor but below the snakes.
    if (this.adventure) this.adventure.drawItems(ctx, this.elapsed);

    // Boss
    if (this.boss && this.boss.alive) this._drawBoss(ctx);

    // Snakes (tail to head). A short, bright flash and double shockwave make
    // each pickup legible without changing growth or collision values.
    for (const s of this.snakes) {
      if (!s.alive) continue;
      if (s.eatFlash > 0 || s.eatBurst > 0) {
        const flash = Math.max(0, s.eatFlash || 0);
        const burst = Math.max(0, s.eatBurst || 0);
        const color = s.eatBurstColor || '#fff3a6';
        const progress = Math.min(1, burst / 0.5);
        const radius = s.radius * (2.4 + (1 - progress) * 4.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (flash > 0) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 6);
          glow.addColorStop(0, '#ffffff');
          glow.addColorStop(0.2, color);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = Math.min(0.8, flash * 2.4);
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.radius * 6, 0, Math.PI * 2); ctx.fill();
        }
        if (burst > 0) {
          ctx.globalAlpha = Math.min(1, progress * 1.8);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8 * progress + 2;
          ctx.beginPath(); ctx.arc(s.x, s.y, radius, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = color; ctx.lineWidth = 4 * progress + 1;
          ctx.beginPath(); ctx.arc(s.x, s.y, radius * 0.72, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
      this._drawSnake(ctx, s);
    }
    this._drawFriendGhost(ctx);

    // Particles (world space)
    Effects.draw(ctx);

    // Screen-space vignette (cached gradient)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this._vigGrad) {
      ctx.fillStyle = this._vigGrad;
      ctx.fillRect(0, 0, w, h);
    }
    this._drawWorldAtmosphere(ctx, w, h);
    this._drawAtlasWeather(ctx, w, h);
    Effects.drawScreen(ctx, w, h);
  }

  /* Catmull-Rom smoothing: resample the trail into a dense curved path */
  _smoothTrail(s, segN) {
    const step = this.lowQuality ? s.spacing : s.spacing * 0.62;
    const ctrl = [{ x: s.x, y: s.y }];
    for (let i = 0; i < segN; i++) {
      const p = s.trail[i];
      if (p) ctrl.push(p);
    }
    if (ctrl.length < 2) return null;

    const out = [{ x: ctrl[0].x, y: ctrl[0].y }];
    for (let k = 0; k < ctrl.length - 1; k++) {
      const p0 = ctrl[Math.max(0, k - 1)];
      const p1 = ctrl[k];
      const p2 = ctrl[k + 1];
      const p3 = ctrl[Math.min(ctrl.length - 1, k + 2)];
      const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y) || step;
      const n = Math.max(1, Math.round(segLen / step));
      for (let j = 1; j <= n; j++) {
        const t = j / n;
        const t2 = t * t, t3 = t2 * t;
        out.push({
          x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        });
      }
    }
    // Sprite angle faces the head (toward the previous sample)
    for (let i = 0; i < out.length; i++) {
      const a = out[Math.max(0, i - 1)];
      out[i].ang = Math.atan2(a.y - out[i].y, a.x - out[i].x);
    }
    return out;
  }

  _drawSnake(ctx, s) {
    // Cull snakes fully outside the padded viewport
    const VH = this._viewHalf;
    const reach = s.lengthSegs * s.spacing;
    if (Math.abs(s.x - this.cam.x) > VH.w + reach ||
        Math.abs(s.y - this.cam.y) > VH.h + reach) return;

    const skin = s.skin;
    // Local AI uses the three little reference-art palettes. A player's
    // equipped skin, and every online player's actual skin, remain their own.
    const skinIndex = Sprites.skinDefs.findIndex((def) => def.id === skin);
    const rivalColor = !this.online && !s.isPlayer && !s.isGhost
      ? ['pink', 'yellow', 'purple'][(Math.max(1, skinIndex) - 1) % 3] : null;
    const rivalHead = rivalColor && Sprites.img(`rival-${rivalColor}-head`);
    const rivalBody = rivalColor && Sprites.img(`rival-${rivalColor}-body`);
    const storybookRival = !!rivalHead && !!rivalBody;
    const bodyImg = storybookRival ? rivalBody : Sprites.img(`${skin}-body`);
    const headImg = storybookRival ? rivalHead : Sprites.img(`${skin}-head`);
    const tailImg = Sprites.img(`${skin}-tail`);
    const segN = Math.min(s.trail.length, Math.ceil(s.lengthSegs));
    const path = this._smoothTrail(s, segN);
    if (!path) return;
    const storybookBlue = !storybookRival && skin === 'blue-snake' && !!headImg && !!bodyImg;
    const storybookParts = storybookBlue || storybookRival;

    ctx.save();
    if (s.spawnGuard > 0) ctx.globalAlpha = 0.55 + 0.35 * Math.sin(performance.now() / 90);
    const powers = s.isPlayer ? this.adventure : null;
    if (powers && powers.has('ghost')) ctx.globalAlpha *= 0.48;

    // Soft glow halo along the body (brighter while boosting or evolved).
    const hue = powers && powers.has('evolution') ? '#ffd74e' : storybookRival
      ? { pink: '#f48bad', yellow: '#ffd56c', purple: '#c18af2' }[rivalColor]
      : (Sprites.skinDefs.find((d) => d.id === skin) || {}).hue || s.color;
    if (!this.lowQuality && (!storybookParts || s.boostSmooth > 0.1)) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = (0.16 + (s.boostSmooth || 0) * 0.22) *
        (s.spawnGuard > 0 ? 0.7 : 1);
      ctx.strokeStyle = hue;
      ctx.lineWidth = s.radius * (2.15 + (s.boostSmooth || 0) * 0.55);
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();
      ctx.restore();
    }

    if (storybookParts) {
      // The rounded reference-art segments are spaced by distance along the
      // actual trail, so they continue to bend, grow and shrink with gameplay.
      if (!this.lowQuality) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#31521c15'; ctx.lineWidth = s.radius * (storybookRival ? 1.65 : 2.25);
        ctx.shadowColor = '#314d1c77'; ctx.shadowBlur = s.radius * 0.8;
        ctx.shadowOffsetY = s.radius * 0.6;
        ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke(); ctx.restore();
      }
      if (storybookBlue) {
        // A warm underside joins the individually shaded segments while they
        // follow the real curved path, including in reduced-quality mode.
        ctx.save(); ctx.translate(0, s.radius * 0.65);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#e9d8a3'; ctx.lineWidth = s.radius * 2.25;
        ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke(); ctx.restore();
      }
      const beads = [];
      const interval = s.spacing * (storybookRival ? 1.4 : 2.05);
      let distance = 0, next = 0;
      for (let i = 1; i < path.length; i++) {
        const before = path[i - 1], after = path[i];
        const length = Math.hypot(after.x - before.x, after.y - before.y);
        if (length < 0.001) continue;
        while (next <= distance + length) {
          const t = (next - distance) / length;
          beads.push({ x: before.x + (after.x - before.x) * t,
            y: before.y + (after.y - before.y) * t,
            ang: Math.atan2(before.y - after.y, before.x - after.x) });
          next += interval;
        }
        distance += length;
      }
      for (let i = beads.length - 1; i >= 0; i--) {
        const p = beads[i];
        if (Math.abs(p.x - this.cam.x) > VH.w || Math.abs(p.y - this.cam.y) > VH.h) continue;
        const fromTail = beads.length - 1 - i;
        const taper = Math.min(1, 0.75 + fromTail * 0.15);
        const size = s.radius * 9.85 * taper;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        ctx.drawImage(bodyImg, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    } else {
      // Preserve each other skin's own head, body and tail art.
      for (let i = path.length - 1; i >= 1; i--) {
        const p = path[i];
        if (Math.abs(p.x - this.cam.x) > VH.w || Math.abs(p.y - this.cam.y) > VH.h) continue;
        const isTail = i >= path.length - 3;
        const img = isTail ? tailImg : bodyImg;
        const size = s.radius * (isTail ? 2.5 : 2.35);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        if (img) {
          ctx.drawImage(img, -size / 2, -size / 2, size, size);
        } else {
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (powers && powers.has('evolution')) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = '#ffd85b99'; ctx.lineWidth = s.radius * 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke(); ctx.restore();
    }

    // Short speed streaks make boost and wind boots visible.
    if (s.boostSmooth > 0.1 || (powers && powers.has('boots'))) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      const streak = Math.max(s.boostSmooth || 0, powers && powers.has('boots') ? 0.6 : 0);
      ctx.globalAlpha = Math.min(0.8, streak * 0.7);
      ctx.strokeStyle = hue;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (const y of [-1.5, -0.9, 0.9, 1.5]) {
        ctx.beginPath();
        ctx.moveTo(-s.radius * 1.7, y * s.radius);
        ctx.lineTo(-s.radius * (3.2 + streak), y * s.radius);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Head
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    const hs = s.radius * (storybookParts ? 9.85 : 4.2);
    if (headImg) {
      ctx.drawImage(headImg, -hs / 2, -hs / 2, hs, hs);
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Distinct silhouettes and colors make active powers readable in motion.
    if (powers && powers.has('fire')) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      ctx.fillStyle = '#ff8055cc'; ctx.beginPath();
      ctx.moveTo(s.radius * 1.1, -s.radius * 0.9);
      ctx.quadraticCurveTo(s.radius * 3, 0, s.radius * 1.1, s.radius * 0.9);
      ctx.quadraticCurveTo(s.radius * 1.6, 0, s.radius * 1.1, -s.radius * 0.9);
      ctx.fill(); ctx.restore();
    }
    if (powers && powers.has('wings')) {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      ctx.fillStyle = '#fff9e4ee'; ctx.strokeStyle = '#a9d9df'; ctx.lineWidth = 2;
      for (const sign of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(-s.radius * 0.2, sign * s.radius * 1.75,
          s.radius * 1.1, s.radius * 0.55, sign * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    if (s.freezeTime > 0 || (powers && powers.has('ice'))) {
      ctx.save(); ctx.strokeStyle = '#d5fbffdd'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.radius * 1.7, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (powers && (powers.has('lucky') || powers.has('magnet'))) {
      ctx.save(); ctx.translate(s.x, s.y);
      ctx.strokeStyle = powers.has('lucky') ? '#ffe979cc' : '#ff9fb4bb';
      ctx.lineWidth = 3; ctx.setLineDash([5, 8]);
      ctx.lineDashOffset = -this.elapsed * 12;
      ctx.beginPath(); ctx.arc(0, 0, s.radius * 2.9, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (s.growthPulse > 0) {
      ctx.save(); ctx.globalAlpha = s.growthPulse; ctx.strokeStyle = '#fff8b9'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.radius * (2.3 + (0.7 - s.growthPulse)), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    // Shield and star protection are visualized as a protective bubble.
    if (s.up.shield > 0 || (powers && (powers.has('shield') || powers.has('evolution')))) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.strokeStyle = powers && powers.has('evolution') ? '#ffe37ddd' : '#7df0ffcc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * 2.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Keep player identities visible in the online room. The solo reference
    // has no floating name tags; its AI names remain in the live ranking.
    if (this.online) {
      ctx.save();
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0a2c3aaa';
      const labelY = s.y - s.radius * (storybookBlue ? 5.3 : 2.2);
      ctx.strokeText(s.name, s.x, labelY);
      ctx.fillStyle = '#fff';
      ctx.fillText(s.name, s.x, labelY);
      ctx.restore();
    }
  }

  /* Storm Hawk: procedural raptor (no sprite sheet), phases readable at a
   * glance — spread flapping wings while soaring, tucked wings and a dive
   * line during the swoop, a wobbling downed body while stunned. */
  _drawHawk(ctx, B) {
    if (B.phase === 'swoop') {
      ctx.save();
      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = '#ff3a71';
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(B.x, B.y);
      ctx.lineTo(B.x + Math.cos(B.dashAngle) * 460, B.y + Math.sin(B.dashAngle) * 460);
      ctx.stroke();
      ctx.restore();
    }

    // Storm ribbon underlay follows the same path as the hit test.
    if (B.trail.length) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#3e5f8f';
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = B.radius * 1.5;
      ctx.beginPath();
      ctx.moveTo(B.x, B.y);
      for (const point of B.trail) ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (B.invuln > 0 && Math.floor(B.invuln * 10) % 2 === 0) ctx.globalAlpha = 0.5;
    ctx.translate(B.x, B.y);
    ctx.rotate(B.angle);
    if (B.phase === 'stun') ctx.rotate(Math.sin(this.elapsed * 18) * 0.12);

    const r = B.radius;
    const flap = B.phase === 'soar' ? Math.sin(this.elapsed * 11) * r * 0.45 : 0;

    // Wings (drawn before the body so the torso overlaps the roots).
    ctx.fillStyle = '#33507c';
    const wing = (side) => {
      ctx.beginPath();
      ctx.moveTo(r * 0.5, side * r * 0.35);
      if (B.phase === 'swoop') {
        ctx.lineTo(-r * 2.5, side * r * 0.3);      // tucked for the dive
        ctx.lineTo(-r * 1.5, side * r * 0.9);
      } else if (B.phase === 'stun') {
        ctx.lineTo(r * 0.4, side * (r * 2.7));      // splayed while downed
        ctx.lineTo(-r * 1.8, side * r * 1.4);
      } else {
        ctx.lineTo(-r * 0.3, side * (r * 2.3 + flap)); // spread + flapping
        ctx.lineTo(-r * 1.9, side * r * 0.8);
      }
      ctx.closePath();
      ctx.fill();
    };
    wing(-1);
    wing(1);

    // Tail feathers.
    ctx.fillStyle = '#2b4066';
    ctx.beginPath();
    ctx.moveTo(-r * 1.2, 0);
    ctx.lineTo(-r * 2.7, -r * 0.6);
    ctx.lineTo(-r * 2.7, r * 0.6);
    ctx.closePath();
    ctx.fill();

    // Torso + belly.
    ctx.fillStyle = '#4a6fa5';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.5, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfe9f5';
    ctx.beginPath();
    ctx.ellipse(r * 0.15, r * 0.2, r * 1.0, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head, beak and eyes.
    ctx.fillStyle = '#4a6fa5';
    ctx.beginPath();
    ctx.arc(r * 1.35, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(r * 2.2, 0);
    ctx.lineTo(r * 1.55, -r * 0.28);
    ctx.lineTo(r * 1.55, r * 0.28);
    ctx.closePath();
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 1.6, side * r * 0.3, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = B.phase === 'stun' ? '#8899aa' : '#1d2a3a';
      ctx.beginPath();
      ctx.arc(r * 1.66, side * r * 0.3, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dizzy rings while stunned.
    if (B.phase === 'stun') {
      ctx.strokeStyle = '#ffe9a9';
      ctx.lineWidth = 3;
      for (let i = 0; i < 2; i++) {
        const a = this.elapsed * 6 + i * Math.PI;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.9, -r * 1.7 + Math.sin(a) * r * 0.25, r * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawBoss(ctx) {
    const B = this.boss;
    if (B.type === 'storm-hawk') { this._drawHawk(ctx, B); return; }
    const bodyImg = Sprites.img('boss-body');
    const headImg = Sprites.img('boss-head');
    const tailImg = Sprites.img('boss-tail');

    // Dash warning line
    if (B.phase === 'warning') {
      ctx.save();
      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = '#ff3a71';
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(B.x, B.y);
      ctx.lineTo(B.x + Math.cos(B.angle) * 420, B.y + Math.sin(B.angle) * 420);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (B.invuln > 0 && Math.floor(B.invuln * 10) % 2 === 0) ctx.globalAlpha = 0.5;

    // A continuous underlay follows the same world-space trail as the hit
    // test; shaded sprites on top give it depth without exposing gaps.
    if (B.trail.length) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#895297'; ctx.lineWidth = B.radius * 1.9;
      ctx.beginPath(); ctx.moveTo(B.x, B.y);
      for (const point of B.trail) ctx.lineTo(point.x, point.y);
      ctx.stroke(); ctx.restore();
    }
    for (let i = B.trail.length - 1; i >= 1; i -= 3) {
      const p = B.trail[i];
      const n = B.trail[Math.max(0, i - 1)];
      const ang = Math.atan2(n.y - p.y, n.x - p.x);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      const img = i >= B.trail.length - 3 ? tailImg : bodyImg;
      // Taper the decorative tail without changing the collision path or radius.
      const taper = Math.min(1, Math.max(0.45, (B.trail.length - i) / 7));
      const size = B.radius * 3.1 * taper;
      if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
      else {
        ctx.fillStyle = '#8d28ad';
        ctx.beginPath();
        ctx.arc(0, 0, B.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(B.x, B.y);
    ctx.rotate(B.angle);
    const hs = B.radius * 4.1;
    if (headImg) ctx.drawImage(headImg, -hs / 2, -hs / 2, hs, hs);
    else {
      ctx.fillStyle = '#ad2ca9';
      ctx.beginPath();
      ctx.arc(0, 0, B.radius * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    ctx.save();
    ctx.font = 'bold 15px system-ui';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd9ee';
    ctx.strokeStyle = '#5c1043';
    ctx.lineWidth = 3;
    const label = 'Shadow Serpent';
    ctx.strokeText(label, B.x, B.y - B.radius * 2.4);
    ctx.fillText(label, B.x, B.y - B.radius * 2.4);
    ctx.restore();
  }
}
