/* ============ World Atlas + Base UI (rendering only) ============
 * Catalog and rules live in world-atlas.js; dynamic environment rules live in
 * atlas-systems.js. This module owns DOM, map drawing and launch commands.
 */
(function (root) {
  'use strict';

  const AtlasUI = {
    ui: null,
    selectedWorld: 'verdant',
    selectedZone: 'heart',
    tab: 'map',
    _initialized: false,

    init(ui) {
      this.ui = ui;
      if (!root.WorldAtlas || this._initialized) return;
      this._initialized = true;
      const state = this.state();
      this.selectedWorld = state.selectedWorld || 'verdant';
      this.selectedZone = 'heart';
      const bind = (id, event, handler) => {
        const element = document.getElementById(id);
        if (element) element.addEventListener(event, handler);
      };
      bind('btnAtlasHome', 'click', () => this.open());
      bind('btnAtlasHomeCompact', 'click', () => this.open());
      bind('btnAtlasWorld', 'click', () => {
        const legacy = this.regions().find((region) => region.id === ui.save.region);
        const world = root.WorldAtlas.WORLDS.find((item) => item.legacyRegion === ui.save.region) ||
          (legacy && root.WorldAtlas.WORLDS.find((item) => item.simulationRegion === legacy.id));
        this.open(world ? world.id : this.selectedWorld);
      });
      bind('btnAtlasClose', 'click', () => this.close());
      bind('btnAtlasCloseFooter', 'click', () => { this.close(); ui.showPage('home'); });
      bind('btnAtlasLegacy', 'click', () => {
        this.close();
        ui.openExploration(ui.save.region || 'meadow');
      });
      bind('btnAtlasBaseEnd', 'click', () => {
        closeModal('modalEnd');
        ui.showPage('home');
        this.open(this.selectedWorld);
        this.tab = 'base';
        this.render();
      });
      document.querySelectorAll('[data-atlas-tab]').forEach((button) => button.addEventListener('click', () => {
        this.tab = button.dataset.atlasTab;
        this.render();
      }));
      const map = document.getElementById('atlasWorldNodes');
      if (map) map.addEventListener('click', (event) => {
        const button = event.target.closest('[data-atlas-world]');
        if (!button) return;
        this.selectWorld(button.dataset.atlasWorld);
      });
      const regions = document.getElementById('atlasRegionDetail');
      if (regions) regions.addEventListener('click', (event) => {
        const zoneButton = event.target.closest('[data-atlas-zone-select]');
        if (zoneButton) {
          this.selectedZone = zoneButton.dataset.atlasZoneSelect;
          this.render();
          return;
        }
        const exploreButton = event.target.closest('[data-atlas-explore-zone]');
        if (exploreButton && !exploreButton.disabled) {
          this.launch(null, exploreButton.dataset.atlasExploreZone);
          return;
        }
        const levelButton = event.target.closest('[data-atlas-level-id]');
        if (levelButton && !levelButton.disabled) {
          const level = root.WorldAtlas.getLevel(levelButton.dataset.atlasLevelId);
          this.launch(level, level && level.zoneId);
        }
      });
      const worldDetail = document.getElementById('atlasWorldDetail');
      if (worldDetail) worldDetail.addEventListener('click', (event) => {
        if (event.target.closest('[data-atlas-regenerate]')) this.regenerate();
      });
      const base = document.getElementById('atlasBaseGrid');
      if (base) base.addEventListener('click', (event) => {
        const button = event.target.closest('[data-atlas-build]');
        if (button && !button.disabled) this.build(button.dataset.atlasBuild);
      });
      const projects = document.getElementById('atlasProjectGrid');
      if (projects) projects.addEventListener('click', (event) => {
        const button = event.target.closest('[data-atlas-project]');
        if (button && !button.disabled) this.buildProject(button.dataset.atlasProject);
      });
    },

    state() {
      if (!this.ui || !this.ui.save) return root.WorldAtlas.emptyState();
      return root.WorldAtlas.normalizeState(this.ui.save.worldAtlas);
    },
    regions() {
      return typeof REGIONS !== 'undefined' ? REGIONS : (root.REGIONS || []);
    },
    label(world) {
      return `${String(world.number).padStart(2, '0')} · ${world.name}`;
    },
    accessibleLabel(world) {
      return `${this.label(world)} · ${world.cnName}`;
    },
    open(worldId) {
      if (!this.ui || !root.WorldAtlas) return false;
      const state = this.state();
      const requested = root.WorldAtlas.getWorld(worldId || state.selectedWorld) || root.WorldAtlas.getWorld('verdant');
      this.selectedWorld = requested.id;
      this.selectedZone = 'heart';
      this.tab = 'map';
      this.render();
      openModal('modalAtlas');
      return true;
    },
    close() { closeModal('modalAtlas'); },
    selectWorld(worldId) {
      const world = root.WorldAtlas.getWorld(worldId);
      if (!world) return;
      this.selectedWorld = world.id;
      this.selectedZone = 'heart';
      const state = this.state();
      state.selectedWorld = world.id;
      this.ui.save.worldAtlas = state;
      try { this.ui.persist(); } catch (error) { this.ui.toast('Unable to save the selected world.'); }
      this.render();
    },
    regenerate() {
      const state = this.state();
      state.seed = `atlas-${Date.now().toString(36)}`;
      const saved = this.ui.commitLocalReward(() => {
        this.ui.save.worldAtlas = state;
        return true;
      }, 'Unable to save the new map seed.');
      if (saved) { this.render(); this.ui.toast('New procedural terrain seed · progress kept'); }
    },

    render() {
      if (!this.ui || !root.WorldAtlas) return;
      const state = this.state();
      if (!root.WorldAtlas.getWorld(this.selectedWorld)) this.selectedWorld = state.selectedWorld || 'verdant';
      const world = root.WorldAtlas.getWorld(this.selectedWorld) || root.WorldAtlas.WORLDS[0];
      if (!world.zones.some((zone) => zone.id === this.selectedZone)) this.selectedZone = 'heart';
      this.renderWallet(state);
      this.renderWorldMap(state, world);
      this.renderWorldDetail(state, world);
      this.renderRegions(state, world);
      this.renderBase(state);
      this.renderProjects(state, world);
      document.querySelectorAll('[data-atlas-tab]').forEach((button) => {
        const active = button.dataset.atlasTab === this.tab;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', String(active));
      });
      document.getElementById('atlasMapPanel').hidden = this.tab !== 'map';
      document.getElementById('atlasBasePanel').hidden = this.tab !== 'base';
      document.getElementById('atlasProjectsPanel').hidden = this.tab !== 'projects';
      const unlocked = root.WorldAtlas.isWorldUnlocked(this.ui.save, world);
      document.getElementById('atlasSummary').textContent = unlocked
        ? `${this.label(world)} · ${root.WorldAtlas.regionProgress(state.exploration, world.id).percent}% explored · local Solo only`
        : `${this.label(world)} is locked · complete its unlock goal to travel`;
    },
    renderWallet(state) {
      const coins = Number(this.ui.save.coins) || 0;
      const resources = state.resources;
      document.getElementById('atlasWallet').innerHTML =
        `<span>COINS <b>${coins.toLocaleString('en-US')}</b></span>` +
        root.WorldAtlas.RESOURCE_TYPES.map((type) => `<span class="atlas-resource" style="--resource-color:${type === 'wood' ? '#8eb99d' : type === 'stone' ? '#a7a7b5' : '#b58bd8'}">${type.toUpperCase()} <b>${resources[type]}</b></span>`).join('') +
        `<span>MAP SEED <b>${escapeHtml(state.seed)}</b></span>`;
    },
    renderWorldMap(state, selected) {
      const unlocked = (world) => root.WorldAtlas.isWorldUnlocked(this.ui.save, world);
      const routes = root.WorldAtlas.WORLD_LINKS.map(([from, to]) => {
        const a = root.WorldAtlas.getWorld(from), b = root.WorldAtlas.getWorld(to);
        if (!a || !b) return '';
        const open = unlocked(a) && unlocked(b);
        return `<line x1="${a.mapX}" y1="${a.mapY}" x2="${b.mapX}" y2="${b.mapY}" class="${open ? 'open' : ''}"></line>`;
      }).join('');
      document.getElementById('atlasWorldRoutes').innerHTML = routes;
      document.getElementById('atlasWorldNodes').innerHTML = root.WorldAtlas.WORLDS.map((world) => {
        const open = unlocked(world);
        const progress = root.WorldAtlas.regionProgress(state.exploration, world.id);
        return `<button type="button" class="atlas-world-node${world.id === selected.id ? ' active' : ''}" ` +
          `style="left:${world.mapX}%;top:${world.mapY}%" data-atlas-world="${world.id}" ` +
          `aria-pressed="${world.id === selected.id}" aria-label="${escapeHtml(this.accessibleLabel(world))}" data-cn-name="${escapeHtml(world.cnName)}" ${open ? '' : 'disabled'} title="${open ? escapeHtml(this.accessibleLabel(world)) : 'Locked'}">` +
          `<b>${String(world.number).padStart(2, '0')}</b><span>${escapeHtml(world.name)}</span><small>${open ? `${progress.percent}%` : 'LOCKED'}</small></button>`;
      }).join('');
    },
    renderWorldDetail(state, world) {
      const open = root.WorldAtlas.isWorldUnlocked(this.ui.save, world);
      const progress = root.WorldAtlas.regionProgress(state.exploration, world.id);
      const links = root.WorldAtlas.WORLD_LINKS.filter(([from, to]) => from === world.id || to === world.id)
        .map(([from, to]) => root.WorldAtlas.getWorld(from === world.id ? to : from)).filter(Boolean)
        .map((linked) => this.label(linked)).join(' · ');
      const requirement = world.requires && root.WorldAtlas.getLevel(world.requires.level);
      document.getElementById('atlasWorldDetail').innerHTML = `<h3>${escapeHtml(this.label(world))}</h3>` +
        `<p>${open ? `${progress.visited}/${progress.zones} regions · ${progress.completed}/${progress.levels} objectives · ${progress.chests}/${progress.zones} chests` : 'Locked destination'}</p>` +
        `<div class="atlas-progress" role="progressbar" aria-label="${escapeHtml(world.name)} exploration" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><i style="width:${progress.percent}%"></i></div>` +
        (open ? '' : `<p>${requirement ? `Complete ${escapeHtml(requirement.name)} or reach best ${world.unlockAt.toLocaleString('en-US')}.` : `Reach best ${world.unlockAt.toLocaleString('en-US')} to unlock.`}</p>`) +
        `<div class="atlas-world-links">CONNECTED: ${escapeHtml(links || 'No routes yet')}</div>` +
        `<button type="button" class="atlas-world-button" data-atlas-regenerate>NEW MAP SEED</button>`;
    },
    renderRegions(state, world) {
      const worldOpen = root.WorldAtlas.isWorldUnlocked(this.ui.save, world);
      const zones = world.zones.map((zone) => {
        const selected = zone.id === this.selectedZone;
        const zoneOpen = worldOpen && root.WorldAtlas.canEnterZone(state.exploration, world.id, zone);
        const visited = root.WorldAtlas.has(state.exploration, 'visited', zone.key);
        const chest = root.WorldAtlas.has(state.exploration, 'chests', zone.chest.id);
        const levels = zone.levels.map((level) => {
          const status = worldOpen ? root.WorldAtlas.levelStatus(state.exploration, world.id, level) : { locked: true, reason: 'world locked', completed: false };
          return `<button type="button" class="atlas-objective" data-atlas-level-id="${level.id}" ${status.locked ? 'disabled' : ''}>` +
            `<b>${escapeHtml(level.name)}</b><small>${status.completed ? 'COMPLETE · REPLAY' : status.locked ? escapeHtml(status.reason.replace(/-/g, ' ').toUpperCase()) : `TARGET ${level.target || 'BOSS'} · +${level.reward} COINS`}</small></button>`;
        }).join('');
        return `<article class="atlas-zone-card${selected ? ' selected' : ''}${zoneOpen ? '' : ' locked'}" data-atlas-zone-card="${zone.key}">` +
          `<h4>${escapeHtml(zone.name)}</h4><div class="atlas-zone-meta">${escapeHtml(zone.terrainInfo.label)} · ${visited ? 'DISCOVERED' : zoneOpen ? 'READY' : 'LOCKED'} · CHEST ${chest ? 'FOUND' : 'HIDDEN'}</div>` +
          `<div class="atlas-landmarks">${zone.landmarks.map((landmark) => escapeHtml(landmark.name)).join(' · ')}<br>Connections: ${zone.connections.join(', ')}</div>` +
          `<button type="button" class="atlas-zone-select" data-atlas-zone-select="${zone.id}">${selected ? 'SELECTED REGION' : 'VIEW REGION'}</button>` +
          (selected ? `<button type="button" class="btn gold atlas-free-explore" data-atlas-explore-zone="${zone.id}" ${zoneOpen ? '' : 'disabled'}>EXPLORE REAL TERRAIN</button><div class="atlas-objective-list">${levels}</div>` : '') +
          `</article>`;
      }).join('');
      document.getElementById('atlasRegionDetail').innerHTML = `<div class="atlas-region-heading"><h3>CONNECTED REGIONS</h3><span>Select a region, then explore or choose an objective</span></div><div class="atlas-zone-list">${zones}</div>`;
    },
    renderBase(state) {
      const coins = Number(this.ui.save.coins) || 0;
      document.getElementById('atlasBaseGrid').innerHTML = root.WorldAtlas.BUILDINGS.map((building) => {
        const status = root.WorldAtlas.buildingStatus(state, building.id, coins);
        const cost = status.cost ? Object.entries(status.cost).filter(([, value]) => value > 0)
          .map(([key, value]) => `${key.toUpperCase()} ${value}`).join(' · ') : '';
        return `<article class="atlas-build-card"><h3>${escapeHtml(building.name)}</h3><div class="atlas-card-level">LEVEL ${status.level} / ${building.maxLevel}</div>` +
          `<p>${escapeHtml(building.description)}</p><div class="atlas-card-cost">${cost || 'MAX LEVEL'}${status.reason ? ` · ${escapeHtml(status.reason)}` : ''}</div>` +
          `<button type="button" class="btn ${status.ok ? 'gold' : ''}" data-atlas-build="${building.id}" ${status.ok ? '' : 'disabled'}>${status.level ? 'UPGRADE' : 'BUILD'}</button></article>`;
      }).join('');
    },
    renderProjects(state, world) {
      const worldOpen = root.WorldAtlas.isWorldUnlocked(this.ui.save, world);
      document.getElementById('atlasProjectGrid').innerHTML = root.WorldAtlas.WORLD_PROJECTS
        .filter((project) => project.worldId === world.id).map((project) => {
          const status = root.WorldAtlas.projectStatus(state, project.id);
          const cost = status.cost ? Object.entries(status.cost).filter(([, value]) => value > 0)
            .map(([key, value]) => `${key.toUpperCase()} ${value}`).join(' · ') : '';
          return `<article class="atlas-project-card"><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.description)}</p>` +
            `<div class="atlas-card-cost">${status.built ? 'RESTORED · +10% LOCAL RESOURCES' : `${cost}${status.reason ? ` · ${escapeHtml(status.reason)}` : ''}`}</div>` +
            `<button type="button" class="btn ${status.ok ? 'gold' : ''}" data-atlas-project="${project.id}" ${status.ok && worldOpen ? '' : 'disabled'}>${status.built ? 'BUILT' : 'BUILD PROJECT'}</button></article>`;
        }).join('');
    },

    launch(level, zoneId) {
      if (!this.ui || !root.WorldAtlas) return false;
      const world = root.WorldAtlas.getWorld(this.selectedWorld);
      if (!world || !root.WorldAtlas.isWorldUnlocked(this.ui.save, world)) {
        this.ui.toast('This world is locked. Complete its unlock goal first.');
        return false;
      }
      const zone = root.WorldAtlas.getZone(world.id, zoneId || (level && level.zoneId) || this.selectedZone);
      if (!zone) return false;
      if (level) {
        const status = root.WorldAtlas.levelStatus(this.state().exploration, world.id, level);
        if (status.locked || level.regionId !== world.id) {
          this.ui.toast(`Objective locked: ${status.reason.replace(/-/g, ' ')}`);
          return false;
        }
      } else if (!root.WorldAtlas.canEnterZone(this.state().exploration, world.id, zone)) {
        this.ui.toast('Discover the connected region before exploring here.');
        return false;
      }
      const region = this.regions().find((item) => item.id === world.simulationRegion);
      if (!region) { this.ui.toast('This atlas destination has no local terrain profile.'); return false; }
      const state = this.state();
      const options = {
        regionId: region.id, atlasWorldId: world.id, atlasZoneId: zone.id,
        atlasLevelId: level ? level.id : null, atlasState: state.exploration,
        atlasWorldBuilds: state.worldBuilds,
        atlasBonuses: root.WorldAtlas.baseBonuses(state),
        atlasProjectBonuses: root.WorldAtlas.projectBonuses(state, world.id),
        atlasSeed: state.seed,
      };
      this.ui._lastMode = 'solo';
      this.ui._pendingTrialSkin = null;
      const started = this.ui._launchSolo(null, false, false, options);
      if (started) {
        this.close();
        this.ui.game.focusInput();
      }
      return started;
    },

    build(buildingId) {
      const state = this.state();
      const status = root.WorldAtlas.buildingStatus(state, buildingId, this.ui.save.coins);
      if (!status.ok) { this.ui.toast(status.reason); return false; }
      const saved = this.ui.commitLocalReward(() => {
        const result = root.WorldAtlas.build(this.ui.save.worldAtlas, buildingId, this.ui.save.coins);
        if (!result.ok) return null;
        this.ui.save.worldAtlas = result.state;
        this.ui.save.coins = result.coins;
        return true;
      }, 'Unable to save base construction on this device.');
      if (saved) { this.render(); this.ui.toast('Base facility built or upgraded'); }
      return !!saved;
    },
    buildProject(projectId) {
      const state = this.state();
      const status = root.WorldAtlas.projectStatus(state, projectId);
      if (!status.ok) { this.ui.toast(status.reason); return false; }
      const saved = this.ui.commitLocalReward(() => {
        const result = root.WorldAtlas.buildProject(this.ui.save.worldAtlas, projectId);
        if (!result.ok) return null;
        this.ui.save.worldAtlas = result.state;
        return true;
      }, 'Unable to save the world project on this device.');
      if (saved) { this.render(); this.ui.toast('World landmark restored'); }
      return !!saved;
    },

    onResource(node, amount) {
      if (!this.ui || !node) return;
      const saved = this.ui.commitLocalReward(() => {
        const next = root.WorldAtlas.addResource(this.ui.save.worldAtlas, node.type, amount);
        if (!next) return null;
        this.ui.save.worldAtlas = next;
        return true;
      }, 'Unable to save atlas resources on this device.');
      if (saved && document.getElementById('modalAtlas').classList.contains('show')) this.render();
      return !!saved;
    },
    renderHud(game) {
      const panel = document.getElementById('atlasHud');
      if (!panel) return;
      const active = !!(game && game.atlasRun && game.player && game.player.alive);
      panel.hidden = !active;
      if (!active) return;
      const world = root.WorldAtlas.getWorld(game.explorationRegionId);
      const zone = game.activeZone;
      const environment = game.atlasEnvironment;
      document.getElementById('atlasHudWorld').textContent = world ? this.label(world) : 'WORLD ATLAS';
      document.getElementById('atlasHudZone').textContent = zone ? `${zone.name} · ${zone.terrainInfo.label}` : '';
      document.getElementById('atlasHudEnvironment').textContent = environment
        ? `${environment.phaseLabel} · ${environment.weatherLabel}` : 'EXPLORING';
      document.getElementById('atlasHudEvent').textContent = game.atlasEvent ? game.atlasEvent.title : '';
    },
  };

  root.AtlasUI = AtlasUI;
})(typeof window !== 'undefined' ? window : globalThis);
