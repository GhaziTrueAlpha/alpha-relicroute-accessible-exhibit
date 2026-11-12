(function () {
  'use strict';
  var data = window.RelicStops;
  var core = window.ExhibitCore;
  if (!data || !core) return;
  var storageKey = 'relicroute-prefs-v1';
  var current = 0;
  var hotspots = [];
  var viewer = null;
  var sceneReady = false;
  var recognition = null;
  var voiceOn = false;
  var prefs = readPrefs();
  var els = {
    title: document.getElementById('exhibitTitle'),
    heading: document.getElementById('stopHeading'),
    nav: document.getElementById('stopNav'),
    narration: document.getElementById('narration'),
    details: document.getElementById('details'),
    live: document.getElementById('live'),
    narrate: document.getElementById('narrateBtn'),
    detailsBtn: document.getElementById('detailsBtn'),
    voice: document.getElementById('voiceBtn'),
    rate: document.getElementById('rate'),
    contrast: document.getElementById('contrastBtn'),
    motion: document.getElementById('motionBtn'),
    notice: document.getElementById('sceneNotice')
  };

  function readPrefs() {
    var raw = null;
    try { raw = JSON.parse(window.localStorage.getItem(storageKey) || 'null'); } catch (e) { raw = null; }
    var value = core.sanitizePrefs(raw);
    if (!raw && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) value.reducedMotion = true;
    return value;
  }

  function savePrefs() {
    try { window.localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch (e) { /* storage unavailable */ }
  }

  function applyPrefs() {
    document.body.classList.toggle('high-contrast', prefs.highContrast);
    document.body.classList.toggle('reduced-motion', prefs.reducedMotion);
    els.contrast.setAttribute('aria-pressed', String(prefs.highContrast));
    els.motion.setAttribute('aria-pressed', String(prefs.reducedMotion));
    els.rate.value = String(prefs.rate);
  }

  function make(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function append(parent, tag, attrs) {
    var node = make(tag, attrs || {});
    parent.appendChild(node);
    return node;
  }

  function announce(message) {
    els.live.textContent = '';
    window.setTimeout(function () { els.live.textContent = message; }, 30);
  }

  function stopSpeech() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    els.narrate.setAttribute('aria-pressed', 'false');
  }

  function buildArtifact(scene, stop) {
    var x = stop.camera.x;
    var z = 0.9;
    var pal = stop.palette;
    append(scene, 'a-cylinder', { position: x + ' 0.45 ' + z, radius: '0.52', height: '0.9', color: '#1b2940', roughness: '0.95' });
    append(scene, 'a-torus', { position: x + ' 0.04 ' + z, radius: '0.5', 'radius-tubular': '0.012', rotation: '90 0 0', color: '#334c73' });
    append(scene, 'a-text', { position: x + ' 1.98 ' + z, value: stop.name, align: 'center', width: '3.2', color: '#f8fafc' });
    var g = append(scene, 'a-entity', { position: x + ' 1.25 ' + z });
    if (stop.artifact === 'astrolabe') {
      append(g, 'a-torus', { radius: '0.43', 'radius-tubular': '0.035', color: pal.body });
      append(g, 'a-circle', { radius: '0.37', position: '0 0 -0.03', color: pal.dark });
      append(g, 'a-box', { width: '0.045', height: '0.7', depth: '0.028', position: '0 0 0.01', rotation: '0 0 28', color: pal.accent });
      append(g, 'a-torus', { radius: '0.065', 'radius-tubular': '0.015', position: '0 0.53 0', color: pal.body });
      append(g, 'a-sphere', { radius: '0.028', position: '0.2 0.18 0.02', color: pal.accent });
      append(g, 'a-sphere', { radius: '0.022', position: '-0.22 -0.1 0.02', color: pal.accent });
      append(g, 'a-sphere', { radius: '0.02', position: '0.05 -0.26 0.02', color: pal.accent });
    } else if (stop.artifact === 'sextant') {
      append(g, 'a-torus', { radius: '0.44', 'radius-tubular': '0.032', arc: '72', rotation: '0 0 -36', position: '0 -0.08 0', color: pal.body });
      append(g, 'a-box', { width: '0.05', height: '0.84', depth: '0.035', rotation: '0 0 36', color: pal.body });
      append(g, 'a-box', { width: '0.04', height: '0.6', depth: '0.03', position: '-0.08 -0.06 0.04', rotation: '0 0 -22', color: pal.accent });
      append(g, 'a-box', { width: '0.11', height: '0.15', depth: '0.04', position: '-0.3 0.26 0.05', color: pal.accent });
      append(g, 'a-box', { width: '0.11', height: '0.15', depth: '0.04', position: '0.16 0.22 0.05', color: pal.accent });
      append(g, 'a-cylinder', { radius: '0.035', height: '0.3', position: '0.16 0.22 0.2', rotation: '90 0 0', color: pal.dark });
      append(g, 'a-box', { width: '0.06', height: '0.24', depth: '0.06', position: '0 -0.45 0', color: pal.dark });
    } else {
      append(g, 'a-cylinder', { radius: '0.38', height: '0.08', position: '0 -0.36 0', color: pal.dark });
      append(g, 'a-cylinder', { radius: '0.035', height: '0.44', position: '0 -0.13 0', color: pal.body });
      append(g, 'a-sphere', { radius: '0.11', position: '0 0.2 0', color: pal.accent });
      append(g, 'a-torus', { radius: '0.24', 'radius-tubular': '0.012', rotation: '90 0 0', position: '0 0.2 0', color: pal.body });
      append(g, 'a-torus', { radius: '0.37', 'radius-tubular': '0.012', rotation: '90 0 0', position: '0 0.2 0', color: pal.body });
      append(g, 'a-torus', { radius: '0.5', 'radius-tubular': '0.012', rotation: '90 0 0', position: '0 0.2 0', color: pal.body });
      append(g, 'a-sphere', { radius: '0.045', position: '0.24 0.2 0', color: '#7dd3fc' });
      append(g, 'a-sphere', { radius: '0.06', position: '0.26 0.2 0.26', color: '#93c5fd' });
      append(g, 'a-sphere', { radius: '0.07', position: '-0.5 0.2 0', color: '#f9a8d4' });
    }
  }

  function focusScene(index) {
    hotspots.forEach(function (ring, i) {
      var active = i === index;
      ring.setAttribute('material', 'color', active ? '#ffd166' : '#6ee7d8');
      ring.setAttribute('scale', active ? '1.25 1.25 1.25' : '1 1 1');
    });
    if (!sceneReady || !viewer) return;
    var cam = data.stops[index].camera;
    var pos = cam.x + ' ' + cam.y + ' ' + cam.z;
    if (prefs.reducedMotion) { viewer.removeAttribute('animation__focus'); viewer.setAttribute('position', pos); }
    else viewer.setAttribute('animation__focus', { property: 'position', to: pos, dur: 650, easing: 'easeInOutSine' });
  }

  function buildScene() {
    if (sceneReady) return;
    var scene = document.getElementById('exhibit');
    if (!scene || !window.AFRAME) {
      if (els.notice) els.notice.textContent = '3D view unavailable (A-Frame did not load). Use the stop buttons and transcript.';
      return;
    }
    viewer = document.getElementById('viewer');
    data.stops.forEach(function (stop, index) {
      buildArtifact(scene, stop);
      var ring = make('a-torus', {
        class: 'clickable hotspot',
        'data-stop-index': index,
        position: stop.hotspot.x + ' ' + stop.hotspot.y + ' ' + stop.hotspot.z,
        radius: '0.13',
        'radius-tubular': '0.026',
        'segments-tubular': '24',
        material: 'color: #6ee7d8; shader: flat; side: double;'
      });
      ring.addEventListener('click', function () { selectStop(index, 'hotspot'); });
      scene.appendChild(ring);
      hotspots.push(ring);
    });
    sceneReady = true;
    if (els.notice) els.notice.hidden = true;
    focusScene(current);
  }

  function renderNav() {
    els.nav.innerHTML = '';
    data.stops.forEach(function (stop, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = (index + 1) + '. ' + stop.name;
      btn.addEventListener('click', function () { selectStop(index, 'nav'); });
      els.nav.appendChild(btn);
    });
  }

  function toggleDetails(show) {
    els.details.hidden = !show;
    els.detailsBtn.setAttribute('aria-pressed', String(show));
    els.detailsBtn.textContent = show ? 'Hide details' : 'More details';
    if (show) announce('Extra details shown for ' + data.stops[current].name + '.');
  }

  function narrate() {
    stopSpeech();
    var stop = data.stops[current];
    var Utterance = window.SynthesisUtterance || window.SpeechSynthesisUtterance;
    if (!window.speechSynthesis || typeof Utterance !== 'function') {
      toggleDetails(true);
      announce('Speech is not available in this browser. Showing the transcript instead.');
      return;
    }
    var utter = new Utterance(core.describeStop(stop, current, data.stops.length));
    utter.rate = prefs.rate;
    utter.lang = 'en-US';
    utter.onend = function () { els.narrate.setAttribute('aria-pressed', 'false'); };
    utter.onerror = function () { els.narrate.setAttribute('aria-pressed', 'false'); };
    els.narrate.setAttribute('aria-pressed', 'true');
    announce('Narrating ' + stop.name + '.');
    window.speechSynthesis.speak(utter);
  }

  function selectStop(index, source) {
    stopSpeech();
    current = core.wrapIndex(index, data.stops.length);
    var stop = data.stops[current];
    els.heading.textContent = 'Stop ' + (current + 1) + ' of ' + data.stops.length + ': ' + stop.name + ' (' + stop.era + ')';
    els.narration.textContent = stop.narration;
    els.details.textContent = stop.transcript + ' Prompt: ' + stop.prompt;
    els.details.hidden = true;
    els.detailsBtn.setAttribute('aria-pressed', 'false');
    els.detailsBtn.textContent = 'More details';
    Array.prototype.forEach.call(els.nav.children, function (btn, i) {
      if (i === current) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    focusScene(current);
    if (source !== 'init') announce('Stop ' + (current + 1) + ' of ' + data.stops.length + ': ' + stop.name + '. Press Space to narrate or D for details.');
  }

  function runCommand(command) {
    if (!command) return;
    if (command.type === 'next') selectStop(current + 1, 'voice');
    else if (command.type === 'previous') selectStop(current - 1, 'voice');
    else if (command.type === 'goto') selectStop(command.index, 'voice');
    else if (command.type === 'repeat') narrate();
    else if (command.type === 'details') toggleDetails(true);
    else if (command.type === 'stop') {
      stopSpeech();
      announce('Narration stopped. Listening is off.');
    }
  }

  function setVoiceIdle() {
    voiceOn = false;
    if (els.voice) els.voice.setAttribute('aria-pressed', 'false');
  }

  function toggleVoice() {
    if (!recognition) return;
    if (voiceOn) {
      recognition.stop();
      setVoiceIdle();
      announce('Voice commands off.');
      return;
    }
    stopSpeech();
    try {
      recognition.start();
      voiceOn = true;
      els.voice.setAttribute('aria-pressed', 'true');
      announce('Listening for next, previous, repeat, details, or stop.');
    } catch (e) {
      setVoiceIdle();
      announce('Voice commands are not ready yet.');
    }
  }

  function setupVoice() {
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      els.voice.disabled = true;
      els.voice.title = 'Voice commands need a browser with Web Speech Recognition';
      els.voice.textContent = 'Voice unavailable';
      return;
    }
    recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = function (event) {
      var text = event.results[0][0].transcript;
      var command = core.parseCommand(text, data.stops.length);
      setVoiceIdle();
      if (!command) {
        announce('Heard ' + text + ' but no matching command. Try next, previous, repeat, details, or stop.');
        return;
      }
      runCommand(command);
    };
    recognition.onerror = function () {
      setVoiceIdle();
      announce('Voice command was not understood.');
    };
    recognition.onend = setVoiceIdle;
  }

  function onKey(event) {
    var target = event.target || {};
    var tag = String(target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    var key = event.key;
    if (key === 'ArrowRight') { event.preventDefault(); selectStop(current + 1, 'key'); }
    else if (key === 'ArrowLeft') { event.preventDefault(); selectStop(current - 1, 'key'); }
    else if (key === ' ' || key === 'Spacebar') {
      if (tag === 'button' || tag === 'a') return;
      event.preventDefault();
      narrate();
    } else if (key.toLowerCase() === 'd') toggleDetails(els.details.hidden);
    else if (key.toLowerCase() === 'h') els.contrast.click();
    else if (key.toLowerCase() === 'r') els.motion.click();
    else if (key.toLowerCase() === 'v') toggleVoice();
  }

  function onVisibilityChange() {
    if (!document.hidden) return;
    stopSpeech();
    if (recognition && voiceOn) recognition.stop();
    setVoiceIdle();
  }

  function init() {
    els.title.textContent = data.title;
    applyPrefs();
    renderNav();
    setupVoice();
    els.narrate.addEventListener('click', narrate);
    els.detailsBtn.addEventListener('click', function () { toggleDetails(els.details.hidden); });
    els.rate.addEventListener('input', function () {
      prefs.rate = core.normalizeRate(els.rate.value);
      savePrefs();
    });
    els.contrast.addEventListener('click', function () {
      prefs.highContrast = !prefs.highContrast;
      applyPrefs();
      savePrefs();
      announce('High contrast ' + (prefs.highContrast ? 'on' : 'off') + '.');
    });
    els.motion.addEventListener('click', function () {
      prefs.reducedMotion = !prefs.reducedMotion;
      applyPrefs();
      savePrefs();
      focusScene(current);
      announce('Reduced motion ' + (prefs.reducedMotion ? 'on' : 'off') + '.');
    });
    els.voice.addEventListener('click', toggleVoice);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibilityChange);
    selectStop(0, 'init');
    if (window.AFRAME) {
      var scene = document.getElementById('exhibit');
      if (scene && scene.hasLoaded) buildScene();
      else if (scene) scene.addEventListener('loaded', buildScene, { once: true });
      else buildScene();
    } else if (els.notice) {
      els.notice.textContent = '3D view unavailable (A-Frame did not load). Use the stop buttons and transcript.';
    }
  }

  init();
})();
