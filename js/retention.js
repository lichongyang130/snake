/* Device-local check-ins. Missing a day does not erase the seven-claim cycle. */
window.LocalRetention = {
  rewards: [15, 20, 25, 30, 40, 50, 75],
  /* Consecutive-day streak milestones: paid on top of the cycle reward
     when a claim lands on that streak value. Mirrored in server/rules.js. */
  streakMilestones: { 3: 30, 7: 80, 14: 200 },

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
    const streakBonus = this.streakMilestones[nextStreak] || 0;
    return { today, days, streak, cycleDay, nextDay, nextStreak,
      reward: this.rewards[nextDay - 1] + bonusCoins + streakBonus, bonusCoins, streakBonus };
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
    return { day: status.nextDay, coins: status.reward, skin, gift, streakBonus: status.streakBonus };
  },

  /* Returning-player gift: called once per boot, stamps save.lastSeen and
     grants content as well as the original tiered coins. A brand-new save
     (no stamp) only records the stamp; a backwards clock never pays. The
     legacy returnerReward wrapper keeps its original coin-only return value
     and does not apply the new content, so old callers remain compatible. */
  _returnerGift(save, now, apply) {
    const last = Number.isFinite(save.lastSeen) ? save.lastSeen : 0;
    save.lastSeen = now;
    if (!last || last > now + 86400000) return null;
    const day = 86400000;
    const gap = now - last;
    const tier = gap >= 7 * day ? 7 : gap >= 3 * day ? 3 : 0;
    if (!tier) return null;
    const gift = {
      id: `returner-${tier}`, tier, coins: tier === 7 ? 500 : 250,
      items: tier === 7 ? ['giant', 'magnet'] : ['shield'],
      title: tier === 7 ? 'WEEK-LONG ADVENTURER GIFT' : 'WELCOME-BACK STARTER GIFT',
    };
    if (apply) {
      save.coins = (Number.isFinite(save.coins) ? Math.max(0, save.coins) : 0) + gift.coins;
      if (!Array.isArray(save.giftInbox)) save.giftInbox = [];
      save.giftInbox.push(...gift.items);
    }
    return gift;
  },

  returnerGift(save, now = Date.now()) {
    return this._returnerGift(save, now, true);
  },

  returnerReward(save, now = Date.now()) {
    const gift = this._returnerGift(save, now, false);
    return gift ? gift.coins : 0;
  },
};
