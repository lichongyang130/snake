/* Device-local check-ins. Missing a day does not erase the seven-claim cycle. */
window.LocalRetention = {
  rewards: [15, 20, 25, 30, 40, 50, 75],

  status(save, now = Date.now()) {
    const today = new Date(now).toISOString().slice(0, 10);
    const daily = save.daily && typeof save.daily === 'object' ? save.daily : {};
    const last = typeof daily.lastClaim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(daily.lastClaim)
      ? daily.lastClaim : '';
    const previous = last ? Date.parse(`${last}T00:00:00Z`) : NaN;
    const days = Number.isFinite(previous) ? (Date.parse(`${today}T00:00:00Z`) - previous) / 86400000 : Infinity;
    const streak = Number.isFinite(daily.streak) ? Math.max(0, Math.floor(daily.streak)) : 0;
    // Migrate the former consecutive-only counter without inventing older claims.
    const cycleDay = Number.isInteger(daily.cycleDay) && daily.cycleDay >= 0 && daily.cycleDay <= 7
      ? daily.cycleDay : last && streak ? ((streak - 1) % 7) + 1 : 0;
    const nextDay = cycleDay >= 7 ? 1 : cycleDay + 1;
    const nextStreak = days === 1 ? streak + 1 : 1;
    const bonusCoins = nextDay === 3 && save.bought.includes('pink-cat') ? 100 : 0;
    return { today, days, streak, cycleDay, nextDay, nextStreak,
      reward: this.rewards[nextDay - 1] + bonusCoins, bonusCoins };
  },

  claim(save, now = Date.now()) {
    const status = this.status(save, now);
    if (status.days <= 0) return null;
    let skin = null;
    let gift = null;
    if (status.nextDay === 3 && !save.bought.includes('pink-cat')) {
      save.bought.push('pink-cat');
      skin = 'pink-cat';
    }
    if (status.nextDay === 7) {
      if (!Array.isArray(save.giftInbox)) save.giftInbox = [];
      save.giftInbox.push('giant');
      gift = 'giant';
    }
    save.daily = { ...save.daily, lastClaim: status.today, streak: status.nextStreak, cycleDay: status.nextDay };
    save.coins += status.reward;
    return { day: status.nextDay, coins: status.reward, skin, gift };
  },
};
