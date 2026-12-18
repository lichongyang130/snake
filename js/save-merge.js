/* ============ Save merge: conflict resolution shared by client and server ============
 * Used by the cloud-save API (last-write vs merge) and by the browser sync
 * client when the server reports a newer revision. Works as a browser global
 * (window.SaveMerge) and as a CommonJS module.
 *
 * Rules for mergeSaves(server, client):
 *   - numbers  : keep the larger value (counters never roll back), except the
 *                first-seen cohort stamp, which keeps the earliest positive value
 *   - arrays   : union, server order first (bought skins, history, gifts…)
 *   - objects  : recurse key by key
 *   - strings/booleans/null: server value wins (settings are last-write at
 *     save level; progress lives in numbers/arrays/objects above)
 *   - keys only the client has are kept (forward compatibility)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SaveMerge = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function isPlainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  /* Progress-like booleans are monotone: a claim/unlock that happened on any
   * device must never be reverted by an older snapshot from another one.
   * Ordinary settings booleans stay last-write (server wins). */
  const PROGRESS_BOOLEAN = /claimed|completed|seen|owned|unlocked|done|finished|collected|defeated|encountered|unlocked/i;

  function mergeValues(key, serverValue, clientValue) {
    if (clientValue === undefined) return serverValue;
    if (serverValue === undefined) return clientValue;
    if (Array.isArray(serverValue) && Array.isArray(clientValue)) {
      const out = serverValue.slice();
      for (const item of clientValue) {
        if (!out.some((existing) => JSON.stringify(existing) === JSON.stringify(item))) out.push(item);
      }
      return out;
    }
    if (isPlainObject(serverValue) && isPlainObject(clientValue)) {
      const out = { ...serverValue };
      for (const [childKey, value] of Object.entries(clientValue)) {
        out[childKey] = childKey in out ? mergeValues(childKey, out[childKey], value) : value;
      }
      return out;
    }
    if (typeof serverValue === 'number' && typeof clientValue === 'number') {
      if (!Number.isFinite(serverValue)) return clientValue;
      if (!Number.isFinite(clientValue)) return serverValue;
      if (key === 'firstSeenAt') {
        const positive = [serverValue, clientValue].filter((value) => value > 0);
        return positive.length ? Math.min(...positive) : 0;
      }
      return Math.max(serverValue, clientValue);
    }
    if (typeof serverValue === 'boolean' && typeof clientValue === 'boolean' && PROGRESS_BOOLEAN.test(String(key))) {
      return serverValue || clientValue;
    }
    return serverValue;
  }

  function mergeSaves(serverData, clientData) {
    if (!isPlainObject(serverData)) serverData = {};
    if (!isPlainObject(clientData)) return { ...serverData };
    const out = { ...serverData };
    for (const [key, value] of Object.entries(clientData)) {
      out[key] = key in out ? mergeValues(key, out[key], value) : value;
    }
    return out;
  }

  /* Anti-rollback guard used on both sides: a candidate save may replace the
   * current one only when its wall-clock stamp moves forward. */
  function isRollback(currentUpdatedAt, candidateUpdatedAt) {
    const current = Number(currentUpdatedAt) || 0;
    const candidate = Number(candidateUpdatedAt) || 0;
    return candidate < current;
  }

  return { mergeSaves, mergeValues, isRollback, isPlainObject };
});
