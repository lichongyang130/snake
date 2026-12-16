/* ============ Cloud sync client: guest auth, save push/pull, scores, safety ============
 * Everything is feature-gated by the remote config (cloudSync,
 * leaderboardSubmit) so the prototype works fully offline by default; when
 * enabled, sync is debounced, conflict-aware (409 -> pull -> merge -> push)
 * and never throws into the game loop.
 *
 * Works as a browser global (window.CloudSync) and as a CommonJS module with
 * an injectable fetch/localStorage for tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CloudSync = factory();
})(typeof self !== 'undefined' ? self : this, function (factoryRoot) {
  'use strict';

  const DEVICE_KEY = 'snake-device-id';
  const TOKEN_KEY = 'snake-cloud-token';
  const PLAYER_KEY = 'snake-cloud-player';
  const REV_KEY = 'snake-cloud-rev';
  const PUSH_DEBOUNCE_MS = 2500;

  function defaultStorage() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) { /* private mode */ }
    const memory = {};
    return {
      getItem: (key) => (key in memory ? memory[key] : null),
      setItem: (key, value) => { memory[key] = String(value); },
      removeItem: (key) => { delete memory[key]; },
    };
  }

  function defaultFetch() {
    if (typeof fetch === 'function') return fetch.bind(typeof window !== 'undefined' ? window : globalThis);
    return () => Promise.reject(new Error('no fetch'));
  }

  function randomId() {
    const cryptoObj = typeof crypto !== 'undefined' ? crypto : null;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') return cryptoObj.randomUUID();
    return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }

  function createCloudSync(deps = {}) {
    const storage = deps.storage || defaultStorage();
    const fetchImpl = deps.fetchImpl || defaultFetch();
    const now = deps.now || (() => Date.now());

    const sync = {
      token: '',
      playerId: '',
      deviceId: '',
      serverRevision: 0,
      serverUpdatedAt: 0,
      status: 'idle', // idle | connecting | signed-in | offline | error
      lastError: '',
      _pushTimer: 0,
      _applying: false,
      _pendingSave: null,

      featureEnabled(name) {
        const rc = (typeof window !== 'undefined' && window.RemoteConfig) || deps.RemoteConfig;
        return !!(rc && typeof rc.feature === 'function' && rc.feature(name));
      },

      authHeaders() {
        return this.token ? { Authorization: `Bearer ${this.token}` } : {};
      },

      async _request(pathname, { method = 'GET', body, headers = {} } = {}) {
        const response = await fetchImpl(pathname, {
          method,
          headers: { 'Content-Type': 'application/json', ...this.authHeaders(), ...headers },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error((payload && payload.error) || `HTTP ${response.status}`);
          error.status = response.status;
          error.payload = payload;
          throw error;
        }
        return payload;
      },

      /* Guest sign-in: stable playerId per device, upgrade path for real
       * providers later. Failures just leave the client offline. */
      async init() {
        this.deviceId = storage.getItem(DEVICE_KEY);
        if (!this.deviceId) {
          this.deviceId = randomId();
          try { storage.setItem(DEVICE_KEY, this.deviceId); } catch (e) { /* ignore */ }
        }
        this.token = storage.getItem(TOKEN_KEY) || '';
        this.playerId = storage.getItem(PLAYER_KEY) || '';
        this.serverRevision = Number(storage.getItem(REV_KEY)) || 0;
        if (!this.token) {
          this.status = 'connecting';
          try {
            const payload = await this._request('/api/auth/guest', {
              method: 'POST',
              body: { deviceId: this.deviceId },
            });
            this.token = payload.token;
            this.playerId = payload.playerId;
            try {
              storage.setItem(TOKEN_KEY, this.token);
              storage.setItem(PLAYER_KEY, this.playerId);
            } catch (e) { /* ignore */ }
          } catch (error) {
            this.status = 'offline';
            this.lastError = error.message;
            return false;
          }
        }
        // Validate a possibly expired cached token.
        try {
          await this._request('/api/profile');
          this.status = 'signed-in';
          return true;
        } catch (error) {
          if (error.status === 401) {
            try { storage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
            this.token = '';
            return this.init();
          }
          this.status = 'offline';
          this.lastError = error.message;
          return false;
        }
      },

      /* Debounced save push; skipped when the feature is off or offline. */
      schedulePush(save) {
        if (!this.token || !this.featureEnabled('cloudSync')) return;
        this._pendingSave = save;
        if (this._pushTimer) clearTimeout(this._pushTimer);
        this._pushTimer = setTimeout(() => {
          this._pushTimer = 0;
          this.push(this._pendingSave);
        }, PUSH_DEBOUNCE_MS);
      },

      async push(save) {
        if (!save || !this.token) return null;
        try {
          const payload = await this._request('/api/save', {
            method: 'PUT',
            body: {
              revision: this.serverRevision,
              updatedAt: now(),
              data: save,
              mode: 'merge',
            },
          });
          this.serverRevision = payload.revision;
          this.serverUpdatedAt = payload.updatedAt;
          try { storage.setItem(REV_KEY, String(this.serverRevision)); } catch (e) { /* ignore */ }
          // A merged response carries the union of both sides; adopt it so the
          // next local save already contains the reconciled state.
          if (payload.merged && payload.data && typeof payload.data === 'object') {
            this._applying = true;
            try {
              for (const [key, value] of Object.entries(payload.data)) save[key] = value;
            } finally {
              this._applying = false;
            }
          }
          this.status = 'signed-in';
          return payload;
        } catch (error) {
          if (error.status === 409) return this._resolveConflict(save, error.payload);
          this.status = 'offline';
          this.lastError = error.message;
          return null;
        }
      },

      async _resolveConflict(save, serverCopy) {
        try {
          let server = serverCopy && serverCopy.server;
          let revision = server ? server.revision : this.serverRevision;
          if (!server) {
            server = await this._request('/api/save');
            revision = server.revision;
          }
          this.serverRevision = revision;
          this.serverUpdatedAt = server.updatedAt || 0;
          const SaveMergeLib = (typeof window !== 'undefined' && window.SaveMerge) || deps.SaveMerge;
          const merged = SaveMergeLib
            ? SaveMergeLib.mergeSaves(server.data || {}, save)
            : { ...(server.data || {}), ...save };
          this._applying = true;
          try {
            for (const key of Object.keys(save)) delete save[key];
            Object.assign(save, merged);
          } finally {
            this._applying = false;
          }
          const payload = await this._request('/api/save', {
            method: 'PUT',
            body: { revision, updatedAt: now(), data: save, mode: 'merge' },
          });
          this.serverRevision = payload.revision;
          this.serverUpdatedAt = payload.updatedAt;
          try { storage.setItem(REV_KEY, String(this.serverRevision)); } catch (e) { /* ignore */ }
          return payload;
        } catch (error) {
          this.status = 'offline';
          this.lastError = error.message;
          return null;
        }
      },

      /* Pull the server copy and reconcile it into the local save. Returns the
       * merged save or null when offline / nothing to do. */
      async pull(save) {
        if (!save || !this.token) return null;
        try {
          const server = await this._request('/api/save');
          this.serverRevision = server.revision;
          this.serverUpdatedAt = server.updatedAt || 0;
          try { storage.setItem(REV_KEY, String(this.serverRevision)); } catch (e) { /* ignore */ }
          if (!server.revision) return null;
          const SaveMergeLib = (typeof window !== 'undefined' && window.SaveMerge) || deps.SaveMerge;
          if (!SaveMergeLib) return null;
          const merged = SaveMergeLib.mergeSaves(server.data || {}, save);
          const changed = JSON.stringify(merged) !== JSON.stringify(save);
          if (changed) {
            this._applying = true;
            try {
              for (const key of Object.keys(save)) delete save[key];
              Object.assign(save, merged);
            } finally {
              this._applying = false;
            }
          }
          return save;
        } catch (error) {
          this.status = 'offline';
          this.lastError = error.message;
          return null;
        }
      },

      /* One-shot sync used at boot when the feature is enabled. */
      async syncNow(save) {
        if (!save || !this.token || !this.featureEnabled('cloudSync')) return null;
        const pulled = await this.pull(save);
        const pushed = await this.push(save);
        return { pulled: !!pulled, pushed: !!pushed, revision: this.serverRevision };
      },

      async submitScore(summary, mode = 'solo') {
        if (!this.token || !this.featureEnabled('leaderboardSubmit')) return null;
        try {
          return await this._request('/api/scores', {
            method: 'POST',
            body: {
              score: summary.score,
              durationMs: summary.durationMs,
              mode,
              evolutions: summary.evolutions,
              bossKills: summary.bossKills,
              kills: summary.kills,
              trace: summary.trace,
            },
          });
        } catch (error) {
          return null;
        }
      },

      async report(targetName, reason = 'other', matchId = '') {
        if (!this.token) return null;
        try {
          return await this._request('/api/reports', {
            method: 'POST',
            body: { targetName, reason, matchId },
          });
        } catch (error) {
          return { error: error.message };
        }
      },

      async getBlocks() {
        if (!this.token) return [];
        try {
          const payload = await this._request('/api/blocks');
          return Array.isArray(payload.blocks) ? payload.blocks : [];
        } catch (error) {
          return [];
        }
      },

      async setBlocks(blocks) {
        if (!this.token) return null;
        try {
          const payload = await this._request('/api/blocks', {
            method: 'PUT',
            body: { blocks },
          });
          return payload.blocks || [];
        } catch (error) {
          return null;
        }
      },

      /* Applies unclaimed admin gifts into the local save, then confirms. */
      async claimInbox(save) {
        if (!save || !this.token) return [];
        try {
          const payload = await this._request('/api/inbox');
          const applied = [];
          for (const gift of payload.gifts || []) {
            if (gift.coins && Number.isFinite(gift.coins)) save.coins = (save.coins || 0) + gift.coins;
            if (gift.item) {
              if (!Array.isArray(save.giftInbox)) save.giftInbox = [];
              save.giftInbox.push(gift.item);
            }
            await this._request('/api/inbox/claim', { method: 'POST', body: { id: gift.id } });
            applied.push(gift);
          }
          return applied;
        } catch (error) {
          return [];
        }
      },
    };

    return sync;
  }

  // Browser singleton; node tests create isolated instances via createCloudSync.
  const singleton = typeof module === 'object' && module.exports
    ? { createCloudSync }
    : createCloudSync(factoryRoot && factoryRoot.__cloudDeps);
  if (typeof module !== 'object' || !module.exports) {
    singleton.createCloudSync = createCloudSync;
  }
  return singleton;
});
