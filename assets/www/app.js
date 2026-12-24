(() => {
  const { QUOTES, SEFIROT_GROUPS, PATHWAYS, VOLUMES, CHARACTERS, LAWS, ARTIFACTS, PENDULUM_ANSWERS } = window.LOTM_DATA;

  const TAB_ORDER = ["world", "episodes", "pathways", "divination", "codex"];
  const AUDIO = () => window.LOTM_AUDIO;
  const FX = () => window.LOTM_FX;
  const GAME = () => window.LOTM_GAME;
  const WORLD = () => window.LOTM_WORLD;
  const EPISODES = () => window.LOTM_EPISODES;
  const CHARACTER_PORTRAITS = { Amon: "img/char_amon.jpg" };

  function isEpisodePlayerOpen() {
    if (document.body.classList.contains("ep-player-open")) return true;
    const el = document.querySelector(".ep-player.open, .ep-player-overlay.open, .ep-player-overlay.is-open, #ep-player.open, [data-ep-open='true']");
    return !!el;
  }

  // ---------- PERSISTENT STATE ----------
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem("lotm_state") || "{}"); } catch { return {}; }
  })();

  const state = {
    tab: "world",
    codexPane: "chars",
    groupFilter: "all",
    pathwayQuery: "",
    volFilter: "all",
    factionFilter: "all",
    charQuery: "",
    sealedSpoilers: !!saved.sealedSpoilers,
    boundPathwayId: saved.boundPathwayId || "fool",
    boundSeq: typeof saved.boundSeq === "number" ? saved.boundSeq : 9,
    digestion: typeof saved.digestion === "number" ? saved.digestion : 35,
    quoteIdx: 0,
    drawnPathwayId: null,
    soundOn: false,
    sheetOpen: false,
    currentSheetPid: null,
    worldMounted: false,
    episodesMounted: false
  };

  function persist() {
    try {
      localStorage.setItem("lotm_state", JSON.stringify({
        sealedSpoilers: state.sealedSpoilers,
        boundPathwayId: state.boundPathwayId,
        boundSeq: state.boundSeq,
        digestion: state.digestion
      }));
    } catch {}
  }

  // ---------- NATIVE ANDROID BRIDGE ----------
  function haptic(type = "light") {
    try {
      if (window.AndroidBridge && window.AndroidBridge.haptic) {
        window.AndroidBridge.haptic(type);
      } else if (navigator.vibrate) {
        navigator.vibrate(type === "heavy" ? 38 : type === "medium" ? 20 : 10);
      }
    } catch {}
  }

  function nativeShare(text) {
    try {
      if (window.AndroidBridge && window.AndroidBridge.share) {
        window.AndroidBridge.share(text);
        return;
      }
      if (navigator.share) {
        navigator.share({ title: "Lord of the Mysteries", text });
        return;
      }
    } catch {}
    showToast("Pathway lore copied above the Gray Fog.");
  }

  // ---------- INIT VFX ENGINE ----------
  const fxCanvas = document.getElementById("fx-canvas");
  try {
    FX()?.init?.(fxCanvas);
    FX()?.setMood?.("sanctum");
  } catch {}

  function currentAudioMood() {
    if (state.tab === "world") {
      try {
        const ws = WORLD()?.getState?.();
        if (ws && ws.zone) return ws.zone;
      } catch {}
      return "tingen";
    }
    return moodForTab(state.tab);
  }

  function syncSoundBtn() {
    const soundBtn = document.getElementById("sound-toggle");
    const label = document.getElementById("sound-label");
    if (soundBtn) soundBtn.classList.toggle("sound-on", state.soundOn);
    if (label) label.textContent = state.soundOn ? "On" : "Sound";
  }

  function enableAudio(on) {
    state.soundOn = !!on;
    syncSoundBtn();
    try {
      AUDIO()?.init?.();
      AUDIO()?.setEnabled?.(state.soundOn);
      if (state.soundOn) AUDIO()?.setMood?.(currentAudioMood());
    } catch {}
  }

  // ---------- HELPERS ----------
  const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const getPathway = id => PATHWAYS.find(p => p.id === id) || PATHWAYS[0];
  const getPathwayIndex = id => Math.max(0, PATHWAYS.findIndex(p => p.id === id));

  let toastTimer = null;
  function showToast(msg, dur = 2400) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), dur);
  }

  function centerCoords() {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  // ---------- PLAYER RPG HUD BADGE ----------
  function renderPlayerBadge() {
    const gStats = GAME()?.getStats?.() || { coins: 0, xp: 0, rank: "Seeker" };
    let worldCoins = 0;
    try {
      const ws = WORLD()?.getState?.();
      if (ws && typeof ws.coins === "number") worldCoins = ws.coins;
    } catch {}
    const totalCoins = Math.max(Number(gStats.coins || 0), worldCoins);
    const rankEl = document.getElementById("hud-rank");
    const coinsEl = document.getElementById("hud-coins");
    if (rankEl) rankEl.textContent = gStats.rank || "Seeker";
    if (coinsEl) coinsEl.textContent = `\u00A3${totalCoins.toLocaleString()}`;
  }

  // ---------- BIND PATHWAY HELPER ----------
  function bindPathwayToSoul(pid, opts = {}) {
    const p = getPathway(pid);
    state.boundPathwayId = p.id;
    state.boundSeq = 9;
    if (opts.resetDigestion !== false) state.digestion = 15;
    persist();
    renderBoundBanner();
    renderVial();
    renderPlayerBadge();

    try { WORLD()?.setBoundPathway?.(state.boundPathwayId, state.boundSeq); } catch {}

    if (opts.silent) return;

    const c = centerCoords();
    haptic("heavy");
    try {
      AUDIO()?.playAscend?.();
      FX()?.shockwave?.(c.x, c.y, "#f5dda2", 180);
      FX()?.burst?.(c.x, c.y, "#f5dda2", 28);
      FX()?.runes?.(c.x, c.y, 8, "#f5dda2");
      FX()?.flash?.("rgba(245,221,162,0.18)", 260);
    } catch {}
    showToast(`Bound to the ${p.name} Pathway!`);
  }

  // ---------- SHARED REWARD HANDLER (GAME HUB + 2D WORLD) ----------
  function handleReward({ coins = 0, digestion = 0, xp = 0, label = "" } = {}, opts = {}) {
    const prevDig = state.digestion;
    if (digestion > 0) {
      state.digestion = Math.min(100, state.digestion + digestion);
      persist();
    }
    renderVial();
    renderBoundBanner();
    renderPlayerBadge();

    const reachedFull = state.digestion === 100 && prevDig < 100;
    if (!opts.quietVfx && state.tab !== "world") {
      const c = centerCoords();
      try {
        if (reachedFull) AUDIO()?.playAscend?.();
        FX()?.burst?.(c.x, c.y - 40, "#f5dda2", reachedFull ? 28 : 14);
        if (reachedFull) {
          FX()?.shockwave?.(c.x, c.y - 40, "#f5dda2", 180);
          FX()?.runes?.(c.x, c.y - 40, 8, "#f5dda2");
        }
      } catch {}
    } else if (reachedFull) {
      try { AUDIO()?.playAscend?.(); } catch {}
    }
    haptic(reachedFull ? "heavy" : "medium");

    const parts = [];
    if (coins) parts.push(`+\u00A3${coins}`);
    if (digestion) parts.push(`+${digestion}% Digestion`);
    if (xp) parts.push(`+${xp} XP`);
    const msg = label
      ? `${label}${parts.length ? " \u00B7 " + parts.join(" ") : ""}`
      : (parts.length ? parts.join(" \u00B7 ") : "Reward claimed!");
    showToast(reachedFull ? `${msg} — Ready to Ascend!` : msg, 2800);
  }

  // ---------- ENGINE LIFECYCLE SYNC (WORLD / EPISODES / FX) ----------
  function syncWorldPlayback() {
    const splashDismissed = splash && splash.classList.contains("dismissed");
    const runWorld = splashDismissed && state.tab === "world" && !state.sheetOpen;
    const runEpisodes = splashDismissed && state.tab === "episodes" && !state.sheetOpen;
    try {
      if (runWorld) WORLD()?.resume?.();
      else WORLD()?.pause?.();
    } catch {}
    try {
      if (runEpisodes) EPISODES()?.resume?.();
      else EPISODES()?.pause?.();
    } catch {}
    try {
      if (state.tab === "world") FX()?.pause?.();
      else FX()?.resume?.();
    } catch {}
  }

  function syncWorldBodyClass() {
    document.body.classList.toggle("world-active", state.tab === "world");
  }

  // ---------- OPENING SPLASH ----------
  const splash = document.getElementById("ritual-splash");
  document.getElementById("enter-fog-btn").addEventListener("click", () => {
    haptic("heavy");
    splash.classList.add("dismissed");

    // Automatically unlock immersive procedural audio on opening ritual gesture
    enableAudio(true);

    // Ensure Interactive World is active & resumed
    syncWorldBodyClass();
    syncWorldPlayback();

    const c = centerCoords();
    try {
      AUDIO()?.playAscend?.();
      if (state.tab !== "world") {
        FX()?.flash?.("rgba(245,221,162,0.32)", 420);
        FX()?.shockwave?.(c.x, c.y, "#f5dda2", 220);
        FX()?.burst?.(c.x, c.y, "#f5dda2", 38);
        FX()?.runes?.(c.x, c.y, 12, "#f5dda2");
        FX()?.screenShake?.(7, 260);
      }
    } catch {}

    setTimeout(() => {
      if (state.tab === "world") {
        showToast("Drag to walk \u00B7 Tap \u26A1 to Cast \u00B7 \uD83D\uDC41 Spirit Vision", 3400);
      } else {
        showToast("Swipe left/right to browse Episodes, Pathways & Codex", 3000);
      }
    }, 400);
  });

  const replayBtn = document.getElementById("replay-ritual-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      haptic("medium");
      try { AUDIO()?.playWhisper?.(); } catch {}
      splash.classList.remove("dismissed");
      syncWorldPlayback();
    });
  }

  // ---------- TOP BAR ACTIONS ----------
  const soundBtn = document.getElementById("sound-toggle");
  soundBtn.addEventListener("click", () => {
    haptic("light");
    const next = !state.soundOn;
    enableAudio(next);
    if (next) {
      try { AUDIO()?.playMagicCast?.(587.33); } catch {}
      showToast("Ambient Gray Fog awakened.");
    } else {
      showToast("Sanctum silenced.");
    }
  });

  const spoilerBtn = document.getElementById("spoiler-toggle");
  function syncSpoilerBtn() {
    spoilerBtn.classList.toggle("active", state.sealedSpoilers);
    document.getElementById("spoiler-label").textContent = state.sealedSpoilers ? "Sealed" : "Unsealed";
  }
  syncSpoilerBtn();
  spoilerBtn.addEventListener("click", e => {
    haptic("medium");
    state.sealedSpoilers = !state.sealedSpoilers;
    persist();
    syncSpoilerBtn();
    renderPathways();
    renderChronicle();
    try {
      AUDIO()?.playWaxCrack?.();
      if (state.tab !== "world") {
        FX()?.burst?.(e.clientX || window.innerWidth - 60, e.clientY || 44, "#ee5c68", 16);
      }
    } catch {}
    showToast(state.sealedSpoilers ? "Wax Seal active — late spoilers blurred." : "Wax Seals broken — all truths revealed.");
  });

  // ---------- TAB NAVIGATION & SWIPE INDICATOR ----------
  function syncSwipeDots() {
    document.querySelectorAll(".swipe-dot").forEach(d => {
      d.classList.toggle("active", d.dataset.tab === state.tab);
    });
  }

  function moodForTab(tabId) {
    if (tabId === "episodes") return "backlund";
    if (tabId === "codex") return state.codexPane === "sefirot" ? "sefirot" : "chronicle";
    return tabId;
  }

  let tabAnimTimer = null;
  function switchTab(tabId, focusEl, opts = {}) {
    if (!TAB_ORDER.includes(tabId)) return;
    const prevIdx = TAB_ORDER.indexOf(state.tab);
    const nextIdx = TAB_ORDER.indexOf(tabId);
    const dir = opts.dir !== undefined ? opts.dir : (nextIdx === prevIdx ? 0 : (nextIdx > prevIdx ? 1 : -1));

    state.tab = tabId;
    syncWorldBodyClass();

    document.querySelectorAll(".screen").forEach(s => {
      const isTarget = s.id === `screen-${tabId}`;
      s.classList.remove("dragging", "slide-from-left", "slide-from-right");
      s.style.transform = "";
      s.style.opacity = "";
      s.classList.toggle("active", isTarget);
      if (isTarget && dir !== 0 && tabId !== "world") {
        void s.offsetWidth;
        s.classList.add(dir > 0 ? "slide-from-right" : "slide-from-left");
        clearTimeout(tabAnimTimer);
        tabAnimTimer = setTimeout(() => {
          s.classList.remove("slide-from-right", "slide-from-left");
        }, 360);
      }
    });

    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    syncSwipeDots();
    syncWorldPlayback();

    if (tabId === "divination") renderPlayerBadge();

    haptic("light");
    try {
      const vel = opts.velocity || 1;
      if (tabId !== "world") {
        FX()?.setSwipeMomentum?.(dir !== 0 ? -dir * 26 * vel : 0);
        FX()?.setMood?.(tabId === "episodes" ? "chronicle" : moodForTab(tabId));
      }
      AUDIO()?.playSwipe?.(vel);
      AUDIO()?.setMood?.(currentAudioMood());
    } catch {}

    if (focusEl && tabId !== "world") {
      setTimeout(() => {
        const targetId = focusEl === "pendulum" ? "card-pendulum" : focusEl === "tarot" ? "card-tarot" : "game-hub-root";
        const target = document.getElementById(targetId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: focusEl === "games" ? "start" : "center" });
      }, 120);
    } else if (!opts.preserveScroll && tabId !== "world") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-jump-tab]").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab, btn.dataset.focus));
  });
  document.querySelectorAll(".swipe-dot").forEach(dot => {
    dot.addEventListener("click", () => switchTab(dot.dataset.tab));
  });
  document.getElementById("swipe-prev-tab").addEventListener("click", () => {
    const i = TAB_ORDER.indexOf(state.tab);
    if (i > 0) switchTab(TAB_ORDER[i - 1], null, { dir: -1, velocity: 1.0 });
  });
  document.getElementById("swipe-next-tab").addEventListener("click", () => {
    const i = TAB_ORDER.indexOf(state.tab);
    if (i < TAB_ORDER.length - 1) switchTab(TAB_ORDER[i + 1], null, { dir: 1, velocity: 1.0 });
  });

  // ---------- HORIZONTAL SWIPE ENGINE (PATHWAYS ↔ BOOK 1 ↔ TRIALS ↔ SEFIROT) ----------
  // Disabled on `world` tab so drag-to-walk joystick & touch controls own the entire world arena.
  const appShell = document.getElementById("app-shell");
  let suppressClickUntil = 0;

  document.addEventListener("click", e => {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  const TAB_SWIPE_IGNORE = [
    ".chip-row",
    ".gm-chip-row",
    "input",
    "textarea",
    "select",
    "[data-no-tab-swipe]",
    ".swipe-deck-stage",
    ".fate-card.is-top",
    ".rune-canvas-wrap",
    ".duel-arena",
    ".ep-player",
    ".ep-player-overlay",
    ".ep-stage",
    ".ep-batch-row",
    "#ep-player",
    "#world-root",
    "#bottom-nav",
    "#top-bar",
    "#swipe-indicator"
  ].join(",");

  let tabSwipe = null;

  appShell.addEventListener("pointerdown", e => {
    if (e.isPrimary === false) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!splash.classList.contains("dismissed")) return;
    if (state.sheetOpen || state.tab === "world" || isEpisodePlayerOpen()) return;
    if (e.target && e.target.closest && e.target.closest(TAB_SWIPE_IGNORE)) return;

    tabSwipe = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      startTime: performance.now(),
      locked: false,
      cancelled: false,
      screen: document.getElementById(`screen-${state.tab}`)
    };
  }, { passive: true });

  appShell.addEventListener("pointermove", e => {
    if (!tabSwipe || e.pointerId !== tabSwipe.id || tabSwipe.cancelled) return;
    const dx = e.clientX - tabSwipe.startX;
    const dy = e.clientY - tabSwipe.startY;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (!tabSwipe.locked) {
      if (ady > 10 && ady > adx * 1.15) {
        tabSwipe.cancelled = true;
        return;
      }
      if (adx > 14 && adx >= ady * 1.25) {
        tabSwipe.locked = true;
        if (tabSwipe.screen) tabSwipe.screen.classList.add("dragging");
      } else {
        return;
      }
    }

    const stepDx = e.clientX - tabSwipe.lastX;
    tabSwipe.lastX = e.clientX;

    const idx = TAB_ORDER.indexOf(state.tab);
    const atLeftEdge = idx <= 1 && dx > 0;
    const atRightEdge = idx === TAB_ORDER.length - 1 && dx < 0;
    const tx = (atLeftEdge || atRightEdge) ? dx * 0.24 : dx * 0.85;

    if (tabSwipe.screen) {
      tabSwipe.screen.style.transform = `translate3d(${tx}px, 0, 0)`;
      tabSwipe.screen.style.opacity = String(Math.max(0.55, 1 - Math.abs(tx) / 520));
    }

    try {
      FX()?.setSwipeMomentum?.(stepDx * 1.35);
      FX()?.trail?.(e.clientX, e.clientY, "#f5dda2");
    } catch {}
  }, { passive: true });

  function finishTabSwipe(e) {
    if (!tabSwipe || (e && e.pointerId !== undefined && e.pointerId !== tabSwipe.id)) return;
    const s = tabSwipe;
    tabSwipe = null;

    const scr = s.screen;
    if (!s.locked || !scr) return;

    const isCancel = e && e.type === "pointercancel";
    const endX = (!isCancel && e) ? e.clientX : s.lastX;
    const dx = endX - s.startX;
    const dt = Math.max(60, performance.now() - s.startTime);
    const vx = dx / dt;
    const idx = TAB_ORDER.indexOf(state.tab);
    const distThreshold = Math.min(82, window.innerWidth * 0.19);
    const velThreshold = 0.42;

    suppressClickUntil = Date.now() + 260;

    if ((dx < -distThreshold || vx < -velThreshold) && idx < TAB_ORDER.length - 1) {
      switchTab(TAB_ORDER[idx + 1], null, { dir: 1, velocity: Math.min(2.2, Math.max(0.75, Math.abs(vx) * 2.1)) });
      return;
    }
    if ((dx > distThreshold || vx > velThreshold) && idx > 1) {
      switchTab(TAB_ORDER[idx - 1], null, { dir: -1, velocity: Math.min(2.2, Math.max(0.75, Math.abs(vx) * 2.1)) });
      return;
    }

    // Spring back gracefully
    scr.classList.remove("dragging");
    scr.style.transition = "transform 0.24s cubic-bezier(0.2, 0.85, 0.25, 1), opacity 0.2s ease";
    scr.style.transform = "translate3d(0, 0, 0)";
    scr.style.opacity = "1";
    setTimeout(() => {
      scr.style.transition = "";
      scr.style.transform = "";
      scr.style.opacity = "";
    }, 260);
  }

  appShell.addEventListener("pointerup", finishTabSwipe, { passive: true });
  appShell.addEventListener("pointercancel", finishTabSwipe, { passive: true });

  // ---------- QUOTE SEAL & BOUND BANNER ----------
  function renderQuote() {
    const q = QUOTES[state.quoteIdx];
    const tEl = document.getElementById("quote-text");
    const sEl = document.getElementById("quote-src");
    if (tEl) tEl.textContent = `\u201C${q.text}\u201D`;
    if (sEl) sEl.textContent = `\u2014 ${q.source}`;
  }
  renderQuote();
  const quoteSeal = document.getElementById("quote-seal");
  if (quoteSeal) {
    quoteSeal.addEventListener("click", e => {
      haptic("light");
      try {
        AUDIO()?.playMagicCast?.(523.25);
        FX()?.burst?.(e.clientX, e.clientY, "#f5dda2", 12);
      } catch {}
      state.quoteIdx = (state.quoteIdx + 1) % QUOTES.length;
      renderQuote();
    });
  }

  function renderBoundBanner() {
    const el = document.getElementById("bound-banner");
    if (!el) return;
    const p = getPathway(state.boundPathwayId);
    const seqObj = p.sequences.find(s => s.seq === state.boundSeq) || p.sequences[0];
    el.innerHTML = `
      <img src="${p.img}" alt="${esc(p.name)}" class="bound-thumb" />
      <div class="bound-meta font-ui">
        <div style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:var(--crimson-bright);">Your Bound Pathway</div>
        <div class="font-display" style="font-size:18px;color:var(--gold-bright);font-weight:700;">${esc(p.name)} &middot; Seq ${seqObj.seq}</div>
        <div style="font-size:11.5px;color:var(--ink-soft);margin-top:1px;">${esc(seqObj.name)} &mdash; <span class="font-mono">${state.digestion}%</span> digested</div>
        <div class="bound-bar-bg"><div class="bound-bar-fill" style="width:${state.digestion}%"></div></div>
      </div>
      <div style="color:var(--gold);font-size:16px;">&#10095;</div>
    `;
  }
  const boundBanner = document.getElementById("bound-banner");
  if (boundBanner) boundBanner.addEventListener("click", () => openSheet(state.boundPathwayId));
  document.querySelectorAll("[data-open-pathway]").forEach(el => {
    el.addEventListener("click", () => openSheet(el.dataset.openPathway));
  });

  // ---------- PATHWAYS DECK + 3D TOUCH TILT ----------
  function renderGroupChips() {
    const el = document.getElementById("pathway-group-chips");
    const items = [{ id: "all", name: "All 22" }, ...SEFIROT_GROUPS.map(g => ({ id: g.id, name: g.name }))];
    el.innerHTML = items.map(it =>
      `<button type="button" class="chip ${state.groupFilter === it.id ? "active" : ""}" data-g="${it.id}">${esc(it.name)}</button>`
    ).join("");
    el.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      try { AUDIO()?.playClick?.(); } catch {}
      state.groupFilter = b.dataset.g;
      renderGroupChips();
      renderPathways();
    }));
  }

  function attachCardTilt(card) {
    let active = false;
    function applyTilt(clientX, clientY) {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const ry = (px - 0.5) * 14;
      const rx = (0.5 - py) * 14;
      card.classList.add("tilting");
      card.style.setProperty("--foil-x", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--foil-y", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--foil-opacity", "1");
      card.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    }
    function resetTilt() {
      active = false;
      card.classList.remove("tilting");
      card.style.setProperty("--foil-opacity", "0");
      card.style.transform = "";
    }
    card.addEventListener("pointerdown", e => {
      active = true;
      applyTilt(e.clientX, e.clientY);
    }, { passive: true });
    card.addEventListener("pointermove", e => {
      if (tabSwipe && tabSwipe.locked) { resetTilt(); return; }
      if (active || e.pointerType === "mouse") applyTilt(e.clientX, e.clientY);
    }, { passive: true });
    card.addEventListener("pointerup", resetTilt, { passive: true });
    card.addEventListener("pointercancel", resetTilt, { passive: true });
    card.addEventListener("pointerleave", resetTilt, { passive: true });
  }

  function renderPathways() {
    const q = state.pathwayQuery.trim().toLowerCase();
    const list = PATHWAYS.filter(p => {
      if (state.groupFilter !== "all" && p.group !== state.groupFilter) return false;
      if (!q) return true;
      return [p.name, ...p.altNames, p.groupLabel, p.sefirah, p.notable, ...p.sequences.map(s => `${s.seq} ${s.name} ${s.alt}`)]
        .join(" ").toLowerCase().includes(q);
    });
    document.getElementById("pathway-count").textContent = `Showing ${list.length} of 22 pathways — tilt or tap any card`;
    const grid = document.getElementById("tarot-grid");
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--ink-muted);" class="font-ui">No pathway echoes in the fog.</div>`;
      return;
    }
    const CARD_TINTS = {
      fool: { filter: "brightness(0.84) saturate(1.06)", glow: "rgba(230,195,115,0.22)" },
      error: { filter: "brightness(0.8) saturate(1.08) hue-rotate(-26deg)", glow: "rgba(180,205,120,0.24)" },
      door: { filter: "brightness(0.84) saturate(1.2) hue-rotate(175deg)", glow: "rgba(110,185,255,0.28)" },
      visionary: { filter: "brightness(0.82) saturate(0.85) hue-rotate(190deg)", glow: "rgba(205,220,250,0.24)" },
      sun: { filter: "brightness(0.95) saturate(1.32) hue-rotate(-8deg)", glow: "rgba(255,205,80,0.34)" },
      tyrant: { filter: "brightness(0.84) saturate(1.25) hue-rotate(165deg)", glow: "rgba(80,170,255,0.3)" },
      "white-tower": { filter: "brightness(0.9) saturate(0.55) hue-rotate(155deg)", glow: "rgba(220,235,255,0.26)" },
      "hanged-man": { filter: "brightness(0.76) saturate(1.35) hue-rotate(-40deg)", glow: "rgba(210,55,70,0.34)" },
      darkness: { filter: "brightness(0.78) saturate(1.1) hue-rotate(25deg)", glow: "rgba(145,120,220,0.28)" },
      death: { filter: "brightness(0.86) saturate(0.65)", glow: "rgba(165,205,200,0.24)" },
      "twilight-giant": { filter: "brightness(0.85) saturate(1.3) hue-rotate(140deg)", glow: "rgba(230,130,65,0.3)" },
      demoness: { filter: "brightness(0.84) saturate(1.25) hue-rotate(290deg)", glow: "rgba(225,105,155,0.28)" },
      "red-priest": { filter: "brightness(0.88) saturate(1.32) hue-rotate(-14deg)", glow: "rgba(240,85,60,0.3)" },
      hermit: { filter: "brightness(0.84) saturate(1.12) hue-rotate(28deg)", glow: "rgba(145,165,240,0.26)" },
      paragon: { filter: "brightness(0.92) saturate(1.28) hue-rotate(-12deg)", glow: "rgba(235,180,95,0.28)" },
      "wheel-of-fortune": { filter: "brightness(0.9) saturate(1.0)", glow: "rgba(220,232,245,0.26)" },
      abyss: { filter: "brightness(0.78) saturate(1.35) hue-rotate(-24deg)", glow: "rgba(220,60,75,0.32)" },
      chained: { filter: "brightness(0.8) saturate(0.75) hue-rotate(30deg)", glow: "rgba(160,150,185,0.24)" },
      "black-emperor": { filter: "brightness(0.76) saturate(0.95) hue-rotate(15deg)", glow: "rgba(155,145,215,0.25)" },
      justiciar: { filter: "brightness(0.92) saturate(1.25) hue-rotate(-10deg)", glow: "rgba(240,205,115,0.28)" },
      mother: { filter: "brightness(0.84) saturate(1.25) hue-rotate(85deg)", glow: "rgba(115,205,120,0.26)" },
      moon: { filter: "brightness(0.86) saturate(1.3)", glow: "rgba(235,85,110,0.3)" }
    };
    const isPillar = p => p.group === "mysteries" || p.group === "god-almighty";
    grid.innerHTML = list.map(p => {
      const seq9 = p.sequences[0];
      const tint = CARD_TINTS[p.id] || { filter: "brightness(0.84)", glow: "rgba(217,178,99,0.2)" };
      const topLabel = isPillar(p) ? "Pillar" : p.sefirah.split(" ")[0];
      return `
        <article class="tarot-card" data-pid="${p.id}" style="box-shadow:0 12px 26px rgba(0,0,0,0.65), inset 0 0 36px ${tint.glow};">
          <img src="${p.img}" alt="${esc(p.name)}" loading="lazy" style="filter:${tint.filter};" />
          <div class="tarot-tint" style="background:radial-gradient(circle at 50% 28%, ${tint.glow}, transparent 60%), linear-gradient(180deg, rgba(5,4,8,0.52) 0%, rgba(5,4,8,0.06) 38%, rgba(5,4,8,0.92) 86%, rgba(5,4,8,0.98) 100%);"></div>
          <div class="tarot-foil"></div>
          <div class="tarot-inner-border" style="border-color:${tint.glow.replace(/0\.\d+\)/, "0.52)")};"></div>
          <div class="tarot-top font-ui">
            <span class="tarot-roman">${esc(p.roman)}</span>
            <span class="tarot-seq-badge" style="background:rgba(12,9,18,0.72);border-color:${tint.glow.replace(/0\.\d+\)/, "0.6)")};color:var(--gold-bright);">${esc(topLabel)}</span>
          </div>
          <div class="tarot-bottom">
            <div class="tarot-name font-display">${esc(p.name)}</div>
            <div class="tarot-alt">${esc(p.altNames[0].replace(" Pathway",""))}</div>
            <div class="tarot-path-pill font-ui">9: ${esc(seq9.name)}</div>
          </div>
        </article>
      `;
    }).join("");
    grid.querySelectorAll(".tarot-card").forEach(c => {
      attachCardTilt(c);
      c.addEventListener("click", () => openSheet(c.dataset.pid));
    });
  }

  const pSearch = document.getElementById("pathway-search");
  const pClear = document.getElementById("pathway-clear");
  pSearch.addEventListener("input", () => {
    state.pathwayQuery = pSearch.value;
    pClear.classList.toggle("show", !!pSearch.value);
    renderPathways();
  });
  pClear.addEventListener("click", () => {
    pSearch.value = "";
    state.pathwayQuery = "";
    pClear.classList.remove("show");
    renderPathways();
  });

  // ---------- FULLSCREEN PATHWAY GRIMOIRE SHEET + BULLETPROOF SWIPE-DOWN & CYCLING ----------
  const sheet = document.getElementById("pathway-sheet");
  const sheetBody = document.getElementById("sheet-body");
  const sheetDragBar = document.getElementById("sheet-drag-bar");
  let sheetAnimTimer = null;
  let sheetSnapTimer = null;
  let sheetSwipe = null;

  function clearSheetTransforms() {
    clearTimeout(sheetSnapTimer);
    sheet.classList.remove("dragging");
    sheet.style.transition = "";
    sheet.style.transform = "";
    sheet.style.opacity = "";
    sheetBody.style.transition = "";
    sheetBody.style.transform = "";
    sheetBody.style.opacity = "";
  }

  function openSheet(pid, opts = {}) {
    const p = getPathway(pid);
    const dir = opts.dir || 0;
    state.sheetOpen = true;
    state.currentSheetPid = p.id;
    sheetSwipe = null;
    syncWorldPlayback();

    haptic(dir !== 0 ? "light" : "medium");
    try {
      if (dir !== 0) {
        AUDIO()?.playSwipe?.(opts.velocity || 1);
        FX()?.setSwipeMomentum?.(-dir * 30);
      } else {
        AUDIO()?.playCardFlip?.();
      }
    } catch {}

    const neighbors = p.neighbors.length
      ? p.neighbors.map(nid => {
          const np = getPathway(nid);
          return `<button type="button" class="chip active" data-jump-pid="${nid}">${esc(np.name)} &rarr;</button>`;
        }).join("")
      : `<span class="font-ui" style="font-size:11.5px;color:var(--ink-muted);">Solitary Pathway (no switchable neighbors)</span>`;

    const seqHtml = p.sequences.map(s => {
      const cls = s.seq === 0 ? "tier-god" : s.seq <= 2 ? "tier-angel" : s.seq <= 4 ? "tier-saint" : "";
      const blur = state.sealedSpoilers && s.seq <= 2 ? "sealed-blur" : "";
      const tierTag = s.seq === 0 ? "True God" : s.seq <= 2 ? "Angel" : s.seq <= 4 ? "Saint" : s.seq <= 7 ? "Mid" : "Low";
      return `
        <div class="seq-node ${cls}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div class="font-display ${blur}" style="font-size:16.5px;font-weight:700;color:var(--gold-bright);">
              Seq ${s.seq} &middot; ${esc(s.name)}
            </div>
            <span class="font-ui" style="font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-soft);">${tierTag}</span>
          </div>
          <div class="font-ui" style="font-size:11px;font-style:italic;color:var(--gold);margin-top:1px;">aka ${esc(s.alt)}</div>
          <div class="font-ui ${blur}" style="font-size:12px;color:var(--ink-soft);margin-top:5px;line-height:1.45;">${esc(s.desc)}</div>
        </div>
      `;
    }).join("");

    const idx = getPathwayIndex(p.id);
    sheetBody.innerHTML = `
      <div class="sheet-banner">
        <img src="${p.img}" alt="${esc(p.name)}" />
        <div class="sheet-banner-grad">
          <div class="font-engraved" style="font-size:10px;color:var(--crimson-bright);">${esc(p.groupLabel)} &middot; ${esc(p.sefirah)} &middot; ${idx + 1}/22</div>
          <h2 class="font-display" style="margin:4px 0 4px;font-size:32px;color:var(--gold-bright);line-height:1.08;">${esc(p.name)} Pathway</h2>
          <div class="font-ui" style="font-size:12px;color:var(--ink-soft);font-style:italic;">${esc(p.altNames.join(" · "))}</div>
        </div>
      </div>

      <div class="sheet-content">
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <button id="bind-btn" class="magic-btn font-engraved" type="button" style="flex:1;">
            ${state.boundPathwayId === p.id ? "Bound to Soul \u2713" : "Bind as My Pathway"}
          </button>
          <button id="share-btn" class="magic-btn font-engraved" type="button" style="width:auto;padding:13px 16px;background:rgba(16,12,24,0.9);">Share</button>
        </div>

        <p class="font-ui" style="font-size:13px;line-height:1.58;color:var(--ink);margin:0 0 12px;">${esc(p.summary)}</p>

        <div class="gothic-panel font-ui" style="padding:13px 14px;font-size:12px;line-height:1.55;margin-bottom:12px;">
          <div><strong style="color:var(--gold);">Organizations:</strong> <span style="color:var(--ink-soft);">${esc(p.orgs)}</span></div>
          <div style="margin-top:6px;"><strong style="color:var(--gold);">Mythical Creature Form:</strong> <span style="color:var(--ink-soft);">${esc(p.mythicalForm)}</span></div>
          <div style="margin-top:6px;"><strong style="color:var(--gold);">Notable Figures:</strong> <span style="color:var(--ink-soft);">${esc(p.notable)}</span></div>
        </div>

        <div style="margin-bottom:12px;">
          <div class="font-engraved" style="font-size:10px;color:var(--ink-muted);margin-bottom:6px;">Neighboring Switchable Paths</div>
          <div class="chip-row font-ui">${neighbors}</div>
        </div>

        <div class="divider-rune font-engraved">Core Authorities</div>
        <div class="gothic-panel font-ui" style="padding:12px 14px;">
          ${p.powers.map(pw => `<div style="font-size:12.5px;color:var(--ink-soft);padding:4px 0;display:flex;gap:8px;"><span style="color:var(--gold);">&#10022;</span><span>${esc(pw)}</span></div>`).join("")}
        </div>

        <div class="divider-rune font-engraved">Sequence Ladder (9 &rarr; 0)</div>
        <div class="seq-ladder">${seqHtml}</div>

        <div class="gothic-panel font-ui" style="padding:13px 14px;margin-top:14px;border-left:3px solid var(--crimson-bright);">
          <div class="font-engraved" style="font-size:10px;color:var(--crimson-bright);margin-bottom:4px;">Apotheosis Ritual (Seq 0)</div>
          <div class="sealed-blur ${state.sealedSpoilers ? "" : "broken"}" style="font-size:12.5px;color:var(--ink-soft);line-height:1.5;">${esc(p.ritualNote)}</div>
        </div>
      </div>
    `;

    clearSheetTransforms();
    sheetBody.classList.remove("sheet-slide-left", "sheet-slide-right");
    if (dir !== 0) {
      void sheetBody.offsetWidth;
      sheetBody.classList.add(dir > 0 ? "sheet-slide-left" : "sheet-slide-right");
      clearTimeout(sheetAnimTimer);
      sheetAnimTimer = setTimeout(() => sheetBody.classList.remove("sheet-slide-left", "sheet-slide-right"), 320);
    }

    sheet.scrollTop = 0;
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");

    document.getElementById("bind-btn").addEventListener("click", () => {
      bindPathwayToSoul(p.id);
      const b = document.getElementById("bind-btn");
      if (b) b.textContent = "Bound to Soul \u2713";
    });

    document.getElementById("share-btn").addEventListener("click", () => {
      haptic("light");
      try { AUDIO()?.playClick?.(); } catch {}
      const seqList = p.sequences.map(s => `Seq ${s.seq}: ${s.name}`).join("\n");
      nativeShare(`Lord of the Mysteries — ${p.name} Pathway (${p.groupLabel})\n\n${p.summary}\n\n${seqList}`);
    });

    sheet.querySelectorAll("[data-jump-pid]").forEach(btn => {
      btn.addEventListener("click", () => openSheet(btn.dataset.jumpPid, { dir: 1 }));
    });
    sheet.querySelectorAll(".sealed-blur").forEach(el => {
      el.addEventListener("click", e => {
        el.classList.toggle("broken");
        haptic("light");
        try {
          AUDIO()?.playWaxCrack?.();
          if (state.tab !== "world") FX()?.burst?.(e.clientX, e.clientY, "#ee5c68", 10);
        } catch {}
      });
    });
  }

  function cycleSheetPathway(step, velocity = 1) {
    if (!state.sheetOpen) return;
    const idx = getPathwayIndex(state.currentSheetPid);
    const nextIdx = (idx + step + PATHWAYS.length) % PATHWAYS.length;
    openSheet(PATHWAYS[nextIdx].id, { dir: step, velocity });
  }

  function closeSheet() {
    if (!state.sheetOpen) return;
    state.sheetOpen = false;
    sheetSwipe = null;
    haptic("light");
    try { AUDIO()?.playSwipe?.(0.7); } catch {}
    clearSheetTransforms();
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    syncWorldPlayback();
  }

  document.getElementById("sheet-close-btn").addEventListener("click", closeSheet);
  document.getElementById("sheet-prev-btn").addEventListener("click", () => cycleSheetPathway(-1, 1.0));
  document.getElementById("sheet-next-btn").addEventListener("click", () => cycleSheetPathway(1, 1.0));

  // Sheet gesture handler:
  // - Forgiving pull-down from #sheet-drag-bar or .sheet-banner ALWAYS dismisses when dragging down.
  // - Anywhere else in #pathway-sheet: when scrollTop <= 2 and pulling DOWN, pulls sheet down to dismiss;
  //   when dragging UP, yields immediately to native smooth scrolling!
  // - Swipe LEFT/RIGHT cycles pathways (0 ↔ 21).
  const SHEET_SWIPE_IGNORE = ".chip-row, .sheet-close-btn, .sheet-swipe-pill, input, textarea, [data-no-tab-swipe]";

  function beginSheetSwipe(id, x, y, target, kind) {
    if (!state.sheetOpen) return;
    if (target && target.closest && target.closest(SHEET_SWIPE_IGNORE)) return;
    const fromTopBar = !!(target && target.closest && target.closest("#sheet-drag-bar"));
    const fromBanner = !!(target && target.closest && target.closest(".sheet-banner"));
    sheetSwipe = {
      id,
      kind,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      startTime: performance.now(),
      startScrollTop: sheet.scrollTop,
      fromTopBar,
      fromBanner,
      mode: fromTopBar ? "down" : null
    };
    if (fromTopBar) {
      clearTimeout(sheetSnapTimer);
      sheet.classList.add("dragging");
    }
  }

  function moveSheetSwipe(x, y, e) {
    if (!sheetSwipe) return;
    const dx = x - sheetSwipe.startX;
    const dy = y - sheetSwipe.startY;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (!sheetSwipe.mode) {
      if (adx > 12 && adx > ady * 1.15) {
        sheetSwipe.mode = "horiz";
      } else if (
        dy > 8 &&
        dy > adx * 1.1 &&
        (sheetSwipe.fromBanner ? sheet.scrollTop <= 6 : (sheetSwipe.startScrollTop <= 2 && sheet.scrollTop <= 2))
      ) {
        sheetSwipe.mode = "down";
        clearTimeout(sheetSnapTimer);
        sheet.classList.add("dragging");
      } else if (dy < -8) {
        // User intends to scroll content downward — never interfere!
        sheetSwipe = null;
        return;
      } else {
        return;
      }
    }

    if (e && e.cancelable) e.preventDefault();

    if (sheetSwipe.mode === "horiz") {
      const stepDx = x - sheetSwipe.lastX;
      sheetSwipe.lastX = x;
      sheetSwipe.lastY = y;
      sheetBody.style.transform = `translate3d(${dx * 0.72}px, 0, 0)`;
      sheetBody.style.opacity = String(Math.max(0.45, 1 - adx / 460));
      try {
        if (state.tab !== "world") {
          FX()?.setSwipeMomentum?.(stepDx * 1.3);
          FX()?.trail?.(x, y, "#f5dda2");
        }
      } catch {}
    } else if (sheetSwipe.mode === "down") {
      sheetSwipe.lastX = x;
      sheetSwipe.lastY = y;
      const pull = Math.max(0, dy);
      sheet.style.transform = `translate3d(0, ${pull}px, 0)`;
      sheet.style.opacity = String(Math.max(0.38, 1 - pull / 560));
    }
  }

  function finishSheetSwipe(endX, endY, isCancel) {
    if (!sheetSwipe) return;
    const s = sheetSwipe;
    sheetSwipe = null;
    if (!s.mode) return;

    const useX = isCancel ? s.lastX : endX;
    const useY = isCancel ? s.lastY : endY;
    const dt = Math.max(60, performance.now() - s.startTime);
    const dx = useX - s.startX;
    const dy = useY - s.startY;
    const vx = dx / dt;
    const vy = dy / dt;

    if (s.mode === "horiz") {
      suppressClickUntil = Date.now() + 260;
      if (dx < -58 || vx < -0.45) {
        cycleSheetPathway(1, Math.min(2.0, Math.max(0.8, Math.abs(vx) * 2)));
        return;
      }
      if (dx > 58 || vx > 0.45) {
        cycleSheetPathway(-1, Math.min(2.0, Math.max(0.8, Math.abs(vx) * 2)));
        return;
      }
      sheetBody.style.transition = "transform 0.22s ease, opacity 0.2s ease";
      sheetBody.style.transform = "";
      sheetBody.style.opacity = "";
      setTimeout(() => { sheetBody.style.transition = ""; }, 240);
    } else if (s.mode === "down") {
      sheet.classList.remove("dragging");
      if (dy > 96 || vy > 0.48) {
        suppressClickUntil = Date.now() + 260;
        closeSheet();
        return;
      }
      // Smooth spring back without leaving stuck inline styles
      sheet.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease";
      sheet.style.transform = "translate3d(0, 0, 0)";
      sheet.style.opacity = "1";
      clearTimeout(sheetSnapTimer);
      sheetSnapTimer = setTimeout(() => {
        sheet.style.transition = "";
        sheet.style.transform = "";
        sheet.style.opacity = "";
      }, 260);
    }
  }

  // Dedicated top drag bar accepts touch & pointer directly
  if (sheetDragBar) {
    sheetDragBar.addEventListener("touchstart", e => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      beginSheetSwipe(t.identifier, t.clientX, t.clientY, sheetDragBar, "touch");
    }, { passive: true });
    sheetDragBar.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      beginSheetSwipe(e.pointerId, e.clientX, e.clientY, sheetDragBar, "mouse");
    }, { passive: true });
  }

  // Primary touch handlers on sheet (non-passive touchmove lets us prevent scroll hijacking on swipe-down at top)
  sheet.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    beginSheetSwipe(t.identifier, t.clientX, t.clientY, e.target, "touch");
  }, { passive: true });

  sheet.addEventListener("touchmove", e => {
    if (!sheetSwipe || sheetSwipe.kind !== "touch") return;
    const t = [...e.touches].find(pt => pt.identifier === sheetSwipe.id);
    if (!t) return;
    moveSheetSwipe(t.clientX, t.clientY, e);
  }, { passive: false });

  sheet.addEventListener("touchend", e => {
    if (!sheetSwipe || sheetSwipe.kind !== "touch") return;
    const t = [...e.changedTouches].find(pt => pt.identifier === sheetSwipe.id);
    finishSheetSwipe(t ? t.clientX : sheetSwipe.lastX, t ? t.clientY : sheetSwipe.lastY, false);
  }, { passive: true });

  sheet.addEventListener("touchcancel", () => {
    if (!sheetSwipe || sheetSwipe.kind !== "touch") return;
    finishSheetSwipe(sheetSwipe.lastX, sheetSwipe.lastY, true);
  }, { passive: true });

  // Mouse pointer fallback
  sheet.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    beginSheetSwipe(e.pointerId, e.clientX, e.clientY, e.target, "mouse");
  }, { passive: true });

  sheet.addEventListener("pointermove", e => {
    if (!sheetSwipe || sheetSwipe.kind !== "mouse" || e.pointerId !== sheetSwipe.id) return;
    moveSheetSwipe(e.clientX, e.clientY, null);
  }, { passive: true });

  sheet.addEventListener("pointerup", e => {
    if (!sheetSwipe || sheetSwipe.kind !== "mouse" || e.pointerId !== sheetSwipe.id) return;
    finishSheetSwipe(e.clientX, e.clientY, false);
  }, { passive: true });

  sheet.addEventListener("pointercancel", () => {
    if (!sheetSwipe || sheetSwipe.kind !== "mouse") return;
    finishSheetSwipe(sheetSwipe.lastX, sheetSwipe.lastY, true);
  }, { passive: true });

  // Android Hardware Back Button hook
  window.handleAndroidBack = () => {
    try {
      if (isEpisodePlayerOpen()) {
        if (typeof EPISODES()?.close === "function") { EPISODES().close(); return true; }
        const closeBtn = document.querySelector(".ep-close-btn, .ep-player-close, [data-ep-close]");
        if (closeBtn) { closeBtn.click(); return true; }
      }
    } catch {}
    if (state.sheetOpen) { closeSheet(); return true; }
    if (state.tab !== "world") { switchTab("world"); return true; }
    return false;
  };

  // ---------- BOOK 1 CHRONICLE ----------
  function renderVolumeChips() {
    const el = document.getElementById("volume-chips");
    const items = [{ id: "all", label: "All 8 Volumes" }, ...VOLUMES.map(v => ({ id: String(v.id), label: `Vol ${v.id}: ${v.title.split(": ")[1]}` }))];
    el.innerHTML = items.map(it =>
      `<button type="button" class="chip ${state.volFilter === it.id ? "active" : ""}" data-v="${it.id}">${esc(it.label)}</button>`
    ).join("");
    el.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      try { AUDIO()?.playClick?.(); } catch {}
      state.volFilter = b.dataset.v;
      renderVolumeChips();
      renderChronicle();
    }));

    const fEl = document.getElementById("faction-chips");
    const facs = ["all", "Tarot Club", "Nighthawks / Evernight", "True Gods / Angels", "Secret Orders", "Sea & Backlund"];
    fEl.innerHTML = facs.map(f =>
      `<button type="button" class="chip ${state.factionFilter === f ? "active" : ""}" data-f="${esc(f)}">${f === "all" ? "All Factions" : esc(f)}</button>`
    ).join("");
    fEl.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      try { AUDIO()?.playClick?.(); } catch {}
      state.factionFilter = b.dataset.f;
      renderVolumeChips();
      renderChronicle();
    }));
  }

  function renderChronicle() {
    const q = state.charQuery.trim().toLowerCase();
    const list = CHARACTERS.filter(c => {
      if (state.volFilter !== "all" && String(c.volume) !== state.volFilter) return false;
      if (state.factionFilter !== "all" && c.faction !== state.factionFilter) return false;
      if (!q) return true;
      return [c.name, c.aliases, c.pathway, c.faction, c.progression, c.summary, `ch ${c.firstChapter}`, `ch.${c.firstChapter}`]
        .join(" ").toLowerCase().includes(q);
    }).sort((a, b) => a.firstChapter - b.firstChapter);

    const out = document.getElementById("char-list");
    if (!list.length) {
      out.innerHTML = `<div style="text-align:center;padding:30px;color:var(--ink-muted);" class="font-ui">No chronicled souls match that seal.</div>`;
      return;
    }

    const vols = VOLUMES.filter(v => list.some(c => c.volume === v.id));
    out.innerHTML = vols.map(v => {
      const chars = list.filter(c => c.volume === v.id);
      return `
        <div class="vol-header">
          <div class="vol-title font-display">${esc(v.title)}</div>
          <div class="vol-range font-mono">${esc(v.chapters)}</div>
        </div>
        <div class="font-ui" style="font-size:11.5px;color:var(--ink-muted);margin:-4px 0 10px;line-height:1.45;">
          <strong style="color:var(--gold);">${esc(v.setting)}:</strong> ${esc(v.theme)}
        </div>
        ${chars.map(c => {
          const blur = state.sealedSpoilers && c.spoiler ? "sealed-blur" : "";
          const portrait = CHARACTER_PORTRAITS[c.name] || "";
          const inner = `
            <div class="char-top">
              <div style="min-width:0;">
                <div class="char-name font-display">${esc(c.name)}</div>
                <div class="char-aliases font-ui">${esc(c.aliases)}</div>
              </div>
              <span class="char-ch-badge font-mono">Ch. ${c.firstChapter}</span>
            </div>
            <span class="char-path-tag font-ui">${esc(c.pathway)} &middot; ${esc(c.faction)}</span>
            <div class="char-desc font-ui ${blur}">${esc(c.summary)}</div>
            <div class="char-prog font-mono ${blur}">${esc(c.progression)}</div>
          `;
          if (portrait) {
            return `
              <article class="gothic-panel char-card char-featured">
                <div class="char-with-portrait">
                  <img src="${portrait}" alt="${esc(c.name)}" class="char-portrait" loading="lazy" />
                  <div class="char-body-col">${inner}</div>
                </div>
              </article>
            `;
          }
          return `<article class="gothic-panel char-card">${inner}</article>`;
        }).join("")}
      `;
    }).join("");

    out.querySelectorAll(".sealed-blur").forEach(el => {
      el.addEventListener("click", e => {
        el.classList.toggle("broken");
        haptic("light");
        try {
          AUDIO()?.playWaxCrack?.();
          if (state.tab !== "world") FX()?.burst?.(e.clientX, e.clientY, "#ee5c68", 10);
        } catch {}
      });
    });
  }

  const cSearch = document.getElementById("char-search");
  const cClear = document.getElementById("char-clear");
  cSearch.addEventListener("input", () => {
    state.charQuery = cSearch.value;
    cClear.classList.toggle("show", !!cSearch.value);
    renderChronicle();
  });
  cClear.addEventListener("click", () => {
    cSearch.value = "";
    state.charQuery = "";
    cClear.classList.remove("show");
    renderChronicle();
  });

  // ---------- DIVINATION: SPIRIT PENDULUM ----------
  let pendulumBusy = false;
  document.getElementById("invoke-pendulum-btn").addEventListener("click", () => {
    if (pendulumBusy) return;
    pendulumBusy = true;
    haptic("heavy");
    const c = centerCoords();
    try {
      AUDIO()?.playWhisper?.();
      FX()?.shockwave?.(c.x, c.y - 40, "#f5dda2", 160);
      FX()?.runes?.(c.x, c.y - 40, 6, "#f5dda2");
    } catch {}
    const tickIv = setInterval(() => {
      try { AUDIO()?.playPendulumTick?.(); } catch {}
    }, 340);

    const arm = document.getElementById("pendulum-arm");
    const res = document.getElementById("pendulum-result");
    arm.className = "pendulum-arm invoking";
    res.innerHTML = `<div style="font-style:italic;color:var(--gold-bright);font-size:13px;">Listening above the Gray Fog&hellip;</div>`;

    setTimeout(() => {
      clearInterval(tickIv);
      const pick = PENDULUM_ANSWERS[Math.floor(Math.random() * PENDULUM_ANSWERS.length)];
      arm.className = "pendulum-arm " + (pick.dir === 1 ? "verdict-yes" : pick.dir === -1 ? "verdict-no" : "");
      res.innerHTML = `
        <div class="font-display" style="font-size:17px;color:${pick.dir === -1 ? "var(--crimson-bright)" : "var(--gold-bright)"};font-weight:700;">${esc(pick.verdict)}</div>
        <div class="font-ui" style="font-size:11.5px;color:var(--ink-soft);margin-top:2px;">${esc(pick.sub)}</div>
      `;
      haptic("medium");
      try {
        AUDIO()?.playMagicCast?.(pick.dir === 1 ? 659.25 : pick.dir === -1 ? 392.0 : 523.25);
        FX()?.burst?.(c.x, c.y - 40, pick.dir === -1 ? "#ee5c68" : "#f5dda2", 22);
      } catch {}
      pendulumBusy = false;
    }, 1750);
  });

  // ---------- DIVINATION: 3D TAROT FLIP ----------
  const flipCard = document.getElementById("flip-card");
  const inspectDrawnBtn = document.getElementById("inspect-drawn-btn");
  function doTarotDraw() {
    haptic("medium");
    try { AUDIO()?.playCardFlip?.(); } catch {}
    const isFlipped = flipCard.classList.contains("flipped");
    if (isFlipped) {
      flipCard.classList.remove("flipped");
      inspectDrawnBtn.style.display = "none";
      setTimeout(() => revealRandomCard(), 420);
    } else {
      revealRandomCard();
    }
  }
  function revealRandomCard() {
    const p = PATHWAYS[Math.floor(Math.random() * PATHWAYS.length)];
    state.drawnPathwayId = p.id;
    document.getElementById("drawn-img").src = p.img;
    document.getElementById("drawn-roman").textContent = `Pathway ${p.roman} · ${p.sefirah}`;
    document.getElementById("drawn-name").textContent = p.name;
    document.getElementById("drawn-seq").textContent = `${p.altNames[0]} · Seq 9: ${p.sequences[0].name}`;
    document.getElementById("drawn-tip").textContent = `\u201C${p.actingTip}\u201D`;
    flipCard.classList.add("flipped");
    inspectDrawnBtn.style.display = "block";
    const c = centerCoords();
    try {
      FX()?.burst?.(c.x, c.y, "#f5dda2", 24);
      FX()?.runes?.(c.x, c.y, 7, "#f5dda2");
      AUDIO()?.playMagicCast?.(587.33);
    } catch {}
    haptic("heavy");
  }
  document.getElementById("flip-stage").addEventListener("click", doTarotDraw);
  document.getElementById("draw-tarot-btn").addEventListener("click", doTarotDraw);
  inspectDrawnBtn.addEventListener("click", () => {
    if (state.drawnPathwayId) openSheet(state.drawnPathwayId);
  });

  // ---------- DIVINATION: ACTING METHOD VIAL ----------
  function renderVial() {
    const p = getPathway(state.boundPathwayId);
    const seqObj = p.sequences.find(s => s.seq === state.boundSeq) || p.sequences[0];
    document.getElementById("vial-pathway-name").textContent = `${p.name} Pathway`;
    document.getElementById("vial-seq-name").textContent = `Sequence ${seqObj.seq} — ${seqObj.name}`;
    document.getElementById("vial-pct").textContent = `${state.digestion}%`;
    document.getElementById("vial-tip").textContent = p.actingTip;
    document.getElementById("vial-liquid").style.height = `${Math.max(8, state.digestion)}%`;
  }
  document.getElementById("act-step-btn").addEventListener("click", () => {
    if (state.digestion >= 100) {
      showToast("Potion fully digested! Tap Ascend \u2191");
      return;
    }
    state.digestion = Math.min(100, state.digestion + 15);
    haptic("medium");
    persist();
    renderVial();
    renderBoundBanner();
    const c = centerCoords();
    if (state.digestion === 100) {
      try {
        AUDIO()?.playAscend?.();
        FX()?.shockwave?.(c.x, c.y, "#f5dda2", 190);
        FX()?.runes?.(c.x, c.y, 10, "#f5dda2");
        FX()?.burst?.(c.x, c.y, "#f5dda2", 28);
      } catch {}
      showToast("Digestion complete! You may advance safely.");
    } else {
      try {
        AUDIO()?.playMagicCast?.(523.25 + state.digestion * 2.5);
        FX()?.burst?.(c.x, c.y, "#f5dda2", 16);
      } catch {}
    }
  });
  document.getElementById("ascend-btn").addEventListener("click", () => {
    if (state.boundSeq <= 0) {
      showToast("You already sit upon a Divine Throne (Seq 0)!");
      return;
    }
    if (state.digestion < 100) {
      haptic("light");
      try { AUDIO()?.playDamage?.(); } catch {}
      showToast("Digest 100% first or risk losing control!");
      return;
    }
    state.boundSeq -= 1;
    state.digestion = 10;
    haptic("heavy");
    persist();
    renderVial();
    renderBoundBanner();
    try { WORLD()?.setBoundPathway?.(state.boundPathwayId, state.boundSeq); } catch {}
    const p = getPathway(state.boundPathwayId);
    const s = p.sequences.find(x => x.seq === state.boundSeq);
    const c = centerCoords();
    try {
      AUDIO()?.playAscend?.();
      FX()?.flash?.("rgba(245,221,162,0.34)", 360);
      FX()?.shockwave?.(c.x, c.y, "#f5dda2", 260);
      FX()?.lightning?.(c.x - 100, 0, c.x + 20, c.y, "#f5dda2");
      FX()?.runes?.(c.x, c.y, 14, "#f5dda2");
      FX()?.burst?.(c.x, c.y, "#f5dda2", 38);
      FX()?.screenShake?.(9, 280);
    } catch {}
    showToast(`Ascended to Seq ${s.seq}: ${s.name}!`);
  });

  // ---------- SEFIROT, LAWS & ARTIFACTS ----------
  function renderSefirot() {
    document.getElementById("sefirot-list").innerHTML = SEFIROT_GROUPS.map(g => `
      <article class="sef-card">
        <div class="sef-hero">
          <img src="${g.img}" alt="${esc(g.name)}" loading="lazy" />
          <div class="sef-hero-grad">
            <div class="font-engraved" style="font-size:10px;color:${g.pillar ? "var(--crimson-bright)" : "var(--gold)"};">${esc(g.tierLabel)} &middot; ${esc(g.sefirah)}</div>
            <div class="font-display" style="font-size:21px;font-weight:700;color:var(--gold-bright);">${esc(g.name)}</div>
          </div>
        </div>
        <div class="sef-body font-ui">
          <div style="font-size:11px;font-style:italic;color:var(--gold);margin-bottom:5px;">${esc(g.symbols)}</div>
          <div style="font-size:12px;line-height:1.5;color:var(--ink-soft);margin-bottom:9px;">${esc(g.summary)}</div>
          <div class="chip-row">
            ${g.pathways.map(pid => {
              const p = getPathway(pid);
              return `<button type="button" class="chip active" data-sef-open="${p.id}">${esc(p.name)}</button>`;
            }).join("")}
          </div>
        </div>
      </article>
    `).join("");
    document.querySelectorAll("[data-sef-open]").forEach(b => {
      b.addEventListener("click", () => openSheet(b.dataset.sefOpen));
    });

    document.getElementById("laws-list").innerHTML = LAWS.map(l => `
      <div class="gothic-panel font-ui" style="padding:13px 14px;margin-bottom:10px;">
        <div class="font-engraved" style="font-size:10px;color:var(--gold);">${esc(l.tag)}</div>
        <div class="font-display" style="font-size:17px;color:var(--ink);font-weight:700;margin:2px 0 5px;">${esc(l.title)}</div>
        <div style="font-size:12px;line-height:1.5;color:var(--ink-soft);">${esc(l.body)}</div>
      </div>
    `).join("");

    document.getElementById("artifacts-list").innerHTML = ARTIFACTS.map(a => `
      <div class="gothic-panel font-ui" style="padding:12px 14px;margin-bottom:9px;border-left:3px solid ${a.color};">
        <div style="font-size:13px;font-weight:700;color:${a.color};letter-spacing:0.06em;">${esc(a.grade)}</div>
        <div style="font-size:12px;line-height:1.48;color:var(--ink-soft);margin-top:3px;">${esc(a.desc)}</div>
      </div>
    `).join("");
  }

  // ---------- MOUNT INTERACTIVE GAME HUB (TRIALS TAB) ----------
  function mountGameHub() {
    const root = document.getElementById("game-hub-root");
    if (!root || !GAME()?.mountHub) return;
    try {
      GAME().mountHub(root, {
        getBoundPathway: () => {
          const p = getPathway(state.boundPathwayId);
          return { ...p, id: p.id, seq: state.boundSeq, digestion: state.digestion };
        },
        openPathway: id => openSheet(id),
        bindPathway: id => bindPathwayToSoul(id, { silent: true }),
        onReward: reward => handleReward(reward),
        toast: msg => showToast(msg)
      });
    } catch (err) {
      console.error("Failed to mount LOTM_GAME hub:", err);
    }
  }

  // ---------- MOUNT INTERACTIVE 2D LOTM WORLD ----------
  function mountWorld() {
    const root = document.getElementById("world-root");
    if (!root || !WORLD()?.mount || state.worldMounted) return;
    try {
      WORLD().mount(root, {
        getBoundPathway: () => {
          const p = getPathway(state.boundPathwayId);
          return { ...p, id: p.id, seq: state.boundSeq, digestion: state.digestion };
        },
        getBoundSeq: () => state.boundSeq,
        openPathway: id => openSheet(id),
        bindPathway: id => bindPathwayToSoul(id, { silent: true }),
        onReward: reward => handleReward(reward, { quietVfx: true }),
        toast: msg => showToast(msg)
      });
      state.worldMounted = true;
      // Start paused until user taps "Enter Sefirah Castle"
      if (splash && !splash.classList.contains("dismissed")) {
        WORLD()?.pause?.();
      }
    } catch (err) {
      console.error("Failed to mount LOTM_WORLD:", err);
    }
  }

  // ---------- MOUNT ANIMATED CHAPTER EPISODES (CH. 300–320) ----------
  function mountEpisodes() {
    const root = document.getElementById("episodes-root");
    if (!root || !EPISODES()?.mount || state.episodesMounted) return;
    try {
      EPISODES().mount(root, {
        onReward: reward => handleReward(reward, { quietVfx: true }),
        openPathway: id => openSheet(id),
        toast: msg => showToast(msg)
      });
      state.episodesMounted = true;
      if (state.tab !== "episodes") EPISODES()?.pause?.();
    } catch (err) {
      console.error("Failed to mount LOTM_EPISODES:", err);
    }
  }

  // ---------- CODEX SUB-SWITCHER (BOOK 1 CHARACTERS / SEFIROT & LAWS) ----------
  function switchCodexPane(pane) {
    state.codexPane = pane === "sefirot" ? "sefirot" : "chars";
    document.querySelectorAll(".codex-tab-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.codexPane === state.codexPane);
    });
    document.querySelectorAll(".codex-pane").forEach(p => {
      p.classList.toggle("active", p.id === `codex-pane-${state.codexPane}`);
    });
    haptic("light");
    try {
      AUDIO()?.playClick?.();
      if (state.tab === "codex") FX()?.setMood?.(state.codexPane === "sefirot" ? "sefirot" : "chronicle");
    } catch {}
  }
  document.querySelectorAll(".codex-tab-btn").forEach(b => {
    b.addEventListener("click", () => switchCodexPane(b.dataset.codexPane));
  });

  // ---------- INIT ----------
  syncWorldBodyClass();
  renderBoundBanner();
  renderGroupChips();
  renderPathways();
  renderVolumeChips();
  renderChronicle();
  renderVial();
  renderSefirot();
  mountGameHub();
  mountWorld();
  mountEpisodes();
  renderPlayerBadge();
  syncSwipeDots();
  syncSoundBtn();
  syncWorldPlayback();
})();
