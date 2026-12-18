/* World mechanic catalog, run goals, seeded pacing and replay parity. */
'use strict';
const assert = require('node:assert/strict');
const WorldModes = require('./js/world-modes.js');
const RunObjectives = require('./js/run-objectives.js');

const regions = ['meadow', 'neon-city', 'desert', 'factory', 'abyss'];
assert.deepEqual(regions.map((id) => WorldModes.mechanic(id).id),
  ['golden-chain', 'candy-walls', 'rising-tide', 'firefly-mist', 'sky-wind']);
assert.equal(new Set(regions.map((id) => WorldModes.mechanic(id).id)).size, 5);
assert.equal(WorldModes.mechanic('not-a-world').id, 'golden-chain');

const first = WorldModes.seededRandom('friend-seed');
const second = WorldModes.seededRandom('friend-seed');
const other = WorldModes.seededRandom('other-seed');
const firstValues = Array.from({ length: 12 }, first);
assert.deepEqual(firstValues, Array.from({ length: 12 }, second));
assert.notDeepEqual(firstValues, Array.from({ length: 12 }, other));
assert(firstValues.every((value) => value >= 0 && value < 1));

for (const id of ['neon-city', 'desert']) {
  for (const time of [0, 4, 16, 32, 64]) {
    const bounds = WorldModes.bounds(id, time, 4200);
    assert(bounds.minX < bounds.maxX && bounds.minY < bounds.maxY, `${id} bounds invert`);
    assert(bounds.minX >= 0 && bounds.minY >= 0 && bounds.maxX <= 4200 && bounds.maxY <= 4200);
  }
}
assert.equal(WorldModes.bounds('meadow', 20, 4200), null);
assert.notDeepEqual(WorldModes.bounds('neon-city', 0, 4200), WorldModes.bounds('neon-city', 6, 4200));
assert.notDeepEqual(WorldModes.bounds('desert', 0, 4200), WorldModes.bounds('desert', 16, 4200));
assert.notDeepEqual(WorldModes.wind('abyss', 'one', 10), WorldModes.wind('abyss', 'two', 10));
assert.deepEqual(WorldModes.wind('meadow', 'one', 10), { x: 0, y: 0, strength: 0, angle: 0 });
assert(WorldModes.mist('factory', 10) > 0);
assert.equal(WorldModes.mist('meadow', 10), 0);

function directorEvents(seed, region, times) {
  const director = new WorldModes.Director(seed, region);
  return times.flatMap((time) => director.update(time).map((event) => ({ ...event, at: time })));
}
const timeline = directorEvents('timeline', 'meadow', [0, 17.9, 18, 20, 34, 57, 60, 76, 117, 120, 136]);
for (const [id, warningAt, startAt, endAt] of [
  ['food-surge', 18, 20, 34], ['world-burst', 57, 60, 76], ['rival-rush', 117, 120, 136],
]) {
  const warning = timeline.find((event) => event.id === id && event.type === 'warning');
  const start = timeline.find((event) => event.id === id && event.type === 'start');
  const end = timeline.find((event) => event.id === id && event.type === 'end');
  assert(warning && start && end, `${id} must have warning, start and end`);
  assert(warning.at < start.at && start.at < end.at, `${id} must warn before it starts`);
  assert.equal(warning.startAt, startAt);
  assert.equal(start.endAt, endAt);
}
const priorityEvents = new WorldModes.Director('priority', 'meadow').update(120);
assert(priorityEvents.some((event) => event.id === 'rival-rush' && event.type === 'start'));
assert(!priorityEvents.some((event) => event.type === 'trail'), 'ambient trails must not hide a major event');
const trailA = directorEvents('same-seed', 'meadow', [7]).find((event) => event.type === 'trail');
const trailB = directorEvents('same-seed', 'meadow', [7]).find((event) => event.type === 'trail');
assert.deepEqual(trailA, trailB);
const director = new WorldModes.Director('chain', 'meadow');
const player = { x: 2100, y: 2100, angle: 0 };
const coins = director.makeTrail({ id: 'trail-test', type: 'start' }, player, 4200);
assert.equal(coins.length, 4);
assert(coins.every((coin) => coin.worldEvent === 'trail-test' && coin.coinValue === 2));
assert.equal(director.collect(coins[0]), null);
assert.equal(director.collect(coins[1]), null);
assert.deepEqual(director.collect(coins[2]), { id: 'trail-test', count: 3, bonus: 5 });

for (const [region, id, type, target] of [
  ['meadow', 'meadow-golden', 'collect', 12], ['neon-city', 'candy-survive', 'survive', 60],
  ['desert', 'desert-survive', 'survive', 75], ['factory', 'forest-firefly', 'collect', 8],
  ['abyss', 'abyss-survive', 'survive', 90],
]) {
  const goal = new RunObjectives.Objective('goal-seed', null, region);
  assert.equal(goal.id, id);
  assert.equal(goal.type, type);
  assert.equal(goal.target, target);
  if (type === 'survive') {
    goal.update(target - 1);
    assert.equal(goal.complete, false);
    goal.update(target + 20);
    assert.equal(goal.complete, true);
    assert.equal(goal.progress, target, 'survival progress is capped');
  } else {
    goal.record(type, target + 10);
    assert.equal(goal.complete, true);
    assert.equal(goal.progress, target, 'collection progress is capped');
  }
}
const legacyGoal = new RunObjectives.Objective('goal-seed');
assert(RunObjectives.DEFINITIONS.some((definition) => definition.id === legacyGoal.id));

const { AdventureSim } = require('./server/adventure-sim.js');
const directA = new AdventureSim({ seed: 'direct-seed', region: 'desert' });
const directB = new AdventureSim({ seed: 'direct-seed', region: 'desert' });
const directC = new AdventureSim({ seed: 'different-seed', region: 'desert' });
assert.deepEqual(directA.foods, directB.foods);
assert.deepEqual(directA.items, directB.items);
assert.deepEqual(directA.rivals, directB.rivals);
assert.notDeepEqual(directA.foods, directC.foods);

const { replayRun } = require('./server/replay.js');
const replayA = replayRun({ seed: 'region-seed', region: 'abyss', events: [], durationMs: 2000 });
const replayB = replayRun({ seed: 'region-seed', region: 'abyss', events: [], durationMs: 2000 });
const replayC = replayRun({ seed: 'region-seed', region: 'meadow', events: [], durationMs: 2000 });
assert.deepEqual(replayA.summary, replayB.summary);
assert.equal(replayA.summary.region, 'abyss');
assert.equal(replayC.summary.region, 'meadow');
assert.notDeepEqual(replayA.probe.world, replayC.probe.world);
assert(replayA.probe.world.wind.strength > 0);
assert.equal(replayC.probe.world.wind.strength, 0);

console.log('world modes: five mechanics, seeded RNG, timed warnings, regional goals and replay parity passed');
