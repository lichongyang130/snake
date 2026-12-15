/* ============ Analytics: event taxonomy & instrumentation ============
 * Lightweight, dependency-free instrumentation layer. Events are buffered
 * in-memory and in localStorage for debugging; nothing leaves the device
 * until an adapter is plugged in via Analytics.setAdapter(fn) — e.g. a
 * Firebase / Adjust / AppsFlyer bridge. This keeps the client ready for a
 * commercial analytics stack without shipping any external SDK yet.
 */
window.Analytics = {
  sessionId: null,
  events: [],
  maxEvents: 200,
  adapter: null,
  debug: false,

  init() {
    this.sessionId = 's-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 8);
    try {
      const raw = localStorage.getItem('snake-evo-analytics');
      if (raw) this.events = JSON.parse(raw) || [];
    } catch (e) { this.events = []; }
    this.track('session_start', {
      ref: document.referrer || 'direct',
      lang: navigator.language || 'en',
    });
    // Flush buffer on leave for adapters that batch-upload
    window.addEventListener('pagehide', () => this._persist());
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this._persist();
    });
  },

  setAdapter(fn) {
    this.adapter = typeof fn === 'function' ? fn : null;
  },

  track(name, props = {}) {
    const event = {
      name,
      props,
      t: Date.now(),
      session: this.sessionId,
    };
    this.events.push(event);
    if (this.events.length > this.maxEvents) {
      this.events.splice(0, this.events.length - this.maxEvents);
    }
    if (this.debug) console.debug('[analytics]', name, props);
    if (this.adapter) {
      try { this.adapter(event); } catch (e) { console.warn('analytics adapter failed', e); }
    }
    return event;
  },

  /* Convenience wrappers for the standard funnel */
  gameStart(region, skin)          { this.track('game_start', { region, skin }); },
  gameEnd(summary)                 { this.track('game_end', summary); },
  evolutionPick(upgrade)           { this.track('evolution_pick', { upgrade }); },
  bossSpawn(region)                { this.track('boss_spawn', { region }); },
  bossKill(summary)                { this.track('boss_kill', summary); },
  skinBuy(skin, price)             { this.track('skin_buy', { skin, price }); },
  regionSelect(region)             { this.track('region_select', { region }); },
  settingsChange(key, value)       { this.track('settings_change', { key, value }); },
  tutorialDone()                   { this.track('tutorial_done', {}); },
  resetSave()                      { this.track('reset_save', {}); },

  /* Debug helper: returns the buffered events (used by smoke tests) */
  dump() {
    return this.events.slice();
  },

  _persist() {
    try {
      localStorage.setItem('snake-evo-analytics', JSON.stringify(this.events));
    } catch (e) { /* storage full or blocked */ }
  },
};
