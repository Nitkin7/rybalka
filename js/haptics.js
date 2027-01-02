/* Subtle vibration on bite, hook, fight jerks, lost fish, and catch.
   Android uses navigator.vibrate. iPhone Safari uses a hidden switch tick. */
(function () {
  const KEY = "tihaya-zavod-haptics-v1";
  const PATTERNS = {
    bite: [40, 60, 40],
    biteBig: [70, 50, 80],
    hook: [60],
    fight: [16],
    lost: [200],
    catch: [30, 50, 30, 50, 80]
  };

  let userActive = false;
  let iosLabel = null;
  let iosInput = null;
  let iosTimers = [];
  let lastFightAt = 0;

  function canVibrate() {
    try {
      return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    } catch (err) {
      return false;
    }
  }

  function isTouchDevice() {
    try {
      if ((navigator.maxTouchPoints || 0) > 0) return true;
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    } catch (err) { /* ignore */ }
    return false;
  }

  function iosLike() {
    const ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua)) return true;
    return navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1;
  }

  function switchAppearanceSupported() {
    if (!document.documentElement) return false;
    let probe = null;
    try {
      probe = document.createElement("input");
      probe.type = "checkbox";
      probe.setAttribute("switch", "");
      probe.setAttribute("tabindex", "-1");
      probe.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
      document.documentElement.appendChild(probe);
      const style = window.getComputedStyle(probe);
      const appearance = style.appearance || style.webkitAppearance || "";
      return appearance === "switch";
    } catch (err) {
      return false;
    } finally {
      if (probe && probe.parentNode) probe.parentNode.removeChild(probe);
    }
  }

  function iosSwitchAvailable() {
    if (canVibrate()) return false;
    return switchAppearanceSupported() || iosLike();
  }

  function available() {
    return canVibrate() || iosSwitchAvailable();
  }

  function loadEnabled() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw == null) return isTouchDevice();
      const data = JSON.parse(raw);
      if (typeof data === "boolean") return data;
      return data.enabled !== false;
    } catch (err) {
      return isTouchDevice();
    }
  }

  let enabled = loadEnabled();

  function saveEnabled() {
    try { localStorage.setItem(KEY, JSON.stringify({ enabled: enabled })); } catch (err) { /* ignore */ }
  }

  function markActive() {
    userActive = true;
  }

  function ensureIosSwitch() {
    if (iosLabel || !document.body) return;
    const wrap = document.createElement("div");
    wrap.className = "haptic-switch";
    wrap.setAttribute("aria-hidden", "true");
    iosInput = document.createElement("input");
    iosInput.type = "checkbox";
    iosInput.setAttribute("switch", "");
    iosInput.id = "haptic-ios-switch";
    iosInput.tabIndex = -1;
    iosInput.setAttribute("aria-hidden", "true");
    iosLabel = document.createElement("label");
    iosLabel.setAttribute("for", "haptic-ios-switch");
    iosLabel.appendChild(iosInput);
    wrap.appendChild(iosLabel);
    document.body.appendChild(wrap);
  }

  function iosTick() {
    if (!userActive) return;
    ensureIosSwitch();
    if (!iosLabel) return;
    const prev = document.activeElement;
    const x = window.scrollX;
    const y = window.scrollY;
    try { iosLabel.click(); } catch (err) { return; }
    const now = document.activeElement;
    if (now && now !== prev) {
      try { now.blur(); } catch (err) { /* ignore */ }
      if (prev && typeof prev.focus === "function") {
        try { prev.focus({ preventScroll: true }); } catch (err) {
          try { prev.focus(); } catch (err2) { /* ignore */ }
        }
      }
    }
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y);
  }

  function clearIosTimers() {
    iosTimers.forEach(function (id) { clearTimeout(id); });
    iosTimers = [];
  }

  function playIos(pattern) {
    clearIosTimers();
    let at = 0;
    for (let i = 0; i < pattern.length; i++) {
      if (i % 2 === 0) {
        const delay = at;
        iosTimers.push(setTimeout(iosTick, delay));
      }
      at += pattern[i];
    }
  }

  function play(pattern) {
    if (!enabled || !userActive || !pattern || !pattern.length) return false;
    if (canVibrate()) {
      try { return navigator.vibrate(pattern) !== false; } catch (err) { return false; }
    }
    if (iosSwitchAvailable()) {
      playIos(pattern);
      return true;
    }
    return false;
  }

  function isBigFish(fish) {
    if (!fish) return false;
    const top = fish.weight && fish.weight[1] ? fish.weight[1] : 0;
    return (fish.fight || 0) >= 1.3 || top >= 2.5 || (fish.rarity || 0) >= 4;
  }

  function bite(fish) {
    play(isBigFish(fish) ? PATTERNS.biteBig : PATTERNS.bite);
  }

  function hook() {
    play(PATTERNS.hook);
  }

  function fightTick() {
    const now = Date.now();
    if (now - lastFightAt < 520) return;
    lastFightAt = now;
    play(PATTERNS.fight);
  }

  function lost() {
    play(PATTERNS.lost);
  }

  function caught() {
    play(PATTERNS.catch);
  }

  function setEnabled(on) {
    enabled = !!on;
    saveEnabled();
    if (!enabled) {
      clearIosTimers();
      if (canVibrate()) {
        try { navigator.vibrate(0); } catch (err) { /* ignore */ }
      }
    }
  }

  function bindUnlock() {
    const once = function () { markActive(); };
    ["pointerdown", "touchstart", "keydown"].forEach(function (type) {
      document.addEventListener(type, once, { capture: true, passive: true });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (iosSwitchAvailable()) ensureIosSwitch();
    });
  } else if (iosSwitchAvailable()) {
    ensureIosSwitch();
  }
  bindUnlock();

  window.ZavodHaptics = {
    available: available,
    isEnabled: function () { return enabled; },
    setEnabled: setEnabled,
    bite: bite,
    hook: hook,
    fightTick: fightTick,
    lost: lost,
    caught: caught,
    patterns: PATTERNS,
    isBigFish: isBigFish,
    status: function () {
      return {
        available: available(),
        enabled: enabled,
        vibrate: canVibrate(),
        iosSwitch: iosSwitchAvailable(),
        userActive: userActive,
        touch: isTouchDevice()
      };
    }
  };
})();
