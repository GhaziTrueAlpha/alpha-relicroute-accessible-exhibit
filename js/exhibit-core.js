(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ExhibitCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function wrapIndex(index, length) {
    if (!Number.isInteger(length) || length <= 0) return 0;
    var n = Number.isFinite(Number(index)) ? Math.trunc(Number(index)) : 0;
    return ((n % length) + length) % length;
  }

  function validateExhibit(data) {
    var errors = [];
    if (!data || typeof data !== 'object') return ['exhibit data must be an object'];
    if (!data.title || typeof data.title !== 'string') errors.push('title is required');
    if (!Array.isArray(data.stops) || data.stops.length < 2) {
      errors.push('at least two stops are required');
      return errors;
    }
    if (data.stops.length > 8) errors.push('no more than eight stops are supported');
    var ids = {};
    var allowed = { astrolabe: true, sextant: true, orrery: true };
    data.stops.forEach(function (stop, i) {
      var p = 'stops[' + i + ']';
      if (!stop || typeof stop !== 'object') {
        errors.push(p + ' must be an object');
        return;
      }
      if (!stop.id || typeof stop.id !== 'string' || ids[stop.id]) errors.push(p + ' needs a unique string id');
      ids[stop.id] = true;
      ['name', 'era', 'narration', 'transcript', 'prompt'].forEach(function (key) {
        if (!stop[key] || typeof stop[key] !== 'string') errors.push(p + '.' + key + ' is required');
      });
      if (typeof stop.artifact !== 'string' || !allowed[stop.artifact]) errors.push(p + '.artifact is unsupported');
      if (stop.narration && (stop.narration.length < 40 || stop.narration.length > 420)) errors.push(p + '.narration must be 40-420 characters');
      ['camera', 'hotspot'].forEach(function (key) {
        var pt = stop[key];
        if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y) || !Number.isFinite(pt.z)) errors.push(p + '.' + key + ' needs numeric x, y, z');
      });
      var pal = stop.palette;
      if (!pal || !pal.body || !pal.accent || !pal.dark) errors.push(p + '.palette needs body, accent, and dark colors');
    });
    return errors;
  }

  function parseCommand(text, stopCount) {
    var raw = String(text || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!raw) return null;
    var count = Number.isInteger(stopCount) && stopCount > 0 ? stopCount : 0;
    var jump = raw.match(/\b(?:go to|number|stop)\s+(\d+)\b/);
    if (jump) {
      var idx = Number(jump[1]) - 1;
      return idx >= 0 && idx < count ? { type: 'goto', index: idx } : null;
    }
    if (/\b(next|forward|continue)\b/.test(raw)) return { type: 'next' };
    if (/\b(previous|back|last)\b/.test(raw)) return { type: 'previous' };
    if (/\b(repeat|again|replay|say that)\b/.test(raw)) return { type: 'repeat' };
    if (/\b(details|more|transcript|read)\b/.test(raw)) return { type: 'details' };
    if (/\b(stop|cancel|quiet|silence)\b/.test(raw)) return { type: 'stop' };
    return null;
  }

  function describeStop(stop, index, total) {
    return 'Stop ' + (index + 1) + ' of ' + total + ': ' + stop.name + ', ' + stop.era + '. ' + stop.narration;
  }

  function normalizeRate(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return 1;
    return Math.round(Math.min(1.4, Math.max(0.7, n)) * 10) / 10;
  }

  function sanitizePrefs(raw) {
    var v = raw && typeof raw === 'object' ? raw : {};
    return { highContrast: v.highContrast === true, reducedMotion: v.reducedMotion === true, rate: normalizeRate(v.rate) };
  }

  return {
    wrapIndex: wrapIndex,
    validateExhibit: validateExhibit,
    parseCommand: parseCommand,
    describeStop: describeStop,
    normalizeRate: normalizeRate,
    sanitizePrefs: sanitizePrefs
  };
});
