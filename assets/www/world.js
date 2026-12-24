/* ============================================================
   LORD OF THE MYSTERIES — 2D TOP-DOWN INTERACTIVE GAME WORLD
   window.LOTM_WORLD · 60fps Victorian Gothic Canvas 2D Engine
   ============================================================ */
(function () {
  "use strict";

  const STORAGE_KEY = "lotm_world_state";
  const PLAYER_RADIUS = 14;
  const PLAYER_SPEED = 195;
  const DASH_SPEED = 600;
  const DASH_DUR = 0.2;
  const DASH_CD = 0.85;
  const SPELL_CD = 0.28;
  const INTERACT_DIST = 68;
  const MAX_PARTICLES = 180;
  const MAX_RAIN = 120;
  const MAX_FOG_WISPS = 16;

  // Fallback spell palette if pathway isn't in PATHWAY_SPELLS
  const DEFAULT_SPELL = {
    name: "Air Bullet",
    color: "#f5dda2",
    projColor: "#f5dda2",
    dashName: "Flame Jump",
    speed: 520,
    dmg: 22,
    shape: "orb"
  };

  // Fallback single-zone bootstrap if world-data.js fails to load
  const FALLBACK_DATA = {
    ZONES: {
      tingen: {
        id: "tingen",
        name: "Tingen City",
        subtitle: "Backthorn Street · 1349",
        width: 1600,
        height: 1200,
        sx: 800,
        sy: 600,
        weather: "rain",
        mood: "tingen",
        floor: "cobble",
        ambient: "rgba(10, 14, 28, 0.56)",
        buildings: [],
        lamps: [{ x: 800, y: 520, color: "#ffbf6b", r: 190 }],
        props: [],
        portals: []
      }
    },
    NPCS: [],
    ENEMIES: [],
    RELICS: [],
    QUESTS: [],
    DIARIES: [],
    PATHWAY_SPELLS: {}
  };

  // ---- Safe optional bridge helpers ----
  function audio(fn, ...args) {
    try {
      const a = window.LOTM_AUDIO;
      if (a && typeof a[fn] === "function") a[fn](...args);
    } catch (_) {}
  }

  function fx(fn, ...args) {
    try {
      const f = window.LOTM_FX;
      if (f && typeof f[fn] === "function") f[fn](...args);
    } catch (_) {}
  }

  function haptic(ms) {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.haptic === "function") {
        window.AndroidBridge.haptic(ms || 18);
      } else if (navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms || 14);
      }
    } catch (_) {}
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function hexToRgba(hex, alpha) {
    if (!hex || typeof hex !== "string") return `rgba(245,221,162,${alpha})`;
    const clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    return `rgba(245,221,162,${alpha})`;
  }

  function romanForPathway(pathwayId) {
    const list = window.LOTM_DATA && Array.isArray(window.LOTM_DATA.PATHWAYS)
      ? window.LOTM_DATA.PATHWAYS : [];
    const found = list.find(p => p.id === pathwayId);
    return found ? (found.roman || "·") : "·";
  }

  function pathwayMeta(pathwayId) {
    const list = window.LOTM_DATA && Array.isArray(window.LOTM_DATA.PATHWAYS)
      ? window.LOTM_DATA.PATHWAYS : [];
    return list.find(p => p.id === pathwayId) || null;
  }

  function getData() {
    const d = window.LOTM_WORLD_DATA;
    if (!d || !d.ZONES) return FALLBACK_DATA;
    return d;
  }

  function getZoneMap(data) {
    if (!data || !data.ZONES) return FALLBACK_DATA.ZONES;
    if (Array.isArray(data.ZONES)) {
      const map = {};
      data.ZONES.forEach(z => { if (z && z.id) map[z.id] = z; });
      return map;
    }
    return data.ZONES;
  }

  function circleRectResolve(cx, cy, r, rect) {
    const rx = rect.x, ry = rect.y, rw = rect.w, rh = rect.h;
    const nx = clamp(cx, rx, rx + rw);
    const ny = clamp(cy, ry, ry + rh);
    const dx = cx - nx;
    const dy = cy - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= r * r) return null;
    const d = Math.sqrt(d2);
    if (d > 0.0001) {
      const push = r - d;
      return { x: cx + (dx / d) * push, y: cy + (dy / d) * push };
    }
    // Center is inside rect — push out nearest side
    const left = cx - rx;
    const right = (rx + rw) - cx;
    const top = cy - ry;
    const bottom = (ry + rh) - cy;
    const m = Math.min(left, right, top, bottom);
    if (m === left) return { x: rx - r, y: cy };
    if (m === right) return { x: rx + rw + r, y: cy };
    if (m === top) return { x: cx, y: ry - r };
    return { x: cx, y: ry + rh + r };
  }

  function pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  }

  // ---- Main Engine State ----
  let container = null;
  let rootEl = null;
  let canvas = null;
  let ctx = null;
  let miniCanvas = null;
  let miniCtx = null;
  let lightCanvas = null;
  let lightCtx = null;
  let tileCache = {};
  let callbacks = {};

  // UI refs
  let ui = {};

  // Loop control
  let rafId = null;
  let running = false;
  let mounted = false;
  let lastTs = 0;
  let elapsed = 0;
  let hitstop = 0;
  let shakeTime = 0;
  let shakeAmp = 0;
  let lightningAlpha = 0;
  let lightningBolt = null;
  let nextLightning = 5.5;
  let miniTick = 0;
  let hudTick = 0;
  let saveTick = 0;
  let portalCooldown = 0;
  let titleTimer = null;
  let spiritMix = 0; // smooth 0..1 transition
  let stepAccum = 0;

  // Viewport sizing
  let viewW = 412;
  let viewH = 760;
  let dpr = 1;

  // Camera
  let camX = 800;
  let camY = 600;

  // Player runtime
  let boundPathwayId = "fool";
  let boundSeq = 9;
  let moveAngle = Math.PI * 0.5; // facing south initially
  let playerSpeedNow = 0;
  let walkPhase = 0;
  let dashTimer = 0;
  let dashCdTimer = 0;
  let dashDirX = 0;
  let dashDirY = 1;
  let spellCdTimer = 0;
  let invulnTimer = 0;
  let hurtFlash = 0;
  let muzzleFlash = 0;
  let hasMoved = false;

  // Persistent RPG state
  const state = {
    zone: "tingen",
    x: 800,
    y: 620,
    hp: 100,
    maxHp: 100,
    sanity: 100,
    maxSanity: 100,
    spiritVision: false,
    quests: {},        // { questId: { started, done, step, progress } }
    collectedRelics: [],
    defeatedEnemies: [],
    chairsAwakened: [],
    talkedNpcs: [],
    visitedZones: ["tingen"],
    coins: 0
  };

  // Dynamic zone runtime collections
  let runtimeEnemies = [];
  let projectiles = [];
  let enemyShots = [];
  let particles = [];
  let floats = [];
  let afterimages = [];
  let threadHistory = [];
  let rainDrops = [];
  let splashes = [];
  let fogWisps = [];
  let dustMotes = [];
  let paperFigurines = [];
  let activeWhisper = null; // { npcId, x, y, text, life, maxLife }
  let nextWhisperAt = 2.0;
  let whisperIdx = 0;
  let gatheringClaimed = false;
  let pausedByVisibility = false;
  let lastHudKey = "";
  let lastVitalsKey = "";
  const glowCache = Object.create(null);
  let glowCacheCount = 0;
  let punchSprite = null;

  function getGlowSprite(color) {
    const key = color || "#f5dda2";
    if (glowCache[key]) return glowCache[key];
    if (glowCacheCount > 44) return glowCache["#f5dda2"] || Object.values(glowCache)[0];
    const sz = 96;
    const c = document.createElement("canvas");
    c.width = sz;
    c.height = sz;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(sz * 0.5, sz * 0.5, 2, sz * 0.5, sz * 0.5, sz * 0.5);
    rad.addColorStop(0, hexToRgba(key, 1));
    rad.addColorStop(0.42, hexToRgba(key, 0.36));
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, sz, sz);
    glowCache[key] = c;
    glowCacheCount++;
    return c;
  }

  function getPunchSprite() {
    if (punchSprite) return punchSprite;
    const sz = 96;
    const c = document.createElement("canvas");
    c.width = sz;
    c.height = sz;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(sz * 0.5, sz * 0.5, 2, sz * 0.5, sz * 0.5, sz * 0.5);
    rad.addColorStop(0, "rgba(0,0,0,1)");
    rad.addColorStop(0.52, "rgba(0,0,0,0.48)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, sz, sz);
    punchSprite = c;
    return c;
  }

  function drawGlow(targetCtx, x, y, r, color, alpha) {
    const sp = getGlowSprite(color);
    if (!sp || r <= 0 || alpha <= 0.004) return;
    const prev = targetCtx.globalAlpha;
    targetCtx.globalAlpha = prev * alpha;
    targetCtx.drawImage(sp, x - r, y - r, r * 2, r * 2);
    targetCtx.globalAlpha = prev;
  }

  function isVisible(wx, wy, pad) {
    const hw = viewW * 0.5 + (pad || 60);
    const hh = viewH * 0.5 + (pad || 60);
    return Math.abs(wx - camX) <= hw && Math.abs(wy - camY) <= hh;
  }

  const EMBLEM_ICON = {
    tophat: "🎩",
    monocle: "🧐",
    nighthawk: "◈",
    spectator: "👁",
    sun: "☀",
    storm: "⚡",
    moon: "☽",
    rose: "✦",
    pirate: "⚓",
    mushroom: "❦",
    giant: "⚔",
    whistle: "♪",
    mirror: "◇",
    book: "📖"
  };

  let nearestInteract = null;
  let activeBoss = null;
  let modalOpen = false;
  let questExpanded = false;

  // Input state
  const keys = Object.create(null);
  let joyPointerId = null;
  let joyOriginX = 0;
  let joyOriginY = 0;
  let joyVecX = 0;
  let joyVecY = 0;
  let joyDownTime = 0;
  let joyDragged = false;
  let tapTarget = null; // { x, y, life }

  // ---- Persistence ----
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      const zones = getZoneMap(getData());
      if (saved.zone && zones[saved.zone]) state.zone = saved.zone;
      if (typeof saved.x === "number" && isFinite(saved.x)) state.x = saved.x;
      if (typeof saved.y === "number" && isFinite(saved.y)) state.y = saved.y;
      if (typeof saved.maxHp === "number" && saved.maxHp > 0) state.maxHp = saved.maxHp;
      if (typeof saved.hp === "number" && saved.hp > 0) state.hp = clamp(saved.hp, 1, state.maxHp);
      if (typeof saved.sanity === "number") state.sanity = clamp(saved.sanity, 0, state.maxSanity);
      if (typeof saved.spiritVision === "boolean") state.spiritVision = saved.spiritVision;
      if (saved.quests && typeof saved.quests === "object") state.quests = saved.quests;
      if (Array.isArray(saved.collectedRelics)) state.collectedRelics = saved.collectedRelics;
      if (Array.isArray(saved.defeatedEnemies)) state.defeatedEnemies = saved.defeatedEnemies;
      if (Array.isArray(saved.chairsAwakened)) state.chairsAwakened = saved.chairsAwakened;
      if (Array.isArray(saved.talkedNpcs)) state.talkedNpcs = saved.talkedNpcs;
      if (Array.isArray(saved.visitedZones)) state.visitedZones = saved.visitedZones;
      if (typeof saved.coins === "number" && isFinite(saved.coins)) state.coins = Math.max(0, Math.round(saved.coins));
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        zone: state.zone,
        x: Math.round(state.x),
        y: Math.round(state.y),
        hp: Math.round(state.hp),
        maxHp: state.maxHp,
        sanity: Math.round(state.sanity),
        spiritVision: state.spiritVision,
        quests: state.quests,
        collectedRelics: state.collectedRelics,
        defeatedEnemies: state.defeatedEnemies,
        chairsAwakened: state.chairsAwakened,
        talkedNpcs: state.talkedNpcs,
        visitedZones: state.visitedZones,
        coins: state.coins
      }));
    } catch (_) {}
  }

  function getCurrentZone() {
    const zones = getZoneMap(getData());
    return zones[state.zone] || Object.values(zones)[0] || FALLBACK_DATA.ZONES.tingen;
  }

  function getCurrentSpell() {
    const d = getData();
    const map = d.PATHWAY_SPELLS || {};
    const base = map[boundPathwayId];
    if (base) {
      return {
        name: base.name || DEFAULT_SPELL.name,
        color: base.color || base.projColor || DEFAULT_SPELL.color,
        projColor: base.projColor || base.color || DEFAULT_SPELL.projColor,
        dashName: base.dashName || DEFAULT_SPELL.dashName,
        speed: base.speed || DEFAULT_SPELL.speed,
        dmg: base.dmg || DEFAULT_SPELL.dmg,
        shape: base.shape || DEFAULT_SPELL.shape
      };
    }
    const pm = pathwayMeta(boundPathwayId);
    if (pm && pm.accent) {
      return { ...DEFAULT_SPELL, color: pm.accent, projColor: pm.accent };
    }
    return DEFAULT_SPELL;
  }

  // ---- Reward Helper ----
  function grantReward(opts) {
    const coins = Math.max(0, Math.round((opts && opts.coins) || 0));
    const xp = Math.max(0, Math.round((opts && opts.xp) || 0));
    const digestion = Math.max(0, Math.round((opts && opts.digestion) || 0));
    const label = (opts && opts.label) || "Discovery";
    if (coins > 0) state.coins += coins;
    try {
      if (callbacks && typeof callbacks.onReward === "function") {
        callbacks.onReward({ coins, digestion, xp, label });
      }
    } catch (_) {}
    updateHud();
    saveState();
  }

  function toast(msg) {
    try {
      if (callbacks && typeof callbacks.toast === "function") {
        callbacks.toast(msg);
      }
    } catch (_) {}
  }

  // ---- Procedural Cached Tile Textures ----
  function makeOffscreen(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function getFloorPattern(style) {
    if (tileCache[style]) return tileCache[style];
    const size = 128;
    const c = makeOffscreen(size, size);
    const g = c.getContext("2d");

    if (style === "marble") {
      // Sefirah Castle starlight marble with inlaid gold veins
      g.fillStyle = "#1c1a2a";
      g.fillRect(0, 0, size, size);
      const grad = g.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, "rgba(218, 210, 238, 0.08)");
      grad.addColorStop(0.5, "rgba(120, 110, 152, 0.03)");
      grad.addColorStop(1, "rgba(245, 221, 162, 0.07)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);

      // Large inlaid tiles
      g.strokeStyle = "rgba(217, 178, 99, 0.16)";
      g.lineWidth = 1;
      g.strokeRect(1, 1, 62, 62);
      g.strokeRect(65, 1, 62, 62);
      g.strokeRect(1, 65, 62, 62);
      g.strokeRect(65, 65, 62, 62);

      // Inner diamond motif
      g.strokeStyle = "rgba(195, 185, 226, 0.08)";
      g.beginPath();
      g.moveTo(64, 18); g.lineTo(110, 64); g.lineTo(64, 110); g.lineTo(18, 64); g.closePath();
      g.stroke();

      // Subtle marble veins
      g.strokeStyle = "rgba(245, 221, 162, 0.09)";
      g.beginPath();
      g.moveTo(8, 22); g.quadraticCurveTo(36, 40, 60, 12);
      g.moveTo(72, 92); g.quadraticCurveTo(96, 76, 122, 110);
      g.stroke();

      // Tiny starlight speckles
      g.fillStyle = "rgba(255, 248, 220, 0.14)";
      for (let i = 0; i < 18; i++) {
        g.fillRect((i * 37) % size, (i * 53) % size, 1.5, 1.5);
      }
    } else if (style === "ocean" || style === "water" || style === "seas" || style === "harbor") {
      // Deep moonlit ocean base
      g.fillStyle = "#081728";
      g.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        g.strokeStyle = (y % 32 === 0) ? "rgba(116, 178, 228, 0.16)" : "rgba(42, 92, 144, 0.2)";
        g.lineWidth = 2;
        g.beginPath();
        for (let x = 0; x <= size; x += 8) {
          const wy = y + Math.sin((x / size) * Math.PI * 2 + y * 0.1) * 3;
          if (x === 0) g.moveTo(x, wy);
          else g.lineTo(x, wy);
        }
        g.stroke();
      }
      g.fillStyle = "rgba(196, 228, 255, 0.08)";
      g.fillRect(14, 24, 18, 2);
      g.fillRect(76, 68, 24, 2);
      g.fillRect(42, 108, 16, 2);
    } else if (style === "ash" || style === "basalt" || style === "forsaken") {
      // Cracked volcanic ash basalt
      g.fillStyle = "#120f15";
      g.fillRect(0, 0, size, size);
      // Basalt patches
      for (let i = 0; i < 14; i++) {
        const px = (i * 29) % size;
        const py = (i * 47) % size;
        g.fillStyle = i % 2 === 0 ? "rgba(38, 30, 42, 0.45)" : "rgba(8, 6, 10, 0.5)";
        g.beginPath();
        g.ellipse(px, py, 16 + (i % 8), 11 + (i % 6), i * 0.5, 0, Math.PI * 2);
        g.fill();
      }
      // Hairline cracks + faint ember fissures
      g.strokeStyle = "rgba(4, 3, 6, 0.8)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(10, 0); g.lineTo(34, 28); g.lineTo(22, 62); g.lineTo(54, 96); g.lineTo(48, 128);
      g.moveTo(34, 28); g.lineTo(84, 42); g.lineTo(118, 20);
      g.moveTo(84, 42); g.lineTo(102, 88); g.lineTo(128, 104);
      g.stroke();

      g.strokeStyle = "rgba(218, 74, 82, 0.12)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(34, 28); g.lineTo(84, 42); g.lineTo(102, 88);
      g.stroke();
    } else if (style === "wood") {
      // Ship planks
      g.fillStyle = "#2b1d16";
      g.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        g.fillStyle = (y / 16) % 2 === 0 ? "rgba(74, 48, 32, 0.25)" : "rgba(20, 12, 8, 0.25)";
        g.fillRect(0, y, size, 15);
        g.strokeStyle = "rgba(10, 6, 4, 0.72)";
        g.beginPath(); g.moveTo(0, y); g.lineTo(size, y); g.stroke();
        const seam = ((y * 3) + 28) % size;
        g.beginPath(); g.moveTo(seam, y); g.lineTo(seam, y + 16); g.stroke();
        g.fillStyle = "rgba(18, 14, 12, 0.75)";
        g.fillRect(seam + 3, y + 4, 2, 2);
        g.fillRect(seam + 3, y + 11, 2, 2);
      }
    } else {
      // Wet Victorian cobblestone street (Tingen / Backlund)
      g.fillStyle = "#171720";
      g.fillRect(0, 0, size, size);
      const rows = 8;
      const rh = size / rows;
      for (let r = 0; r < rows; r++) {
        const cols = 4;
        const cw = size / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const sx = col * cw + off;
          const sy = r * rh;
          const shade = ((r * 7 + col * 13) & 7);
          const baseR = 30 + shade * 2;
          const baseG = 31 + shade * 2;
          const baseB = 42 + shade * 2;
          g.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
          g.beginPath();
          g.roundRect(sx + 1.5, sy + 1.5, cw - 3, rh - 3, 3);
          g.fill();
          // Subtle wet sheen along top edge
          g.fillStyle = "rgba(180, 198, 224, 0.06)";
          g.fillRect(sx + 3, sy + 2.5, cw - 6, 2);
        }
      }
      // Subtle reflective damp puddles
      const pGrad = g.createRadialGradient(42, 46, 2, 42, 46, 26);
      pGrad.addColorStop(0, "rgba(125, 146, 184, 0.14)");
      pGrad.addColorStop(1, "rgba(125, 146, 184, 0)");
      g.fillStyle = pGrad;
      g.beginPath(); g.ellipse(42, 46, 26, 18, 0.25, 0, Math.PI * 2); g.fill();
    }

    tileCache[style] = ctx ? ctx.createPattern(c, "repeat") : null;
    return tileCache[style];
  }

  // ---- Zone Spawn & Weather Init ----
  function initWeather(zone) {
    rainDrops = [];
    splashes = [];
    fogWisps = [];
    dustMotes = [];
    const w = zone.weather || "fog";

    if (w === "rain" || w === "storm") {
      const count = w === "storm" ? MAX_RAIN : Math.floor(MAX_RAIN * 0.72);
      for (let i = 0; i < count; i++) {
        rainDrops.push({
          x: Math.random() * (viewW + 200),
          y: Math.random() * viewH,
          len: 12 + Math.random() * 14,
          spd: (w === "storm" ? 720 : 540) + Math.random() * 180,
          alpha: 0.16 + Math.random() * 0.24
        });
      }
    }
    const fogCount = w === "fog" ? MAX_FOG_WISPS : (w === "starlight" ? 11 : 7);
    for (let i = 0; i < fogCount; i++) {
      fogWisps.push({
        x: Math.random() * zone.width,
        y: Math.random() * zone.height,
        rx: 130 + Math.random() * 150,
        ry: 46 + Math.random() * 58,
        vx: (w === "storm" ? 42 : 14) + Math.random() * 18,
        alpha: w === "fog" ? 0.08 + Math.random() * 0.07 : 0.045 + Math.random() * 0.045
      });
    }
    const moteCount = w === "starlight" ? 46 : (w === "ash" ? 44 : 20);
    for (let i = 0; i < moteCount; i++) {
      dustMotes.push({
        x: Math.random() * zone.width,
        y: Math.random() * zone.height,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 16,
        vy: w === "ash" ? -(16 + Math.random() * 26) : -(6 + Math.random() * 12),
        phase: Math.random() * Math.PI * 2,
        ember: w === "ash" && Math.random() < 0.35
      });
    }
  }

  function populateZoneEnemies() {
    const d = getData();
    const list = Array.isArray(d.ENEMIES) ? d.ENEMIES : [];
    runtimeEnemies = [];
    activeBoss = null;
    for (const e of list) {
      if (!e || e.zone !== state.zone) continue;
      if (state.defeatedEnemies.includes(e.id) && !e.respawn) continue;
      runtimeEnemies.push({
        id: e.id,
        zone: e.zone,
        name: e.name || "Shadow Threat",
        x: e.x,
        y: e.y,
        homeX: e.x,
        homeY: e.y,
        hp: e.hp || 80,
        maxHp: e.hp || 80,
        dmg: e.dmg || 12,
        speed: e.speed || 76,
        color: e.color || "#d9505e",
        xp: e.xp || 30,
        coins: e.coins || 15,
        digestion: e.digestion || 6,
        boss: !!e.boss,
        radius: e.boss ? 24 : 16,
        vx: 0,
        vy: 0,
        kx: 0,
        ky: 0,
        patrolAngle: Math.random() * Math.PI * 2,
        patrolTimer: 1 + Math.random() * 2,
        aggro: false,
        attackCd: 1.2 + Math.random() * 0.8,
        telegraph: 0,
        telegraphMax: 0.75,
        telegraphX: e.x,
        telegraphY: e.y,
        hitFlash: 0,
        dead: false,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function clampPlayerToZone(zone) {
    const pad = PLAYER_RADIUS + 18;
    state.x = clamp(state.x, pad, (zone.width || 1600) - pad);
    state.y = clamp(state.y, pad, (zone.height || 1200) - pad);
    // Keep out of solid buildings
    const blds = zone.buildings || [];
    for (const b of blds) {
      if (b.passable) continue;
      const res = circleRectResolve(state.x, state.y, PLAYER_RADIUS, b);
      if (res) {
        state.x = res.x;
        state.y = res.y;
      }
    }
  }

  function showTitleCard(zone) {
    if (!ui.titleCard) return;
    ui.titleKicker.textContent = zone.kicker || (zone.id === "sefirah" ? "Above the Gray Fog" : "Fifth Epoch · World");
    ui.titleMain.textContent = zone.name || zone.id;
    ui.titleSub.textContent = zone.subtitle || "";
    ui.titleCard.classList.add("show");
    if (titleTimer) clearTimeout(titleTimer);
    titleTimer = setTimeout(() => {
      if (ui.titleCard) ui.titleCard.classList.remove("show");
    }, 2600);
  }

  // ---- Travel & Zone Transition ----
  function travelTo(zoneId, x, y, silent) {
    const zones = getZoneMap(getData());
    const target = zones[zoneId];
    if (!target) return;

    if (ui.portalFlash && !silent) {
      ui.portalFlash.classList.add("active");
      setTimeout(() => { if (ui.portalFlash) ui.portalFlash.classList.remove("active"); }, 340);
    }

    state.zone = zoneId;
    state.x = (typeof x === "number" && isFinite(x)) ? x : (target.sx || target.width / 2);
    state.y = (typeof y === "number" && isFinite(y)) ? y : (target.sy || target.height / 2);
    if (!state.visitedZones.includes(zoneId)) {
      state.visitedZones.push(zoneId);
    }

    clampPlayerToZone(target);
    camX = state.x;
    camY = state.y;
    projectiles = [];
    enemyShots = [];
    particles = [];
    floats = [];
    afterimages = [];
    threadHistory = [];
    tapTarget = null;
    portalCooldown = 1.4;
    populateZoneEnemies();
    initWeather(target);
    checkQuestTriggers("visit", zoneId);

    if (!silent) {
      audio("playPortal");
      haptic(25);
      fx("shockwave", viewW * 0.5, viewH * 0.5, target.id === "sefirah" ? "#f5dda2" : "#8bd0ff", 180);
    }
    audio("setMood", target.mood || zoneId);
    showTitleCard(target);
    updateHud();
    saveState();
    closeModal();
  }

  // ---- Quest Helpers ----
  function getQuests() {
    const d = getData();
    return Array.isArray(d.QUESTS) ? d.QUESTS : [];
  }

  function ensureQuestState(qId) {
    if (!state.quests[qId]) {
      state.quests[qId] = { started: false, done: false, progress: 0 };
    }
    return state.quests[qId];
  }

  function isStepComplete(step, qs) {
    if (!step) return true;
    const need = step.count || 1;
    switch (step.type) {
      case "talk":
        return state.talkedNpcs.includes(step.target);
      case "collect":
        return state.collectedRelics.includes(step.target);
      case "visit":
        return state.visitedZones.includes(step.target);
      case "awaken_chairs":
        return state.chairsAwakened.length >= need;
      case "defeat":
        return state.defeatedEnemies.includes(step.target);
      case "defeat_zone": {
        const enemies = (getData().ENEMIES || []).filter(e => e.zone === step.target);
        const kills = enemies.filter(e => state.defeatedEnemies.includes(e.id)).length;
        return kills >= need;
      }
      default:
        return (qs.progress || 0) >= need;
    }
  }

  function currentQuestStep(q, qs) {
    if (!Array.isArray(q.steps) || !q.steps.length) return null;
    for (const s of q.steps) {
      if (!isStepComplete(s, qs)) return s;
    }
    return null;
  }

  function checkQuestTriggers(kind, ref) {
    const quests = getQuests();
    for (const q of quests) {
      if (!q || !q.id) continue;
      const qs = ensureQuestState(q.id);
      if (qs.done) continue;

      if (kind === "visit" && q.zone === ref && !qs.started) {
        qs.started = true;
      }

      let completed = false;
      if (Array.isArray(q.steps) && q.steps.length > 0) {
        completed = q.steps.every(s => isStepComplete(s, qs));
        if (!qs.started && q.steps.some(s => isStepComplete(s, qs))) {
          qs.started = true;
        }
      } else {
        // Fallback single-step schema
        if (kind === "talk" && q.npcId === ref) qs.started = true;
        if (kind === "relic" && q.relicId === ref) completed = true;
        if (kind === "chair" && q.needChairs && state.chairsAwakened.length >= q.needChairs) completed = true;
        if (kind === "kill" && (q.enemyId === ref || q.bossId === ref)) completed = true;
      }

      if (completed) {
        qs.done = true;
        qs.started = true;
        const reward = q.reward || {};
        grantReward({
          coins: reward.coins || q.coins || 50,
          xp: reward.xp || q.xp || 60,
          digestion: reward.digestion || q.digestion || 15,
          label: reward.label || `Quest: ${q.title || q.name}`
        });
        audio("playQuestComplete");
        haptic(40);
        spawnFloat(state.x, state.y - 36, `★ ${q.title || "Quest Complete"}`, "#ffe69e", 14, 2.2);
        toast(`Quest Complete: ${q.title || q.name}`);
      }
    }
    updateHud();
  }

  function getActiveQuestSummary() {
    const quests = getQuests();
    if (!quests.length) return { icon: "✦", text: "Explore the five realms above & below the Gray Fog" };
    // Prefer an uncompleted quest in the current zone
    let active = quests.find(q => q.zone === state.zone && !ensureQuestState(q.id).done);
    if (!active) active = quests.find(q => !ensureQuestState(q.id).done);
    if (!active) return { icon: "★", text: "All Chronicles Completed · Free Roam" };
    const qs = ensureQuestState(active.id);
    const step = currentQuestStep(active, qs);
    if (step) {
      let prog = "";
      if (step.type === "awaken_chairs") {
        prog = ` (${Math.min(state.chairsAwakened.length, step.count || 3)}/${step.count || 3})`;
      } else if (step.type === "defeat_zone") {
        const enemies = (getData().ENEMIES || []).filter(e => e.zone === step.target);
        const kills = enemies.filter(e => state.defeatedEnemies.includes(e.id)).length;
        prog = ` (${Math.min(kills, step.count || 1)}/${step.count || 1})`;
      }
      return {
        icon: "◈",
        text: `${active.title}: ${step.label}${prog}`
      };
    }
    return {
      icon: "◈",
      text: `${active.title}: ${active.summary || active.objective || ""}`
    };
  }

  // ---- Particle & Floating Text Helpers ----
  function spawnBurst(x, y, color, count, speed) {
    const n = Math.min(count || 10, MAX_PARTICLES - particles.length);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (speed || 90) * (0.4 + Math.random() * 0.85);
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.6 + Math.random() * 2.8,
        color: color || "#f5dda2",
        life: 0.25 + Math.random() * 0.38,
        maxLife: 0.63,
        grav: 0
      });
    }
  }

  function spawnFloat(x, y, text, color, size, life) {
    floats.push({
      x: x + (Math.random() - 0.5) * 14,
      y,
      text: String(text),
      color: color || "#f5dda2",
      size: size || 13,
      life: life || 0.95,
      maxLife: life || 0.95,
      vy: -42
    });
    if (floats.length > 26) floats.shift();
  }

  function triggerShake(amp, dur) {
    shakeAmp = Math.max(shakeAmp, amp);
    shakeTime = Math.max(shakeTime, dur);
  }

  // ---- Combat & Abilities ----
  function castSpell() {
    if (spellCdTimer > 0 || modalOpen) return;
    const sp = getCurrentSpell();
    spellCdTimer = SPELL_CD;
    muzzleFlash = 0.14;

    // Auto-aim toward nearest living visible enemy within 440px
    let best = null;
    let bestD = 440;
    for (const e of runtimeEnemies) {
      if (e.dead) continue;
      const d = dist(state.x, state.y, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    const ang = best ? Math.atan2(best.y - state.y, best.x - state.x) : moveAngle;
    moveAngle = ang;

    const seqBonus = Math.max(0, 9 - (boundSeq || 9)) * 4;
    const dmg = Math.round((sp.dmg || 22) + seqBonus + (Math.random() * 6 - 2));
    const speed = sp.speed || 520;
    const ox = state.x + Math.cos(ang) * 18;
    const oy = state.y + Math.sin(ang) * 18;

    projectiles.push({
      x: ox, y: oy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      color: sp.projColor || sp.color || "#f5dda2",
      shape: sp.shape || "orb",
      dmg,
      r: sp.shape === "spear" ? 8 : 6.5,
      life: 1.1,
      ang
    });

    spawnBurst(ox, oy, sp.projColor || "#f5dda2", 7, 110);
    audio("playAirBullet");
    haptic(12);
    triggerShake(2.2, 0.08);
    if (ui.btnSpell) {
      ui.btnSpell.classList.add("pressed");
      setTimeout(() => ui.btnSpell && ui.btnSpell.classList.remove("pressed"), 110);
    }
  }

  function triggerDash() {
    if (dashCdTimer > 0 || modalOpen) return;
    dashTimer = DASH_DUR;
    dashCdTimer = DASH_CD;
    invulnTimer = DASH_DUR + 0.16;

    // Dash along joystick / key dir if held, otherwise facing angle
    if (Math.hypot(joyVecX, joyVecY) > 0.15) {
      const m = Math.hypot(joyVecX, joyVecY);
      dashDirX = joyVecX / m;
      dashDirY = joyVecY / m;
    } else {
      dashDirX = Math.cos(moveAngle);
      dashDirY = Math.sin(moveAngle);
    }
    moveAngle = Math.atan2(dashDirY, dashDirX);
    tapTarget = null;

    const sp = getCurrentSpell();
    // Paper Figurine Substitute left behind turning to ember-ash!
    paperFigurines.push({
      x: state.x,
      y: state.y - 6,
      rot: (Math.random() - 0.5) * 0.5,
      life: 0.55,
      maxLife: 0.55
    });
    if (paperFigurines.length > 8) paperFigurines.shift();
    spawnBurst(state.x, state.y, sp.color || "#f5dda2", 14, 150);
    audio("playDash");
    haptic(18);
    if (ui.btnDash) {
      ui.btnDash.classList.add("pressed");
      setTimeout(() => ui.btnDash && ui.btnDash.classList.remove("pressed"), 140);
    }
  }

  function toggleSpiritVision() {
    state.spiritVision = !state.spiritVision;
    if (rootEl) rootEl.classList.toggle("lw-spirit-on", state.spiritVision);
    if (ui.btnVision) ui.btnVision.classList.toggle("active", state.spiritVision);
    audio("playSpiritVision", state.spiritVision);
    haptic(state.spiritVision ? 26 : 12);
    spawnBurst(state.x, state.y, state.spiritVision ? "#b89bff" : "#f5dda2", 18, 120);
    spawnFloat(
      state.x, state.y - 30,
      state.spiritVision ? "Spirit Vision Opened" : "Vision Sealed",
      state.spiritVision ? "#d8caff" : "#d9c8a0",
      12, 1.0
    );
    saveState();
  }

  // ---- Interactions: NPC, Tarot Chair, Portal, Relic ----
  function findNearestInteract() {
    const data = getData();
    const zone = getCurrentZone();
    let best = null;
    let bestD = INTERACT_DIST;

    // 1. Relics (hidden ones only detectable in Spirit Vision)
    for (const r of (data.RELICS || [])) {
      if (!r || r.zone !== state.zone) continue;
      if (state.collectedRelics.includes(r.id)) continue;
      if (r.hiddenInSpiritVision && !state.spiritVision) continue;
      const d = dist(state.x, state.y, r.x, r.y);
      if (d < bestD + 4) {
        bestD = d;
        best = { type: "relic", item: r, label: r.kind === "diary" ? `Read: ${r.name}` : `Claim: ${r.name}`, icon: "✧" };
      }
    }

    // 2. Tarot Chairs (Sefirah Castle)
    const chairs = zone.tarotChairs || [];
    for (const ch of chairs) {
      const d = dist(state.x, state.y, ch.x, ch.y);
      if (d < bestD + 10) {
        bestD = d;
        best = { type: "chair", item: ch, label: ch.seatName || `${ch.pathwayId} Seat`, icon: "♛" };
      }
    }

    // 3. NPCs
    for (const n of (data.NPCS || [])) {
      if (!n || n.zone !== state.zone) continue;
      const d = dist(state.x, state.y, n.x, n.y);
      if (d < bestD + 8) {
        bestD = d;
        best = { type: "npc", item: n, label: `Talk: ${n.name}`, icon: "❝" };
      }
    }

    // 4. Portals
    for (const p of (zone.portals || [])) {
      const pr = Math.max(46, (p.r || 36) + 26);
      const d = dist(state.x, state.y, p.x, p.y);
      if (d < pr && d < bestD + 22) {
        bestD = d;
        best = { type: "portal", item: p, label: `Enter: ${p.label || p.targetZone}`, icon: "◈" };
      }
    }

    return best;
  }

  function doInteract() {
    if (!nearestInteract || modalOpen) return;
    const hit = nearestInteract;
    audio("playInteract");
    haptic(18);

    if (hit.type === "portal") {
      const p = hit.item;
      travelTo(p.targetZone, p.tx, p.ty);
      return;
    }

    if (hit.type === "relic") {
      const r = hit.item;
      if (!state.collectedRelics.includes(r.id)) {
        state.collectedRelics.push(r.id);
      }
      spawnBurst(r.x, r.y, "#ffe08c", 22, 130);
      audio("playLoot");
      grantReward({
        coins: r.coins || 25,
        xp: r.xp || 35,
        digestion: r.digestion || 8,
        label: r.name
      });
      checkQuestTriggers("relic", r.id);
      openRelicModal(r);
      return;
    }

    if (hit.type === "chair") {
      const ch = hit.item;
      if (!state.chairsAwakened.includes(ch.pathwayId)) {
        state.chairsAwakened.push(ch.pathwayId);
        spawnBurst(ch.x, ch.y, "#f5dda2", 28, 140);
        grantReward({ coins: 20, xp: 30, digestion: 6, label: `Seat of ${ch.seatName || ch.pathwayId}` });
        checkQuestTriggers("chair", ch.pathwayId);
      }
      openChairModal(ch);
      return;
    }

    if (hit.type === "npc") {
      const n = hit.item;
      if (!state.talkedNpcs.includes(n.id)) state.talkedNpcs.push(n.id);
      checkQuestTriggers("talk", n.id);
      openNpcModal(n);
    }
  }

  // ---- Modals (Scrollable, touch-action: pan-y!) ----
  function closeModal() {
    modalOpen = false;
    if (ui.overlay) ui.overlay.classList.remove("open", "center");
    if (ui.modalCard) ui.modalCard.classList.remove("lw-parchment");
  }

  function showModal(html, centered, extraClass) {
    if (!ui.overlay || !ui.modalCard) return;
    modalOpen = true;
    joyPointerId = null;
    joyVecX = 0;
    joyVecY = 0;
    if (ui.joystick) ui.joystick.classList.remove("active");
    ui.modalCard.className = `world-overlay-card${extraClass ? " " + extraClass : ""}`;
    ui.modalCard.innerHTML = html;
    ui.modalCard.scrollTop = 0;
    ui.overlay.classList.toggle("center", !!centered);
    ui.overlay.classList.add("open");
    const closeBtn = ui.modalCard.querySelector("[data-lw-close]");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openNpcModal(n) {
    const lines = Array.isArray(n.lines) ? n.lines : (n.line ? [n.line] : ["The Gray Fog keeps its silence."]);
    const mainText = lines.map(l => `“${escapeHtml(l)}”`).join("\n\n");
    const choices = Array.isArray(n.choices) ? n.choices : [];
    const choicesHtml = choices.map((c, idx) =>
      `<button type="button" class="lw-btn" data-npc-choice="${idx}">${escapeHtml(c.label)}</button>`
    ).join("");
    const pathwayBtn = (n.openPathway || n.pathway)
      ? `<button type="button" class="lw-btn lw-btn-gold" data-open-pathway="${escapeHtml(n.openPathway || n.pathway)}">Inspect Pathway Grimoire</button>`
      : "";
    const healBtn = state.hp < state.maxHp || state.sanity < state.maxSanity
      ? `<button type="button" class="lw-btn" data-lw-rest>Steady Spirit (+HP/Sanity)</button>`
      : "";
    const portraitHtml = n.portrait
      ? `<img class="lw-npc-portrait" src="${escapeHtml(n.portrait)}" alt="${escapeHtml(n.name)}" />`
      : `<div class="lw-npc-crest" style="--crest-col:${escapeHtml(n.color || "#d9b263")}">${EMBLEM_ICON[n.emblem] || "◈"}</div>`;

    showModal(`
      <div class="lw-modal-head">
        <div class="lw-modal-identity">
          ${portraitHtml}
          <div style="min-width:0;">
            <div class="lw-modal-kicker">Encounter</div>
            <h3 class="lw-modal-title">${escapeHtml(n.name)}</h3>
            <div class="lw-modal-role">${escapeHtml(n.role || "Denizen of the Fifth Epoch")}</div>
          </div>
        </div>
        <button type="button" class="lw-modal-close" data-lw-close aria-label="Close">&times;</button>
      </div>
      <div class="lw-modal-body lw-modal-quote" id="lw-npc-text">${mainText}</div>
      <div class="lw-modal-actions">
        ${choicesHtml}
        ${pathwayBtn}
        ${healBtn}
        <button type="button" class="lw-btn" data-lw-close>Leave</button>
      </div>
    `);

    ui.modalCard.querySelectorAll("[data-npc-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-npc-choice"));
        const c = choices[idx];
        if (!c) return;
        const txt = ui.modalCard.querySelector("#lw-npc-text");
        if (txt && c.reply) txt.textContent = `“${c.reply}”`;
        audio("playInteract");
        if (c.action === "accept_quest") {
          const qid = n.questId || c.questId;
          if (qid) {
            const qs = ensureQuestState(qid);
            qs.started = true;
            updateHud();
            saveState();
            toast("Chronicle updated!");
          }
        } else if (c.action === "trigger_boss" || c.action === "spawnBoss" || c.action === "fight") {
          const boss = runtimeEnemies.find(e => e.boss && !e.dead);
          if (boss) {
            boss.aggro = true;
            boss.telegraph = 0.9;
            boss.telegraphMax = 0.9;
            boss.telegraphX = state.x;
            boss.telegraphY = state.y;
            spawnBurst(boss.x, boss.y, boss.color, 30, 180);
            audio("playWhisper");
            triggerShake(7, 0.28);
            toast(`${boss.name} locks its gaze upon you!`);
          } else {
            toast(`${n.name} smiles behind the monocle...`);
          }
          closeModal();
        } else if (c.action === "travelSefirah") {
          travelTo("sefirah");
        } else if (c.action === "openPathway" && (n.openPathway || n.pathway)) {
          closeModal();
          if (callbacks && typeof callbacks.openPathway === "function") callbacks.openPathway(n.openPathway || n.pathway);
        } else if (c.action === "heal") {
          state.hp = state.maxHp;
          state.sanity = state.maxSanity;
          updateHud();
          toast("Your mind steadies above the fog.");
        }
      });
    });

    ui.modalCard.querySelectorAll("[data-open-pathway]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-open-pathway");
        closeModal();
        try {
          if (callbacks && typeof callbacks.openPathway === "function") callbacks.openPathway(pid);
        } catch (_) {}
      });
    });

    const restBtn = ui.modalCard.querySelector("[data-lw-rest]");
    if (restBtn) {
      restBtn.addEventListener("click", () => {
        state.hp = state.maxHp;
        state.sanity = state.maxSanity;
        spawnBurst(state.x, state.y, "#9bb8ff", 16, 100);
        updateHud();
        toast("HP & Sanity restored.");
        closeModal();
      });
    }
  }

  function openRelicModal(r) {
    const isDiary = r.kind === "diary";
    const chips = [];
    if (r.coins) chips.push(`+£${r.coins}`);
    if (r.digestion) chips.push(`+${r.digestion}% Digestion`);
    if (r.xp) chips.push(`+${r.xp} XP`);

    showModal(`
      ${isDiary ? `<div class="lw-wax-seal" aria-hidden="true">R</div>` : ""}
      <div class="lw-modal-head">
        <div>
          <div class="lw-modal-kicker">${isDiary ? "Emperor Roselle · Secret Diary" : (r.hiddenInSpiritVision ? "Spirit Vision Secret" : "Relic Discovered")}</div>
          <h3 class="lw-modal-title">${escapeHtml(r.name)}</h3>
          ${isDiary ? `<div class="lw-modal-role">Decoded from Intis Chinese Script</div>` : ""}
        </div>
        <button type="button" class="lw-modal-close" data-lw-close aria-label="Close">&times;</button>
      </div>
      ${chips.length ? `<div class="lw-reward-strip">${chips.map(c => `<span class="lw-reward-chip">${escapeHtml(c)}</span>`).join("")}</div>` : ""}
      <div class="lw-modal-body lw-modal-quote">${escapeHtml(r.text || "An ancient fragment pulsing with faint spirituality.")}</div>
      <div class="lw-modal-actions">
        ${r.pathwayId ? `<button type="button" class="lw-btn lw-btn-gold" data-open-pathway="${escapeHtml(r.pathwayId)}">Inspect Linked Pathway</button>` : ""}
        <button type="button" class="lw-btn" data-lw-close>Keep &amp; Continue</button>
      </div>
    `, false, isDiary ? "lw-parchment" : "");

    const pBtn = ui.modalCard.querySelector("[data-open-pathway]");
    if (pBtn) {
      pBtn.addEventListener("click", () => {
        const pid = pBtn.getAttribute("data-open-pathway");
        closeModal();
        try {
          if (callbacks && typeof callbacks.openPathway === "function") callbacks.openPathway(pid);
        } catch (_) {}
      });
    }
  }

  function openTarotGatheringModal() {
    const sef = getZoneMap(getData()).sefirah;
    const g = (sef && sef.tarotGathering) || {
      title: "Tarot Club Gathering",
      subtitle: "Monday · Three O'Clock · Above the Gray Fog",
      reward: { coins: 25, digestion: 10, xp: 40, label: "Tarot Club Gathering" },
      lines: [
        { speaker: "Justice · Audrey Hall", color: "#cbd4e6", text: "\"Good afternoon, Mr. Fool!\"" },
        { speaker: "The Hanged Man · Alger", color: "#5e9cdb", text: "*bows deeply toward the head of the bronze table*" }
      ]
    };

    // Crimson starlight sweep across Sefirah Castle!
    if (ui.gatheringFlash) {
      ui.gatheringFlash.classList.add("active");
      setTimeout(() => { if (ui.gatheringFlash) ui.gatheringFlash.classList.remove("active"); }, 520);
    }
    audio("playAscend");
    haptic(35);
    const chairs = (sef && sef.tarotChairs) || [];
    for (const ch of chairs.slice(0, 8)) {
      spawnBurst(ch.x, ch.y, "#ef5c68", 6, 95);
    }

    let rewardNote = "";
    if (!gatheringClaimed) {
      gatheringClaimed = true;
      const rew = g.reward || { coins: 25, digestion: 10, xp: 40, label: "Tarot Club Gathering" };
      grantReward(rew);
      rewardNote = `<div class="lw-reward-strip">
        <span class="lw-reward-chip">+£${rew.coins || 25}</span>
        <span class="lw-reward-chip">+${rew.digestion || 10}% Digestion</span>
        <span class="lw-reward-chip">+${rew.xp || 40} XP</span>
      </div>`;
    }

    const rowsHtml = (g.lines || []).map(ln => `
      <div class="lw-gathering-row" style="--seat-col:${escapeHtml(ln.color || "#e2bc68")}">
        <div class="lw-gathering-who">${escapeHtml(ln.speaker)}</div>
        <div class="lw-gathering-line">${escapeHtml(ln.text)}</div>
      </div>
    `).join("");

    showModal(`
      <div class="lw-modal-head">
        <div>
          <div class="lw-modal-kicker">${escapeHtml(g.subtitle || "Monday · Three O'Clock")}</div>
          <h3 class="lw-modal-title">${escapeHtml(g.title || "Tarot Club Gathering")}</h3>
        </div>
        <button type="button" class="lw-modal-close" data-lw-close aria-label="Close">&times;</button>
      </div>
      ${rewardNote}
      <div class="lw-gathering-list">${rowsHtml}</div>
      <div class="lw-modal-actions">
        <button type="button" class="lw-btn lw-btn-gold" data-lw-close>Dismiss the Crimson Stars</button>
      </div>
    `, true);
  }

  function openChairModal(ch) {
    const pm = pathwayMeta(ch.pathwayId);
    const title = ch.seatName || (pm ? `${pm.name} Seat` : ch.pathwayId);
    const roman = ch.roman || (pm ? pm.roman : romanForPathway(ch.pathwayId));
    const desc = pm ? pm.summary : "One of the twenty-two ancient high-backed chairs surrounding the bronze table above the Gray Fog.";
    const isBound = boundPathwayId === ch.pathwayId;
    const isFoolHead = ch.pathwayId === "fool" || ch.side === "head";

    showModal(`
      <div class="lw-modal-head">
        <div>
          <div class="lw-modal-kicker">Sefirah Castle · Arcana ${escapeHtml(roman)}</div>
          <h3 class="lw-modal-title">${escapeHtml(title)}</h3>
          <div class="lw-modal-role">${pm ? escapeHtml(pm.groupLabel || pm.sefirah || "Pathway of the Divine") : "High-Back Tarot Chair"}</div>
        </div>
        <button type="button" class="lw-modal-close" data-lw-close aria-label="Close">&times;</button>
      </div>
      <div class="lw-modal-body">${escapeHtml(desc)}</div>
      <div class="lw-modal-actions">
        ${isFoolHead ? `<button type="button" class="lw-btn lw-btn-crimson" data-convene-tarot>◈ Convene Tarot Club Gathering${gatheringClaimed ? " (Replay)" : " (+£25)"}</button>` : ""}
        <button type="button" class="lw-btn lw-btn-gold" data-inspect-pw="${escapeHtml(ch.pathwayId)}">Inspect Pathway Grimoire</button>
        <button type="button" class="lw-btn ${isBound ? "" : "lw-btn-crimson"}" data-bind-pw="${escapeHtml(ch.pathwayId)}">${isBound ? "✓ Currently Bound Pathway" : "Bind This Pathway to Soul"}</button>
        <button type="button" class="lw-btn" data-lw-close>Stand Up</button>
      </div>
    `);

    const gatherBtn = ui.modalCard.querySelector("[data-convene-tarot]");
    if (gatherBtn) {
      gatherBtn.addEventListener("click", () => openTarotGatheringModal());
    }

    ui.modalCard.querySelector("[data-inspect-pw]").addEventListener("click", () => {
      closeModal();
      try {
        if (callbacks && typeof callbacks.openPathway === "function") callbacks.openPathway(ch.pathwayId);
      } catch (_) {}
    });

    ui.modalCard.querySelector("[data-bind-pw]").addEventListener("click", () => {
      setBoundPathway(ch.pathwayId, boundSeq);
      try {
        if (callbacks && typeof callbacks.bindPathway === "function") callbacks.bindPathway(ch.pathwayId);
      } catch (_) {}
      audio("playAscend");
      spawnBurst(state.x, state.y, (pm && pm.accent) || "#f5dda2", 24, 145);
      toast(`Bound to the ${pm ? pm.name : ch.pathwayId} Pathway!`);
      closeModal();
    });
  }

  function openWorldMapModal() {
    const zones = Object.values(getZoneMap(getData()));
    const quests = getQuests();

    const zoneHtml = zones.map(z => {
      const current = z.id === state.zone;
      return `
        <button type="button" class="lw-zone-tile ${current ? "current" : ""}" data-travel-zone="${escapeHtml(z.id)}">
          <div>
            <div class="lw-zone-tile-title">${escapeHtml(z.name)}</div>
            <div class="lw-zone-tile-sub">${escapeHtml(z.subtitle || z.weather || "")}</div>
          </div>
          <span class="lw-zone-tile-tag">${current ? "Here" : "Travel"}</span>
        </button>
      `;
    }).join("");

    const questHtml = quests.map(q => {
      const qs = ensureQuestState(q.id);
      return `
        <div class="lw-quest-row ${qs.done ? "done" : ""}">
          <div class="lw-quest-row-title">${qs.done ? "✓ " : "◈ "}${escapeHtml(q.title || q.name)}</div>
          <div class="lw-quest-row-desc">${escapeHtml(q.summary || q.objective || q.desc || "")}</div>
        </div>
      `;
    }).join("");

    showModal(`
      <div class="lw-modal-head">
        <div>
          <div class="lw-modal-kicker">Spirit World Fast Travel</div>
          <h3 class="lw-modal-title">Atlas of the Fifth Epoch</h3>
          <div class="lw-modal-role">${state.collectedRelics.length} Relics · ${state.chairsAwakened.length}/22 Tarot Seats · ${state.defeatedEnemies.length} Vanquished</div>
        </div>
        <button type="button" class="lw-modal-close" data-lw-close aria-label="Close">&times;</button>
      </div>
      <div class="lw-map-grid">${zoneHtml}</div>
      ${questHtml ? `<div class="lw-modal-kicker" style="margin-top:14px;">Active Chronicles</div><div class="lw-quest-list">${questHtml}</div>` : ""}
    `, true);

    ui.modalCard.querySelectorAll("[data-travel-zone]").forEach(btn => {
      btn.addEventListener("click", () => {
        const zid = btn.getAttribute("data-travel-zone");
        if (zid === state.zone) {
          closeModal();
          return;
        }
        travelTo(zid);
      });
    });
  }

  // ---- Input Binding ----
  function handleKeyDown(e) {
    if (!running) return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      if (!modalOpen) e.preventDefault();
    }
    if (k === "e" || k === "enter") {
      if (!modalOpen && nearestInteract) doInteract();
    } else if (k === " " || k === "j") {
      castSpell();
    } else if (k === "shift" || k === "k") {
      triggerDash();
    } else if (k === "v") {
      toggleSpiritVision();
    } else if (k === "m") {
      if (modalOpen) closeModal();
      else openWorldMapModal();
    } else if (k === "escape" && modalOpen) {
      closeModal();
    }
  }

  function handleKeyUp(e) {
    keys[e.key.toLowerCase()] = false;
  }

  function canvasPoint(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  }

  function onArenaPointerDown(e) {
    if (modalOpen) return;
    if (joyPointerId !== null) return;
    e.preventDefault();
    joyPointerId = e.pointerId;
    const pt = canvasPoint(e.clientX, e.clientY);
    joyOriginX = pt.x;
    joyOriginY = pt.y;
    joyVecX = 0;
    joyVecY = 0;
    joyDownTime = performance.now();
    joyDragged = false;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (ui.joystick) {
      ui.joystick.style.left = `${pt.x}px`;
      ui.joystick.style.top = `${pt.y}px`;
      ui.joystickKnob.style.transform = `translate3d(0,0,0)`;
      ui.joystick.classList.add("active");
    }
    audio("init");
  }

  function onArenaPointerMove(e) {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    const pt = canvasPoint(e.clientX, e.clientY);
    const dx = pt.x - joyOriginX;
    const dy = pt.y - joyOriginY;
    const d = Math.hypot(dx, dy);
    const maxR = 46;
    if (d > 8) {
      joyDragged = true;
      tapTarget = null;
      if (!hasMoved) {
        hasMoved = true;
        if (rootEl) rootEl.classList.add("lw-moved");
      }
    }
    const clamped = Math.min(d, maxR);
    const nx = d > 0.001 ? dx / d : 0;
    const ny = d > 0.001 ? dy / d : 0;
    joyVecX = nx * (clamped / maxR);
    joyVecY = ny * (clamped / maxR);
    if (ui.joystickKnob) {
      ui.joystickKnob.style.transform = `translate3d(${nx * clamped}px, ${ny * clamped}px, 0)`;
    }
  }

  function onArenaPointerUp(e) {
    if (e.pointerId !== joyPointerId) return;
    const dt = performance.now() - joyDownTime;
    const pt = canvasPoint(e.clientX, e.clientY);
    if (!joyDragged && dt < 240 && !modalOpen) {
      // Tap-to-walk target in world coords
      const wx = pt.x + camX - viewW * 0.5;
      const wy = pt.y + camY - viewH * 0.5;
      tapTarget = { x: wx, y: wy, life: 4.0 };
      spawnBurst(wx, wy, "#f5dda2", 5, 45);
      if (!hasMoved) {
        hasMoved = true;
        if (rootEl) rootEl.classList.add("lw-moved");
      }
    }
    joyPointerId = null;
    joyVecX = 0;
    joyVecY = 0;
    if (ui.joystick) ui.joystick.classList.remove("active");
    if (ui.joystickKnob) ui.joystickKnob.style.transform = "translate3d(0,0,0)";
  }

  // ---- Simulation Update ----
  function update(dt) {
    const zone = getCurrentZone();
    elapsed += dt;

    // Hitstop freeze for tactile combat punch
    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    // Smooth Spirit Vision veil blend
    const targetMix = state.spiritVision ? 1 : 0;
    spiritMix += (targetMix - spiritMix) * Math.min(1, dt * 6);

    // Cooldowns & timers
    if (dashCdTimer > 0) dashCdTimer = Math.max(0, dashCdTimer - dt);
    if (spellCdTimer > 0) spellCdTimer = Math.max(0, spellCdTimer - dt);
    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (hurtFlash > 0) hurtFlash = Math.max(0, hurtFlash - dt * 3.5);
    if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt);
    if (portalCooldown > 0) portalCooldown = Math.max(0, portalCooldown - dt);
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime <= 0) shakeAmp = 0;
    }

    // Passive calm regen in Sefirah Castle
    if (zone.id === "sefirah") {
      state.hp = Math.min(state.maxHp, state.hp + dt * 5);
      state.sanity = Math.min(state.maxSanity, state.sanity + dt * 6);
    } else if (state.sanity < state.maxSanity) {
      state.sanity = Math.min(state.maxSanity, state.sanity + dt * 0.6);
    }

    // ---- Player Movement ----
    if (!modalOpen) {
      let mx = joyVecX;
      let my = joyVecY;
      let kx = 0, ky = 0;
      if (keys["w"] || keys["arrowup"]) ky -= 1;
      if (keys["s"] || keys["arrowdown"]) ky += 1;
      if (keys["a"] || keys["arrowleft"]) kx -= 1;
      if (keys["d"] || keys["arrowright"]) kx += 1;
      if (kx !== 0 || ky !== 0) {
        const km = Math.hypot(kx, ky);
        mx = kx / km;
        my = ky / km;
        tapTarget = null;
        if (!hasMoved) {
          hasMoved = true;
          if (rootEl) rootEl.classList.add("lw-moved");
        }
      }

      if (Math.hypot(mx, my) < 0.08 && tapTarget) {
        const dx = tapTarget.x - state.x;
        const dy = tapTarget.y - state.y;
        const d = Math.hypot(dx, dy);
        tapTarget.life -= dt;
        if (d < 12 || tapTarget.life <= 0) {
          tapTarget = null;
        } else {
          mx = dx / d;
          my = dy / d;
        }
      }

      if (dashTimer > 0) {
        dashTimer -= dt;
        state.x += dashDirX * DASH_SPEED * dt;
        state.y += dashDirY * DASH_SPEED * dt;
        playerSpeedNow = DASH_SPEED;
        afterimages.push({
          x: state.x, y: state.y,
          ang: moveAngle,
          color: getCurrentSpell().color || "#f5dda2",
          life: 0.24, maxLife: 0.24
        });
      } else {
        const mag = Math.min(1, Math.hypot(mx, my));
        const spd = PLAYER_SPEED * mag;
        playerSpeedNow = spd;
        if (mag > 0.08) {
          const nx = mx / Math.hypot(mx, my);
          const ny = my / Math.hypot(mx, my);
          state.x += nx * spd * dt;
          state.y += ny * spd * dt;
          moveAngle = Math.atan2(ny, nx);
          walkPhase += dt * (8 + mag * 4);
          stepAccum += spd * dt;
          if (stepAccum > 44) {
            stepAccum = 0;
            const surf = zone.surface || (zone.floor === "marble" ? "marble" : (zone.floor === "ash" ? "ash" : (zone.floor === "seas" || zone.floor === "harbor" ? "wood" : "stone")));
            audio("playFootstep", surf);
            if (particles.length < MAX_PARTICLES) {
              particles.push({
                x: state.x + (Math.random() - 0.5) * 10,
                y: state.y + 10,
                vx: -nx * 18 + (Math.random() - 0.5) * 12,
                vy: -ny * 12 - Math.random() * 10,
                r: 2.5,
                color: zone.floor === "ash" ? "#b8a8aa" : (zone.floor === "marble" ? "#dfd8ff" : "rgba(186,196,214,0.55)"),
                life: 0.32, maxLife: 0.32, grav: 0
              });
            }
          }
        }
      }

      const prevX = state.x, prevY = state.y;
      clampPlayerToZone(zone);
      if (tapTarget && Math.hypot(state.x - prevX, state.y - prevY) > 1.5 && playerSpeedNow < 20) {
        tapTarget = null;
      }

      // Check automatic portal step-in when walking squarely inside vortex
      if (portalCooldown <= 0) {
        for (const p of (zone.portals || [])) {
          const triggerR = Math.min(24, (p.r || 32) * 0.65);
          if (dist(state.x, state.y, p.x, p.y) < triggerR) {
            travelTo(p.targetZone, p.tx, p.ty);
            return;
          }
        }
      }
    }

    // Spirit thread history ribbon
    threadHistory.unshift({ x: state.x, y: state.y - 4 });
    if (threadHistory.length > 14) threadHistory.pop();

    // Smooth camera follow clamped nicely to world edges
    const targetCamX = state.x;
    const targetCamY = state.y;
    camX += (targetCamX - camX) * Math.min(1, dt * 7.5);
    camY += (targetCamY - camY) * Math.min(1, dt * 7.5);
    const halfW = viewW * 0.5;
    const halfH = viewH * 0.5;
    if (zone.width > viewW) camX = clamp(camX, halfW, zone.width - halfW);
    else camX = zone.width * 0.5;
    if (zone.height > viewH) camY = clamp(camY, halfH, zone.height - halfH);
    else camY = zone.height * 0.5;

    // Nearest interactable
    nearestInteract = findNearestInteract();
    if (ui.interactPill) {
      if (nearestInteract && !modalOpen) {
        ui.interactKey.textContent = nearestInteract.icon || "E";
        ui.interactLbl.textContent = nearestInteract.label;
        ui.interactPill.classList.add("visible");
      } else {
        ui.interactPill.classList.remove("visible");
      }
    }

    // ---- Projectiles ----
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (Math.random() < 0.5 && particles.length < MAX_PARTICLES) {
        particles.push({
          x: p.x, y: p.y,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          r: 2, color: p.color, life: 0.18, maxLife: 0.18, grav: 0
        });
      }
      // Building hit check
      let dead = p.life <= 0 || p.x < 0 || p.y < 0 || p.x > zone.width || p.y > zone.height;
      if (!dead) {
        for (const b of (zone.buildings || [])) {
          if (!b.passable && pointInRect(p.x, p.y, b)) {
            spawnBurst(p.x, p.y, p.color, 6, 80);
            dead = true;
            break;
          }
        }
      }
      // Enemy hit check
      if (!dead) {
        for (const e of runtimeEnemies) {
          if (e.dead) continue;
          if (dist(p.x, p.y, e.x, e.y) < e.radius + p.r + 4) {
            e.hp -= p.dmg;
            e.hitFlash = 0.14;
            e.aggro = true;
            const ang = Math.atan2(p.vy, p.vx);
            const kb = e.boss ? 95 : 190;
            e.kx = Math.cos(ang) * kb;
            e.ky = Math.sin(ang) * kb;
            spawnBurst(p.x, p.y, p.color, 12, 130);
            spawnFloat(e.x, e.y - e.radius - 6, `-${p.dmg}`, "#ffe29a", e.boss ? 15 : 13, 0.72);
            audio("playHit", p.dmg >= 30);
            haptic(14);
            hitstop = 0.025;
            triggerShake(3.2, 0.09);
            if (e.hp <= 0) {
              killEnemy(e);
            }
            dead = true;
            break;
          }
        }
      }
      if (dead) projectiles.splice(i, 1);
    }

    // ---- Enemy Shots ----
    for (let i = enemyShots.length - 1; i >= 0; i--) {
      const s = enemyShots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (dist(s.x, s.y, state.x, state.y) < PLAYER_RADIUS + s.r) {
        damagePlayer(s.dmg);
        spawnBurst(s.x, s.y, s.color, 10, 100);
        enemyShots.splice(i, 1);
        continue;
      }
      if (s.life <= 0) enemyShots.splice(i, 1);
    }

    // ---- Enemies AI ----
    activeBoss = null;
    for (const e of runtimeEnemies) {
      if (e.dead) continue;
      e.phase += dt * 3.2;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      // Decay knockback
      e.x += e.kx * dt;
      e.y += e.ky * dt;
      e.kx *= Math.pow(0.001, dt);
      e.ky *= Math.pow(0.001, dt);

      const dToP = dist(e.x, e.y, state.x, state.y);
      const aggroRange = e.boss ? 340 : 250;
      if (dToP < aggroRange) e.aggro = true;
      else if (dToP > aggroRange * 1.9) e.aggro = false;

      if (e.boss && e.aggro) activeBoss = e;

      if (!modalOpen) {
        if (e.telegraph > 0) {
          // Charging visible crimson warning ring!
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            if (dist(state.x, state.y, e.telegraphX, e.telegraphY) < (e.boss ? 68 : 48)) {
              damagePlayer(e.dmg);
            }
            spawnBurst(e.telegraphX, e.telegraphY, e.color, 18, 160);
            triggerShake(4, 0.14);
            // Boss also shoots a radial arcane bolt!
            if (e.boss) {
              const ang = Math.atan2(state.y - e.y, state.x - e.x);
              for (const off of [-0.25, 0, 0.25]) {
                enemyShots.push({
                  x: e.x, y: e.y,
                  vx: Math.cos(ang + off) * 235,
                  vy: Math.sin(ang + off) * 235,
                  r: 7, dmg: Math.max(8, Math.round(e.dmg * 0.65)),
                  color: e.color, life: 2.0
                });
              }
            }
            e.attackCd = e.boss ? 1.85 : 2.1;
          }
        } else if (e.aggro) {
          const ang = Math.atan2(state.y - e.y, state.x - e.x);
          const stopDist = e.boss ? 115 : 54;
          if (dToP > stopDist) {
            e.x += Math.cos(ang) * e.speed * dt;
            e.y += Math.sin(ang) * e.speed * dt;
          }
          e.attackCd -= dt;
          if (e.attackCd <= 0 && dToP < (e.boss ? 210 : 120)) {
            e.telegraphMax = e.boss ? 0.72 : 0.68;
            e.telegraph = e.telegraphMax;
            e.telegraphX = state.x;
            e.telegraphY = state.y;
          }
        } else {
          // Gentle patrol near home
          e.patrolTimer -= dt;
          if (e.patrolTimer <= 0) {
            e.patrolTimer = 1.6 + Math.random() * 2.2;
            const dHome = dist(e.x, e.y, e.homeX, e.homeY);
            e.patrolAngle = dHome > 90
              ? Math.atan2(e.homeY - e.y, e.homeX - e.x)
              : Math.random() * Math.PI * 2;
          }
          e.x += Math.cos(e.patrolAngle) * e.speed * 0.32 * dt;
          e.y += Math.sin(e.patrolAngle) * e.speed * 0.32 * dt;
        }
      }

      // Clamp enemy inside zone and outside buildings
      e.x = clamp(e.x, 30, zone.width - 30);
      e.y = clamp(e.y, 30, zone.height - 30);
      for (const b of (zone.buildings || [])) {
        if (b.passable) continue;
        const res = circleRectResolve(e.x, e.y, e.radius, b);
        if (res) { e.x = res.x; e.y = res.y; }
      }
    }

    // ---- Particles / Afterimages / Floats ----
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life -= dt;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }

    for (let i = paperFigurines.length - 1; i >= 0; i--) {
      const pf = paperFigurines[i];
      pf.life -= dt;
      pf.y -= dt * 16;
      pf.rot += dt * 3.4;
      if (pf.life <= 0) paperFigurines.splice(i, 1);
    }

    // Gentle ambient whisper quip above nearest NPC (rate-limited for clarity)
    if (activeWhisper) {
      activeWhisper.life -= dt;
      if (activeWhisper.life <= 0) activeWhisper = null;
    } else if (!modalOpen) {
      nextWhisperAt -= dt;
      if (nextWhisperAt <= 0) {
        nextWhisperAt = 4.2 + Math.random() * 2.5;
        const nearby = (getData().NPCS || []).find(
          n => n && n.zone === state.zone && Array.isArray(n.quips) && n.quips.length && dist(state.x, state.y, n.x, n.y) < 190
        );
        if (nearby) {
          const line = nearby.quips[whisperIdx % nearby.quips.length];
          whisperIdx++;
          activeWhisper = {
            npcId: nearby.id,
            x: nearby.x,
            y: nearby.y,
            text: line,
            color: nearby.color || "#f5dda2",
            life: 3.1,
            maxLife: 3.1
          };
        }
      }
    }

    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.25, dt);
      f.life -= dt;
      if (f.life <= 0) floats.splice(i, 1);
    }

    // ---- Weather Updates ----
    const w = zone.weather || "fog";
    if (w === "rain" || w === "storm") {
      const windX = w === "storm" ? -240 : -110;
      for (const r of rainDrops) {
        r.x += windX * dt;
        r.y += r.spd * dt;
        if (r.y > viewH + 20 || r.x < -40) {
          if (splashes.length < 28 && Math.random() < 0.35) {
            splashes.push({ x: r.x, y: viewH - Math.random() * viewH * 0.85, r: 2, life: 0.25 });
          }
          r.x = Math.random() * (viewW + 240);
          r.y = -20 - Math.random() * 80;
        }
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.r += dt * 36;
        sp.life -= dt;
        if (sp.life <= 0) splashes.splice(i, 1);
      }
    }
    if (w === "storm" || zone.id === "forsaken") {
      nextLightning -= dt;
      if (nextLightning <= 0) {
        nextLightning = 4.2 + Math.random() * 6.5;
        lightningAlpha = zone.id === "forsaken" ? 0.55 : 0.68;
        const bx = Math.random() * viewW;
        const pts = [{ x: bx, y: 0 }];
        let cx = bx, cy = 0;
        while (cy < viewH * 0.72) {
          cx += (Math.random() - 0.5) * 60;
          cy += 36 + Math.random() * 44;
          pts.push({ x: cx, y: cy });
        }
        lightningBolt = { pts, life: 0.18, color: zone.id === "forsaken" ? "#ffb8b8" : "#d8eeff" };
      }
    }
    if (lightningAlpha > 0) lightningAlpha = Math.max(0, lightningAlpha - dt * 2.2);
    if (lightningBolt) {
      lightningBolt.life -= dt;
      if (lightningBolt.life <= 0) lightningBolt = null;
    }

    for (const fw of fogWisps) {
      fw.x += fw.vx * dt;
      if (fw.x - fw.rx > zone.width) fw.x = -fw.rx;
    }
    for (const m of dustMotes) {
      m.x += (m.vx + Math.sin(elapsed + m.phase) * 8) * dt;
      m.y += m.vy * dt;
      if (m.y < 0) { m.y = zone.height; m.x = Math.random() * zone.width; }
      if (m.x < 0) m.x = zone.width;
      if (m.x > zone.width) m.x = 0;
    }

    // ---- HUD / Cooldown UI Sync ----
    hudTick += dt;
    if (hudTick > 0.08) {
      hudTick = 0;
      if (ui.cdDash) ui.cdDash.style.height = `${Math.round((dashCdTimer / DASH_CD) * 100)}%`;
      if (ui.cdSpell) ui.cdSpell.style.height = `${Math.round((spellCdTimer / SPELL_CD) * 100)}%`;
      updateHudVitals();
    }

    miniTick += dt;
    if (miniTick > 0.08) {
      miniTick = 0;
      renderMinimap();
    }

    saveTick += dt;
    if (saveTick > 6) {
      saveTick = 0;
      saveState();
    }
  }

  function damagePlayer(amount) {
    if (invulnTimer > 0) return;
    state.hp = Math.max(0, state.hp - amount);
    state.sanity = Math.max(0, state.sanity - Math.round(amount * 0.45));
    invulnTimer = 0.55;
    hurtFlash = 0.65;
    audio("playDamage");
    haptic(35);
    triggerShake(6.5, 0.22);
    spawnFloat(state.x, state.y - 26, `-${amount}`, "#ff6b7a", 14, 0.85);
    if (state.hp <= 0) {
      state.hp = state.maxHp;
      state.sanity = state.maxSanity;
      toast("Pulled above the Gray Fog — resurrected!");
      const zones = getZoneMap(getData());
      travelTo(zones.sefirah ? "sefirah" : state.zone);
    }
  }

  function killEnemy(e) {
    e.dead = true;
    if (!state.defeatedEnemies.includes(e.id)) state.defeatedEnemies.push(e.id);
    spawnBurst(e.x, e.y, e.color, e.boss ? 42 : 24, e.boss ? 210 : 150);
    spawnFloat(e.x, e.y - 28, e.boss ? "★ BANISHED!" : `+£${e.coins}`, "#ffe49e", e.boss ? 16 : 13, 1.3);
    audio(e.boss ? "playAscend" : "playLoot");
    haptic(e.boss ? 55 : 24);
    triggerShake(e.boss ? 10 : 4.5, e.boss ? 0.36 : 0.14);
    grantReward({
      coins: e.coins || 15,
      xp: e.xp || 30,
      digestion: e.digestion || 6,
      label: `Defeated ${e.name}`
    });
    checkQuestTriggers("kill", e.id);
  }

  // ---- Main Render Pipeline ----
  function render() {
    if (!ctx) return;
    const zone = getCurrentZone();
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;
    const ox = Math.round(viewW * 0.5 - camX + sx);
    const oy = Math.round(viewH * 0.5 - camY + sy);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Void background
    ctx.fillStyle = zone.id === "sefirah" ? "#0d0b16" : (zone.id === "seas" ? "#06101c" : "#07060b");
    ctx.fillRect(0, 0, viewW, viewH);

    // World space transform
    ctx.save();
    ctx.translate(ox, oy);

    // 1. Textured ground
    const pat = getFloorPattern(zone.floor || "cobble");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, zone.width, zone.height);
    }

    // Subtle zone outer fog frame
    ctx.strokeStyle = "rgba(217,178,99,0.22)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, zone.width - 4, zone.height - 4);

    // 2. Ground Props (ships, bridges, docks, plaza circles, bronze table rug)
    renderGroundProps(zone);

    // 3. Sefirah Castle bronze Tarot table & 22 chairs
    renderTarotTableAndChairs(zone);

    // 4. Spirit Vision spectral footsteps pointing to nearest uncollected relic!
    if (spiritMix > 0.05) {
      renderSpiritFootprints(zone);
    }

    // 5. Portals
    renderPortals(zone);

    // 6. Tap-to-walk target ring
    if (tapTarget) {
      const pulse = 0.6 + 0.4 * Math.sin(elapsed * 8);
      ctx.strokeStyle = `rgba(245, 221, 162, ${0.55 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(tapTarget.x, tapTarget.y, 12 + pulse * 4, 8 + pulse * 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. Relics & Diaries
    renderRelics();

    // 8. Enemy Telegraph Warning Rings (under actors!)
    for (const e of runtimeEnemies) {
      if (e.dead || e.telegraph <= 0) continue;
      const pct = 1 - e.telegraph / e.telegraphMax;
      const maxR = e.boss ? 68 : 48;
      ctx.fillStyle = `rgba(220, 46, 62, ${0.14 + pct * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(e.telegraphX, e.telegraphY, maxR, maxR * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 92, 108, ${0.45 + pct * 0.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(e.telegraphX, e.telegraphY, maxR * pct, maxR * 0.72 * pct, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 9. Spirit Vision Spirit Body Threads linking nearby NPCs/Tarot seats
    if (spiritMix > 0.05) {
      renderSpiritThreads(zone);
    }

    // 10. Depth-sorted actors + buildings (clean 2.5D occlusion!)
    renderDepthSortedWorld(zone);

    // 11. Projectiles & Particles
    renderProjectilesAndParticles();

    // 12. Drifting world fog wisps & starlight/ash dust
    renderWorldAtmosphere(zone);

    // 13. Floating Damage / Reward Text
    for (const f of floats) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `700 ${f.size}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(8,5,12,0.88)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore(); // exit world space

    // 14. Dynamic Radial Lighting Overlay (gaslamps, crimson moon, lantern, portals!)
    renderLightingOverlay(zone, ox, oy);

    // 15. Screen-space Spirit Vision indigo/violet-gold ethereal veil
    if (spiritMix > 0.02) {
      ctx.save();
      ctx.fillStyle = `rgba(52, 30, 118, ${spiritMix * 0.28})`;
      ctx.fillRect(0, 0, viewW, viewH);
      // Floating translucent occult glyphs in Spirit Vision
      ctx.fillStyle = `rgba(218, 200, 255, ${spiritMix * 0.26})`;
      ctx.font = "16px Georgia, serif";
      const glyphs = ["◈", "☉", "☽", "☤", "✦", "⟁"];
      for (let i = 0; i < 6; i++) {
        const gx = ((i * 89 + elapsed * 14) % (viewW + 40)) - 20;
        const gy = ((i * 143 - elapsed * 18) % (viewH + 40) + viewH + 40) % (viewH + 40) - 20;
        ctx.fillText(glyphs[i], gx, gy);
      }
      ctx.restore();
    }

    // 16. Rain / Storm streaks & lightning bolt
    renderWeatherOverlay(zone);

    // 17. Hurt flash
    if (hurtFlash > 0.01) {
      ctx.fillStyle = `rgba(210, 36, 52, ${hurtFlash * 0.35})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();
  }

  function renderGroundProps(zone) {
    const props = zone.props || [];
    for (const p of props) {
      ctx.save();
      if (p.kind === "platform") {
        // Grand floating starlight marble hall above the Gray Fog
        ctx.fillStyle = "rgba(0,0,0,0.48)";
        ctx.beginPath(); ctx.roundRect(p.x + 14, p.y + 18, p.w, p.h, 18); ctx.fill();
        ctx.fillStyle = getFloorPattern("marble") || "#1e1b2e";
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 16); ctx.fill();
        ctx.strokeStyle = "rgba(217, 178, 99, 0.58)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = "rgba(245, 221, 162, 0.2)";
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x + 12, p.y + 12, p.w - 24, p.h - 24);
      } else if (p.kind === "road") {
        ctx.fillStyle = zone.id === "forsaken" ? "rgba(42, 34, 48, 0.72)" : "rgba(48, 52, 68, 0.62)";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "rgba(217, 178, 99, 0.16)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.kind === "canal") {
        const cg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        cg.addColorStop(0, "#0a1624");
        cg.addColorStop(0.5, "#112840");
        cg.addColorStop(1, "#09131e");
        ctx.fillStyle = cg;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        // Subtle shimmering canal ripples
        ctx.strokeStyle = "rgba(150, 198, 232, 0.16)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 10; i++) {
          const rx = p.x + ((i * 193 + elapsed * 24) % Math.max(40, p.w));
          const ry = p.y + 18 + (i * 31) % Math.max(20, p.h - 36);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 28, ry); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(217, 178, 99, 0.28)";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.kind === "quay") {
        ctx.fillStyle = "#26232e";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "rgba(217, 178, 99, 0.36)";
        ctx.lineWidth = 3;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.kind === "deck" || p.kind === "pier" || p.kind === "ship" || p.kind === "ship_deck") {
        const isShip = p.kind === "ship" || p.kind === "ship_deck";
        const wp = getFloorPattern("wood");
        ctx.fillStyle = wp || "#33221a";
        ctx.beginPath();
        if (isShip) {
          // Classic pointed Victorian sailing ship deck silhouette!
          const prow = Math.min(70, p.w * 0.22);
          ctx.moveTo(p.x + 14, p.y);
          ctx.lineTo(p.x + p.w - prow, p.y);
          ctx.quadraticCurveTo(p.x + p.w + 10, p.y + p.h * 0.5, p.x + p.w - prow, p.y + p.h);
          ctx.lineTo(p.x + 14, p.y + p.h);
          ctx.quadraticCurveTo(p.x - 10, p.y + p.h * 0.5, p.x + 14, p.y);
          ctx.closePath();
        } else {
          ctx.roundRect(p.x, p.y, p.w, p.h, 4);
        }
        ctx.fill();
        ctx.strokeStyle = "rgba(18, 10, 6, 0.9)";
        ctx.lineWidth = isShip ? 4 : 3;
        ctx.stroke();
        ctx.strokeStyle = "rgba(217, 178, 99, 0.36)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (isShip) {
          // Swaying wooden mast & crow's nest silhouette
          const mx = p.x + p.w * 0.48;
          const my = p.y + p.h * 0.48;
          const sway = Math.sin(elapsed * 1.4 + p.y * 0.02) * 3;
          ctx.strokeStyle = "rgba(217, 178, 99, 0.25)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(mx, my); ctx.lineTo(p.x + 28, p.y + 18);
          ctx.moveTo(mx, my); ctx.lineTo(p.x + 28, p.y + p.h - 18);
          ctx.moveTo(mx, my); ctx.lineTo(p.x + p.w - 48, my);
          ctx.stroke();
          ctx.fillStyle = "#4d3220";
          ctx.beginPath(); ctx.arc(mx + sway * 0.3, my, 9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#d9b263";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (isShip && p.label) {
          ctx.font = "italic 700 12px Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(245, 221, 162, 0.78)";
          ctx.fillText(p.label, p.x + p.w * 0.48, p.y + p.h - 16);
        }
      } else if (p.kind === "islet") {
        ctx.fillStyle = "#1d2224";
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 44);
        ctx.fill();
        ctx.strokeStyle = "rgba(140, 178, 198, 0.3)";
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (p.kind === "steps") {
        ctx.fillStyle = "#2b2534";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "rgba(217, 178, 99, 0.32)";
        ctx.lineWidth = 1.5;
        for (let sy = p.y; sy <= p.y + p.h; sy += 16) {
          ctx.beginPath(); ctx.moveTo(p.x, sy); ctx.lineTo(p.x + p.w, sy); ctx.stroke();
        }
      } else if (p.kind === "bridge") {
        ctx.fillStyle = "#2d2836";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "rgba(217, 178, 99, 0.48)";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "rgba(10, 8, 14, 0.42)";
        ctx.lineWidth = 1;
        if (p.w >= p.h) {
          for (let bx = p.x + 28; bx < p.x + p.w; bx += 28) {
            ctx.beginPath(); ctx.moveTo(bx, p.y); ctx.lineTo(bx, p.y + p.h); ctx.stroke();
          }
        } else {
          for (let by = p.y + 28; by < p.y + p.h; by += 28) {
            ctx.beginPath(); ctx.moveTo(p.x, by); ctx.lineTo(p.x + p.w, by); ctx.stroke();
          }
        }
      } else if (p.kind === "fountain" || p.kind === "circle" || p.kind === "plaza") {
        const r = p.r || 48;
        if (!isVisible(p.x, p.y, r + 40)) { ctx.restore(); continue; }
        const col = p.color || (p.kind === "fountain" ? "#6ca8e0" : "#e6c373");
        drawGlow(ctx, p.x, p.y, r, col, p.kind === "fountain" ? 0.5 : 0.2);
        // Crimson moon shimmer reflected in Tingen fountain puddle!
        if (p.kind === "fountain" && (zone.id === "tingen" || zone.id === "backlund")) {
          drawGlow(ctx, p.x + 6, p.y - 6, r * 0.55, "#ee5c68", 0.16 + 0.06 * Math.sin(elapsed * 2.2));
        }
        ctx.strokeStyle = hexToRgba(col, 0.42);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.88, 0, Math.PI * 2); ctx.stroke();
        if (p.kind === "circle") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(elapsed * 0.12);
          ctx.setLineDash([12, 10]);
          ctx.strokeStyle = hexToRgba(col, 0.28);
          ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          if (/clock|monocle/i.test(p.label || "")) {
            ctx.strokeStyle = hexToRgba(col, 0.48);
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.58); ctx.stroke();
            ctx.rotate(elapsed * 0.35);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.42); ctx.stroke();
          }
          ctx.restore();
        }
      } else if (p.kind === "arch") {
        ctx.strokeStyle = "rgba(217, 178, 99, 0.52)";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 36, Math.PI, 0); ctx.stroke();
      } else if (p.kind === "bench") {
        ctx.fillStyle = "#3a2618";
        ctx.fillRect(p.x - 16, p.y - 5, 32, 10);
        ctx.strokeStyle = "#8a6838";
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 16, p.y - 5, 32, 10);
      } else if (p.kind === "tree") {
        if (!isVisible(p.x, p.y, 40)) { ctx.restore(); continue; }
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 8, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a2824";
        ctx.beginPath(); ctx.arc(p.x, p.y - 6, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#243832";
        ctx.beginPath(); ctx.arc(p.x - 5, p.y - 10, 13, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === "spire" || p.kind === "beacon") {
        const r = p.r || 36;
        if (!isVisible(p.x, p.y, r * 2.5)) { ctx.restore(); continue; }
        const pulse = 0.85 + 0.15 * Math.sin(elapsed * 2.5);
        drawGlow(ctx, p.x, p.y, r * 2.2 * pulse, "#e8f0ff", 0.72);
      }
      ctx.restore();
    }
  }

  function renderTarotTableAndChairs(zone) {
    const chairs = zone.tarotChairs;
    if (!chairs || !chairs.length) return;

    const hasTableBld = (zone.buildings || []).some(b => b.kind === "table");
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of chairs) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;

    ctx.save();
    // Monumental Antique Bronze Carpet Halo beneath table & chairs
    drawGlow(ctx, cx, cy, 380, "#d9b263", 0.24);
    drawGlow(ctx, cx, cy, 240, "#8c64cc", 0.14);

    if (!hasTableBld) {
      const rectW = Math.max(120, Math.min(200, (maxX - minX) * 0.48));
      const rectH = Math.max(220, (maxY - minY) * 0.78);
      drawBronzeTable(cx - rectW * 0.5, cy - rectH * 0.5, rectW, rectH);
    }

    // 22 Glowing Tarot Chairs
    for (const ch of chairs) {
      if (!isVisible(ch.x, ch.y, 48)) continue;
      const pm = pathwayMeta(ch.pathwayId);
      const col = (pm && pm.accent) || "#e6c373";
      const awakened = state.chairsAwakened.includes(ch.pathwayId);
      const near = dist(state.x, state.y, ch.x, ch.y) < 76;
      const pulse = 0.72 + 0.28 * Math.sin(elapsed * 2.8 + ch.x * 0.03);
      const roman = ch.roman || romanForPathway(ch.pathwayId);

      // Chair glow halo
      drawGlow(ctx, ch.x, ch.y, near ? 36 : (awakened ? 30 : 21), col, awakened ? 0.52 * pulse : (near ? 0.46 : 0.22));

      // High-back carved stone/bronze chair
      ctx.fillStyle = awakened ? "#362742" : "#1c1826";
      ctx.strokeStyle = awakened || near ? col : hexToRgba(col, 0.58);
      ctx.lineWidth = near ? 2.4 : (ch.side === "head" ? 2.2 : 1.4);
      const cw = ch.side === "head" ? 34 : 26;
      const chH = ch.side === "head" ? 32 : 26;
      ctx.beginPath();
      ctx.roundRect(ch.x - cw * 0.5, ch.y - chH * 0.6, cw, chH, 6);
      ctx.fill();
      ctx.stroke();

      // Pathway Roman Numeral
      ctx.fillStyle = awakened || near ? "#fff2c6" : hexToRgba(col, 0.92);
      ctx.font = `700 ${ch.side === "head" ? 11 : 9}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(roman, ch.x, ch.y - chH * 0.1);

      if (near) {
        ctx.font = "600 10px -apple-system, sans-serif";
        ctx.fillStyle = "#f5dda2";
        ctx.strokeStyle = "rgba(8,6,12,0.92)";
        ctx.lineWidth = 3;
        const lbl = ch.seatName || (pm ? pm.name : ch.pathwayId);
        ctx.strokeText(lbl, ch.x, ch.y - chH * 0.6 - 10);
        ctx.fillText(lbl, ch.x, ch.y - chH * 0.6 - 10);
      }
    }
    ctx.restore();
  }

  function drawBronzeTable(x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.62)";
    ctx.beginPath(); ctx.roundRect(x + 10, y + 14, w, h, 18); ctx.fill();
    const tg = ctx.createLinearGradient(x, y, x + w, y + h);
    tg.addColorStop(0, "#4c341e");
    tg.addColorStop(0.5, "#72512b");
    tg.addColorStop(1, "#382412");
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = "#e2be6e";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = "rgba(245, 221, 162, 0.36)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 10); ctx.stroke();
    // Carved geometric constellations running down the table
    const cx = x + w * 0.5;
    for (let i = 1; i <= 3; i++) {
      const cy = y + (h / 4) * i;
      ctx.strokeStyle = "rgba(245, 221, 162, 0.38)";
      ctx.beginPath(); ctx.arc(cx, cy, i === 2 ? 32 : 18, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "rgba(245, 221, 162, 0.48)";
    ctx.font = "20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("◈", cx, y + h * 0.5);
    ctx.restore();
  }

  function renderPortals(zone) {
    for (const p of (zone.portals || [])) {
      const r = p.r || 36;
      if (!isVisible(p.x, p.y, r * 1.8)) continue;
      const isSefirah = p.targetZone === "sefirah";
      const c1 = isSefirah ? "#f5dda2" : (p.targetZone === "forsaken" ? "#ef5c68" : "#7ad4ff");
      const c2 = isSefirah ? "#b89bff" : (p.targetZone === "forsaken" ? "#ffae6b" : "#f5dda2");

      ctx.save();
      ctx.translate(p.x, p.y);
      // Outer bloom (cached sprite!)
      drawGlow(ctx, 0, 0, r * 1.55, c1, 0.56);

      // Rotating arcane rings
      ctx.save();
      ctx.rotate(elapsed * 0.9);
      ctx.strokeStyle = hexToRgba(c1, 0.8);
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-elapsed * 1.4);
      ctx.strokeStyle = hexToRgba(c2, 0.72);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Center core
      ctx.fillStyle = hexToRgba(c1, 0.35 + 0.15 * Math.sin(elapsed * 4));
      ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();

      // Portal nameplate
      ctx.font = "700 10.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,4,12,0.9)";
      ctx.strokeText(`◈ ${p.label || p.targetZone}`, 0, -r - 10);
      ctx.fillStyle = "#fff1c8";
      ctx.fillText(`◈ ${p.label || p.targetZone}`, 0, -r - 10);
      ctx.restore();
    }
  }

  function renderRelics() {
    const list = getData().RELICS || [];
    for (const r of list) {
      if (!r || r.zone !== state.zone) continue;
      if (state.collectedRelics.includes(r.id)) continue;
      if (r.hiddenInSpiritVision && spiritMix < 0.12) continue;
      if (!isVisible(r.x, r.y, 44)) continue;

      const alpha = r.hiddenInSpiritVision ? clamp(spiritMix * 1.3, 0, 1) : 1;
      const bob = Math.sin(elapsed * 3.4 + r.x * 0.04) * 4;
      const col = r.hiddenInSpiritVision ? "#c5a8ff" : (r.kind === "diary" ? "#ffe08c" : "#7ee6c4");

      ctx.save();
      ctx.globalAlpha = alpha;
      drawGlow(ctx, r.x, r.y + bob, 26, col, 0.68);

      if (r.kind === "diary") {
        // Floating glowing parchment page
        ctx.fillStyle = "#f2dfaf";
        ctx.strokeStyle = "#8a5a26";
        ctx.lineWidth = 1.4;
        ctx.fillRect(r.x - 8, r.y - 10 + bob, 16, 20);
        ctx.strokeRect(r.x - 8, r.y - 10 + bob, 16, 20);
        ctx.fillStyle = "#5a3a18";
        ctx.fillRect(r.x - 5, r.y - 5 + bob, 10, 1.5);
        ctx.fillRect(r.x - 5, r.y - 1 + bob, 10, 1.5);
        ctx.fillRect(r.x - 5, r.y + 3 + bob, 7, 1.5);
      } else {
        // Glowing diamond relic / Beyonder characteristic
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y - 11 + bob);
        ctx.lineTo(r.x + 9, r.y + bob);
        ctx.lineTo(r.x, r.y + 11 + bob);
        ctx.lineTo(r.x - 9, r.y + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderSpiritFootprints() {
    const list = (getData().RELICS || []).filter(r => r && r.zone === state.zone && !state.collectedRelics.includes(r.id));
    if (!list.length) return;
    // Pick nearest relic
    let target = list[0];
    let best = dist(state.x, state.y, target.x, target.y);
    for (const r of list) {
      const d = dist(state.x, state.y, r.x, r.y);
      if (d < best) { best = d; target = r; }
    }
    const ang = Math.atan2(target.y - state.y, target.x - state.x);
    const steps = Math.min(12, Math.floor(best / 42));
    ctx.save();
    for (let i = 1; i <= steps; i++) {
      const f = i * 42;
      const side = (i % 2 === 0 ? 1 : -1) * 6;
      const px = state.x + Math.cos(ang) * f - Math.sin(ang) * side;
      const py = state.y + Math.sin(ang) * f + Math.cos(ang) * side;
      const fade = (1 - i / (steps + 2)) * spiritMix * (0.6 + 0.4 * Math.sin(elapsed * 4 - i * 0.7));
      ctx.fillStyle = target.hiddenInSpiritVision ? `rgba(202, 168, 255, ${fade})` : `rgba(255, 214, 112, ${fade})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 3, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderSpiritThreads(zone) {
    ctx.save();
    ctx.globalAlpha = spiritMix * 0.55;
    // Link player to nearby NPCs
    for (const n of (getData().NPCS || [])) {
      if (!n || n.zone !== state.zone) continue;
      if (dist(state.x, state.y, n.x, n.y) > 280) continue;
      const mx = (state.x + n.x) * 0.5;
      const my = Math.min(state.y, n.y) - 34 - Math.sin(elapsed * 2 + n.x) * 10;
      ctx.strokeStyle = n.color || "#c5a8ff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(state.x, state.y - 16);
      ctx.quadraticCurveTo(mx, my, n.x, n.y - 16);
      ctx.stroke();
    }
    // In Sefirah, thread Tarot chairs toward Mr. Fool's head seat!
    const chairs = zone.tarotChairs || [];
    const fool = chairs.find(c => c.pathwayId === "fool") || chairs[0];
    if (fool) {
      for (const ch of chairs) {
        if (ch === fool) continue;
        ctx.strokeStyle = state.chairsAwakened.includes(ch.pathwayId) ? "#f5dda2" : "#9c82e8";
        ctx.lineWidth = state.chairsAwakened.includes(ch.pathwayId) ? 1.4 : 0.7;
        ctx.beginPath();
        ctx.moveTo(ch.x, ch.y - 12);
        ctx.quadraticCurveTo((ch.x + fool.x) * 0.5, (ch.y + fool.y) * 0.5 - 32, fool.x, fool.y - 14);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderDepthSortedWorld(zone) {
    const drawList = [];

    for (const b of (zone.buildings || [])) {
      if (!isVisible(b.x + b.w * 0.5, b.y + b.h * 0.5, Math.max(b.w, b.h) * 0.65 + 40)) continue;
      drawList.push({ sortY: b.y + b.h, draw: () => drawBuilding(b, zone) });
    }
    for (const n of (getData().NPCS || [])) {
      if (!n || n.zone !== state.zone) continue;
      if (!isVisible(n.x, n.y, 70)) continue;
      drawList.push({ sortY: n.y + 8, draw: () => drawNpc(n) });
    }
    for (const e of runtimeEnemies) {
      if (e.dead) continue;
      if (!isVisible(e.x, e.y, 80)) continue;
      drawList.push({ sortY: e.y + 8, draw: () => drawEnemy(e) });
    }
    drawList.push({ sortY: state.y + 8, draw: drawPlayer });

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.draw();

    // Burning Paper Figurine Substitutes left by Dash!
    for (const pf of paperFigurines) {
      const a = clamp(pf.life / pf.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(pf.x, pf.y);
      ctx.rotate(pf.rot);
      drawGlow(ctx, 0, 0, 16, "#ffaa44", a * 0.65);
      ctx.fillStyle = "#f4e6c2";
      ctx.strokeStyle = "#d96b27";
      ctx.lineWidth = 1.2;
      // Tiny origami human paper doll
      ctx.beginPath();
      ctx.arc(0, -8, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -5); ctx.lineTo(7, -1); ctx.lineTo(4, 2);
      ctx.lineTo(5, 9); ctx.lineTo(0, 5); ctx.lineTo(-5, 9);
      ctx.lineTo(-4, 2); ctx.lineTo(-7, -1); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Floating Victorian Whisper Quip bubble above nearby NPC
    if (activeWhisper && !modalOpen) {
      const a = Math.min(1, activeWhisper.life / 0.55) * Math.min(1, (activeWhisper.maxLife - activeWhisper.life) / 0.35);
      const wx = activeWhisper.x;
      const wy = activeWhisper.y - 48 - (1 - activeWhisper.life / activeWhisper.maxLife) * 8;
      ctx.save();
      ctx.globalAlpha = clamp(a, 0, 0.94);
      ctx.font = "italic 600 10.5px Georgia, serif";
      const txt = activeWhisper.text.length > 42 ? activeWhisper.text.slice(0, 41) + "…" : activeWhisper.text;
      const tw = ctx.measureText(txt).width + 16;
      ctx.fillStyle = "rgba(10, 7, 18, 0.86)";
      ctx.strokeStyle = hexToRgba(activeWhisper.color, 0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(wx - tw * 0.5, wy - 12, tw, 22, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f4e8cc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, wx, wy - 1);
      ctx.restore();
    }
  }

  function drawBuilding(b, zone) {
    const x = b.x, y = b.y, w = b.w, h = b.h;
    if (b.kind === "table") {
      drawBronzeTable(x, y, w, h);
      return;
    }
    if (b.kind === "pillar") {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.48)";
      ctx.beginPath(); ctx.ellipse(x + w * 0.5 + 4, y + h + 4, w * 0.55, 10, 0, 0, Math.PI * 2); ctx.fill();
      const pg = ctx.createLinearGradient(x, y, x + w, y);
      pg.addColorStop(0, "#2c2838");
      pg.addColorStop(0.45, "#5c5472");
      pg.addColorStop(1, "#201c28");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill();
      ctx.strokeStyle = "rgba(217, 178, 99, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 3, y - 3, w + 6, 9);
      ctx.restore();
      return;
    }
    if (b.kind === "spire" || b.kind === "lighthouse") {
      const cx = x + w * 0.5, cy = y + h * 0.5;
      const isLight = b.kind === "lighthouse";
      const pulse = 0.85 + 0.15 * Math.sin(elapsed * 2.8);
      ctx.save();
      drawGlow(ctx, cx, cy - 16, Math.max(w, h) * 1.9 * pulse, isLight ? "#ffe8a2" : "#dcecff", 0.72);
      // Rotating lighthouse beam!
      if (isLight) {
        ctx.save();
        ctx.translate(cx, cy - 12);
        ctx.rotate(elapsed * 0.85);
        const beam = ctx.createLinearGradient(0, 0, 210, 0);
        beam.addColorStop(0, "rgba(255, 238, 174, 0.35)");
        beam.addColorStop(1, "rgba(255, 238, 174, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(210, -48); ctx.lineTo(210, 48); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = isLight ? "#443d48" : "#c8d6ec";
      ctx.strokeStyle = isLight ? "#f5dda2" : "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, y - 28);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = isLight ? "#ffe896" : "#f0f7ff";
      ctx.beginPath(); ctx.arc(cx, y + 4, 8, 0, Math.PI * 2); ctx.fill();
      if (b.label) {
        ctx.font = "700 10px Georgia, serif"; ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(6,4,12,0.9)"; ctx.lineWidth = 3;
        ctx.strokeText(b.label, cx, y + h + 14);
        ctx.fillStyle = "#f5dda2"; ctx.fillText(b.label, cx, y + h + 14);
      }
      ctx.restore();
      return;
    }
    if (b.kind === "monolith") {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.beginPath(); ctx.roundRect(x + 8, y + 10, w, h, 6); ctx.fill();
      const mg = ctx.createLinearGradient(x, y, x, y + h);
      mg.addColorStop(0, "#1c1522"); mg.addColorStop(0.5, "#2f2238"); mg.addColorStop(1, "#0d0912");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
      ctx.strokeStyle = "rgba(218, 92, 108, 0.52)"; ctx.lineWidth = 2; ctx.stroke();
      if (b.label) {
        ctx.font = "700 9.5px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillStyle = "rgba(245, 221, 162, 0.8)";
        ctx.fillText(b.label, x + w * 0.5, y + h * 0.5);
      }
      ctx.restore();
      return;
    }
    const isCathedral = b.kind === "cathedral" || b.kind === "mansion" || (b.label && /cathedral|church|spire|court/i.test(b.label));
    const wallH = Math.min(34, Math.max(20, h * 0.28));

    ctx.save();
    // Cast ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 10, w, h, 4);
    ctx.fill();

    // South stone facade wall
    ctx.fillStyle = zone.id === "forsaken" ? "#211c26" : (isCathedral ? "#2d2838" : "#25212c");
    ctx.fillRect(x, y + h - wallH, w, wallH);

    // Glowing arched Victorian windows on the facade!
    const winCount = Math.max(1, Math.floor((w - 22) / 36));
    const winSpan = (w - 22) / winCount;
    for (let i = 0; i < winCount; i++) {
      const wx = x + 11 + i * winSpan + winSpan * 0.5;
      const wy = y + h - wallH + 6;
      const flk = 0.85 + 0.15 * Math.sin(elapsed * 2.2 + i * 1.9 + x * 0.05);
      ctx.fillStyle = isCathedral
        ? `rgba(220, 148, 96, ${0.72 * flk})`
        : `rgba(255, 200, 114, ${0.78 * flk})`;
      ctx.beginPath();
      ctx.roundRect(wx - 5, wy, 10, 14, [6, 6, 1, 1]);
      ctx.fill();
      // Window frame
      ctx.strokeStyle = "rgba(22, 16, 14, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + 14);
      ctx.moveTo(wx - 5, wy + 7); ctx.lineTo(wx + 5, wy + 7);
      ctx.stroke();
    }

    // Pitched slate gothic rooftop
    const roofH = h - wallH;
    const rg = ctx.createLinearGradient(x, y, x, y + roofH);
    rg.addColorStop(0, isCathedral ? "#1e1a2e" : "#181722");
    rg.addColorStop(0.5, isCathedral ? "#352c4a" : "#2b2836");
    rg.addColorStop(1, "#14121c");
    ctx.fillStyle = rg;
    ctx.fillRect(x - 2, y, w + 4, roofH + 2);

    // Ridge beam & trim
    ctx.strokeStyle = isCathedral ? "rgba(217, 178, 99, 0.5)" : "rgba(180, 168, 198, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + roofH * 0.5);
    ctx.lineTo(x + w - 8, y + roofH * 0.5);
    ctx.stroke();

    ctx.strokeStyle = "rgba(217, 178, 99, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    // Gothic stained-glass rose window on Cathedrals & Churches!
    if (b.kind === "cathedral" || /cathedral|church/i.test(b.label || "")) {
      const rcx = x + w * 0.5;
      const rcy = y + h - wallH - 12;
      drawGlow(ctx, rcx, rcy, 22, "#f0a068", 0.42);
      ctx.fillStyle = "rgba(196, 54, 78, 0.85)";
      ctx.beginPath(); ctx.arc(rcx, rcy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f5dda2";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rcx - 9, rcy); ctx.lineTo(rcx + 9, rcy);
      ctx.moveTo(rcx, rcy - 9); ctx.lineTo(rcx, rcy + 9);
      ctx.stroke();
    }

    // Subtle engraved building sign
    if (b.label) {
      ctx.font = "600 10px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(245, 221, 162, 0.78)";
      ctx.strokeStyle = "rgba(8, 6, 12, 0.85)";
      ctx.lineWidth = 3;
      ctx.strokeText(b.label, x + w * 0.5, y + roofH * 0.5 - 1);
      ctx.fillText(b.label, x + w * 0.5, y + roofH * 0.5 - 1);
    }
    ctx.restore();
  }

  function drawNpc(n) {
    const bob = Math.sin(elapsed * 2.4 + n.x * 0.05) * 1.6;
    const near = dist(state.x, state.y, n.x, n.y) < 155;
    const col = n.color || "#d9b263";
    const vis = n.visual || {};
    const cloakCol = vis.cloakColor || "#181522";
    const hat = vis.hat || "none";
    const acc = vis.accessory || "none";
    const hasQuest = getQuests().some(q => q.npcId === n.id && !ensureQuestState(q.id).done);

    ctx.save();
    // Companion Golden Retriever Susie trotting beside Audrey!
    if (acc === "dog") {
      const sx = n.x + 22 + Math.sin(elapsed * 1.6) * 3;
      const sy = n.y + 4 + Math.cos(elapsed * 2.2) * 1.5;
      const wag = Math.sin(elapsed * 10) * 3;
      ctx.fillStyle = "rgba(0,0,0,0.36)";
      ctx.beginPath(); ctx.ellipse(sx, sy + 7, 9, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      // Tail
      ctx.strokeStyle = "#e0b05e"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(sx + 6, sy + 1); ctx.lineTo(sx + 10 + wag * 0.6, sy - 4); ctx.stroke();
      // Body & head
      ctx.fillStyle = "#dfa94f";
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, 7.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sx - 5.5, sy - 2, 4.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b88232";
      ctx.beginPath(); ctx.ellipse(sx - 8, sy - 1, 2, 3.5, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1c1208";
      ctx.fillRect(sx - 8, sy - 3, 1.5, 1.5);
    }

    // Twin silver greatswords crossed behind Chief Colin!
    if (acc === "sword") {
      ctx.strokeStyle = "#dce6f5";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(n.x - 14, n.y - 26 + bob); ctx.lineTo(n.x + 12, n.y + 6 + bob);
      ctx.moveTo(n.x + 14, n.y - 26 + bob); ctx.lineTo(n.x - 12, n.y + 6 + bob);
      ctx.stroke();
      ctx.strokeStyle = "#d9b263";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(n.x - 10, n.y - 19 + bob); ctx.lineTo(n.x - 4, n.y - 22 + bob);
      ctx.moveTo(n.x + 10, n.y - 19 + bob); ctx.lineTo(n.x + 4, n.y - 22 + bob);
      ctx.stroke();
    }

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.beginPath(); ctx.ellipse(n.x, n.y + 11, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    // Cloak silhouette
    ctx.fillStyle = cloakCol;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(n.x - 10, n.y + 9 + bob * 0.3);
    ctx.lineTo(n.x - 8, n.y - 11 + bob);
    ctx.lineTo(n.x + 8, n.y - 11 + bob);
    ctx.lineTo(n.x + 10, n.y + 9 + bob * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fluttering blazing red scarf (Danitz/Anderson) or collar accent
    if (acc === "scarf") {
      const flutter = Math.sin(elapsed * 5.2 + n.x) * 4;
      ctx.strokeStyle = "#e84a3c";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(n.x + 2, n.y - 10 + bob);
      ctx.quadraticCurveTo(n.x + 11, n.y - 8 + flutter, n.x + 18, n.y - 4 + flutter * 1.2);
      ctx.stroke();
      ctx.fillStyle = "#e84a3c";
      ctx.fillRect(n.x - 6, n.y - 11 + bob, 12, 4);
    } else {
      ctx.fillStyle = col;
      ctx.fillRect(n.x - 5, n.y - 10 + bob, 10, 4);
    }

    // Nighthawk crimson-silver brooch on Dunn / Nighthawks
    if (n.emblem === "nighthawk") {
      ctx.fillStyle = "#ef5c68";
      ctx.beginPath(); ctx.arc(n.x + 4, n.y - 5 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Head
    ctx.fillStyle = "#eadbc4";
    ctx.beginPath(); ctx.arc(n.x, n.y - 17 + bob, 6.2, 0, Math.PI * 2); ctx.fill();

    // Bespoke Hat Silhouettes
    if (hat === "tophat") {
      ctx.fillStyle = "#110e16";
      ctx.beginPath(); ctx.ellipse(n.x, n.y - 21 + bob, 9.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(n.x - 5.5, n.y - 31 + bob, 11, 10);
      ctx.fillStyle = col;
      ctx.fillRect(n.x - 5.5, n.y - 23 + bob, 11, 1.8);
    } else if (hat === "pointy") {
      // Amon's iconic black soft pointed wizard hat!
      ctx.fillStyle = "#0e0b14";
      ctx.beginPath(); ctx.ellipse(n.x, n.y - 21 + bob, 11.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(n.x - 7, n.y - 21 + bob);
      ctx.lineTo(n.x + 2, n.y - 36 + bob);
      ctx.lineTo(n.x + 7, n.y - 21 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 221, 162, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (hat === "captain") {
      // Bicorne pirate/admiral hat
      ctx.fillStyle = "#141826";
      ctx.beginPath();
      ctx.moveTo(n.x - 12, n.y - 20 + bob);
      ctx.quadraticCurveTo(n.x, n.y - 31 + bob, n.x + 12, n.y - 20 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#e6c373"; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (hat === "helm") {
      // City of Silver Knight helm
      ctx.fillStyle = "#9aa6ba";
      ctx.beginPath(); ctx.arc(n.x, n.y - 19 + bob, 7.2, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#e8f0ff"; ctx.lineWidth = 1.2; ctx.stroke();
    } else {
      ctx.fillStyle = "#120f1a";
      ctx.beginPath(); ctx.arc(n.x, n.y - 20 + bob, 6.5, Math.PI, 0); ctx.fill();
    }

    // Glowing occult eyes
    ctx.fillStyle = col;
    ctx.fillRect(n.x - 3, n.y - 17 + bob, 1.8, 1.8);
    ctx.fillRect(n.x + 1.5, n.y - 17 + bob, 1.8, 1.8);

    // Amon's gleaming right-eye crystal monocle + glint cross!
    if (acc === "monocle") {
      const mx = n.x + 2.4, my = n.y - 16.2 + bob;
      ctx.strokeStyle = "#ffe89e";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(mx, my, 3.6, 0, Math.PI * 2); ctx.stroke();
      const glint = 0.55 + 0.45 * Math.sin(elapsed * 4.5);
      drawGlow(ctx, mx + 1.5, my - 1.5, 9, "#fff6c8", glint * 0.85);
    }

    // Copper whistle on Azik
    if (acc === "whistle") {
      drawGlow(ctx, n.x, n.y - 5 + bob, 9, "#e6a868", 0.55);
      ctx.fillStyle = "#d9924c";
      ctx.fillRect(n.x - 1.8, n.y - 7 + bob, 3.6, 4.5);
    }

    // Handheld lantern / cane / book
    if (acc === "lantern") {
      drawGlow(ctx, n.x + 11, n.y - 3 + bob, 13, "#ffe49e", 0.72);
      ctx.fillStyle = "#ffe8a4";
      ctx.fillRect(n.x + 9, n.y - 6 + bob, 4.5, 6);
    } else if (acc === "cane") {
      ctx.strokeStyle = "#d9b263"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(n.x + 10, n.y - 8 + bob); ctx.lineTo(n.x + 12, n.y + 10); ctx.stroke();
    } else if (acc === "book") {
      ctx.fillStyle = "#e6cfa0";
      ctx.fillRect(n.x - 12, n.y - 6 + bob, 6, 8);
    }

    // Quest beacon
    if (hasQuest) {
      const qBob = Math.sin(elapsed * 5) * 3;
      ctx.font = "800 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe07d";
      ctx.strokeStyle = "#180f06";
      ctx.lineWidth = 3;
      ctx.strokeText("!", n.x, n.y - 38 + qBob);
      ctx.fillText("!", n.x, n.y - 38 + qBob);
    }

    // Nameplate on approach
    if (near) {
      ctx.font = "700 10.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6, 4, 12, 0.9)";
      ctx.strokeText(n.name, n.x, n.y - 36);
      ctx.fillStyle = "#f5dda2";
      ctx.fillText(n.name, n.x, n.y - 36);
    }
    ctx.restore();
  }

  function drawEnemy(e) {
    const bob = Math.sin(e.phase) * 3;
    const isHit = e.hitFlash > 0;
    const r = e.radius;

    ctx.save();
    // Spirit Vision threat aura ring
    if (spiritMix > 0.08) {
      ctx.strokeStyle = `rgba(255, 78, 96, ${spiritMix * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, r + 14 + Math.sin(elapsed * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Boss rotating sigil aura
    if (e.boss) {
      ctx.save();
      ctx.translate(e.x, e.y + 4);
      ctx.rotate(elapsed * 1.1);
      ctx.strokeStyle = hexToRgba(e.color, 0.72);
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 6]);
      ctx.beginPath(); ctx.ellipse(0, 0, 38, 28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.52)";
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 12, r * 0.9, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();

    // Spectral Body (cached glow sprite!)
    const bodyCol = isHit ? "#ffffff" : e.color;
    drawGlow(ctx, e.x, e.y - 6 + bob, r * 1.65, bodyCol, isHit ? 0.95 : 0.85);
    ctx.fillStyle = isHit ? "#ffffff" : "rgba(22, 12, 22, 0.92)";
    ctx.beginPath();
    ctx.arc(e.x, e.y - 6 + bob, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Glowing eyes
    ctx.fillStyle = isHit ? "#ff2233" : "#ffecf0";
    ctx.beginPath();
    ctx.arc(e.x - 5, e.y - 10 + bob, e.boss ? 3 : 2.2, 0, Math.PI * 2);
    ctx.arc(e.x + 5, e.y - 10 + bob, e.boss ? 3 : 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Amon monocle motif for Monocle / Amon bosses!
    if (/amon|monocle/i.test(e.name)) {
      ctx.strokeStyle = "#f5dda2";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x + 5, e.y - 10 + bob, 6.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Floating enemy HP bar (when injured or close)
    if (!e.boss && (e.hp < e.maxHp || e.aggro)) {
      const bw = 36;
      const pct = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(8, 4, 12, 0.85)";
      ctx.fillRect(e.x - bw * 0.5, e.y - r - 18, bw, 4);
      ctx.fillStyle = bodyCol;
      ctx.fillRect(e.x - bw * 0.5, e.y - r - 18, bw * pct, 4);
    }

    // Aggro alert !
    if (e.aggro && e.telegraph > 0) {
      ctx.font = "800 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff5b6a";
      ctx.fillText("⚠", e.x, e.y - r - 24);
    }
    ctx.restore();
  }

  function drawPlayer() {
    const sp = getCurrentSpell();
    const walking = playerSpeedNow > 24 && dashTimer <= 0;
    const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3.5 : Math.sin(elapsed * 2.5) * 1.1;
    const sway = walking ? Math.sin(walkPhase) * 4.5 : Math.sin(elapsed * 1.8) * 1.2;
    const dirX = Math.cos(moveAngle);
    const dirY = Math.sin(moveAngle);

    ctx.save();
    // Dash afterimages
    for (const ai of afterimages) {
      const a = (ai.life / ai.maxLife) * 0.48;
      ctx.fillStyle = hexToRgba(ai.color, a);
      ctx.beginPath();
      ctx.ellipse(ai.x, ai.y - 8, 12, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Trailing Spirit Body Threads
    if (threadHistory.length > 2) {
      ctx.strokeStyle = hexToRgba(state.spiritVision ? "#c5a8ff" : sp.color, state.spiritVision ? 0.58 : 0.24);
      ctx.lineWidth = state.spiritVision ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(threadHistory[0].x, threadHistory[0].y);
      for (let i = 1; i < threadHistory.length; i++) {
        ctx.lineTo(threadHistory[i].x, threadHistory[i].y);
      }
      ctx.stroke();
    }

    // Subtle Pathway aura ring beneath feet
    ctx.strokeStyle = hexToRgba(sp.color, dashTimer > 0 ? 0.85 : 0.34);
    ctx.lineWidth = dashTimer > 0 ? 2.6 : 1.3;
    ctx.beginPath();
    ctx.ellipse(state.x, state.y + 10, 17, 9, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath(); ctx.ellipse(state.x, state.y + 11, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

    // Invulnerability shimmer
    if (invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0) {
      ctx.globalAlpha = 0.6;
    }

    // Swaying Victorian Trench Coat hem
    ctx.fillStyle = "#16141e";
    ctx.strokeStyle = hexToRgba(sp.color, 0.72);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(state.x - 11 - sway * 0.5, state.y + 10 - bob * 0.3);
    ctx.lineTo(state.x - 8, state.y - 10 - bob);
    ctx.lineTo(state.x + 8, state.y - 10 - bob);
    ctx.lineTo(state.x + 11 + sway * 0.5, state.y + 10 - bob * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coat brass button line / scarf
    ctx.fillStyle = "#c99d4a";
    ctx.fillRect(state.x - 1, state.y - 7 - bob, 2, 11);

    // Head
    ctx.fillStyle = "#f0dfc6";
    ctx.beginPath(); ctx.arc(state.x, state.y - 16 - bob, 6.2, 0, Math.PI * 2); ctx.fill();

    // Iconic Victorian Silk Top Hat with gold band!
    ctx.fillStyle = "#0e0c14";
    ctx.beginPath();
    ctx.ellipse(state.x, state.y - 20 - bob, 10.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(state.x - 6.5, state.y - 31 - bob, 13, 11);
    ctx.fillStyle = "#e2bc68";
    ctx.fillRect(state.x - 6.5, state.y - 22.5 - bob, 13, 2);

    // Glowing Brass Lantern bobbing at player's side!
    const lx = state.x + (dirX >= -0.1 ? 14 : -14);
    const ly = state.y - 4 - bob + Math.sin(elapsed * 5) * 1.4;
    drawGlow(ctx, lx, ly, 18, "#ffd884", 0.85);

    ctx.fillStyle = "#ffe8a4";
    ctx.strokeStyle = "#8a6220";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(lx - 3.5, ly - 4.5, 7, 9, 2); ctx.fill(); ctx.stroke();

    // Muzzle flash on spell cast
    if (muzzleFlash > 0) {
      const fxX = state.x + dirX * 20;
      const fxY = state.y + dirY * 20;
      ctx.fillStyle = hexToRgba(sp.projColor, muzzleFlash * 6);
      ctx.beginPath(); ctx.arc(fxX, fxY, 16 * (muzzleFlash / 0.14), 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function renderProjectilesAndParticles() {
    for (const p of projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang);
      drawGlow(ctx, 0, 0, p.r * 3.0, p.color, 0.85);

      ctx.fillStyle = "#fffaf0";
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.6;
      if (p.shape === "spear" || p.shape === "needle" || p.shape === "shard" || p.shape === "bolt") {
        ctx.beginPath();
        ctx.moveTo(p.r * 2.3, 0);
        ctx.lineTo(-p.r * 1.4, -4);
        ctx.lineTo(-p.r * 0.6, 0);
        ctx.lineTo(-p.r * 1.4, 4);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === "star") {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const sr = i % 2 === 0 ? p.r * 1.7 : p.r * 0.6;
          const sa = (i * Math.PI) / 4 + elapsed * 8;
          if (i === 0) ctx.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
          else ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === "clock" || p.shape === "ring") {
        ctx.beginPath(); ctx.arc(0, 0, p.r * 1.2, 0, Math.PI * 2); ctx.stroke();
        if (p.shape === "clock") {
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p.r * 0.9, 0); ctx.stroke();
        }
      } else if (p.shape === "diamond") {
        ctx.beginPath();
        ctx.moveTo(p.r * 1.5, 0); ctx.lineTo(0, -p.r * 1.0);
        ctx.lineTo(-p.r * 1.5, 0); ctx.lineTo(0, p.r * 1.0);
        ctx.closePath(); ctx.fill();
      } else if (p.shape === "crescent") {
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 1.25, -Math.PI * 0.65, Math.PI * 0.65);
        ctx.quadraticCurveTo(-p.r * 0.1, 0, Math.cos(-Math.PI * 0.65) * p.r * 1.25, Math.sin(-Math.PI * 0.65) * p.r * 1.25);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    for (const s of enemyShots) {
      if (!isVisible(s.x, s.y, s.r * 3)) continue;
      ctx.save();
      drawGlow(ctx, s.x, s.y, s.r * 2.4, s.color, 0.85);
      ctx.fillStyle = "#ffd4d8";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    for (const p of particles) {
      if (!isVisible(p.x, p.y, 16)) continue;
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function renderWorldAtmosphere(zone) {
    // Rolling Gray Fog Wisps (cached sprite + elliptical scale!)
    const fogHex = zone.id === "backlund" ? "#be989e" : (zone.id === "sefirah" ? "#d6d2ee" : "#b4bacc");
    const fogSp = getGlowSprite(fogHex);
    ctx.save();
    for (const fw of fogWisps) {
      if (!isVisible(fw.x, fw.y, fw.rx + 20)) continue;
      ctx.globalAlpha = fw.alpha * 1.15;
      ctx.drawImage(fogSp, fw.x - fw.rx, fw.y - fw.ry, fw.rx * 2, fw.ry * 2);
    }
    ctx.globalAlpha = 1;
    // Starlight / Ash embers
    const baseMoteCol = zone.id === "sefirah" ? "#f5e0a8" : "#d8d6e2";
    for (const m of dustMotes) {
      if (!isVisible(m.x, m.y, 16)) continue;
      const a = 0.35 + 0.35 * Math.sin(elapsed * 2.5 + m.phase);
      ctx.globalAlpha = m.ember ? a : (zone.id === "sefirah" ? a : a * 0.65);
      ctx.fillStyle = m.ember ? "#ff8648" : baseMoteCol;
      ctx.fillRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
    }
    ctx.restore();
  }

  function renderLightingOverlay(zone, ox, oy) {
    if (!lightCtx || !lightCanvas) return;
    const lw = lightCanvas.width;
    const lh = lightCanvas.height;
    const sx = lw / viewW;
    const sy = lh / viewH;

    // 0.35x resolution ambient darkness layer — ultra-fast & soft!
    lightCtx.save();
    lightCtx.globalCompositeOperation = "source-over";
    lightCtx.clearRect(0, 0, lw, lh);
    const baseAmb = (zone.palette && zone.palette.ambientLight) || zone.ambient || (
      zone.id === "sefirah" ? "rgba(18, 12, 34, 0.34)"
        : zone.id === "backlund" ? "rgba(24, 10, 18, 0.56)"
        : zone.id === "forsaken" ? "rgba(8, 6, 12, 0.62)"
        : zone.id === "seas" ? "rgba(6, 14, 30, 0.54)"
        : "rgba(8, 10, 22, 0.52)"
    );
    lightCtx.fillStyle = state.spiritVision ? "rgba(18, 10, 42, 0.36)" : baseAmb;
    lightCtx.fillRect(0, 0, lw, lh);

    // Punch warm holes for lights using cached punchSprite (zero gradients!)
    lightCtx.globalCompositeOperation = "destination-out";
    const ps = getPunchSprite();
    const punch = (wx, wy, r, strength) => {
      const px = (wx + ox) * sx;
      const py = (wy + oy) * sy;
      const pr = r * sx;
      if (px + pr < 0 || py + pr < 0 || px - pr > lw || py - pr > lh) return;
      lightCtx.globalAlpha = strength;
      lightCtx.drawImage(ps, px - pr, py - pr, pr * 2, pr * 2);
    };

    const flick = 0.94 + 0.06 * Math.sin(elapsed * 9);
    // Player brass lantern!
    punch(state.x, state.y - 6, (state.spiritVision ? 260 : 185) * flick, 0.96);

    // Gaslamps / Torches
    for (const l of (zone.lamps || [])) {
      const lf = 0.92 + 0.08 * Math.sin(elapsed * 6.5 + l.x * 0.09);
      punch(l.x, l.y, (l.r || 165) * lf, 0.9);
    }

    // Portals
    for (const p of (zone.portals || [])) {
      punch(p.x, p.y, 140, 0.85);
    }

    // Projectiles glow
    for (const p of projectiles) {
      punch(p.x, p.y, 70, 0.65);
    }

    lightCtx.globalAlpha = 1;
    lightCtx.restore();

    // Composite darkness onto main canvas
    ctx.drawImage(lightCanvas, 0, 0, viewW, viewH);

    // Additive warm colored glow pools for gaslamps (cached sprites!)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const l of (zone.lamps || [])) {
      const px = l.x + ox;
      const py = l.y + oy;
      const r = l.r || 140;
      if (px + r < 0 || py + r < 0 || px - r > viewW || py - r > viewH) continue;
      const col = l.color || "#ffbe68";
      drawGlow(ctx, px, py, r * 0.72, col, 0.28);

      // Lamp bulb core
      ctx.fillStyle = col;
      ctx.fillRect(px - 2.4, py - 2.4, 4.8, 4.8);
    }
    ctx.restore();
  }

  function renderWeatherOverlay(zone) {
    const w = zone.weather || "fog";
    if (w === "rain" || w === "storm") {
      ctx.save();
      ctx.lineWidth = w === "storm" ? 1.4 : 1.0;
      const dx = w === "storm" ? -6 : -3;
      ctx.strokeStyle = w === "storm" ? "rgba(198, 218, 250, 0.28)" : "rgba(198, 218, 250, 0.22)";
      ctx.beginPath();
      for (const r of rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + dx, r.y + r.len);
      }
      ctx.stroke();
      for (const sp of splashes) {
        ctx.globalAlpha = clamp(sp.life * 2.2, 0, 0.55);
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (lightningBolt) {
      ctx.save();
      ctx.beginPath();
      lightningBolt.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      // Outer translucent bloom pass (double-stroke lightning)
      ctx.strokeStyle = hexToRgba(lightningBolt.color, 0.42);
      ctx.lineWidth = 9;
      ctx.stroke();
      // Crisp bright inner fork
      ctx.strokeStyle = lightningBolt.color;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }
    if (lightningAlpha > 0.01) {
      ctx.fillStyle = zone.id === "forsaken"
        ? `rgba(255, 190, 190, ${lightningAlpha * 0.25})`
        : `rgba(220, 238, 255, ${lightningAlpha * 0.28})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }

  // ---- Brass Circular Live Minimap ----
  function renderMinimap() {
    if (!miniCtx || !miniCanvas) return;
    const zone = getCurrentZone();
    const s = miniCanvas.width;
    const r = s * 0.5;
    const scaleX = s / zone.width;
    const scaleY = s / zone.height;

    miniCtx.save();
    miniCtx.clearRect(0, 0, s, s);
    miniCtx.beginPath();
    miniCtx.arc(r, r, r - 1, 0, Math.PI * 2);
    miniCtx.clip();

    // Base radar tint
    miniCtx.fillStyle = zone.id === "sefirah" ? "#1b162e" : "#0b0912";
    miniCtx.fillRect(0, 0, s, s);

    // Subtle radar rings
    miniCtx.strokeStyle = "rgba(217,178,99,0.16)";
    miniCtx.lineWidth = 1;
    miniCtx.beginPath(); miniCtx.arc(r, r, r * 0.45, 0, Math.PI * 2); miniCtx.stroke();
    miniCtx.beginPath(); miniCtx.arc(r, r, r * 0.8, 0, Math.PI * 2); miniCtx.stroke();

    // Buildings
    miniCtx.fillStyle = "rgba(110, 102, 134, 0.52)";
    for (const b of (zone.buildings || [])) {
      miniCtx.fillRect(b.x * scaleX, b.y * scaleY, Math.max(2, b.w * scaleX), Math.max(2, b.h * scaleY));
    }

    // Tarot Chairs
    for (const ch of (zone.tarotChairs || [])) {
      miniCtx.fillStyle = state.chairsAwakened.includes(ch.pathwayId) ? "#f5dda2" : "#9c82e8";
      miniCtx.fillRect(ch.x * scaleX - 1.5, ch.y * scaleY - 1.5, 3, 3);
    }

    // Portals
    for (const p of (zone.portals || [])) {
      miniCtx.fillStyle = p.targetZone === "sefirah" ? "#f5dda2" : "#7ad4ff";
      miniCtx.beginPath(); miniCtx.arc(p.x * scaleX, p.y * scaleY, 3.6, 0, Math.PI * 2); miniCtx.fill();
    }

    // Relics
    for (const rel of (getData().RELICS || [])) {
      if (!rel || rel.zone !== state.zone || state.collectedRelics.includes(rel.id)) continue;
      if (rel.hiddenInSpiritVision && !state.spiritVision) continue;
      miniCtx.fillStyle = rel.hiddenInSpiritVision ? "#d0b2ff" : "#ffe07d";
      miniCtx.beginPath(); miniCtx.arc(rel.x * scaleX, rel.y * scaleY, 2.6, 0, Math.PI * 2); miniCtx.fill();
    }

    // NPCs
    miniCtx.fillStyle = "#e8e2d0";
    for (const n of (getData().NPCS || [])) {
      if (!n || n.zone !== state.zone) continue;
      miniCtx.beginPath(); miniCtx.arc(n.x * scaleX, n.y * scaleY, 2.3, 0, Math.PI * 2); miniCtx.fill();
    }

    // Enemies
    for (const e of runtimeEnemies) {
      if (e.dead) continue;
      miniCtx.fillStyle = e.boss ? "#ff4658" : "#e36470";
      miniCtx.beginPath(); miniCtx.arc(e.x * scaleX, e.y * scaleY, e.boss ? 4 : 2.6, 0, Math.PI * 2); miniCtx.fill();
    }

    // Player beacon
    const px = state.x * scaleX;
    const py = state.y * scaleY;
    miniCtx.fillStyle = "#7effc0";
    miniCtx.beginPath(); miniCtx.arc(px, py, 3.5, 0, Math.PI * 2); miniCtx.fill();
    miniCtx.strokeStyle = "#ffffff";
    miniCtx.lineWidth = 1;
    miniCtx.stroke();

    miniCtx.restore();
  }

  // ---- HUD DOM Sync (dirty-checked to avoid layout thrashing) ----
  function updateHudVitals() {
    if (!ui.hpFill) return;
    const hpPct = Math.round((state.hp / state.maxHp) * 100);
    const sanPct = Math.round((state.sanity / state.maxSanity) * 100);
    const bossKey = activeBoss && !activeBoss.dead ? `${activeBoss.id}:${Math.round(activeBoss.hp)}` : "";
    const vKey = `${hpPct}|${sanPct}|${bossKey}`;
    if (vKey === lastVitalsKey) return;
    lastVitalsKey = vKey;

    ui.hpFill.style.width = `${hpPct}%`;
    ui.sanFill.style.width = `${sanPct}%`;
    if (activeBoss && !activeBoss.dead) {
      ui.bossBar.classList.add("visible");
      ui.bossName.textContent = activeBoss.name;
      ui.bossHpTxt.textContent = `${Math.max(0, Math.round(activeBoss.hp))}/${activeBoss.maxHp}`;
      ui.bossFill.style.width = `${Math.round(clamp(activeBoss.hp / activeBoss.maxHp, 0, 1) * 100)}%`;
    } else if (ui.bossBar) {
      ui.bossBar.classList.remove("visible");
    }
  }

  function updateHud() {
    if (!ui.zoneName) return;
    const zone = getCurrentZone();
    const pm = pathwayMeta(boundPathwayId);
    const sp = getCurrentSpell();
    const qs = getActiveQuestSummary();
    const hKey = `${state.zone}|${boundPathwayId}|${boundSeq}|${state.coins}|${state.spiritVision}|${qs.text}`;
    if (hKey !== lastHudKey) {
      lastHudKey = hKey;
      ui.zoneName.textContent = zone.name || state.zone;
      ui.seqBadge.textContent = `${pm ? pm.name : boundPathwayId} · S${boundSeq}`;
      ui.coins.textContent = `£${state.coins}`;
      if (ui.btnSpellLbl) ui.btnSpellLbl.textContent = (sp.name || "Cast").split(" ")[0];
      if (ui.btnDashLbl) ui.btnDashLbl.textContent = (sp.dashName || "Dash").split(" ")[0];
      if (ui.btnVision) ui.btnVision.classList.toggle("active", state.spiritVision);
      if (rootEl) rootEl.classList.toggle("lw-spirit-on", state.spiritVision);
      ui.questIcon.textContent = qs.icon;
      ui.questText.textContent = qs.text;
    }
    updateHudVitals();
  }

  // ---- Sizing ----
  function handleResize() {
    if (!rootEl || !canvas) return;
    const rect = rootEl.getBoundingClientRect();
    viewW = Math.max(280, Math.round(rect.width || window.innerWidth));
    viewH = Math.max(300, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(1.5, window.devicePixelRatio || 1);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;

    // 0.35x resolution lighting buffer — silky 60fps on Pixel & ultra-soft gaslight falloff!
    if (!lightCanvas) {
      lightCanvas = document.createElement("canvas");
      lightCtx = lightCanvas.getContext("2d");
    }
    lightCanvas.width = Math.max(110, Math.round(viewW * 0.35));
    lightCanvas.height = Math.max(120, Math.round(viewH * 0.35));
  }

  // ---- Animation Loop ----
  function tick(ts) {
    if (!running) return;
    if (typeof document !== "undefined" && document.hidden) {
      stopLoop();
      pausedByVisibility = true;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (running) return;
    if (typeof document !== "undefined" && document.hidden) {
      pausedByVisibility = true;
      return;
    }
    running = true;
    pausedByVisibility = false;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    running = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // ---- Public API ----
  function mount(containerEl, cb) {
    if (!containerEl) return;
    container = containerEl;
    callbacks = cb || {};
    loadState();

    // Sync initial bound pathway from host app if provided
    try {
      if (callbacks.getBoundPathway) {
        const bp = callbacks.getBoundPathway();
        if (bp) boundPathwayId = typeof bp === "string" ? bp : (bp.id || boundPathwayId);
      }
      if (callbacks.getBoundSeq) {
        const bs = callbacks.getBoundSeq();
        if (typeof bs === "number") boundSeq = bs;
      }
    } catch (_) {}

    // Reset cache on fresh mount
    tileCache = {};
    container.innerHTML = `
      <div class="lw-root ${state.spiritVision ? "lw-spirit-on" : ""}">
        <canvas class="lw-canvas" aria-label="Lord of the Mysteries Interactive World"></canvas>
        <div class="lw-vignette"></div>

        <!-- Compact Top HUD -->
        <div class="lw-hud-top">
          <div class="lw-hud-left">
            <div class="lw-status-card">
              <div class="lw-zone-row">
                <span class="lw-zone-dot"></span>
                <span class="lw-zone-name" data-lw="zone-name">Tingen City</span>
              </div>
              <div class="lw-meta-row">
                <span class="lw-seq-badge" data-lw="seq-badge">Fool · S9</span>
                <span class="lw-coin-pill" data-lw="coins">£0</span>
              </div>
              <div class="lw-bars">
                <div class="lw-bar-wrap lw-bar-hp">
                  <span class="lw-bar-lbl">HP</span>
                  <div class="lw-bar-track"><div class="lw-bar-fill" data-lw="hp-fill" style="width:100%"></div></div>
                </div>
                <div class="lw-bar-wrap lw-bar-san">
                  <span class="lw-bar-lbl">SAN</span>
                  <div class="lw-bar-track"><div class="lw-bar-fill" data-lw="san-fill" style="width:100%"></div></div>
                </div>
              </div>
            </div>
            <button type="button" class="lw-quest-pill" data-lw="quest-pill">
              <span class="lw-quest-icon" data-lw="quest-icon">◈</span>
              <span class="lw-quest-text" data-lw="quest-text">Explore Tingen City</span>
            </button>
          </div>
          <button type="button" class="lw-minimap-btn" data-lw="minimap-btn" aria-label="Open World Map">
            <canvas class="lw-minimap-canvas" width="148" height="148"></canvas>
            <span class="lw-minimap-tag">Map</span>
          </button>
        </div>

        <div class="lw-spirit-badge">👁 Spirit Vision</div>

        <div class="lw-boss-bar" data-lw="boss-bar">
          <div class="lw-boss-name"><span data-lw="boss-name">Boss</span><span data-lw="boss-hp-txt">0/0</span></div>
          <div class="lw-boss-track"><div class="lw-boss-fill" data-lw="boss-fill" style="width:100%"></div></div>
        </div>

        <div class="lw-title-card" data-lw="title-card">
          <div class="lw-title-kicker" data-lw="title-kicker">Fifth Epoch</div>
          <div class="lw-title-main" data-lw="title-main">Tingen City</div>
          <div class="lw-title-sub" data-lw="title-sub"></div>
        </div>

        <!-- Floating Virtual Thumbstick -->
        <div class="lw-joystick" data-lw="joystick"><div class="lw-joystick-knob" data-lw="joy-knob"></div></div>
        <div class="lw-move-hint" aria-hidden="true"><div class="lw-move-hint-ring"></div><span>Move</span></div>

        <!-- Context Interact Pill -->
        <button type="button" class="lw-interact-pill" data-lw="interact-pill">
          <span class="lw-interact-key" data-lw="interact-key">E</span>
          <span class="lw-interact-lbl" data-lw="interact-lbl">Interact</span>
        </button>

        <!-- Right-Thumb Action Cluster -->
        <div class="lw-actions">
          <button type="button" class="lw-act-btn lw-btn-vision" data-lw="btn-vision" aria-label="Toggle Spirit Vision">
            <span class="lw-act-icon">👁</span>
            <span class="lw-act-lbl">Vision</span>
          </button>
          <button type="button" class="lw-act-btn lw-btn-dash" data-lw="btn-dash" aria-label="Blink Dash">
            <div class="lw-cd-mask" data-lw="cd-dash"></div>
            <span class="lw-act-icon">✦</span>
            <span class="lw-act-lbl" data-lw="dash-lbl">Dash</span>
          </button>
          <button type="button" class="lw-act-btn lw-btn-spell" data-lw="btn-spell" aria-label="Cast Spell">
            <div class="lw-cd-mask" data-lw="cd-spell"></div>
            <span class="lw-act-icon">⚡</span>
            <span class="lw-act-lbl" data-lw="spell-lbl">Cast</span>
          </button>
        </div>

        <!-- Portal & Tarot Gathering Flashes -->
        <div class="lw-portal-flash" data-lw="portal-flash"></div>
        <div class="lw-gathering-flash" data-lw="gathering-flash"></div>

        <!-- Scrollable Slide-Up Dialogue / Map Modal -->
        <div class="lw-overlay-backdrop" data-lw="overlay">
          <div class="world-overlay-card" data-lw="modal-card"></div>
        </div>
      </div>
    `;

    rootEl = container.querySelector(".lw-root");
    canvas = container.querySelector(".lw-canvas");
    ctx = canvas.getContext("2d");
    miniCanvas = container.querySelector(".lw-minimap-canvas");
    miniCtx = miniCanvas.getContext("2d");

    const q = sel => container.querySelector(`[data-lw="${sel}"]`);
    ui = {
      zoneName: q("zone-name"),
      seqBadge: q("seq-badge"),
      coins: q("coins"),
      hpFill: q("hp-fill"),
      sanFill: q("san-fill"),
      questPill: q("quest-pill"),
      questIcon: q("quest-icon"),
      questText: q("quest-text"),
      minimapBtn: q("minimap-btn"),
      bossBar: q("boss-bar"),
      bossName: q("boss-name"),
      bossHpTxt: q("boss-hp-txt"),
      bossFill: q("boss-fill"),
      titleCard: q("title-card"),
      titleKicker: q("title-kicker"),
      titleMain: q("title-main"),
      titleSub: q("title-sub"),
      joystick: q("joystick"),
      joystickKnob: q("joy-knob"),
      interactPill: q("interact-pill"),
      interactKey: q("interact-key"),
      interactLbl: q("interact-lbl"),
      btnSpell: q("btn-spell"),
      btnSpellLbl: q("spell-lbl"),
      btnDash: q("btn-dash"),
      btnDashLbl: q("dash-lbl"),
      btnVision: q("btn-vision"),
      cdDash: q("cd-dash"),
      cdSpell: q("cd-spell"),
      portalFlash: q("portal-flash"),
      gatheringFlash: q("gathering-flash"),
      overlay: q("overlay"),
      modalCard: q("modal-card")
    };
    lastHudKey = "";
    lastVitalsKey = "";

    // Event listeners
    canvas.addEventListener("pointerdown", onArenaPointerDown);
    canvas.addEventListener("pointermove", onArenaPointerMove);
    canvas.addEventListener("pointerup", onArenaPointerUp);
    canvas.addEventListener("pointercancel", onArenaPointerUp);

    ui.btnSpell.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); castSpell(); });
    ui.btnDash.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); triggerDash(); });
    ui.btnVision.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); toggleSpiritVision(); });
    ui.interactPill.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); doInteract(); });
    ui.minimapBtn.addEventListener("click", e => { e.stopPropagation(); openWorldMapModal(); });
    ui.questPill.addEventListener("click", e => {
      e.stopPropagation();
      questExpanded = !questExpanded;
      ui.questPill.classList.toggle("expanded", questExpanded);
    });
    ui.overlay.addEventListener("click", e => {
      if (e.target === ui.overlay) closeModal();
    });

    if (!mounted) {
      window.addEventListener("resize", handleResize);
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("keyup", handleKeyUp);
      if (typeof document !== "undefined" && document.addEventListener) {
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            if (running) {
              stopLoop();
              pausedByVisibility = true;
            }
          } else if (pausedByVisibility) {
            pausedByVisibility = false;
            startLoop();
          }
        });
      }
      mounted = true;
    }

    handleResize();
    const zone = getCurrentZone();
    clampPlayerToZone(zone);
    camX = state.x;
    camY = state.y;
    populateZoneEnemies();
    initWeather(zone);
    audio("setMood", zone.mood || zone.id);
    updateHud();
    renderMinimap();
    showTitleCard(zone);
    startLoop();
  }

  function pause() {
    stopLoop();
    joyPointerId = null;
    joyVecX = 0;
    joyVecY = 0;
    if (ui.joystick) ui.joystick.classList.remove("active");
    saveState();
  }

  function resume() {
    if (!rootEl) return;
    handleResize();
    updateHud();
    const zone = getCurrentZone();
    audio("setMood", zone.mood || zone.id);
    startLoop();
  }

  function setBoundPathway(pathwayId, seq) {
    if (pathwayId) boundPathwayId = pathwayId;
    if (typeof seq === "number" && isFinite(seq)) boundSeq = seq;
    updateHud();
  }

  function getState() {
    return {
      zone: state.zone,
      x: Math.round(state.x),
      y: Math.round(state.y),
      hp: Math.round(state.hp),
      maxHp: state.maxHp,
      sanity: Math.round(state.sanity),
      spiritVision: state.spiritVision,
      quests: JSON.parse(JSON.stringify(state.quests)),
      collectedRelics: state.collectedRelics.slice(),
      defeatedEnemies: state.defeatedEnemies.slice(),
      chairsAwakened: state.chairsAwakened.slice(),
      coins: state.coins
    };
  }

  window.LOTM_WORLD = {
    mount,
    pause,
    resume,
    travelTo,
    setBoundPathway,
    getState,
    openMap: openWorldMapModal,
    toggleSpiritVision
  };
})();
