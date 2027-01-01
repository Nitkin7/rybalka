/* Location ambience from CC0 field recordings, with a quiet synth fallback.
   Fishing effects stay synthesized. Samples load only for the current place. */
(function () {
  const KEY = "tihaya-zavod-audio-v1";
  const DEFAULTS = { enabled: true, ambience: 0.28, sfx: 0.36 };
  const AUDIO_DIR = "";

  const PACKS = {
    astrakhan: {
      loops: [
        { file: "assets/audio/river-trickle.mp3", gain: 0.11 },
        { file: "assets/audio/reeds-breeze.mp3", gain: 0.78 },
        { file: "assets/audio/cicadas.mp3", gain: 0.64 },
        { file: "assets/audio/crickets.mp3", gain: 0.38 },
        { file: "assets/audio/frogs.mp3", gain: 0.36, swell: true }
      ],
      shots: [
        { file: "assets/audio/mosquito.mp3", weight: 0.15, gain: 0.55, panMove: true },
        { file: "assets/audio/fly.mp3", weight: 0.15, gain: 0.48, panMove: true },
        { file: "assets/audio/reed-rustle.mp3", weight: 0.16, gain: 0.70 },
        { file: "assets/audio/river-lap.mp3", weight: 0.14, gain: 0.26 },
        { file: "assets/audio/duck.mp3", weight: 0.13, gain: 0.38, distant: true },
        { file: "assets/audio/heron.mp3", weight: 0.12, gain: 0.34, distant: true },
        { file: "assets/audio/fish-splash.mp3", weight: 0.12, gain: 0.42 }
      ],
      shotWait: [2600, 6200]
    },
    akhtuba: {
      loops: [
        { file: "assets/audio/river-trickle.mp3", gain: 0.12 },
        { file: "assets/audio/willow-leaves.mp3", gain: 0.58 },
        { file: "assets/audio/reeds-breeze.mp3", gain: 0.42 },
        { file: "assets/audio/cicadas.mp3", gain: 0.52 },
        { file: "assets/audio/crickets.mp3", gain: 0.32 },
        { file: "assets/audio/frogs.mp3", gain: 0.26, swell: true }
      ],
      shots: [
        { file: "assets/audio/mosquito.mp3", weight: 0.13, gain: 0.50, panMove: true },
        { file: "assets/audio/fly.mp3", weight: 0.13, gain: 0.44, panMove: true },
        { file: "assets/audio/reed-rustle.mp3", weight: 0.13, gain: 0.58 },
        { file: "assets/audio/river-lap.mp3", weight: 0.12, gain: 0.24 },
        { file: "assets/audio/pier-creak.mp3", weight: 0.13, gain: 0.42 },
        { file: "assets/audio/duck.mp3", weight: 0.13, gain: 0.36, distant: true },
        { file: "assets/audio/heron.mp3", weight: 0.11, gain: 0.32, distant: true },
        { file: "assets/audio/fish-splash.mp3", weight: 0.10, gain: 0.38 }
      ],
      shotWait: [2800, 6800]
    },
    seliger: {
      loops: [
        { file: "assets/audio/river-trickle.mp3", gain: 0.045 },
        { file: "assets/audio/reeds-breeze.mp3", gain: 0.32 },
        { file: "assets/audio/forest-birds.mp3", gain: 0.88 },
        { file: "assets/audio/crickets.mp3", gain: 0.16 }
      ],
      shots: [
        { file: "assets/audio/fly.mp3", weight: 0.28, gain: 0.36, panMove: true },
        { file: "assets/audio/reed-rustle.mp3", weight: 0.28, gain: 0.42 },
        { file: "assets/audio/duck.mp3", weight: 0.22, gain: 0.28, distant: true },
        { file: "assets/audio/fish-splash.mp3", weight: 0.22, gain: 0.30 }
      ],
      shotWait: [3200, 7600]
    },
    ladoga: {
      loops: [
        { file: "assets/audio/lake-waves.mp3", gain: 0.70 },
        { file: "assets/audio/gulls-lake.mp3", gain: 0.30 }
      ],
      shots: [
        { file: "assets/audio/pier-creak.mp3", weight: 0.55, gain: 0.38 },
        { file: "assets/audio/fish-splash.mp3", weight: 0.45, gain: 0.26 }
      ],
      shotWait: [4200, 9000]
    },
    baikal: {
      loops: [
        { file: "assets/audio/pebble-laps.mp3", gain: 0.95 },
        { file: "assets/audio/lake-waves.mp3", gain: 0.34 },
        { file: "assets/audio/gulls-lake.mp3", gain: 0.16 }
      ],
      shots: [
        { file: "assets/audio/fish-splash.mp3", weight: 0.55, gain: 0.26 },
        { file: "assets/audio/pier-creak.mp3", weight: 0.45, gain: 0.28 }
      ],
      shotWait: [4000, 8800]
    }
  };

  const state = loadSettings();
  let ctx = null;
  let unlocked = false;
  let hidden = false;
  let master = null;
  let ambBus = null;
  let sfxBus = null;
  let noise = {};
  let currentLoc = "astrakhan";
  let scene = null;
  let fading = null;
  let shotTimer = 0;
  let reelTimer = 0;
  let creakTimer = 0;
  let fightSplashTimer = 0;
  let reelOn = false;
  let fightInfo = null;
  let lastUi = 0;
  let sceneToken = 0;
  let sampleMode = "idle";
  const buffers = {};

  function loadSettings() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      const data = JSON.parse(raw);
      return {
        enabled: data.enabled !== false,
        ambience: clamp(data.ambience, 0, 1, DEFAULTS.ambience),
        sfx: clamp(data.sfx, 0, 1, DEFAULTS.sfx)
      };
    } catch (err) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
  }

  function clamp(value, min, max, fallback) {
    const n = Number(value);
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function now() {
    return ctx ? ctx.currentTime : 0;
  }

  function makeNoise(seconds, kind) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === "brown") {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      } else if (kind === "pink") {
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
      } else {
        data[i] = white * 0.6;
      }
    }
    return buf;
  }

  function loopNoise(kind, dest, opts) {
    const src = ctx.createBufferSource();
    src.buffer = noise[kind];
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.type || "lowpass";
    filter.frequency.value = opts.freq || 800;
    filter.Q.value = opts.q || 0.7;
    const gain = ctx.createGain();
    gain.gain.value = opts.gain || 0.2;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    const nodes = [src, filter, gain];
    if (opts.lfo) {
      const osc = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.frequency.value = opts.lfo.rate;
      lfoGain.gain.value = opts.lfo.depth;
      osc.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.start();
      nodes.push(osc, lfoGain);
    }
    return { nodes: nodes, gain: gain, filter: filter, stop: function () {
      nodes.forEach((node) => { try { node.stop(); } catch (err) { /* already stopped */ } try { node.disconnect(); } catch (err2) { /* ignore */ } });
    } };
  }

  function envGain(peak, attack, hold, release) {
    const g = ctx.createGain();
    const t = now();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.setValueAtTime(Math.max(0.0002, peak), t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    return g;
  }

  function panner(pan) {
    if (!ctx.createStereoPanner) return null;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    return p;
  }

  function connectOut(node, dest, pan) {
    const p = panner(pan == null ? 0 : pan);
    if (p) {
      node.connect(p);
      p.connect(dest);
    } else {
      node.connect(dest);
    }
    return p;
  }

  function tone(opts) {
    if (!canPlay()) return;
    const osc = ctx.createOscillator();
    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(opts.freq, now());
    if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now() + (opts.dur || 0.2));
    const g = envGain(opts.gain || 0.08, opts.attack || 0.01, opts.hold || 0.04, opts.release || 0.12);
    osc.connect(g);
    connectOut(g, opts.dest || sfxBus, opts.pan);
    osc.start();
    osc.stop(now() + (opts.attack || 0.01) + (opts.hold || 0.04) + (opts.release || 0.12) + 0.02);
  }

  function noiseBurst(opts) {
    if (!canPlay()) return;
    const src = ctx.createBufferSource();
    src.buffer = noise[opts.kind || "white"];
    const filter = ctx.createBiquadFilter();
    filter.type = opts.type || "bandpass";
    filter.frequency.setValueAtTime(opts.freq || 900, now());
    if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now() + (opts.dur || 0.25));
    filter.Q.value = opts.q || 0.8;
    const g = envGain(opts.gain || 0.1, opts.attack || 0.005, opts.hold || 0.04, opts.release || 0.16);
    src.connect(filter);
    filter.connect(g);
    connectOut(g, opts.dest || sfxBus, opts.pan);
    src.start();
    src.stop(now() + (opts.dur || 0.28));
  }

  function canPlay() {
    return !!(ctx && unlocked && state.enabled && !hidden && ctx.state === "running");
  }

  function applyGains() {
    if (!master) return;
    const t = now();
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(state.enabled && !hidden ? 1 : 0.0001, t, 0.04);
    ambBus.gain.setTargetAtTime(state.ambience, t, 0.05);
    sfxBus.gain.setTargetAtTime(state.sfx, t, 0.05);
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    ambBus = ctx.createGain();
    sfxBus = ctx.createGain();
    ambBus.connect(master);
    sfxBus.connect(master);
    master.connect(ctx.destination);
    noise.white = makeNoise(2.4, "white");
    noise.pink = makeNoise(3.2, "pink");
    noise.brown = makeNoise(3.6, "brown");
    applyGains();
    return ctx;
  }

  function decode(arrayBuffer) {
    return new Promise(function (resolve, reject) {
      const ret = ctx.decodeAudioData(arrayBuffer, resolve, reject);
      if (ret && typeof ret.then === "function") ret.then(resolve, reject);
    });
  }

  function loadBuffer(file) {
    if (buffers[file]) return buffers[file];
    buffers[file] = fetch(AUDIO_DIR + file).then(function (res) {
      if (!res.ok) throw new Error(file);
      return res.arrayBuffer();
    }).then(decode).then(function (buffer) {
      buffers[file] = buffer;
      return buffer;
    }).catch(function (err) {
      delete buffers[file];
      throw err;
    });
    return buffers[file];
  }

  function packFiles(id) {
    const pack = PACKS[id] || PACKS.astrakhan;
    const files = [];
    pack.loops.forEach(function (loop) { if (files.indexOf(loop.file) < 0) files.push(loop.file); });
    pack.shots.forEach(function (shot) { if (files.indexOf(shot.file) < 0) files.push(shot.file); });
    return files;
  }

  function loadPack(id) {
    return Promise.all(packFiles(id).map(loadBuffer)).then(function () { return true; });
  }

  function unlock() {
    const audio = ensureContext();
    if (!audio) return Promise.resolve(false);
    const start = function () {
      unlocked = true;
      applyGains();
      if (state.enabled && !hidden) startScene(currentLoc, true);
      return true;
    };
    if (audio.state === "running") return Promise.resolve(start());
    return audio.resume().then(start).catch(function () { return false; });
  }

  function stopScene(target) {
    if (!target) return;
    target.stopped = true;
    if (target.timers) target.timers.forEach(function (timer) { clearTimeout(timer); });
    target.layers.forEach((layer) => layer.stop());
    try { target.gain.disconnect(); } catch (err) { /* ignore */ }
  }

  function fadeGain(node, value, seconds) {
    const t = now();
    node.gain.cancelScheduledValues(t);
    node.gain.setValueAtTime(Math.max(0.0001, node.gain.value), t);
    node.gain.linearRampToValueAtTime(Math.max(0.0001, value), t + seconds);
  }

  function startLoop(buffer, dest, gainValue) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(gain);
    gain.connect(dest);
    src.start();
    return {
      gain: gain,
      stop: function () {
        try { src.stop(); } catch (err) { /* already stopped */ }
        try { src.disconnect(); } catch (err2) { /* ignore */ }
        try { gain.disconnect(); } catch (err3) { /* ignore */ }
      }
    };
  }

  function scheduleFrogSwell(sceneRef, layer, base) {
    const quiet = function () {
      if (sceneRef.stopped) return;
      const t = now();
      layer.gain.gain.cancelScheduledValues(t);
      layer.gain.gain.setTargetAtTime(base, t, 0.6);
      const timer = setTimeout(loud, rand(5000, 11000));
      sceneRef.timers.push(timer);
    };
    const loud = function () {
      if (sceneRef.stopped) return;
      const t = now();
      layer.gain.gain.cancelScheduledValues(t);
      layer.gain.gain.setTargetAtTime(Math.min(1, base * 2.6), t, 0.9);
      const timer = setTimeout(quiet, rand(3200, 6200));
      sceneRef.timers.push(timer);
    };
    quiet();
  }

  function buildRecordedScene(id) {
    const pack = PACKS[id] || PACKS.astrakhan;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(ambBus);
    const layers = [];
    const timers = [];
    const sceneRef = { id: id, gain: gain, layers: layers, timers: timers, mode: "recorded", stopped: false };
    pack.loops.forEach(function (loop) {
      const buffer = buffers[loop.file];
      if (!buffer || typeof buffer.then === "function") return;
      const layer = startLoop(buffer, gain, loop.gain);
      layers.push(layer);
      if (loop.swell) scheduleFrogSwell(sceneRef, layer, loop.gain);
    });
    return sceneRef;
  }

  function droplet(dest) {
    if (!canPlay()) return;
    noiseBurst({
      kind: "white",
      type: "bandpass",
      freq: 1800 + Math.random() * 1600,
      freqEnd: 900 + Math.random() * 700,
      q: 1.4,
      gain: 0.018 + Math.random() * 0.012,
      attack: 0.004,
      hold: 0.012,
      release: 0.05 + Math.random() * 0.04,
      dur: 0.09,
      dest: dest,
      pan: rand(-0.45, 0.45)
    });
  }

  function scheduleDroplets(sceneRef) {
    const tick = function () {
      if (sceneRef.stopped || !canPlay()) return;
      droplet(sceneRef.gain);
      if (Math.random() < 0.45) droplet(sceneRef.gain);
      const timer = setTimeout(tick, rand(180, 640));
      sceneRef.timers.push(timer);
    };
    tick();
  }

  function buildFallbackScene(id) {
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(ambBus);
    const layers = [];
    const timers = [];
    const sceneRef = { id: id, gain: gain, layers: layers, timers: timers, mode: "synth", stopped: false };
    const add = (kind, opts) => layers.push(loopNoise(kind, gain, opts));
    if (id === "ladoga") {
      add("pink", { type: "bandpass", freq: 620, q: 0.55, gain: 0.11, lfo: { rate: 0.18, depth: 0.035 } });
      add("white", { type: "highpass", freq: 1400, gain: 0.028, lfo: { rate: 0.27, depth: 0.012 } });
    } else if (id === "baikal") {
      add("pink", { type: "bandpass", freq: 900, q: 0.6, gain: 0.08, lfo: { rate: 0.22, depth: 0.03 } });
      add("white", { type: "bandpass", freq: 1800, q: 0.7, gain: 0.03, lfo: { rate: 0.31, depth: 0.012 } });
    } else if (id === "seliger") {
      add("pink", { type: "bandpass", freq: 1600, q: 0.7, gain: 0.035 });
      add("white", { type: "highpass", freq: 2800, gain: 0.008 });
    } else {
      add("pink", { type: "bandpass", freq: 1700, q: 0.8, gain: 0.028 });
      add("white", { type: "highpass", freq: 3200, gain: 0.01 });
      scheduleDroplets(sceneRef);
    }
    return sceneRef;
  }

  function buffersReady(id) {
    return packFiles(id).every(function (file) {
      return buffers[file] && typeof buffers[file].then !== "function";
    });
  }

  function adoptScene(next, immediate) {
    const prev = scene;
    scene = next;
    sampleMode = next.mode;
    const fade = immediate ? 0.35 : 1.35;
    fadeGain(next.gain, 1, fade);
    if (prev) {
      fading = prev;
      fadeGain(prev.gain, 0.0001, fade);
      setTimeout(function () {
        if (fading === prev) {
          stopScene(prev);
          fading = null;
        }
      }, Math.round(fade * 1000) + 40);
    }
    scheduleShot();
  }

  function startScene(id, immediate) {
    if (!ctx || !unlocked) {
      currentLoc = id;
      return;
    }
    if (scene && scene.id === id && !fading && scene.mode === "recorded") return;
    currentLoc = id;
    const token = ++sceneToken;
    sampleMode = "loading";
    loadPack(id).then(function () {
      if (token !== sceneToken || !unlocked || !state.enabled || hidden) return;
      if (!buffersReady(id)) throw new Error("samples");
      adoptScene(buildRecordedScene(id), immediate || !scene);
    }).catch(function () {
      if (token !== sceneToken || !unlocked) return;
      adoptScene(buildFallbackScene(id), immediate || !scene);
    });
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function scheduleShot() {
    clearTimeout(shotTimer);
    if (!canPlay() || !scene) return;
    const pack = PACKS[currentLoc] || PACKS.astrakhan;
    const wait = scene.mode === "recorded" ? rand(pack.shotWait[0], pack.shotWait[1]) : rand(2200, 6400);
    shotTimer = setTimeout(function () {
      playAmbientShot(currentLoc);
      scheduleShot();
    }, wait);
  }

  function playBufferShot(shot) {
    const buffer = buffers[shot.file];
    if (!buffer || typeof buffer.then === "function" || !canPlay()) return false;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    const peak = shot.gain || 0.14;
    gain.gain.value = peak;
    let node = gain;
    src.connect(gain);
    if (shot.distant) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2400;
      gain.connect(filter);
      node = filter;
    }
    const panStart = shot.panMove ? (Math.random() < 0.5 ? -0.9 : 0.9) : rand(-0.7, 0.7);
    const pan = connectOut(node, scene ? scene.gain : ambBus, panStart);
    if (shot.panMove && pan) {
      const t = now();
      pan.pan.setValueAtTime(panStart, t);
      pan.pan.linearRampToValueAtTime(-panStart, t + Math.max(0.4, buffer.duration));
    }
    src.start();
    src.onended = function () {
      try { src.disconnect(); } catch (err) { /* ignore */ }
    };
    return true;
  }

  function pickShot(shots) {
    let total = 0;
    shots.forEach(function (shot) { total += shot.weight; });
    let roll = Math.random() * total;
    for (let i = 0; i < shots.length; i++) {
      roll -= shots[i].weight;
      if (roll <= 0) return shots[i];
    }
    return shots[shots.length - 1];
  }

  function playAmbientShot(id) {
    if (!canPlay()) return;
    if (scene && scene.mode === "recorded") {
      const pack = PACKS[id] || PACKS.astrakhan;
      playBufferShot(pickShot(pack.shots));
      return;
    }
    const pan = rand(-0.75, 0.75);
    const roll = Math.random();
    if (id === "ladoga") {
      if (roll < 0.45) gull(pan);
      else if (roll < 0.75) windGust(pan, 0.045);
      else pierCreak(pan);
      return;
    }
    if (id === "baikal") {
      if (roll < 0.4) gull(pan);
      else if (roll < 0.75) windGust(pan, 0.04);
      else pebbleWave(pan);
      return;
    }
    if (id === "seliger") {
      if (roll < 0.5) forestBird(pan);
      else if (roll < 0.72) flyBuzz(pan);
      else if (roll < 0.9) reedRustle(pan, 0.04);
      else duckCall(pan);
      return;
    }
    if (roll < 0.24) frog(pan);
    else if (roll < 0.46) cricket(pan);
    else if (roll < 0.62) mosquito(pan);
    else if (roll < 0.78) reedRustle(pan, id === "akhtuba" ? 0.05 : 0.045);
    else if (roll < 0.9) heronOrDuck(pan);
    else flyBuzz(pan);
  }

  function frog(pan) {
    tone({ freq: 180, freqEnd: 140, dur: 0.18, gain: 0.045, attack: 0.02, hold: 0.05, release: 0.12, dest: ambBus, pan: pan, type: "triangle" });
    setTimeout(function () {
      tone({ freq: 168, freqEnd: 130, dur: 0.16, gain: 0.035, attack: 0.02, hold: 0.04, release: 0.1, dest: ambBus, pan: pan, type: "triangle" });
    }, 180);
  }

  function cricket(pan) {
    for (let i = 0; i < 5; i++) {
      setTimeout(function () {
        tone({ freq: 4200 + Math.random() * 400, gain: 0.018, attack: 0.004, hold: 0.018, release: 0.03, dest: ambBus, pan: pan });
      }, i * 55);
    }
  }

  function mosquito(pan) {
    if (!canPlay()) return;
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 520 + Math.random() * 80;
    vib.frequency.value = 18;
    vibGain.gain.value = 28;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 700;
    const g = envGain(0.02, 0.08, 0.35, 0.18);
    osc.connect(filter);
    filter.connect(g);
    const p = connectOut(g, ambBus, pan);
    if (p) {
      p.pan.setValueAtTime(pan, now());
      p.pan.linearRampToValueAtTime(-pan, now() + 0.7);
    }
    osc.start();
    vib.start();
    osc.stop(now() + 0.7);
    vib.stop(now() + 0.7);
  }

  function flyBuzz(pan) {
    tone({ freq: 240, freqEnd: 210, gain: 0.016, attack: 0.05, hold: 0.22, release: 0.16, dest: ambBus, pan: pan, type: "sawtooth" });
  }

  function reedRustle(pan, gain) {
    noiseBurst({ kind: "pink", type: "bandpass", freq: 1800, freqEnd: 1200, q: 0.7, gain: gain, attack: 0.04, hold: 0.18, release: 0.28, dur: 0.55, dest: ambBus, pan: pan });
  }

  function forestBird(pan) {
    const base = 1800 + Math.random() * 900;
    tone({ freq: base, freqEnd: base * 1.25, gain: 0.03, attack: 0.01, hold: 0.05, release: 0.08, dest: ambBus, pan: pan });
    setTimeout(function () {
      tone({ freq: base * 1.1, freqEnd: base * 0.9, gain: 0.024, attack: 0.01, hold: 0.04, release: 0.08, dest: ambBus, pan: pan });
    }, 140);
  }

  function duckCall(pan) {
    tone({ freq: 420, freqEnd: 280, gain: 0.03, attack: 0.02, hold: 0.08, release: 0.12, dest: ambBus, pan: pan, type: "triangle" });
  }

  function heronOrDuck(pan) {
    if (Math.random() < 0.5) duckCall(pan);
    else tone({ freq: 310, freqEnd: 240, gain: 0.028, attack: 0.03, hold: 0.1, release: 0.16, dest: ambBus, pan: pan, type: "sine" });
  }

  function gull(pan) {
    tone({ freq: 980, freqEnd: 620, gain: 0.035, attack: 0.02, hold: 0.12, release: 0.18, dest: ambBus, pan: pan, type: "triangle" });
    setTimeout(function () {
      tone({ freq: 860, freqEnd: 540, gain: 0.028, attack: 0.02, hold: 0.1, release: 0.16, dest: ambBus, pan: pan, type: "triangle" });
    }, 220);
  }

  function windGust(pan, gain) {
    noiseBurst({ kind: "pink", type: "bandpass", freq: 700, freqEnd: 420, q: 0.5, gain: gain, attack: 0.12, hold: 0.4, release: 0.45, dur: 1.05, dest: ambBus, pan: pan });
  }

  function pierCreak(pan) {
    tone({ freq: 140, freqEnd: 90, gain: 0.03, attack: 0.04, hold: 0.12, release: 0.22, dest: ambBus, pan: pan, type: "sawtooth" });
    noiseBurst({ kind: "brown", type: "lowpass", freq: 300, gain: 0.04, attack: 0.03, hold: 0.08, release: 0.18, dur: 0.32, dest: ambBus, pan: pan });
  }

  function pebbleWave(pan) {
    noiseBurst({ kind: "white", type: "bandpass", freq: 1600, freqEnd: 700, q: 0.6, gain: 0.04, attack: 0.01, hold: 0.06, release: 0.22, dur: 0.34, dest: ambBus, pan: pan });
  }

  function play(name) {
    if (!canPlay()) return;
    if (name === "ui") {
      const t = Date.now();
      if (t - lastUi < 40) return;
      lastUi = t;
      tone({ freq: 740, gain: 0.03, attack: 0.004, hold: 0.015, release: 0.05 });
      return;
    }
    if (name === "cast") {
      noiseBurst({ kind: "white", type: "bandpass", freq: 900, freqEnd: 2400, q: 0.7, gain: 0.08, attack: 0.02, hold: 0.08, release: 0.16, dur: 0.3 });
      tone({ freq: 1400, freqEnd: 700, gain: 0.02, attack: 0.02, hold: 0.08, release: 0.12, type: "triangle" });
      return;
    }
    if (name === "splash" || name === "release") {
      noiseBurst({ kind: "white", type: "lowpass", freq: 1800, freqEnd: 400, gain: 0.12, attack: 0.004, hold: 0.04, release: 0.22, dur: 0.3 });
      tone({ freq: 220, freqEnd: 90, gain: 0.05, attack: 0.005, hold: 0.03, release: 0.14 });
      return;
    }
    if (name === "bite") {
      tone({ freq: 520, freqEnd: 380, gain: 0.05, attack: 0.005, hold: 0.03, release: 0.08 });
      setTimeout(function () {
        noiseBurst({ kind: "white", type: "bandpass", freq: 1200, gain: 0.05, attack: 0.004, hold: 0.02, release: 0.08, dur: 0.12 });
      }, 70);
      return;
    }
    if (name === "snap") {
      noiseBurst({ kind: "white", type: "highpass", freq: 1800, gain: 0.12, attack: 0.002, hold: 0.02, release: 0.1, dur: 0.14 });
      tone({ freq: 680, freqEnd: 140, gain: 0.06, attack: 0.004, hold: 0.03, release: 0.16, type: "triangle" });
      return;
    }
    if (name === "catch") {
      tone({ freq: 392, gain: 0.05, attack: 0.01, hold: 0.08, release: 0.12 });
      setTimeout(function () { tone({ freq: 523, gain: 0.05, attack: 0.01, hold: 0.1, release: 0.16 }); }, 120);
      setTimeout(function () { tone({ freq: 659, gain: 0.045, attack: 0.01, hold: 0.12, release: 0.2 }); }, 250);
      return;
    }
    if (name === "coins") {
      [980, 1240, 860].forEach(function (freq, i) {
        setTimeout(function () {
          tone({ freq: freq, gain: 0.04, attack: 0.003, hold: 0.03, release: 0.1, type: "triangle" });
        }, i * 70);
      });
      return;
    }
    if (name === "fish") {
      noiseBurst({ kind: "white", type: "bandpass", freq: 900, freqEnd: 400, gain: 0.08, attack: 0.004, hold: 0.04, release: 0.16, dur: 0.24, pan: rand(-0.4, 0.4) });
    }
  }

  function clickReel() {
    if (!canPlay() || !reelOn) return;
    tone({ freq: 1600 + Math.random() * 300, gain: 0.028, attack: 0.002, hold: 0.008, release: 0.03, type: "square" });
    reelTimer = setTimeout(clickReel, 70 + Math.random() * 28);
  }

  function setReel(on) {
    reelOn = !!on;
    clearTimeout(reelTimer);
    if (reelOn) clickReel();
  }

  function creakOnce() {
    if (!canPlay() || !fightInfo) return;
    const over = fightInfo.tension - fightInfo.zoneEnd;
    if (over > 0) {
      const amount = Math.min(1, over / 28);
      tone({ freq: 180 + amount * 40, freqEnd: 120, gain: 0.02 + amount * 0.04, attack: 0.02, hold: 0.06, release: 0.12, type: "sawtooth" });
    }
    creakTimer = setTimeout(creakOnce, 280 + Math.random() * 220);
  }

  function splashLoop() {
    if (!fightInfo) return;
    if (canPlay() && Math.random() < 0.55) play("fish");
    fightSplashTimer = setTimeout(splashLoop, 1400 + Math.random() * 1800);
  }

  function setFight(info) {
    const starting = !fightInfo && !!info;
    const ending = !!fightInfo && !info;
    fightInfo = info;
    if (ending) {
      clearTimeout(creakTimer);
      clearTimeout(fightSplashTimer);
      setReel(false);
    } else if (starting) {
      creakOnce();
      splashLoop();
    }
  }

  function setLocation(id) {
    const next = id || "astrakhan";
    if (next === currentLoc && scene) return;
    currentLoc = next;
    if (unlocked && state.enabled && !hidden) startScene(next, false);
  }

  function setEnabled(on) {
    state.enabled = !!on;
    saveSettings();
    applyGains();
    if (!state.enabled) {
      clearTimeout(shotTimer);
      setReel(false);
    } else if (unlocked && !hidden) {
      unlock();
    }
  }

  function setAmbience(value) {
    state.ambience = clamp(value, 0, 1, state.ambience);
    saveSettings();
    applyGains();
  }

  function setSfx(value) {
    state.sfx = clamp(value, 0, 1, state.sfx);
    saveSettings();
    applyGains();
  }

  function onHide() {
    hidden = true;
    clearTimeout(shotTimer);
    clearTimeout(reelTimer);
    applyGains();
    if (ctx && ctx.state === "running") ctx.suspend().catch(function () {});
  }

  function onShow() {
    hidden = false;
    if (!unlocked || !state.enabled) return;
    unlock().then(function () {
      applyGains();
      if (!scene) startScene(currentLoc, true);
      else scheduleShot();
      if (reelOn) clickReel();
    });
  }

  function bindUnlock() {
    const once = function () {
      unlock();
    };
    ["pointerdown", "touchstart", "keydown", "click"].forEach(function (type) {
      document.addEventListener(type, once, { capture: true, passive: true });
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) onHide();
    else onShow();
  });
  window.addEventListener("pagehide", onHide);
  window.addEventListener("pageshow", onShow);

  bindUnlock();

  window.ZavodAudio = {
    unlock: unlock,
    play: play,
    setLocation: setLocation,
    setReel: setReel,
    setFight: setFight,
    setEnabled: setEnabled,
    setAmbience: setAmbience,
    setSfx: setSfx,
    isEnabled: function () { return state.enabled; },
    getSettings: function () { return { enabled: state.enabled, ambience: state.ambience, sfx: state.sfx }; },
    packs: PACKS,
    status: function () {
      return {
        unlocked: unlocked,
        enabled: state.enabled,
        hidden: hidden,
        context: ctx ? ctx.state : "none",
        location: currentLoc,
        scene: scene ? scene.id : null,
        samples: sampleMode,
        ambience: state.ambience,
        sfx: state.sfx
      };
    }
  };
})();
