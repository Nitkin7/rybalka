(function () {
  const D = window.ZAVOD_DATA;
  const Scene = window.ZavodScene;
  const $ = (id) => document.getElementById(id);

  const fishById = Object.fromEntries(D.fish.map((f) => [f.id, f]));
  const baitById = Object.fromEntries(D.baits.map((b) => [b.id, b]));
  const locById = Object.fromEntries(D.locations.map((l) => [l.id, l]));
  const catalogs = {
    rods: D.rods,
    reels: D.reels,
    lines: D.lines,
    floats: D.floats,
    hooks: D.hooks,
    baits: D.baits
  };
  const byId = {
    rods: Object.fromEntries(D.rods.map((x) => [x.id, x])),
    reels: Object.fromEntries(D.reels.map((x) => [x.id, x])),
    lines: Object.fromEntries(D.lines.map((x) => [x.id, x])),
    floats: Object.fromEntries(D.floats.map((x) => [x.id, x])),
    hooks: Object.fromEntries(D.hooks.map((x) => [x.id, x])),
    baits: baitById
  };
  const shopTabs = [
    { id: "rods", label: "Удочки" },
    { id: "reels", label: "Катушки" },
    { id: "lines", label: "Леска" },
    { id: "floats", label: "Поплавки" },
    { id: "hooks", label: "Крючки" },
    { id: "baits", label: "Наживка" }
  ];

  const els = {
    coins: $("coins-label"),
    diamonds: $("diamonds-label"),
    xp: $("xp-label"),
    level: $("level-label"),
    locBtn: $("btn-location"),
    baitBtn: $("btn-bait"),
    baitHint: $("bait-hint"),
    rod: $("rod-label"),
    stock: $("stock-label"),
    depth: $("depth-label"),
    cast: $("btn-cast"),
    hook: $("btn-hook"),
    reel: $("btn-reel"),
    fight: $("fight-panel"),
    status: $("status-banner"),
    scene: $("scene-root"),
    river: $("river"),
    modal: $("modal"),
    modalCard: document.querySelector(".modal-card"),
    modalTitle: $("modal-title"),
    modalToolbar: $("modal-toolbar"),
    modalBody: $("modal-body"),
    modalActions: $("modal-actions"),
    tensionFill: $("tension-fill"),
    tensionNeedle: $("tension-needle"),
    safe: $("safe-zone"),
    tensionText: $("tension-text"),
    progressFill: $("progress-fill"),
    progressText: $("progress-text"),
    rotate: $("rotate-hint"),
    tackleBtn: $("btn-tackle"),
    fullscreen: $("btn-fullscreen"),
    soundBtn: $("btn-sound"),
    soundSettings: $("btn-sound-settings"),
    soundPanel: $("sound-panel"),
    volAmb: $("vol-ambience"),
    volSfx: $("vol-sfx"),
    hapticRow: $("haptic-row"),
    hapticToggle: $("haptic-enabled")
  };

  const AudioFX = window.ZavodAudio;
  const Haptics = window.ZavodHaptics;

  let state = load() || freshState();
  let phase = "idle";
  let timers = [];
  let raf = 0;
  let fight = null;
  let pendingCatch = null;
  let holding = false;
  let waitToken = 0;
  let rotateDismissed = false;
  let shopTab = "rods";

  function starterStock() {
    return { worm: 20, maggot: 6, bread: 8, dough: 0, corn: 0, blood: 0, caddis: 0, live: 0 };
  }

  function freshState() {
    return {
      version: D.saveVersion,
      coins: 40,
      diamonds: 1,
      xp: 0,
      skillPoints: 0,
      skills: { hand: 0, patience: 0, eye: 0, luck: 0, line: 0 },
      owned: {
        rods: ["willow"],
        reels: ["simple"],
        lines: ["mono20"],
        floats: ["quill"],
        hooks: ["n8"]
      },
      rods: ["willow"],
      rod: "willow",
      reel: "simple",
      line: "mono20",
      float: "quill",
      hook: "n8",
      bait: "worm",
      stock: starterStock(),
      location: "astrakhan",
      collection: {},
      quests: pickQuests([], 0),
      daily: { last: "", streak: 0 },
      wheel: { last: "" },
      tutorialDone: false,
      sound: true,
      stats: { caught: 0, soldCoins: 0, released: 0 }
    };
  }

  function today() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function yesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function levelFromXp(xp) {
    let level = 1;
    let need = 40;
    let left = xp;
    while (left >= need) {
      left -= need;
      level += 1;
      need = 40 + (level - 1) * 18;
    }
    return { level, into: left, need };
  }

  function ensureOwned(list, id) {
    if (!list.includes(id)) list.push(id);
  }

  function migrate(data) {
    const base = freshState();
    const next = Object.assign(base, data || {});
    next.skills = Object.assign(base.skills, data.skills || {});
    next.stock = Object.assign(starterStock(), data.stock || {});
    next.collection = data.collection && typeof data.collection === "object" ? data.collection : {};
    next.stats = Object.assign(base.stats, data.stats || {});
    next.daily = Object.assign(base.daily, data.daily || {});
    next.wheel = Object.assign(base.wheel, data.wheel || {});
    next.owned = Object.assign({
      rods: ["willow"],
      reels: ["simple"],
      lines: ["mono20"],
      floats: ["quill"],
      hooks: ["n8"]
    }, data.owned || {});
    const oldRods = Array.isArray(data.rods) ? data.rods : [];
    oldRods.forEach((id) => {
      const mapped = id === "bamboo" ? "cane" : id === "spin" ? "spin" : id;
      if (byId.rods[mapped]) ensureOwned(next.owned.rods, mapped);
    });
    if (data.rod === "bamboo") next.rod = "cane";
    if (!byId.rods[next.rod]) next.rod = "willow";
    ensureOwned(next.owned.rods, next.rod);
    ["reels", "lines", "floats", "hooks"].forEach((kind) => {
      const key = kind === "reels" ? "reel" : kind === "lines" ? "line" : kind === "floats" ? "float" : "hook";
      if (!Array.isArray(next.owned[kind]) || !next.owned[kind].length) next.owned[kind] = base.owned[kind].slice();
      if (!byId[kind][next[key]]) next[key] = base[key];
      ensureOwned(next.owned[kind], next[key]);
    });
    next.rods = next.owned.rods.slice();
    if (D.locationAlias[next.location]) next.location = D.locationAlias[next.location];
    if (!locById[next.location]) next.location = "astrakhan";
    if (!baitById[next.bait]) next.bait = "worm";
    if (AudioFX && data && data.sound === false && AudioFX.isEnabled()) AudioFX.setEnabled(false);
    const kept = (Array.isArray(data.quests) ? data.quests : []).filter((q) => q && questDef(q.id));
    next.quests = kept.length ? kept : pickQuests([], next.xp);
    if (next.quests.length < 3) next.quests = pickQuests(next.quests, next.xp);
    next.version = D.saveVersion;
    next.coins = Number(next.coins) || 0;
    next.diamonds = Number(next.diamonds) || 0;
    next.xp = Number(next.xp) || 0;
    return next;
  }

  function load() {
    try {
      const raw = localStorage.getItem(D.saveKey);
      if (!raw) return null;
      return migrate(JSON.parse(raw));
    } catch (err) {
      return null;
    }
  }

  function save() {
    state.version = D.saveVersion;
    state.rods = state.owned.rods.slice();
    localStorage.setItem(D.saveKey, JSON.stringify(state));
  }

  function loc() { return locById[state.location] || D.locations[0]; }
  function rod() { return byId.rods[state.rod] || D.rods[0]; }
  function reelItem() { return byId.reels[state.reel] || D.reels[0]; }
  function lineItem() { return byId.lines[state.line] || D.lines[0]; }
  function floatItem() { return byId.floats[state.float] || D.floats[0]; }
  function hookItem() { return byId.hooks[state.hook] || D.hooks[0]; }
  function bait() { return baitById[state.bait] || D.baits[0]; }

  function tackle() {
    const r = rod();
    const re = reelItem();
    const ln = lineItem();
    const fl = floatItem();
    const hk = hookItem();
    return {
      rod: r,
      reel: re,
      line: ln,
      float: fl,
      hook: hk,
      bait: bait(),
      zone: r.zone + re.zone + fl.zone,
      rise: r.rise * re.rise * ln.rise,
      power: r.power * re.power,
      strength: ln.strength,
      hold: hk.hold,
      bite: fl.bite
    };
  }

  function localFish() {
    return D.fish.filter((f) => f.locations.includes(state.location));
  }

  function preferredFish() {
    return localFish().filter((f) => f.baits.includes(state.bait));
  }

  function baitHintText() {
    const names = preferredFish().map((f) => f.name.toLowerCase());
    if (!names.length) {
      const better = D.baits.filter((b) => localFish().some((f) => f.baits.includes(b.id))).map((b) => b.name.toLowerCase());
      return "На эту наживку здесь почти не клюёт. Попробуйте: " + better.join(", ") + ".";
    }
    const baitCase = {
      worm: "червя", maggot: "опарыша", bread: "хлеб", dough: "тесто",
      corn: "кукурузу", blood: "мотыля", caddis: "ручейника", live: "живца"
    };
    return "Здесь на «" + (baitCase[state.bait] || bait().name.toLowerCase()) + "» клюют: " + names.join(", ") + ".";
  }

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function sfx(name) {
    if (AudioFX) AudioFX.play(name);
  }

  function syncSoundUi() {
    if (!AudioFX || !els.soundBtn) return;
    const on = AudioFX.isEnabled();
    state.sound = on;
    els.soundBtn.classList.toggle("is-muted", !on);
    els.soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    els.soundBtn.setAttribute("aria-label", on ? "Звук включён" : "Звук выключен");
    const settings = AudioFX.getSettings();
    if (els.volAmb) els.volAmb.value = String(Math.round(settings.ambience * 100));
    if (els.volSfx) els.volSfx.value = String(Math.round(settings.sfx * 100));
    syncHapticUi();
  }

  function syncHapticUi() {
    if (!els.hapticRow || !els.hapticToggle) return;
    const ready = !!(Haptics && Haptics.available());
    els.hapticToggle.checked = !!(Haptics && Haptics.isEnabled());
    els.hapticToggle.disabled = !ready;
    els.hapticRow.classList.toggle("is-unavailable", !ready);
    els.hapticRow.title = ready ? "Вибрация при клёве и вываживании" : "На этом устройстве вибрация недоступна";
  }

  function showSoundPanel(open) {
    if (!els.soundPanel) return;
    els.soundPanel.hidden = !open;
    if (open) syncSoundUi();
  }

  function setStatus(text) {
    els.status.textContent = text;
  }

  let gearFrame = 0;

  function renderScene() {
    els.scene.innerHTML = Scene.sceneHtml(loc(), phase, tackle());
    if (gearFrame) cancelAnimationFrame(gearFrame);
    const fish = phase === "fight" && fight ? fight.fish : null;
    const place = () => {
      Scene.layoutGear(els.scene, loc(), phase, tackle(), fish);
      gearFrame = requestAnimationFrame(place);
    };
    place();
    const img = els.scene.querySelector(".angler-img");
    if (img && !img.complete) img.addEventListener("load", () => Scene.layoutGear(els.scene, loc(), phase, tackle(), fish), { once: true });
  }

  function renderHud() {
    const lv = levelFromXp(state.xp);
    els.coins.textContent = String(state.coins);
    els.diamonds.textContent = String(state.diamonds);
    els.xp.textContent = lv.into + " / " + lv.need;
    els.level.textContent = "Уровень " + lv.level;
    els.locBtn.textContent = "Место: " + loc().name;
    els.baitBtn.textContent = "Наживка: " + bait().name;
    els.baitHint.textContent = baitHintText();
    els.rod.textContent = rod().name + " · " + reelItem().name;
    els.stock.textContent = "В запасе: " + (state.stock[state.bait] || 0) + " шт.";
    const busy = phase !== "idle";
    els.cast.disabled = busy;
    els.locBtn.disabled = busy;
    els.baitBtn.disabled = busy;
    els.hook.hidden = phase !== "bite";
    els.fight.hidden = phase !== "fight";
    els.cast.hidden = phase === "bite" || phase === "fight";
    els.status.hidden = phase === "fight";
    els.river.classList.toggle("fight-on", phase === "fight");
    syncPhoneChrome();
  }

  function render() {
    renderHud();
    renderScene();
    if (AudioFX) AudioFX.setLocation(state.location);
  }

  function closeModal() {
    els.modal.hidden = true;
    els.modalBody.innerHTML = "";
    els.modalActions.innerHTML = "";
    els.modalToolbar.innerHTML = "";
    els.modalToolbar.hidden = true;
    els.modalCard.classList.remove("wide");
  }

  function plural(n, one, few, many) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n100 >= 11 && n100 <= 14) return many;
    if (n10 === 1) return one;
    if (n10 >= 2 && n10 <= 4) return few;
    return many;
  }

  function coinsWord(n) {
    return n + " " + plural(n, "монета", "монеты", "монет");
  }

  function openModal(title, bodyHtml, actions, wide) {
    els.modalTitle.textContent = title;
    els.modalToolbar.innerHTML = "";
    els.modalToolbar.hidden = true;
    els.modalBody.innerHTML = bodyHtml;
    els.modalBody.scrollTop = 0;
    els.modalBody.classList.toggle("book-scroll", title === "Книга рыбака");
    els.modalBody.classList.toggle("shop-scroll", title === "Магазин снастей");
    els.modalBody.classList.toggle("loc-scroll", title === "Выбор места");
    els.modalActions.innerHTML = "";
    els.modalCard.classList.toggle("wide", !!wide);
    (actions || []).forEach((act) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = act.label;
      if (act.primary) b.className = "primary";
      b.addEventListener("click", act.onClick);
      els.modalActions.appendChild(b);
    });
    els.modal.hidden = false;
    els.modalBody.scrollTop = 0;
    requestAnimationFrame(() => {
      els.modalBody.scrollTop = 0;
      fitModalViewport();
    });
    els.modalBody.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", () => {
        els.modalBody.scrollTop = 0;
        fitModalViewport();
      }, { once: true });
    });
  }

  function fitModalViewport() {
    fitBookViewport();
    fitLocations();
  }

  function bookRowPitch(body) {
    const cards = Array.from(body.querySelectorAll(".book-grid .card"));
    const grid = body.querySelector(".book-grid");
    if (!cards.length || !grid) return 0;
    const gap = parseFloat(getComputedStyle(grid).rowGap || getComputedStyle(grid).gap) || 8;
    return Math.ceil(cards[0].getBoundingClientRect().height) + gap;
  }

  function fitBookViewport() {
    const body = els.modalBody;
    body.style.height = "";
    body.style.maxHeight = "";
    body.style.flex = "";
    if (els.modal.hidden || !body.classList.contains("book-scroll")) return;
    const cards = Array.from(body.querySelectorAll(".book-grid .card"));
    const grid = body.querySelector(".book-grid");
    if (!cards.length || !grid) return;
    cards.forEach((card) => { card.style.height = ""; });
    grid.style.paddingBottom = "0px";
    body.scrollTop = 0;
    let maxH = 0;
    cards.forEach((card) => {
      maxH = Math.max(maxH, card.getBoundingClientRect().height);
    });
    maxH = Math.ceil(maxH);
    cards.forEach((card) => { card.style.height = maxH + "px"; });
    const gridStyles = getComputedStyle(grid);
    const gap = parseFloat(gridStyles.rowGap || gridStyles.gap) || 8;
    const marginTop = parseFloat(gridStyles.marginTop) || 0;
    const marginBottom = parseFloat(gridStyles.marginBottom) || 0;
    body.style.paddingTop = "0px";
    body.style.paddingBottom = "0px";
    const avail = body.clientHeight;
    const pitch = maxH + gap;
    const rowsFit = Math.max(1, Math.floor((avail - marginTop - marginBottom + gap + 1) / pitch));
    const target = Math.round(marginTop + rowsFit * maxH + Math.max(0, rowsFit - 1) * gap + marginBottom);
    if (target > 72 && target <= avail) {
      body.style.height = target + "px";
      body.style.maxHeight = target + "px";
      body.style.flex = "0 0 auto";
    }
    const room = Math.max(marginBottom, body.clientHeight - marginTop - maxH);
    grid.style.paddingBottom = Math.ceil(room) + "px";
    body.scrollTop = 0;
  }

  function snapBookScroll() {
    const body = els.modalBody;
    if (els.modal.hidden || !body.classList.contains("book-scroll")) return;
    const pitch = bookRowPitch(body);
    if (!pitch) return;
    const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    let target = Math.round(body.scrollTop / pitch) * pitch;
    if (body.scrollTop > maxScroll - pitch * 0.45) target = maxScroll;
    body.scrollTop = Math.max(0, Math.min(maxScroll, target));
  }

  function fitLocations() {
    const body = els.modalBody;
    if (!body) return;
    body.classList.remove("loc-tight", "loc-tighter");
    if (els.modal.hidden || !body.classList.contains("loc-scroll")) return;
    const cards = Array.from(body.querySelectorAll(".loc-card"));
    if (!cards.length) return;
    const overflows = () => {
      const bodyBox = body.getBoundingClientRect();
      return cards.some((card) => {
        const rect = card.getBoundingClientRect();
        const fish = card.querySelector("em");
        const fishBottom = fish ? fish.getBoundingClientRect().bottom : rect.bottom;
        return rect.bottom > bodyBox.bottom - 2 || fishBottom > bodyBox.bottom - 2;
      });
    };
    if (overflows()) body.classList.add("loc-tight");
    if (overflows()) body.classList.add("loc-tighter");
    body.style.paddingBottom = overflows() ? "18px" : "10px";
  }

  function addXp(amount) {
    const before = levelFromXp(state.xp).level;
    state.xp += amount;
    const after = levelFromXp(state.xp).level;
    if (after > before) {
      state.skillPoints += after - before;
      const unlocked = D.locations.filter((l) => l.level > before && l.level <= after);
      save();
      return {
        level: after,
        points: after - before,
        unlocked: unlocked.map((l) => l.name)
      };
    }
    return null;
  }

  function showLevelUp(info, next) {
    if (!info) {
      if (next) next();
      return;
    }
    const extra = info.unlocked.length
      ? " Открыто новое место: " + info.unlocked.join(", ") + "."
      : "";
    openModal("Новый уровень", "<p>Вы достигли уровня " + info.level + ". Получено очко навыка: " + info.points + "." + extra + "</p>", [
      { label: "Хорошо", primary: true, onClick: () => { closeModal(); if (next) next(); } }
    ]);
  }

  function questReachable(def, xp) {
    if (!def || def.type !== "catch") return true;
    const fish = fishById[def.fish];
    if (!fish) return false;
    const lv = levelFromXp(xp || 0).level;
    return D.locations.some((l) => lv >= l.level && fish.locations.includes(l.id));
  }

  function pickQuests(keep, xp) {
    const have = new Set((keep || []).map((q) => q.id));
    const pool = D.questPool.filter((q) => !have.has(q.id) && questReachable(q, xp));
    const out = (keep || []).slice();
    while (out.length < 3 && pool.length) {
      const i = Math.floor(Math.random() * pool.length);
      const src = pool.splice(i, 1)[0];
      out.push({ id: src.id, progress: 0, done: false });
    }
    return out;
  }

  function questDef(id) {
    return D.questPool.find((q) => q.id === id);
  }

  function bumpQuests(kind, payload) {
    state.quests.forEach((q) => {
      if (q.done) return;
      const def = questDef(q.id);
      if (!def) return;
      if (def.type === "catch" && kind === "catch" && def.fish === payload) q.progress += 1;
      if (def.type === "sell" && kind === "sell") q.progress += payload;
      if (def.type === "release" && kind === "release") q.progress += 1;
      if (q.progress >= def.need) {
        q.progress = def.need;
        q.done = true;
      }
    });
  }

  function claimQuest(id) {
    const q = state.quests.find((x) => x.id === id);
    const def = questDef(id);
    if (!q || !def || !q.done || q.claimed) return;
    q.claimed = true;
    state.coins += def.coins;
    const levelInfo = addXp(def.xp);
    state.quests = pickQuests(state.quests.filter((x) => !x.claimed), state.xp);
    save();
    renderHud();
    showLevelUp(levelInfo, showQuests);
  }

  function showLocations() {
    const lv = levelFromXp(state.xp).level;
    const html = '<div class="loc-grid">' + D.locations.map((l) => {
      const open = lv >= l.level;
      const fish = D.fish.filter((f) => f.locations.includes(l.id)).map((f) => f.name).join(", ");
      return '<button type="button" class="loc-card' + (open ? "" : " locked") + (state.location === l.id ? " current" : "") + '" data-loc="' + l.id + '"' + (open ? "" : " disabled") + ">" +
        '<img src="' + window.ZAVOD_ASSETS.bg[l.id] + '" alt="">' +
        "<b>" + l.name + "</b><small>" + l.region + "</small>" +
        "<span>" + (open ? l.blurb : "Откроется на уровне " + l.level) + "</span>" +
        "<em>Рыба: " + fish + "</em></button>";
    }).join("") + "</div>";
    openModal("Выбор места", html, [{ label: "Закрыть", onClick: closeModal }], true);
    els.modalBody.querySelectorAll("[data-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.location = btn.getAttribute("data-loc");
        save();
        closeModal();
        setStatus("Место: " + loc().name + ". " + loc().blurb);
        render();
        if (AudioFX) AudioFX.setLocation(state.location);
      });
    });
  }

  function showBaits() {
    const html = '<div class="choice-list">' + D.baits.map((b) => {
      const count = state.stock[b.id] || 0;
      const local = localFish().filter((f) => f.baits.includes(b.id)).map((f) => f.name.toLowerCase());
      const prefer = local.length ? "Здесь клюют: " + local.join(", ") : "Здесь почти не клюёт";
      return '<button type="button" class="choice-btn" data-bait="' + b.id + '"' + (count ? "" : " disabled") + ">" +
        "<b>" + b.name + " — " + count + " шт.</b><small>" + prefer + ". " + b.desc + "</small></button>";
    }).join("") + "</div>";
    openModal("Выбор наживки", html, [
      { label: "В магазин", onClick: () => { closeModal(); showShop("baits"); } },
      { label: "Закрыть", onClick: closeModal }
    ]);
    els.modalBody.querySelectorAll("[data-bait]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bait = btn.getAttribute("data-bait");
        save();
        closeModal();
        renderHud();
        setStatus(baitHintText());
      });
    });
  }

  function priceText(item) {
    if (!item.price && !item.diamonds) return "уже в наборе";
    let text = item.price ? item.price + " монет" : "";
    if (item.diamonds) text += (text ? " или " : "") + item.diamonds + " алм.";
    return text;
  }

  function gearStats(kind, item) {
    if (kind === "rods") return "Зона +" + item.zone + ". Сила " + item.power.toFixed(2) + ".";
    if (kind === "reels") return "Зона +" + item.zone + ". Вываживание " + item.power.toFixed(2) + ".";
    if (kind === "lines") return "Прочность +" + Math.round(item.strength * 100) + "%.";
    if (kind === "floats") return "Подсечка +" + (item.bite / 1000).toFixed(1) + " с.";
    if (kind === "hooks") return "Удержание +" + Math.round(item.hold * 100) + "%.";
    return "Пачка " + item.pack + " шт.";
  }

  function equippedId(kind) {
    if (kind === "rods") return state.rod;
    if (kind === "reels") return state.reel;
    if (kind === "lines") return state.line;
    if (kind === "floats") return state.float;
    if (kind === "hooks") return state.hook;
    return state.bait;
  }

  function showShop(tab) {
    if (tab) shopTab = tab;
    const lv = levelFromXp(state.xp).level;
    const tabs = '<div class="shop-tabs">' + shopTabs.map((t) =>
      '<button type="button" class="shop-tab' + (shopTab === t.id ? " active" : "") + '" data-tab="' + t.id + '">' + t.label + "</button>"
    ).join("") + "</div>";
    let html = '<div class="grid shop-grid' + (shopTab === "baits" ? " bait-grid" : "") + '">';
    catalogs[shopTab].forEach((item) => {
      html += "<div class='card shop-card'>" + Scene.itemArt(shopTab, item) + "<h3>" + item.name + "</h3><p class='shop-desc'>" + item.desc + "</p>";
      if (shopTab === "baits") {
        html += "<p>Пачка " + item.pack + " шт. — " + item.price + " монет. Сейчас: " + (state.stock[item.id] || 0) + " шт.</p>" +
          "<div class='shop-actions'><button type='button' class='choice-btn' data-buy-bait='" + item.id + "'>Купить пачку</button></div>";
      } else {
        const owned = state.owned[shopTab].includes(item.id);
        const locked = lv < item.level;
        const current = equippedId(shopTab) === item.id;
        const stateText = owned ? (current ? "Сейчас надето." : "Уже у вас.") : (locked ? "Нужен уровень " + item.level + "." : "Можно купить.");
        html += "<p>" + gearStats(shopTab, item) + "</p><p>Цена: " + priceText(item) + ". " + stateText + "</p>";
        if (owned) {
          html += "<div class='shop-actions'><button type='button' class='choice-btn' data-equip-kind='" + shopTab + "' data-equip='" + item.id + "'>" + (current ? "Надето" : "Надеть") + "</button></div>";
        } else if (!locked) {
          html += "<div class='shop-actions'>";
          if (item.price) html += "<button type='button' class='choice-btn' data-buy-kind='" + shopTab + "' data-buy='" + item.id + "'>За монеты</button>";
          if (item.diamonds) html += "<button type='button' class='choice-btn' data-buy-kind='" + shopTab + "' data-buy-d='" + item.id + "'>За алмазы</button>";
          html += "</div>";
        }
      }
      html += "</div>";
    });
    html += "</div><p class='shop-note'>Монеты и алмазы здесь тратятся только внутри игры. Покупка алмазов появится позже.</p>";
    openModal("Магазин снастей", html, [{ label: "Закрыть", primary: true, onClick: closeModal }], true);
    els.modalToolbar.hidden = false;
    els.modalToolbar.innerHTML = tabs;
    els.modalToolbar.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => showShop(btn.getAttribute("data-tab")));
    });
    els.modalBody.querySelectorAll("[data-buy-bait]").forEach((btn) => {
      btn.addEventListener("click", () => buyBait(btn.getAttribute("data-buy-bait")));
    });
    els.modalBody.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", () => buyGear(btn.getAttribute("data-buy-kind"), btn.getAttribute("data-buy"), false));
    });
    els.modalBody.querySelectorAll("[data-buy-d]").forEach((btn) => {
      btn.addEventListener("click", () => buyGear(btn.getAttribute("data-buy-kind"), btn.getAttribute("data-buy-d"), true));
    });
    els.modalBody.querySelectorAll("[data-equip]").forEach((btn) => {
      btn.addEventListener("click", () => equipGear(btn.getAttribute("data-equip-kind"), btn.getAttribute("data-equip")));
    });
  }

  function buyBait(id) {
    const b = baitById[id];
    if (state.coins < b.price) {
      setStatus("Не хватает монет на наживку.");
      return;
    }
    state.coins -= b.price;
    state.stock[id] = (state.stock[id] || 0) + b.pack;
    save();
    renderHud();
    showShop("baits");
  }

  function buyGear(kind, id, diamonds) {
    const item = byId[kind][id];
    if (!item) return;
    if (diamonds) {
      if (!item.diamonds || state.diamonds < item.diamonds) { setStatus("Не хватает алмазов."); return; }
      state.diamonds -= item.diamonds;
    } else {
      if (state.coins < item.price) { setStatus("Не хватает монет."); return; }
      state.coins -= item.price;
    }
    ensureOwned(state.owned[kind], id);
    equipGear(kind, id);
  }

  function equipGear(kind, id) {
    if (!state.owned[kind].includes(id)) return;
    if (kind === "rods") state.rod = id;
    if (kind === "reels") state.reel = id;
    if (kind === "lines") state.line = id;
    if (kind === "floats") state.float = id;
    if (kind === "hooks") state.hook = id;
    save();
    render();
    showShop(kind);
  }

  function showBook() {
    const html = "<div class='grid book-grid'>" + D.fish.map((f) => {
      const rec = state.collection[f.id];
      const places = f.locations.map((id) => (locById[id] ? locById[id].name : id)).join(", ");
      if (!rec) {
        return "<div class='card'>" + Scene.fishSvg(f, false) + "<h3>Ещё не поймана</h3><p>Появится после первого улова.</p><p>Водится: " + places + ".</p></div>";
      }
      return "<div class='card'>" + Scene.fishSvg(f, true) + "<h3>" + f.name + "</h3><p>Поймано: " + rec.count + ". Лучший вес: " + rec.best.toFixed(2) + " кг.</p><p>Водится: " + places + ".</p></div>";
    }).join("") + "</div>";
    openModal("Книга рыбака", html, [{ label: "Закрыть", primary: true, onClick: closeModal }], true);
    els.modalToolbar.hidden = false;
    els.modalToolbar.innerHTML = "<p class='book-note'>Листайте книгу вниз, чтобы увидеть остальных рыб.</p>";
    fitModalViewport();
  }

  function showQuests() {
    const html = "<div class='choice-list'>" + state.quests.map((q) => {
      const def = questDef(q.id);
      if (!def) return "";
      const ready = q.done && !q.claimed;
      return "<div class='card'><h3>" + def.text + "</h3><p>Сделано: " + Math.min(q.progress, def.need) + " из " + def.need + ". Награда: " + def.coins + " монет и " + def.xp + " опыта.</p>" +
        (ready ? "<button type='button' class='choice-btn' data-claim='" + q.id + "'>Забрать награду</button>" : "<p>" + (q.done ? "Награда получена." : "Задание ещё не выполнено.") + "</p>") +
        "</div>";
    }).join("") + "</div>";
    openModal("Задания", html, [{ label: "Закрыть", primary: true, onClick: closeModal }]);
    els.modalBody.querySelectorAll("[data-claim]").forEach((btn) => {
      btn.addEventListener("click", () => claimQuest(btn.getAttribute("data-claim")));
    });
  }

  function dailyIndex() {
    const streak = state.daily.last === yesterday() ? state.daily.streak : (state.daily.last === today() ? state.daily.streak : 0);
    return streak % 7;
  }

  function showGift(force) {
    const claimed = state.daily.last === today();
    const idx = claimed ? ((state.daily.streak - 1 + 7) % 7) : dailyIndex();
    const gift = D.daily[idx];
    const html = "<p>Каждый день на берегу оставляют небольшой подарок. Сегодняшний день круга: " + gift.day + ".</p><p><b>" + gift.label + "</b></p>" +
      (claimed ? "<p>Сегодняшний подарок уже получен. Загляните завтра.</p>" : "<p>Нажмите «Забрать подарок», чтобы получить награду.</p>");
    openModal("Ежедневный подарок", html, claimed
      ? [{ label: "Закрыть", primary: true, onClick: closeModal }]
      : [
        { label: "Забрать подарок", primary: true, onClick: claimGift },
        { label: "Позже", onClick: closeModal }
      ]);
    if (force) return;
  }

  function claimGift() {
    if (state.daily.last === today()) return;
    const idx = dailyIndex();
    const gift = D.daily[idx];
    state.daily.streak = state.daily.last === yesterday() ? state.daily.streak + 1 : 1;
    state.daily.last = today();
    state.coins += gift.coins;
    state.diamonds += gift.diamonds;
    if (gift.bait) state.stock[gift.bait] = (state.stock[gift.bait] || 0) + gift.baitCount;
    const levelInfo = addXp(gift.xp);
    save();
    renderHud();
    showLevelUp(levelInfo, () => {
      openModal("Подарок получен", "<p>Вы получили: " + gift.label + " и " + gift.xp + " опыта.</p>", [
        { label: "Спасибо", primary: true, onClick: closeModal }
      ]);
    });
  }

  function showWheel() {
    const spun = state.wheel.last === today();
    const prizes = "<ul class='prize-list'>" + D.wheel.map((w) => "<li>" + w.label + "</li>").join("") + "</ul>";
    const html = "<p>Раз в день можно бесплатно крутить колесо удачи. Это игра, без оплаты.</p>" +
      "<div class='wheel-wrap'><div class='wheel-face' id='wheel-face'></div><div class='wheel-pointer'>Приз</div></div>" +
      prizes +
      "<p id='wheel-result'>" + (spun ? "Сегодня колесо уже крутили." : "Нажмите «Крутить колесо».") + "</p>";
    openModal("Колесо удачи", html, spun
      ? [{ label: "Закрыть", primary: true, onClick: closeModal }]
      : [{ label: "Крутить колесо", primary: true, onClick: spinWheel }, { label: "Закрыть", onClick: closeModal }]);
  }

  function spinWheel() {
    if (state.wheel.last === today()) return;
    const i = Math.floor(Math.random() * D.wheel.length);
    const prize = D.wheel[i];
    const face = $("wheel-face");
    if (face) face.style.transform = "rotate(" + (1440 + (360 - i * 45)) + "deg)";
    state.wheel.last = today();
    if (prize.coins) state.coins += prize.coins;
    if (prize.diamonds) state.diamonds += prize.diamonds;
    const levelInfo = prize.xp ? addXp(prize.xp) : null;
    if (prize.bait) state.stock[prize.bait] = (state.stock[prize.bait] || 0) + prize.baitCount;
    save();
    renderHud();
    later(() => {
      const result = $("wheel-result");
      if (result) result.textContent = "Выпало: " + prize.label + ".";
      showLevelUp(levelInfo);
    }, 2500);
  }

  function showSkills() {
    const html = "<p>Свободных очков навыка: <b>" + state.skillPoints + "</b>. Очки дают за новый уровень.</p><div class='grid'>" +
      D.skills.map((s) => {
        const rank = state.skills[s.id] || 0;
        return "<div class='card'><h3>" + s.name + "</h3><p>" + s.desc + "</p><p>Ступень: " + rank + " из 5</p>" +
          "<button type='button' class='choice-btn' data-skill='" + s.id + "'" + (state.skillPoints && rank < 5 ? "" : " disabled") + ">Улучшить</button></div>";
      }).join("") + "</div>";
    openModal("Навыки", html, [{ label: "Закрыть", primary: true, onClick: closeModal }]);
    els.modalBody.querySelectorAll("[data-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-skill");
        if (!state.skillPoints || state.skills[id] >= 5) return;
        state.skills[id] += 1;
        state.skillPoints -= 1;
        save();
        showSkills();
      });
    });
  }

  function showHelp() {
    const html = "<div class='guide'><img class='guide-face' src='" + window.ZAVOD_ASSETS.guide + "' alt='Прохор'><div>" +
      "<p><b>Прохор:</b> Коротко о рыбалке.</p>" +
      "<p>Выберите настоящее место ловли и наживку. В каждом месте клюёт своя рыба.</p>" +
      "<p>Нажмите «Забросить». Когда поплавок задёргается, нажмите «Подсечь».</p>" +
      "<p>Держите «Тянуть», пока стрелка в зелёной зоне. Отпустите, если натяжение растёт.</p>" +
      "<p>Пойманную рыбу можно продать за монеты или отпустить — тогда будет опыт.</p>" +
      "<p>В магазине можно купить удочку, катушку, леску, поплавок, крючок и наживку.</p>" +
      "<p>Звук сейчас: " + (AudioFX && AudioFX.isEnabled() ? "включён" : "выключен") + ". Громкость фона и эффектов открывается кнопкой «Громк.».</p>" +
      "</div></div>";
    openModal("Помощь", html, [
      { label: "Показать обучение", onClick: () => { closeModal(); startTutorial(0); } },
      { label: "Громкость", onClick: () => { closeModal(); showSoundPanel(true); } },
      { label: AudioFX && AudioFX.isEnabled() ? "Выключить звук" : "Включить звук", onClick: () => { if (AudioFX) AudioFX.setEnabled(!AudioFX.isEnabled()); save(); syncSoundUi(); showHelp(); } },
      { label: "Начать заново", onClick: confirmReset },
      { label: "Закрыть", primary: true, onClick: closeModal }
    ]);
  }

  function confirmReset() {
    openModal("Начать заново", "<p>Весь сохранённый прогресс будет стёрт. Продолжить?</p>", [
      { label: "Да, начать заново", onClick: () => { state = freshState(); save(); closeModal(); phase = "idle"; render(); startTutorial(0); } },
      { label: "Нет, оставить", primary: true, onClick: closeModal }
    ]);
  }

  const tutorial = [
    "Здравствуйте! Я Прохор. Покажу, как спокойно ловить рыбу.",
    "Сначала выберите место. В Астрахани, на Ахтубе, Селигере, Ладоге и Байкале клюёт разная рыба.",
    "Потом выберите наживку. Под кнопкой видно, какая местная рыба её любит.",
    "Нажмите большую кнопку «Забросить». На экране появится глубина в метрах.",
    "Когда поплавок задёргается, нажмите «Подсечь».",
    "Держите «Тянуть», пока стрелка в зелёной зоне. Отпустите, чтобы ослабить натяжение.",
    "После улова нажмите «Продать» за монеты или «Отпустить» за опыт. Снасти покупают в магазине. Удачи на воде!"
  ];

  function startTutorial(step) {
    const last = step >= tutorial.length - 1;
    openModal("Обучение", "<div class='guide'><img class='guide-face' src='" + window.ZAVOD_ASSETS.guide + "' alt='Прохор'><div><p><b>Прохор:</b> " + tutorial[step] + "</p></div></div>", [
      { label: last ? "Начать рыбалку" : "Дальше", primary: true, onClick: () => {
        if (last) {
          state.tutorialDone = true;
          save();
          closeModal();
          maybeDaily();
        } else startTutorial(step + 1);
      } },
      { label: "Пропустить обучение", onClick: () => { state.tutorialDone = true; save(); closeModal(); maybeDaily(); } }
    ]);
  }

  function maybeDaily() {
    if (state.daily.last !== today()) showGift(true);
  }

  function consumeBait() {
    if ((state.stock[state.bait] || 0) <= 0) return false;
    state.stock[state.bait] -= 1;
    save();
    return true;
  }

  function cast() {
    if (phase !== "idle") return;
    if (!consumeBait()) {
      setStatus("Наживка закончилась. Купите пачку в магазине.");
      showShop("baits");
      return;
    }
    clearTimers();
    phase = "cast";
    render();
    const [d0, d1] = loc().depth;
    const depth = d0 + Math.random() * (d1 - d0);
    els.depth.textContent = "Глубина: " + depth.toFixed(1) + " м";
    setStatus("Заброс… глубина " + depth.toFixed(1) + " м.");
    sfx("cast");
    later(() => sfx("splash"), 620);
    later(() => waitBite(depth), 900);
  }

  function waitBite(depth) {
    phase = "waiting";
    render();
    setStatus("Ждём клёва. Глубина " + depth.toFixed(1) + " м.");
    const token = ++waitToken;
    const prefers = preferredFish();
    const chance = prefers.length ? 0.86 : 0.28;
    const wait = 4200 + Math.random() * 3800;
    later(() => {
      if (token !== waitToken || phase !== "waiting") return;
      if (Math.random() > chance) {
        phase = "idle";
        render();
        els.depth.textContent = "Глубина: —";
        const hint = prefers.length
          ? "Поклёвки не было. Можно забросить ещё раз."
          : baitHintText();
        setStatus(hint);
        return;
      }
      startBite(depth, prefers);
    }, wait);
  }

  function pickFish(prefers) {
    const luck = 1 + state.skills.luck * 0.08;
    const pool = (prefers.length ? prefers : localFish()).slice();
    const weighted = [];
    pool.forEach((f) => {
      const w = Math.max(1, Math.round((6 - f.rarity) * (f.rarity >= 3 ? luck : 1)));
      for (let i = 0; i < w; i++) weighted.push(f);
    });
    return weighted[Math.floor(Math.random() * weighted.length)];
  }

  function startBite(depth, prefers) {
    phase = "bite";
    pendingCatch = { fish: pickFish(prefers), depth };
    render();
    setStatus("Клюёт! Нажмите «Подсечь».");
    sfx("bite");
    if (Haptics) Haptics.bite(pendingCatch.fish);
    const windowMs = 3800 + state.skills.patience * 500 + tackle().bite;
    later(() => {
      if (phase !== "bite") return;
      phase = "idle";
      pendingCatch = null;
      render();
      els.depth.textContent = "Глубина: —";
      setStatus("Рыба сорвалась. Попробуйте ещё раз.");
    }, windowMs);
  }

  function hook() {
    if (phase !== "bite" || !pendingCatch) return;
    startFight(pendingCatch.fish);
  }

  function startFight(fish) {
    phase = "fight";
    holding = false;
    const gear = tackle();
    const zone = Math.min(64, gear.zone + state.skills.hand * 1.5);
    const mid = 52;
    fight = {
      fish,
      tension: 46,
      progress: 28,
      zoneStart: mid - zone / 2,
      zoneEnd: mid + zone / 2,
      breakHold: 0,
      slackHold: 0,
      surge: 0,
      t: 0
    };
    render();
    setStatus("Рыба на крючке: " + fish.name + ". Вываживайте спокойно.");
    if (Haptics) Haptics.hook();
    placeSafeZone();
    if (AudioFX) AudioFX.setFight({ tension: fight.tension, zoneEnd: fight.zoneEnd });
    let last = performance.now();
    const step = (now) => {
      if (phase !== "fight" || !fight) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      updateFight(dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function placeSafeZone() {
    els.safe.style.left = fight.zoneStart + "%";
    els.safe.style.width = (fight.zoneEnd - fight.zoneStart) + "%";
  }

  function updateFight(dt) {
    const gear = tackle();
    const rise = (11 + fight.fish.fight * 7) * gear.rise * (1 - state.skills.hand * 0.07);
    const fall = 18 + gear.power * 3;
    fight.t += dt;
    const surgeWas = fight.surge > 0;
    if (fight.surge > 0) fight.surge -= dt;
    else if (Math.random() < dt * 0.35) fight.surge = 0.8 + Math.random() * 0.5;
    const surged = !surgeWas && fight.surge > 0;
    const pull = fight.surge > 0 ? 1.35 : 1;
    if (holding) fight.tension += rise * pull * dt;
    else fight.tension -= fall * dt;
    fight.tension = Math.max(0, Math.min(100, fight.tension));

    const inZone = fight.tension >= fight.zoneStart && fight.tension <= fight.zoneEnd;
    if (inZone && holding) fight.progress += (16 * gear.power) * dt;
    else if (inZone) fight.progress += 4 * dt;
    else if (fight.tension < fight.zoneStart) fight.progress -= (10 + fight.fish.fight * 4) * (1 - gear.hold) * dt;
    else fight.progress -= 3 * dt;
    fight.progress = Math.max(0, Math.min(100, fight.progress));

    if (fight.tension >= 98) fight.breakHold += dt;
    else fight.breakHold = Math.max(0, fight.breakHold - dt);
    if (fight.tension <= 12) fight.slackHold += dt;
    else fight.slackHold = Math.max(0, fight.slackHold - dt * 0.6);

    const breakLimit = 0.45 + state.skills.line * 0.12 + gear.power * 0.08 + gear.strength;
    els.tensionFill.style.width = fight.tension + "%";
    els.tensionNeedle.style.left = fight.tension + "%";
    els.progressFill.style.width = fight.progress + "%";
    els.progressText.textContent = Math.round(fight.progress) + "%";
    if (fight.tension < fight.zoneStart) els.tensionText.textContent = "слабо";
    else if (fight.tension > fight.zoneEnd) els.tensionText.textContent = "сильно";
    else els.tensionText.textContent = "в зоне";
    if (AudioFX) AudioFX.setFight({ tension: fight.tension, zoneEnd: fight.zoneEnd });
    const inRed = fight.tension > fight.zoneEnd;
    if (Haptics && (surged || (inRed && !fight.wasRed))) Haptics.fightTick();
    fight.wasRed = inRed;

    if (fight.breakHold >= breakLimit) return endFight("break");
    if (fight.slackHold >= 1.6 || (fight.progress <= 0 && fight.t > 2.2)) return endFight("escape");
    if (fight.progress >= 100) return endFight("catch");
  }

  function endFight(result) {
    const fish = fight.fish;
    fight = null;
    setHold(false);
    els.reel.classList.remove("is-pressed", "is-held");
    if (AudioFX) AudioFX.setFight(null);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (result === "break") {
      phase = "idle";
      pendingCatch = null;
      render();
      els.depth.textContent = "Глубина: —";
      setStatus("Леска порвалась. В следующий раз отпускайте кнопку раньше.");
      sfx("snap");
      if (Haptics) Haptics.lost();
      return;
    }
    if (result === "escape") {
      phase = "idle";
      pendingCatch = null;
      render();
      els.depth.textContent = "Глубина: —";
      setStatus("Рыба ушла. Держите натяжение ближе к зелёной зоне.");
      sfx("splash");
      if (Haptics) Haptics.lost();
      return;
    }
    phase = "catch";
    const eye = 1 + state.skills.eye * 0.06;
    const w = fish.weight[0] + Math.random() * (fish.weight[1] - fish.weight[0]) * eye;
    const weight = Math.min(fish.weight[1] * 1.15, w);
    pendingCatch = { fish, weight };
    render();
    showCatch();
    sfx("catch");
    if (Haptics) Haptics.caught();
  }

  function recordCatch(fish, weight) {
    const rec = state.collection[fish.id] || { count: 0, best: 0 };
    rec.count += 1;
    rec.best = Math.max(rec.best, weight);
    state.collection[fish.id] = rec;
    state.stats.caught += 1;
    bumpQuests("catch", fish.id);
  }

  function showCatch() {
    const fish = pendingCatch.fish;
    const weight = pendingCatch.weight;
    const coins = Math.max(4, Math.round(fish.price * (0.7 + weight)));
    const xp = Math.max(4, Math.round(fish.xp * (0.8 + weight / 2)));
    const html = "<div class='catch-hero'>" + Scene.fishSvg(fish, true) +
      "<div><p class='catch-name'>" + fish.name + "</p><p class='catch-weight'>Вес: " + weight.toFixed(2) + " кг</p>" +
      "<p>" + fish.desc + "</p><p>Место: " + loc().name + ". Продажа даст " + coinsWord(coins) + ". Если отпустить — " + xp + " " + plural(xp, "очко", "очка", "очков") + " опыта.</p></div></div>";
    openModal("Улов", html, [
      { label: "Продать", primary: true, onClick: () => finishCatch("sell", coins, xp) },
      { label: "Отпустить", onClick: () => finishCatch("release", coins, xp) }
    ]);
  }

  function finishCatch(choice, coins, xp) {
    const fish = pendingCatch.fish;
    const weight = pendingCatch.weight;
    recordCatch(fish, weight);
    let levelInfo = null;
    if (choice === "sell") {
      state.coins += coins;
      state.stats.soldCoins += coins;
      bumpQuests("sell", coins);
      setStatus(fish.name + ": продано за " + coinsWord(coins) + ".");
      sfx("coins");
    } else {
      levelInfo = addXp(xp);
      state.stats.released += 1;
      bumpQuests("release", 1);
      setStatus(fish.name + " отпущена в воду. Получено " + xp + " " + plural(xp, "очко", "очка", "очков") + " опыта.");
      sfx("release");
    }
    pendingCatch = null;
    phase = "idle";
    save();
    closeModal();
    render();
    els.depth.textContent = "Глубина: —";
    showLevelUp(levelInfo);
  }

  function setHold(on) {
    holding = !!on && phase === "fight";
    els.reel.classList.toggle("primary", true);
    els.reel.classList.toggle("is-held", holding);
    if (!holding) els.reel.classList.remove("is-pressed");
    if (AudioFX) AudioFX.setReel(holding);
  }

  function clearTextSelection() {
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.removeAllRanges) sel.removeAllRanges();
  }

  function phoneLandscape() {
    return window.matchMedia("(orientation: landscape) and (max-height: 500px)").matches;
  }

  function fullscreenNode() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function syncPhoneChrome() {
    const phone = phoneLandscape();
    if (els.tackleBtn) {
      els.tackleBtn.hidden = !phone || phase === "fight";
      if (!phone || phase === "fight") els.river.classList.remove("tackle-open");
      els.tackleBtn.setAttribute("aria-expanded", els.river.classList.contains("tackle-open") ? "true" : "false");
      els.tackleBtn.textContent = els.river.classList.contains("tackle-open") ? "Скрыть" : "Снасть";
    }
    if (els.fullscreen) {
      const api = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      const mobile = window.matchMedia("(pointer: coarse), (max-width: 980px)").matches;
      els.fullscreen.hidden = !(api && mobile);
      els.fullscreen.textContent = fullscreenNode() ? "Окно" : "Экран";
    }
  }

  function toggleTackle() {
    if (!phoneLandscape() || phase === "fight") return;
    els.river.classList.toggle("tackle-open");
    syncPhoneChrome();
  }

  function toggleFullscreen() {
    const root = document.documentElement;
    if (fullscreenNode()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
    } else {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) {
        try { req.call(root); } catch (err) { /* browser may block fullscreen */ }
      }
    }
    syncPhoneChrome();
  }

  function bindHold(btn) {
    let activeId = null;
    const press = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      activeId = e.pointerId;
      btn.classList.add("is-pressed");
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      clearTextSelection();
      setHold(true);
    };
    const release = (e) => {
      if (activeId == null) {
        btn.classList.remove("is-pressed");
        if (!holding) return;
        setHold(false);
        return;
      }
      if (e && typeof e.pointerId === "number" && e.pointerId !== activeId) return;
      const pid = activeId;
      activeId = null;
      btn.classList.remove("is-pressed");
      try {
        if (pid != null && btn.hasPointerCapture && btn.hasPointerCapture(pid)) btn.releasePointerCapture(pid);
      } catch (err) { /* already released */ }
      setHold(false);
      if (!e || e.pointerType !== "mouse") {
        try { btn.blur(); } catch (err) { /* ignore */ }
      }
      clearTextSelection();
    };
    btn.addEventListener("pointerdown", press, { passive: false });
    btn.addEventListener("pointerup", (e) => { e.preventDefault(); release(e); });
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
    btn.addEventListener("pointerleave", (e) => {
      if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) return;
      release(e);
    });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function bindTouchUi() {
    let armed = null;
    let ignoreTrustedClickUntil = 0;

    const clearPressed = () => {
      document.querySelectorAll("button.is-pressed").forEach((btn) => {
        if (btn.id !== "btn-reel") btn.classList.remove("is-pressed");
      });
    };

    const releaseArmed = (e, activate) => {
      if (!armed) {
        if (!activate) clearPressed();
        return;
      }
      if (e && typeof e.pointerId === "number" && e.pointerId !== armed.id) return;
      const btn = armed.btn;
      const startX = armed.x;
      const startY = armed.y;
      armed = null;
      btn.classList.remove("is-pressed");
      try {
        if (e && e.pointerId != null && btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) {
          btn.releasePointerCapture(e.pointerId);
        }
      } catch (err) { /* already released */ }
      if (!activate || btn.disabled) return;
      if (e && typeof e.clientX === "number") {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if ((dx * dx + dy * dy) > 144) return;
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        if (hit && hit !== btn && !btn.contains(hit)) return;
      }
      btn._suppressNativeClick = true;
      ignoreTrustedClickUntil = performance.now() + 500;
      btn.click();
      clearTimeout(btn._suppressTimer);
      btn._suppressTimer = setTimeout(() => { btn._suppressNativeClick = false; }, 450);
      if (e && e.pointerType && e.pointerType !== "mouse") {
        try { btn.blur(); } catch (err) { /* ignore */ }
      }
      clearTextSelection();
    };

    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest("#app, .modal, #rotate-hint, button")) e.preventDefault();
    });
    document.addEventListener("selectstart", (e) => {
      if (e.target.closest("#app, .modal, #rotate-hint")) e.preventDefault();
    });
    document.addEventListener("gesturestart", (e) => e.preventDefault());

    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest("button");
      if (!btn || btn.disabled || btn.id === "btn-reel") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const scrollParent = btn.closest("#modal-body, #modal-toolbar");
      if (!scrollParent) e.preventDefault();
      armed = { btn: btn, id: e.pointerId, x: e.clientX, y: e.clientY };
      btn.classList.add("is-pressed");
      if (!scrollParent) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
      }
      clearTextSelection();
    }, { passive: false });

    document.addEventListener("pointerup", (e) => {
      const btn = e.target && e.target.closest && e.target.closest("button");
      if (btn && btn.id !== "btn-reel" && e.pointerType !== "mouse") e.preventDefault();
      releaseArmed(e, true);
    }, true);
    document.addEventListener("pointercancel", (e) => releaseArmed(e, false), true);
    document.addEventListener("pointerleave", (e) => {
      const btn = e.target && e.target.closest && e.target.closest("button");
      if (!btn || btn.id === "btn-reel") return;
      if (btn.hasPointerCapture && e.pointerId != null && btn.hasPointerCapture(e.pointerId)) return;
      btn.classList.remove("is-pressed");
      if (armed && armed.btn === btn) armed = null;
    }, true);

    document.addEventListener("click", (e) => {
      if (!e.isTrusted) return;
      if (performance.now() < ignoreTrustedClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn._suppressNativeClick) {
        e.preventDefault();
        e.stopImmediatePropagation();
        btn._suppressNativeClick = false;
      }
    }, true);
  }

  function checkRotate() {
    const portrait = window.matchMedia("(orientation: portrait) and (max-width: 900px)").matches;
    els.rotate.hidden = !portrait || rotateDismissed;
  }

  function bind() {
    els.cast.addEventListener("click", cast);
    els.hook.addEventListener("click", hook);
    els.locBtn.addEventListener("click", showLocations);
    els.baitBtn.addEventListener("click", showBaits);
    $("btn-shop").addEventListener("click", () => showShop("rods"));
    $("btn-book").addEventListener("click", showBook);
    $("btn-quests").addEventListener("click", showQuests);
    $("btn-gift").addEventListener("click", () => showGift(false));
    $("btn-wheel").addEventListener("click", showWheel);
    $("btn-skills").addEventListener("click", showSkills);
    $("btn-help").addEventListener("click", showHelp);
    $("btn-rotate-ok").addEventListener("click", () => { rotateDismissed = true; checkRotate(); });
    els.tackleBtn.addEventListener("click", toggleTackle);
    els.fullscreen.addEventListener("click", toggleFullscreen);
    els.soundBtn.addEventListener("click", () => {
      if (!AudioFX) return;
      AudioFX.unlock();
      AudioFX.setEnabled(!AudioFX.isEnabled());
      save();
      syncSoundUi();
    });
    els.soundSettings.addEventListener("click", () => showSoundPanel(els.soundPanel.hidden));
    $("btn-sound-close").addEventListener("click", () => showSoundPanel(false));
    els.soundPanel.addEventListener("click", (e) => {
      if (e.target === els.soundPanel) showSoundPanel(false);
    });
    els.volAmb.addEventListener("input", () => {
      if (AudioFX) AudioFX.setAmbience(Number(els.volAmb.value) / 100);
    });
    els.volSfx.addEventListener("input", () => {
      if (AudioFX) AudioFX.setSfx(Number(els.volSfx.value) / 100);
      sfx("ui");
    });
    if (els.hapticToggle) {
      els.hapticToggle.addEventListener("change", () => {
        if (!Haptics || !Haptics.available()) {
          syncHapticUi();
          return;
        }
        Haptics.setEnabled(els.hapticToggle.checked);
        syncHapticUi();
      });
    }
    document.addEventListener("click", (e) => {
      if (e.target.closest("button") && !e.target.closest("#btn-reel")) sfx("ui");
    });
    els.modalBody.addEventListener("scroll", () => {
      if (!els.modalBody.classList.contains("book-scroll")) return;
      clearTimeout(snapBookScroll.timer);
      snapBookScroll.timer = setTimeout(snapBookScroll, 80);
    });
    bindTouchUi();
    bindHold(els.reel);
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && phase === "fight") { e.preventDefault(); setHold(true); }
      if (e.code === "Space" && phase === "bite") { e.preventDefault(); hook(); }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") setHold(false);
    });
    window.addEventListener("resize", () => {
      checkRotate();
      syncPhoneChrome();
      fitModalViewport();
    });
    window.addEventListener("orientationchange", () => {
      checkRotate();
      syncPhoneChrome();
      fitModalViewport();
    });
    document.addEventListener("fullscreenchange", syncPhoneChrome);
    document.addEventListener("webkitfullscreenchange", syncPhoneChrome);
  }

  bind();
  state = migrate(state);
  save();
  render();
  els.depth.textContent = "Глубина: —";
  setStatus("Выберите место, наживку и нажмите «Забросить».");
  checkRotate();
  syncPhoneChrome();
  syncSoundUi();
  if (AudioFX) AudioFX.setLocation(state.location);
  if (!state.tutorialDone) startTutorial(0);
  else maybeDaily();

  window.ZavodGame = {
    getState: () => state,
    getPhase: () => phase,
    forceBite: () => {
      if (phase === "waiting") startBite(2.2, preferredFish());
    },
    skipTutorial: () => {
      state.tutorialDone = true;
      save();
      closeModal();
    },
    setLocation: (id) => {
      if (!locById[id]) return;
      state.location = id;
      save();
      render();
      if (AudioFX) AudioFX.setLocation(id);
    },
    grantLevel: (xp) => {
      state.xp = xp;
      save();
      renderHud();
    }
  };
})();
