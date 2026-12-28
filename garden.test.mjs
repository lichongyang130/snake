import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CROPS, BED_COUNT, defaultBeds, parseBeds, serializeBeds,
  bedState, bedRemaining, plantBed, harvestBed, waterAll,
  parseDecor, serializeDecor,
} from './src/gardenState.ts';

const NOW = 1_700_000_000_000;

test('beds round-trip and invalid data falls back to defaults', () => {
  const beds = defaultBeds(NOW);
  assert.equal(beds.length, BED_COUNT);
  assert.deepEqual(parseBeds(serializeBeds(beds), NOW), beds);
  assert.equal(parseBeds('not json', NOW).length, BED_COUNT);
  assert.equal(parseBeds(undefined, NOW).length, BED_COUNT);
  assert.equal(parseBeds('[{"t":99}]', NOW).length, BED_COUNT);
});

test('planting spends seeds and harvesting pays coins and seeds', () => {
  const wallet = { seeds: 10, coins: 0, gems: 0 };
  const beds = defaultBeds(NOW).map(() => ({ t: -1, at: 0, w: 0 }));
  const msg = plantBed(wallet, beds, 0, 3, NOW);
  assert.match(msg, /Planted/);
  assert.equal(wallet.seeds, 10 - CROPS[0].seeds);
  assert.equal(bedState(beds[3], NOW), 'growing');
  assert.equal(bedRemaining(beds[3], NOW), CROPS[0].grow);
  // Too early: no payment.
  assert.match(harvestBed(wallet, beds, 3, NOW + 1000), /needs/);
  assert.equal(wallet.coins, 0);
  // Ready: pays out and clears the bed.
  const later = NOW + CROPS[0].grow * 1000;
  assert.equal(bedState(beds[3], later), 'ready');
  assert.match(harvestBed(wallet, beds, 3, later), /Harvested/);
  assert.equal(wallet.coins, CROPS[0].coins);
  assert.equal(wallet.seeds, 10 - CROPS[0].seeds + CROPS[0].seedBack);
  assert.equal(beds[3].t, -1);
});

test('planting fails without enough seeds', () => {
  const wallet = { seeds: 2, coins: 0, gems: 0 };
  const beds = defaultBeds(NOW).map(() => ({ t: -1, at: 0, w: 0 }));
  assert.match(plantBed(wallet, beds, 3, 0, NOW), /Not enough seeds/);
  assert.equal(wallet.seeds, 2);
  assert.equal(beds[0].t, -1);
});

test('watering speeds growing crops exactly once', () => {
  const wallet = { seeds: 20, coins: 0, gems: 0 };
  const beds = defaultBeds(NOW).map(() => ({ t: -1, at: 0, w: 0 }));
  plantBed(wallet, beds, 1, 2, NOW);
  const before = bedRemaining(beds[2], NOW);
  assert.equal(waterAll(beds, NOW), 1);
  assert.equal(bedRemaining(beds[2], NOW), Math.floor(before / 2));
  assert.equal(waterAll(beds, NOW), 0);
});

test('decor state round-trips with clamping and fallback', () => {
  const s = { placed: { 0: { x: 120, y: -5 }, 2: { x: 50, y: 50 }, 9: { x: 1, y: 1 } }, theme: 'night' };
  const parsed = parseDecor(serializeDecor(s));
  assert.deepEqual(parsed.placed[0], { x: 100, y: 0 });
  assert.deepEqual(parsed.placed[2], { x: 50, y: 50 });
  assert.equal(parsed.placed[9], undefined);
  assert.equal(parsed.theme, 'night');
  assert.deepEqual(parseDecor('junk'), { placed: {}, theme: 'day' });
  assert.deepEqual(parseDecor(undefined), { placed: {}, theme: 'day' });
});
