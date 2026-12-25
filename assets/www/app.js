(() => {
  const { QUOTES, SEFIROT_GROUPS, PATHWAYS, VOLUMES, LAWS, ARTIFACTS } = window.LOTM_DATA;

  // Merge all 220 deep Sequence dossiers, 152 Book 1 Characters, Epochs, Families, and Globe Locations
  const SEQ_LORE = Object.assign({}, window.LOTM_SEQ_LORE_A || {}, window.LOTM_SEQ_LORE_B || {});
  const ALL_CHARACTERS = [
    ...(Array.isArray(window.LOTM_CHARS_EARLY) ? window.LOTM_CHARS_EARLY : []),
    ...(Array.isArray(window.LOTM_CHARS_LATE) ? window.LOTM_CHARS_LATE : [])
  ];
  const ALL_EPOCHS = Array.isArray(window.LOTM_EPOCHS) ? window.LOTM_EPOCHS : [];
  const ALL_FAMILIES = Array.isArray(window.LOTM_FAMILIES) ? window.LOTM_FAMILIES : [];
  const GLOBE_DATA = () => window.LOTM_GLOBE_DATA || { LOCATIONS: [], EPOCH_TERRITORIES: {}, REGIONS: [] };
  const GLOBE = () => window.LOTM_GLOBE;

  const TAB_ORDER = ["globe", "epochs", "families", "pathways", "characters"];
  const SWIPE_TABS = ["epochs", "families", "pathways", "characters"]; // swipe disabled on Globe
  const AUDIO = () => window.LOTM_AUDIO;
  const FX = () => window.LOTM_FX;

  // Realms & Gray Fog lore entries for Pathways -> 9 Sefirot & Laws sub-view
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

  // Custom inline SVG heraldic emblems for all 15 family emblem keys
  const FAMILY_EMBLEMS = {
    crown: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 23L4 10l6.5 6L16 7l5.5 9L28 10l-1 13H5z"/><path d="M6 26h20"/><circle cx="16" cy="5.5" r="1.4" fill="currentColor"/><circle cx="4" cy="8.5" r="1.2" fill="currentColor"/><circle cx="28" cy="8.5" r="1.2" fill="currentColor"/></svg>`,
    door: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 27V13a8 8 0 0 1 16 0v14"/><path d="M5 27h22"/><path d="M12 27V14a4 4 0 0 1 8 0v13" opacity="0.6"/><circle cx="19.5" cy="18" r="1.5" fill="currentColor"/><path d="M16 5V2.5M8.5 7.5L6.5 5.5M23.5 7.5l2-2" opacity="0.75"/></svg>`,
    monocle: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="15" cy="14" r="7.5"/><circle cx="15" cy="14" r="4" opacity="0.45"/><path d="M22.5 14c3.5 0 4.5 3.5 3.5 7.5-.7 2.8-2.4 5-5.5 6.2"/><path d="M12 11.5a4 4 0 0 1 4-1.2" stroke-linecap="round" opacity="0.7"/></svg>`,
    wolf: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 14L6 5l7 5h6l7-5-1 9-3 9-6 4.5-6-4.5-3-9z"/><path d="M12 15.5l1.5 1M20 15.5l-1.5 1M14.5 21.5h3l-1.5 2-1.5-2z"/><path d="M16 23.5V27" opacity="0.6"/></svg>`,
    flame: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M16 4c1.2 4.5 7 7.4 7 14a7 7 0 0 1-14 0c0-3 1.4-5.4 3-7 0 2.2 1.2 3.4 2.2 3.6C13.5 11.2 14.5 7.2 16 4z"/><path d="M16 14c1 2.2 3 3.5 3 6a3 3 0 0 1-6 0c0-1.6.9-3 3-6z" fill="currentColor" opacity="0.3"/></svg>`,
    scales: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16 5v21M9 26h14M6 10h20"/><path d="M8 10l-3.5 8h7L8 10zM24 10l-3.5 8h7L24 10z" stroke-linejoin="round"/><circle cx="16" cy="6" r="1.5" fill="currentColor"/></svg>`,
    moon: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 6.5A10.5 10.5 0 1 0 25.5 21a8.5 8.5 0 1 1-4.5-14.5z"/><circle cx="21.5" cy="11" r="1.3" fill="currentColor"/><path d="M24 15v2M23 16h2" opacity="0.8"/></svg>`,
    skull: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M16 5a9.5 9.5 0 0 0-8 14.6V23a1.5 1.5 0 0 0 1.5 1.5H12v2.5h8v-2.5h2.5A1.5 1.5 0 0 0 24 23v-3.4A9.5 9.5 0 0 0 16 5z"/><circle cx="12.5" cy="15" r="2" fill="currentColor"/><circle cx="19.5" cy="15" r="2" fill="currentColor"/><path d="M16 18.5l-1 2h2l-1-2zM14 24.5v2.5M18 24.5v2.5"/></svg>`,
    feather: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M25 6c-7.5 1-13.5 6.5-15.5 14.5L7 26l5.5-2.5C20.5 21.5 25 14.5 25 6z"/><path d="M7 26l14-14M13 18h4M15.5 13.5v4" opacity="0.7"/></svg>`,
    tower: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 27V11h12v16M7 27h18"/><path d="M8.5 11V6h3.5v2h2.5V6h3v2H20V6h3.5v5"/><path d="M14 27v-6a2 2 0 0 1 4 0v6"/><circle cx="16" cy="15" r="1.4" fill="currentColor"/></svg>`,
    quill: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M26 5c-9 1-16 8-17 17l-2 5 5-2c9-1 14-11 14-20z"/><path d="M7 27l12.5-12.5"/><path d="M12.5 21.5c3.5-.4 6.5-2 8.5-4.5" opacity="0.65"/></svg>`,
    chalice: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h14v5a7 7 0 0 1-14 0V6z"/><path d="M16 18v7M10.5 26h11"/><path d="M9 9H6.5a2.5 2.5 0 0 0 0 5H9M23 9h2.5a2.5 2.5 0 0 1 0 5H23" opacity="0.7"/><path d="M12 11.5h8" opacity="0.55"/></svg>`,
    star: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M16 4l2.8 8.2L27 16l-8.2 3.8L16 28l-2.8-8.2L5 16l8.2-3.8L16 4z"/><circle cx="16" cy="16" r="2.2" fill="currentColor"/></svg>`,
    rose: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="16" cy="12" r="6"/><path d="M16 9a3 3 0 0 1 3 3c0 2-2 3-3.5 2.5-1.5-.5-2-2.2-1-3.5"/><path d="M16 18v9M16 22c-3-.5-5-2-6-4M16 23c3-.5 5-2 6-4"/></svg>`,
    mask: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 9c3.5-2.5 14.5-2.5 18 0v6.5c0 6.5-4.2 10.5-9 12-4.8-1.5-9-5.5-9-12V9z"/><path d="M10.5 14.5c1.5-1 3-1 4.2 0M17.3 14.5c1.2-1 2.7-1 4.2 0"/><path d="M12 20.5c1.5 1.8 6.5 1.8 8 0" stroke-linecap="round"/></svg>`
  };
  const familyEmblemSvg = key => FAMILY_EMBLEMS[key] || FAMILY_EMBLEMS.star;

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

  function famTierClass(tier) {
    const t = String(tier || "").toLowerCase();
    if (t.includes("imperial")) return "ft-imperial";
    if (t.includes("angel")) return "ft-angel";
    if (t.includes("royal")) return "ft-royal";
    if (t.includes("ancient")) return "ft-ancient-race";
    return "ft-great-noble";
  }

  // ---------- PERSISTENT STATE ----------
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem("lotm_state") || "{}"); } catch { return {}; }
  })();

  const state = {
    tab: "globe", // default landing tab
    pwMode: "paths", // "paths" | "seqs" | "sefirot"
    groupFilter: "all",
    pathwayQuery: "",
    seqQuery: "",
    seqTierFilter: "all",
    famTierFilter: "all",
    famPathwayFilter: "all",
    famQuery: "",
    volFilter: "all",
    factionFilter: "all",
    pathwayFilter: "all",
    charSort: "chapter",
    charGrouped: true,
    charQuery: "",
    sealedSpoilers: !!saved.sealedSpoilers,
    boundPathwayId: saved.boundPathwayId || "fool",
    soundOn: false,
    globeMounted: false,
    currentSheetPid: null,
    currentFamId: null,
    currentSeqRef: null,
    currentCharId: null,
    filteredFamIds: ALL_FAMILIES.map(f => f.id),
    filteredCharIds: ALL_CHARACTERS.map(c => c.id),
    sheetStack: [] // ["pathway", "family", "sequence", "character"]
  };

  function persist() {
    try {
      localStorage.setItem("lotm_state", JSON.stringify({
        sealedSpoilers: state.sealedSpoilers,
        boundPathwayId: state.boundPathwayId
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

  // ---------- HELPERS ----------
  const esc = s => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const getPathway = id => PATHWAYS.find(p => p.id === id) || PATHWAYS[0];
  const getPathwayIndex = id => Math.max(0, PATHWAYS.findIndex(p => p.id === id));
  const getCharById = id => ALL_CHARACTERS.find(c => c.id === id) || null;
  const getFamilyById = id => ALL_FAMILIES.find(f => f.id === id) || null;
  const getLocationById = id => (GLOBE_DATA().LOCATIONS || []).find(l => l.id === id) || null;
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

  function openCharacterSheetByName(raw) {
    const match = findCharacterByName(raw);
    if (match) {
      openCharacterSheet(match.id);
      return true;
    }
    showToast(`No chronicle sheet found for ${raw}.`);
    return false;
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

  // ---------- INIT VFX ENGINE (PAUSED ON GLOBE FOR LOCKED 60FPS!) ----------
  const fxCanvas = document.getElementById("fx-canvas");
  try {
    FX()?.init?.(fxCanvas);
    FX()?.setMood?.("sanctum");
    FX()?.pause?.();
  } catch {}

  const omniboxModal = document.getElementById("omnibox-modal");
  const isOmniboxOpen = () => omniboxModal && omniboxModal.classList.contains("open");

  function moodForTab(tabId) {
    if (tabId === "characters") return "chronicle";
    if (tabId === "epochs") return "sefirot";
    if (tabId === "families") return "divination";
    if (tabId === "pathways") return state.pwMode === "sefirot" ? "sefirot" : "pathways";
    return "sanctum";
  }

  function syncGlobeAndFxLifecycle() {
    const onGlobe = state.tab === "globe";
    document.body.classList.toggle("world-active", onGlobe);
    const shouldRunGlobe = onGlobe && state.sheetStack.length === 0 && !isOmniboxOpen() && !document.hidden;
    try {
      if (state.globeMounted) {
        if (shouldRunGlobe) GLOBE()?.resume?.();
        else GLOBE()?.pause?.();
      }
    } catch {}
    try {
      if (onGlobe || document.hidden) FX()?.pause?.();
      else {
        FX()?.setMood?.(moodForTab(state.tab));
        FX()?.resume?.();
      }
    } catch {}
  }

  document.addEventListener("visibilitychange", syncGlobeAndFxLifecycle);

  // ---------- MOUNT 3D GLOBE ----------
  function mountGlobeIfReady() {
    const root = document.getElementById("globe-root");
    if (!root || state.globeMounted || !GLOBE()?.mount) return;
    try {
      GLOBE().mount(root, {
        openPathway: pid => openPathwaySheet(pid),
        openCharacter: nameOrId => {
          const byId = getCharById(nameOrId);
          if (byId) openCharacterSheet(byId.id);
          else openCharacterSheetByName(nameOrId);
        },
        toast: msg => showToast(msg)
      });
      state.globeMounted = true;
      syncGlobeAndFxLifecycle();
    } catch (err) {
      console.error("Failed to mount LOTM_GLOBE:", err);
      root.innerHTML = `<div style="padding:40px 20px;text-align:center;color:var(--ink-muted);" class="font-ui">The celestial projection could not be summoned.</div>`;
    }
  }

  function jumpToGlobeLocation(locId, opts = {}) {
    closeOmnibox();
    closeAllSheetsSilent();
    if (state.tab !== "globe") switchTab("globe");
    mountGlobeIfReady();
    if (typeof opts.epoch === "number" && opts.epoch >= 0 && opts.epoch <= 5) {
      try { GLOBE()?.setEpoch?.(opts.epoch); } catch {}
    }
    setTimeout(() => {
      try {
        GLOBE()?.resume?.();
        GLOBE()?.flyTo?.(locId, { zoom: opts.zoom || 2.55, openDossier: opts.openDossier !== false });
      } catch {}
    }, 60);
    haptic("medium");
  }

  // ---------- AUDIO ----------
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

  // ---------- OPENING SPLASH ----------
  const splash = document.getElementById("ritual-splash");
  document.getElementById("enter-fog-btn").addEventListener("click", () => {
    haptic("heavy");
    splash.classList.add("dismissed");
    enableAudio(true);
    try { AUDIO()?.playAscend?.(); } catch {}
    mountGlobeIfReady();
    syncGlobeAndFxLifecycle();
    setTimeout(() => showToast("Drag to spin the world · Pinch to zoom", 3000), 420);
  });

  document.getElementById("top-brand-btn").addEventListener("click", () => {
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
      if (state.tab !== "globe") FX()?.burst?.(e.clientX || window.innerWidth - 60, e.clientY || 44, "#ee5c68", 14);
    } catch {}
    showToast(state.sealedSpoilers ? "Wax Seal active — major spoilers blurred." : "Wax Seals broken — all truths revealed.");
  });

  // ---------- TAB NAVIGATION & SWIPE (DISABLED ON GLOBE!) ----------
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
      if (isTarget && dir !== 0 && tabId !== "globe") {
        void s.offsetWidth;
        s.classList.add(dir > 0 ? "slide-from-right" : "slide-from-left");
        clearTimeout(tabAnimTimer);
        tabAnimTimer = setTimeout(() => s.classList.remove("slide-from-right", "slide-from-left"), 340);
      }
    });

    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
    syncSwipeDots();
    if (tabId === "pathways" && opts.pwMode) setPwMode(opts.pwMode);
    if (tabId === "globe") mountGlobeIfReady();
    syncGlobeAndFxLifecycle();

    haptic("light");
    try {
      const vel = opts.velocity || 1;
      const m = moodForTab(tabId);
      if (tabId !== "globe") FX()?.setSwipeMomentum?.(dir !== 0 ? -dir * 24 * vel : 0);
      AUDIO()?.playSwipe?.(vel);
      AUDIO()?.setMood?.(m);
    } catch {}

    if (tabId !== "globe") window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll(".swipe-dot").forEach(dot => {
    dot.addEventListener("click", () => switchTab(dot.dataset.tab));
  });
  document.getElementById("swipe-prev-tab").addEventListener("click", () => {
    const i = SWIPE_TABS.indexOf(state.tab);
    if (i > 0) switchTab(SWIPE_TABS[i - 1], { dir: -1, velocity: 1.0 });
  });
  document.getElementById("swipe-next-tab").addEventListener("click", () => {
    const i = SWIPE_TABS.indexOf(state.tab);
    if (i >= 0 && i < SWIPE_TABS.length - 1) switchTab(SWIPE_TABS[i + 1], { dir: 1, velocity: 1.0 });
  });

  // ---------- HORIZONTAL TAB SWIPE (Epochs <-> Families <-> Pathways <-> Characters ONLY) ----------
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
    "input",
    "textarea",
    "select",
    "[data-no-tab-swipe]",
    "#screen-globe",
    "#globe-root",
    "#bottom-nav",
    "#top-bar",
    "#swipe-indicator"
  ].join(",");

  let tabSwipe = null;
  appShell.addEventListener("pointerdown", e => {
    if (state.tab === "globe") return; // 1-finger drag spins the 3D globe!
    if (e.isPrimary === false) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!splash.classList.contains("dismissed")) return;
    if (state.sheetStack.length > 0 || isOmniboxOpen()) return;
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
    const idx = SWIPE_TABS.indexOf(state.tab);
    const atEdge = (idx <= 0 && dx > 0) || (idx === SWIPE_TABS.length - 1 && dx < 0);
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
    const idx = SWIPE_TABS.indexOf(state.tab);
    const dist = Math.min(82, window.innerWidth * 0.19);
    suppressClickUntil = Date.now() + 250;
    if ((dx < -dist || vx < -0.42) && idx >= 0 && idx < SWIPE_TABS.length - 1) {
      switchTab(SWIPE_TABS[idx + 1], { dir: 1, velocity: Math.min(2.1, Math.max(0.8, Math.abs(vx) * 2)) });
      return;
    }
    if ((dx > dist || vx > 0.42) && idx > 0) {
      switchTab(SWIPE_TABS[idx - 1], { dir: -1, velocity: Math.min(2.1, Math.max(0.8, Math.abs(vx) * 2)) });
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

  // ---------- GLOBAL OMNIBOX SEARCH MODAL ----------
  const gSearchOpen = document.getElementById("global-search-open");
  const gSearchClose = document.getElementById("omnibox-close-btn");
  const gBackdrop = document.getElementById("omnibox-backdrop");
  const gSearch = document.getElementById("global-search");
  const gClear = document.getElementById("global-clear");
  const gResults = document.getElementById("global-results");

  function openOmnibox() {
    omniboxModal.classList.add("open");
    omniboxModal.setAttribute("aria-hidden", "false");
    syncGlobeAndFxLifecycle();
    haptic("light");
    try { AUDIO()?.playClick?.(); } catch {}
    setTimeout(() => { try { gSearch.focus(); } catch {} }, 80);
  }

  function closeOmnibox() {
    omniboxModal.classList.remove("open");
    omniboxModal.setAttribute("aria-hidden", "true");
    syncGlobeAndFxLifecycle();
  }

  gSearchOpen.addEventListener("click", openOmnibox);
  gSearchClose.addEventListener("click", closeOmnibox);
  gBackdrop.addEventListener("click", closeOmnibox);

  function renderOmnibox(query) {
    const q = query.trim().toLowerCase();
    gClear.classList.toggle("show", !!query);
    if (q.length < 2) {
      gResults.innerHTML = `<div class="omni-empty font-ui">Search Backlund, Fourth Epoch, Abraham, Fool, Scholar of Yore, or Klein Moretti&hellip;</div>`;
      return;
    }

    const locHits = (GLOBE_DATA().LOCATIONS || []).filter(l =>
      [l.name, l.region, l.faction, l.deity, l.summary, ...(l.landmarks || []), ...(l.notableChars || [])].join(" ").toLowerCase().includes(q)
    ).slice(0, 6);

    const epochHits = ALL_EPOCHS.filter(ep =>
      [ep.name, ep.title, ep.span, ep.summary, ...(ep.rulingPowers || []), ...(ep.deities || []), ...(ep.events || []).map(ev => `${ev.title} ${ev.note}`)].join(" ").toLowerCase().includes(q)
    ).slice(0, 4);

    const famHits = ALL_FAMILIES.filter(f =>
      [f.name, f.epithet, f.tier, f.pathwayLabel, f.seat, f.backing, f.summary, ...(f.members || []), ...(f.heirlooms || [])].join(" ").toLowerCase().includes(q)
    ).slice(0, 5);

    const pHits = PATHWAYS.filter(p =>
      [p.name, ...p.altNames, p.groupLabel, p.sefirah].join(" ").toLowerCase().includes(q)
    ).slice(0, 4);

    const sHits = ALL_SEQUENCES.filter(s =>
      [s.name, s.alt, s.pathwayName, `seq ${s.seq}`, `sequence ${s.seq}`, s.tier, s.deep ? s.deep.symbolism : ""].join(" ").toLowerCase().includes(q)
    ).slice(0, 6);

    // Strictly EXCLUDE character death/fate fields from omnibox search haystack!
    const cHits = ALL_CHARACTERS.filter(c =>
      [c.name, ...(c.aliases || []), c.pathwayLabel, c.faction, c.quote || "", c.summary || ""].join(" ").toLowerCase().includes(q)
    ).slice(0, 7);

    const sefHits = SEFIROT_GROUPS.filter(g =>
      [g.name, g.sefirah, g.tierLabel, g.symbols].join(" ").toLowerCase().includes(q)
    ).slice(0, 3);

    let html = "";
    if (locHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Globe Locations</div>` + locHits.map(l => `
        <button type="button" class="omni-item" data-omni-type="location" data-id="${esc(l.id)}">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(l.name)}</div>
            <div class="omni-sub">${esc(l.region || "")}${l.faction ? ` &middot; ${esc(l.faction)}` : ""}</div>
          </div>
          <span class="omni-tag">Fly &rarr;</span>
        </button>
      `).join("");
    }
    if (epochHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Epochs</div>` + epochHits.map(ep => `
        <button type="button" class="omni-item" data-omni-type="epoch" data-id="${esc(ep.id)}">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(ep.name)}</div>
            <div class="omni-sub">${esc(ep.title)} &middot; ${esc(ep.span)}</div>
          </div>
          <span class="omni-tag">${esc(ep.roman)}</span>
        </button>
      `).join("");
    }
    if (famHits.length) {
      html += `<div class="omni-group-hdr font-engraved">Families &amp; Bloodlines</div>` + famHits.map(f => `
        <button type="button" class="omni-item" data-omni-type="family" data-id="${esc(f.id)}">
          <div class="omni-main">
            <div class="omni-title font-display">${esc(f.name)}</div>
            <div class="omni-sub">${esc(f.epithet)} &middot; ${esc(f.pathwayLabel)}</div>
          </div>
          <span class="omni-tag">${esc(f.tier)}</span>
        </button>
      `).join("");
    }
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
          <span class="omni-tag">${esc(c.pathwayLabel || "Book 1")}</span>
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
      html = `<div class="omni-empty font-ui">No echoes of &ldquo;${esc(query)}&rdquo; stir above the Gray Fog.</div>`;
    }
    gResults.innerHTML = html;

    gResults.querySelectorAll(".omni-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.omniType;
        haptic("light");
        if (type === "location") {
          jumpToGlobeLocation(btn.dataset.id);
        } else if (type === "epoch") {
          closeOmnibox();
          switchTab("epochs");
          scrollToEpoch(btn.dataset.id);
        } else if (type === "family") {
          closeOmnibox();
          openFamilySheet(btn.dataset.id);
        } else if (type === "pathway") {
          closeOmnibox();
          openPathwaySheet(btn.dataset.id);
        } else if (type === "sequence") {
          closeOmnibox();
          openSequenceSheet(btn.dataset.pid, Number(btn.dataset.seq));
        } else if (type === "character") {
          closeOmnibox();
          openCharacterSheet(btn.dataset.id);
        } else if (type === "sefirot") {
          closeOmnibox();
          switchTab("pathways", { pwMode: "sefirot" });
        }
      });
    });
  }

  gSearch.addEventListener("input", () => renderOmnibox(gSearch.value));
  gClear.addEventListener("click", () => {
    gSearch.value = "";
    renderOmnibox("");
    try { gSearch.focus(); } catch {}
  });

  // ---------- EPOCHS CHRONICLE ----------
  function scrollToEpoch(epochId) {
    setTimeout(() => {
      const card = document.getElementById(`epoch-card-${epochId}`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelectorAll("[data-epoch-jump]").forEach(b => b.classList.toggle("active", b.dataset.epochJump === epochId));
    }, 80);
  }

  function renderEpochs() {
    const jumpBar = document.getElementById("epoch-jump-bar");
    const out = document.getElementById("epochs-list");
    if (!ALL_EPOCHS.length) {
      out.innerHTML = `<div class="omni-empty font-ui">Epoch records are still drifting through the fog.</div>`;
      return;
    }

    jumpBar.innerHTML = ALL_EPOCHS.map((ep, i) => `
      <button type="button" class="chip ${i === 0 ? "active" : ""}" data-epoch-jump="${esc(ep.id)}">
        ${esc(ep.roman === "0" ? "Pre" : ep.roman)} &middot; ${esc(ep.name.replace(" Epoch", ""))}
      </button>
    `).join("");
    jumpBar.querySelectorAll("[data-epoch-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        haptic("light");
        try { AUDIO()?.playClick?.(); } catch {}
        scrollToEpoch(btn.dataset.epochJump);
      });
    });

    out.innerHTML = ALL_EPOCHS.map(ep => {
      const accent = ep.color || "#d9b263";
      const locChips = (ep.keyLocations || []).map(locId => {
        const loc = getLocationById(locId);
        const label = loc ? loc.name : locId.replace(/-/g, " ");
        return `<button type="button" class="chip chip-globe chip-mini" data-epoch-fly="${esc(locId)}" data-epoch-num="${ep.num}">&#10023; ${esc(label)} &rarr;</button>`;
      }).join("");

      const famChips = (ep.keyFamilies || []).map(fid => {
        const fam = getFamilyById(fid);
        if (!fam) return "";
        return `<button type="button" class="chip chip-family chip-mini" data-epoch-fam="${esc(fid)}">${esc(fam.name.replace(" Family", ""))}</button>`;
      }).join("");

      const eventsHtml = (ep.events || []).map(ev => {
        const charChips = (ev.chars || []).map(name => {
          const matched = findCharacterByName(name);
          if (matched) return `<button type="button" class="chip active chip-mini" data-epoch-cid="${esc(matched.id)}">${esc(name)}</button>`;
          return `<span class="chip chip-mini">${esc(name)}</span>`;
        }).join("");
        return `
          <div class="epoch-event-item">
            <div class="epoch-event-date font-mono">${esc(ev.date)}</div>
            <div class="epoch-event-title font-display">${esc(ev.title)}</div>
            <div class="epoch-event-note font-ui">${esc(ev.note)}</div>
            ${charChips ? `<div class="epoch-chip-wrap font-ui">${charChips}</div>` : ""}
          </div>
        `;
      }).join("");

      return `
        <article id="epoch-card-${esc(ep.id)}" class="gothic-panel reliquary-panel epoch-card" style="--epoch-accent:${esc(accent)};">
          <div class="epoch-accent-bar"></div>
          <div class="epoch-card-inner">
            <div class="epoch-head">
              <div class="epoch-roman-badge font-display">${esc(ep.roman)}</div>
              <div class="epoch-title-col">
                <div class="epoch-kicker font-engraved">${esc(ep.span)}</div>
                <h2 class="epoch-name font-display">${esc(ep.name)}</h2>
                <div class="epoch-epigraph">${esc(ep.title)}</div>
              </div>
            </div>

            <p class="epoch-summary font-ui">${esc(ep.summary)}</p>

            ${ep.globeFocus ? `
              <button type="button" class="magic-btn font-engraved" style="margin-bottom:12px;padding:9px 14px;font-size:10px;" data-epoch-fly="${esc(ep.globeFocus)}" data-epoch-num="${ep.num}">
                View ${esc(ep.name)} on 3D Globe &rarr;
              </button>
            ` : ""}

            <div class="epoch-meta-grid font-ui">
              <div class="epoch-meta-box">
                <div class="epoch-meta-lbl">Cosmic State &amp; Barrier</div>
                <div>${esc(ep.cosmicState)}</div>
              </div>
              <div class="epoch-meta-box">
                <div class="epoch-meta-lbl">Ruling Powers</div>
                <div>${esc((ep.rulingPowers || []).join(" · "))}</div>
              </div>
              <div class="epoch-meta-box">
                <div class="epoch-meta-lbl">Prominent Deities &amp; Sovereigns</div>
                <div>${esc((ep.deities || []).join(" · "))}</div>
              </div>
              <div class="epoch-meta-box" style="border-left:2px solid var(--crimson-bright);">
                <div class="epoch-meta-lbl" style="color:var(--crimson-bright);">Blasphemy Slate</div>
                <div>${esc(ep.blasphemySlate)}</div>
              </div>
            </div>

            <div class="epoch-section-lbl font-engraved">Chronological Milestones (${(ep.events || []).length})</div>
            <div class="epoch-events-ladder">${eventsHtml}</div>

            ${locChips ? `
              <div class="epoch-section-lbl font-engraved">Fly on 3D Globe</div>
              <div class="epoch-chip-wrap font-ui">${locChips}</div>
            ` : ""}

            ${famChips ? `
              <div class="epoch-section-lbl font-engraved">Key Families &amp; Bloodlines</div>
              <div class="epoch-chip-wrap font-ui">${famChips}</div>
            ` : ""}

            ${ep.legacy ? `<div class="epoch-legacy font-serif">${esc(ep.legacy)}</div>` : ""}
          </div>
        </article>
      `;
    }).join("");

    out.querySelectorAll("[data-epoch-fly]").forEach(btn => {
      btn.addEventListener("click", () => {
        const epNum = Math.max(0, Math.min(5, Number(btn.dataset.epochNum || 5)));
        jumpToGlobeLocation(btn.dataset.epochFly, { epoch: epNum });
      });
    });
    out.querySelectorAll("[data-epoch-fam]").forEach(btn => {
      btn.addEventListener("click", () => openFamilySheet(btn.dataset.epochFam));
    });
    out.querySelectorAll("[data-epoch-cid]").forEach(btn => {
      btn.addEventListener("click", () => openCharacterSheet(btn.dataset.epochCid));
    });
  }

  // ---------- FAMILIES ENCYCLOPEDIA ----------
  function populateFamilyPathwaySelect() {
    const sel = document.getElementById("family-pathway-select");
    sel.innerHTML = `<option value="all">All Pathways</option>`
      + PATHWAYS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  }

  function renderFamilyTierChips() {
    const el = document.getElementById("family-tier-chips");
    const tiers = ["all", "Imperial", "Angel", "Royal", "Great Noble", "Ancient Race"];
    el.innerHTML = tiers.map(t =>
      `<button type="button" class="chip ${state.famTierFilter === t ? "active" : ""}" data-ft="${esc(t)}">${t === "all" ? `All ${ALL_FAMILIES.length}` : esc(t)}</button>`
    ).join("");
    el.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      haptic("light");
      try { AUDIO()?.playClick?.(); } catch {}
      state.famTierFilter = b.dataset.ft;
      renderFamilyTierChips();
      renderFamilies();
    }));
  }

  function renderFamilies() {
    const q = state.famQuery.trim().toLowerCase();
    const list = ALL_FAMILIES.filter(f => {
      if (state.famTierFilter !== "all" && f.tier !== state.famTierFilter) return false;
      if (state.famPathwayFilter !== "all" && !(f.pathwayIds || []).includes(state.famPathwayFilter)) return false;
      if (!q) return true;
      const histStr = (f.history || []).map(h => `${h.epoch} ${h.title} ${h.note}`).join(" ");
      const hierStr = (f.hierarchy || []).map(h => `${h.rank} ${(h.entries || []).join(" ")}`).join(" ");
      return [
        f.name, f.epithet, f.tier, f.pathwayLabel, f.backing, f.seat, f.peakEpoch, f.summary,
        (f.members || []).join(" "), (f.allies || []).join(" "), (f.rivals || []).join(" "),
        (f.heirlooms || []).join(" "), histStr, hierStr
      ].join(" ").toLowerCase().includes(q);
    });

    state.filteredFamIds = list.map(f => f.id);
    const hasFilter = q || state.famTierFilter !== "all" || state.famPathwayFilter !== "all";
    document.getElementById("family-count").textContent = `Showing ${list.length} of ${ALL_FAMILIES.length} major houses — tap any house for Chronicle & Hierarchy`;
    document.getElementById("family-reset-filters").style.display = hasFilter ? "inline-flex" : "none";

    const out = document.getElementById("family-list");
    if (!list.length) {
      out.innerHTML = `<div class="omni-empty font-ui">No noble or ancient houses match that seal.</div>`;
      return;
    }

    out.innerHTML = list.map(f => `
      <article class="gothic-panel family-card" data-fid="${esc(f.id)}" style="--fam-color:${esc(f.color || "#d9b263")};">
        <div class="family-card-row">
          <div class="family-crest">${familyEmblemSvg(f.emblem)}</div>
          <div class="family-body-col">
            <div class="family-top">
              <div style="min-width:0;">
                <div class="family-name font-display">${esc(f.name)}</div>
                <div class="family-epithet font-serif">${esc(f.epithet)}</div>
              </div>
              <span class="fam-tier-badge ${famTierClass(f.tier)} font-ui">${esc(f.tier)}</span>
            </div>
            <div class="family-meta-pills font-ui">
              <span class="char-path-tag">${esc(f.pathwayLabel)}</span>
              <span class="chip chip-mini" style="pointer-events:none;">${esc(f.peakEpoch)}</span>
            </div>
            <div class="family-desc font-ui">${esc(f.summary)}</div>
            <div class="family-foot font-ui">
              <span>${esc(f.seat)}</span>
              <span>Chronicle &rsaquo;</span>
            </div>
          </div>
        </div>
      </article>
    `).join("");

    out.querySelectorAll(".family-card").forEach(card => {
      card.addEventListener("click", () => openFamilySheet(card.dataset.fid));
    });
  }

  const fSearch = document.getElementById("family-search");
  const fClear = document.getElementById("family-clear");
  fSearch.addEventListener("input", () => { state.famQuery = fSearch.value; fClear.classList.toggle("show", !!fSearch.value); renderFamilies(); });
  fClear.addEventListener("click", () => { fSearch.value = ""; state.famQuery = ""; fClear.classList.remove("show"); renderFamilies(); });
  document.getElementById("family-pathway-select").addEventListener("change", e => { state.famPathwayFilter = e.target.value; renderFamilies(); });
  document.getElementById("family-reset-filters").addEventListener("click", () => {
    state.famQuery = ""; state.famTierFilter = "all"; state.famPathwayFilter = "all";
    fSearch.value = ""; fClear.classList.remove("show");
    document.getElementById("family-pathway-select").value = "all";
    renderFamilyTierChips();
    renderFamilies();
  });

  // ---------- SHARED RELIQUARY SHEET GESTURES (PULL-DOWN + HORIZONTAL SWIPE) ----------
  function attachSheetGestures({ sheet, dragBar, body, onSwipeLeft, onSwipeRight, onClose }) {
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
      const fromHero = !!(target && target.closest && target.closest(".sheet-banner, .seq-dossier-hero, .char-hero, .fam-hero"));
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
    syncGlobeAndFxLifecycle();
  }
  function popSheetStack(name) {
    state.sheetStack = state.sheetStack.filter(s => s !== name);
    syncGlobeAndFxLifecycle();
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

  function closeAllSheetsSilent() {
    [pSheet, fSheet, sSheet, cSheet].forEach(sh => {
      sh.classList.remove("open");
      sh.setAttribute("aria-hidden", "true");
    });
    [pGestures, fGestures, sGestures, cGestures].forEach(g => g.cancel());
    state.sheetStack = [];
    syncGlobeAndFxLifecycle();
  }

  // ---------- SHEET: FAMILY CHRONICLE & VERTICAL HIERARCHY TREE ----------
  const fSheet = document.getElementById("family-sheet");
  const fSheetBody = document.getElementById("fam-sheet-body");
  const fGestures = attachSheetGestures({
    sheet: fSheet,
    dragBar: document.getElementById("fam-drag-bar"),
    body: fSheetBody,
    onSwipeLeft: vel => cycleFamilySheet(1, vel),
    onSwipeRight: vel => cycleFamilySheet(-1, vel),
    onClose: () => closeFamilySheet()
  });

  function openFamilySheet(fid, opts = {}) {
    const f = getFamilyById(fid);
    if (!f) return;
    const dir = opts.dir || 0;
    state.currentFamId = f.id;
    pushSheetStack("family");
    haptic(dir !== 0 ? "light" : "medium");
    try {
      if (dir !== 0) AUDIO()?.playSwipe?.(opts.velocity || 1);
      else AUDIO()?.playCardFlip?.();
    } catch {}

    const listIds = state.filteredFamIds.includes(f.id) ? state.filteredFamIds : ALL_FAMILIES.map(x => x.id);
    const pos = listIds.indexOf(f.id);
    document.getElementById("fam-pill-label").textContent = `${pos + 1} / ${listIds.length}`;

    const pwChips = (f.pathwayIds || []).map(pid => {
      const p = PATHWAYS.find(x => x.id === pid);
      if (!p) return "";
      return `<button type="button" class="chip active" data-fam-pid="${esc(p.id)}">${esc(p.name)} Pathway &rarr;</button>`;
    }).join("");

    const hierarchyHtml = (f.hierarchy || []).map((tier, idx) => {
      const tierCls = `tier-${Math.min(3, idx)}`;
      const entriesHtml = (tier.entries || []).map(entry => {
        const matched = findCharacterByName(entry);
        if (matched) return `<button type="button" class="hier-node-pill" data-fam-cid="${esc(matched.id)}">${esc(entry)} &rarr;</button>`;
        return `<span class="hier-node-pill">${esc(entry)}</span>`;
      }).join("");
      return `
        ${idx > 0 ? `<div class="hier-connector" aria-hidden="true"></div>` : ""}
        <div class="hier-tier ${tierCls}">
          <div class="hier-rank font-engraved">${esc(tier.rank)}</div>
          <div class="hier-entries font-ui">${entriesHtml}</div>
        </div>
      `;
    }).join("");

    const historyHtml = (f.history || []).map(h => `
      <div class="seq-node">
        <div class="epoch-event-date font-mono">${esc(h.epoch)}</div>
        <div class="font-display" style="font-size:15.5px;font-weight:700;color:var(--gold-bright);margin-top:2px;">${esc(h.title)}</div>
        <div class="font-ui" style="font-size:12px;color:var(--ink-soft);margin-top:4px;line-height:1.48;">${esc(h.note)}</div>
      </div>
    `).join("");

    const membersHtml = (f.members || []).map(name => {
      const matched = findCharacterByName(name);
      if (matched) return `<button type="button" class="chip active" data-fam-cid="${esc(matched.id)}">${esc(name)} &rarr;</button>`;
      return `<span class="chip">${esc(name)}</span>`;
    }).join("");

    const color = f.color || "#d9b263";
    fSheetBody.innerHTML = `
      <div class="fam-hero" style="--fam-color:${esc(color)};--fam-glow:${esc(color)}33;">
        <div class="fam-hero-crest">${familyEmblemSvg(f.emblem)}</div>
        <span class="fam-tier-badge ${famTierClass(f.tier)} font-ui">${esc(f.tier)} House &middot; ${esc(f.peakEpoch)}</span>
        <h2 class="font-display" style="margin:8px 0 3px;font-size:28px;color:var(--gold-bright);line-height:1.1;">${esc(f.name)}</h2>
        <div class="font-serif" style="font-size:13px;font-style:italic;color:var(--gold-champagne);">${esc(f.epithet)}</div>
      </div>

      <div class="sheet-content" style="padding-top:14px;">
        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Overview</div>
          <div class="dossier-text">${esc(f.summary)}</div>
        </div>

        <div class="gothic-panel dossier-block font-ui">
          <div class="dossier-lbl">Backing &amp; Seat</div>
          <div class="dossier-text"><strong style="color:var(--gold);">Backing:</strong> ${esc(f.backing)}</div>
          <div class="dossier-text" style="margin-top:6px;"><strong style="color:var(--gold);">Ancestral Seat:</strong> ${esc(f.seat)}</div>
          ${f.globeLocId ? `
            <button type="button" class="chip chip-globe" id="fam-locate-globe" style="margin-top:10px;">
              &#10023; Locate on 3D Globe &rarr;
            </button>
          ` : ""}
        </div>

        ${pwChips ? `
          <div class="gothic-panel dossier-block font-ui">
            <div class="dossier-lbl">Signature Pathway(s)</div>
            <div class="chip-row" style="flex-wrap:wrap;">${pwChips}</div>
          </div>
        ` : ""}

        ${(f.heirlooms || []).length ? `
          <div class="gothic-panel dossier-block font-ui">
            <div class="dossier-lbl">Heirlooms &amp; Sealed Relics</div>
            ${f.heirlooms.map(item => `<div class="dossier-power-item"><span style="color:var(--gold);">&#10022;</span><span>${esc(item)}</span></div>`).join("")}
          </div>
        ` : ""}

        <div class="divider-rune font-engraved">House Hierarchy Tree</div>
        <div class="hierarchy-tree">${hierarchyHtml}</div>

        <div class="divider-rune font-engraved">Multi-Epoch History</div>
        <div class="seq-ladder">${historyHtml}</div>

        <div class="gothic-panel dossier-block font-ui" style="margin-top:12px;">
          <div class="dossier-lbl">Allies &amp; Rivals</div>
          <div class="dossier-text"><strong style="color:#8cd8aa;">Allies:</strong> ${esc((f.allies || []).join(" · ") || "None recorded")}</div>
          <div class="dossier-text" style="margin-top:6px;"><strong style="color:var(--crimson-bright);">Rivals:</strong> ${esc((f.rivals || []).join(" · ") || "None recorded")}</div>
        </div>

        ${membersHtml ? `
          <div class="gothic-panel dossier-block font-ui">
            <div class="dossier-lbl">Notable Members</div>
            <div class="chip-row" style="flex-wrap:wrap;">${membersHtml}</div>
          </div>
        ` : ""}

        <div class="sheet-nav-row font-ui">
          <button type="button" id="fam-foot-prev" class="magic-btn font-engraved" style="background:rgba(20,14,28,0.95);">&larr; Prev House</button>
          <button type="button" id="fam-foot-next" class="magic-btn font-engraved">Next House &rarr;</button>
        </div>
      </div>
    `;

    fGestures.cancel();
    animateSheetBody(fSheetBody, dir);
    fSheet.scrollTop = 0;
    fSheet.classList.add("open");
    fSheet.setAttribute("aria-hidden", "false");

    const locBtn = document.getElementById("fam-locate-globe");
    if (locBtn) locBtn.addEventListener("click", () => jumpToGlobeLocation(f.globeLocId));
    fSheet.querySelectorAll("[data-fam-pid]").forEach(b => b.addEventListener("click", () => openPathwaySheet(b.dataset.famPid)));
    fSheet.querySelectorAll("[data-fam-cid]").forEach(b => b.addEventListener("click", () => openCharacterSheet(b.dataset.famCid)));
    document.getElementById("fam-foot-prev").addEventListener("click", () => cycleFamilySheet(-1));
    document.getElementById("fam-foot-next").addEventListener("click", () => cycleFamilySheet(1));
  }

  function cycleFamilySheet(step, velocity = 1) {
    if (!fSheet.classList.contains("open")) return;
    const ids = state.filteredFamIds.includes(state.currentFamId) ? state.filteredFamIds : ALL_FAMILIES.map(x => x.id);
    const idx = ids.indexOf(state.currentFamId);
    openFamilySheet(ids[(idx + step + ids.length) % ids.length], { dir: step, velocity });
  }
  function closeFamilySheet() {
    fGestures.cancel();
    fSheet.classList.remove("open");
    fSheet.setAttribute("aria-hidden", "true");
    popSheetStack("family");
    haptic("light");
    try { AUDIO()?.playSwipe?.(0.7); } catch {}
  }
  document.getElementById("fam-close-btn").addEventListener("click", closeFamilySheet);
  document.getElementById("fam-prev-btn").addEventListener("click", () => cycleFamilySheet(-1));
  document.getElementById("fam-next-btn").addEventListener("click", () => cycleFamilySheet(1));

  // ---------- PATHWAYS TAB: 3-WAY SWITCHER (22 PATHWAYS | 220 SEQUENCES | 9 SEFIROT & LAWS) ----------
  function setPwMode(mode) {
    state.pwMode = (mode === "seqs" || mode === "sefirot") ? mode : "paths";
    document.getElementById("pw-mode-paths").classList.toggle("active", state.pwMode === "paths");
    document.getElementById("pw-mode-seqs").classList.toggle("active", state.pwMode === "seqs");
    document.getElementById("pw-mode-sefirot").classList.toggle("active", state.pwMode === "sefirot");
    document.getElementById("pw-view-paths").style.display = state.pwMode === "paths" ? "block" : "none";
    document.getElementById("pw-view-seqs").style.display = state.pwMode === "seqs" ? "block" : "none";
    document.getElementById("pw-view-sefirot").style.display = state.pwMode === "sefirot" ? "block" : "none";
    if (state.pwMode === "seqs") renderGlobalSequences();
    try { FX()?.setMood?.(moodForTab("pathways")); } catch {}
  }
  document.getElementById("pw-mode-paths").addEventListener("click", () => { haptic("light"); setPwMode("paths"); });
  document.getElementById("pw-mode-seqs").addEventListener("click", () => { haptic("light"); setPwMode("seqs"); });
  document.getElementById("pw-mode-sefirot").addEventListener("click", () => { haptic("light"); setPwMode("sefirot"); });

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

  // ---------- SHEET 1: FULLSCREEN PATHWAY GRIMOIRE ----------
  const pSheet = document.getElementById("pathway-sheet");
  const pSheetBody = document.getElementById("sheet-body");
  const pGestures = attachSheetGestures({
    sheet: pSheet,
    dragBar: document.getElementById("sheet-drag-bar"),
    body: pSheetBody,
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
      state.boundPathwayId = p.id;
      persist();
      haptic("heavy");
      try { AUDIO()?.playAscend?.(); } catch {}
      const b = document.getElementById("bind-btn");
      if (b) b.textContent = "Bound to Soul \u2713";
      showToast(`Bound to the ${p.name} Pathway!`);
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
    onSwipeLeft: vel => cycleSequenceSheet(-1, vel),
    onSwipeRight: vel => cycleSequenceSheet(1, vel),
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

  // ---------- CHARACTERS COMPENDIUM (152 BOOK 1 SOULS — DEATH STATUS COMPLETELY HIDDEN!) ----------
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
      if (!q) return true;
      const journeyStr = (c.journey || []).map(j => `vol ${j.vol} ch ${j.ch} seq ${j.seq} ${j.stage} ${j.note}`).join(" ");
      // Strictly EXCLUDE character death/alive fate field from search haystack!
      return [
        c.name, (c.aliases || []).join(" "), c.pathwayLabel, c.faction,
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

    const hasFilters = q || state.volFilter !== "all" || state.factionFilter !== "all" || state.pathwayFilter !== "all";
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
    state.charQuery = ""; state.volFilter = "all"; state.factionFilter = "all"; state.pathwayFilter = "all";
    cSearch.value = ""; cClear.classList.remove("show");
    document.getElementById("char-pathway-select").value = "all";
    renderCharFilterChips();
    renderCharacters();
  });

  // ---------- SHEET 3: FULLSCREEN CHARACTER JOURNEY CHRONICLE (NO DEATH STATUS!) ----------
  const cSheet = document.getElementById("character-sheet");
  const cSheetBody = document.getElementById("char-sheet-body");
  const cGestures = attachSheetGestures({
    sheet: cSheet,
    dragBar: document.getElementById("char-drag-bar"),
    body: cSheetBody,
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

  // ---------- ANDROID BACK BUTTON (MODAL → STACKED SHEETS → GLOBE TAB) ----------
  window.handleAndroidBack = () => {
    if (isOmniboxOpen()) { closeOmnibox(); return true; }
    if (state.sheetStack.length > 0) {
      const top = state.sheetStack[state.sheetStack.length - 1];
      if (top === "character") closeCharacterSheet();
      else if (top === "sequence") closeSequenceSheet();
      else if (top === "family") closeFamilySheet();
      else closePathwaySheet();
      return true;
    }
    if (state.tab === "globe") {
      const locSheet = document.getElementById("globe-loc-sheet");
      if (locSheet && locSheet.classList.contains("is-open")) {
        try { GLOBE()?.closeSheet?.(); } catch {}
        return true;
      }
      return false;
    }
    switchTab("globe");
    return true;
  };

  // ---------- INIT ----------
  populateFamilyPathwaySelect();
  populateCharacterPathwaySelect();
  renderEpochs();
  renderFamilyTierChips();
  renderFamilies();
  renderGroupChips();
  renderPathways();
  renderSeqTierChips();
  renderGlobalSequences();
  renderSefirot();
  renderCharFilterChips();
  renderCharacters();
  syncSwipeDots();
  syncSoundBtn();
  mountGlobeIfReady();
  syncGlobeAndFxLifecycle();
})();
