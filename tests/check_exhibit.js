'use strict';

const assert = require('assert');
const data = require('../data/stops.js');
const core = require('../js/exhibit-core.js');
let passed = 0;

function check(name, fn) {
  fn();
  passed += 1;
  console.log('ok - ' + name);
}

check('three-stop exhibit dataset passes validation', () => {
  assert.deepStrictEqual(core.validateExhibit(data), []);
  assert.strictEqual(data.stops.length, 3);
});

check('stop ids, camera positions, and hotspots are distinct', () => {
  const ids = new Set(data.stops.map((s) => s.id));
  const cameras = new Set(data.stops.map((s) => [s.camera.x, s.camera.y, s.camera.z].join(',')));
  const hotspots = new Set(data.stops.map((s) => [s.hotspot.x, s.hotspot.y, s.hotspot.z].join(',')));
  assert.strictEqual(ids.size, 3);
  assert.strictEqual(cameras.size, 3);
  assert.strictEqual(hotspots.size, 3);
});

check('wrapIndex rotates forward, backward, and handles empty lengths', () => {
  assert.strictEqual(core.wrapIndex(3, 3), 0);
  assert.strictEqual(core.wrapIndex(-1, 3), 2);
  assert.strictEqual(core.wrapIndex(7, 3), 1);
  assert.strictEqual(core.wrapIndex('2', 3), 2);
  assert.strictEqual(core.wrapIndex(4, 0), 0);
});

check('narration description includes stop ordinal, name, era, and narration', () => {
  const text = core.describeStop(data.stops[1], 1, 3);
  assert.ok(text.startsWith('Stop 2 of 3: Marine sextant, London, 1770.'));
  assert.ok(text.includes('sixty-degree arc') === false);
  assert.ok(text.includes(data.stops[1].narration));
});

check('rate normalization clamps and rounds to slider steps', () => {
  assert.strictEqual(core.normalizeRate(2), 1.4);
  assert.strictEqual(core.normalizeRate(0.1), 0.7);
  assert.strictEqual(core.normalizeRate('1.34'), 1.3);
  assert.strictEqual(core.normalizeRate('fast'), 1);
  assert.strictEqual(core.normalizeRate(undefined), 1);
});

check('preference sanitizer rejects truthy strings and bad rates', () => {
  assert.deepStrictEqual(core.sanitizePrefs({ highContrast: 'true', reducedMotion: 1, rate: 9 }), {
    highContrast: false,
    reducedMotion: false,
    rate: 1.4
  });
  assert.deepStrictEqual(core.sanitizePrefs(null), { highContrast: false, reducedMotion: false, rate: 1 });
});

console.log('RelicRoute checks: ' + passed + ' passed');
