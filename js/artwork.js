/* ============ Concept artwork catalog (cosmetic only) ============
 * The generated paintings are complete scenes, not transparent sprites. Keep
 * them in menus, exploration cards and the solo backdrop; the original arena
 * art remains the fallback and the online renderer keeps its own appearance.
 * Region IDs, zone IDs and unlock rules live in world-exploration.js and are
 * deliberately not changed here.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Artwork = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEGACY_MAPS = [
    { id: 'sunny-meadow-waterfall', number: 1, name: 'Sunny Meadow Waterfall', src: 'assets/concepts/maps/01-sunny-meadow-waterfall.webp' },
    { id: 'enchanted-forest-fireflies', number: 2, name: 'Enchanted Forest Fireflies', src: 'assets/concepts/maps/02-enchanted-forest-fireflies.webp' },
    { id: 'candy-garden-rainbow', number: 3, name: 'Candy Garden Rainbow', src: 'assets/concepts/maps/03-candy-garden-rainbow.webp' },
    { id: 'coral-reef-bubbles', number: 4, name: 'Coral Reef Bubbles', src: 'assets/concepts/maps/04-coral-reef-bubbles.webp' },
    { id: 'desert-sandstorm', number: 5, name: 'Desert Sandstorm', src: 'assets/concepts/maps/05-desert-sandstorm.webp' },
    { id: 'clockwork-factory-steam', number: 6, name: 'Clockwork Factory Steam', src: 'assets/concepts/maps/06-clockwork-factory-steam.webp' },
    { id: 'sky-islands-wind', number: 7, name: 'Sky Islands Wind', src: 'assets/concepts/maps/07-sky-islands-wind.webp' },
    { id: 'abyss-crystal-portal', number: 8, name: 'Abyss Crystal Portal', src: 'assets/concepts/maps/08-abyss-crystal-portal.webp' },
    { id: 'neon-city-storm', number: 9, name: 'Neon City Storm', src: 'assets/concepts/maps/09-neon-city-storm.webp' },
    { id: 'volcano-lava-burst', number: 10, name: 'Volcano Lava Burst', src: 'assets/concepts/maps/10-volcano-lava-burst.webp' },
  ];

  // Expanded world atlas: sky, underground, sea, space and other biomes.
  // Numbers 21–40 keep every legacy concept-map key stable.
  const WORLD_MAPS = [
    { id: 'sky-cloud-kingdom', number: 21, name: 'Sky Cloud Kingdom', src: 'assets/concepts/world-maps/01-sky-cloud-kingdom.webp' },
    { id: 'sky-floating-islands', number: 22, name: 'Sky Floating Islands', src: 'assets/concepts/world-maps/02-sky-floating-islands.webp' },
    { id: 'sky-aurora-palace', number: 23, name: 'Sky Aurora Palace', src: 'assets/concepts/world-maps/03-sky-aurora-palace.webp' },
    { id: 'sky-storm-archipelago', number: 24, name: 'Sky Storm Archipelago', src: 'assets/concepts/world-maps/04-sky-storm-archipelago.webp' },
    { id: 'underground-crystal-caverns', number: 25, name: 'Underground Crystal Caverns', src: 'assets/concepts/world-maps/05-underground-crystal-caverns.webp' },
    { id: 'underground-river', number: 26, name: 'Underground River', src: 'assets/concepts/world-maps/06-underground-river.webp' },
    { id: 'underground-lava-tunnels', number: 27, name: 'Underground Lava Tunnels', src: 'assets/concepts/world-maps/07-underground-lava-tunnels.webp' },
    { id: 'underground-ancient-ruins', number: 28, name: 'Underground Ancient Ruins', src: 'assets/concepts/world-maps/08-underground-ancient-ruins.webp' },
    { id: 'sea-coral-reef', number: 29, name: 'Sea Coral Reef', src: 'assets/concepts/world-maps/09-sea-coral-reef.webp' },
    { id: 'sea-sunken-city', number: 30, name: 'Sea Sunken City', src: 'assets/concepts/world-maps/10-sea-sunken-city.webp' },
    { id: 'sea-bioluminescent-abyss', number: 31, name: 'Sea Bioluminescent Abyss', src: 'assets/concepts/world-maps/11-sea-bioluminescent-abyss.webp' },
    { id: 'sea-underwater-volcano', number: 32, name: 'Sea Underwater Volcano', src: 'assets/concepts/world-maps/12-sea-underwater-volcano.webp' },
    { id: 'space-ringed-planet', number: 33, name: 'Space Ringed Planet', src: 'assets/concepts/world-maps/13-space-ringed-planet.webp' },
    { id: 'space-nebula-galaxy', number: 34, name: 'Space Nebula Galaxy', src: 'assets/concepts/world-maps/14-space-nebula-galaxy.webp' },
    { id: 'space-orbital-station', number: 35, name: 'Space Orbital Station', src: 'assets/concepts/world-maps/15-space-orbital-station.webp' },
    { id: 'space-black-hole', number: 36, name: 'Space Black Hole', src: 'assets/concepts/world-maps/16-space-black-hole.webp' },
    { id: 'desert-oasis', number: 37, name: 'Desert Oasis', src: 'assets/concepts/world-maps/17-extra-desert-oasis.webp' },
    { id: 'jungle-temple', number: 38, name: 'Jungle Temple', src: 'assets/concepts/world-maps/18-extra-jungle-temple.webp' },
    { id: 'snowy-peaks', number: 39, name: 'Snowy Peaks', src: 'assets/concepts/world-maps/19-extra-snowy-peaks.webp' },
    { id: 'volcanic-island', number: 40, name: 'Volcanic Island', src: 'assets/concepts/world-maps/20-extra-volcanic-island.webp' },
  ];
  const MAPS = [...LEGACY_MAPS, ...WORLD_MAPS];

  // Keep the sharp source for full-scene backdrops. The softened derivative is
  // retained only as a legacy fallback for older saved references.
  for (const map of MAPS) {
    map.backgroundSrc = map.src.includes('/world-maps/')
      ? map.src.replace('/world-maps/', '/world-map-backgrounds/')
      : map.src.replace('/maps/', '/map-backgrounds/');
  }
  // A missing new painting never takes down a menu: use an existing concept
  // painting as the decorative fallback, while the arena floor remains the
  // final fallback in the renderer.
  WORLD_MAPS.forEach((map, index) => {
    map.fallbackSrc = LEGACY_MAPS[index % LEGACY_MAPS.length].src;
  });

  const EFFECTS = [
    { id: 'level-up-starburst', number: 11, name: 'Level Up Starburst', src: 'assets/concepts/effects/11-level-up-starburst.webp' },
    { id: 'shield-bubble', number: 12, name: 'Shield Bubble', src: 'assets/concepts/effects/12-shield-bubble.webp' },
    { id: 'magnet-coin-vortex', number: 13, name: 'Magnet Coin Vortex', src: 'assets/concepts/effects/13-magnet-coin-vortex.webp' },
    { id: 'fire-trail', number: 14, name: 'Fire Trail', src: 'assets/concepts/effects/14-fire-trail.webp' },
    { id: 'lightning-chain', number: 15, name: 'Lightning Chain', src: 'assets/concepts/effects/15-lightning-chain.webp' },
    { id: 'ghost-invisibility', number: 16, name: 'Ghost Invisibility', src: 'assets/concepts/effects/16-ghost-invisibility.webp' },
    { id: 'giant-growth', number: 17, name: 'Giant Growth', src: 'assets/concepts/effects/17-giant-growth.webp' },
    { id: 'frost-crystal', number: 18, name: 'Frost Crystal', src: 'assets/concepts/effects/18-frost-crystal.webp' },
    { id: 'lucky-clover', number: 19, name: 'Lucky Clover', src: 'assets/concepts/effects/19-lucky-clover.webp' },
    { id: 'shadow-boss-evolution', number: 20, name: 'Shadow Boss Evolution', src: 'assets/concepts/effects/20-shadow-boss-evolution.webp' },
  ];

  const MAP_BY_ID = new Map(MAPS.map((map) => [map.id, map]));
  const EFFECT_BY_ID = new Map(EFFECTS.map((effect) => [effect.id, effect]));

  // Five ordinary Solo backdrops, one for each legacy region. The fifteen
  // exploration zones use the remaining fifteen atlas paintings. This uses
  // every new map without adding worlds, changing saves or altering unlocks.
  const REGION_MAPS = {
    meadow: 'jungle-temple',
    'neon-city': 'sky-aurora-palace',
    desert: 'desert-oasis',
    factory: 'underground-crystal-caverns',
    abyss: 'sky-floating-islands',
  };
  const ZONE_MAPS = {
    'meadow:heart': 'snowy-peaks',
    'meadow:wild': 'underground-river',
    'meadow:secret': 'underground-ancient-ruins',
    'neon-city:heart': 'sea-sunken-city',
    'neon-city:wild': 'space-nebula-galaxy',
    'neon-city:secret': 'sky-storm-archipelago',
    'desert:heart': 'sea-underwater-volcano',
    'desert:wild': 'sea-coral-reef',
    'desert:secret': 'underground-lava-tunnels',
    'factory:heart': 'volcanic-island',
    'factory:wild': 'space-orbital-station',
    'factory:secret': 'space-black-hole',
    'abyss:heart': 'sky-cloud-kingdom',
    'abyss:wild': 'space-ringed-planet',
    'abyss:secret': 'sea-bioluminescent-abyss',
  };

  // Only Solo items have these illustrations. Other items keep their SVG icon.
  const ITEM_EFFECTS = {
    evolution: 'level-up-starburst',
    shield: 'shield-bubble',
    magnet: 'magnet-coin-vortex',
    fire: 'fire-trail',
    lightning: 'lightning-chain',
    ghost: 'ghost-invisibility',
    giant: 'giant-growth',
    ice: 'frost-crystal',
    lucky: 'lucky-clover',
  };

  function mapFor(regionId, zoneId) {
    const zoneKey = `${regionId || ''}:${zoneId || ''}`;
    const id = ZONE_MAPS[zoneKey] || REGION_MAPS[regionId];
    return (id && MAP_BY_ID.get(id)) || MAPS[0];
  }

  function regionMap(regionId) {
    return (REGION_MAPS[regionId] && MAP_BY_ID.get(REGION_MAPS[regionId])) || MAPS[0];
  }
  function effectForItem(itemId) {
    const id = ITEM_EFFECTS[itemId];
    return id ? EFFECT_BY_ID.get(id) || null : null;
  }
  function effectByNumber(number) {
    return EFFECTS.find((effect) => effect.number === Number(number)) || null;
  }
  function mapByNumber(number) {
    return MAPS.find((map) => map.number === Number(number)) || null;
  }
  function manifest() {
    const result = {};
    for (const map of MAPS) result[`concept-map-${map.number}`] = map.src;
    for (const effect of EFFECTS) result[`concept-effect-${effect.number}`] = effect.src;
    return result;
  }

  return { MAPS, LEGACY_MAPS, WORLD_MAPS, EFFECTS, REGION_MAPS, ZONE_MAPS, ITEM_EFFECTS,
    mapFor, regionMap, effectForItem, effectByNumber, mapByNumber, manifest };
});
