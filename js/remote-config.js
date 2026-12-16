/* ============ Remote config client: tunables, feature flags, version gate ============
 * GETs /api/config after boot and applies:
 *   - tunables  -> deep-merged into window.GameConfig (known numeric/boolean
 *                  leaves only, so a bad payload cannot corrupt the config)
 *   - features  -> exposed via RemoteConfig.feature(name) (staged rollout is
 *                  resolved server-side per player)
 *   - minVersion-> RemoteConfig.updateRequired() for the update prompt
 * Offline or API-less setups fall back to the built-in config silently.
 * Works as a browser global (window.RemoteConfig) and as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RemoteConfig = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function compareVersions(a, b) {
    const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  /* Only mirror-shaped leaves are applied; unknown keys are ignored. */
  function mergeTunables(target, source) {
    if (!target || typeof target !== 'object' || !source || typeof source !== 'object') return 0;
    let applied = 0;
    for (const [key, value] of Object.entries(source)) {
      if (!(key in target)) continue;
      const current = target[key];
      if (typeof current === 'number' && typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        target[key] = value;
        applied++;
      } else if (typeof current === 'boolean' && typeof value === 'boolean') {
        target[key] = value;
        applied++;
      } else if (current && typeof current === 'object' && !Array.isArray(current) &&
                 value && typeof value === 'object' && !Array.isArray(value)) {
        applied += mergeTunables(current, value);
      }
    }
    return applied;
  }

  const state = {
    status: 'idle', // idle | loading | ready | failed
    config: { version: '', minVersion: '0.0.0', features: {}, rollout: {}, tunables: {}, ab: {} },
    listeners: [],
  };

  function notify() {
    for (const fn of state.listeners) {
      try { fn(state); } catch (e) { /* listener errors stay isolated */ }
    }
  }

  function feature(name) {
    return !!(state.config.features && state.config.features[name]);
  }

  function tunable(path) {
    let node = state.config.tunables;
    for (const part of String(path).split('.')) {
      if (!node || typeof node !== 'object') return undefined;
      node = node[part];
    }
    return node;
  }

  function experiment(id) {
    return (state.config.ab && state.config.ab[id]) || null;
  }

  function updateRequired(currentVersion) {
    const min = state.config.minVersion;
    if (!min) return false;
    return compareVersions(currentVersion, min) < 0;
  }

  /* Loads config; authHeaders optional (signed-in players get per-player
   * rollout and A/B resolution). Never rejects: failure keeps defaults. */
  async function load(options = {}) {
    state.status = 'loading';
    try {
      const headers = options.authHeaders || {};
      const response = await fetch('/api/config', { headers, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || typeof payload !== 'object') throw new Error('bad payload');
      state.config = {
        version: payload.version || '',
        minVersion: payload.minVersion || '0.0.0',
        features: payload.features && typeof payload.features === 'object' ? payload.features : {},
        rollout: payload.rollout && typeof payload.rollout === 'object' ? payload.rollout : {},
        tunables: payload.tunables && typeof payload.tunables === 'object' ? payload.tunables : {},
        ab: payload.ab && typeof payload.ab === 'object' ? payload.ab : {},
        serverTime: payload.serverTime || 0,
      };
      if (typeof window !== 'undefined' && window.GameConfig) {
        mergeTunables(window.GameConfig, state.config.tunables);
      }
      state.status = 'ready';
    } catch (error) {
      state.status = 'failed';
    }
    notify();
    return state.config;
  }

  function onChange(fn) {
    if (typeof fn === 'function') state.listeners.push(fn);
  }

  return {
    load, feature, tunable, experiment, updateRequired, compareVersions, mergeTunables,
    onChange,
    get status() { return state.status; },
    get config() { return state.config; },
    _state: state,
  };
});
