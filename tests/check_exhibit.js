'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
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

check('validator reports duplicate ids, bad coordinates, missing palettes, and too many stops', () => {
  const broken = JSON.parse(JSON.stringify(data));
  broken.stops[1].id = broken.stops[0].id;
  broken.stops[0].camera.x = 'left';
  delete broken.stops[2].palette.accent;
  broken.stops[0].artifact = 'hologram';
  const errors = core.validateExhibit(broken);
  assert.ok(errors.some((e) => e.includes('unique string id')));
  assert.ok(errors.some((e) => e.includes('camera needs numeric')));
  assert.ok(errors.some((e) => e.includes('palette needs')));
  assert.ok(errors.some((e) => e.includes('artifact is unsupported')));
  assert.deepStrictEqual(core.validateExhibit({ title: 'x', stops: [] }), ['at least two stops are required']);
  const nine = { title: 'too many', stops: Array.from({ length: 9 }, (_, i) => Object.assign({}, data.stops[0], { id: 's' + i })) };
  assert.ok(core.validateExhibit(nine).some((e) => e.includes('no more than eight')));
});

check('wrapIndex rotates forward, backward, and handles empty lengths', () => {
  assert.strictEqual(core.wrapIndex(3, 3), 0);
  assert.strictEqual(core.wrapIndex(-1, 3), 2);
  assert.strictEqual(core.wrapIndex(7, 3), 1);
  assert.strictEqual(core.wrapIndex('2', 3), 2);
  assert.strictEqual(core.wrapIndex(4, 0), 0);
});

check('voice parser handles all supported intents', () => {
  assert.deepStrictEqual(core.parseCommand('next', 3), { type: 'next' });
  assert.deepStrictEqual(core.parseCommand('go back', 3), { type: 'previous' });
  assert.deepStrictEqual(core.parseCommand('repeat that', 3), { type: 'repeat' });
  assert.deepStrictEqual(core.parseCommand('tell me more', 3), { type: 'details' });
  assert.deepStrictEqual(core.parseCommand('stop', 3), { type: 'stop' });
  assert.deepStrictEqual(core.parseCommand('quiet please', 3), { type: 'stop' });
  assert.deepStrictEqual(core.parseCommand('next stop', 3), { type: 'next' });
  assert.strictEqual(core.parseCommand('make me a sandwich', 3), null);
  assert.strictEqual(core.parseCommand('', 3), null);
});

check('go-to-stop commands win over stop keyword and reject out-of-range stops', () => {
  assert.deepStrictEqual(core.parseCommand('go to stop 2 please', 3), { type: 'goto', index: 1 });
  assert.deepStrictEqual(core.parseCommand('number 3', 3), { type: 'goto', index: 2 });
  assert.strictEqual(core.parseCommand('go to stop 9', 3), null);
  assert.strictEqual(core.parseCommand('go to stop 1', 0), null);
});

check('narration description includes stop ordinal, name, era, and narration', () => {
  const text = core.describeStop(data.stops[1], 1, 3);
  assert.ok(text.startsWith('Stop 2 of 3: Marine sextant, London, 1770.'));
  assert.ok(text.includes(data.stops[1].narration));
});

check('rate normalization and preference sanitizing clamp safely', () => {
  assert.strictEqual(core.normalizeRate(2), 1.4);
  assert.strictEqual(core.normalizeRate(0.1), 0.7);
  assert.strictEqual(core.normalizeRate('1.34'), 1.3);
  assert.strictEqual(core.normalizeRate('fast'), 1);
  assert.deepStrictEqual(core.sanitizePrefs({ highContrast: 'true', reducedMotion: 1, rate: 9 }), {
    highContrast: false,
    reducedMotion: false,
    rate: 1.4
  });
  assert.deepStrictEqual(core.sanitizePrefs(null), { highContrast: false, reducedMotion: false, rate: 1 });
});

check('page and script expose accessible controls, live regions, and release fallbacks', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'js', 'exhibit.js'), 'utf8');
  const python = fs.readFileSync(path.join(root, 'js', 'exhibit-core.js'), 'utf8');
  for (const id of ['stopNav', 'narrateBtn', 'detailsBtn', 'voiceBtn', 'contrastBtn', 'motionBtn', 'rate', 'live', 'sceneNotice']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing element #' + id);
  }
  assert.ok(html.includes('aria-live="polite"'));
  assert.ok(html.includes('aria-describedby="help"'));
  assert.ok(html.includes('name="description"'));
  assert.ok(html.includes('lang="en"'));
  assert.ok(html.includes('https://aframe.io/releases/1.6.1/aframe.min.js'));
  assert.ok(/<button[^>]+type="button"/.test(html));
  assert.ok(app.includes('aria-current'));
  assert.ok(app.includes('prefers-reduced-motion: reduce'));
  assert.ok(app.includes('webkitSpeechRecognition'));
  assert.ok(app.includes('visibilitychange'));
  assert.ok(app.includes('SpeechSynthesisUtterance'));
  assert.ok(app.includes('SynthesisUtterance'));
  assert.ok(!python.includes('TODO'));
});

console.log('RelicRoute checks: ' + passed + ' passed');
