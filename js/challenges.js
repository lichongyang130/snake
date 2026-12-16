/* Shared-by-date solo rules, implemented locally using the device UTC clock.
 * These are practice challenges, not a trusted leaderboard or online event.
 */
window.DailyChallenge = {
  rules: [
    { id: 'sprout', title: 'Super Sprouts', objective: 'Reach a peak length of 60', metric: 'peakLength', target: 60,
      rule: 'Food grows you 50% more.', reward: 100 },
    { id: 'rainbow', title: 'Rainbow Rush', objective: 'Score 700 points', metric: 'score', target: 700,
      rule: 'Food is worth double score.', reward: 100 },
    { id: 'treasure', title: 'Treasure Trail', objective: 'Collect 6 adventure items', metric: 'itemsCollected', target: 6,
      rule: 'Adventure items appear more often.', reward: 100 },
    { id: 'rivals', title: 'Wild Rivals', objective: 'Knock out 3 rivals', metric: 'rivalKills', target: 3,
      rule: 'Rival snakes move 20% faster.', reward: 100 },
    { id: 'shadow', title: 'Shadow Rush', objective: 'Defeat the Shadow Serpent', metric: 'bossKills', target: 1,
      rule: 'The boss appears at 650 score.', reward: 150 },
  ],

  today(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },

  forDate(date) {
    // Stable across devices and browser sessions, independent of Math.random.
    let hash = 2166136261;
    for (const char of date) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    return { ...this.rules[hash % this.rules.length], date };
  },

  current(now = Date.now()) { return this.forDate(this.today(now)); },

  sync(save, now = Date.now()) {
    const rule = this.current(now);
    let state = save.dailyChallenge;
    let changed = false;
    if (!state || typeof state !== 'object' || typeof state.date !== 'string' || state.date < rule.date) {
      state = save.dailyChallenge = { date: rule.date, id: rule.id, best: 0, completed: false, claimed: false };
      changed = true;
    }
    // A clock rollback cannot reset a newer day's reward.
    if (state.date > rule.date) return { rule, state, blocked: true, changed };
    if (state.id !== rule.id) {
      // Preserve a same-day claim across a future catalog update.
      state.id = rule.id; state.best = 0; state.completed = !!state.claimed; changed = true;
    }
    if (!Number.isFinite(state.best) || state.best < 0) { state.best = 0; changed = true; }
    return { rule, state, blocked: false, changed };
  },

  progress(rule, summary) {
    const value = summary && summary[rule.metric];
    return Math.min(rule.target, Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0);
  },

  record(save, runRule, summary, now = Date.now()) {
    const status = this.sync(save, now);
    if (status.blocked || !runRule || runRule.date !== status.rule.date || runRule.id !== status.rule.id) {
      return { expired: true, completed: false };
    }
    const value = this.progress(status.rule, summary);
    status.state.best = Math.max(status.state.best, value);
    if (status.state.best >= status.rule.target) status.state.completed = true;
    return { expired: false, completed: status.state.completed, claimed: !!status.state.claimed,
      progress: value, target: status.rule.target, title: status.rule.title };
  },

  claim(save, now = Date.now()) {
    const status = this.sync(save, now);
    if (status.blocked || !status.state.completed || status.state.claimed) return 0;
    status.state.claimed = true;
    save.coins += status.rule.reward;
    return status.rule.reward;
  },
};
