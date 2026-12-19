/* ============ Forty hand-painted Solo stages ============
 * The legacy five regions, exploration IDs and online rules remain independent.
 * A stage is a local Solo run with a score goal and a sharp, full-scene map.
 * Images are loaded on demand so a phone does not decode forty paintings at boot.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StageCatalog = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DATA = [
    ['Sunny Meadow Waterfall', 'meadow'], ['Clover Path', 'meadow'],
    ['Firefly Grove', 'meadow'], ['Daisy River', 'meadow'], ['Strawberry Hill', 'meadow'],
    ['Candy Garden Rainbow', 'neon-city'], ['Gumdrop Canyon', 'neon-city'],
    ['Fondant Forest', 'neon-city'], ['Chocolate Falls', 'neon-city'], ['Sugar Cloud Castle', 'neon-city'],
    ['Coral Reef Bubbles', 'desert'], ['Lagoon Treasures', 'desert'],
    ['Sunken City', 'desert'], ['Bioluminescent Abyss', 'desert'], ['Underwater Volcano', 'desert'],
    ['Desert Oasis', 'desert'], ['Sandstone Ruins', 'desert'], ['Golden Dunes', 'desert'],
    ['Mirage Palace', 'desert'], ['Volcanic Island', 'desert'],
    ['Clockwork Factory Steam', 'factory'], ['Underground River', 'factory'],
    ['Crystal Caverns', 'factory'], ['Lava Tunnels', 'factory'], ['Ancient Ruins', 'factory'],
    ['Sky Islands Wind', 'abyss'], ['Cloud Kingdom', 'abyss'], ['Aurora Palace', 'abyss'],
    ['Storm Archipelago', 'abyss'], ['Floating Observatory', 'abyss'],
    ['Space Ringed Planet', 'abyss'], ['Nebula Galaxy', 'abyss'],
    ['Orbital Station', 'abyss'], ['Black Hole', 'abyss'],
    ['Snowy Peaks', 'factory'], ['Frosted Pine Forest', 'factory'],
    ['Aurora Ice Lake', 'factory'], ['Winter Temple', 'factory'],
    ['Jungle Temple', 'factory'], ['Emerald Dragon Sanctuary', 'factory'],
  ];
  const CHAPTERS = [
    [5, 'MEADOW'], [10, 'CANDY GARDEN'], [15, 'OCEAN'], [20, 'DESERT'],
    [25, 'UNDERGROUND'], [30, 'SKY'], [34, 'SPACE'], [38, 'WINTER'], [40, 'JUNGLE'],
  ];
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const chapterFor = (number) => (CHAPTERS.find(([last]) => number <= last) || CHAPTERS[CHAPTERS.length - 1])[1];
  const STAGES = DATA.map(([name, regionId], index) => {
    const number = index + 1;
    const id = `stage-${String(number).padStart(2, '0')}`;
    return {
      id, number, name, regionId, chapter: chapterFor(number),
      src: `assets/concepts/stages/${String(number).padStart(2, '0')}-${slug(name)}.webp`,
      target: 60 + index * 10,
      reward: 10 + Math.floor(index / 5) * 5,
      stage: true,
    };
  });
  const BY_ID = new Map(STAGES.map((stage) => [stage.id, stage]));
  const BY_NUMBER = new Map(STAGES.map((stage) => [stage.number, stage]));
  const images = new Map();
  const pending = new Map();

  function getStage(value) {
    if (value && typeof value === 'object') return value;
    if (typeof value === 'number' || /^\d+$/.test(String(value || ''))) return BY_NUMBER.get(Number(value)) || null;
    return BY_ID.get(String(value || '')) || null;
  }
  function emptyState() { return { completed: [] }; }
  function normalizeState(value) {
    const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const completed = Array.isArray(source.completed) ? source.completed : [];
    return { completed: [...new Set(completed.filter((id) => BY_ID.has(id)))].slice(0, STAGES.length) };
  }
  function isCompleted(save, value) {
    const stage = getStage(value);
    return !!stage && !!save && !!save.stageProgress &&
      Array.isArray(save.stageProgress.completed) && save.stageProgress.completed.includes(stage.id);
  }
  function isUnlocked(save, value) {
    const stage = getStage(value);
    if (!stage) return false;
    if (stage.number === 1 || isCompleted(save, stage)) return true;
    const previous = BY_NUMBER.get(stage.number - 1);
    return !!previous && isCompleted(save, previous);
  }
  function progress(save) {
    const state = normalizeState(save && save.stageProgress);
    return { completed: state.completed.length, total: STAGES.length,
      percent: Math.round(state.completed.length / STAGES.length * 100) };
  }
  function recordRun(save, summary) {
    const stage = summary && getStage(summary.stageId);
    const objective = summary && summary.objective;
    const score = summary && Number(summary.score);
    const previous = stage && BY_NUMBER.get(stage.number - 1);
    const prerequisite = !!stage && (stage.number === 1 || isCompleted(save, stage) ||
      (previous && isCompleted(save, previous)));
    const objectiveMatches = !!stage && !!objective && objective.type === 'score' && objective.complete === true &&
      (!objective.id || objective.id === stage.id) &&
      (typeof objective.target === 'undefined' || Number(objective.target) === stage.target) &&
      (typeof objective.progress === 'undefined' || Number(objective.progress) >= stage.target);
    if (!save || !stage || (summary.mode && summary.mode !== 'solo') || summary.challenge ||
        !prerequisite || !objectiveMatches || !Number.isFinite(score) || score < stage.target) {
      return { completed: false, newlyCompleted: false, stage };
    }
    const state = normalizeState(save.stageProgress);
    const newlyCompleted = !state.completed.includes(stage.id);
    if (newlyCompleted) state.completed.push(stage.id);
    state.completed.sort((a, b) => getStage(a).number - getStage(b).number);
    save.stageProgress = state;
    return { completed: true, newlyCompleted, stage };
  }

  /* Browser-only lazy image loader. The original floor remains a safe fallback
   * if an image is missing or fails to decode. */
  function image(value) {
    const stage = getStage(value);
    if (!stage) return null;
    if (images.has(stage.id)) return images.get(stage.id);
    if (typeof window !== 'undefined' && window.Sprites) return window.Sprites.img(`stage-map-${stage.number}`);
    return null;
  }
  function load(value) {
    const stage = getStage(value);
    if (!stage) return Promise.resolve(null);
    if (images.has(stage.id)) return Promise.resolve(images.get(stage.id));
    if (pending.has(stage.id)) return pending.get(stage.id);
    if (typeof Image === 'undefined') return Promise.resolve(null);
    const request = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        images.set(stage.id, img);
        if (typeof window !== 'undefined' && window.Sprites) window.Sprites.images[`stage-map-${stage.number}`] = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = stage.src;
    }).finally(() => pending.delete(stage.id));
    pending.set(stage.id, request);
    return request;
  }

  return { STAGES, getStage, emptyState, normalizeState, isCompleted, isUnlocked,
    progress, recordRun, image, load };
});
