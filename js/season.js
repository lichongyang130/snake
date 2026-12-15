/* ============ Local practice pass and weekend rule ============
 * This is device-local progression based on the device's UTC clock, not a
 * server-operated season or a trusted economy. Each cycle lasts 28 days.
 */
window.LocalSeason = {
  anchor: Date.UTC(2026, 0, 5),
  duration: 28 * 86400000,
  tiers: [
    { id: 1, xp: 50, reward: 25 },
    { id: 2, xp: 150, reward: 40 },
    { id: 3, xp: 300, reward: 60 },
    { id: 4, xp: 500, reward: 90 },
    { id: 5, xp: 800, reward: 125 },
  ],

  period(now = Date.now()) {
    const id = Math.floor((now - this.anchor) / this.duration);
    const start = this.anchor + id * this.duration;
    return { id, start, end: start + this.duration };
  },

  sync(save, now = Date.now()) {
    const period = this.period(now);
    let state = save.season;
    let changed = false;
    if (!state || typeof state !== 'object' || !Number.isSafeInteger(state.cycle) || state.cycle < period.id) {
      state = { cycle: period.id, xp: 0, claimed: [] };
      save.season = state;
      changed = true;
    }
    // Do not erase newer progress or award again after a device-clock rollback.
    if (state.cycle > period.id) return { state, period, blocked: true, changed };
    if (!Number.isFinite(state.xp) || state.xp < 0) { state.xp = 0; changed = true; }
    if (!Array.isArray(state.claimed)) { state.claimed = []; changed = true; }
    return { state, period, blocked: false, changed };
  },

  addXp(save, score, now = Date.now(), bonusXp = 0) {
    const status = this.sync(save, now);
    if (status.blocked) return { gain: 0, blocked: true };
    const bonus = Number.isFinite(bonusXp) ? Math.max(0, Math.floor(bonusXp)) : 0;
    const gain = 10 + Math.floor(Math.max(0, Number.isFinite(score) ? score : 0) / 25) + bonus;
    status.state.xp += gain;
    return { gain, blocked: false };
  },

  claim(save, id, now = Date.now()) {
    const status = this.sync(save, now);
    const tier = this.tiers.find((item) => item.id === id);
    if (status.blocked || !tier || status.state.xp < tier.xp || status.state.claimed.includes(id)) return 0;
    status.state.claimed.push(id);
    return tier.reward;
  },

  isWeekend(now = Date.now()) {
    const day = new Date(now).getUTCDay();
    return day === 0 || day === 6;
  },
};
