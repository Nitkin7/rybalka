/* Procedural fishing ambience and effects. No recorded samples. */
(function () {
  const KEY = "tihaya-zavod-audio-v1";
  const DEFAULTS = { enabled: true, ambience: 0.28, sfx: 0.36 };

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
    target.layers.forEach((layer) => layer.stop());
    try { target.gain.disconnect(); } catch (err) { /* ignore */ }
  }

  function fadeGain(node, value, seconds) {
    const t = now();
    node.gain.cancelScheduledValues(t);
    node.gain.setValueAtTime(Math.max(0.0001, node.gain.value), t);
    node.gain.linearRampToValueAtTime(Math.max(0.0001, value), t + seconds);
  }

  function buildScene(id) {
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(ambBus);
    const layers = [];
    const add = (kind, opts) => layers.push(loopNoise(kind, gain, opts));
    if (id === "ladoga") {
      add("brown", { type: "lowpass", freq: 520, gain: 0.34, lfo: { rate: 0.11, depth: 0.12 } });
      add("pink", { type: "bandpass", freq: 780, q: 0.6, gain: 0.16, lfo: { rate: 0.07, depth: 0.06 } });
      add("white", { type: "highpass", freq: 1800, gain: 0.035, lfo: { rate: 0.19, depth: 0.02 } });
    } else if (id === "baikal") {
      add("brown", { type: "lowpass", freq: 640, gain: 0.28, lfo: { rate: 0.16, depth: 0.1 } });
      add("white", { type: "bandpass", freq: 1400, q: 0.5, gain: 0.07, lfo: { rate: 0.23, depth: 0.03 } });
      add("pink", { type: "highpass", freq: 900, gain: 0.05, lfo: { rate: 0.09, depth: 0.025 } });
    } else if (id === "seliger") {
      add("brown", { type: "lowpass", freq: 380, gain: 0.22, lfo: { rate: 0.06, depth: 0.06 } });
      add("pink", { type: "bandpass", freq: 1100, q: 0.5, gain: 0.07, lfo: { rate: 0.13, depth: 0.03 } });
      add("white", { type: "highpass", freq: 2400, gain: 0.018 });
    } else if (id === "akhtuba") {
      add("brown", { type: "lowpass", freq: 420, gain: 0.26, lfo: { rate: 0.08, depth: 0.07 } });
      add("pink", { type: "bandpass", freq: 1500, q: 0.55, gain: 0.09, lfo: { rate: 0.17, depth: 0.04 } });
      add("white", { type: "highpass", freq: 2800, gain: 0.02, lfo: { rate: 0.21, depth: 0.012 } });
    } else {
      add("brown", { type: "lowpass", freq: 400, gain: 0.24, lfo: { rate: 0.07, depth: 0.065 } });
      add("pink", { type: "bandpass", freq: 1350, q: 0.5, gain: 0.08, lfo: { rate: 0.15, depth: 0.035 } });
      add("white", { type: "highpass", freq: 2600, gain: 0.018, lfo: { rate: 0.18, depth: 0.01 } });
    }
    return { id: id, gain: gain, layers: layers };
  }

  function startScene(id, immediate) {
    if (!ctx || !unlocked) {
      currentLoc = id;
      return;
    }
    if (scene && scene.id === id && !fading) return;
    const next = buildScene(id);
    const prev = scene;
    scene = next;
    currentLoc = id;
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

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function scheduleShot() {
    clearTimeout(shotTimer);
    if (!canPlay() || !scene) return;
    const wait = currentLoc === "ladoga" || currentLoc === "baikal" ? rand(2800, 7200) : rand(2200, 6400);
    shotTimer = setTimeout(function () {
      playAmbientShot(currentLoc);
      scheduleShot();
    }, wait);
  }

  function playAmbientShot(id) {
    if (!canPlay()) return;
    const pan = rand(-0.75, 0.75);
    const roll = Math.random();
    if (id === "ladoga") {
      if (roll < 0.38) gull(pan);
      else if (roll < 0.62) windGust(pan, 0.07);
      else if (roll < 0.84) pierCreak(pan);
      else waveSlap(pan, 0.12);
      return;
    }
    if (id === "baikal") {
      if (roll < 0.34) gull(pan);
      else if (roll < 0.7) windGust(pan, 0.08);
      else pebbleWave(pan);
      return;
    }
    if (id === "seliger") {
      if (roll < 0.42) forestBird(pan);
      else if (roll < 0.62) flyBuzz(pan);
      else if (roll < 0.84) reedRustle(pan, 0.05);
      else duckCall(pan);
      return;
    }
    if (roll < 0.22) frog(pan);
    else if (roll < 0.42) cricket(pan);
    else if (roll < 0.58) mosquito(pan);
    else if (roll < 0.74) reedRustle(pan, id === "akhtuba" ? 0.07 : 0.055);
    else if (roll < 0.88) heronOrDuck(pan);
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
    connectOut(g, ambBus, pan);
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

  function waveSlap(pan, gain) {
    noiseBurst({ kind: "brown", type: "lowpass", freq: 700, freqEnd: 280, gain: gain, attack: 0.02, hold: 0.08, release: 0.28, dur: 0.42, dest: ambBus, pan: pan });
  }

  function pebbleWave(pan) {
    noiseBurst({ kind: "white", type: "bandpass", freq: 1600, freqEnd: 700, q: 0.6, gain: 0.05, attack: 0.01, hold: 0.06, release: 0.22, dur: 0.34, dest: ambBus, pan: pan });
    waveSlap(pan, 0.08);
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
    status: function () {
      return {
        unlocked: unlocked,
        enabled: state.enabled,
        hidden: hidden,
        context: ctx ? ctx.state : "none",
        location: currentLoc,
        scene: scene ? scene.id : null,
        ambience: state.ambience,
        sfx: state.sfx
      };
    }
  };
})();
