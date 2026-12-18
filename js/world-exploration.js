/* ============ Explorable world catalog and persistent progress ============
 * Pure browser/CommonJS helpers. The five legacy region IDs stay unchanged;
 * zones and levels are data, so later worlds can be added without changing
 * the arena simulation or the online classic mode.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WorldExploration = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ZONE_LAYOUT = [
    { id: 'heart', x: 0.5, y: 0.5, r: 0.24, chestX: 0.5, chestY: 0.32 },
    { id: 'wild', x: 0.22, y: 0.22, r: 0.22, chestX: 0.30, chestY: 0.16,
      unlock: { visited: 'heart' } },
    { id: 'secret', x: 0.78, y: 0.22, r: 0.18, chestX: 0.70, chestY: 0.16,
      unlock: { chest: 'heart' } },
  ];
  const THEMES = [
    { id: 'meadow', name: 'Sunny Meadow', zones: ['Clover Heart', 'Golden Wilds', 'Moonlit Burrow'] },
    { id: 'neon-city', name: 'Candy Garden', zones: ['Sugar Square', 'Gumdrop Wilds', 'Fondant Grotto'] },
    { id: 'desert', name: 'Coral Island', zones: ['Lagoon Heart', 'Coral Wilds', 'Abyssal Grotto'] },
    { id: 'factory', name: 'Enchanted Forest', zones: ['Firefly Heart', 'Whisper Wilds', 'Moonlit Grotto'] },
    { id: 'abyss', name: 'Rainbow Skies', zones: ['Cloud Heart', 'Storm Wilds', 'Starry Grotto'] },
  ];

  function zoneKey(regionId, zoneId) { return `${regionId}:${zoneId}`; }
  function levelId(regionId, zoneId, type) { return `${zoneKey(regionId, zoneId)}:${type}`; }
  function chestId(regionId, zoneId) { return `${zoneKey(regionId, zoneId)}:chest`; }

  const LEVEL_TYPES = [
    { type: 'normal', name: 'Explore', target: 30, completion: 'collect', reward: 15 },
    { type: 'elite', name: 'Elite', target: 45, completion: 'collect', reward: 25 },
    { type: 'hidden', name: 'Hidden', target: 60, completion: 'collect', reward: 35 },
    { type: 'boss', name: 'Boss', target: 0, completion: 'boss', reward: 50 },
  ];

  const WORLDS = THEMES.map((theme) => {
    const zones = ZONE_LAYOUT.map((layout, zoneIndex) => {
      const key = zoneKey(theme.id, layout.id);
      const zone = {
        ...layout,
        regionId: theme.id,
        key,
        name: theme.zones[zoneIndex],
        levels: [],
        chest: {
          id: chestId(theme.id, layout.id), regionId: theme.id, zoneId: layout.id, zoneKey: key,
          name: `${theme.zones[zoneIndex]} Chest`, x: layout.chestX, y: layout.chestY,
          reward: 20 + zoneIndex * 10,
        },
      };
      zone.levels = LEVEL_TYPES.map((level) => ({
        ...level,
        id: levelId(theme.id, layout.id, level.type),
        regionId: theme.id, zoneId: layout.id, zoneKey: key,
        requires: level.type === 'elite' ? `${key}:normal`
          : level.type === 'hidden' ? zone.chest.id
            : level.type === 'boss' ? `${key}:hidden` : null,
      }));
      return zone;
    });
    return { id: theme.id, name: theme.name, zones };
  });

  const WORLD_BY_ID = new Map(WORLDS.map((world) => [world.id, world]));
  const ZONE_BY_KEY = new Map();
  const LEVEL_BY_ID = new Map();
  const CHEST_BY_ID = new Map();
  for (const world of WORLDS) {
    for (const zone of world.zones) {
      ZONE_BY_KEY.set(zone.key, zone);
      CHEST_BY_ID.set(zone.chest.id, zone.chest);
      for (const level of zone.levels) LEVEL_BY_ID.set(level.id, level);
    }
  }

  function getWorld(regionId) { return WORLD_BY_ID.get(regionId) || null; }
  function getZone(regionId, zoneId) {
    if (!zoneId) return null;
    return ZONE_BY_KEY.get(zoneId) || ZONE_BY_KEY.get(zoneKey(regionId, zoneId)) || null;
  }
  function getLevel(id) { return LEVEL_BY_ID.get(id) || null; }
  function getChest(id) { return CHEST_BY_ID.get(id) || null; }
  function chests(regionId) {
    const world = getWorld(regionId);
    return world ? world.zones.map((zone) => zone.chest) : [];
  }

  function emptyState() { return { visited: [], completed: [], chests: [] }; }
  function cleanIds(value) {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id) => typeof id === 'string' && /^[a-z0-9:-]{1,100}$/i.test(id)))].slice(0, 2000);
  }
  function normalizeState(value) {
    const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    return {
      visited: cleanIds(source.visited).filter((id) => ZONE_BY_KEY.has(id)),
      completed: cleanIds(source.completed).filter((id) => LEVEL_BY_ID.has(id)),
      chests: cleanIds(source.chests).filter((id) => CHEST_BY_ID.has(id)),
    };
  }
  function has(state, key, id) { return !!state && Array.isArray(state[key]) && state[key].includes(id); }
  function add(state, key, id) {
    if (!state || !['visited', 'completed', 'chests'].includes(key) || !Array.isArray(state[key]) ||
      typeof id !== 'string' || state[key].includes(id)) return false;
    state[key].push(id);
    return true;
  }

  function requirementMet(state, requirement) {
    if (!requirement) return true;
    return requirement.endsWith(':chest') ? has(state, 'chests', requirement) : has(state, 'completed', requirement);
  }
  function canEnterZone(state, regionId, zoneOrId) {
    const zone = typeof zoneOrId === 'string' ? getZone(regionId, zoneOrId) : zoneOrId;
    if (!zone || zone.regionId !== regionId) return false;
    if (!zone.unlock) return true;
    if (zone.unlock.visited) return has(state, 'visited', zoneKey(regionId, zone.unlock.visited));
    if (zone.unlock.chest) return has(state, 'chests', chestId(regionId, zone.unlock.chest));
    return false;
  }
  function levelStatus(state, regionId, levelOrId) {
    const level = typeof levelOrId === 'string' ? getLevel(levelOrId) : levelOrId;
    if (!level || level.regionId !== regionId) return { locked: true, reason: 'unknown-level', completed: false };
    const completed = has(state, 'completed', level.id);
    if (!canEnterZone(state, regionId, level.zoneId)) {
      return { locked: true, reason: 'discover-zone', completed };
    }
    if (!requirementMet(state, level.requires)) {
      return { locked: true, reason: level.requires && level.requires.endsWith(':chest') ? 'find-chest' : 'complete-previous', completed };
    }
    return { locked: false, reason: completed ? 'completed' : 'available', completed };
  }

  function zoneAt(regionId, x, y, worldSize) {
    const world = getWorld(regionId);
    const size = Number.isFinite(worldSize) && worldSize > 0 ? worldSize : 4200;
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
    const next = normalizeState(state);
    const added = { visited: [], completed: [], chests: [] };
    const regionId = run && typeof run.region === 'string' ? run.region : '';
    const valid = (key, id) => {
      const record = key === 'visited' ? ZONE_BY_KEY.get(id)
        : key === 'completed' ? LEVEL_BY_ID.get(id) : CHEST_BY_ID.get(id);
      return record && (!regionId || record.regionId === regionId);
    };
    for (const key of ['visited', 'completed', 'chests']) {
      const ids = run && Array.isArray(run[key]) ? run[key] : [];
      for (const id of cleanIds(ids)) {
        if (valid(key, id) && add(next, key, id)) added[key].push(id);
      }
    }
    return { state: next, ...added };
  }

  function regionProgress(state, regionId) {
    state = normalizeState(state);
    const world = getWorld(regionId);
    if (!world) return { visited: 0, completed: 0, chests: 0, zones: 0, levels: 0, percent: 0 };
    const visited = world.zones.filter((zone) => has(state, 'visited', zone.key)).length;
    const completed = world.zones.reduce((sum, zone) => sum + zone.levels.filter((level) => has(state, 'completed', level.id)).length, 0);
    const foundChests = world.zones.filter((zone) => has(state, 'chests', zone.chest.id)).length;
    const units = world.zones.length * 6; // visited + four levels + chest per zone
    return { visited, completed, chests: foundChests, zones: world.zones.length,
      levels: world.zones.length * LEVEL_TYPES.length,
      percent: Math.min(100, Math.round((visited + completed + foundChests) / units * 100)) };
  }

  return { WORLDS, LEVEL_TYPES, emptyState, normalizeState, has, add, getWorld, getZone, getLevel,
    getChest, chests, zoneKey, levelId, chestId, canEnterZone, levelStatus, zoneAt, recordRun, regionProgress };
});
