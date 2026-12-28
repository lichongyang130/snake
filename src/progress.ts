export const TRIAL_SECONDS = 60;
export function trialTime(remaining: number) {
  const seconds = Math.ceil(remaining);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export const skins = [
  "Default Blue",
  "Berry Pink",
  "Sunny Orange",
  "Mint Green",
  "Golden Star",
  "Rainbow Bloom",
  "Crystal Ice",
  "Galaxy Purple",
];
export const paintColors = [
  "#389ffd",
  "#fe609f",
  "#ff8739",
  "#20dfab",
  "#ffbc14",
  "#ff6bbc",
  "#86ecff",
  "#9948fc",
];
export const prices = [0, 300, 500, 500, 100, 200, 300, 800];
export const currency = (i: number) =>
  [4, 5, 6].includes(i) ? "gems" : "coins";
export type Match = {
  at: number;
  mode: number;
  score: number;
  candy: number;
  kills: number;
  combo: number;
  seconds: number;
  win: boolean;
  result?: 'WIN' | 'LOSS' | 'DONE';
};
export type Receipt = { coins: number; gems: number; xp: number; levelUp: number; note: string; saved: boolean };
export const titleNames = [
  "Flower Guardian",
  "Apple Hunter",
  "Speed Star",
  "First Steps",
  "Champion",
  "Bloom Legend",
];
export const boosts = [
  {name:'Speed Boost', price:100, currency:'coins', effect:'Speed up for 6 seconds'},
  {name:'Magnet', price:250, currency:'coins', effect:'Magnet for 15 seconds'},
  {name:'Shield', price:300, currency:'coins', effect:'Shield for 12 seconds'},
  {name:'Double Coins', price:20, currency:'gems', effect:'Double coins at settlement'},
  {name:'Time Freeze', price:180, currency:'coins', effect:'Freeze opponents for 6 seconds'},
  {name:'Lucky Star', price:15, currency:'gems', effect:'Refund 15 gems at settlement, plus 5 bonus gems on victory'},
] as const;
// Boosts redeemed by settle(); they stay queued until a run pays out.
export const settleBoosts = 1 << 3 | 1 << 5;
export const boostPrice = (i:number) => `${boosts[i].price} ${boosts[i].currency==='coins'?'coins':'gems'}`;
const key = 'bloom:player3';
const backupKey = key + ':backup';
const version = 1;

export class Progress {
  queued = 0;
  order(i:number) {
    const bit = 1 << i;
    if (!Number.isInteger(i) || !boosts[i] || this.queued & bit) return false;
    const {currency,price}=boosts[i];
    const balance=this[currency];
    if (!Number.isSafeInteger(balance) || balance < price) return false;
    this[currency] -= price;
    this.queued |= bit;
    if (this.save()) return true;
    this.queued ^= bit;
    this[currency] = balance;
    return false;
  }
  name = "Player One";
  playerId = Math.floor(10000000 + Math.random() * 90000000);
  longest = 0;
  avatar = 0;
  title = 0;
  skin = 0;
  owned = [0];
  coins = 0;
  seeds = 0;
  gems = 0;
  earned = 0;
  runs = 0;
  wins = 0;
  candy = 0;
  xp = 0;
  best = 0;
  kills = 0;
  combo = 0;
  history: Match[] = [];
  days: Record<string, number> = {};
  claims: Record<string, string> = {};
  stamps = 0;
  onlineDay = '';
  online = 0;
  trial = -1;
  remaining = 0;
  get level() {
    return 1 + Math.floor(Math.sqrt(this.xp / 25));
  }
  get xpStatus() {
    return `Lv.${this.level} · ${this.xp} / ${25 * this.level ** 2} XP`;
  }
  awardXP(amount: number) {
    const before = this.level;
    this.xp += amount;
    const bonus = (this.level - before) * 50;
    this.coins += bonus;
    this.earned += bonus;
    return `+${amount} XP` + (bonus ? ` · Lv.${this.level} +${bonus} coins` : '');
  }
  commit(snapshot: string) {
    if (this.save() || typeof window === 'undefined' && typeof localStorage === 'undefined') return true;
    Object.assign(this, JSON.parse(snapshot));
    return false;
  }
  get active() {
    return this.remaining > 0 ? this.trial : this.skin;
  }
  get goals(): [number, number, string][] {
    return [
      [1, 1, "Enter the garden"],
      [this.candy, 1000, "Collect candy"],
      [this.combo, 30, "Reach a 30× combo"],
      [this.runs, 1, "Complete a run"],
      [this.wins, 200, "Win timed matches"],
      [this.best, 20000, "Best score"],
    ];
  }
  private static decode(raw: string | null) {
    try {
      if (!raw) return;
      const v = JSON.parse(raw);
      if (!v || typeof v !== 'object' || Array.isArray(v)) return;
      if (v.version > version) return 'future' as const;
      if (![undefined, 0, version].includes(v.version)) return;
      const p = new Progress();
      let fields = 0;
      for (const k of Object.keys(p) as (keyof Progress)[]) {
        if (!Object.hasOwn(v, k)) {
          if (k === 'xp') continue;
          if (v.version === version) return;
          continue;
        }
        const value = v[k];
        if (value === null || typeof value !== typeof p[k]) return;
        if (typeof value === 'number' && (!Number.isFinite(value) ||
            value < (k === 'trial' ? -1 : 0) ||
            (k !== 'online' && k !== 'remaining' && !Number.isSafeInteger(value)))) return;
        Object.assign(p, { [k]: value });
        fields++;
      }
      if (
        !fields || p.queued >= 2 ** boosts.length ||
        !Array.isArray(p.owned) || p.owned.some(i => !Number.isInteger(i) || !skins[i]) ||
        !p.owned.includes(p.skin) || !skins[p.avatar] || !titleNames[p.title] ||
        !Array.isArray(p.history) ||
        p.history.some(
          (m) =>
            !m ||
            ![
              m.at,
              m.mode,
              m.score,
              m.candy,
              m.kills,
              m.seconds,
              m.combo,
            ].every(n => Number.isFinite(n) && n >= 0) ||
              typeof m.win !== "boolean" ||
              (m.result !== undefined && (!['WIN','LOSS','DONE'].includes(m.result) || (m.result === 'WIN') !== m.win)),
        ) ||
        Array.isArray(p.days) || Array.isArray(p.claims) ||
        Object.values(p.claims).some(s => typeof s !== 'string') ||
        Object.values(p.days).some(
          (n) => !Number.isSafeInteger(n) || n < 0,
        ) ||
        p.remaining > TRIAL_SECONDS || p.trial >= skins.length ||
        (p.remaining > 0 && p.trial < 0)
      ) return;
      const migrate = !Object.hasOwn(v, 'xp');
      if (migrate) p.xp = p.candy;
      return { player: p, legacy: migrate || v.version !== version };
    } catch {
      return;
    }
  }
  save() {
    try {
      const raw = localStorage.getItem(key);
      const current = Progress.decode(raw);
      const backup = Progress.decode(localStorage.getItem(backupKey));
      if (current === 'future' || backup === 'future') return false;
      const next = JSON.stringify({ ...this, version });
      if (!Progress.decode(next)) return false;
      if (current && raw && raw !== next) localStorage.setItem(backupKey, raw);
      localStorage.setItem(key, next);
      // Only seed the first backup after the primary commit succeeds.
      if (!backup && (!current || raw === next)) {
        try { localStorage.setItem(backupKey, next); } catch { /* Primary committed. */ }
      }
      return true;
    } catch {
      return false;
    }
  }
  load() {
    try {
      const current = Progress.decode(localStorage.getItem(key));
      if (current === 'future') return;
      const source = current || Progress.decode(localStorage.getItem(backupKey));
      if (!source || source === 'future') return;
      Object.assign(this, source.player);
      if (!current || source.legacy) this.save();
    } catch {
      // Keep in-memory progress when storage is inaccessible.
    }
  }
  trySkin(i: number) {
    if (!skins[i] || this.owned.includes(i)) return;
    this.trial = i;
    this.remaining = TRIAL_SECONDS;
    this.save();
  }
  tick(dt: number) {
    if (this.remaining <= 0) return;
    const before = Math.ceil(this.remaining);
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining < 0.00001) {
      this.remaining = 0;
      this.trial = -1;
    }
    if (before !== Math.ceil(this.remaining)) this.save();
  }
  equip(i: number) {
    if (!this.owned.includes(i)) return;
    this.skin = i;
    this.remaining = 0;
    this.trial = -1;
    this.save();
  }
  buy(i: number) {
    const c = currency(i);
    if (!Number.isInteger(i) || !skins[i] || this.owned.includes(i) || this[c] < prices[i])
      return false;
    const before = {skin:this.skin,trial:this.trial,remaining:this.remaining};
    this[c] -= prices[i];
    this.owned.push(i);
    this.skin = i;
    this.trial = -1;
    this.remaining = 0;
    if (this.save() || typeof window === 'undefined' && typeof localStorage === 'undefined') return true;
    this[c] += prices[i];
    this.owned.pop();
    Object.assign(this,before);
    return false;
  }
  recordMatch(m: Match) {
    this.history = [m, ...this.history].slice(0, 30);
  }
  settle(m: Match, pack = 0, length = 0): Receipt {
    if (this.history.includes(m)) return { coins: 0, gems: 0, xp: 0, levelUp: 0, note: '', saved: true };
    const snapshot = JSON.stringify(this);
    const before = this.level;
    this.longest = Math.max(this.longest, length);
    const weekend = [0, 6].includes(new Date(m.at).getDay()),
      coins = (m.candy * 2 + m.kills * 10) * (pack & 8 ? 2 : 1) * (weekend ? 2 : 1),
      gems = Math.floor(m.candy / 20) + (m.win ? 5 : 0) + (pack & 32 ? boosts[5].price + (m.win ? 5 : 0) : 0);
    const xpAmount = m.win ? 20 : 10;
    this.queued &= ~(pack & settleBoosts);
    this.coins += coins;
    this.earned += coins;
    this.gems += gems;
    this.runs++;
    this.wins += Number(m.win);
    this.best = Math.max(this.best, m.score);
    this.combo = Math.max(this.combo, m.combo);
    this.candy += m.candy;
    this.kills += m.kills;
    this.recordMatch(m);
    const date = new Date(m.at).toDateString();
    if(m.win){
      this.claims.stars=String((this.claims.starDate===date?Number(this.claims.stars)||0:0)+3);
      this.claims.starDate=date;
    }
    const monday = new Date(m.at);
    monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
    for(const [key,period] of [['daily',date],['weekly',monday.toDateString()]]) {
      const c=this.claims;
      if(c[key]!==period){
        c[key]=period;
        for(const field of ['score','fruit','wins','team','boost']) c[key+field]='0';
      }
      c[key+'score']=String(Math.max(Number(c[key+'score'])||0,m.score));
      for(const [field,count] of Object.entries({fruit:m.candy,wins:+m.win,team:+(m.mode===2),boost:pack&1}))
        c[key+field]=String((Number(c[key+field])||0)+count);
    }
    this.days[date] = (this.days[date] || 0) + 1;
    const xp = this.awardXP(xpAmount);
    const levelUp = this.level - before;
    if (!this.commit(snapshot)) {
      return { coins: 0, gems: 0, xp: 0, levelUp: 0, note: 'Save failed. Rewards not received.', saved: false };
    }
    return { coins, gems, xp: xpAmount, levelUp, note: `+${coins} coins · +${gems} gems · ${xp}` + (weekend ? ' · Weekend ×2' : ''), saved: true };
  }
}
export const player = new Progress();
player.load();
