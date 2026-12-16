/* ============ Arena modifiers: moving walls ============
 * Pure geometry helpers so the modifier is unit-testable and remote-config
 * tunable. When movingWalls is disabled (default) bounds are the classic
 * static inset; when enabled each edge slides inward on its own phase so the
 * arena breathes without ever inverting.
 *
 * Works as a browser global (window.Arena) and as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Arena = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BASE_INSET = 30; // matches the classic wall inset used by the game

  function configOf(config) {
    const cfg = config && config.arena && config.arena.modifiers && config.arena.modifiers.movingWalls;
    return cfg || null;
  }

  function isEnabled(config) {
    const cfg = configOf(config);
    return !!(cfg && cfg.enabled);
  }

  /* Edge offsets in [0, amplitude]: each edge uses a quarter-turn phase so
   * opposite walls are never in sync. */
  function edgeOffset(cfg, t, edgeIndex) {
    const amplitude = Number.isFinite(cfg.amplitude) ? Math.max(0, cfg.amplitude) : 0;
    const period = Number.isFinite(cfg.periodSec) && cfg.periodSec > 0 ? cfg.periodSec : 26;
    const phase = Number.isFinite(cfg.phase) ? cfg.phase : 0;
    const angle = (2 * Math.PI * t) / period + phase + (edgeIndex * Math.PI) / 2;
    return amplitude * (0.5 - 0.5 * Math.cos(angle));
  }

  /* Returns {minX, maxX, minY, maxY, insets:{top,right,bottom,left}} — the
   * safe playable rectangle at time t (seconds). */
  function bounds(config, t, worldSize) {
    const size = Number.isFinite(worldSize) ? worldSize : 4200;
    const cfg = configOf(config);
    if (!cfg || !cfg.enabled) {
      return {
        minX: BASE_INSET, maxX: size - BASE_INSET,
        minY: BASE_INSET, maxY: size - BASE_INSET,
        insets: { top: BASE_INSET, right: BASE_INSET, bottom: BASE_INSET, left: BASE_INSET },
      };
    }
    const time = Number.isFinite(t) ? t : 0;
    const left = BASE_INSET + edgeOffset(cfg, time, 0);
    const top = BASE_INSET + edgeOffset(cfg, time, 1);
    const right = BASE_INSET + edgeOffset(cfg, time, 2);
    const bottom = BASE_INSET + edgeOffset(cfg, time, 3);
    // Never let a pair of edges meet: clamp amplitude against world size.
    const cap = Math.max(0, size / 2 - 200);
    const clamp = (value) => Math.min(value, cap);
    const insets = {
      left: clamp(left), top: clamp(top), right: clamp(right), bottom: clamp(bottom),
    };
    return {
      minX: insets.left,
      maxX: size - insets.right,
      minY: insets.top,
      maxY: size - insets.bottom,
      insets,
    };
  }

  /* True when a point is outside the playable rectangle (wall hit). */
  function isOut(config, t, worldSize, x, y) {
    const b = bounds(config, t, worldSize);
    return x < b.minX || y < b.minY || x > b.maxX || y > b.maxY;
  }

  return { BASE_INSET, isEnabled, bounds, isOut, edgeOffset };
});
