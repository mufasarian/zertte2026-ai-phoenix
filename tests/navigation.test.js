'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { congestion, route, minutes, summarize } = require('../navigation.js');

const clear = { hour: 8.5, weather: 0, incident: null };
const main = { id: 0, a: 0, b: 1, km: 1, base: 0.5, hot: 0.5, nz: 0, mx: 0, my: 0 };
const streets = [
  main,
  { ...main, id: 1, a: 1, b: 3, base: 0.2 },
  { ...main, id: 2, a: 0, b: 2, km: 1.2 },
  { ...main, id: 3, a: 2, b: 3, km: 1.2 }
];
const flatTraffic = new Map(streets.map(edge => [edge.id, 0.6]));
const ids = steps => steps.map(step => step.edge.id);

test('fixed MLP scores respond to scenario factors deterministically', () => {
  const normal = congestion(main, clear);
  assert.ok(normal > 0 && normal < 1);
  assert.equal(normal, congestion(main, { ...clear }));
  assert.notEqual(normal, congestion(main, { ...clear, hour: 2 }));
  assert.ok(congestion(main, { ...clear, weather: 0.35 }) > normal);
  assert.ok(congestion(main, { ...clear, incident: main }) > normal);
});

test('emergency time assumptions reduce congestion friction and account for weather', () => {
  assert.ok(minutes(main, 0.6, 0, 'amb') < minutes(main, 0.6, 0, 'car'));
  assert.ok(minutes(main, 0.6, 0.35, 'amb') > minutes(main, 0.6, 0, 'amb'));
  assert.equal(minutes(main, 0, 0, 'amb'), minutes(main, 0, 0, 'car'));
});

test('101 prioritizes major roads while the shortest strategy minimizes distance', () => {
  const car = route(4, streets, 0, 3, clear, 'car', 'default', flatTraffic);
  const fire = route(4, streets, 0, 3, clear, 'fire', 'default', flatTraffic);
  const shortest = route(4, streets, 0, 3, clear, 'fire', 'shortest', flatTraffic);
  assert.deepEqual(ids(car), [0, 1]);
  assert.deepEqual(ids(fire), [2, 3]);
  assert.deepEqual(ids(shortest), [0, 1]);
  const stats = summarize(fire, clear, 'fire', flatTraffic);
  assert.equal(stats.majorKm, stats.km);
  assert.ok(stats.time > 0);
});

test('closed sections are unavailable to every strategy and baseline', () => {
  const closed = { ...clear, incident: main };
  for (const mode of ['car', 'amb', 'fire']) {
    for (const strategy of ['default', 'shortest', 'lowTraffic']) {
      const forward = route(4, streets, 0, 3, closed, mode, strategy, flatTraffic);
      const reverse = route(4, streets, 3, 0, closed, mode, strategy, flatTraffic);
      assert.deepEqual(ids(forward), [2, 3]);
      assert.deepEqual(ids(reverse), [3, 2]);
      assert.ok(reverse.every(step => !step.forward));
    }
  }
  assert.equal(route(4, [main], 0, 1, closed, 'amb', 'default', flatTraffic), null);
  assert.deepEqual(route(4, streets, 1, 1, closed, 'amb', 'default', flatTraffic), []);
});
