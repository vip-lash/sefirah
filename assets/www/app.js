(() => {
  const { QUOTES, SEFIROT_GROUPS, PATHWAYS, VOLUMES, LAWS, ARTIFACTS, PENDULUM_ANSWERS } = window.LOTM_DATA;

  // Merge all 220 deep Sequence dossiers & 110+ Book 1 Characters
  const SEQ_LORE = Object.assign({}, window.LOTM_SEQ_LORE_A || {}, window.LOTM_SEQ_LORE_B || {});
  const ALL_CHARACTERS = [
    ...(Array.isArray(window.LOTM_CHARS_EARLY) ? window.LOTM_CHARS_EARLY : []),
    ...(Array.isArray(window.LOTM_CHARS_LATE) ? window.LOTM_CHARS_LATE : [])
  ];

  const TAB_ORDER = ["sanctum", "pathways", "characters", "sefirot", "trials"];
  const AUDIO = () => window.LOTM_AUDIO;
  const FX = () => window.LOTM_FX;
  const GAME = () => window.LOTM_GAME;

  // Realms & Gray Fog lore entries for Sefirot tab
  const REALMS_LORE = [
    {
      tag: "Realm I · Anchor",
      title: "The Material World",
      body: "The physical cosmos of the Fifth Epoch—Northern and Southern Continents, the Five Seas, and the Forsaken Land of the Gods. Gravity, time, and linear causality hold steady here, anchoring low- and mid-sequence Beyonders against madness."
    },
    {
      tag: "Realm II · Astral River",
      title: "The Spirit World",
      body: "A timeless, layered domain overlapping reality without fixed north or south. Seven radiant Lights preside over its currents, where divination traces, wandering spirits, messengers, and Traveler coordinates converge."
    },
    {
      tag: "Realm III · Divine Dominion",
      title: "The Astral World",
      body: "The highest symbolic layer where True Gods hang Their Divine Kingdoms, Orthodox Churches receive prayers, and the Great Barrier holds back the Outer Deities of the cosmos."
    },
    {
      tag: "Sefirah Castle",
      title: "Above the Gray Fog",
      body: "Isolated above even the Spirit World inside an infinite expanse of misty gray fog and crimson stars, Sefirah Castle shelters the long bronze table of twenty-two chairs—the supreme sanctuary of Mr. Fool."
    }
  ];

  // Build flat index of all 220 sequences for instant search & cycling
  const ALL_SEQUENCES = [];
  PATHWAYS.forEach(p => {
    const ordered = [...p.sequences].sort((a, b) => b.seq - a.seq); // 9 → 0
    ordered.forEach(s => {
      const deep = (SEQ_LORE[p.id] && SEQ_LORE[p.id][s.seq]) || null;
      const tier = (deep && deep.tier) || (s.seq === 0 ? "True God" : s.seq <= 2 ? "Angel" : s.seq <= 4 ? "Saint" : s.seq <= 7 ? "Mid" : "Low");
      ALL_SEQUENCES.push({
        pathwayId: p.id,
        pathwayName: p.name,
        pathwayRoman: p.roman,
        pathwayImg: p.img,
        seq: s.seq,
        name: s.name,
        alt: s.alt || "",
        desc: s.desc || "",
        tier,
        tierCls: tierClass(tier),
        deep
      });
    });
  });

  function tierClass(tier) {
    const t = String(tier || "").toLowerCase();
    if (t.includes("god")) return "tier-god";
    if (t.includes("angel")) return "tier-angel";
    if (t.includes("saint")) return "tier-saint";
    if (t.includes("mid")) return "tier-mid";
    return "tier-low";
  }

  function statusClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "alive") return "st-alive";
    if (s === "deceased") return "st-deceased";
    if (s === "slumbering") return "st-slumbering";
    if (s === "corrupted") return "st-corrupted";
    if (s === "sealed") return "st-sealed";
    return "";
  }

  // ---------- PERSISTENT STATE ----------
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem("lotm_state") || "{}"); } catch { return {}; }
  })();

  const state = {
    tab: "sanctum",
    pwMode: "paths", // "paths" | "seqs"
    groupFilter: "all",
    pathwayQuery: "",
    seqQuery: "",
    seqTierFilter: "all",
    volFilter: "all",
    factionFilter: "all",
    pathwayFilter: "all",
    statusFilter: "all",
    charSort: "chapter",
    charGrouped: true,
    charQuery: "",
    sealedSpoilers: !!saved.sealedSpoilers,
    boundPathwayId: saved.boundPathwayId || "fool",
    boundSeq: typeof saved.boundSeq === "number" ? saved.boundSeq : 9,
    digestion: typeof saved.digestion === "number" ? saved.digestion : 35,
    quoteIdx: 0,
    drawnPathwayId: null,
    soundOn: false,
    currentSheetPid: null,
    currentSeqRef: null, // { pathwayId, seq }
    currentCharId: null,
    filteredCharIds: ALL_CHARACTERS.map(c => c.id),
    sheetStack: [] // ["pathway", "sequence", "character"]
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
        navigator.share({ title: "Sefirah — Lord of the Mysteries", text });
        return;
      }
    } catch {}
    showToast("Lore copied above the Gray Fog.");
  }

  // ---------- INIT VFX ENGINE (ACTIVE ON ALL 5 TABS) ----------
  const fxCanvas = document.getElementById("fx-canvas");
  try {
    FX()?.init?.(fxCanvas);
    FX()?.setMood?.("sanctum");
    FX()?.resume?.();
  } catch {}

  function moodForTab(tabId) {
    if (tabId === "characters") return "chronicle";
    if (tabId === "trials") return "divination";
    return tabId;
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
      if (state.soundOn) AUDIO()?.setMood?.(moodForTab(state.tab));
    } catch {}
  }

  // ---------- HELPERS ----------
  const esc = s => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const getPathway = id => PATHWAYS.find(p => p.id === id) || PATHWAYS[0];
  const getPathwayIndex = id => Math.max(0, PATHWAYS.findIndex(p => p.id === id));
  const getCharById = id => ALL_CHARACTERS.find(c => c.id === id) || null;
  const initials = name => String(name || "?").replace(/[^A-Za-z0-9 ]/g, "").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "?";

  function findCharacterByName(raw) {
    if (!raw) return null;
    const clean = String(raw).toLowerCase().replace(/\s*\(.*?\)\s*/g, "").trim();
    if (!clean) return null;
    return ALL_CHARACTERS.find(c => c.name.toLowerCase() === clean)
      || ALL_CHARACTERS.find(c => (c.aliases || []).some(a => a.toLowerCase() === clean))
      || ALL_CHARACTERS.find(c => c.name.toLowerCase().includes(clean) && clean.length >= 4)
      || ALL_CHARACTERS.find(c => clean.includes(c.name.toLowerCase()) && c.name.length >= 4)
      || null;
  }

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

  function renderPlayerBadge() {
    const stats = GAME()?.getStats?.() || { coins: 0, xp: 0, rank: "Seeker" };
    const rankEl = document.getElementById("hud-rank");
    const coinsEl = document.getElementById("hud-coins");
    if (rankEl) rankEl.textContent = stats.rank || "Seeker";
    if (coinsEl) coinsEl.textContent = `\u00A3${Number(stats.coins || 0).toLocaleString()}`;
  }

  // ---------- BIND PATHWAY & SHARED REWARD ----------
  function bindPathwayToSoul(pid, opts = {}) {
    const p = getPathway(pid);
    state.boundPathwayId = p.id;
    state.boundSeq = 9;
    if (opts.resetDigestion !== false) state.digestion = 15;
    persist();
    renderBoundBanner();
    renderVial();
    renderPlayerBadge();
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

  function handleReward({ coins = 0, digestion = 0, xp = 0, label = "" } = {}) {
    const prevDig = state.digestion;
    if (digestion > 0) {
      state.digestion = Math.min(100, state.digestion + digestion);
      persist();
    }
    renderVial();
    renderBoundBanner();
    renderPlayerBadge();
    const reachedFull = state.digestion === 100 && prevDig < 100;
    const c = centerCoords();
    try {
      if (reachedFull) AUDIO()?.playAscend?.();
      FX()?.burst?.(c.x, c.y - 40, "#f5dda2", reachedFull ? 28 : 14);
      if (reachedFull) {
        FX()?.shockwave?.(c.x, c.y - 40, "#f5dda2", 180);
        FX()?.runes?.(c.x, c.y - 40, 8, "#f5dda2");
      }
    } catch {}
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

  // ---------- OPENING SPLASH ----------
  const splash = document.getElementById("ritual-splash");
  document.getElementById("enter-fog-btn").addEventListener("click", () => {
    haptic("heavy");
    splash.classList.add("dismissed");
    enableAudio(true);
    const c = centerCoords();
    try {
      AUDIO()?.playAscend?.();
      FX()?.flash?.("rgba(245,221,162,0.3)", 380);
      FX()?.shockwave?.(c.x, c.y, "#f5dda2", 220);
      setTimeout(() => FX()?.shockwave?.(c.x, c.y, "#ee5c68", 290), 140);
      FX()?.burst?.(c.x, c.y, "#f5dda2", 34);
      FX()?.runes?.(c.x, c.y, 10, "#f5dda2");
      FX()?.screenShake?.(6, 240);
    } catch {}
    setTimeout(() => showToast("Swipe left/right to traverse Sefirah", 3000), 420);
  });

  document.getElementById("sanctum-replay-btn").addEventListener("click", () => {
    haptic("medium");
    try { AUDIO()?.playWhisper?.(); } catch {}
    splash.classList.remove("dismissed");
  });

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
    renderGlobalSequences();
    renderCharacters();
    try {
      AUDIO()?.playWaxCrack?.();
      FX()?.burst?.(e.clientX || window.innerWidth - 60, e.clientY || 44, "#ee5c68", 14);
    } catch {}
    showToast(state.sealedSpoilers ? "Wax Seal active — major spoilers blurred." : "Wax Seals broken — all truths revealed.");
  });

  // ---------- TAB NAVIGATION & SWIPE ----------
  function syncSwipeDots() {
    document.querySelectorAll(".swipe-dot").forEach(d => {
      d.classList.toggle("active", d.dataset.tab === state.tab);
    });
  }

  let tabAnimTimer = null;
  function switchTab(tabId, opts = {}) {
    if (!TAB_ORDER.includes(tabId)) return;
    const prevIdx = TAB_ORDER.indexOf(state.tab);
    const nextIdx = TAB_ORDER.indexOf(tabId);
    const dir = opts.dir !== undefined ? opts.dir : (nextIdx === prevIdx ? 0 : (nextIdx > prevIdx ? 1 : -1));
    state.tab = tabId;

    document.querySelectorAll(".screen").forEach(s => {
      const isTarget = s.id === `screen-${tabId}`;
      s.classList.remove("dragging", "slide-from-left", "slide-from-right");
      s.style.transform = "";
      s.style.opacity = "";
      s.classList.toggle("active", isTarget);
      if (isTarget && dir !== 0) {
        void s.offsetWidth;
        s.classList.add(dir > 0 ? "slide-from-right" : "slide-from-left");
        clearTimeout(tabAnimTimer);
        tabAnimTimer = setTimeout(() => s.classList.remove("slide-from-right", "slide-from-left"), 340);
      }
    });

    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    syncSwipeDots();
    if (tabId === "sanctum") renderPlayerBadge();
    if (tabId === "pathways" && opts.seqMode) setPwMode("seqs");

    haptic("light");
    try {
      const vel = opts.velocity || 1;
      const m = moodForTab(tabId);
      FX()?.setSwipeMomentum?.(dir !== 0 ? -dir * 26 * vel : 0);
      FX()?.setMood?.(m);
      AUDIO()?.playSwipe?.(vel);
      AUDIO()?.setMood?.(m);
    } catch {}

    window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-jump-tab]").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab, { seqMode: !!btn.dataset.openSeqMode }));
  });
  document.querySelectorAll(".swipe-dot").forEach(dot => {
    dot.addEventListener("click", () => switchTab(dot.dataset.tab));
  });
  document.getElementById("swipe-prev-tab").addEventListener("click", () => {
    const i = TAB_ORDER.indexOf(state.tab);
    if (i > 0) switchTab(TAB_ORDER[i - 1], { dir: -1, velocity: 1.0 });
  });
  document.getElementById("swipe-next-tab").addEventListener("click", () => {
    const i = TAB_ORDER.indexOf(state.tab);
    if (i < TAB_ORDER.length - 1) switchTab(TAB_ORDER[i + 1], { dir: 1, velocity: 1.0 });
  });

  // ---------- HORIZONTAL TAB SWIPE (ALL 5 TABS) ----------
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
    "#bottom-nav",
    "#top-bar",
    "#swipe-indicator"
  ].join(",");

  let tabSwipe = null;
  appShell.addEventListener("pointerdown", e => {
    if (e.isPrimary === false) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!splash.classList.contains("dismissed")) return;
    if (state.sheetStack.length > 0) return;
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
      if (ady > 10 && ady > adx * 1.15) { tabSwipe.cancelled = true; return; }
      if (adx > 14 && adx >= ady * 1.25) {
        tabSwipe.locked = true;
        if (tabSwipe.screen) tabSwipe.screen.classList.add("dragging");
      } else return;
    }
    const stepDx = e.clientX - tabSwipe.lastX;
    tabSwipe.lastX = e.clientX;
    const idx = TAB_ORDER.indexOf(state.tab);
    const atEdge = (idx === 0 && dx > 0) || (idx === TAB_ORDER.length - 1 && dx < 0);
    const tx = atEdge ? dx * 0.24 : dx * 0.85;
    if (tabSwipe.screen) {
      tabSwipe.screen.style.transform = `translate3d(${tx}px, 0, 0)`;
      tabSwipe.screen.style.opacity = String(Math.max(0.55, 1 - Math.abs(tx) / 520));
    }
    try {
      FX()?.setSwipeMomentum?.(stepDx * 1.3);
      FX()?.trail?.(e.clientX, e.clientY, "#f5dda2");
    } catch {}
  }, { passive: true });

  function finishTabSwipe(e) {
    if (!tabSwipe || (e && e.pointerId !== undefined && e.pointerId !== tabSwipe.id)) return;
    const s = tabSwipe;
    tabSwipe = null;
    if (!s.locked || !s.screen) return;
    const isCancel = e && e.type === "pointercancel";
    const endX = (!isCancel && e) ? e.clientX : s.lastX;
    const dx = endX - s.startX;
    const dt = Math.max(60, performance.now() - s.startTime);
    const vx = dx / dt;
    const idx = TAB_ORDER.indexOf(state.tab);
    const dist = Math.min(82, window.innerWidth * 0.19);
    suppressClickUntil = Date.now() + 250;
    if ((dx < -dist || vx < -0.42) && idx < TAB_ORDER.length - 1) {
      switchTab(TAB_ORDER[idx + 1], { dir: 1, velocity: Math.min(2.1, Math.max(0.8, Math.abs(vx) * 2)) });
      return;
    }
    if ((dx > dist || vx > 0.42) && idx > 0) {
      switchTab(TAB_ORDER[idx - 1], { dir: -1, velocity: Math.min(2.1, Math.max(0.8, Math.abs(vx) * 2)) });
      return;
    }
    const scr = s.screen;
    scr.classList.remove("dragging");
    scr.style.transition = "transform 0.22s ease, opacity 0.2s ease";
    scr.style.transform = "translate3d(0, 0, 0)";
    scr.style.opacity = "1";
    setTimeout(() => { scr.style.transition = ""; scr.style.transform = ""; scr.style.opacity = ""; }, 240);
  }
  appShell.addEventListener("pointerup", finishTabSwipe, { passive: true });
  appShell.addEventListener("pointercancel", finishTabSwipe, { passive: true });

  // ---------- GLOBAL OMNIBOX SEARCH (SANCTUM) ----------
  const gSearch = document.getElementById("global-search");
  const gClear = document.getElementById("global-clear");
  const gResults = document.getElementById("global-results");

  function closeOmnibox() {
    gResults.classList.remove("open");
  }

  function renderOmnibox(query) {
    const q = query.trim().toLowerCase();
    gClear.classList.toggle("show", !!query);
    if (q.length < 2) {
      gResults.classList.remove("open");
      gResults.innerHTML = "";
      return;
    }

    const pHits = PATHWAYS.filter(p =>
      [p.name, ...p.altNames, p.groupLabel, p.sefirah].join(" ").toLowerCase().includes(q)
    ).slice(0, 4);

    const sHits = ALL_SEQUENCES.filter(s =>
      [s.name, s.alt, s.pathwayName, `seq ${s.seq}`, `sequence ${s.seq}`, s.tier, s.deep ? s.deep.symbolism : ""].join(" ").toLowerCase().includes(q)
    ).slice(0, 6);

    const cHits = ALL_CHARACTERS.filter(c =>
      [c.name, ...(c.aliases || []), c.pathwayLabel, c.faction, c.quote || "", c.summary || ""].join(" ").toLowerCase().includes(q)
    ).slice(0, 7);

    const sefHits = SEFIROT_GROUPS.filter(g =>
      [g.name, g.sefirah, g.tierLabel, g.symbols].join(" ").toLowerCase().includes(q)
    ).slice(0, 3);

    let html = "";
    if (pHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Pathways</div>` + pHits.map(p => `
        <button type="button" class="omni-item" data-omni-type="pathway" data-id="${p.id}">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(p.name)} Pathway</div>
            <div class="omni-sub">${esc(p.altNames[0] || "")} &middot; ${esc(p.sefirah)}</div>
          </div>
          <span class="omni-tag font-mono">${esc(p.roman)}</span>
        </button>
      `).join("");
    }
    if (sHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Sequences</div>` + sHits.map(s => `
        <button type="button" class="omni-item" data-omni-type="sequence" data-pid="${s.pathwayId}" data-seq="${s.seq}">
          <div class="omni-main">
            <div class="omni-title font-display">Seq ${s.seq} &middot; ${esc(s.name)}</div>
            <div class="omni-sub">${esc(s.pathwayName)} Pathway${s.alt ? ` &middot; ${esc(s.alt)}` : ""}</div>
          </div>
          <span class="omni-tag">${esc(s.tier)}</span>
        </button>
      `).join("");
    }
    if (cHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Book 1 Characters</div>` + cHits.map(c => `
        <button type="button" class="omni-item" data-omni-type="character" data-id="${esc(c.id)}">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(c.name)}</div>
            <div class="omni-sub">${esc((c.aliases || []).slice(0, 2).join(" · ") || c.faction)} &middot; Vol. ${c.volume} Ch. ${c.firstChapter}</div>
          </div>
          <span class="omni-tag">${esc(c.pathwayLabel || c.status)}</span>
        </button>
      `).join("");
    }
    if (sefHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Sefirot &amp; Pillars</div>` + sefHits.map(g => `
        <button type="button" class="omni-item" data-omni-type="sefirot">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(g.sefirah)}</div>
            <div class="omni-sub">${esc(g.name)} &middot; ${esc(g.tierLabel)}</div>
          </div>
          <span class="omni-tag">Sefirah</span>
        </button>
      `).join("");
    }

    if (!html) {
      html = `<div class="omni-empty">No echoes of &ldquo;${esc(query)}&rdquo; stir above the Gray Fog.</div>`;
    }
    gResults.innerHTML = html;
    gResults.classList.add("open");

    gResults.querySelectorAll(".omni-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.omniType;
        closeOmnibox();
        haptic("light");
        if (type === "pathway") openPathwaySheet(btn.dataset.id);
        else if (type === "sequence") openSequenceSheet(btn.dataset.pid, Number(btn.dataset.seq));
        else if (type === "character") openCharacterSheet(btn.dataset.id);
        else if (type === "sefirot") switchTab("sefirot");
      });
    });
  }

  gSearch.addEventListener("input", () => renderOmnibox(gSearch.value));
  gSearch.addEventListener("focus", () => { if (gSearch.value.trim().length >= 2) renderOmnibox(gSearch.value); });
  gClear.addEventListener("click", () => {
    gSearch.value = "";
    gClear.classList.remove("show");
    closeOmnibox();
  });
  document.addEventListener("click", e => {
    if (!e.target.closest || !e.target.closest(".omnibox-wrap")) closeOmnibox();
  });

  // ---------- SANCTUM RENDER ----------
  document.getElementById("stat-char-count").textContent = String(ALL_CHARACTERS.length);

  function renderQuote() {
    const q = QUOTES[state.quoteIdx];
    document.getElementById("quote-text").textContent = `\u201C${q.text}\u201D`;
    document.getElementById("quote-src").textContent = `\u2014 ${q.source}`;
  }
  renderQuote();
  document.getElementById("quote-seal").addEventListener("click", e => {
    haptic("light");
    try { AUDIO()?.playMagicCast?.(523.25); FX()?.burst?.(e.clientX, e.clientY, "#f5dda2", 12); } catch {}
    state.quoteIdx = (state.quoteIdx + 1) % QUOTES.length;
    renderQuote();
  });

  function renderBoundBanner() {
    const p = getPathway(state.boundPathwayId);
    const seqObj = p.sequences.find(s => s.seq === state.boundSeq) || p.sequences[0];
    document.getElementById("bound-banner").innerHTML = `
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
  document.getElementById("bound-banner").addEventListener("click", () => openPathwaySheet(state.boundPathwayId));
  document.querySelectorAll("[data-open-pathway]").forEach(el => {
    el.addEventListener("click", () => openPathwaySheet(el.dataset.openPathway));
  });

  // ---------- SHARED RELIQUARY SHEET GESTURES (PULL-DOWN + HORIZONTAL SWIPE) ----------
  function attachSheetGestures({ sheet, dragBar, body, name, onSwipeLeft, onSwipeRight, onClose }) {
    let gesture = null;
    let snapTimer = null;
    const IGNORE = ".chip-row, .sheet-close-btn, .sheet-swipe-pill, input, textarea, select, [data-no-tab-swipe]";

    function resetStyles() {
      clearTimeout(snapTimer);
      sheet.classList.remove("dragging");
      sheet.style.transition = "";
      sheet.style.transform = "";
      sheet.style.opacity = "";
      body.style.transition = "";
      body.style.transform = "";
      body.style.opacity = "";
    }

    function begin(id, x, y, target, kind) {
      if (!sheet.classList.contains("open")) return;
      if (target && target.closest && target.closest(IGNORE)) return;
      const fromTopBar = !!(target && target.closest && target.closest(`#${dragBar.id}`));
      const fromHero = !!(target && target.closest && target.closest(".sheet-banner, .seq-dossier-hero, .char-hero"));
      gesture = {
        id, kind, startX: x, startY: y, lastX: x, lastY: y,
        startTime: performance.now(),
        startScrollTop: sheet.scrollTop,
        fromTopBar, fromHero,
        mode: fromTopBar ? "down" : null
      };
      if (fromTopBar) {
        clearTimeout(snapTimer);
        sheet.classList.add("dragging");
      }
    }

    function move(x, y, e) {
      if (!gesture) return;
      const dx = x - gesture.startX;
      const dy = y - gesture.startY;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      if (!gesture.mode) {
        if (adx > 12 && adx > ady * 1.15) gesture.mode = "horiz";
        else if (dy > 8 && dy > adx * 1.1 && (gesture.fromHero ? sheet.scrollTop <= 6 : (gesture.startScrollTop <= 2 && sheet.scrollTop <= 2))) {
          gesture.mode = "down";
          clearTimeout(snapTimer);
          sheet.classList.add("dragging");
        } else if (dy < -8) {
          gesture = null;
          return;
        } else return;
      }
      if (e && e.cancelable) e.preventDefault();
      gesture.lastX = x;
      gesture.lastY = y;
      if (gesture.mode === "horiz") {
        body.style.transform = `translate3d(${dx * 0.72}px, 0, 0)`;
        body.style.opacity = String(Math.max(0.45, 1 - adx / 460));
        try { FX()?.trail?.(x, y, "#f5dda2"); } catch {}
      } else {
        const pull = Math.max(0, dy);
        sheet.style.transform = `translate3d(0, ${pull}px, 0)`;
        sheet.style.opacity = String(Math.max(0.38, 1 - pull / 560));
      }
    }

    function finish(endX, endY, isCancel) {
      if (!gesture) return;
      const g = gesture;
      gesture = null;
      if (!g.mode) return;
      const ux = isCancel ? g.lastX : endX;
      const uy = isCancel ? g.lastY : endY;
      const dt = Math.max(60, performance.now() - g.startTime);
      const dx = ux - g.startX;
      const dy = uy - g.startY;
      const vx = dx / dt;
      const vy = dy / dt;
      if (g.mode === "horiz") {
        suppressClickUntil = Date.now() + 250;
        if (dx < -58 || vx < -0.45) { onSwipeLeft(Math.min(2, Math.max(0.8, Math.abs(vx) * 2))); return; }
        if (dx > 58 || vx > 0.45) { onSwipeRight(Math.min(2, Math.max(0.8, Math.abs(vx) * 2))); return; }
        body.style.transition = "transform 0.22s ease, opacity 0.2s ease";
        body.style.transform = "";
        body.style.opacity = "";
        setTimeout(() => { body.style.transition = ""; }, 240);
      } else {
        sheet.classList.remove("dragging");
        if (dy > 96 || vy > 0.48) { suppressClickUntil = Date.now() + 250; onClose(); return; }
        sheet.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease";
        sheet.style.transform = "translate3d(0, 0, 0)";
        sheet.style.opacity = "1";
        clearTimeout(snapTimer);
        snapTimer = setTimeout(() => resetStyles(), 260);
      }
    }

    if (dragBar) {
      dragBar.addEventListener("touchstart", e => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        begin(t.identifier, t.clientX, t.clientY, dragBar, "touch");
      }, { passive: true });
      dragBar.addEventListener("pointerdown", e => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        begin(e.pointerId, e.clientX, e.clientY, dragBar, "mouse");
      }, { passive: true });
    }
    sheet.addEventListener("touchstart", e => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      begin(t.identifier, t.clientX, t.clientY, e.target, "touch");
    }, { passive: true });
    sheet.addEventListener("touchmove", e => {
      if (!gesture || gesture.kind !== "touch") return;
      const t = [...e.touches].find(pt => pt.identifier === gesture.id);
      if (t) move(t.clientX, t.clientY, e);
    }, { passive: false });
    sheet.addEventListener("touchend", e => {
      if (!gesture || gesture.kind !== "touch") return;
      const t = [...e.changedTouches].find(pt => pt.identifier === gesture.id);
      finish(t ? t.clientX : gesture.lastX, t ? t.clientY : gesture.lastY, false);
    }, { passive: true });
    sheet.addEventListener("touchcancel", () => {
      if (!gesture || gesture.kind !== "touch") return;
      finish(gesture.lastX, gesture.lastY, true);
    }, { passive: true });
    sheet.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      begin(e.pointerId, e.clientX, e.clientY, e.target, "mouse");
    }, { passive: true });
    sheet.addEventListener("pointermove", e => {
      if (!gesture || gesture.kind !== "mouse" || e.pointerId !== gesture.id) return;
      move(e.clientX, e.clientY, null);
    }, { passive: true });
    sheet.addEventListener("pointerup", e => {
      if (!gesture || gesture.kind !== "mouse" || e.pointerId !== gesture.id) return;
      finish(e.clientX, e.clientY, false);
    }, { passive: true });
    sheet.addEventListener("pointercancel", () => {
      if (!gesture || gesture.kind !== "mouse") return;
      finish(gesture.lastX, gesture.lastY, true);
    }, { passive: true });

    return { resetStyles, cancel: () => { gesture = null; resetStyles(); } };
  }

  function pushSheetStack(name) {
    state.sheetStack = state.sheetStack.filter(s => s !== name);
    state.sheetStack.push(name);
  }
  function popSheetStack(name) {
    state.sheetStack = state.sheetStack.filter(s => s !== name);
  }
  function animateSheetBody(bodyEl, dir) {
    bodyEl.style.transform = "";
    bodyEl.style.opacity = "";
    bodyEl.classList.remove("sheet-slide-left", "sheet-slide-right");
    if (dir !== 0) {
      void bodyEl.offsetWidth;
      bodyEl.classList.add(dir > 0 ? "sheet-slide-left" : "sheet-slide-right");
      setTimeout(() => bodyEl.classList.remove("sheet-slide-left", "sheet-slide-right"), 320);
    }
  }

  // ---------- PATHWAYS TAB: 22 PATHWAYS & 220 SEQUENCES ----------
  function setPwMode(mode) {
    state.pwMode = mode === "seqs" ? "seqs" : "paths";
    document.getElementById("pw-mode-paths").classList.toggle("active", state.pwMode === "paths");
    document.getElementById("pw-mode-seqs").classList.toggle("active", state.pwMode === "seqs");
    document.getElementById("pw-view-paths").style.display = state.pwMode === "paths" ? "block" : "none";
    document.getElementById("pw-view-seqs").style.display = state.pwMode === "seqs" ? "block" : "none";
    if (state.pwMode === "seqs") renderGlobalSequences();
  }
  document.getElementById("pw-mode-paths").addEventListener("click", () => { haptic("light"); setPwMode("paths"); });
  document.getElementById("pw-mode-seqs").addEventListener("click", () => { haptic("light"); setPwMode("seqs"); });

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
    function applyTilt(x, y) {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(0, Math.min(1, (x - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (y - r.top) / r.height));
      card.classList.add("tilting");
      card.style.setProperty("--foil-x", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--foil-y", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--foil-opacity", "1");
      card.style.transform = `perspective(700px) rotateX(${((0.5 - py) * 14).toFixed(2)}deg) rotateY(${((px - 0.5) * 14).toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    }
    function reset() { active = false; card.classList.remove("tilting"); card.style.setProperty("--foil-opacity", "0"); card.style.transform = ""; }
    card.addEventListener("pointerdown", e => { active = true; applyTilt(e.clientX, e.clientY); }, { passive: true });
    card.addEventListener("pointermove", e => {
      if (tabSwipe && tabSwipe.locked) { reset(); return; }
      if (active || e.pointerType === "mouse") applyTilt(e.clientX, e.clientY);
    }, { passive: true });
    ["pointerup", "pointercancel", "pointerleave"].forEach(ev => card.addEventListener(ev, reset, { passive: true }));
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
    const isPillar = p => p.group === "mysteries" || p.group === "god-almighty";
    grid.innerHTML = list.map(p => {
      const seq9 = p.sequences[0];
      const tint = CARD_TINTS[p.id] || { filter: "brightness(0.84)", glow: "rgba(217,178,99,0.2)" };
      const topLabel = isPillar(p) ? "Pillar" : p.sefirah.split(" ")[0];
      return `
        <article class="tarot-card" data-pid="${p.id}" style="box-shadow:0 12px 26px rgba(0,0,0,0.68), inset 0 0 36px ${tint.glow};">
          <img src="${p.img}" alt="${esc(p.name)}" loading="lazy" style="filter:${tint.filter};" />
          <div class="tarot-tint" style="background:radial-gradient(circle at 50% 28%, ${tint.glow}, transparent 60%), linear-gradient(180deg, rgba(5,4,8,0.52) 0%, rgba(5,4,8,0.06) 38%, rgba(5,4,8,0.92) 86%, rgba(5,4,8,0.98) 100%);"></div>
          <div class="tarot-foil"></div>
          <div class="tarot-inner-border" style="border-color:${tint.glow.replace(/0\.\d+\)/, "0.52)")};"></div>
          <div class="tarot-top font-ui">
            <span class="tarot-roman">${esc(p.roman)}</span>
            <span class="tarot-seq-badge" style="border-color:${tint.glow.replace(/0\.\d+\)/, "0.6)")};">${esc(topLabel)}</span>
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
      c.addEventListener("click", () => openPathwaySheet(c.dataset.pid));
    });
  }

  const pSearch = document.getElementById("pathway-search");
  const pClear = document.getElementById("pathway-clear");
  pSearch.addEventListener("input", () => { state.pathwayQuery = pSearch.value; pClear.classList.toggle("show", !!pSearch.value); renderPathways(); });
  pClear.addEventListener("click", () => { pSearch.value = ""; state.pathwayQuery = ""; pClear.classList.remove("show"); renderPathways(); });

  // 220 Sequences global finder
  function renderSeqTierChips() {
    const el = document.getElementById("seq-tier-chips");
    const tiers = ["all", "True God", "Angel", "Saint", "Mid", "Low"];
    el.innerHTML = tiers.map(t =>
      `<button type="button" class="chip ${state.seqTierFilter === t ? "active" : ""}" data-t="${t}">${t === "all" ? "All 220" : t}</button>`
    ).join("");
    el.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      state.seqTierFilter = b.dataset.t;
      renderSeqTierChips();
      renderGlobalSequences();
    }));
  }

  function renderGlobalSequences() {
    const q = state.seqQuery.trim().toLowerCase();
    const list = ALL_SEQUENCES.filter(s => {
      if (state.seqTierFilter !== "all" && s.tier !== state.seqTierFilter) return false;
      if (!q) return true;
      const d = s.deep;
      return [
        s.name, s.alt, s.pathwayName, `seq ${s.seq}`, `sequence ${s.seq}`, s.tier, s.desc,
        d ? d.symbolism : "", d ? d.acting : "", d ? (d.holders || []).join(" ") : ""
      ].join(" ").toLowerCase().includes(q);
    });
    document.getElementById("seq-count").textContent = `Showing ${list.length} of 220 sequences — tap any to open full dossier`;
    const out = document.getElementById("seq-global-list");
    if (!list.length) {
      out.innerHTML = `<div style="text-align:center;padding:30px;color:var(--ink-muted);" class="font-ui">No sequence echoes match that query.</div>`;
      return;
    }
    out.innerHTML = list.map(s => {
      const blur = state.sealedSpoilers && s.seq <= 2 ? "sealed-blur" : "";
      const sym = s.deep ? s.deep.symbolism : s.desc;
      return `
        <article class="seq-card ${s.tierCls}" data-seq-pid="${s.pathwayId}" data-seq-num="${s.seq}">
          <div class="seq-card-main">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="tier-badge ${s.tierCls} font-ui">Seq ${s.seq} &middot; ${esc(s.tier)}</span>
              <span class="font-ui" style="font-size:10.5px;color:var(--gold);">${esc(s.pathwayName)}</span>
            </div>
            <div class="seq-card-title font-display ${blur}" style="margin-top:4px;">${esc(s.name)}</div>
            ${s.alt ? `<div class="seq-card-meta font-ui" style="font-style:italic;">aka ${esc(s.alt)}</div>` : ""}
            <div class="seq-card-sym font-ui ${blur}">${esc(sym)}</div>
          </div>
          <span class="seq-chev">&#10095;</span>
        </article>
      `;
    }).join("");
    out.querySelectorAll(".seq-card").forEach(card => {
      card.addEventListener("click", () => openSequenceSheet(card.dataset.seqPid, Number(card.dataset.seqNum)));
    });
  }

  const sSearch = document.getElementById("seq-search");
  const sClear = document.getElementById("seq-clear");
  sSearch.addEventListener("input", () => { state.seqQuery = sSearch.value; sClear.classList.toggle("show", !!sSearch.value); renderGlobalSequences(); });
  sClear.addEventListener("click", () => { sSearch.value = ""; state.seqQuery = ""; sClear.classList.remove("show"); renderGlobalSequences(); });

  // ---------- SHEET 1: FULLSCREEN PATHWAY GRIMOIRE ----------
  const pSheet = document.getElementById("pathway-sheet");
  const pSheetBody = document.getElementById("sheet-body");
  const pGestures = attachSheetGestures({
    sheet: pSheet,
    dragBar: document.getElementById("sheet-drag-bar"),
    body: pSheetBody,
    name: "pathway",
    onSwipeLeft: vel => cyclePathwaySheet(1, vel),
    onSwipeRight: vel => cyclePathwaySheet(-1, vel),
    onClose: () => closePathwaySheet()
  });

  function openPathwaySheet(pid, opts = {}) {
    const p = getPathway(pid);
    const dir = opts.dir || 0;
    state.currentSheetPid = p.id;
    pushSheetStack("pathway");
    haptic(dir !== 0 ? "light" : "medium");
    try {
      if (dir !== 0) { AUDIO()?.playSwipe?.(opts.velocity || 1); FX()?.setSwipeMomentum?.(-dir * 28); }
      else AUDIO()?.playCardFlip?.();
    } catch {}

    const neighbors = p.neighbors.length
      ? p.neighbors.map(nid => `<button type="button" class="chip active" data-jump-pid="${nid}">${esc(getPathway(nid).name)} &rarr;</button>`).join("")
      : `<span class="font-ui" style="font-size:11.5px;color:var(--ink-muted);">Solitary Pathway (no switchable neighbors)</span>`;

    const seqHtml = p.sequences.map(s => {
      const deep = SEQ_LORE[p.id] && SEQ_LORE[p.id][s.seq];
      const tier = (deep && deep.tier) || (s.seq === 0 ? "True God" : s.seq <= 2 ? "Angel" : s.seq <= 4 ? "Saint" : s.seq <= 7 ? "Mid" : "Low");
      const cls = tierClass(tier);
      const blur = state.sealedSpoilers && s.seq <= 2 ? "sealed-blur" : "";
      return `
        <div class="seq-node seq-node-clickable ${cls}" data-open-seq="${s.seq}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div class="font-display ${blur}" style="font-size:16.5px;font-weight:700;color:var(--gold-bright);">Seq ${s.seq} &middot; ${esc(s.name)}</div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="tier-badge ${cls} font-ui">${esc(tier)}</span>
              <span style="color:var(--gold);font-size:14px;">&#10095;</span>
            </div>
          </div>
          <div class="font-ui" style="font-size:11px;font-style:italic;color:var(--gold);margin-top:2px;">aka ${esc(s.alt)}</div>
          <div class="font-ui ${blur}" style="font-size:12px;color:var(--ink-soft);margin-top:5px;line-height:1.45;">${esc(s.desc)}</div>
          <div class="font-ui" style="font-size:10px;color:var(--gold-champagne);margin-top:6px;letter-spacing:0.08em;text-transform:uppercase;">Tap for full dossier &amp; holders &rarr;</div>
        </div>
      `;
    }).join("");

    const idx = getPathwayIndex(p.id);
    pSheetBody.innerHTML = `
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
          <button id="share-btn" class="magic-btn font-engraved" type="button" style="width:auto;padding:12px 16px;background:rgba(16,12,24,0.94);">Share</button>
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
          ${p.powers.map(pw => `<div class="dossier-power-item"><span style="color:var(--gold);">&#10022;</span><span>${esc(pw)}</span></div>`).join("")}
        </div>
        <div class="divider-rune font-engraved">Sequence Ladder (9 &rarr; 0) &middot; Tap Any Sequence</div>
        <div class="seq-ladder">${seqHtml}</div>
        <div class="gothic-panel font-ui" style="padding:13px 14px;margin-top:14px;border-left:3px solid var(--crimson-bright);">
          <div class="font-engraved" style="font-size:10px;color:var(--crimson-bright);margin-bottom:4px;">Apotheosis Ritual (Seq 0)</div>
          <div class="sealed-blur ${state.sealedSpoilers ? "" : "broken"}" style="font-size:12.5px;color:var(--ink-soft);line-height:1.5;">${esc(p.ritualNote)}</div>
        </div>
      </div>
    `;

    pGestures.cancel();
    animateSheetBody(pSheetBody, dir);
    pSheet.scrollTop = 0;
    pSheet.classList.add("open");
    pSheet.setAttribute("aria-hidden", "false");

    document.getElementById("bind-btn").addEventListener("click", () => {
      bindPathwayToSoul(p.id);
      const b = document.getElementById("bind-btn");
      if (b) b.textContent = "Bound to Soul \u2713";
    });
    document.getElementById("share-btn").addEventListener("click", () => {
      haptic("light");
      nativeShare(`Sefirah — ${p.name} Pathway (${p.groupLabel})\n\n${p.summary}\n\n${p.sequences.map(s => `Seq ${s.seq}: ${s.name}`).join("\n")}`);
    });
    pSheet.querySelectorAll("[data-jump-pid]").forEach(btn => btn.addEventListener("click", () => openPathwaySheet(btn.dataset.jumpPid, { dir: 1 })));
    pSheet.querySelectorAll("[data-open-seq]").forEach(node => node.addEventListener("click", () => openSequenceSheet(p.id, Number(node.dataset.openSeq))));
    pSheet.querySelectorAll(".sealed-blur").forEach(el => el.addEventListener("click", e => {
      e.stopPropagation();
      el.classList.toggle("broken");
      haptic("light");
      try { AUDIO()?.playWaxCrack?.(); } catch {}
    }));
  }

  function cyclePathwaySheet(step, velocity = 1) {
    if (!pSheet.classList.contains("open")) return;
    const idx = getPathwayIndex(state.currentSheetPid);
    openPathwaySheet(PATHWAYS[(idx + step + PATHWAYS.length) % PATHWAYS.length].id, { dir: step, velocity });
  }
  function closePathwaySheet() {
    pGestures.cancel();
    pSheet.classList.remove("open");
    pSheet.setAttribute("aria-hidden", "true");
    popSheetStack("pathway");
    haptic("light");
    try { AUDIO()?.playSwipe?.(0.7); } catch {}
  }
  document.getElementById("sheet-close-btn").addEventListener("click", closePathwaySheet);
  document.getElementById("sheet-prev-btn").addEventListener("click", () => cyclePathwaySheet(-1));
  document.getElementById("sheet-next-btn").addEventListener("click", () => cyclePathwaySheet(1));

  // ---------- SHEET 2: FULLSCREEN SEQUENCE DOSSIER ----------
  const sSheet = document.getElementById("sequence-sheet");
  const sSheetBody = document.getElementById("seq-sheet-body");
  const sGestures = attachSheetGestures({
    sheet: sSheet,
    dragBar: document.getElementById("seq-drag-bar"),
    body: sSheetBody,
    name: "sequence",
    onSwipeLeft: vel => cycleSequenceSheet(-1, vel), // swipe left advances toward Seq 0 (higher power!)
    onSwipeRight: vel => cycleSequenceSheet(1, vel), // swipe right returns toward Seq 9
    onClose: () => closeSequenceSheet()
  });

  function openSequenceSheet(pathwayId, seqNum, opts = {}) {
    const p = getPathway(pathwayId);
    const seqObj = p.sequences.find(s => s.seq === seqNum) || p.sequences[0];
    const deep = (SEQ_LORE[p.id] && SEQ_LORE[p.id][seqObj.seq]) || {
      tier: seqObj.seq === 0 ? "True God" : seqObj.seq <= 2 ? "Angel" : seqObj.seq <= 4 ? "Saint" : seqObj.seq <= 7 ? "Mid" : "Low",
      symbolism: seqObj.desc,
      powers: [seqObj.desc],
      acting: p.actingTip,
      ritual: seqObj.seq === 0 ? p.ritualNote : "Digest the preceding sequence completely before consuming this potion.",
      risks: "Incomplete digestion causes violent loss of control.",
      holders: []
    };
    const cls = tierClass(deep.tier);
    const dir = opts.dir || 0;
    state.currentSeqRef = { pathwayId: p.id, seq: seqObj.seq };
    pushSheetStack("sequence");
    document.getElementById("seq-pill-label").textContent = `Seq ${seqObj.seq} / 0`;

    haptic(dir !== 0 ? "light" : "medium");
    try {
      if (dir !== 0) AUDIO()?.playSwipe?.(opts.velocity || 1);
      else AUDIO()?.playMagicCast?.(seqObj.seq === 0 ? 783.99 : 523.25 + (9 - seqObj.seq) * 24);
    } catch {}

    const holdersHtml = (deep.holders || []).length
      ? deep.holders.map(h => {
          const matched = findCharacterByName(h);
          if (matched) return `<button type="button" class="chip active" data-holder-cid="${esc(matched.id)}">${esc(h)} &rarr;</button>`;
          return `<span class="chip">${esc(h)}</span>`;
        }).join("")
      : `<span class="font-ui" style="font-size:11.5px;color:var(--ink-muted);">No named Book 1 holder recorded.</span>`;

    const neighborsHtml = seqObj.seq <= 4 && p.neighbors.length
      ? `
        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Switchable Neighboring Pathways (Seq 4&ndash;0)</div>
          <div class="chip-row">
            ${p.neighbors.map(nid => `<button type="button" class="chip active" data-seq-jump-pid="${nid}">${esc(getPathway(nid).name)} &rarr;</button>`).join("")}
          </div>
        </div>
      ` : "";

    const prevDisabled = seqObj.seq >= 9 ? "disabled style='opacity:0.4;'" : "";
    const nextDisabled = seqObj.seq <= 0 ? "disabled style='opacity:0.4;'" : "";
    const blur = state.sealedSpoilers && seqObj.seq <= 2 ? "sealed-blur" : "";

    sSheetBody.innerHTML = `
      <div class="seq-dossier-hero ${cls}">
        <img src="${p.img}" alt="${esc(p.name)}" class="seq-dossier-bg" />
        <div class="seq-dossier-grad"></div>
        <div class="seq-crest-wrap">
          <div class="seq-crest-num font-display">${seqObj.seq}</div>
          <div class="seq-crest-lbl font-engraved">${esc(p.roman)}</div>
        </div>
        <div style="position:relative;z-index:2;">
          <span class="tier-badge ${cls} font-ui">${esc(deep.tier)} &middot; Seq ${seqObj.seq}</span>
          <h2 class="font-display ${blur}" style="margin:8px 0 3px;font-size:30px;color:var(--gold-bright);line-height:1.08;">${esc(seqObj.name)}</h2>
          <div class="font-ui" style="font-size:12px;color:var(--gold);">${esc(p.name)} Pathway${seqObj.alt ? ` &middot; <em>aka ${esc(seqObj.alt)}</em>` : ""}</div>
          <div class="seq-symbolism-box ${blur}">&ldquo;${esc(deep.symbolism)}&rdquo;</div>
        </div>
      </div>

      <div class="sheet-content" style="padding-top:16px;">
        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Core Powers &amp; Authorities</div>
          <div class="${blur}">
            ${(deep.powers || []).map(pw => `<div class="dossier-power-item"><span style="color:var(--gold);">&#10022;</span><span>${esc(pw)}</span></div>`).join("")}
          </div>
        </div>

        <div class="gothic-panel dossier-block font-ui" style="border-left:3px solid var(--gold-bright);">
          <div class="dossier-lbl">Acting Method Principle</div>
          <div class="dossier-text" style="color:var(--ink);font-style:italic;">&ldquo;${esc(deep.acting)}&rdquo;</div>
        </div>

        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Advancement &amp; Ritual</div>
          <div class="dossier-text ${blur}">${esc(deep.ritual)}</div>
        </div>

        <div class="gothic-panel dossier-block font-ui" style="border-left:3px solid var(--crimson-bright);">
          <div class="dossier-lbl crimson">Risks, Madness &amp; Counters</div>
          <div class="dossier-text ${blur}">${esc(deep.risks)}</div>
        </div>

        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Known Book 1 Holders</div>
          <div class="chip-row" style="flex-wrap:wrap;">${holdersHtml}</div>
        </div>

        ${neighborsHtml}

        <div class="sheet-nav-row font-ui">
          <button type="button" id="seq-foot-prev" class="magic-btn font-engraved" style="background:rgba(20,14,28,0.95);" ${prevDisabled}>&larr; Seq ${Math.min(9, seqObj.seq + 1)}</button>
          <button type="button" id="seq-foot-next" class="magic-btn font-engraved" ${nextDisabled}>Seq ${Math.max(0, seqObj.seq - 1)} &rarr;</button>
        </div>

        <button type="button" id="seq-open-pathway-btn" class="magic-btn font-engraved" style="margin-top:10px;background:rgba(16,11,24,0.94);border-color:var(--gold-dim);">
          View Full ${esc(p.name)} Pathway
        </button>
      </div>
    `;

    sGestures.cancel();
    animateSheetBody(sSheetBody, dir);
    sSheet.scrollTop = 0;
    sSheet.classList.add("open");
    sSheet.setAttribute("aria-hidden", "false");

    sSheet.querySelectorAll("[data-holder-cid]").forEach(b => b.addEventListener("click", () => openCharacterSheet(b.dataset.holderCid)));
    sSheet.querySelectorAll("[data-seq-jump-pid]").forEach(b => b.addEventListener("click", () => openPathwaySheet(b.dataset.seqJumpPid)));
    sSheet.querySelectorAll(".sealed-blur").forEach(el => el.addEventListener("click", () => { el.classList.toggle("broken"); haptic("light"); }));
    const fp = document.getElementById("seq-foot-prev");
    const fn = document.getElementById("seq-foot-next");
    if (fp && seqObj.seq < 9) fp.addEventListener("click", () => openSequenceSheet(p.id, seqObj.seq + 1, { dir: -1 }));
    if (fn && seqObj.seq > 0) fn.addEventListener("click", () => openSequenceSheet(p.id, seqObj.seq - 1, { dir: 1 }));
    document.getElementById("seq-open-pathway-btn").addEventListener("click", () => {
      closeSequenceSheet();
      openPathwaySheet(p.id);
    });
  }

  function cycleSequenceSheet(delta, velocity = 1) {
    if (!sSheet.classList.contains("open") || !state.currentSeqRef) return;
    const nextSeq = state.currentSeqRef.seq + delta;
    if (nextSeq < 0 || nextSeq > 9) return;
    openSequenceSheet(state.currentSeqRef.pathwayId, nextSeq, { dir: delta < 0 ? 1 : -1, velocity });
  }
  function closeSequenceSheet() {
    sGestures.cancel();
    sSheet.classList.remove("open");
    sSheet.setAttribute("aria-hidden", "true");
    popSheetStack("sequence");
    haptic("light");
    try { AUDIO()?.playSwipe?.(0.7); } catch {}
  }
  document.getElementById("seq-close-btn").addEventListener("click", closeSequenceSheet);
  document.getElementById("seq-prev-btn").addEventListener("click", () => cycleSequenceSheet(1));
  document.getElementById("seq-next-btn").addEventListener("click", () => cycleSequenceSheet(-1));

  // ---------- CHARACTERS COMPENDIUM (110+ BOOK 1 SOULS) ----------
  function populateCharacterPathwaySelect() {
    const sel = document.getElementById("char-pathway-select");
    const extras = [
      { id: "multiple", name: "Dual / Multiple" },
      { id: "artifact", name: "Artifact / Spirit" },
      { id: "none", name: "Non-Beyonder" }
    ];
    sel.innerHTML = `<option value="all">All Pathways</option>`
      + PATHWAYS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("")
      + extras.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  }

  function renderCharFilterChips() {
    const vEl = document.getElementById("volume-chips");
    const vItems = [{ id: "all", label: "All 8 Volumes" }, ...VOLUMES.map(v => ({ id: String(v.id), label: `Vol ${v.id}` }))];
    vEl.innerHTML = vItems.map(it =>
      `<button type="button" class="chip ${state.volFilter === it.id ? "active" : ""}" data-v="${it.id}">${esc(it.label)}</button>`
    ).join("");
    vEl.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      state.volFilter = b.dataset.v;
      renderCharFilterChips();
      renderCharacters();
    }));

    const fEl = document.getElementById("faction-chips");
    const factions = ["all", ...new Set(ALL_CHARACTERS.map(c => c.faction).filter(Boolean))];
    fEl.innerHTML = factions.map(f =>
      `<button type="button" class="chip ${state.factionFilter === f ? "active" : ""}" data-f="${esc(f)}">${f === "all" ? "All Factions" : esc(f)}</button>`
    ).join("");
    fEl.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      state.factionFilter = b.dataset.f;
      renderCharFilterChips();
      renderCharacters();
    }));

    const stEl = document.getElementById("status-chips");
    const statuses = ["all", "Alive", "Deceased", "Slumbering", "Corrupted", "Sealed", "Unknown"];
    stEl.innerHTML = statuses.map(st =>
      `<button type="button" class="chip ${state.statusFilter === st ? "active" : ""}" data-st="${st}">${st === "all" ? "All Statuses" : st}</button>`
    ).join("");
    stEl.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      state.statusFilter = b.dataset.st;
      renderCharFilterChips();
      renderCharacters();
    }));
  }

  function renderCharCardHtml(c) {
    const blur = state.sealedSpoilers && c.spoiler ? "sealed-blur" : "";
    const peakCls = c.peakSeq === 0 ? "tier-god" : (typeof c.peakSeq === "number" && c.peakSeq <= 2 ? "tier-angel" : (typeof c.peakSeq === "number" && c.peakSeq <= 4 ? "tier-saint" : ""));
    const avatar = c.portrait
      ? `<img src="${esc(c.portrait)}" alt="${esc(c.name)}" class="char-portrait" loading="lazy" />`
      : `<div class="char-monogram font-display ${peakCls}">${esc(initials(c.name))}</div>`;
    const peakLabel = typeof c.peakSeq === "number" ? `Seq ${c.peakSeq}` : "";
    return `
      <article class="gothic-panel char-card ${c.portrait ? "char-featured" : ""}" data-cid="${esc(c.id)}">
        <div class="char-row">
          ${avatar}
          <div class="char-body-col">
            <div class="char-top">
              <div style="min-width:0;">
                <div class="char-name font-display">${esc(c.name)}</div>
                <div class="char-aliases font-ui">${esc((c.aliases || []).slice(0, 3).join(" · "))}</div>
              </div>
              <span class="char-ch-badge font-mono">V${c.volume} &middot; Ch.${c.firstChapter}</span>
            </div>
            <div class="char-badges font-ui">
              <span class="char-path-tag">${esc(c.pathwayLabel || "Unknown")}${peakLabel ? ` &middot; ${peakLabel}` : ""}</span>
              <span class="status-seal ${statusClass(c.status)}">${esc(c.status || "Unknown")}</span>
            </div>
            <div class="char-desc font-ui ${blur}">${esc(c.summary)}</div>
            <div class="char-foot font-ui">
              <span>${esc(c.faction)} &middot; ${(c.journey || []).length} milestones</span>
              <span>Journey &rsaquo;</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderCharacters() {
    const q = state.charQuery.trim().toLowerCase();
    const list = ALL_CHARACTERS.filter(c => {
      if (state.volFilter !== "all") {
        const vNum = Number(state.volFilter);
        const appears = c.volume === vNum || (Array.isArray(c.volumes) && c.volumes.includes(vNum));
        if (!appears) return false;
      }
      if (state.factionFilter !== "all" && c.faction !== state.factionFilter) return false;
      if (state.pathwayFilter !== "all" && c.pathwayId !== state.pathwayFilter) return false;
      if (state.statusFilter !== "all" && c.status !== state.statusFilter) return false;
      if (!q) return true;
      const journeyStr = (c.journey || []).map(j => `vol ${j.vol} ch ${j.ch} seq ${j.seq} ${j.stage} ${j.note}`).join(" ");
      return [
        c.name, (c.aliases || []).join(" "), c.pathwayLabel, c.faction, c.status,
        c.quote || "", c.summary || "", (c.relations || []).join(" "),
        `ch ${c.firstChapter}`, `ch.${c.firstChapter}`, `vol ${c.volume}`, `volume ${c.volume}`,
        journeyStr
      ].join(" ").toLowerCase().includes(q);
    });

    if (state.charSort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (state.charSort === "power") list.sort((a, b) => (a.peakSeq ?? 99) - (b.peakSeq ?? 99) || a.firstChapter - b.firstChapter);
    else if (state.charSort === "volume") list.sort((a, b) => a.volume - b.volume || a.firstChapter - b.firstChapter);
    else list.sort((a, b) => a.firstChapter - b.firstChapter);

    state.filteredCharIds = list.map(c => c.id);

    const hasFilters = q || state.volFilter !== "all" || state.factionFilter !== "all" || state.pathwayFilter !== "all" || state.statusFilter !== "all";
    document.getElementById("char-count").textContent = `Showing ${list.length} of ${ALL_CHARACTERS.length} Book 1 souls`;
    document.getElementById("char-reset-filters").style.display = hasFilters ? "inline" : "none";

    const out = document.getElementById("char-list");
    if (!list.length) {
      out.innerHTML = `<div style="text-align:center;padding:34px;color:var(--ink-muted);" class="font-ui">No chronicled souls match those seals.</div>`;
      return;
    }

    const useGrouped = state.charGrouped && (state.charSort === "chapter" || state.charSort === "volume");
    if (useGrouped) {
      const vols = VOLUMES.filter(v => list.some(c => c.volume === v.id));
      out.innerHTML = vols.map(v => {
        const chars = list.filter(c => c.volume === v.id);
        return `
          <div class="vol-header">
            <div class="vol-title font-display">${esc(v.title)}</div>
            <div class="vol-range font-mono">${esc(v.chapters)}</div>
          </div>
          <div class="vol-meta font-ui"><strong style="color:var(--gold);">${esc(v.setting)}:</strong> ${esc(v.theme)}</div>
          ${chars.map(renderCharCardHtml).join("")}
        `;
      }).join("");
    } else {
      out.innerHTML = list.map(renderCharCardHtml).join("");
    }

    out.querySelectorAll(".char-card").forEach(card => {
      card.addEventListener("click", () => openCharacterSheet(card.dataset.cid));
    });
  }

  const cSearch = document.getElementById("char-search");
  const cClear = document.getElementById("char-clear");
  cSearch.addEventListener("input", () => { state.charQuery = cSearch.value; cClear.classList.toggle("show", !!cSearch.value); renderCharacters(); });
  cClear.addEventListener("click", () => { cSearch.value = ""; state.charQuery = ""; cClear.classList.remove("show"); renderCharacters(); });
  document.getElementById("char-pathway-select").addEventListener("change", e => { state.pathwayFilter = e.target.value; renderCharacters(); });
  document.getElementById("char-sort-select").addEventListener("change", e => {
    state.charSort = e.target.value;
    if (state.charSort === "az" || state.charSort === "power") state.charGrouped = false;
    else state.charGrouped = true;
    document.getElementById("char-view-toggle").textContent = state.charGrouped ? "Grouped" : "Flat";
    renderCharacters();
  });
  document.getElementById("char-view-toggle").addEventListener("click", () => {
    state.charGrouped = !state.charGrouped;
    document.getElementById("char-view-toggle").textContent = state.charGrouped ? "Grouped" : "Flat";
    haptic("light");
    renderCharacters();
  });
  document.getElementById("char-reset-filters").addEventListener("click", () => {
    state.charQuery = ""; state.volFilter = "all"; state.factionFilter = "all"; state.pathwayFilter = "all"; state.statusFilter = "all";
    cSearch.value = ""; cClear.classList.remove("show");
    document.getElementById("char-pathway-select").value = "all";
    renderCharFilterChips();
    renderCharacters();
  });

  // ---------- SHEET 3: FULLSCREEN CHARACTER JOURNEY CHRONICLE ----------
  const cSheet = document.getElementById("character-sheet");
  const cSheetBody = document.getElementById("char-sheet-body");
  const cGestures = attachSheetGestures({
    sheet: cSheet,
    dragBar: document.getElementById("char-drag-bar"),
    body: cSheetBody,
    name: "character",
    onSwipeLeft: vel => cycleCharacterSheet(1, vel),
    onSwipeRight: vel => cycleCharacterSheet(-1, vel),
    onClose: () => closeCharacterSheet()
  });

  function openCharacterSheet(cid, opts = {}) {
    const c = getCharById(cid);
    if (!c) return;
    const dir = opts.dir || 0;
    state.currentCharId = c.id;
    pushSheetStack("character");
    haptic(dir !== 0 ? "light" : "medium");
    try {
      if (dir !== 0) AUDIO()?.playSwipe?.(opts.velocity || 1);
      else AUDIO()?.playCardFlip?.();
    } catch {}

    const listIds = state.filteredCharIds.includes(c.id) ? state.filteredCharIds : ALL_CHARACTERS.map(x => x.id);
    const pos = listIds.indexOf(c.id);
    document.getElementById("char-pill-label").textContent = `${pos + 1} / ${listIds.length}`;

    const peakCls = c.peakSeq === 0 ? "tier-god" : (typeof c.peakSeq === "number" && c.peakSeq <= 2 ? "tier-angel" : (typeof c.peakSeq === "number" && c.peakSeq <= 4 ? "tier-saint" : ""));
    const heroMedia = c.portrait
      ? `<img src="${esc(c.portrait)}" alt="${esc(c.name)}" class="char-hero-portrait" />`
      : `<div class="char-hero-medallion font-display ${peakCls}">${esc(initials(c.name))}</div>`;
    const hasValidPathway = PATHWAYS.some(p => p.id === c.pathwayId);
    const blur = state.sealedSpoilers && c.spoiler ? "sealed-blur" : "";

    const journeyHtml = (c.journey || []).map(j => {
      const cls = j.seq === 0 ? "tier-god" : (typeof j.seq === "number" && j.seq <= 2 ? "tier-angel" : (typeof j.seq === "number" && j.seq <= 4 ? "tier-saint" : ""));
      return `
        <div class="seq-node ${cls}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div class="font-display ${blur}" style="font-size:15.5px;font-weight:700;color:var(--gold-bright);">${esc(j.stage)}</div>
            <span class="font-mono" style="font-size:10px;color:var(--crimson-bright);flex-shrink:0;">Vol ${j.vol} &middot; Ch ${j.ch}</span>
          </div>
          ${typeof j.seq === "number" ? `<div class="font-ui" style="font-size:10.5px;color:var(--gold);margin-top:2px;">Sequence ${j.seq}</div>` : ""}
          <div class="font-ui ${blur}" style="font-size:12px;color:var(--ink-soft);margin-top:4px;line-height:1.48;">${esc(j.note)}</div>
        </div>
      `;
    }).join("");

    const relHtml = (c.relations || []).map(r => {
      const matched = findCharacterByName(r);
      if (matched) return `<button type="button" class="chip active" data-rel-cid="${esc(matched.id)}">${esc(r)} &rarr;</button>`;
      return `<span class="chip">${esc(r)}</span>`;
    }).join("");

    cSheetBody.innerHTML = `
      <div class="char-hero">
        ${heroMedia}
        <h2 class="font-display" style="margin:0 0 4px;font-size:30px;color:var(--gold-bright);line-height:1.08;">${esc(c.name)}</h2>
        ${(c.aliases || []).length ? `<div class="font-ui" style="font-size:11.5px;color:var(--gold-champagne);font-style:italic;max-width:340px;margin:0 auto;">${esc(c.aliases.join(" · "))}</div>` : ""}
        <div class="char-badges font-ui" style="justify-content:center;margin-top:10px;">
          <span class="char-ch-badge font-mono">First: Vol ${c.volume} &middot; Ch. ${c.firstChapter}</span>
          <span class="status-seal ${statusClass(c.status)}">${esc(c.status || "Unknown")}</span>
          <span class="char-path-tag">${esc(c.faction)}</span>
        </div>
      </div>

      <div class="sheet-content" style="padding-top:14px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;" class="font-ui">
          ${hasValidPathway
            ? `<button type="button" class="chip active" id="char-open-pathway">Pathway: ${esc(c.pathwayLabel)} &rarr;</button>`
            : `<span class="chip">${esc(c.pathwayLabel || "Non-Beyonder")}</span>`}
          ${hasValidPathway && typeof c.peakSeq === "number"
            ? `<button type="button" class="chip active" id="char-open-seq">Peak: Seq ${c.peakSeq} Dossier &rarr;</button>`
            : ""}
        </div>

        ${c.quote ? `<div class="char-quote-frame">&ldquo;${esc(c.quote)}&rdquo;</div>` : ""}

        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Overview</div>
          <div class="dossier-text ${blur}">${esc(c.summary)}</div>
        </div>

        <div class="divider-rune font-engraved">Book 1 Journey Timeline (${(c.journey || []).length} Milestones)</div>
        <div class="seq-ladder">${journeyHtml}</div>

        ${relHtml ? `
          <div class="gothic-panel dossier-block font-ui" style="margin-top:14px;">
            <div class="dossier-lbl">Key Relations &amp; Bonds</div>
            <div class="chip-row" style="flex-wrap:wrap;">${relHtml}</div>
          </div>
        ` : ""}

        <div class="sheet-nav-row font-ui">
          <button type="button" id="char-foot-prev" class="magic-btn font-engraved" style="background:rgba(20,14,28,0.95);">&larr; Prev Soul</button>
          <button type="button" id="char-foot-next" class="magic-btn font-engraved">Next Soul &rarr;</button>
        </div>
      </div>
    `;

    cGestures.cancel();
    animateSheetBody(cSheetBody, dir);
    cSheet.scrollTop = 0;
    cSheet.classList.add("open");
    cSheet.setAttribute("aria-hidden", "false");

    const op = document.getElementById("char-open-pathway");
    if (op) op.addEventListener("click", () => openPathwaySheet(c.pathwayId));
    const os = document.getElementById("char-open-seq");
    if (os) os.addEventListener("click", () => openSequenceSheet(c.pathwayId, c.peakSeq));
    cSheet.querySelectorAll("[data-rel-cid]").forEach(b => b.addEventListener("click", () => openCharacterSheet(b.dataset.relCid, { dir: 1 })));
    cSheet.querySelectorAll(".sealed-blur").forEach(el => el.addEventListener("click", () => { el.classList.toggle("broken"); haptic("light"); }));
    document.getElementById("char-foot-prev").addEventListener("click", () => cycleCharacterSheet(-1));
    document.getElementById("char-foot-next").addEventListener("click", () => cycleCharacterSheet(1));
  }

  function cycleCharacterSheet(step, velocity = 1) {
    if (!cSheet.classList.contains("open")) return;
    const ids = state.filteredCharIds.includes(state.currentCharId) ? state.filteredCharIds : ALL_CHARACTERS.map(x => x.id);
    const idx = ids.indexOf(state.currentCharId);
    openCharacterSheet(ids[(idx + step + ids.length) % ids.length], { dir: step, velocity });
  }
  function closeCharacterSheet() {
    cGestures.cancel();
    cSheet.classList.remove("open");
    cSheet.setAttribute("aria-hidden", "true");
    popSheetStack("character");
    haptic("light");
    try { AUDIO()?.playSwipe?.(0.7); } catch {}
  }
  document.getElementById("char-close-btn").addEventListener("click", closeCharacterSheet);
  document.getElementById("char-prev-btn").addEventListener("click", () => cycleCharacterSheet(-1));
  document.getElementById("char-next-btn").addEventListener("click", () => cycleCharacterSheet(1));

  // ---------- ANDROID BACK BUTTON (STACKED SHEETS → SANCTUM) ----------
  window.handleAndroidBack = () => {
    if (gResults.classList.contains("open")) { closeOmnibox(); return true; }
    if (state.sheetStack.length > 0) {
      const top = state.sheetStack[state.sheetStack.length - 1];
      if (top === "character") closeCharacterSheet();
      else if (top === "sequence") closeSequenceSheet();
      else closePathwaySheet();
      return true;
    }
    if (state.tab !== "sanctum") { switchTab("sanctum"); return true; }
    return false;
  };

  // ---------- SEFIROT, REALMS, LAWS & ARTIFACTS ----------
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
            ${g.pathways.map(pid => `<button type="button" class="chip active" data-sef-open="${pid}">${esc(getPathway(pid).name)}</button>`).join("")}
          </div>
        </div>
      </article>
    `).join("");
    document.querySelectorAll("[data-sef-open]").forEach(b => b.addEventListener("click", () => openPathwaySheet(b.dataset.sefOpen)));

    document.getElementById("realms-list").innerHTML = REALMS_LORE.map(r => `
      <div class="gothic-panel font-ui" style="padding:13px 14px;margin-bottom:10px;">
        <div class="font-engraved" style="font-size:10px;color:var(--crimson-bright);">${esc(r.tag)}</div>
        <div class="font-display" style="font-size:17px;color:var(--gold-bright);font-weight:700;margin:2px 0 5px;">${esc(r.title)}</div>
        <div style="font-size:12px;line-height:1.52;color:var(--ink-soft);">${esc(r.body)}</div>
      </div>
    `).join("");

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

  // ---------- TRIALS: PENDULUM, 3D FLIP TAROT, ACTING VIAL, GAME HUB ----------
  let pendulumBusy = false;
  document.getElementById("invoke-pendulum-btn").addEventListener("click", () => {
    if (pendulumBusy) return;
    pendulumBusy = true;
    haptic("heavy");
    const c = centerCoords();
    try { AUDIO()?.playWhisper?.(); FX()?.shockwave?.(c.x, c.y - 40, "#f5dda2", 160); FX()?.runes?.(c.x, c.y - 40, 6, "#f5dda2"); } catch {}
    const tickIv = setInterval(() => { try { AUDIO()?.playPendulumTick?.(); } catch {} }, 340);
    const arm = document.getElementById("pendulum-arm");
    const res = document.getElementById("pendulum-result");
    arm.className = "pendulum-arm invoking";
    res.innerHTML = `<div style="font-style:italic;color:var(--gold-bright);font-size:13px;">Listening above the Gray Fog&hellip;</div>`;
    setTimeout(() => {
      clearInterval(tickIv);
      const pick = PENDULUM_ANSWERS[Math.floor(Math.random() * PENDULUM_ANSWERS.length)];
      arm.className = "pendulum-arm " + (pick.dir === 1 ? "verdict-yes" : pick.dir === -1 ? "verdict-no" : "");
      res.innerHTML = `<div class="font-display" style="font-size:17px;color:${pick.dir === -1 ? "var(--crimson-bright)" : "var(--gold-bright)"};font-weight:700;">${esc(pick.verdict)}</div><div class="font-ui" style="font-size:11.5px;color:var(--ink-soft);margin-top:2px;">${esc(pick.sub)}</div>`;
      haptic("medium");
      try { AUDIO()?.playMagicCast?.(pick.dir === 1 ? 659.25 : pick.dir === -1 ? 392.0 : 523.25); FX()?.burst?.(c.x, c.y - 40, pick.dir === -1 ? "#ee5c68" : "#f5dda2", 22); } catch {}
      pendulumBusy = false;
    }, 1750);
  });

  const flipCard = document.getElementById("flip-card");
  const inspectDrawnBtn = document.getElementById("inspect-drawn-btn");
  function doTarotDraw() {
    haptic("medium");
    try { AUDIO()?.playCardFlip?.(); } catch {}
    if (flipCard.classList.contains("flipped")) {
      flipCard.classList.remove("flipped");
      inspectDrawnBtn.style.display = "none";
      setTimeout(revealRandomCard, 420);
    } else revealRandomCard();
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
    try { FX()?.burst?.(c.x, c.y, "#f5dda2", 24); FX()?.runes?.(c.x, c.y, 7, "#f5dda2"); AUDIO()?.playMagicCast?.(587.33); } catch {}
    haptic("heavy");
  }
  document.getElementById("flip-stage").addEventListener("click", doTarotDraw);
  document.getElementById("draw-tarot-btn").addEventListener("click", doTarotDraw);
  inspectDrawnBtn.addEventListener("click", () => { if (state.drawnPathwayId) openPathwaySheet(state.drawnPathwayId); });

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
    if (state.digestion >= 100) { showToast("Potion fully digested! Tap Ascend \u2191"); return; }
    state.digestion = Math.min(100, state.digestion + 15);
    haptic("medium");
    persist(); renderVial(); renderBoundBanner();
    const c = centerCoords();
    if (state.digestion === 100) {
      try { AUDIO()?.playAscend?.(); FX()?.shockwave?.(c.x, c.y, "#f5dda2", 190); FX()?.runes?.(c.x, c.y, 10, "#f5dda2"); } catch {}
      showToast("Digestion complete! You may advance safely.");
    } else {
      try { AUDIO()?.playMagicCast?.(523.25 + state.digestion * 2.5); FX()?.burst?.(c.x, c.y, "#f5dda2", 16); } catch {}
    }
  });
  document.getElementById("ascend-btn").addEventListener("click", () => {
    if (state.boundSeq <= 0) { showToast("You already sit upon a Divine Throne (Seq 0)!"); return; }
    if (state.digestion < 100) { haptic("light"); try { AUDIO()?.playDamage?.(); } catch {} showToast("Digest 100% first or risk losing control!"); return; }
    state.boundSeq -= 1; state.digestion = 10;
    haptic("heavy");
    persist(); renderVial(); renderBoundBanner();
    const p = getPathway(state.boundPathwayId);
    const s = p.sequences.find(x => x.seq === state.boundSeq);
    const c = centerCoords();
    try {
      AUDIO()?.playAscend?.(); FX()?.flash?.("rgba(245,221,162,0.34)", 360);
      FX()?.shockwave?.(c.x, c.y, "#f5dda2", 260); FX()?.lightning?.(c.x - 100, 0, c.x + 20, c.y, "#f5dda2");
      FX()?.runes?.(c.x, c.y, 14, "#f5dda2"); FX()?.burst?.(c.x, c.y, "#f5dda2", 38); FX()?.screenShake?.(9, 280);
    } catch {}
    showToast(`Ascended to Seq ${s.seq}: ${s.name}!`);
  });

  function mountGameHub() {
    const root = document.getElementById("game-hub-root");
    if (!root || !GAME()?.mountHub) return;
    try {
      GAME().mountHub(root, {
        getBoundPathway: () => {
          const p = getPathway(state.boundPathwayId);
          return { ...p, id: p.id, seq: state.boundSeq, digestion: state.digestion };
        },
        openPathway: id => openPathwaySheet(id),
        bindPathway: id => bindPathwayToSoul(id, { silent: true }),
        onReward: reward => handleReward(reward),
        toast: msg => showToast(msg)
      });
    } catch (err) {
      console.error("Failed to mount LOTM_GAME hub:", err);
    }
  }

  // ---------- INIT ----------
  populateCharacterPathwaySelect();
  renderBoundBanner();
  renderGroupChips();
  renderPathways();
  renderSeqTierChips();
  renderGlobalSequences();
  renderCharFilterChips();
  renderCharacters();
  renderVial();
  renderSefirot();
  mountGameHub();
  renderPlayerBadge();
  syncSwipeDots();
  syncSoundBtn();
})();
