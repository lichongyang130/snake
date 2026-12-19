/* ============ Atlas-only dynamic environment and map events ============
 * This module is deliberately independent of the online simulation. It samples
 * a deterministic world/seed timeline and never changes classic match rules.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AtlasSystems = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function (root) {
  'use strict';

  const WEATHERS = [
    { id: 'clear', label: 'Clear skies', color: '#fff4c7' },
    { id: 'rain', label: 'Rain showers', color: '#8ed8f8' },
    { id: 'fog', label: 'Morning mist', color: '#d5e5df' },
    { id: 'wind', label: 'Crosswind', color: '#c6f0e4' },
    { id: 'snow', label: 'Snow flurries', color: '#f4fbff' },
    { id: 'embers', label: 'Ember drift', color: '#ffb087' },
  ];
  const PHASES = [
    { id: 'dawn', label: 'Dawn', start: 0, end: 18 },
    { id: 'day', label: 'Day', start: 18, end: 72 },
    { id: 'dusk', label: 'Dusk', start: 72, end: 96 },
    { id: 'night', label: 'Night', start: 96, end: 120 },
  ];
  const atlas = root.WorldAtlas || (typeof require === 'function' ? require('./world-atlas.js') : null);

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function hash(value) {
    let result = 2166136261;
    for (const char of String(value || 'atlas')) {
      result ^= char.charCodeAt(0);
      result = Math.imul(result, 16777619);
    }
    return result >>> 0;
  }
  function phaseAt(elapsed) {
    const time = ((Number(elapsed) || 0) % 120 + 120) % 120;
    return PHASES.find((phase) => time >= phase.start && time < phase.end) || PHASES[0];
  }
  function sample(worldId, seed, elapsed) {
    const time = Math.max(0, Number(elapsed) || 0);
    const world = atlas && atlas.getWorld(worldId);
    const schedule = atlas ? atlas.eventSchedule(seed, worldId) : [];
    const event = schedule.find((item) => time >= item.start && time < item.start + item.duration) || null;
    const weatherIndex = Math.floor((time + (hash(`${seed}:${worldId}`) % 17)) / 24) % WEATHERS.length;
    let weather = WEATHERS[weatherIndex];
    if (event && event.type === 'weather-front') weather = WEATHERS[(weatherIndex + 1) % WEATHERS.length];
    if (world && ['frost', 'sky'].includes(world.id) && weather.id === 'clear' && weatherIndex % 2) weather = WEATHERS[4];
    if (world && world.id === 'volcano' && weather.id === 'clear') weather = WEATHERS[5];
    const phase = phaseAt(time);
    const windAngle = (hash(`${seed}:${worldId}:wind`) % 360) * Math.PI / 180 + time * 0.015;
    const windStrength = weather.id === 'wind' || event && event.type === 'weather-front' ? 90 : 22;
    return {
      time, phase: phase.id, phaseLabel: phase.label, weather: weather.id, weatherLabel: weather.label,
      weatherColor: weather.color, wind: { x: Math.cos(windAngle) * windStrength, y: Math.sin(windAngle) * windStrength },
      visibility: weather.id === 'fog' ? 0.62 : weather.id === 'rain' || weather.id === 'snow' ? 0.82 : 1,
      event, eventActive: !!event,
      resourceMul: event && event.type === 'resource-surge' ? 1.5 : 1,
      revealChests: !!(event && event.type === 'chest-pulse'),
      monsterMigration: !!(event && event.type === 'monster-migration'),
    };
  }
  function createDirector(worldId, seed) {
    let lastEvent = null;
    return {
      update(elapsed) {
        const current = sample(worldId, seed, elapsed);
        const started = current.event && current.event.id !== lastEvent ? current.event : null;
        lastEvent = current.event ? current.event.id : null;
        return { ...current, started };
      },
      reset() { lastEvent = null; },
    };
  }
  function describe(sampleValue) {
    if (!sampleValue) return '';
    return `${sampleValue.phaseLabel} · ${sampleValue.weatherLabel}` +
      (sampleValue.event ? ` · ${sampleValue.event.title}` : '');
  }

  return { WEATHERS, PHASES, sample, createDirector, describe, clamp };
});
