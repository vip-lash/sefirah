/**
 * LOTM Grimoire — High-craft 60fps Canvas 2D Magical VFX Engine (Pixel-Optimized)
 * Exposes `window.LOTM_FX` with full lifecycle pause/resume, DPR capped at 1.5,
 * zero-allocation object pools & ring-buffer trails, cached glow/fog sprites,
 * and automatic pausing when hidden, invisible, or in `body.world-active`.
 */
(function (global) {
  'use strict';

  var MAX_DPR = 1.5;
  var MAX_SPARKS = 120;
  var MAX_AMBIENT_EMBERS = 32;
  var MAX_TRAIL_POINTS = 48;
  var MAX_SHOCKWAVES = 8;
  var MAX_LIGHTNING = 4;
  var MAX_RUNES = 18;
  var MAX_FLASHES = 3;
  var MAX_WISPS = 3;
  var MAX_SPRITE_CACHE = 24;
  var TWO_PI = Math.PI * 2;

  var DEFAULT_GOLD = '#f5dda2';
  var DEFAULT_BOLT = '#b8e0ff';
  var DEFAULT_FLASH = 'rgba(245,221,162,0.22)';
  var WHITE_GOLD = '#fffbeb';
  var WHITE_PURE = '#ffffff';

  function rgbCss(rgb) {
    return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';
  }

  var MOODS = {
    sanctum: {
      name: 'sanctum',
      fogColor: [204, 198, 222],
      fogAlpha: 0.068,
      emberPrimary: [245, 221, 162],
      emberSecondary: [217, 178, 99],
      emberAccent: [224, 86, 102],
      accentChance: 0.22,
      emberTarget: 26,
      emberSpeed: 1.0,
      astroColor: [217, 178, 99],
      astroAccent: [238, 92, 104],
      astroOpacity: 0.14,
      astroSpeed: 1.0
    },
    pathways: {
      name: 'pathways',
      fogColor: [188, 184, 218],
      fogAlpha: 0.062,
      emberPrimary: [248, 224, 168],
      emberSecondary: [194, 152, 232],
      emberAccent: [230, 182, 92],
      accentChance: 0.28,
      emberTarget: 28,
      emberSpeed: 0.92,
      astroColor: [224, 188, 112],
      astroAccent: [168, 134, 216],
      astroOpacity: 0.18,
      astroSpeed: 1.15
    },
    chronicle: {
      name: 'chronicle',
      fogColor: [182, 174, 198],
      fogAlpha: 0.056,
      emberPrimary: [232, 206, 156],
      emberSecondary: [166, 174, 212],
      emberAccent: [196, 128, 108],
      accentChance: 0.18,
      emberTarget: 22,
      emberSpeed: 0.72,
      astroColor: [196, 170, 124],
      astroAccent: [142, 154, 198],
      astroOpacity: 0.11,
      astroSpeed: 0.65
    },
    divination: {
      name: 'divination',
      fogColor: [200, 196, 234],
      fogAlpha: 0.08,
      emberPrimary: [234, 224, 255],
      emberSecondary: [245, 221, 162],
      emberAccent: [168, 140, 236],
      accentChance: 0.36,
      emberTarget: 30,
      emberSpeed: 0.85,
      astroColor: [212, 192, 245],
      astroAccent: [245, 221, 162],
      astroOpacity: 0.24,
      astroSpeed: 1.35
    },
    sefirot: {
      name: 'sefirot',
      fogColor: [176, 208, 238],
      fogAlpha: 0.085,
      emberPrimary: [198, 228, 255],
      emberSecondary: [236, 246, 255],
      emberAccent: [122, 184, 248],
      accentChance: 0.38,
      emberTarget: 30,
      emberSpeed: 1.05,
      astroColor: [176, 218, 255],
      astroAccent: [245, 221, 162],
      astroOpacity: 0.27,
      astroSpeed: 1.45
    },
    battle: {
      name: 'battle',
      fogColor: [172, 118, 134],
      fogAlpha: 0.082,
      emberPrimary: [255, 118, 108],
      emberSecondary: [245, 186, 112],
      emberAccent: [224, 48, 72],
      accentChance: 0.56,
      emberTarget: 32,
      emberSpeed: 1.75,
      astroColor: [238, 86, 102],
      astroAccent: [245, 204, 128],
      astroOpacity: 0.20,
      astroSpeed: 2.1
    }
  };

  // Precompute CSS strings for every mood once (zero string allocations per frame)
  var MOOD_KEYS = ['sanctum', 'pathways', 'chronicle', 'divination', 'sefirot', 'battle'];
  for (var mk = 0; mk < MOOD_KEYS.length; mk++) {
    var md = MOODS[MOOD_KEYS[mk]];
    md.astroColorCss = rgbCss(md.astroColor);
    md.astroAccentCss = rgbCss(md.astroAccent);
  }

  // Pre-allocate object pools to eliminate GC stutters on mobile WebView
  function createSparkSlot() {
    return {
      x: 0, y: 0, vx: 0, vy: 0, r: 1.5, life: 0, maxLife: 0.5,
      sprite: null, gravity: 0, drag: 0.94, curl: 0, phase: 0, glint: false
    };
  }

  function createTrailSlot() {
    return {
      x: 0, y: 0, css: DEFAULT_GOLD, sprite: null,
      age: 0, maxAge: 0.48, strokeId: 0, breakBefore: true
    };
  }

  function createShockwaveSlot() {
    return {
      x: 0, y: 0, startR: 4, maxR: 120, age: 0, dur: 0.5,
      css: DEFAULT_GOLD, coreCss: WHITE_GOLD,
      intensity: 1, doubleRing: true, rotDir: 1
    };
  }

  function createRuneSlot() {
    return {
      x: 0, y: 0, vx: 0, vy: 0, radius: 10, rot: 0, vRot: 0,
      glyphId: 0, css: DEFAULT_GOLD, coreCss: WHITE_GOLD,
      life: 0, maxLife: 1.2, phase: 0
    };
  }

  function createFlashSlot() {
    return { css: DEFAULT_GOLD, a: 0.22, age: 0, dur: 0.26 };
  }

  function createBoltSlot() {
    return {
      x1: 0, y1: 0, x2: 0, y2: 0, amp: 20, css: DEFAULT_BOLT,
      age: 0, dur: 0.22, jitterTimer: 0, segments: []
    };
  }

  function fillPool(size, factory) {
    var arr = new Array(size);
    for (var i = 0; i < size; i++) arr[i] = factory();
    return arr;
  }

  var state = {
    canvas: null,
    ctx: null,
    W: 0,
    H: 0,
    dpr: 1,
    rafId: 0,
    initialized: false,
    manualPaused: false,
    envPaused: false,
    listenersBound: false,
    bodyObserver: null,
    lastFrameMs: 0,
    time: 0,
    swipeMomentum: 0,
    moodName: 'sanctum',
    mood: MOODS.sanctum,
    moodFogAlpha: MOODS.sanctum.fogAlpha,
    moodAstroOpacity: MOODS.sanctum.astroOpacity,
    moodEmberSpeed: MOODS.sanctum.emberSpeed,
    moodAstroSpeed: MOODS.sanctum.astroSpeed,
    astroAngle: 0,
    // Fixed-size pools + active counters
    wisps: [],
    embers: fillPool(MAX_AMBIENT_EMBERS, function () {
      return {
        x: 0, y: 0, r: 1.5, vx: 0, vy: -18, alpha: 0.5,
        phase: 0, twinkleSpeed: 2, driftFreq: 0.8, driftAmp: 12,
        kind: 0, depth: 1
      };
    }),
    emberCount: 0,
    sparks: fillPool(MAX_SPARKS, createSparkSlot),
    sparkCount: 0,
    trails: fillPool(MAX_TRAIL_POINTS, createTrailSlot),
    trailHead: 0,
    trailCount: 0,
    shockwaves: fillPool(MAX_SHOCKWAVES, createShockwaveSlot),
    shockwaveCount: 0,
    runes: fillPool(MAX_RUNES, createRuneSlot),
    runeCount: 0,
    flashes: fillPool(MAX_FLASHES, createFlashSlot),
    flashCount: 0,
    bolts: fillPool(MAX_LIGHTNING, createBoltSlot),
    boltCount: 0,
    // Pointer trail tracking (numeric stroke IDs avoid string concat)
    pointerMap: Object.create(null),
    nextStrokeId: 1,
    progStrokeId: 0,
    lastProgTrailX: 0,
    lastProgTrailY: 0,
    lastProgTrailTime: -999,
    // Screen shake state
    shake: {
      intensity: 0,
      startMs: 0,
      durMs: 0,
      rafId: 0,
      el: null
    },
    // Separate caches so mood fog sprites never evict glow sprites
    glowCache: Object.create(null),
    glowKeys: [],
    fogCache: Object.create(null),
    reducedMotion: false,
    goldColor: null,
    whiteSprite: null
  };

  // ---------- Utility helpers ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function parseColor(input, fallback) {
    var s = typeof input === 'string' && input.trim() ? input.trim() : (fallback || DEFAULT_GOLD);
    var r = 245, g = 221, b = 162, a = 1;
    if (s.charAt(0) === '#') {
      var hex = s.slice(1);
      if (hex.length === 3) {
        r = parseInt(hex.charAt(0) + hex.charAt(0), 16) || 245;
        g = parseInt(hex.charAt(1) + hex.charAt(1), 16) || 221;
        b = parseInt(hex.charAt(2) + hex.charAt(2), 16) || 162;
      } else if (hex.length >= 6) {
        r = parseInt(hex.slice(0, 2), 16) || 245;
        g = parseInt(hex.slice(2, 4), 16) || 221;
        b = parseInt(hex.slice(4, 6), 16) || 162;
        if (hex.length === 8) a = clamp(parseInt(hex.slice(6, 8), 16) / 255, 0, 1);
      }
      return { r: r, g: g, b: b, a: a, css: 'rgb(' + r + ',' + g + ',' + b + ')' };
    }
    var m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (m) {
      r = clamp(Math.round(parseFloat(m[1])), 0, 255);
      g = clamp(Math.round(parseFloat(m[2])), 0, 255);
      b = clamp(Math.round(parseFloat(m[3])), 0, 255);
      a = m[4] !== undefined ? clamp(parseFloat(m[4]), 0, 1) : 1;
    }
    return { r: r, g: g, b: b, a: a, css: 'rgb(' + r + ',' + g + ',' + b + ')' };
  }

  // ---------- Cached offscreen sprites (zero per-frame createRadialGradient) ----------
  function getGlowSprite(r, g, b) {
    var qr = clamp(Math.round(r / 16) * 16, 0, 255);
    var qg = clamp(Math.round(g / 16) * 16, 0, 255);
    var qb = clamp(Math.round(b / 16) * 16, 0, 255);
    var key = qr + ',' + qg + ',' + qb;
    var cached = state.glowCache[key];
    if (cached) return cached;
    if (typeof document === 'undefined') return null;

    if (state.glowKeys.length >= MAX_SPRITE_CACHE) {
      var oldest = state.glowKeys.shift();
      delete state.glowCache[oldest];
    }

    var size = 48;
    var half = size * 0.5;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    if (octx) {
      var grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(255,252,242,1)');
      grad.addColorStop(0.24, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.86)');
      grad.addColorStop(0.56, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.22)');
      grad.addColorStop(1, 'rgba(' + qr + ',' + qg + ',' + qb + ',0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }

    state.glowCache[key] = off;
    state.glowKeys.push(key);
    return off;
  }

  function getFogSpriteForMood(moodObj) {
    var key = moodObj.name;
    var cached = state.fogCache[key];
    if (cached) return cached;
    if (typeof document === 'undefined') return null;

    var rgb = moodObj.fogColor;
    var size = 96;
    var half = size * 0.5;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    if (octx) {
      var grad = octx.createRadialGradient(half, half, 3, half, half, half);
      grad.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.92)');
      grad.addColorStop(0.45, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.4)');
      grad.addColorStop(0.78, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.1)');
      grad.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }
    state.fogCache[key] = off;
    return off;
  }

  // ---------- Environment pause detection ----------
  function isEnvHidden() {
    if (typeof document === 'undefined') return true;
    if (document.hidden) return true;
    var body = document.body;
    if (body && body.classList && body.classList.contains('world-active')) return true;
    var cv = state.canvas;
    if (!cv) return true;
    if (cv.style && (cv.style.display === 'none' || cv.style.opacity === '0')) return true;
    if (global.getComputedStyle) {
      try {
        var cs = global.getComputedStyle(cv);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) {
          return true;
        }
      } catch (_err) {
        // ignore
      }
    }
    return false;
  }

  function stopLoop() {
    if (state.rafId && global.cancelAnimationFrame) {
      global.cancelAnimationFrame(state.rafId);
    }
    state.rafId = 0;
  }

  function ensureLoopRunning() {
    if (!state.initialized || !state.ctx || state.manualPaused || state.envPaused) return;
    if (!state.rafId && global.requestAnimationFrame) {
      state.lastFrameMs = 0;
      state.rafId = global.requestAnimationFrame(tick);
    }
  }

  function syncVisibilityState() {
    var hidden = isEnvHidden();
    state.envPaused = hidden;
    if (hidden) {
      stopLoop();
    } else {
      resize();
      ensureLoopRunning();
    }
  }

  // ---------- Seeding ambient layers ----------
  function resetAmbientEmber(e, randomY) {
    var w = state.W || 412;
    var h = state.H || 915;
    var roll = Math.random();
    e.x = Math.random() * w;
    e.y = randomY ? Math.random() * h : h + 10 + Math.random() * 36;
    e.r = 1.0 + Math.random() * 2.2;
    e.vx = (Math.random() - 0.5) * 14;
    e.vy = -(10 + Math.random() * 24);
    e.alpha = 0.25 + Math.random() * 0.55;
    e.phase = Math.random() * TWO_PI;
    e.twinkleSpeed = 1.6 + Math.random() * 2.4;
    e.driftFreq = 0.6 + Math.random() * 1.0;
    e.driftAmp = 7 + Math.random() * 14;
    e.kind = roll < state.mood.accentChance ? 2 : (roll < 0.68 ? 0 : 1);
    e.depth = 0.55 + Math.random() * 0.85;
  }

  function seedAmbience() {
    var w = state.W || 412;
    var h = state.H || 915;
    state.wisps.length = 0;
    for (var i = 0; i < MAX_WISPS; i++) {
      state.wisps.push({
        x: ((i + 0.5) / MAX_WISPS) * w,
        y: h * (0.2 + i * 0.3) + (Math.random() - 0.5) * 40,
        rx: 200 + Math.random() * 140,
        ry: 85 + Math.random() * 55,
        vx: (i % 2 === 0 ? 1 : -1) * (6 + Math.random() * 8),
        bobPhase: Math.random() * TWO_PI,
        bobAmp: 10 + Math.random() * 14,
        alphaScale: 0.72 + Math.random() * 0.4,
        depth: 0.55 + i * 0.28
      });
    }
    state.emberCount = Math.min(state.mood.emberTarget, MAX_AMBIENT_EMBERS);
    for (var j = 0; j < MAX_AMBIENT_EMBERS; j++) {
      resetAmbientEmber(state.embers[j], true);
    }
  }

  // ---------- Zero-allocation pool writers ----------
  function spawnSpark(x, y, vx, vy, r, maxLife, sprite, gravity, drag, curl, glint) {
    var slot;
    if (state.sparkCount < MAX_SPARKS) {
      slot = state.sparks[state.sparkCount++];
    } else {
      // Reuse random slot when capped (avoids O(n) shift and GC)
      slot = state.sparks[(Math.random() * MAX_SPARKS) | 0];
    }
    slot.x = x;
    slot.y = y;
    slot.vx = vx;
    slot.vy = vy;
    slot.r = r;
    slot.life = 0;
    slot.maxLife = maxLife;
    slot.sprite = sprite;
    slot.gravity = gravity;
    slot.drag = drag;
    slot.curl = curl;
    slot.phase = Math.random() * TWO_PI;
    slot.glint = glint;
  }

  function pushTrailPoint(x, y, css, sprite, strokeId, isBreak) {
    var idx;
    if (state.trailCount < MAX_TRAIL_POINTS) {
      idx = (state.trailHead + state.trailCount) % MAX_TRAIL_POINTS;
      state.trailCount++;
    } else {
      idx = state.trailHead;
      state.trailHead = (state.trailHead + 1) % MAX_TRAIL_POINTS;
    }
    var slot = state.trails[idx];
    slot.x = x;
    slot.y = y;
    slot.css = css;
    slot.sprite = sprite;
    slot.age = 0;
    slot.maxAge = 0.46;
    slot.strokeId = strokeId;
    slot.breakBefore = !!isBreak;
  }

  function shedTrailSparks(x, y, vx, vy, sprite, count) {
    var ws = state.whiteSprite || sprite;
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * TWO_PI;
      var spd = 18 + Math.random() * 64;
      spawnSpark(
        x + (Math.random() - 0.5) * 6,
        y + (Math.random() - 0.5) * 6,
        Math.cos(ang) * spd - vx * 0.12,
        Math.sin(ang) * spd - vy * 0.12 - 14,
        1.1 + Math.random() * 1.9,
        0.32 + Math.random() * 0.36,
        Math.random() < 0.32 ? ws : sprite,
        26,
        0.94,
        (Math.random() - 0.5) * 1.8,
        Math.random() < 0.25
      );
    }
  }

  // ---------- Resize ----------
  function resize() {
    if (!state.canvas || !state.ctx || typeof window === 'undefined') return;
    var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    var w = window.innerWidth || 412;
    var h = window.innerHeight || 915;
    if (w === state.W && h === state.H && dpr === state.dpr) return;
    state.W = w;
    state.H = h;
    state.dpr = dpr;
    state.canvas.width = Math.round(w * dpr);
    state.canvas.height = Math.round(h * dpr);
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- Lightning geometry ----------
  function buildBoltSegments(x1, y1, x2, y2, jitterAmp, depth, out) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy);
    var steps = clamp(Math.round(len / 34), 6, 12);
    var nx = len > 0.001 ? -dy / len : 0;
    var ny = len > 0.001 ? dx / len : 1;

    var pts = new Array(steps + 1);
    pts[0] = { x: x1, y: y1 };
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      var offset = (Math.random() * 2 - 1) * jitterAmp * Math.sin(t * Math.PI);
      pts[i] = { x: x1 + dx * t + nx * offset, y: y1 + dy * t + ny * offset };
    }
    pts[steps] = { x: x2, y: y2 };
    out.push({ pts: pts, width: depth === 0 ? 1 : 0.55 });

    if (depth === 0 && pts.length > 5) {
      var idx = Math.floor(pts.length * (0.32 + Math.random() * 0.36));
      var p = pts[idx];
      var baseAng = Math.atan2(dy, dx);
      var forkAng = baseAng + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.45);
      var forkLen = len * (0.22 + Math.random() * 0.2);
      buildBoltSegments(
        p.x, p.y,
        p.x + Math.cos(forkAng) * forkLen,
        p.y + Math.sin(forkAng) * forkLen,
        jitterAmp * 0.55,
        1,
        out
      );
    }
  }

  // ---------- Occult / Hermes procedural vector glyphs ----------
  function drawRuneGlyph(ctx, glyphId, r) {
    ctx.beginPath();
    switch (glyphId) {
      case 0: // Fool's Eye
        ctx.moveTo(-r, 0);
        ctx.quadraticCurveTo(0, -r * 0.78, r, 0);
        ctx.quadraticCurveTo(0, r * 0.78, -r, 0);
        ctx.moveTo(r * 0.34, 0);
        ctx.arc(0, 0, r * 0.34, 0, TWO_PI);
        ctx.moveTo(0, -r * 0.92);
        ctx.lineTo(0, -r * 0.55);
        ctx.moveTo(0, r * 0.55);
        ctx.lineTo(0, r * 0.92);
        break;
      case 1: // Sacred Triangle
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.88, r * 0.68);
        ctx.lineTo(-r * 0.88, r * 0.68);
        ctx.closePath();
        ctx.moveTo(-r * 0.52, r * 0.05);
        ctx.lineTo(r * 0.52, r * 0.05);
        break;
      case 2: // Evernight Crescent
        ctx.arc(0, 0, r * 0.72, -Math.PI * 0.68, Math.PI * 0.68, false);
        ctx.quadraticCurveTo(-r * 0.1, 0, Math.cos(-Math.PI * 0.68) * r * 0.72, Math.sin(-Math.PI * 0.68) * r * 0.72);
        ctx.moveTo(-r * 0.25, -r * 0.15);
        ctx.lineTo(-r * 0.25, r * 0.15);
        ctx.moveTo(-r * 0.4, 0);
        ctx.lineTo(-r * 0.1, 0);
        break;
      case 3: // Door of Stars keyhole
        ctx.arc(0, -r * 0.32, r * 0.38, 0, TWO_PI);
        ctx.moveTo(-r * 0.22, -r * 0.02);
        ctx.lineTo(-r * 0.48, r * 0.9);
        ctx.lineTo(r * 0.48, r * 0.9);
        ctx.lineTo(r * 0.22, -r * 0.02);
        break;
      case 4: // 4-point star
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.26, -r * 0.26);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.26, r * 0.26);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.26, r * 0.26);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.26, -r * 0.26);
        ctx.closePath();
        break;
      case 5: // Storm Trident
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(0, r * 0.95);
        ctx.moveTo(-r * 0.56, -r * 0.58);
        ctx.quadraticCurveTo(-r * 0.56, r * 0.08, 0, r * 0.08);
        ctx.quadraticCurveTo(r * 0.56, r * 0.08, r * 0.56, -r * 0.58);
        break;
      case 6: // Hexagram
        ctx.moveTo(0, -r * 0.92);
        ctx.lineTo(r * 0.8, r * 0.46);
        ctx.lineTo(-r * 0.8, r * 0.46);
        ctx.closePath();
        ctx.moveTo(0, r * 0.92);
        ctx.lineTo(r * 0.8, -r * 0.46);
        ctx.lineTo(-r * 0.8, -r * 0.46);
        ctx.closePath();
        break;
      default: // Monocle sigil
        ctx.arc(0, 0, r * 0.62, 0, TWO_PI);
        ctx.moveTo(r * 0.62, 0);
        ctx.lineTo(r * 0.96, r * 0.82);
        ctx.moveTo(-r * 0.95, 0);
        ctx.lineTo(-r * 0.62, 0);
        break;
    }
    ctx.stroke();
  }

  // ---------- Rendering passes ----------
  function drawAstrolabe(ctx, dt) {
    var opBase = state.moodAstroOpacity;
    if (opBase <= 0.005) return;
    var m = state.mood;
    var W = state.W;
    var H = state.H;
    var cx = W * 0.5 + clamp(state.swipeMomentum * 0.08, -24, 24);
    var cy = H * 0.42;
    var baseR = Math.min(W, H) * 0.42;

    if (!state.reducedMotion) {
      state.astroAngle += dt * 0.055 * state.moodAstroSpeed;
    }
    var op = opBase * (0.9 + 0.1 * Math.sin(state.time * 0.9));

    ctx.save();
    ctx.translate(cx, cy);

    ctx.rotate(state.astroAngle);
    ctx.strokeStyle = m.astroColorCss;
    ctx.lineWidth = 1;
    ctx.globalAlpha = op * 0.82;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);

    // 12 dial ticks
    ctx.globalAlpha = op * 0.55;
    ctx.beginPath();
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * TWO_PI;
      var inner = i % 3 === 0 ? baseR * 0.85 : baseR * 0.92;
      ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      ctx.lineTo(Math.cos(ang) * (baseR * 0.98), Math.sin(ang) * (baseR * 0.98));
    }
    ctx.stroke();

    // Counter-rotating inner ring + inscribed hexagram
    ctx.rotate(-state.astroAngle * 1.62);
    var rIn = baseR * 0.7;
    ctx.strokeStyle = m.astroAccentCss;
    ctx.globalAlpha = op * 0.5;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, rIn, 0, TWO_PI);
    ctx.stroke();

    ctx.strokeStyle = m.astroColorCss;
    ctx.globalAlpha = op * 0.34;
    ctx.beginPath();
    for (var t = 0; t < 2; t++) {
      var startAng = t * Math.PI - Math.PI * 0.5;
      for (var k = 0; k < 3; k++) {
        var ka = startAng + k * (TWO_PI / 3);
        var vx = Math.cos(ka) * rIn;
        var vy = Math.sin(ka) * rIn;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
    }
    ctx.stroke();

    ctx.restore();
  }

  function drawFog(ctx, dt) {
    var fogSprite = getFogSpriteForMood(state.mood);
    if (!fogSprite) return;
    var W = state.W;
    var mom = state.swipeMomentum;
    var baseAlpha = state.moodFogAlpha;
    var time = state.time;

    for (var i = 0; i < state.wisps.length; i++) {
      var w = state.wisps[i];
      w.x += (w.vx + mom * 0.65 * w.depth) * dt;
      var pad = w.rx * 1.1;
      if (w.x < -pad) w.x = W + pad;
      else if (w.x > W + pad) w.x = -pad;

      var yOff = Math.sin(time * 0.28 + w.bobPhase) * w.bobAmp;
      ctx.globalAlpha = clamp(baseAlpha * w.alphaScale, 0, 0.2);
      ctx.drawImage(fogSprite, w.x - w.rx, w.y + yOff - w.ry, w.rx * 2, w.ry * 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawEmbers(ctx, dt) {
    var m = state.mood;
    var W = state.W;
    var target = Math.min(m.emberTarget, MAX_AMBIENT_EMBERS);
    if (state.emberCount < target) state.emberCount = target;
    else if (state.emberCount > target) state.emberCount = target;

    var s0 = getGlowSprite(m.emberPrimary[0], m.emberPrimary[1], m.emberPrimary[2]);
    var s1 = getGlowSprite(m.emberSecondary[0], m.emberSecondary[1], m.emberSecondary[2]);
    var s2 = getGlowSprite(m.emberAccent[0], m.emberAccent[1], m.emberAccent[2]);
    if (!s0) return;

    var mom = state.swipeMomentum;
    var spd = state.moodEmberSpeed;
    var time = state.time;
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < state.emberCount; i++) {
      var e = state.embers[i];
      var sway = Math.sin(time * e.driftFreq + e.phase) * e.driftAmp;
      e.x += (e.vx + sway * 0.55 + mom * 0.9 * e.depth) * dt;
      e.y += e.vy * spd * dt;

      if (e.x < -20) e.x = W + 16;
      else if (e.x > W + 20) e.x = -16;
      if (e.y < -24) {
        resetAmbientEmber(e, false);
        continue;
      }

      var twinkle = 0.52 + 0.48 * Math.sin(time * e.twinkleSpeed + e.phase);
      var sprite = e.kind === 2 ? s2 : (e.kind === 0 ? s0 : s1);
      var size = e.r * 7;
      ctx.globalAlpha = clamp(e.alpha * twinkle, 0, 0.92);
      ctx.drawImage(sprite, e.x - size * 0.5, e.y - size * 0.5, size, size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawShockwaves(ctx, dt) {
    if (state.shockwaveCount === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = state.shockwaveCount - 1; i >= 0; i--) {
      var sw = state.shockwaves[i];
      sw.age += dt;
      var t = sw.age / sw.dur;
      if (t >= 1) {
        var last = --state.shockwaveCount;
        if (i !== last) {
          var tmp = state.shockwaves[i];
          state.shockwaves[i] = state.shockwaves[last];
          state.shockwaves[last] = tmp;
        }
        continue;
      }

      var inv = 1 - t;
      var ease = 1 - inv * inv * inv;
      var fade = Math.pow(inv, 1.45) * sw.intensity;
      var outerR = sw.startR + (sw.maxR - sw.startR) * ease;
      var innerR = sw.startR + (sw.maxR * 0.72 - sw.startR) * (ease * 1.1 > 1 ? 1 : ease * 1.1);

      // Wide outer glow
      ctx.strokeStyle = sw.css;
      ctx.globalAlpha = fade * 0.34;
      ctx.lineWidth = (sw.doubleRing ? 7.5 : 4.5) * (1 - t * 0.65);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, outerR, 0, TWO_PI);
      ctx.stroke();

      // Bright crest
      ctx.strokeStyle = sw.coreCss;
      ctx.globalAlpha = fade * 0.88;
      ctx.lineWidth = (sw.doubleRing ? 2 : 1.3) * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, outerR, 0, TWO_PI);
      ctx.stroke();

      if (sw.doubleRing && innerR > 6) {
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.rotate(sw.rotDir * t * 1.4);
        ctx.strokeStyle = sw.css;
        ctx.globalAlpha = fade * 0.65;
        ctx.lineWidth = 1.3 * (1 - t * 0.45);
        ctx.setLineDash([6, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, TWO_PI);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawTrails(ctx, dt) {
    if (state.trailCount === 0) return;

    // Age points and drop expired ones from the ring buffer head
    var i;
    for (i = 0; i < state.trailCount; i++) {
      var idx = (state.trailHead + i) % MAX_TRAIL_POINTS;
      state.trails[idx].age += dt;
    }
    while (state.trailCount > 0 && state.trails[state.trailHead].age >= state.trails[state.trailHead].maxAge) {
      state.trailHead = (state.trailHead + 1) % MAX_TRAIL_POINTS;
      state.trailCount--;
    }
    if (state.trailCount < 2) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (i = 1; i < state.trailCount; i++) {
      var p0 = state.trails[(state.trailHead + i - 1) % MAX_TRAIL_POINTS];
      var p1 = state.trails[(state.trailHead + i) % MAX_TRAIL_POINTS];
      if (p1.breakBefore || p1.strokeId !== p0.strokeId) continue;

      var life = 1 - p1.age / p1.maxAge;
      if (life <= 0) continue;

      var alpha = life * life;
      var hasPrev = false;
      var pm = null;
      if (i >= 2 && !p0.breakBefore) {
        pm = state.trails[(state.trailHead + i - 2) % MAX_TRAIL_POINTS];
        hasPrev = pm.strokeId === p0.strokeId;
      }
      var sx = hasPrev ? (pm.x + p0.x) * 0.5 : p0.x;
      var sy = hasPrev ? (pm.y + p0.y) * 0.5 : p0.y;
      var ex = (p0.x + p1.x) * 0.5;
      var ey = (p0.y + p1.y) * 0.5;

      // Soft outer aura
      ctx.strokeStyle = p1.css;
      ctx.globalAlpha = alpha * 0.28;
      ctx.lineWidth = 11 * life + 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(p0.x, p0.y, ex, ey);
      ctx.stroke();

      // Luminous ribbon body
      ctx.globalAlpha = alpha * 0.72;
      ctx.lineWidth = 4 * life + 0.6;
      ctx.stroke();

      // White-gold core filament
      ctx.strokeStyle = WHITE_GOLD;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 1.5 * life + 0.3;
      ctx.stroke();
    }

    var last = state.trails[(state.trailHead + state.trailCount - 1) % MAX_TRAIL_POINTS];
    if (last && last.age < 0.14 && last.sprite) {
      var tipLife = 1 - last.age / 0.14;
      var tipSize = 24 * tipLife;
      ctx.globalAlpha = tipLife * 0.82;
      ctx.drawImage(last.sprite, last.x - tipSize * 0.5, last.y - tipSize * 0.5, tipSize, tipSize);
    }

    ctx.restore();
  }

  function drawSparks(ctx, dt) {
    if (state.sparkCount === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = WHITE_GOLD;
    ctx.lineWidth = 0.9;

    var time = state.time;
    var dt60 = dt * 60;

    for (var i = state.sparkCount - 1; i >= 0; i--) {
      var p = state.sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        var last = --state.sparkCount;
        if (i !== last) {
          var tmp = state.sparks[i];
          state.sparks[i] = state.sparks[last];
          state.sparks[last] = tmp;
        }
        continue;
      }

      if (p.curl) {
        var cv = p.curl * dt;
        var nvx = p.vx - p.vy * cv;
        p.vy = p.vy + p.vx * cv;
        p.vx = nvx;
      }

      var damp = Math.pow(p.drag, dt60);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      var t = p.life / p.maxLife;
      var fade = (1 - t) * (1 - t);
      var twinkle = 0.65 + 0.35 * Math.sin(time * 16 + p.phase);
      var alpha = clamp(fade * twinkle, 0, 1);

      if (p.sprite) {
        var size = p.r * (6 - t * 2.2);
        ctx.globalAlpha = alpha;
        ctx.drawImage(p.sprite, p.x - size * 0.5, p.y - size * 0.5, size, size);
      }

      if (p.glint && alpha > 0.28) {
        var gLen = p.r * (2.5 + twinkle * 1.6);
        ctx.globalAlpha = alpha * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x - gLen, p.y);
        ctx.lineTo(p.x + gLen, p.y);
        ctx.moveTo(p.x, p.y - gLen);
        ctx.lineTo(p.x, p.y + gLen);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawRunes(ctx, dt) {
    if (state.runeCount === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var time = state.time;

    for (var i = state.runeCount - 1; i >= 0; i--) {
      var rn = state.runes[i];
      rn.life += dt;
      if (rn.life >= rn.maxLife) {
        var last = --state.runeCount;
        if (i !== last) {
          var tmp = state.runes[i];
          state.runes[i] = state.runes[last];
          state.runes[last] = tmp;
        }
        continue;
      }

      var t = rn.life / rn.maxLife;
      rn.x += (rn.vx + Math.sin(time * 2.2 + rn.phase) * 10) * dt;
      rn.y += rn.vy * dt;
      rn.rot += rn.vRot * dt;

      var alpha = t < 0.16 ? (t / 0.16) : Math.pow(1 - (t - 0.16) / 0.84, 1.35);
      var scale = 0.72 + t * 0.4;

      ctx.save();
      ctx.translate(rn.x, rn.y);
      ctx.rotate(rn.rot);
      ctx.scale(scale, scale);

      ctx.strokeStyle = rn.css;
      ctx.globalAlpha = alpha * 0.34;
      ctx.lineWidth = 4;
      drawRuneGlyph(ctx, rn.glyphId, rn.radius);

      ctx.strokeStyle = rn.coreCss;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 1.4;
      drawRuneGlyph(ctx, rn.glyphId, rn.radius);

      ctx.restore();
    }

    ctx.restore();
  }

  function drawLightning(ctx, dt) {
    if (state.boltCount === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var i = state.boltCount - 1; i >= 0; i--) {
      var bolt = state.bolts[i];
      bolt.age += dt;
      if (bolt.age >= bolt.dur) {
        var last = --state.boltCount;
        if (i !== last) {
          var tmp = state.bolts[i];
          state.bolts[i] = state.bolts[last];
          state.bolts[last] = tmp;
        }
        continue;
      }

      bolt.jitterTimer += dt;
      if (bolt.jitterTimer >= 0.04) {
        bolt.jitterTimer = 0;
        bolt.segments.length = 0;
        buildBoltSegments(bolt.x1, bolt.y1, bolt.x2, bolt.y2, bolt.amp, 0, bolt.segments);
      }

      var t = bolt.age / bolt.dur;
      var flicker = t < 0.2 ? 1 : (0.68 + 0.32 * Math.sin(t * 48));
      var alpha = clamp((1 - t * t) * flicker, 0, 1);

      for (var s = 0; s < bolt.segments.length; s++) {
        var seg = bolt.segments[s];
        var pts = seg.pts;
        if (pts.length < 2) continue;

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (var k = 1; k < pts.length; k++) {
          ctx.lineTo(pts[k].x, pts[k].y);
        }

        ctx.strokeStyle = bolt.css;
        ctx.globalAlpha = alpha * 0.32;
        ctx.lineWidth = 10 * seg.width;
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 3.6 * seg.width;
        ctx.stroke();

        ctx.strokeStyle = WHITE_PURE;
        ctx.globalAlpha = alpha * 0.95;
        ctx.lineWidth = 1.4 * seg.width;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawFlashes(ctx, dt) {
    if (state.flashCount === 0) return;
    var W = state.W;
    var H = state.H;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = state.flashCount - 1; i >= 0; i--) {
      var fl = state.flashes[i];
      fl.age += dt;
      var t = fl.age / fl.dur;
      if (t >= 1) {
        var last = --state.flashCount;
        if (i !== last) {
          var tmp = state.flashes[i];
          state.flashes[i] = state.flashes[last];
          state.flashes[last] = tmp;
        }
        continue;
      }
      var env = t < 0.12 ? (t / 0.12) : Math.pow(1 - (t - 0.12) / 0.88, 2.2);
      ctx.fillStyle = fl.css;
      ctx.globalAlpha = fl.a * env;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  // ---------- Main 60fps loop ----------
  function tick(nowMs) {
    state.rafId = 0;
    if (!state.initialized || state.manualPaused || state.envPaused || !state.ctx) return;

    var dt = state.lastFrameMs ? (nowMs - state.lastFrameMs) * 0.001 : (1 / 60);
    state.lastFrameMs = nowMs;
    dt = clamp(dt, 0.001, 0.05);
    state.time += dt;

    // Smooth scalar mood interpolation (zero sprite churn!)
    var tgt = state.mood;
    var mt = clamp(dt * 2.4, 0, 1);
    state.moodFogAlpha = lerp(state.moodFogAlpha, tgt.fogAlpha, mt);
    state.moodAstroOpacity = lerp(state.moodAstroOpacity, tgt.astroOpacity, mt);
    state.moodEmberSpeed = lerp(state.moodEmberSpeed, tgt.emberSpeed, mt);
    state.moodAstroSpeed = lerp(state.moodAstroSpeed, tgt.astroSpeed, mt);

    state.swipeMomentum *= Math.pow(0.88, dt * 60);
    if (Math.abs(state.swipeMomentum) < 0.25) state.swipeMomentum = 0;

    var ctx = state.ctx;
    ctx.clearRect(0, 0, state.W, state.H);

    drawAstrolabe(ctx, dt);
    drawFog(ctx, dt);
    drawEmbers(ctx, dt);
    drawShockwaves(ctx, dt);
    drawRunes(ctx, dt);
    drawTrails(ctx, dt);
    drawSparks(ctx, dt);
    drawLightning(ctx, dt);
    drawFlashes(ctx, dt);

    state.rafId = global.requestAnimationFrame(tick);
  }

  // ---------- Global passive pointer listeners ----------
  function onPointerDown(e) {
    if (!state.initialized || state.manualPaused || state.envPaused || !e) return;
    var x = e.clientX;
    var y = e.clientY;
    var pid = e.pointerId !== undefined ? e.pointerId : 0;
    var sid = state.nextStrokeId++;

    state.pointerMap[pid] = { x: x, y: y, t: state.time, active: true, strokeId: sid };

    var gold = state.goldColor || (state.goldColor = parseColor(DEFAULT_GOLD));
    var sprite = getGlowSprite(gold.r, gold.g, gold.b);

    // Soft golden tap ripple
    if (state.shockwaveCount < MAX_SHOCKWAVES) {
      var sw = state.shockwaves[state.shockwaveCount++];
      sw.x = x; sw.y = y;
      sw.startR = 5; sw.maxR = 56;
      sw.age = 0; sw.dur = 0.52;
      sw.css = gold.css; sw.coreCss = WHITE_GOLD;
      sw.intensity = 0.54; sw.doubleRing = false; sw.rotDir = 1;
    }
    shedTrailSparks(x, y, 0, 0, sprite, 4);
  }

  function onPointerMove(e) {
    if (!state.initialized || state.manualPaused || state.envPaused || !e) return;
    var isTouchLike = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (!isTouchLike && !e.buttons) return;

    var pid = e.pointerId !== undefined ? e.pointerId : 0;
    var x = e.clientX;
    var y = e.clientY;
    var prev = state.pointerMap[pid];
    var gold = state.goldColor || (state.goldColor = parseColor(DEFAULT_GOLD));
    var sprite = getGlowSprite(gold.r, gold.g, gold.b);

    if (!prev || !prev.active) {
      var sid = state.nextStrokeId++;
      state.pointerMap[pid] = { x: x, y: y, t: state.time, active: true, strokeId: sid };
      pushTrailPoint(x, y, gold.css, sprite, sid, true);
      return;
    }

    var dx = x - prev.x;
    var dy = y - prev.y;
    var distSq = dx * dx + dy * dy;
    if (distSq < 16) return; // >= 4px threshold

    var isBreak = distSq > 36100 || (state.time - prev.t) > 0.18;
    pushTrailPoint(x, y, gold.css, sprite, prev.strokeId, isBreak);

    state.swipeMomentum = clamp(state.swipeMomentum + dx * 1.35, -340, 340);

    if (distSq > 784 || Math.random() < 0.55) {
      shedTrailSparks(x, y, dx * 4, dy * 4, sprite, 1);
    }

    prev.x = x;
    prev.y = y;
    prev.t = state.time;
  }

  function onPointerUp(e) {
    if (!e) return;
    var pid = e.pointerId !== undefined ? e.pointerId : 0;
    delete state.pointerMap[pid];
  }

  function bindListeners() {
    if (state.listenersBound || typeof document === 'undefined') return;
    state.listenersBound = true;
    global.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('visibilitychange', syncVisibilityState, { passive: true });

    if (global.MutationObserver && document.body) {
      try {
        state.bodyObserver = new global.MutationObserver(syncVisibilityState);
        state.bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      } catch (_err) {
        state.bodyObserver = null;
      }
    }
  }

  function wakeIfVisible() {
    if (!state.initialized || state.manualPaused) return;
    if (state.envPaused && !isEnvHidden()) {
      state.envPaused = false;
    }
    ensureLoopRunning();
  }

  // ---------- Public API ----------
  var LOTM_FX = {
    init: function (canvasEl) {
      if (typeof document === 'undefined') return false;
      var el = canvasEl || document.getElementById('fx-canvas');
      if (!el || !el.getContext) return false;

      if (global.matchMedia) {
        try {
          state.reducedMotion = !!global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (_err) {
          state.reducedMotion = false;
        }
      }

      var changedCanvas = state.canvas !== el;
      state.canvas = el;
      state.ctx = el.getContext('2d', { alpha: true });
      if (!state.ctx) return false;

      state.goldColor = parseColor(DEFAULT_GOLD);
      state.whiteSprite = getGlowSprite(255, 250, 232);

      if (changedCanvas) {
        state.W = 0;
        state.H = 0;
      }
      resize();
      if (!state.wisps.length) {
        seedAmbience();
      }
      // Pre-warm fog sprite for current mood
      getFogSpriteForMood(state.mood);

      state.initialized = true;
      state.manualPaused = false;
      bindListeners();
      syncVisibilityState();
      return true;
    },

    pause: function () {
      state.manualPaused = true;
      stopLoop();
      if (state.shake.rafId && global.cancelAnimationFrame) {
        global.cancelAnimationFrame(state.shake.rafId);
        state.shake.rafId = 0;
        if (state.shake.el && state.shake.el.style) state.shake.el.style.transform = '';
      }
    },

    resume: function () {
      state.manualPaused = false;
      syncVisibilityState();
    },

    trail: function (x, y, color) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_GOLD);
      var sprite = getGlowSprite(col.r, col.g, col.b);
      var dx = x - state.lastProgTrailX;
      var dy = y - state.lastProgTrailY;
      var distSq = dx * dx + dy * dy;
      var isBreak = (state.time - state.lastProgTrailTime) > 0.16 || distSq > 32400;
      if (isBreak) state.progStrokeId = state.nextStrokeId++;

      pushTrailPoint(x, y, col.css, sprite, state.progStrokeId, isBreak);
      shedTrailSparks(x, y, isBreak ? 0 : dx * 3.5, isBreak ? 0 : dy * 3.5, sprite, isBreak ? 2 : 1);

      state.lastProgTrailX = x;
      state.lastProgTrailY = y;
      state.lastProgTrailTime = state.time;
      wakeIfVisible();
    },

    burst: function (x, y, color, count) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_GOLD);
      var mainSprite = getGlowSprite(col.r, col.g, col.b);
      var whiteSprite = state.whiteSprite || mainSprite;
      var n = clamp(Math.round(count === undefined ? 18 : count), 1, 42);

      for (var i = 0; i < n; i++) {
        var ang = (TWO_PI * i) / n + (Math.random() - 0.5) * 0.42;
        var speed = 62 + Math.random() * 200;
        spawnSpark(
          x, y,
          Math.cos(ang) * speed,
          Math.sin(ang) * speed - 20,
          1.4 + Math.random() * 2.5,
          0.44 + Math.random() * 0.56,
          Math.random() < 0.24 ? whiteSprite : mainSprite,
          Math.random() < 0.65 ? 90 : -22,
          0.935 + Math.random() * 0.025,
          (Math.random() - 0.5) * 2.4,
          Math.random() < 0.28
        );
      }
      wakeIfVisible();
    },

    shockwave: function (x, y, color, maxR) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_GOLD);
      var mr = clamp(maxR === undefined ? 140 : maxR, 24, 900);
      var sw;
      if (state.shockwaveCount < MAX_SHOCKWAVES) {
        sw = state.shockwaves[state.shockwaveCount++];
      } else {
        sw = state.shockwaves[0];
      }
      sw.x = x; sw.y = y;
      sw.startR = 6; sw.maxR = mr;
      sw.age = 0; sw.dur = clamp(0.44 + mr * 0.0012, 0.44, 0.85);
      sw.css = col.css;
      sw.coreCss = 'rgb(' + Math.min(255, col.r + 45) + ',' + Math.min(255, col.g + 45) + ',' + Math.min(255, col.b + 45) + ')';
      sw.intensity = 0.92;
      sw.doubleRing = true;
      sw.rotDir = Math.random() < 0.5 ? 1 : -1;
      wakeIfVisible();
    },

    lightning: function (x1, y1, x2, y2, color) {
      if (typeof x1 !== 'number' || typeof y1 !== 'number' ||
          typeof x2 !== 'number' || typeof y2 !== 'number') return;
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_BOLT);
      var dx = x2 - x1;
      var dy = y2 - y1;
      var amp = clamp(Math.sqrt(dx * dx + dy * dy) * 0.14, 14, 44);
      var bolt;
      if (state.boltCount < MAX_LIGHTNING) {
        bolt = state.bolts[state.boltCount++];
      } else {
        bolt = state.bolts[0];
      }
      bolt.x1 = x1; bolt.y1 = y1; bolt.x2 = x2; bolt.y2 = y2;
      bolt.amp = amp;
      bolt.css = col.css;
      bolt.age = 0;
      bolt.dur = 0.22;
      bolt.jitterTimer = 0;
      bolt.segments.length = 0;
      buildBoltSegments(x1, y1, x2, y2, amp, 0, bolt.segments);
      wakeIfVisible();
    },

    runes: function (x, y, count, color) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_GOLD);
      var coreCss = 'rgb(' + Math.min(255, col.r + 30) + ',' + Math.min(255, col.g + 30) + ',' + Math.min(255, col.b + 30) + ')';
      var n = clamp(Math.round(count === undefined ? 6 : count), 1, 12);

      for (var i = 0; i < n; i++) {
        var rn;
        if (state.runeCount < MAX_RUNES) {
          rn = state.runes[state.runeCount++];
        } else {
          rn = state.runes[(Math.random() * MAX_RUNES) | 0];
        }
        var spreadAng = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
        var speed = 28 + Math.random() * 54;
        rn.x = x + (Math.random() - 0.5) * 32;
        rn.y = y + (Math.random() - 0.5) * 24;
        rn.vx = Math.cos(spreadAng) * speed;
        rn.vy = -Math.abs(Math.sin(spreadAng) * speed) - 24;
        rn.radius = 9 + Math.random() * 6;
        rn.rot = (Math.random() - 0.5) * 0.6;
        rn.vRot = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.8);
        rn.glyphId = (Math.random() * 8) | 0;
        rn.css = col.css;
        rn.coreCss = coreCss;
        rn.life = 0;
        rn.maxLife = 1.0 + Math.random() * 0.55;
        rn.phase = Math.random() * TWO_PI;
      }
      wakeIfVisible();
    },

    flash: function (color, durMs) {
      if (state.envPaused || state.manualPaused) return;
      var col = parseColor(color, DEFAULT_FLASH);
      var dur = clamp((durMs === undefined ? 260 : durMs) * 0.001, 0.06, 1.2);
      var alpha = col.a < 1 ? col.a : 0.22;
      var fl;
      if (state.flashCount < MAX_FLASHES) {
        fl = state.flashes[state.flashCount++];
      } else {
        fl = state.flashes[0];
      }
      fl.css = col.css;
      fl.a = clamp(alpha, 0.02, 0.5);
      fl.age = 0;
      fl.dur = dur;
      wakeIfVisible();
    },

    screenShake: function (intensity, durMs) {
      if (typeof document === 'undefined' || state.reducedMotion || state.manualPaused) return;
      var el = document.getElementById('app-shell');
      if (!el) return;

      var mag = clamp(intensity === undefined ? 8 : intensity, 0.5, 24);
      var dur = clamp(durMs === undefined ? 240 : durMs, 50, 900);
      var sk = state.shake;

      if (sk.rafId) {
        global.cancelAnimationFrame(sk.rafId);
        sk.rafId = 0;
      }

      sk.el = el;
      sk.intensity = mag;
      sk.durMs = dur;
      sk.startMs = (global.performance && global.performance.now) ? global.performance.now() : Date.now();

      function stepShake(ts) {
        var now = ts || ((global.performance && global.performance.now) ? global.performance.now() : Date.now());
        var elapsed = Math.max(0, now - sk.startMs);
        if (elapsed >= sk.durMs || state.manualPaused || document.hidden) {
          el.style.transform = '';
          sk.rafId = 0;
          return;
        }
        var decay = Math.pow(1 - elapsed / sk.durMs, 1.85);
        var dx = (Math.random() * 2 - 1) * sk.intensity * decay;
        var dy = (Math.random() * 2 - 1) * sk.intensity * decay * 0.85;
        var rot = (Math.random() * 2 - 1) * (sk.intensity * 0.05) * decay;
        el.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
        sk.rafId = global.requestAnimationFrame(stepShake);
      }

      sk.rafId = global.requestAnimationFrame(stepShake);
    },

    setMood: function (mood) {
      var key = typeof mood === 'string' ? mood.toLowerCase().trim() : 'sanctum';
      if (!MOODS[key]) key = 'sanctum';
      state.moodName = key;
      state.mood = MOODS[key];
      getFogSpriteForMood(state.mood);
    },

    setSwipeMomentum: function (dx) {
      if (typeof dx !== 'number' || !isFinite(dx)) return;
      state.swipeMomentum = clamp(state.swipeMomentum + dx * 2.2, -380, 380);
    },

    clearTrails: function () {
      state.trailCount = 0;
      state.trailHead = 0;
      state.pointerMap = Object.create(null);
      state.lastProgTrailTime = -999;
    }
  };

  global.LOTM_FX = LOTM_FX;
})(typeof window !== 'undefined' ? window : globalThis);
