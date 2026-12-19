/* ============ Snake 2.0 world atlas: data, exploration and base rules ============
 * The atlas is a local Solo layer. It deliberately does not import the online
 * server or change the legacy arena catalog. Legacy exploration IDs are
 * migrated once into canonical atlas IDs while the old save remains readable.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WorldAtlas = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  const VERSION = 2;
  const RESOURCE_TYPES = ['wood', 'stone', 'crystal'];
  const LEGACY_REGIONS = {
    meadow: 'verdant',
    'neon-city': 'crystal',
    desert: 'golden-desert',
    factory: 'magic',
    abyss: 'sky',
  };
  const LEGACY_UNLOCK = { meadow: 0, 'neon-city': 1500, desert: 3000, factory: 5000, abyss: 8000 };
  const ZONE_LAYOUT = [
    { id: 'heart', x: 0.5, y: 0.5, r: 0.25, chestX: 0.5, chestY: 0.32 },
    { id: 'wild', x: 0.22, y: 0.22, r: 0.22, chestX: 0.30, chestY: 0.16,
      unlock: { visited: 'heart' } },
    { id: 'secret', x: 0.78, y: 0.22, r: 0.18, chestX: 0.70, chestY: 0.16,
      unlock: { chest: 'heart' } },
  ];
  const LEVEL_TYPES = [
    { type: 'normal', name: 'Explore', completion: 'collect', reward: 15 },
    { type: 'elite', name: 'Elite', completion: 'collect', reward: 25 },
    { type: 'hidden', name: 'Hidden', completion: 'collect', reward: 35 },
    { type: 'boss', name: 'Boss', completion: 'boss', reward: 50 },
  ];
  const TERRAIN = {
    forest: { label: 'Forest', speed: 0.78, color: '#4f9b62' },
    river: { label: 'River', speed: 0.55, color: '#65c8e8' },
    cave: { label: 'Cave', speed: 0.84, color: '#7c6b9e' },
    desert: { label: 'Desert', speed: 0.9, color: '#d9b86c' },
    ruins: { label: 'Ruins', speed: 0.86, color: '#a99a83' },
    snow: { label: 'Snow', speed: 0.72, color: '#d9f2fa' },
    water: { label: 'Water', speed: 0.55, color: '#58b9dc' },
    beach: { label: 'Beach', speed: 0.94, color: '#f2d79b' },
    volcano: { label: 'Volcano', speed: 0.76, color: '#d66b55' },
    mountain: { label: 'Mountain', speed: 0.64, color: '#8c8190' },
    magic: { label: 'Magic', speed: 0.9, color: '#b68be8' },
    cloud: { label: 'Cloud', speed: 0.82, color: '#d9e8f5' },
    sky: { label: 'Sky', speed: 0.9, color: '#a8d8ef' },
    crystal: { label: 'Crystal', speed: 0.86, color: '#9edce8' },
    road: { label: 'Road', speed: 1.12, color: '#d7bd8a' },
  };

  // The first five entries retain their legacy simulation profiles and save
  // thresholds. The three new destinations use exploration or score unlocks.
  const DEFINITIONS = [
    { id: 'verdant', number: 1, name: 'Verdant Forest', cnName: '绿野森林', simulationRegion: 'meadow', legacyRegion: 'meadow',
      unlockAt: 0, mapId: 'jungle-temple', mapX: 12, mapY: 68, floor: 'arena-meadow',
      base: '#b8e9b8', line: '#d6f4c7', vignette: '#73b997',
      zoneNames: ['Forest Entrance', 'River Village', 'Hidden Cave'], terrain: ['forest', 'river', 'cave'],
      landmarks: [['village', 'river', 'trees'], ['river', 'village', 'trees'], ['cave', 'crystal', 'ruins']],
      resources: ['wood', 'wood', 'crystal'] },
    { id: 'golden-desert', number: 2, name: 'Golden Desert', cnName: '黄金沙漠', simulationRegion: 'desert', legacyRegion: 'desert',
      unlockAt: 3000, mapId: 'desert-oasis', mapX: 30, mapY: 34, floor: 'arena-island',
      base: '#f6e7bd', line: '#fff4d1', vignette: '#79c8c0',
      zoneNames: ['Oasis Gate', 'Sandstone Wilds', 'Sunken Ruins'], terrain: ['desert', 'river', 'ruins'],
      landmarks: [['village', 'oasis', 'ruins'], ['river', 'ruins', 'mountain'], ['ruins', 'cave', 'crystal']],
      resources: ['stone', 'crystal', 'stone'] },
    { id: 'frost', number: 3, name: 'Frost Kingdom', cnName: '冰雪王国', simulationRegion: 'abyss', legacyRegion: null,
      unlockAt: 10000, requires: { world: 'golden-desert', level: 'golden-desert:secret:boss' },
      mapId: 'snowy-peaks', mapX: 48, mapY: 66, floor: 'arena-sky',
      base: '#d9f2fa', line: '#f4fbff', vignette: '#83b9d2',
      zoneNames: ['Snowy Gate', 'Frozen Lake', 'Ice Cave'], terrain: ['snow', 'water', 'cave'],
      landmarks: [['village', 'water', 'mountain'], ['water', 'ice', 'mountain'], ['cave', 'crystal', 'ice']],
      resources: ['stone', 'crystal', 'stone'] },
    { id: 'ocean', number: 4, name: 'Ocean Islands', cnName: '海洋群岛', simulationRegion: 'desert', legacyRegion: null,
      unlockAt: 12000, requires: { world: 'frost', level: 'frost:secret:boss' },
      mapId: 'sea-coral-reef', mapX: 64, mapY: 28, floor: 'arena-island',
      base: '#cfe7f7', line: '#e8fbff', vignette: '#58a9c4',
      zoneNames: ['Beach Landing', 'Coral Wilds', 'Sunken Ship'], terrain: ['beach', 'water', 'cave'],
      landmarks: [['village', 'water', 'coral'], ['water', 'coral', 'ruins'], ['cave', 'ship', 'crystal']],
      resources: ['wood', 'crystal', 'stone'] },
    { id: 'volcano', number: 5, name: 'Lava Volcano', cnName: '熔岩火山', simulationRegion: 'neon-city', legacyRegion: null,
      unlockAt: 14000, requires: { world: 'ocean', level: 'ocean:secret:boss' },
      mapId: 'volcanic-island', mapX: 82, mapY: 62, floor: 'arena-candy',
      base: '#f4b29f', line: '#ffd0a6', vignette: '#b84f4f',
      zoneNames: ['Lava Gate', 'Ash Fields', 'Magma Cave'], terrain: ['volcano', 'mountain', 'cave'],
      landmarks: [['village', 'volcano', 'mountain'], ['mountain', 'volcano', 'ruins'], ['cave', 'crystal', 'volcano']],
      resources: ['stone', 'stone', 'crystal'] },
    { id: 'magic', number: 6, name: 'Magic Forest', cnName: '魔法森林', simulationRegion: 'factory', legacyRegion: 'factory',
      unlockAt: 5000, mapId: 'enchanted-forest-fireflies', mapX: 38, mapY: 14, floor: 'arena-forest',
      base: '#bee7b8', line: '#d9f4d4', vignette: '#8ab69d',
      zoneNames: ['Mushroom Village', 'Enchanted Wilds', 'Portal Cave'], terrain: ['forest', 'magic', 'cave'],
      landmarks: [['village', 'trees', 'magic'], ['magic', 'river', 'trees'], ['cave', 'portal', 'crystal']],
      resources: ['wood', 'crystal', 'wood'] },
    { id: 'sky', number: 7, name: 'Sky City', cnName: '天空之城', simulationRegion: 'abyss', legacyRegion: 'abyss',
      unlockAt: 8000, mapId: 'sky-floating-islands', mapX: 72, mapY: 12, floor: 'arena-sky',
      base: '#cfe7f7', line: '#f1e8fd', vignette: '#a49ad1',
      zoneNames: ['Cloud Dock', 'Floating Wilds', 'Sky Ruins'], terrain: ['sky', 'cloud', 'ruins'],
      landmarks: [['village', 'cloud', 'ruins'], ['cloud', 'sky', 'mountain'], ['ruins', 'portal', 'crystal']],
      resources: ['stone', 'crystal', 'wood'] },
    { id: 'crystal', number: 8, name: 'Crystal Realm', cnName: '水晶秘境', simulationRegion: 'neon-city', legacyRegion: 'neon-city',
      unlockAt: 1500, mapId: 'abyss-crystal-portal', mapX: 90, mapY: 32, floor: 'arena-candy',
      base: '#e4d7f7', line: '#f7efff', vignette: '#9b7cc4',
      zoneNames: ['Crystal Gate', 'Prism Wilds', 'Ancient Vault'], terrain: ['crystal', 'crystal', 'cave'],
      landmarks: [['village', 'crystal', 'ruins'], ['crystal', 'portal', 'mountain'], ['cave', 'crystal', 'portal']],
      resources: ['crystal', 'crystal', 'stone'] },
  ];

  const LANDMARK_NAMES = {
    village: 'Village', river: 'River', trees: 'Old Grove', cave: 'Cave Mouth', crystal: 'Crystal Cluster',
    ruins: 'Ancient Ruins', oasis: 'Oasis', mountain: 'Mountain Pass', ice: 'Ice Formation', coral: 'Coral Reef',
    ship: 'Sunken Ship', volcano: 'Volcano Vent', magic: 'Magic Circle', portal: 'Portal', cloud: 'Cloud Bridge',
    sky: 'Sky Road',
  };
  const RESOURCE_NAMES = { wood: 'Wood', stone: 'Stone', crystal: 'Crystal' };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const plain = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

  function zoneKey(regionId, zoneId) { return `${canonicalRegionId(regionId)}:${zoneId}`; }
  function levelId(regionId, zoneId, type) { return `${zoneKey(regionId, zoneId)}:${type}`; }
  function chestId(regionId, zoneId) { return `${zoneKey(regionId, zoneId)}:chest`; }
  function canonicalRegionId(value) {
    const id = String(value || '');
    return LEGACY_REGIONS[id] || id;
  }
  function canonicalId(value) {
    const id = String(value || '');
    const parts = id.split(':');
    if (!parts.length) return id;
    parts[0] = canonicalRegionId(parts[0]);
    return parts.join(':');
  }

  function makeWorld(definition) {
    const world = { ...definition, zones: [] };
    world.zones = ZONE_LAYOUT.map((layout, zoneIndex) => {
      const key = zoneKey(world.id, layout.id);
      const zone = {
        ...layout,
        key, regionId: world.id, zoneId: layout.id,
        name: definition.zoneNames[zoneIndex],
        terrain: definition.terrain[zoneIndex],
        terrainInfo: TERRAIN[definition.terrain[zoneIndex]] || TERRAIN.road,
        connections: layout.id === 'heart' ? ['wild'] : layout.id === 'wild' ? ['heart', 'secret'] : ['wild'],
        landmarks: [], resources: [], levels: [],
      };
      const offsets = [[-0.075, -0.035], [0.075, 0.035], [0, 0.105]];
      zone.landmarks = definition.landmarks[zoneIndex].map((type, index) => ({
        id: `${key}:landmark:${index}`, type,
        name: LANDMARK_NAMES[type] || type,
        x: clamp(layout.x + offsets[index][0], 0.04, 0.96),
        y: clamp(layout.y + offsets[index][1], 0.04, 0.96),
        r: type === 'river' || type === 'water' ? 0.09 : 0.055,
      }));
      zone.resources = definition.resources.map((type, index) => ({
        id: `${key}:resource:${index}`, type, name: RESOURCE_NAMES[type] || type,
        x: clamp(layout.x + (index - 1) * 0.075, 0.04, 0.96),
        y: clamp(layout.y - 0.075 + (index % 2) * 0.04, 0.04, 0.96),
        amount: 1 + ((world.number + zoneIndex + index) % 3),
      }));
      zone.chest = {
        id: chestId(world.id, layout.id), regionId: world.id, zoneId: layout.id, zoneKey: key,
        name: `${zone.name} Chest`, x: layout.chestX, y: layout.chestY,
        reward: 20 + world.number * 5,
      };
      zone.levels = LEVEL_TYPES.map((level) => ({
        ...level,
        id: levelId(world.id, layout.id, level.type),
        regionId: world.id, zoneId: layout.id, zoneKey: key,
        name: `${zone.name} ${level.name}`,
        target: level.type === 'boss' ? 0 : 12 + world.number * 2 + zoneIndex * 4,
        reward: level.reward + world.number * 5,
        requires: level.type === 'elite' ? `${key}:normal`
          : level.type === 'hidden' ? zone.chest.id
            : level.type === 'boss' ? `${key}:hidden` : null,
      }));
      return zone;
    });
    return world;
  }

  const WORLDS = DEFINITIONS.map(makeWorld);
  const WORLD_BY_ID = new Map(WORLDS.map((world) => [world.id, world]));
  const ZONE_BY_KEY = new Map();
  const LEVEL_BY_ID = new Map();
  const CHEST_BY_ID = new Map();
  const RESOURCE_BY_ID = new Map();
  for (const world of WORLDS) {
    for (const zone of world.zones) {
      ZONE_BY_KEY.set(zone.key, zone);
      CHEST_BY_ID.set(zone.chest.id, zone.chest);
      for (const level of zone.levels) LEVEL_BY_ID.set(level.id, level);
      for (const resource of zone.resources) RESOURCE_BY_ID.set(resource.id, resource);
    }
  }
  const WORLD_LINKS = WORLDS.slice(1).map((world, index) => [WORLDS[index].id, world.id]);
  WORLD_LINKS.push(['verdant', 'magic'], ['ocean', 'crystal']);
  // Flat catalogs make region data reusable by future friend challenges without
  // confusing a travel region with a playable objective/game level.
  const ATLAS_REGIONS = WORLDS.flatMap((world) => world.zones);
  const ATLAS_LEVELS = WORLDS.flatMap((world) => world.zones.flatMap((zone) => zone.levels));

  function getWorld(value) {
    if (value && typeof value === 'object') return WORLD_BY_ID.get(canonicalRegionId(value.id)) || null;
    return WORLD_BY_ID.get(canonicalRegionId(value)) || null;
  }
  function getZone(regionId, zoneOrId) {
    const worldId = canonicalRegionId(regionId);
    if (zoneOrId && typeof zoneOrId === 'object') {
      const zone = ZONE_BY_KEY.get(canonicalId(zoneOrId.key || zoneOrId.id));
      return zone && zone.regionId === worldId ? zone : null;
    }
    const raw = String(zoneOrId || '');
    return ZONE_BY_KEY.get(canonicalId(raw)) || ZONE_BY_KEY.get(`${worldId}:${raw}`) || null;
  }
  function getLevel(value) {
    if (value && typeof value === 'object') return LEVEL_BY_ID.get(canonicalId(value.id)) || null;
    return LEVEL_BY_ID.get(canonicalId(value)) || null;
  }
  function getChest(value) {
    if (value && typeof value === 'object') return CHEST_BY_ID.get(canonicalId(value.id)) || null;
    return CHEST_BY_ID.get(canonicalId(value)) || null;
  }
  function getResource(value) {
    if (value && typeof value === 'object') return RESOURCE_BY_ID.get(canonicalId(value.id)) || null;
    return RESOURCE_BY_ID.get(canonicalId(value)) || null;
  }
  function chests(regionId) {
    const world = getWorld(regionId);
    return world ? world.zones.map((zone) => zone.chest) : [];
  }
  function resources(regionId) {
    const world = getWorld(regionId);
    return world ? world.zones.flatMap((zone) => zone.resources) : [];
  }

  function cleanIds(value) {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id) => typeof id === 'string' && /^[a-z0-9:-]{1,140}$/i.test(id))
      .map(canonicalId))].slice(0, 3000);
  }
  function emptyExploration() { return { visited: [], completed: [], chests: [] }; }
  function validRecord(key, id) {
    return key === 'visited' ? ZONE_BY_KEY.has(id)
      : key === 'completed' ? LEVEL_BY_ID.has(id) : CHEST_BY_ID.has(id);
  }
  function normalizeExploration(value) {
    const source = plain(value) ? value : {};
    const result = emptyExploration();
    for (const key of ['visited', 'completed', 'chests']) {
      result[key] = cleanIds(source[key]).filter((id) => validRecord(key, id));
    }
    return result;
  }
  function mergeExploration(...values) {
    const result = emptyExploration();
    for (const value of values) {
      const normalized = normalizeExploration(value);
      for (const key of ['visited', 'completed', 'chests']) {
        result[key] = [...new Set([...result[key], ...normalized[key]])];
      }
    }
    return result;
  }
  function has(state, key, id) {
    return !!state && Array.isArray(state[key]) && state[key].includes(canonicalId(id));
  }
  function add(state, key, id) {
    if (!state || !['visited', 'completed', 'chests'].includes(key) || !Array.isArray(state[key])) return false;
    const canonical = canonicalId(id);
    if (!validRecord(key, canonical) || state[key].includes(canonical)) return false;
    state[key].push(canonical);
    return true;
  }
  function requirementMet(state, requirement) {
    if (!requirement) return true;
    return requirement.endsWith(':chest') ? has(state, 'chests', requirement) : has(state, 'completed', requirement);
  }
  function canEnterZone(state, regionId, zoneOrId) {
    const zone = typeof zoneOrId === 'string' ? getZone(regionId, zoneOrId) : zoneOrId;
    if (!zone || zone.regionId !== canonicalRegionId(regionId)) return false;
    if (!zone.unlock) return true;
    if (zone.unlock.visited) return has(state, 'visited', zoneKey(regionId, zone.unlock.visited));
    if (zone.unlock.chest) return has(state, 'chests', chestId(regionId, zone.unlock.chest));
    return false;
  }
  function levelStatus(state, regionId, levelOrId) {
    const level = typeof levelOrId === 'string' ? getLevel(levelOrId) : levelOrId;
    const worldId = canonicalRegionId(regionId);
    if (!level || level.regionId !== worldId) return { locked: true, reason: 'unknown-level', completed: false };
    const completed = has(state, 'completed', level.id);
    if (!canEnterZone(state, worldId, level.zoneId)) return { locked: true, reason: 'discover-zone', completed };
    if (!requirementMet(state, level.requires)) {
      return { locked: true, reason: level.requires && level.requires.endsWith(':chest') ? 'find-chest' : 'complete-previous', completed };
    }
    return { locked: false, reason: completed ? 'completed' : 'available', completed };
  }
  function zoneAt(regionId, x, y, worldSize) {
    const world = getWorld(regionId);
    const size = finite(worldSize, 4200) > 0 ? finite(worldSize, 4200) : 4200;
    if (!world || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    const nx = x / size, ny = y / size;
    let best = null, bestDistance = Infinity;
    for (const zone of world.zones) {
      const distance = Math.hypot(nx - zone.x, ny - zone.y);
      if (distance <= zone.r && distance < bestDistance) { best = zone; bestDistance = distance; }
    }
    return best;
  }
  function recordRun(state, run) {
    const next = normalizeExploration(state);
    const added = { visited: [], completed: [], chests: [] };
    const regionId = canonicalRegionId(run && (run.region || run.atlasWorldId));
    for (const key of ['visited', 'completed', 'chests']) {
      const ids = run && Array.isArray(run[key]) ? run[key] : [];
      for (const raw of cleanIds(ids)) {
        const record = key === 'visited' ? ZONE_BY_KEY.get(raw)
          : key === 'completed' ? LEVEL_BY_ID.get(raw) : CHEST_BY_ID.get(raw);
        if (!record || (regionId && record.regionId !== regionId)) continue;
        if (add(next, key, raw)) added[key].push(raw);
      }
    }
    return { state: next, ...added };
  }
  function regionProgress(state, regionId) {
    const world = getWorld(regionId);
    state = normalizeExploration(state);
    if (!world) return { visited: 0, completed: 0, chests: 0, zones: 0, levels: 0, percent: 0 };
    const visited = world.zones.filter((zone) => has(state, 'visited', zone.key)).length;
    const completed = world.zones.reduce((sum, zone) =>
      sum + zone.levels.filter((level) => has(state, 'completed', level.id)).length, 0);
    const foundChests = world.zones.filter((zone) => has(state, 'chests', zone.chest.id)).length;
    const units = world.zones.length * 6;
    return { visited, completed, chests: foundChests, zones: world.zones.length,
      levels: world.zones.length * LEVEL_TYPES.length,
      percent: Math.min(100, Math.round((visited + completed + foundChests) / units * 100)) };
  }

  function isWorldUnlocked(save, value) {
    const world = getWorld(value);
    if (!world || !save) return false;
    const classicBest = Math.max(0, finite(save.best));
    const atlasBest = save.worldAtlas ? Math.max(0, finite(save.worldAtlas.best)) : 0;
    // Classic best remains a migration alias; atlas runs use their own best.
    const best = Math.max(classicBest, atlasBest);
    if (world.number === 1 || best >= world.unlockAt) return true;
    // A legacy save keeps its old unlock even when the atlas presentation is
    // rebuilt. New worlds can also be opened by completing their prerequisite.
    if (world.legacyRegion && best >= (LEGACY_UNLOCK[world.legacyRegion] || 0)) return true;
    if (world.requires) {
      const required = getLevel(world.requires.level);
      const exploration = save.worldAtlas && save.worldAtlas.exploration;
      if (required && exploration && has(exploration, 'completed', required.id)) return true;
    }
    return false;
  }

  function terrainAt(regionId, x, y, worldSize, zoneOrId) {
    const world = getWorld(regionId);
    const size = finite(worldSize, 4200) > 0 ? finite(worldSize, 4200) : 4200;
    if (!world || !Number.isFinite(x) || !Number.isFinite(y)) return { ...TERRAIN.road, type: 'road' };
    const zone = typeof zoneOrId === 'string' ? getZone(world.id, zoneOrId) : zoneOrId || zoneAt(world.id, x, y, size);
    if (!zone) return { ...TERRAIN.road, type: 'road' };
    const nx = x / size, ny = y / size;
    for (const landmark of zone.landmarks) {
      const distance = Math.hypot(nx - landmark.x, ny - landmark.y);
      if (distance <= landmark.r) {
        const type = ['river', 'water', 'ocean'].includes(landmark.type) ? 'water'
          : landmark.type === 'mountain' || landmark.type === 'volcano' ? 'mountain'
            : landmark.type === 'trees' || landmark.type === 'forest' ? 'forest'
              : landmark.type === 'cave' || landmark.type === 'ship' ? 'cave'
                : landmark.type === 'cloud' || landmark.type === 'sky' ? 'cloud'
                  : landmark.type === 'crystal' || landmark.type === 'portal' ? 'crystal' : zone.terrain;
        return { ...(TERRAIN[type] || zone.terrainInfo), type };
      }
    }
    return { ...zone.terrainInfo, type: zone.terrain };
  }

  function emptyResources() { return { wood: 0, stone: 0, crystal: 0 }; }
  function normalizeResources(value) {
    const source = plain(value) ? value : {};
    const result = emptyResources();
    for (const type of RESOURCE_TYPES) result[type] = Math.min(1000000, Math.max(0, Math.floor(finite(source[type]))));
    return result;
  }

  const BUILDINGS = [
    { id: 'snake-home', name: 'Snake Home', description: 'A warm base; higher levels improve exploration protection.',
      maxLevel: 5, cost: { coins: 80, wood: 4, stone: 2, crystal: 0 }, requires: null },
    { id: 'resource-depot', name: 'Resource Depot', description: 'Increases resources gathered during atlas exploration.',
      maxLevel: 5, cost: { coins: 60, wood: 5, stone: 3, crystal: 0 }, requires: null },
    { id: 'training-ground', name: 'Training Ground', description: 'Improves local exploration movement speed.',
      maxLevel: 5, cost: { coins: 100, wood: 3, stone: 5, crystal: 1 }, requires: { building: 'resource-depot', level: 1 } },
    { id: 'incubator', name: 'Incubator', description: 'Adds starting length to local atlas runs.',
      maxLevel: 3, cost: { coins: 150, wood: 4, stone: 4, crystal: 2 }, requires: { building: 'snake-home', level: 2 } },
    { id: 'workshop', name: 'Workshop', description: 'Reduces boost length cost in local atlas runs.',
      maxLevel: 3, cost: { coins: 180, stone: 6, crystal: 3 }, requires: { building: 'training-ground', level: 1 } },
    { id: 'watchtower', name: 'Watchtower', description: 'Reveals hidden chests when entering an atlas region.',
      maxLevel: 3, cost: { coins: 120, wood: 4, crystal: 2 }, requires: { building: 'resource-depot', level: 2 } },
  ];
  const BUILDING_BY_ID = new Map(BUILDINGS.map((building) => [building.id, building]));

  function normalizeBase(value) {
    const source = plain(value) ? value : {};
    const input = plain(source.buildings) ? source.buildings : {};
    const buildings = {};
    for (const definition of BUILDINGS) {
      const minimum = definition.id === 'snake-home' ? 1 : 0;
      buildings[definition.id] = Math.min(definition.maxLevel,
        Math.max(minimum, Math.floor(finite(input[definition.id], minimum))));
    }
    return { buildings };
  }
  // World projects are separate from the base facilities. They are permanent
  // restoration works: exploring unlocks them, resources pay for them, and the
  // built landmarks remain visible in subsequent procedurally generated maps.
  const WORLD_PROJECTS = WORLDS.flatMap((world) => [
    { id: `${world.id}:village`, worldId: world.id, name: `${world.name} Village`,
      description: 'Restore a settlement and improve local resource yields.',
      cost: { wood: 6, stone: 3, crystal: 0 }, requires: { visited: world.zones[0].key } },
    { id: `${world.id}:bridge`, worldId: world.id, name: `${world.name} Bridge`,
      description: 'Reconnect the region and reveal its hidden cache.',
      cost: { wood: 4, stone: 6, crystal: 1 }, requires: { chests: world.zones[0].chest.id } },
    { id: `${world.id}:sanctuary`, worldId: world.id, name: `${world.name} Sanctuary`,
      description: 'Complete the world boss to rebuild its sanctuary.',
      cost: { wood: 5, stone: 5, crystal: 5 }, requires: { completed: `${world.id}:secret:boss` } },
  ]);
  const PROJECT_BY_ID = new Map(WORLD_PROJECTS.map((project) => [project.id, project]));

  function normalizeWorldBuilds(value) {
    const source = plain(value) ? value : {};
    const result = {};
    for (const project of WORLD_PROJECTS) if (source[project.id] === true) result[project.id] = true;
    return result;
  }
  function emptyState() {
    return { version: VERSION, best: 0, exploration: emptyExploration(), resources: emptyResources(),
      base: normalizeBase(null), worldBuilds: {}, selectedWorld: 'verdant', seed: 'atlas-01' };
  }
  function normalizeState(value) {
    const source = plain(value) ? value : {};
    const exploration = normalizeExploration(source.exploration || source);
    const selected = canonicalRegionId(source.selectedWorld || 'verdant');
    const seed = typeof source.seed === 'string' && /^[a-z0-9:-]{1,64}$/i.test(source.seed) ? source.seed : 'atlas-01';
    return { version: VERSION, best: Math.max(0, Math.floor(finite(source.best))),
      exploration, resources: normalizeResources(source.resources),
      base: normalizeBase(source.base), worldBuilds: normalizeWorldBuilds(source.worldBuilds),
      selectedWorld: WORLD_BY_ID.has(selected) ? selected : 'verdant', seed };
  }
  function migrateSave(save) {
    if (!plain(save)) return null;
    const previous = plain(save.worldAtlas) ? save.worldAtlas : null;
    const needsMigration = !previous || previous.version !== VERSION;
    const state = normalizeState(previous || {});
    if (needsMigration) {
      state.exploration = mergeExploration(save.exploration, state.exploration);
      if (!previous && WORLD_BY_ID.has(canonicalRegionId(save.region))) state.selectedWorld = canonicalRegionId(save.region);
    }
    save.worldAtlas = state;
    return state;
  }
  function addResource(state, type, amount) {
    if (!RESOURCE_TYPES.includes(type) || !plain(state)) return null;
    const next = normalizeState(state);
    const value = Math.max(0, Math.floor(finite(amount)));
    if (!value) return next;
    next.resources[type] = Math.min(1000000, next.resources[type] + value);
    return next;
  }

  function buildingStatus(state, value, coins = 0) {
    const definition = BUILDING_BY_ID.get(String(value || ''));
    if (!definition) return { ok: false, reason: 'Unknown building', level: 0, cost: null };
    const normalized = normalizeState(state);
    const level = normalized.base.buildings[definition.id] || 0;
    if (level >= definition.maxLevel) return { ok: false, reason: 'MAX LEVEL', level, cost: null };
    if (definition.requires) {
      const requiredLevel = normalized.base.buildings[definition.requires.building] || 0;
      if (requiredLevel < definition.requires.level) {
        const required = BUILDING_BY_ID.get(definition.requires.building);
        return { ok: false, reason: `Requires ${required ? required.name : definition.requires.building} Lv ${definition.requires.level}`,
          level, cost: null };
      }
    }
    const cost = {};
    for (const key of ['coins', ...RESOURCE_TYPES]) cost[key] = (definition.cost[key] || 0) * (level + 1);
    const resourceShort = RESOURCE_TYPES.find((type) => normalized.resources[type] < cost[type]);
    const affordable = finite(coins) >= cost.coins && !resourceShort;
    return { ok: affordable, reason: affordable ? '' : resourceShort ? `Need more ${resourceShort}` : 'Need more coins',
      level, nextLevel: level + 1, cost };
  }
  function build(state, value, coins = 0) {
    const status = buildingStatus(state, value, coins);
    if (!status.ok) return { ok: false, reason: status.reason, state, coins };
    const next = normalizeState(state);
    const definition = BUILDING_BY_ID.get(String(value));
    next.base.buildings[definition.id] = status.nextLevel;
    for (const type of RESOURCE_TYPES) next.resources[type] -= status.cost[type];
    return { ok: true, state: next, coins: Math.max(0, finite(coins) - status.cost.coins), cost: status.cost };
  }
  function baseBonuses(state) {
    const base = normalizeBase(state && state.base);
    const level = (id) => base.buildings[id] || 0;
    return {
      shield: Math.floor(level('snake-home') / 3),
      resourceMul: 1 + level('resource-depot') * 0.15,
      speed: 1 + level('training-ground') * 0.03,
      growth: level('incubator') * 2,
      boostEfficiency: Math.min(0.3, level('workshop') * 0.05),
      reveal: level('watchtower') > 0,
    };
  }

  function projectStatus(state, value) {
    const project = PROJECT_BY_ID.get(String(value || ''));
    if (!project) return { ok: false, reason: 'Unknown world project', cost: null, built: false };
    const normalized = normalizeState(state);
    if (normalized.worldBuilds[project.id]) return { ok: false, reason: 'RESTORED', cost: null, built: true };
    const requirement = project.requires;
    const key = requirement.visited ? 'visited' : requirement.chests ? 'chests' : 'completed';
    const requiredId = requirement.visited || requirement.chests || requirement.completed;
    if (!has(normalized.exploration, key, requiredId)) {
      return { ok: false, reason: key === 'visited' ? 'Discover the entrance first'
        : key === 'chests' ? 'Find the entrance chest first' : 'Defeat the world boss first',
        cost: { ...project.cost }, built: false };
    }
    const missing = RESOURCE_TYPES.find((type) => normalized.resources[type] < project.cost[type]);
    return { ok: !missing, reason: missing ? `Need more ${missing}` : '', cost: { ...project.cost }, built: false };
  }
  function buildProject(state, value) {
    const status = projectStatus(state, value);
    if (!status.ok) return { ok: false, reason: status.reason, state };
    const project = PROJECT_BY_ID.get(String(value));
    const next = normalizeState(state);
    next.worldBuilds[project.id] = true;
    for (const type of RESOURCE_TYPES) next.resources[type] -= status.cost[type];
    return { ok: true, state: next, project, cost: status.cost };
  }
  function projectBonuses(state, worldId) {
    const normalized = normalizeState(state);
    const restored = WORLD_PROJECTS.filter((project) => project.worldId === canonicalRegionId(worldId) &&
      normalized.worldBuilds[project.id]).length;
    return { restored, resourceMul: 1 + restored * 0.1 };
  }

  function hashSeed(value) {
    let hash = 2166136261;
    for (const char of String(value || 'atlas')) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  function seededRandom(seed) {
    let state = hashSeed(seed) || 1;
    return () => {
      state += 0x6D2B79F5;
      let value = state;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }
  function eventSchedule(seed, worldId) {
    const random = seededRandom(`${seed}:${worldId}:events`);
    const types = ['resource-surge', 'chest-pulse', 'monster-migration', 'weather-front'];
    return types.map((type, index) => ({
      id: `${canonicalRegionId(worldId)}:event:${index}`, type,
      start: 18 + index * 27 + Math.floor(random() * 5),
      duration: 10 + Math.floor(random() * 6),
      title: type === 'resource-surge' ? 'Resource Surge'
        : type === 'chest-pulse' ? 'Chest Pulse' : type === 'monster-migration' ? 'Monster Migration' : 'Weather Front',
    }));
  }
  function generateRegion(worldId, seed, state) {
    const world = getWorld(worldId);
    if (!world) return null;
    const source = plain(state) && plain(state.worldAtlas) ? state.worldAtlas : state;
    const normalized = normalizeState(source);
    const runSeed = typeof seed === 'string' && seed.trim() ? seed.trim().slice(0, 64) : normalized.seed;
    const random = seededRandom(`${runSeed}:${world.id}:terrain`);
    const zones = world.zones.map((zone) => ({
      ...zone,
      landmarks: zone.landmarks.map((landmark) => ({ ...landmark,
        x: clamp(landmark.x + (random() - 0.5) * 0.018, 0.04, 0.96),
        y: clamp(landmark.y + (random() - 0.5) * 0.018, 0.04, 0.96) })),
      resources: zone.resources.map((resource) => ({ ...resource,
        x: clamp(resource.x + (random() - 0.5) * 0.07, 0.04, 0.96),
        y: clamp(resource.y + (random() - 0.5) * 0.07, 0.04, 0.96),
        amount: Math.max(1, resource.amount + Math.floor(random() * 3) - 1) })),
    }));
    const projects = WORLD_PROJECTS.filter((project) => project.worldId === world.id && normalized.worldBuilds[project.id]);
    return { worldId: world.id, seed: runSeed, world, zones,
      resources: zones.flatMap((zone) => zone.resources.map((resource) => ({ ...resource, zoneKey: zone.key }))), projects,
      events: eventSchedule(runSeed, world.id) };
  }

  return {
    VERSION, WORLDS, WORLD_LINKS, ATLAS_REGIONS, ATLAS_LEVELS,
    BUILDINGS, WORLD_PROJECTS, LEVEL_TYPES, RESOURCE_TYPES, TERRAIN,
    emptyExploration, emptyResources, emptyState, normalizeState, normalizeExploration, migrateSave,
    canonicalRegionId, canonicalId, zoneKey, levelId, chestId,
    getWorld, getZone, getRegion: getZone, getLevel, getObjective: getLevel, getChest, getResource, chests, resources,
    has, add, canEnterZone, levelStatus, zoneAt, recordRun, regionProgress, isWorldUnlocked,
    terrainAt, addResource, buildingStatus, build, baseBonuses, normalizeBase,
    projectStatus, buildProject, projectBonuses, generateRegion, eventSchedule, seededRandom,
  };
});
