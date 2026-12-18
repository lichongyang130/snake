/* ============ Analytics: local event buffer + consent-aware adapter ============
 * Events stay in memory/localStorage for debugging by default. An adapter is
 * only called after the player explicitly grants analytics consent; no external
 * SDK, paid service or social integration is required by the game.
 */
window.Analytics = {
  sessionId: null,
  events: [],
  maxEvents: 200,
  adapter: null,
  debug: false,
  consent: 'denied',
  sessionRuns: 0,
  retentionSent: {},

  init() {
    this.sessionId = 's-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 8);
    this.sessionRuns = 0;
    try {
      const raw = localStorage.getItem('snake-evo-analytics');
      const parsed = raw ? JSON.parse(raw) : [];
      this.events = Array.isArray(parsed) ? parsed : [];
      const consent = localStorage.getItem('snake-evo-analytics-consent');
      this.consent = consent === 'granted' ? 'granted' : 'denied';
      const retention = JSON.parse(localStorage.getItem('snake-evo-retention-analytics') || '{}');
      this.retentionSent = retention && typeof retention === 'object' && !Array.isArray(retention)
        ? retention : {};
    } catch (e) {
      this.events = [];
      this.consent = 'denied';
      this.retentionSent = {};
    }
    this.track('session_start', {
      ref: document.referrer || 'direct',
      lang: navigator.language || 'en',
    });
    // Flush buffer on leave for adapters that batch-upload. The adapter still
    // receives nothing unless consent is granted.
    window.addEventListener('pagehide', () => this._persist());
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this._persist();
    });
  },

  setAdapter(fn) {
    this.adapter = typeof fn === 'function' ? fn : null;
  },

  setConsent(value) {
    if (value !== 'granted' && value !== 'denied') return false;
    this.consent = value;
    try { localStorage.setItem('snake-evo-analytics-consent', value); } catch (e) { /* storage blocked */ }
    return true;
  },

  track(name, props = {}) {
    const event = {
      name,
      props: props && typeof props === 'object' && !Array.isArray(props) ? { ...props } : {},
      t: Date.now(),
      session: this.sessionId,
    };
    this.events.push(event);
    if (this.events.length > this.maxEvents) {
      this.events.splice(0, this.events.length - this.maxEvents);
    }
    if (this.debug) console.debug('[analytics]', name, props);
    if (this.consent === 'granted' && this.adapter) {
      try { this.adapter(event); } catch (e) { console.warn('analytics adapter failed', e); }
    }
    return event;
  },

  /* Convenience wrappers for the standard funnel. Extra fields are metadata,
   * never the raw input trace or a player nickname. */
  gameStart(region, skin, extra = {}) {
    this.sessionRuns += 1;
    const sessionRun = this.sessionRuns;
    const mode = extra.mode === 'online' || extra.mode === 'challenge' ? extra.mode : 'solo';
    this.track('game_start', { ...extra, region, skin, sessionRun });
    this.track('session_run', {
      run: sessionRun, mode, guideStep: extra.guideStep || null, status: 'started',
    });
  },
  gameEnd(summary = {}) {
    const safe = (value) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    const sessionRun = this.sessionRuns || 1;
    const props = {
      score: safe(summary.score), kills: safe(summary.kills), time: safe(summary.time),
      length: safe(summary.length), peakLength: safe(summary.peakLength),
      mode: summary.mode === 'online' ? 'online' : summary.challenge ? 'challenge' : 'solo', region: summary.region || '',
      evolutions: safe(summary.evolutions), bossKills: safe(summary.bossKills),
      itemsCollected: safe(summary.itemsCollected), itemsUsed: safe(summary.itemsUsed),
      guideStep: summary.onboarding && Number.isFinite(summary.onboarding.step)
        ? Math.floor(summary.onboarding.step) : null,
      sessionRun, sessionRuns: this.sessionRuns || 1,
    };
    this.track('game_end', props);
    this.track('session_run', { run: sessionRun, mode: props.mode, guideStep: props.guideStep, status: 'finished' });
    return props;
  },
  evolutionPick(upgrade)           { this.track('evolution_pick', { upgrade }); },
  bossSpawn(region)                { this.track('boss_spawn', { region }); },
  bossKill(summary = {})           { this.track('boss_kill', {
    score: Number.isFinite(summary.score) ? Math.floor(summary.score) : 0,
    bossKills: Number.isFinite(summary.bossKills) ? Math.floor(summary.bossKills) : 0,
  }); },
  skinBuy(skin, price)             { this.track('skin_buy', { skin, price }); },
  regionSelect(region)             { this.track('region_select', { region }); },
  settingsChange(key, value)       { this.track('settings_change', { key, value }); },
  tutorialDone()                   { this.track('tutorial_done', {}); },
  resetSave() {
    this.sessionRuns = 0;
    this.retentionSent = {};
    try { localStorage.removeItem('snake-evo-retention-analytics'); } catch (e) { /* storage blocked */ }
    this.track('reset_save', {});
  },

  /* Cohort retention is based on the device's first-seen day and is emitted
   * at most once per D1/D7/D30 milestone. It contains no nickname or save data. */
  retention(save, now = Date.now()) {
    if (!save || typeof save !== 'object') return { ageDays: 0, sent: [] };
    const first = Number.isFinite(save.firstSeenAt) && save.firstSeenAt > 0
      ? save.firstSeenAt
      : Number.isFinite(save.lastSeen) && save.lastSeen > 0 ? save.lastSeen : now;
    save.firstSeenAt = first;
    const startOfDay = (value) => {
      const date = new Date(value);
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    };
    const ageDays = Math.max(0, Math.floor((startOfDay(now) - startOfDay(first)) / 86400000));
    const sent = [];
    for (const milestone of [1, 7, 30]) {
      if (ageDays >= milestone && !this.retentionSent[milestone]) {
        this.track(`retention_d${milestone}`, { day: milestone, ageDays, sessionRuns: this.sessionRuns });
        this.retentionSent[milestone] = true;
        sent.push(milestone);
      }
    }
    this._persistRetention();
    return { firstSeenAt: first, ageDays, sent };
  },

  /* Debug helper: returns the buffered events (used by smoke tests) */
  dump() {
    return this.events.slice();
  },

  _persistRetention() {
    try { localStorage.setItem('snake-evo-retention-analytics', JSON.stringify(this.retentionSent)); }
    catch (e) { /* storage full or blocked */ }
  },

  _persist() {
    try {
      localStorage.setItem('snake-evo-analytics', JSON.stringify(this.events));
      this._persistRetention();
    } catch (e) { /* storage full or blocked */ }
  },
};
