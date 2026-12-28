// My Garden planting + garden decoration state.
// Persisted inside player.claims (garden / decor JSON strings) so the save
// schema stays untouched — same pattern as season pass and daily claims.
export interface Bed {
  t: number; // -1 empty, otherwise CROPS index
  at: number; // planted timestamp (ms)
  w: number; // watered flag (0/1)
}
export interface Wallet {
  seeds: number;
  coins: number;
  gems: number;
}
export const CROPS = [
  { name: 'Sunflower', icon: '🌻', seeds: 5, grow: 20, coins: 40, seedBack: 6, gems: 0 },
  { name: 'Tulip', icon: '🌷', seeds: 8, grow: 30, coins: 65, seedBack: 9, gems: 0 },
  { name: 'Berry Bush', icon: '🫐', seeds: 12, grow: 45, coins: 100, seedBack: 14, gems: 1 },
  { name: 'Starfruit', icon: '⭐', seeds: 20, grow: 60, coins: 150, seedBack: 24, gems: 2 },
];
export const BED_COUNT = 12;

function bed(t: number, ageMs: number, now: number, w = 0): Bed {
  return { t, at: t < 0 ? 0 : now - ageMs, w };
}
// First-visit layout mirrors the effect artwork: a few ready crops, some
// sprouting, a couple of empty beds.
export function defaultBeds(now: number): Bed[] {
  return [
    bed(1, 8000, now), bed(0, 5000, now), bed(2, 20000, now), bed(0, 25000, now),
    bed(1, 12000, now), bed(0, 25000, now), bed(0, 25000, now), bed(-1, 0, now),
    bed(1, 3000, now), bed(1, 31000, now), bed(-1, 0, now), bed(2, 46000, now),
  ];
}
export function parseBeds(raw: string | undefined, now: number): Bed[] {
  if (!raw) return defaultBeds(now);
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v) || v.length !== BED_COUNT) return defaultBeds(now);
    return v.map((b) => {
      const o = b as { t?: unknown; at?: unknown; w?: unknown };
      const t = Number(o?.t);
      const at = Number(o?.at);
      if (!Number.isInteger(t) || t < -1 || t >= CROPS.length || !Number.isFinite(at) || at < 0) {
        return { t: -1, at: 0, w: 0 };
      }
      return { t, at: t < 0 ? 0 : at, w: o?.w ? 1 : 0 };
    });
  } catch {
    return defaultBeds(now);
  }
}
export function serializeBeds(beds: Bed[]): string {
  return JSON.stringify(beds.map((b) => ({ t: b.t, at: b.t < 0 ? 0 : Math.round(b.at), w: b.w ? 1 : 0 })));
}
export type BedStatus = 'empty' | 'growing' | 'ready';
export function bedState(b: Bed, now: number): BedStatus {
  if (b.t < 0) return 'empty';
  return now - b.at >= CROPS[b.t].grow * 1000 ? 'ready' : 'growing';
}
export function bedRemaining(b: Bed, now: number): number {
  if (b.t < 0) return 0;
  return Math.max(0, Math.ceil((b.at + CROPS[b.t].grow * 1000 - now) / 1000));
}
export function plantBed(wallet: Wallet, beds: Bed[], type: number, i: number, now: number): string {
  const crop = CROPS[type];
  const target = beds[i];
  if (!crop || !target) return 'Invalid bed.';
  if (target.t >= 0) {
    const cur = CROPS[target.t];
    return `${cur.icon} ${cur.name} is already growing in this bed.`;
  }
  if (wallet.seeds < crop.seeds) {
    return `Not enough seeds — ${crop.name} needs ${crop.seeds} seeds. Earn seeds from check-ins and daily gifts.`;
  }
  wallet.seeds -= crop.seeds;
  beds[i] = { t: type, at: now, w: 0 };
  return `Planted ${crop.icon} ${crop.name} · ready in ${crop.grow}s`;
}
export function harvestBed(wallet: Wallet, beds: Bed[], i: number, now: number): string {
  const target = beds[i];
  if (!target || target.t < 0) return 'This bed is empty.';
  const crop = CROPS[target.t];
  if (bedState(target, now) !== 'ready') {
    return `${crop.icon} ${crop.name} needs ${bedRemaining(target, now)}s more to be ready.`;
  }
  beds[i] = { t: -1, at: 0, w: 0 };
  wallet.coins += crop.coins;
  wallet.gems += crop.gems;
  wallet.seeds += crop.seedBack;
  return `Harvested ${crop.icon} ${crop.name} · +${crop.coins} coins${crop.gems ? ` · +${crop.gems} gems` : ''} · +${crop.seedBack} seeds`;
}
export function waterAll(beds: Bed[], now: number): number {
  let n = 0;
  beds.forEach((b, i) => {
    if (b.t >= 0 && !b.w && bedState(b, now) === 'growing') {
      beds[i] = { t: b.t, at: b.at - CROPS[b.t].grow * 500, w: 1 };
      n++;
    }
  });
  return n;
}

export interface DecorState {
  placed: Record<string, { x: number; y: number }>;
  theme: 'day' | 'night';
}
export function parseDecor(raw: string | undefined): DecorState {
  const fallback: DecorState = { placed: {}, theme: 'day' };
  if (!raw) return fallback;
  try {
    const v = JSON.parse(raw) as { placed?: unknown; theme?: unknown };
    if (!v || typeof v !== 'object') return fallback;
    const placed: DecorState['placed'] = {};
    if (v.placed && typeof v.placed === 'object') {
      for (const [k, val] of Object.entries(v.placed as Record<string, unknown>)) {
        const ci = Number(k);
        const o = val as { x?: unknown; y?: unknown } | null;
        const x = Number(o?.x);
        const y = Number(o?.y);
        if (Number.isInteger(ci) && ci >= 0 && ci < 5 && Number.isFinite(x) && Number.isFinite(y)) {
          placed[ci] = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
        }
      }
    }
    return { placed, theme: v.theme === 'night' ? 'night' : 'day' };
  } catch {
    return fallback;
  }
}
export function serializeDecor(s: DecorState): string {
  return JSON.stringify({ placed: s.placed, theme: s.theme === 'night' ? 'night' : 'day' });
}
