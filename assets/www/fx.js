/**
 * LOTM Grimoire — High-craft 60fps Canvas 2D Magical VFX Engine
 * Exposes `window.LOTM_FX`. Zero external dependencies, DPR capped at 2,
 * offscreen glow-sprite caching, and strict particle bounds for Pixel OLED.
 */
(function (global) {
  'use strict';

  var MAX_DPR = 2;
  var MAX_SPARKS = 220;
  var MAX_AMBIENT_EMBERS = 54;
  var MAX_TRAIL_POINTS = 72;
  var MAX_SHOCKWAVES = 14;
  var MAX_LIGHTNING = 6;
  var MAX_RUNES = 28;
  var MAX_WISPS = 8;
  var MAX_SPRITE_CACHE = 28;
  var TWO_PI = Math.PI * 2;

  var DEFAULT_GOLD = '#f5dda2';
  var DEFAULT_BOLT = '#b8e0ff';
  var DEFAULT_FLASH = 'rgba(245,221,162,0.22)';

  var MOODS = {
    sanctum: {
      fogColor: [204, 198, 222],
      fogAlpha: 0.062,
      emberPrimary: [245, 221, 162],
      emberSecondary: [217, 178, 99],
      emberAccent: [224, 86, 102],
      accentChance: 0.22,
      emberTarget: 40,
      emberSpeed: 1.0,
      astroColor: [217, 178, 99],
      astroAccent: [238, 92, 104],
      astroOpacity: 0.14,
      astroSpeed: 1.0
    },
    pathways: {
      fogColor: [188, 184, 218],
      fogAlpha: 0.056,
      emberPrimary: [248, 224, 168],
      emberSecondary: [194, 152, 232],
      emberAccent: [230, 182, 92],
      accentChance: 0.28,
      emberTarget: 44,
      emberSpeed: 0.92,
      astroColor: [224, 188, 112],
      astroAccent: [168, 134, 216],
      astroOpacity: 0.18,
      astroSpeed: 1.15
    },
    chronicle: {
      fogColor: [182, 174, 198],
      fogAlpha: 0.052,
      emberPrimary: [232, 206, 156],
      emberSecondary: [166, 174, 212],
      emberAccent: [196, 128, 108],
      accentChance: 0.18,
      emberTarget: 32,
      emberSpeed: 0.72,
      astroColor: [196, 170, 124],
      astroAccent: [142, 154, 198],
      astroOpacity: 0.11,
      astroSpeed: 0.65
    },
    divination: {
      fogColor: [200, 196, 234],
      fogAlpha: 0.075,
      emberPrimary: [234, 224, 255],
      emberSecondary: [245, 221, 162],
      emberAccent: [168, 140, 236],
      accentChance: 0.36,
      emberTarget: 46,
      emberSpeed: 0.85,
      astroColor: [212, 192, 245],
      astroAccent: [245, 221, 162],
      astroOpacity: 0.24,
      astroSpeed: 1.35
    },
    sefirot: {
      fogColor: [176, 208, 238],
      fogAlpha: 0.082,
      emberPrimary: [198, 228, 255],
      emberSecondary: [236, 246, 255],
      emberAccent: [122, 184, 248],
      accentChance: 0.38,
      emberTarget: 48,
      emberSpeed: 1.05,
      astroColor: [176, 218, 255],
      astroAccent: [245, 221, 162],
      astroOpacity: 0.27,
      astroSpeed: 1.45
    },
    battle: {
      fogColor: [172, 118, 134],
      fogAlpha: 0.078,
      emberPrimary: [255, 118, 108],
      emberSecondary: [245, 186, 112],
      emberAccent: [224, 48, 72],
      accentChance: 0.56,
      emberTarget: 52,
      emberSpeed: 1.75,
      astroColor: [238, 86, 102],
      astroAccent: [245, 204, 128],
      astroOpacity: 0.20,
      astroSpeed: 2.1
    }
  };

  // Current interpolated mood state
  function cloneMood(m) {
    return {
      fogColor: m.fogColor.slice(),
      fogAlpha: m.fogAlpha,
      emberPrimary: m.emberPrimary.slice(),
      emberSecondary: m.emberSecondary.slice(),
      emberAccent: m.emberAccent.slice(),
      accentChance: m.accentChance,
      emberTarget: m.emberTarget,
      emberSpeed: m.emberSpeed,
      astroColor: m.astroColor.slice(),
      astroAccent: m.astroAccent.slice(),
      astroOpacity: m.astroOpacity,
      astroSpeed: m.astroSpeed
    };
  }

  var state = {
    canvas: null,
    ctx: null,
    W: 0,
    H: 0,
    dpr: 1,
    rafId: 0,
    running: false,
    paused: false,
    listenersBound: false,
    lastFrameMs: 0,
    time: 0,
    swipeMomentum: 0,
    moodName: 'sanctum',
    mood: cloneMood(MOODS.sanctum),
    targetMood: MOODS.sanctum,
    astroAngle: 0,
    // Collections
    wisps: [],
    embers: [],
    sparks: [],
    trails: [],
    shockwaves: [],
    bolts: [],
    runes: [],
    flashes: [],
    // Pointer trail tracking
    userPointers: Object.create(null),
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
    // Offscreen glow sprite cache
    spriteCache: Object.create(null),
    spriteKeys: [],
    // Cached fog gradient sprite per rough mood bucket (simple neutral white soft puff tinted via globalAlpha or quantized)
    reducedMotion: false
  };

  // ---------- Color utilities ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(dst, src, t) {
    dst[0] += (src[0] - dst[0]) * t;
    dst[1] += (src[1] - dst[1]) * t;
    dst[2] += (src[2] - dst[2]) * t;
  }

  function parseColor(input, fallback) {
    var s = typeof input === 'string' && input.trim() ? input.trim() : (fallback || DEFAULT_GOLD);
    if (s.charAt(0) === '#') {
      var hex = s.slice(1);
      if (hex.length === 3) {
        return {
          r: parseInt(hex.charAt(0) + hex.charAt(0), 16) || 245,
          g: parseInt(hex.charAt(1) + hex.charAt(1), 16) || 221,
          b: parseInt(hex.charAt(2) + hex.charAt(2), 16) || 162,
          a: 1
        };
      }
      if (hex.length >= 6) {
        return {
          r: parseInt(hex.slice(0, 2), 16) || 245,
          g: parseInt(hex.slice(2, 4), 16) || 221,
          b: parseInt(hex.slice(4, 6), 16) || 162,
          a: hex.length === 8 ? (parseInt(hex.slice(6, 8), 16) / 255) : 1
        };
      }
    }
    var m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (m) {
      return {
        r: clamp(Math.round(parseFloat(m[1])), 0, 255),
        g: clamp(Math.round(parseFloat(m[2])), 0, 255),
        b: clamp(Math.round(parseFloat(m[3])), 0, 255),
        a: m[4] !== undefined ? clamp(parseFloat(m[4]), 0, 1) : 1
      };
    }
    return { r: 245, g: 221, b: 162, a: 1 };
  }

  function rgbaStr(r, g, b, a) {
    return 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + a.toFixed(3) + ')';
  }

  // Quantize RGB slightly so cached glow sprites are reused aggressively
  function getGlowSprite(r, g, b) {
    var qr = Math.round(r / 8) * 8;
    var qg = Math.round(g / 8) * 8;
    var qb = Math.round(b / 8) * 8;
    qr = clamp(qr, 0, 255);
    qg = clamp(qg, 0, 255);
    qb = clamp(qb, 0, 255);
    var key = qr + ',' + qg + ',' + qb;
    var cached = state.spriteCache[key];
    if (cached) return cached;

    if (typeof document === 'undefined') return null;

    // Evict oldest sprite if cache is full
    if (state.spriteKeys.length >= MAX_SPRITE_CACHE) {
      var oldest = state.spriteKeys.shift();
      delete state.spriteCache[oldest];
    }

    var size = 64;
    var half = size * 0.5;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    if (octx) {
      var grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(255,252,242,1)');
      grad.addColorStop(0.22, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.86)');
      grad.addColorStop(0.54, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.24)');
      grad.addColorStop(1, 'rgba(' + qr + ',' + qg + ',' + qb + ',0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }

    state.spriteCache[key] = off;
    state.spriteKeys.push(key);
    return off;
  }

  function getFogSprite(r, g, b) {
    var qr = clamp(Math.round(r / 16) * 16, 0, 255);
    var qg = clamp(Math.round(g / 16) * 16, 0, 255);
    var qb = clamp(Math.round(b / 16) * 16, 0, 255);
    var key = 'fog:' + qr + ',' + qg + ',' + qb;
    var cached = state.spriteCache[key];
    if (cached) return cached;
    if (typeof document === 'undefined') return null;

    if (state.spriteKeys.length >= MAX_SPRITE_CACHE) {
      var oldest = state.spriteKeys.shift();
      delete state.spriteCache[oldest];
    }

    var size = 128;
    var half = size * 0.5;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    if (octx) {
      var grad = octx.createRadialGradient(half, half, 4, half, half, half);
      grad.addColorStop(0, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.92)');
      grad.addColorStop(0.45, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.42)');
      grad.addColorStop(0.78, 'rgba(' + qr + ',' + qg + ',' + qb + ',0.10)');
      grad.addColorStop(1, 'rgba(' + qr + ',' + qg + ',' + qb + ',0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }
    state.spriteCache[key] = off;
    state.spriteKeys.push(key);
    return off;
  }

  // ---------- Seeding ambient layers ----------
  function makeAmbientEmber(randomY) {
    var w = state.W || 412;
    var h = state.H || 915;
    var roll = Math.random();
    var kind = roll < state.mood.accentChance ? 'accent' : (roll < 0.68 ? 'primary' : 'secondary');
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 10 + Math.random() * 40,
      r: 1.0 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 16,
      vy: -(10 + Math.random() * 26),
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * TWO_PI,
      twinkleSpeed: 1.6 + Math.random() * 2.6,
      driftFreq: 0.6 + Math.random() * 1.1,
      driftAmp: 8 + Math.random() * 16,
      kind: kind,
      depth: 0.55 + Math.random() * 0.9
    };
  }

  function seedAmbience() {
    var w = state.W || 412;
    var h = state.H || 915;
    state.wisps.length = 0;
    for (var i = 0; i < MAX_WISPS; i++) {
      state.wisps.push({
        x: (i / MAX_WISPS) * w + (Math.random() - 0.5) * 140,
        y: h * (0.08 + (i / MAX_WISPS) * 0.86) + (Math.random() - 0.5) * 80,
        rx: 170 + Math.random() * 230,
        ry: 65 + Math.random() * 95,
        vx: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 12),
        bobPhase: Math.random() * TWO_PI,
        bobAmp: 8 + Math.random() * 16,
        alphaScale: 0.55 + Math.random() * 0.75,
        depth: 0.45 + (i % 3) * 0.35
      });
    }
    state.embers.length = 0;
    var target = Math.min(state.mood.emberTarget, MAX_AMBIENT_EMBERS);
    for (var j = 0; j < target; j++) {
      state.embers.push(makeAmbientEmber(true));
    }
  }

  // ---------- Bounded spark/particle helpers ----------
  function pushSpark(p) {
    if (state.sparks.length >= MAX_SPARKS) {
      state.sparks.shift();
    }
    state.sparks.push(p);
  }

  function pushTrailPoint(x, y, colorObj, strokeId, isBreak, speed) {
    if (state.trails.length >= MAX_TRAIL_POINTS) {
      state.trails.shift();
    }
    state.trails.push({
      x: x,
      y: y,
      r: colorObj.r,
      g: colorObj.g,
      b: colorObj.b,
      age: 0,
      maxAge: 0.52,
      strokeId: strokeId,
      breakBefore: !!isBreak,
      speed: speed || 0
    });
  }

  function shedTrailSparks(x, y, vx, vy, colorObj, count) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * TWO_PI;
      var spd = 18 + Math.random() * 68;
      var tintMix = Math.random() < 0.35;
      pushSpark({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd - vx * 0.12,
        vy: Math.sin(ang) * spd - vy * 0.12 - 14,
        r: 1.0 + Math.random() * 2.0,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.42,
        cr: tintMix ? 255 : colorObj.r,
        cg: tintMix ? 248 : colorObj.g,
        cb: tintMix ? 226 : colorObj.b,
        gravity: 28,
        drag: 0.94,
        curl: (Math.random() - 0.5) * 1.9,
        phase: Math.random() * TWO_PI,
        glint: Math.random() < 0.28
      });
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
    var steps = clamp(Math.round(len / 24), 7, 18);
    var nx = len > 0.001 ? -dy / len : 0;
    var ny = len > 0.001 ? dx / len : 1;

    var pts = [{ x: x1, y: y1 }];
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      var envelope = Math.sin(t * Math.PI);
      var offset = (Math.random() * 2 - 1) * jitterAmp * envelope;
      pts.push({
        x: x1 + dx * t + nx * offset,
        y: y1 + dy * t + ny * offset
      });
    }
    pts.push({ x: x2, y: y2 });
    out.push({ pts: pts, width: depth === 0 ? 1 : 0.55 });

    // Subtle secondary forks on main trunk
    if (depth === 0 && pts.length > 5) {
      var forks = 2;
      for (var f = 0; f < forks; f++) {
        var idx = Math.floor(pts.length * (0.28 + Math.random() * 0.44));
        var p = pts[idx];
        var baseAng = Math.atan2(dy, dx);
        var forkAng = baseAng + (Math.random() < 0.5 ? -1 : 1) * (0.38 + Math.random() * 0.48);
        var forkLen = len * (0.2 + Math.random() * 0.22);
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
  }

  // ---------- Occult / Hermes procedural vector glyphs ----------
  function drawRuneGlyph(ctx, glyphId, radius) {
    var r = radius;
    ctx.beginPath();
    switch (glyphId) {
      case 0: // Fool's Eye (almond + iris)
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
      case 1: // Sacred Triangle + inner line (Hermetic Fire/Spirit)
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.88, r * 0.68);
        ctx.lineTo(-r * 0.88, r * 0.68);
        ctx.closePath();
        ctx.moveTo(-r * 0.52, r * 0.05);
        ctx.lineTo(r * 0.52, r * 0.05);
        ctx.moveTo(r * 0.16, -r * 0.18);
        ctx.arc(0, -r * 0.18, r * 0.16, 0, TWO_PI);
        break;
      case 2: // Evernight Crescent + star
        ctx.arc(0, 0, r * 0.72, -Math.PI * 0.68, Math.PI * 0.68, false);
        ctx.quadraticCurveTo(-r * 0.1, 0, Math.cos(-Math.PI * 0.68) * r * 0.72, Math.sin(-Math.PI * 0.68) * r * 0.72);
        ctx.moveTo(-r * 0.25, -r * 0.15);
        ctx.lineTo(-r * 0.25, r * 0.15);
        ctx.moveTo(-r * 0.4, 0);
        ctx.lineTo(-r * 0.1, 0);
        break;
      case 3: // Door of Stars keyhole sigil
        ctx.arc(0, -r * 0.32, r * 0.38, 0, TWO_PI);
        ctx.moveTo(-r * 0.22, -r * 0.02);
        ctx.lineTo(-r * 0.48, r * 0.9);
        ctx.lineTo(r * 0.48, r * 0.9);
        ctx.lineTo(r * 0.22, -r * 0.02);
        break;
      case 4: // Diamond Cross / 4-point star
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
      case 5: // Storm Trident glyph
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(0, r * 0.95);
        ctx.moveTo(-r * 0.56, -r * 0.58);
        ctx.quadraticCurveTo(-r * 0.56, r * 0.08, 0, r * 0.08);
        ctx.quadraticCurveTo(r * 0.56, r * 0.08, r * 0.56, -r * 0.58);
        ctx.moveTo(-r * 0.32, r * 0.56);
        ctx.lineTo(r * 0.32, r * 0.56);
        break;
      case 6: // Inscribed Hexagram star
        ctx.moveTo(0, -r * 0.92);
        ctx.lineTo(r * 0.8, r * 0.46);
        ctx.lineTo(-r * 0.8, r * 0.46);
        ctx.closePath();
        ctx.moveTo(0, r * 0.92);
        ctx.lineTo(r * 0.8, -r * 0.46);
        ctx.lineTo(-r * 0.8, -r * 0.46);
        ctx.closePath();
        break;
      default: // Hermes Monocle / Infinity sigil
        ctx.arc(0, 0, r * 0.62, 0, TWO_PI);
        ctx.moveTo(r * 0.62, 0);
        ctx.lineTo(r * 0.96, r * 0.82);
        ctx.moveTo(-r * 0.95, 0);
        ctx.lineTo(-r * 0.62, 0);
        ctx.moveTo(0, -r * 0.95);
        ctx.lineTo(0, -r * 0.62);
        break;
    }
    ctx.stroke();
  }

  // ---------- Rendering passes ----------
  function drawAstrolabe(ctx, dt) {
    var m = state.mood;
    if (m.astroOpacity <= 0.004) return;
    var W = state.W;
    var H = state.H;
    var cx = W * 0.5 + clamp(state.swipeMomentum * 0.08, -28, 28);
    var cy = H * 0.42;
    var baseR = Math.min(W, H) * 0.43;

    state.astroAngle += dt * 0.055 * m.astroSpeed;
    var a1 = state.astroAngle;
    var a2 = -state.astroAngle * 0.62;
    var pulse = 0.88 + 0.12 * Math.sin(state.time * 0.9);
    var op = m.astroOpacity * pulse;

    var mainRgb = m.astroColor;
    var accRgb = m.astroAccent;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer dashed orbital ring
    ctx.save();
    ctx.rotate(a1);
    ctx.strokeStyle = rgbaStr(mainRgb[0], mainRgb[1], mainRgb[2], op * 0.85);
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, TWO_PI);
    ctx.stroke();

    // 24 subtle celestial dial ticks
    ctx.setLineDash([]);
    ctx.beginPath();
    for (var i = 0; i < 24; i++) {
      var ang = (i / 24) * TWO_PI;
      var inner = i % 6 === 0 ? baseR * 0.86 : baseR * 0.93;
      ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      ctx.lineTo(Math.cos(ang) * (baseR * 0.985), Math.sin(ang) * (baseR * 0.985));
    }
    ctx.strokeStyle = rgbaStr(mainRgb[0], mainRgb[1], mainRgb[2], op * 0.6);
    ctx.stroke();

    // 4 cardinal diamonds
    ctx.fillStyle = rgbaStr(accRgb[0], accRgb[1], accRgb[2], op * 1.15);
    for (var c = 0; c < 4; c++) {
      var ca = c * (Math.PI * 0.5);
      var px = Math.cos(ca) * baseR;
      var py = Math.sin(ca) * baseR;
      ctx.beginPath();
      ctx.moveTo(px, py - 4);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 4);
      ctx.lineTo(px - 4, py);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Counter-rotating inner ring + inscribed hexagram
    ctx.save();
    ctx.rotate(a2);
    var rIn = baseR * 0.72;
    ctx.strokeStyle = rgbaStr(accRgb[0], accRgb[1], accRgb[2], op * 0.55);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, rIn, 0, TWO_PI);
    ctx.stroke();

    ctx.strokeStyle = rgbaStr(mainRgb[0], mainRgb[1], mainRgb[2], op * 0.38);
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

    // Small inner sanctuary circle
    ctx.strokeStyle = rgbaStr(mainRgb[0], mainRgb[1], mainRgb[2], op * 0.5);
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.36, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();
  }

  function drawFog(ctx, dt) {
    var m = state.mood;
    var W = state.W;
    var H = state.H;
    var fogSprite = getFogSprite(m.fogColor[0], m.fogColor[1], m.fogColor[2]);
    if (!fogSprite) return;

    var mom = state.swipeMomentum;
    for (var i = 0; i < state.wisps.length; i++) {
      var w = state.wisps[i];
      w.x += (w.vx + mom * 0.65 * w.depth) * dt;
      var pad = w.rx * 1.15;
      if (w.x < -pad) w.x = W + pad;
      else if (w.x > W + pad) w.x = -pad;

      var yOff = Math.sin(state.time * 0.28 + w.bobPhase) * w.bobAmp;
      var drawW = w.rx * 2;
      var drawH = w.ry * 2;
      ctx.globalAlpha = clamp(m.fogAlpha * w.alphaScale, 0, 0.22);
      ctx.drawImage(fogSprite, w.x - w.rx, w.y + yOff - w.ry, drawW, drawH);
    }
    ctx.globalAlpha = 1;
  }

  function drawEmbers(ctx, dt) {
    var m = state.mood;
    var W = state.W;
    var H = state.H;
    var target = Math.min(Math.round(m.emberTarget), MAX_AMBIENT_EMBERS);
    while (state.embers.length < target) {
      state.embers.push(makeAmbientEmber(false));
    }
    if (state.embers.length > target && Math.random() < 0.08) {
      state.embers.pop();
    }

    var mom = state.swipeMomentum;
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < state.embers.length; i++) {
      var e = state.embers[i];
      var sway = Math.sin(state.time * e.driftFreq + e.phase) * e.driftAmp;
      e.x += (e.vx + sway * 0.55 + mom * 0.9 * e.depth) * dt;
      e.y += e.vy * m.emberSpeed * dt;

      if (e.x < -24) e.x = W + 20;
      else if (e.x > W + 24) e.x = -20;

      if (e.y < -28) {
        state.embers[i] = makeAmbientEmber(false);
        continue;
      }

      var twinkle = 0.52 + 0.48 * Math.sin(state.time * e.twinkleSpeed + e.phase);
      var rgb = e.kind === 'accent'
        ? m.emberAccent
        : (e.kind === 'primary' ? m.emberPrimary : m.emberSecondary);

      var sprite = getGlowSprite(rgb[0], rgb[1], rgb[2]);
      if (!sprite) continue;
      var glowSize = e.r * 7.2;
      ctx.globalAlpha = clamp(e.alpha * twinkle, 0, 0.95);
      ctx.drawImage(sprite, e.x - glowSize * 0.5, e.y - glowSize * 0.5, glowSize, glowSize);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawShockwaves(ctx, dt) {
    if (!state.shockwaves.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = state.shockwaves.length - 1; i >= 0; i--) {
      var sw = state.shockwaves[i];
      sw.age += dt;
      var t = sw.age / sw.dur;
      if (t >= 1) {
        state.shockwaves.splice(i, 1);
        continue;
      }

      // Smooth cubic ease-out for expansion
      var ease = 1 - Math.pow(1 - t, 3);
      var fade = Math.pow(1 - t, 1.45) * sw.intensity;
      var outerR = sw.startR + (sw.maxR - sw.startR) * ease;
      var innerR = sw.startR + (sw.maxR * 0.72 - sw.startR) * Math.min(1, ease * 1.12);

      // Subtle inner halo wash
      if (sw.doubleRing) {
        ctx.fillStyle = rgbaStr(sw.r, sw.g, sw.b, fade * 0.08);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, outerR, 0, TWO_PI);
        ctx.fill();
      }

      // Outer glowing ring
      ctx.strokeStyle = rgbaStr(sw.r, sw.g, sw.b, fade * 0.34);
      ctx.lineWidth = (sw.doubleRing ? 8 : 5) * (1 - t * 0.65);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, outerR, 0, TWO_PI);
      ctx.stroke();

      // Crisp bright crest
      ctx.strokeStyle = rgbaStr(
        Math.min(255, sw.r + 45),
        Math.min(255, sw.g + 45),
        Math.min(255, sw.b + 45),
        fade * 0.92
      );
      ctx.lineWidth = (sw.doubleRing ? 2.2 : 1.4) * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, outerR, 0, TWO_PI);
      ctx.stroke();

      // Secondary rotating dashed ritual inner ring
      if (sw.doubleRing && innerR > 6) {
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.rotate(sw.rotDir * t * 1.4);
        ctx.strokeStyle = rgbaStr(sw.r, sw.g, sw.b, fade * 0.68);
        ctx.lineWidth = 1.4 * (1 - t * 0.45);
        ctx.setLineDash([6, 8]);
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
    if (!state.trails.length) return;

    // Age and cull expired ribbon points
    for (var i = state.trails.length - 1; i >= 0; i--) {
      var pt = state.trails[i];
      pt.age += dt;
      if (pt.age >= pt.maxAge) {
        state.trails.splice(i, 1);
      }
    }
    if (state.trails.length < 2) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var j = 1; j < state.trails.length; j++) {
      var p0 = state.trails[j - 1];
      var p1 = state.trails[j];
      if (p1.breakBefore || p1.strokeId !== p0.strokeId) continue;

      var life = 1 - p1.age / p1.maxAge;
      if (life <= 0) continue;

      var alpha = life * life;
      var mx = (p0.x + p1.x) * 0.5;
      var my = (p0.y + p1.y) * 0.5;

      // Soft outer Spirit-Thread aura
      ctx.strokeStyle = rgbaStr(p1.r, p1.g, p1.b, alpha * 0.28);
      ctx.lineWidth = 12 * life + 1.5;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(mx, my, p1.x, p1.y);
      ctx.stroke();

      // Luminous gold/tinted ribbon body
      ctx.strokeStyle = rgbaStr(p1.r, p1.g, p1.b, alpha * 0.72);
      ctx.lineWidth = 4.2 * life + 0.6;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(mx, my, p1.x, p1.y);
      ctx.stroke();

      // Bright white-gold core filament
      ctx.strokeStyle = rgbaStr(255, 251, 235, alpha * 0.92);
      ctx.lineWidth = 1.6 * life + 0.3;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }

    // Glowing tip mote on latest active point of each stroke
    var last = state.trails[state.trails.length - 1];
    if (last && last.age < 0.14) {
      var tipSprite = getGlowSprite(last.r, last.g, last.b);
      if (tipSprite) {
        var tipLife = 1 - last.age / 0.14;
        var tipSize = 26 * tipLife;
        ctx.globalAlpha = tipLife * 0.85;
        ctx.drawImage(tipSprite, last.x - tipSize * 0.5, last.y - tipSize * 0.5, tipSize, tipSize);
      }
    }

    ctx.restore();
  }

  function drawSparks(ctx, dt) {
    if (!state.sparks.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = state.sparks.length - 1; i >= 0; i--) {
      var p = state.sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.sparks.splice(i, 1);
        continue;
      }

      // Subtle curl swirl force perpendicular to velocity
      if (p.curl) {
        var cv = p.curl * dt;
        var nvx = p.vx - p.vy * cv;
        var nvy = p.vy + p.vx * cv;
        p.vx = nvx;
        p.vy = nvy;
      }

      // Apply gravity and frame-rate-normalized drag
      var damp = Math.pow(p.drag, dt * 60);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      var t = p.life / p.maxLife;
      var fade = Math.pow(1 - t, 1.3);
      var twinkle = 0.65 + 0.35 * Math.sin(state.time * 16 + p.phase);
      var alpha = clamp(fade * twinkle, 0, 1);

      var sprite = getGlowSprite(p.cr, p.cg, p.cb);
      if (sprite) {
        var size = p.r * (6.2 - t * 2.4);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, p.x - size * 0.5, p.y - size * 0.5, size, size);
      }

      // Crisp 4-point star glint on select sparks
      if (p.glint && alpha > 0.25) {
        var gLen = p.r * (2.6 + twinkle * 1.8);
        ctx.strokeStyle = rgbaStr(255, 252, 240, alpha * 0.85);
        ctx.lineWidth = 0.9;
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
    if (!state.runes.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var i = state.runes.length - 1; i >= 0; i--) {
      var rn = state.runes[i];
      rn.life += dt;
      if (rn.life >= rn.maxLife) {
        state.runes.splice(i, 1);
        continue;
      }

      var t = rn.life / rn.maxLife;
      rn.x += (rn.vx + Math.sin(state.time * 2.2 + rn.phase) * 10) * dt;
      rn.y += rn.vy * dt;
      rn.rot += rn.vRot * dt;

      // Fade in quickly, hold, then dissolve smoothly
      var alpha = t < 0.16 ? (t / 0.16) : Math.pow(1 - (t - 0.16) / 0.84, 1.35);
      var scale = 0.72 + t * 0.42;

      ctx.save();
      ctx.translate(rn.x, rn.y);
      ctx.rotate(rn.rot);
      ctx.scale(scale, scale);

      // Soft outer halo stroke
      ctx.strokeStyle = rgbaStr(rn.r, rn.g, rn.b, alpha * 0.32);
      ctx.lineWidth = 4.2;
      drawRuneGlyph(ctx, rn.glyphId, rn.radius);

      // Crisp inner sigil
      ctx.strokeStyle = rgbaStr(
        Math.min(255, rn.r + 30),
        Math.min(255, rn.g + 30),
        Math.min(255, rn.b + 30),
        alpha * 0.86
      );
      ctx.lineWidth = 1.4;
      drawRuneGlyph(ctx, rn.glyphId, rn.radius);

      ctx.restore();
    }

    ctx.restore();
  }

  function drawLightning(ctx, dt) {
    if (!state.bolts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var i = state.bolts.length - 1; i >= 0; i--) {
      var bolt = state.bolts[i];
      bolt.age += dt;
      if (bolt.age >= bolt.dur) {
        state.bolts.splice(i, 1);
        continue;
      }

      // Re-jitter every ~35ms for crackling electric energy
      bolt.jitterTimer += dt;
      if (bolt.jitterTimer >= 0.036) {
        bolt.jitterTimer = 0;
        bolt.segments = [];
        buildBoltSegments(bolt.x1, bolt.y1, bolt.x2, bolt.y2, bolt.amp, 0, bolt.segments);
      }

      var t = bolt.age / bolt.dur;
      var flicker = t < 0.2 ? 1 : (0.65 + 0.35 * Math.sin(t * 48));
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

        // Wide bloom glow
        ctx.strokeStyle = rgbaStr(bolt.r, bolt.g, bolt.b, alpha * 0.3);
        ctx.lineWidth = 11 * seg.width;
        ctx.stroke();

        // Mid electric sheath
        ctx.strokeStyle = rgbaStr(bolt.r, bolt.g, bolt.b, alpha * 0.85);
        ctx.lineWidth = 3.8 * seg.width;
        ctx.stroke();

        // Hot white-tinted core
        ctx.strokeStyle = rgbaStr(255, 255, 255, alpha * 0.96);
        ctx.lineWidth = 1.45 * seg.width;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawFlashes(ctx, dt) {
    if (!state.flashes.length) return;
    var W = state.W;
    var H = state.H;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (var i = state.flashes.length - 1; i >= 0; i--) {
      var fl = state.flashes[i];
      fl.age += dt;
      var t = fl.age / fl.dur;
      if (t >= 1) {
        state.flashes.splice(i, 1);
        continue;
      }
      // Snappy peak attack, smooth exponential decay
      var env = t < 0.12 ? (t / 0.12) : Math.pow(1 - (t - 0.12) / 0.88, 2.2);
      var a = fl.a * env;
      ctx.fillStyle = rgbaStr(fl.r, fl.g, fl.b, a);
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  // ---------- Main 60fps loop ----------
  function tick(nowMs) {
    if (!state.running) return;
    state.rafId = global.requestAnimationFrame(tick);
    if (state.paused || !state.ctx) return;

    var dt = state.lastFrameMs ? (nowMs - state.lastFrameMs) * 0.001 : (1 / 60);
    state.lastFrameMs = nowMs;
    dt = clamp(dt, 0.001, 0.05);
    state.time += dt;

    // Smoothly transition current mood toward targetMood
    var tgt = state.targetMood;
    var cur = state.mood;
    var mt = clamp(dt * 2.2, 0, 1);
    lerpRgb(cur.fogColor, tgt.fogColor, mt);
    lerpRgb(cur.emberPrimary, tgt.emberPrimary, mt);
    lerpRgb(cur.emberSecondary, tgt.emberSecondary, mt);
    lerpRgb(cur.emberAccent, tgt.emberAccent, mt);
    lerpRgb(cur.astroColor, tgt.astroColor, mt);
    lerpRgb(cur.astroAccent, tgt.astroAccent, mt);
    cur.fogAlpha = lerp(cur.fogAlpha, tgt.fogAlpha, mt);
    cur.accentChance = lerp(cur.accentChance, tgt.accentChance, mt);
    cur.emberTarget = lerp(cur.emberTarget, tgt.emberTarget, mt);
    cur.emberSpeed = lerp(cur.emberSpeed, tgt.emberSpeed, mt);
    cur.astroOpacity = lerp(cur.astroOpacity, tgt.astroOpacity, mt);
    cur.astroSpeed = lerp(cur.astroSpeed, tgt.astroSpeed, mt);

    // Decay swipe momentum smoothly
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
  }

  // ---------- Global passive pointer listeners ----------
  function onPointerDown(e) {
    if (!state.running || !e) return;
    var x = e.clientX;
    var y = e.clientY;
    var pid = e.pointerId !== undefined ? e.pointerId : 'mouse';

    state.userPointers[pid] = { x: x, y: y, t: state.time, active: true };

    // Soft golden tap ripple + delicate sparks
    var col = parseColor(DEFAULT_GOLD);
    if (state.shockwaves.length < MAX_SHOCKWAVES) {
      state.shockwaves.push({
        x: x, y: y,
        startR: 5,
        maxR: 60,
        age: 0,
        dur: 0.56,
        r: col.r, g: col.g, b: col.b,
        intensity: 0.58,
        doubleRing: false,
        rotDir: 1
      });
    }
    shedTrailSparks(x, y, 0, 0, col, 5);
  }

  function onPointerMove(e) {
    if (!state.running || !e) return;
    var pid = e.pointerId !== undefined ? e.pointerId : 'mouse';
    var isTouchLike = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (!isTouchLike && !e.buttons) return;

    var x = e.clientX;
    var y = e.clientY;
    var prev = state.userPointers[pid];
    var gold = parseColor(DEFAULT_GOLD);

    if (!prev || !prev.active) {
      state.userPointers[pid] = { x: x, y: y, t: state.time, active: true };
      pushTrailPoint(x, y, gold, 'u:' + pid, true, 0);
      return;
    }

    var dx = x - prev.x;
    var dy = y - prev.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 3.2) return;

    var isBreak = dist > 190 || (state.time - prev.t) > 0.18;
    pushTrailPoint(x, y, gold, 'u:' + pid, isBreak, dist);

    // Subtle real-time fog drift from touch dragging
    state.swipeMomentum = clamp(state.swipeMomentum + dx * 1.4, -360, 360);

    // Shed shimmering starlight sparks off fast/medium movement
    var sparkCount = dist > 26 ? 2 : (Math.random() < 0.65 ? 1 : 0);
    if (sparkCount > 0) {
      shedTrailSparks(x, y, dx * 4, dy * 4, gold, sparkCount);
    }

    prev.x = x;
    prev.y = y;
    prev.t = state.time;
  }

  function onPointerUp(e) {
    if (!e) return;
    var pid = e.pointerId !== undefined ? e.pointerId : 'mouse';
    delete state.userPointers[pid];
  }

  function onVisibilityChange() {
    if (typeof document === 'undefined') return;
    state.paused = !!document.hidden;
    if (!state.paused) {
      state.lastFrameMs = 0;
    }
  }

  function bindListeners() {
    if (state.listenersBound || typeof document === 'undefined') return;
    state.listenersBound = true;
    global.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange, { passive: true });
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

      if (changedCanvas) {
        state.W = 0;
        state.H = 0;
      }
      resize();
      if (!state.wisps.length) {
        seedAmbience();
      }
      bindListeners();

      if (!state.running) {
        state.running = true;
        state.paused = !!document.hidden;
        state.lastFrameMs = 0;
        state.rafId = global.requestAnimationFrame(tick);
      }
      return true;
    },

    trail: function (x, y, color) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = parseColor(color, DEFAULT_GOLD);
      var dx = x - state.lastProgTrailX;
      var dy = y - state.lastProgTrailY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var isBreak = (state.time - state.lastProgTrailTime) > 0.16 || dist > 180;

      pushTrailPoint(x, y, col, 'prog', isBreak, dist);
      shedTrailSparks(x, y, isBreak ? 0 : dx * 3.5, isBreak ? 0 : dy * 3.5, col, isBreak ? 2 : 1);

      state.lastProgTrailX = x;
      state.lastProgTrailY = y;
      state.lastProgTrailTime = state.time;
    },

    burst: function (x, y, color, count) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = parseColor(color, DEFAULT_GOLD);
      var n = clamp(Math.round(count === undefined ? 20 : count), 1, 64);

      for (var i = 0; i < n; i++) {
        var ang = (TWO_PI * i) / n + (Math.random() - 0.5) * 0.42;
        var speed = 62 + Math.random() * 210;
        var isWhite = Math.random() < 0.24;
        var isGlint = Math.random() < 0.3;
        pushSpark({
          x: x,
          y: y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 22,
          r: 1.4 + Math.random() * 2.8,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.62,
          cr: isWhite ? 255 : clamp(col.r + (Math.random() - 0.5) * 28, 0, 255),
          cg: isWhite ? 248 : clamp(col.g + (Math.random() - 0.5) * 28, 0, 255),
          cb: isWhite ? 228 : clamp(col.b + (Math.random() - 0.5) * 28, 0, 255),
          gravity: Math.random() < 0.65 ? 95 : -24,
          drag: 0.935 + Math.random() * 0.025,
          curl: (Math.random() - 0.5) * 2.6,
          phase: Math.random() * TWO_PI,
          glint: isGlint
        });
      }
    },

    shockwave: function (x, y, color, maxR) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = parseColor(color, DEFAULT_GOLD);
      var mr = clamp(maxR === undefined ? 140 : maxR, 24, 900);
      if (state.shockwaves.length >= MAX_SHOCKWAVES) {
        state.shockwaves.shift();
      }
      state.shockwaves.push({
        x: x,
        y: y,
        startR: 6,
        maxR: mr,
        age: 0,
        dur: clamp(0.46 + mr * 0.0012, 0.46, 0.9),
        r: col.r,
        g: col.g,
        b: col.b,
        intensity: 0.95,
        doubleRing: true,
        rotDir: Math.random() < 0.5 ? 1 : -1
      });
    },

    lightning: function (x1, y1, x2, y2, color) {
      if (typeof x1 !== 'number' || typeof y1 !== 'number' ||
          typeof x2 !== 'number' || typeof y2 !== 'number') return;
      var col = parseColor(color, DEFAULT_BOLT);
      var dx = x2 - x1;
      var dy = y2 - y1;
      var len = Math.sqrt(dx * dx + dy * dy);
      var amp = clamp(len * 0.14, 14, 48);
      var segs = [];
      buildBoltSegments(x1, y1, x2, y2, amp, 0, segs);

      if (state.bolts.length >= MAX_LIGHTNING) {
        state.bolts.shift();
      }
      state.bolts.push({
        x1: x1, y1: y1, x2: x2, y2: y2,
        amp: amp,
        r: col.r, g: col.g, b: col.b,
        age: 0,
        dur: 0.22,
        jitterTimer: 0,
        segments: segs
      });
    },

    runes: function (x, y, count, color) {
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = parseColor(color, DEFAULT_GOLD);
      var n = clamp(Math.round(count === undefined ? 6 : count), 1, 16);

      for (var i = 0; i < n; i++) {
        if (state.runes.length >= MAX_RUNES) {
          state.runes.shift();
        }
        var spreadAng = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
        var speed = 28 + Math.random() * 58;
        state.runes.push({
          x: x + (Math.random() - 0.5) * 34,
          y: y + (Math.random() - 0.5) * 26,
          vx: Math.cos(spreadAng) * speed,
          vy: -Math.abs(Math.sin(spreadAng) * speed) - 24,
          radius: 9 + Math.random() * 7,
          rot: (Math.random() - 0.5) * 0.6,
          vRot: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.85),
          glyphId: Math.floor(Math.random() * 8),
          r: col.r, g: col.g, b: col.b,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.65,
          phase: Math.random() * TWO_PI
        });
      }
    },

    flash: function (color, durMs) {
      var col = parseColor(color, DEFAULT_FLASH);
      var dur = clamp((durMs === undefined ? 260 : durMs) * 0.001, 0.06, 1.5);
      // Cap flash alpha safely so OLED stays dramatic without blinding
      var alpha = col.a < 1 ? col.a : 0.22;
      if (state.flashes.length >= 3) {
        state.flashes.shift();
      }
      state.flashes.push({
        r: col.r,
        g: col.g,
        b: col.b,
        a: clamp(alpha, 0.02, 0.55),
        age: 0,
        dur: dur
      });
    },

    screenShake: function (intensity, durMs) {
      if (typeof document === 'undefined' || state.reducedMotion) return;
      var el = document.getElementById('app-shell');
      if (!el) return;

      var mag = clamp(intensity === undefined ? 8 : intensity, 0.5, 28);
      var dur = clamp(durMs === undefined ? 240 : durMs, 50, 1200);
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
        if (elapsed >= sk.durMs) {
          el.style.transform = '';
          sk.rafId = 0;
          return;
        }
        var progress = elapsed / sk.durMs;
        var decay = Math.pow(1 - progress, 1.85);
        var dx = (Math.random() * 2 - 1) * sk.intensity * decay;
        var dy = (Math.random() * 2 - 1) * sk.intensity * decay * 0.85;
        var rot = (Math.random() * 2 - 1) * (sk.intensity * 0.055) * decay;
        el.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
        sk.rafId = global.requestAnimationFrame(stepShake);
      }

      sk.rafId = global.requestAnimationFrame(stepShake);
    },

    setMood: function (mood) {
      var key = typeof mood === 'string' ? mood.toLowerCase().trim() : 'sanctum';
      if (!MOODS[key]) key = 'sanctum';
      state.moodName = key;
      state.targetMood = MOODS[key];
    },

    setSwipeMomentum: function (dx) {
      if (typeof dx !== 'number' || !isFinite(dx)) return;
      state.swipeMomentum = clamp(state.swipeMomentum + dx * 2.4, -420, 420);
    },

    clearTrails: function () {
      state.trails.length = 0;
      state.userPointers = Object.create(null);
      state.lastProgTrailTime = -999;
    }
  };

  global.LOTM_FX = LOTM_FX;
})(typeof window !== 'undefined' ? window : globalThis);
