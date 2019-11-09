(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RelicStops = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    title: 'Pocket Instruments of the Sky',
    subtitle: 'An accessible A-Frame exhibit about the tools that mapped the night sky.',
    stops: [
      {
        id: 'astrolabe',
        name: 'Planispheric astrolabe',
        era: 'Baghdad, 10th century',
        artifact: 'astrolabe',
        camera: { x: -1.9, y: 1.55, z: 3.1 },
        hotspot: { x: -1.9, y: 1.02, z: 1.42 },
        narration: 'The astrolabe is a flat model of the sky. Turn its rete, the pierced star map, over the plate beneath and you can read the time or find a star without a single lens.',
        transcript: 'A brass disc about the width of a hand. A pierced star map called the rete rotates over engraved plates. The pointer, or alidade, sights a star; the markings translate its height into time and direction.',
        prompt: 'Imagine holding this brass disc up to the night sky. What would you look for first?',
        palette: { body: '#c9a45c', accent: '#f4d58d', dark: '#6b5330' }
      },
      {
        id: 'sextant',
        name: 'Marine sextant',
        era: 'London, 1770',
        artifact: 'sextant',
        camera: { x: 0, y: 1.55, z: 2.85 },
        hotspot: { x: 0, y: 1.02, z: 1.18 },
        narration: 'A sextant measures the angle between a star and the horizon. Sailors used that single angle with a chronometer and tables to draw their position on an empty ocean.',
        transcript: 'A sixty-degree arc with two mirrors and a sliding index arm. Looking through the telescope, the navigator aligns the reflected horizon with the sun or a star and reads the angle from the scale.',
        prompt: 'Two sailors disagree about the angle. What would you check on the instrument before trusting either reading?',
        palette: { body: '#8ea6b4', accent: '#d7e8f0', dark: '#3d5665' }
      },
      {
        id: 'orrery',
        name: 'Mechanical orrery',
        era: 'Edinburgh, 1790',
        artifact: 'orrery',
        camera: { x: 1.9, y: 1.55, z: 3.1 },
        hotspot: { x: 1.9, y: 1.02, z: 1.42 },
        narration: 'An orrery is a clockwork solar system. Turn the crank and the planets keep their relative speeds, making a year of eclipses and retrograde loops visible in a few minutes.',
        transcript: 'Brass arms carry small spheres around a candle or lamp representing the sun. Interlocking gears preserve the ratios between orbital periods, from Mercury racing around to Saturn barely moving.',
        prompt: 'If you could add one moon to this model, which planet would you choose and why?',
        palette: { body: '#a97c50', accent: '#ffd166', dark: '#4e3524' }
      }
    ]
  };
});
