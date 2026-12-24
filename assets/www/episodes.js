/* ============================================================
   SEFIRAH — ANIMATED MOTION-NOVEL EPISODE PLAYER (episodes.js)
   60fps Canvas Backgrounds · Consistent Layered Character Actors
   Zero shadowBlur · Zero per-frame createRadialGradient · DPR <= 1.5
   Exposes window.LOTM_EPISODES
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'lotm_episodes_progress';
  var SPEEDS = [
    { id: 'slow', label: 'Slow 5.5s', short: '5.5s', ms: 5500 },
    { id: 'normal', label: 'Normal 3.8s', short: '3.8s', ms: 3800 },
    { id: 'fast', label: 'Fast 2.5s', short: '2.5s', ms: 2500 }
  ];

  /* -------------------- STATE -------------------- */
  var state = {
    mountedContainer: null,
    callbacks: {},
    activeBatchId: null,
    progress: loadProgress(),
    playerOpen: false,
    pausedExternally: false,
    currentBatch: null,
    currentEp: null,
    beatIndex: 0,
    autoPlay: false,
    autoTimer: null,
    autoStartAt: 0,
    autoRafId: null,
    completeOpen: false,
    hintHidden: false,
    prevAudioMood: null,
    activeBg: 'backlund_street',
    activeFx: 'none',
    fxBurstTime: 0,
    fxBurstKind: 'none',
    dom: null
  };

  /* -------------------- CANVAS ENGINE STATE -------------------- */
  var canvas = null;
  var ctx = null;
  var cw = 412;
  var ch = 800;
  var dpr = 1;
  var rafId = null;
  var lastTime = 0;
  var elapsed = 0;
  var sprites = null;

  /* Pre-allocated particle pools (zero per-frame GC!) */
  var MAX_RAIN = 96;
  var MAX_EMBERS = 64;
  var MAX_MOTES = 46;
  var MAX_RIPPLES = 10;
  var MAX_GLINTS = 28;
  var MAX_STARS = 44;
  var MAX_FOG = 9;

  var rainPool = [];
  var emberPool = [];
  var motePool = [];
  var ripplePool = [];
  var glintPool = [];
  var starPool = [];
  var fogPool = [];
  var poolsReady = false;

  /* -------------------- HELPERS -------------------- */
  function getData() {
    return window.LOTM_EPISODES_DATA || { CAST: {}, BACKGROUNDS: {}, BATCHES: [] };
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          watched: Array.isArray(parsed.watched) ? parsed.watched.slice() : [],
          lastCh: typeof parsed.lastCh === 'number' ? parsed.lastCh : null,
          speed: parsed.speed || 'normal'
        };
      }
    } catch (e) { /* ignore */ }
    return { watched: [], lastCh: null, speed: 'normal' };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (e) { /* ignore */ }
  }

  function getSpeedObj() {
    for (var i = 0; i < SPEEDS.length; i++) {
      if (SPEEDS[i].id === state.progress.speed) return SPEEDS[i];
    }
    return SPEEDS[1];
  }

  function isWatched(chNum) {
    return state.progress.watched.indexOf(chNum) !== -1;
  }

  function haptic(type) {
    try { window.AndroidBridge?.haptic?.(type || 'light'); } catch (e) { /* ignore */ }
  }

  function playUiClick() {
    try { window.LOTM_AUDIO?.playClick?.(); } catch (e) { /* ignore */ }
  }

  function playSfx(sfx) {
    var A = window.LOTM_AUDIO;
    if (!A || !sfx) return;
    try {
      switch (sfx) {
        case 'chime': A.playRuneNode?.(2); break;
        case 'magic': A.playMagicCast?.(440); break;
        case 'flame': A.playAirBullet?.(); break;
        case 'whisper': A.playWhisper?.(); break;
        case 'card': A.playCardFlip?.(); break;
        case 'hit': A.playHit?.(false); break;
        case 'tick': A.playPendulumTick?.(); break;
        case 'ascend': A.playAscend?.(); break;
        case 'vision': A.playSpiritVision?.(true); break;
        default: break;
      }
    } catch (e) { /* ignore */ }
  }

  function findEpisode(chNum) {
    var batches = getData().BATCHES || [];
    for (var bi = 0; bi < batches.length; bi++) {
      var eps = batches[bi].episodes || [];
      for (var ei = 0; ei < eps.length; ei++) {
        if (eps[ei].ch === chNum) {
          return { batch: batches[bi], ep: eps[ei], index: ei };
        }
      }
    }
    return null;
  }

  function findNextEpisode(currentBatch, currentCh) {
    var batches = getData().BATCHES || [];
    if (!currentBatch) return null;
    var eps = currentBatch.episodes || [];
    for (var i = 0; i < eps.length; i++) {
      if (eps[i].ch === currentCh) {
        if (i + 1 < eps.length) return { batch: currentBatch, ep: eps[i + 1] };
        break;
      }
    }
    var bIdx = batches.indexOf(currentBatch);
    if (bIdx >= 0 && bIdx + 1 < batches.length && batches[bIdx + 1].episodes?.length) {
      return { batch: batches[bIdx + 1], ep: batches[bIdx + 1].episodes[0] };
    }
    return null;
  }

  /* -------------------- GLOW SPRITE CACHE (CREATED ONCE) -------------------- */
  function makeGlowSprite(size, inner, mid, outer) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    var r = size * 0.5;
    var grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function ensureSprites() {
    if (sprites) return sprites;
    sprites = {
      amber: makeGlowSprite(128, 'rgba(255,214,122,0.92)', 'rgba(235,146,52,0.34)', 'rgba(235,146,52,0)'),
      gold: makeGlowSprite(128, 'rgba(255,240,188,0.95)', 'rgba(217,178,99,0.32)', 'rgba(217,178,99,0)'),
      crimson: makeGlowSprite(128, 'rgba(255,112,126,0.9)', 'rgba(196,54,66,0.30)', 'rgba(196,54,66,0)'),
      blue: makeGlowSprite(128, 'rgba(182,228,255,0.88)', 'rgba(84,162,228,0.28)', 'rgba(84,162,228,0)'),
      indigo: makeGlowSprite(128, 'rgba(154,168,255,0.75)', 'rgba(72,62,188,0.28)', 'rgba(42,26,120,0)'),
      silver: makeGlowSprite(128, 'rgba(230,238,255,0.86)', 'rgba(164,186,220,0.22)', 'rgba(164,186,220,0)'),
      flame: makeGlowSprite(96, 'rgba(255,235,152,0.96)', 'rgba(255,118,32,0.52)', 'rgba(220,52,18,0)'),
      fog: makeGlowSprite(160, 'rgba(192,196,214,0.28)', 'rgba(148,154,174,0.12)', 'rgba(110,116,136,0)')
    };
    return sprites;
  }

  function initPools() {
    if (poolsReady) return;
    poolsReady = true;
    var i;
    for (i = 0; i < MAX_RAIN; i++) {
      rainPool.push({
        x: Math.random(),
        y: Math.random(),
        len: 14 + Math.random() * 20,
        spd: 0.9 + Math.random() * 0.7,
        alpha: 0.14 + Math.random() * 0.28
      });
    }
    for (i = 0; i < MAX_EMBERS; i++) {
      emberPool.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.06 + Math.random() * 0.18,
        vx: (Math.random() - 0.5) * 0.05,
        size: 8 + Math.random() * 18,
        life: Math.random(),
        phase: Math.random() * 6.283,
        burst: false
      });
    }
    for (i = 0; i < MAX_MOTES; i++) {
      motePool.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.012 + Math.random() * 0.025,
        drift: 0.008 + Math.random() * 0.018,
        size: 5 + Math.random() * 14,
        phase: Math.random() * 6.283
      });
    }
    for (i = 0; i < MAX_RIPPLES; i++) {
      ripplePool.push({
        active: false,
        x: 0.5,
        y: 0.42,
        r: 0,
        maxR: 180,
        alpha: 0,
        color: 'blue'
      });
    }
    for (i = 0; i < MAX_GLINTS; i++) {
      glintPool.push({
        x: Math.random(),
        y: Math.random(),
        vy: -0.02 + Math.random() * 0.06,
        rot: Math.random() * 6.283,
        vrot: (Math.random() - 0.5) * 1.4,
        size: 4 + Math.random() * 9,
        crimson: Math.random() > 0.52,
        phase: Math.random() * 6.283
      });
    }
    for (i = 0; i < MAX_STARS; i++) {
      starPool.push({
        x: Math.random(),
        y: 0.04 + Math.random() * 0.42,
        r: 1.0 + Math.random() * 2.2,
        phase: Math.random() * 6.283,
        spd: 0.8 + Math.random() * 1.8
      });
    }
    for (i = 0; i < MAX_FOG; i++) {
      fogPool.push({
        x: Math.random() * 1.4 - 0.2,
        y: 0.2 + (i / MAX_FOG) * 0.72,
        rx: 0.28 + Math.random() * 0.24,
        ry: 0.1 + Math.random() * 0.1,
        spd: (0.012 + Math.random() * 0.018) * (i % 2 === 0 ? 1 : -1),
        alpha: 0.22 + Math.random() * 0.24
      });
    }
  }

  function spawnRipple(xNorm, yNorm, maxR, colorKey) {
    for (var i = 0; i < MAX_RIPPLES; i++) {
      var rp = ripplePool[i];
      if (!rp.active) {
        rp.active = true;
        rp.x = xNorm;
        rp.y = yNorm;
        rp.r = 8;
        rp.maxR = maxR || 200;
        rp.alpha = 0.85;
        rp.color = colorKey || 'blue';
        return;
      }
    }
  }

  function triggerEmberBurst() {
    for (var i = 0; i < MAX_EMBERS; i++) {
      var e = emberPool[i];
      e.x = 0.1 + Math.random() * 0.8;
      e.y = 0.78 + Math.random() * 0.35;
      e.vy = 0.22 + Math.random() * 0.38;
      e.vx = (Math.random() - 0.5) * 0.14;
      e.size = 16 + Math.random() * 34;
      e.life = 0.85 + Math.random() * 0.35;
      e.burst = true;
    }
  }

  /* -------------------- CANVAS RESIZE & LIFECYCLE -------------------- */
  function resizeCanvas() {
    if (!canvas || !state.dom?.stage) return;
    var rect = state.dom.stage.getBoundingClientRect();
    cw = Math.max(200, Math.round(rect.width || window.innerWidth || 412));
    ch = Math.max(300, Math.round(rect.height || window.innerHeight || 800));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function shouldRunLoop() {
    return state.playerOpen && !state.pausedExternally && !document.hidden && !!ctx;
  }

  function startLoop() {
    if (rafId != null || !shouldRunLoop()) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick(now) {
    rafId = null;
    if (!shouldRunLoop()) return;
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    elapsed += dt;
    renderStageCanvas(dt);
    rafId = requestAnimationFrame(tick);
  }

  /* -------------------- 8 PROCEDURAL 60FPS CANVAS BACKGROUNDS -------------------- */
  function drawSprite(sprite, cx, cy, size, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, cx - size * 0.5, cy - size * 0.5, size, size);
    ctx.globalAlpha = 1;
  }

  function drawBgWashroom(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#0d111a';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle dark tiled wall grid
    ctx.strokeStyle = 'rgba(130, 152, 184, 0.08)';
    ctx.lineWidth = 1;
    var tile = 42;
    ctx.beginPath();
    var tx, ty;
    for (tx = 0; tx < cw; tx += tile) {
      ctx.moveTo(tx, 0);
      ctx.lineTo(tx, ch * 0.72);
    }
    for (ty = 0; ty < ch * 0.72; ty += tile) {
      ctx.moveTo(0, ty);
      ctx.lineTo(cw, ty);
    }
    ctx.stroke();

    // Ornate mirror frame centered high
    var mw = Math.min(cw * 0.56, 230);
    var mh = Math.min(ch * 0.34, 250);
    var mx = (cw - mw) * 0.5;
    var my = ch * 0.13;
    ctx.fillStyle = '#141d2e';
    ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = 'rgba(128, 178, 224, 0.09)';
    ctx.beginPath();
    ctx.moveTo(mx, my + mh * 0.25);
    ctx.lineTo(mx + mw * 0.55, my);
    ctx.lineTo(mx + mw * 0.78, my);
    ctx.lineTo(mx, my + mh * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 168, 92, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(mx, my, mw, mh);

    // Pale-blue whistle ripple waves inside mirror
    if (Math.random() < (state.activeFx === 'spirit_vision' ? dt * 3.2 : dt * 0.9)) {
      spawnRipple(0.5, (my + mh * 0.5) / ch, mw * 0.95, 'blue');
    }
    drawRipples(dt, '#92d4ff');

    // Flickering amber candle at mirror base
    var flicker = 0.88 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.04;
    var candleX = cw * 0.5;
    var candleY = my + mh + 22;
    drawSprite(s.amber, candleX, candleY - 14, 150 * flicker, 0.55);
    ctx.fillStyle = '#dfd0b4';
    ctx.fillRect(candleX - 5, candleY, 10, 26);
    ctx.fillStyle = '#ffdf7e';
    ctx.beginPath();
    ctx.ellipse(candleX + Math.sin(t * 9) * 1.4, candleY - 7, 4.5, 9.5 * flicker, 0, 0, 6.283);
    ctx.fill();

    // Sink counter silhouette
    ctx.fillStyle = '#090b12';
    ctx.fillRect(0, my + mh + 46, cw, ch);

    // Leaping orange flames (heightened on 'flame' fx)
    var flameBoost = state.fxBurstKind === 'flame' && (elapsed - state.fxBurstTime) < 2.2;
    drawEmbers(dt, t, flameBoost ? 1 : 0.42, true);
  }

  function drawBgForest(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#070e16';
    ctx.fillRect(0, 0, cw, ch);

    // Horizon mist band
    ctx.fillStyle = '#0f1c2b';
    ctx.fillRect(0, ch * 0.34, cw, ch * 0.66);

    // Crescent silver moon + beams
    var moonX = cw * 0.72;
    var moonY = ch * 0.16;
    drawSprite(s.silver, moonX, moonY, 190, 0.44);
    ctx.fillStyle = '#e7f0fb';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 28, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#070e16';
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 5, 24, 0, 6.283);
    ctx.fill();

    // Diagonal silver moonbeams
    ctx.save();
    ctx.fillStyle = 'rgba(182, 210, 245, 0.055)';
    for (var b = 0; b < 3; b++) {
      var bx = moonX - 30 - b * 75;
      ctx.beginPath();
      ctx.moveTo(bx, moonY + 18);
      ctx.lineTo(bx + 36, moonY + 18);
      ctx.lineTo(bx - 120, ch * 0.85);
      ctx.lineTo(bx - 190, ch * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Swaying gothic pine silhouettes (3 parallax depth layers)
    var layers = [
      { yBase: ch * 0.54, color: '#0b1520', step: 54, hMin: 120, hMax: 210, sway: 3.5 },
      { yBase: ch * 0.65, color: '#070e16', step: 64, hMin: 160, hMax: 260, sway: 5.5 },
      { yBase: ch * 0.78, color: '#04080d', step: 84, hMin: 200, hMax: 320, sway: 7.5 }
    ];
    for (var l = 0; l < layers.length; l++) {
      var ly = layers[l];
      ctx.fillStyle = ly.color;
      var idx = 0;
      for (var px = -20; px < cw + 60; px += ly.step) {
        idx++;
        var h = ly.hMin + ((idx * 53 + l * 29) % (ly.hMax - ly.hMin));
        var sw = Math.sin(t * (0.7 + l * 0.15) + idx * 1.1) * ly.sway;
        ctx.beginPath();
        ctx.moveTo(px + sw, ly.yBase - h);
        ctx.lineTo(px + ly.step * 0.72, ly.yBase + 60);
        ctx.lineTo(px - ly.step * 0.72, ly.yBase + 60);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(0, ly.yBase + 40, cw, ch);
    }

    // Drifting ground mist
    drawFogLayer(dt, 0.24);

    // Twinkling amber black-cat eyes peering from undergrowth
    var blink = Math.sin(t * 1.2) > -0.92 ? 1 : 0.12;
    var eyeX = cw * 0.19;
    var eyeY = ch * 0.56;
    drawSprite(s.amber, eyeX, eyeY, 44, 0.35 * blink);
    ctx.fillStyle = '#ffbf3b';
    ctx.globalAlpha = 0.85 * blink;
    ctx.beginPath();
    ctx.ellipse(eyeX - 8, eyeY, 4, 2.5, -0.15, 0, 6.283);
    ctx.ellipse(eyeX + 8, eyeY, 4, 2.5, 0.15, 0, 6.283);
    ctx.fill();
    ctx.globalAlpha = 1;

    drawMotes(dt, t, s.silver, 0.42);
  }

  function drawBgBacklund(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#0e1016';
    ctx.fillRect(0, 0, cw, ch);

    // Distant ochre coal-smog sky wash
    ctx.fillStyle = '#181a22';
    ctx.fillRect(0, ch * 0.18, cw, ch * 0.42);
    ctx.fillStyle = 'rgba(138, 122, 86, 0.08)';
    ctx.fillRect(0, ch * 0.34, cw, ch * 0.24);

    // Big-Ben-style clocktower silhouette
    var tx = cw * 0.68;
    ctx.fillStyle = '#090a0f';
    ctx.fillRect(tx - 24, ch * 0.16, 48, ch * 0.46);
    ctx.beginPath();
    ctx.moveTo(tx - 28, ch * 0.16);
    ctx.lineTo(tx, ch * 0.06);
    ctx.lineTo(tx + 28, ch * 0.16);
    ctx.closePath();
    ctx.fill();
    // Glowing clockface
    drawSprite(s.amber, tx, ch * 0.22, 68, 0.48);
    ctx.fillStyle = '#f2d794';
    ctx.beginPath();
    ctx.arc(tx, ch * 0.22, 11, 0, 6.283);
    ctx.fill();
    ctx.strokeStyle = '#18130a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx, ch * 0.22);
    ctx.lineTo(tx + Math.sin(t * 0.15) * 6, ch * 0.22 - 7);
    ctx.moveTo(tx, ch * 0.22);
    ctx.lineTo(tx + 5, ch * 0.22 + 2);
    ctx.stroke();

    // Terraced Backlund townhouses
    ctx.fillStyle = '#0a0c12';
    var roofs = [0.28, 0.24, 0.31, 0.27, 0.33, 0.29];
    var bw = cw / roofs.length;
    for (var i = 0; i < roofs.length; i++) {
      ctx.fillRect(i * bw, ch * roofs[i], bw + 2, ch * 0.36);
      // Warm distant lit windows
      ctx.fillStyle = 'rgba(240, 192, 92, 0.26)';
      ctx.fillRect(i * bw + bw * 0.22, ch * (roofs[i] + 0.06), 7, 11);
      ctx.fillRect(i * bw + bw * 0.62, ch * (roofs[i] + 0.11), 7, 11);
      ctx.fillStyle = '#0a0c12';
    }

    // Wet cobblestone street
    var roadY = ch * 0.56;
    ctx.fillStyle = '#101219';
    ctx.fillRect(0, roadY, cw, ch - roadY);
    ctx.fillStyle = 'rgba(220, 180, 96, 0.055)';
    for (var cy = roadY + 12; cy < ch; cy += 22) {
      var off = (Math.floor(cy / 22) % 2) * 16;
      for (var cx = off; cx < cw; cx += 34) {
        ctx.fillRect(cx, cy, 24, 4);
      }
    }

    // Glowing amber gaslamps + puddle reflections
    var lamps = [0.16, 0.84];
    for (var l = 0; l < lamps.length; l++) {
      var lx = cw * lamps[l];
      var ly = ch * 0.38;
      var flick = 0.92 + Math.sin(t * 5.2 + l * 2.1) * 0.06;
      ctx.fillStyle = '#06070a';
      ctx.fillRect(lx - 3, ly, 6, roadY - ly + 36);
      ctx.fillRect(lx - 10, ly - 10, 20, 12);
      drawSprite(s.amber, lx, ly - 2, 160 * flick, 0.55);
      drawSprite(s.amber, lx, roadY + 46, 120 * flick, 0.24);
      ctx.fillStyle = '#ffe59c';
      ctx.fillRect(lx - 5, ly - 7, 10, 7);
    }

    drawFogLayer(dt, 0.22);
    drawRain(dt, state.activeFx === 'rain_heavy' ? 1 : 0.62);
  }

  function drawBgParlor(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#140e0b';
    ctx.fillRect(0, 0, cw, ch);

    // Warm mahogany wall arches
    ctx.fillStyle = '#1d140f';
    ctx.fillRect(0, 0, cw, ch * 0.72);
    ctx.strokeStyle = 'rgba(182, 128, 66, 0.22)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var ax = cw * (0.17 + i * 0.33);
      ctx.beginPath();
      ctx.arc(ax, ch * 0.25, cw * 0.13, Math.PI, 0);
      ctx.lineTo(ax + cw * 0.13, ch * 0.62);
      ctx.lineTo(ax - cw * 0.13, ch * 0.62);
      ctx.closePath();
      ctx.stroke();
    }

    // Hearth fireplace
    var hx = cw * 0.5;
    var hy = ch * 0.48;
    var flick = 0.88 + Math.sin(t * 9.5) * 0.08 + Math.cos(t * 17) * 0.04;
    drawSprite(s.amber, hx, hy + 10, 260 * flick, 0.52);
    ctx.fillStyle = '#0c0806';
    ctx.beginPath();
    ctx.arc(hx, hy, 56, Math.PI, 0);
    ctx.lineTo(hx + 56, hy + 72);
    ctx.lineTo(hx - 56, hy + 72);
    ctx.closePath();
    ctx.fill();
    drawSprite(s.flame, hx, hy + 34, 92 * flick, 0.72);
    ctx.strokeStyle = 'rgba(205, 160, 82, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(hx - 68, hy - 62, 136, 12);

    // Floating golden magnifying / clue threads
    ctx.strokeStyle = 'rgba(245, 214, 134, 0.22)';
    ctx.lineWidth = 1.1;
    var p1x = cw * 0.18 + Math.sin(t * 0.5) * 14;
    var p1y = ch * 0.22 + Math.cos(t * 0.6) * 8;
    var p2x = cw * 0.52 + Math.sin(t * 0.4 + 1) * 10;
    var p2y = ch * 0.16 + Math.cos(t * 0.5) * 8;
    var p3x = cw * 0.82 + Math.cos(t * 0.45) * 12;
    var p3y = ch * 0.26 + Math.sin(t * 0.55) * 9;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.quadraticCurveTo((p1x + p2x) * 0.5, p2y + 28, p2x, p2y);
    ctx.quadraticCurveTo((p2x + p3x) * 0.5, p3y - 24, p3x, p3y);
    ctx.stroke();
    drawSprite(s.gold, p1x, p1y, 26, 0.65);
    drawSprite(s.gold, p2x, p2y, 32, 0.75);
    drawSprite(s.gold, p3x, p3y, 26, 0.65);

    // Wainscot floor
    ctx.fillStyle = '#0c0806';
    ctx.fillRect(0, ch * 0.66, cw, ch);

    drawEmbers(dt, t, 0.5, false);
  }

  function drawBgHarvestChurch(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#120e0c';
    ctx.fillRect(0, 0, cw, ch);

    // Towering Gothic rose stained-glass window
    var rx = cw * 0.5;
    var ry = ch * 0.22;
    var rr = Math.min(cw * 0.25, 108);
    drawSprite(s.gold, rx, ry, rr * 3.1, 0.36);

    // Window outer stone arch
    ctx.fillStyle = '#1e1812';
    ctx.beginPath();
    ctx.arc(rx, ry, rr + 12, Math.PI, 0);
    ctx.lineTo(rx + rr + 12, ch * 0.56);
    ctx.lineTo(rx - rr - 12, ch * 0.56);
    ctx.closePath();
    ctx.fill();

    // Rose petals (crimson/amber/cobalt)
    var petalCols = ['#d99b38', '#b83242', '#3c6ca8', '#e6c360'];
    for (var p = 0; p < 12; p++) {
      var ang = (p / 12) * Math.PI * 2 + t * 0.04;
      var px = rx + Math.cos(ang) * rr * 0.62;
      var py = ry + Math.sin(ang) * rr * 0.62;
      ctx.fillStyle = petalCols[p % 4];
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(px, py, rr * 0.2, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f8dfa0';
    ctx.beginPath();
    ctx.arc(rx, ry, rr * 0.24, 0, 6.283);
    ctx.fill();
    ctx.strokeStyle = '#140f0c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, 6.283);
    ctx.stroke();

    // Slanted golden cathedral sunbeams
    ctx.save();
    ctx.fillStyle = 'rgba(245, 214, 130, 0.075)';
    for (var b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(rx + b * 40 - 20, ry + 10);
      ctx.lineTo(rx + b * 40 + 26, ry + 10);
      ctx.lineTo(rx + b * 120 + 95, ch * 0.88);
      ctx.lineTo(rx + b * 120 - 15, ch * 0.88);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Gothic flanking pillars
    ctx.fillStyle = '#090706';
    ctx.fillRect(0, 0, cw * 0.11, ch);
    ctx.fillRect(cw * 0.89, 0, cw * 0.11, ch);

    // Rising golden incense motes
    drawMotes(dt, t, s.gold, 0.68);
  }

  function drawGear(cx, cy, r, teeth, rot, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, 6.283);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, 6.283);
    ctx.stroke();
    ctx.fillStyle = color;
    for (var i = 0; i < teeth; i++) {
      var a = (i / teeth) * 6.283;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-3.5, -r, 7, r * 0.24);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBgExhibition(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#120e10';
    ctx.fillRect(0, 0, cw, ch);

    // Vaulted Victorian glass atrium ribs
    ctx.strokeStyle = 'rgba(217, 178, 99, 0.18)';
    ctx.lineWidth = 1.6;
    for (var r = 0; r < 5; r++) {
      var rx = cw * (r / 4);
      ctx.beginPath();
      ctx.moveTo(rx, ch * 0.56);
      ctx.quadraticCurveTo(cw * 0.5, -ch * 0.08, cw - rx, ch * 0.56);
      ctx.stroke();
    }

    // Rotating interlocking brass steam gears
    drawGear(cw * 0.14, ch * 0.17, 54, 10, t * 0.22, 'rgba(217, 178, 99, 0.28)');
    drawGear(cw * 0.28, ch * 0.24, 34, 8, -t * 0.32, 'rgba(217, 178, 99, 0.22)');
    drawGear(cw * 0.87, ch * 0.2, 62, 12, -t * 0.18, 'rgba(217, 178, 99, 0.26)');

    // Shimmering glass display cases & pedestal lights
    var cases = [0.22, 0.5, 0.78];
    for (var i = 0; i < cases.length; i++) {
      var cx = cw * cases[i];
      var cy = ch * 0.45;
      drawSprite(i === 1 ? s.crimson : s.gold, cx, cy - 12, 118, i === 1 ? 0.38 : 0.28);
      ctx.fillStyle = 'rgba(235, 224, 200, 0.06)';
      ctx.fillRect(cx - 28, cy - 52, 56, 74);
      ctx.strokeStyle = 'rgba(217, 178, 99, 0.38)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 28, cy - 52, 56, 74);
      ctx.fillStyle = '#18120e';
      ctx.fillRect(cx - 32, cy + 22, 64, 90);
    }

    // Floor reflection plane
    ctx.fillStyle = '#0d090b';
    ctx.fillRect(0, ch * 0.62, cw, ch);

    drawCardGlints(dt, t, state.activeFx === 'card_glint' ? 1 : 0.48);
  }

  function drawBgSefirah(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#0c0d14';
    ctx.fillRect(0, 0, cw, ch);

    // Overhead crimson stars constellation
    for (var i = 0; i < MAX_STARS; i++) {
      var st = starPool[i];
      var tw = 0.45 + 0.55 * Math.sin(t * st.spd + st.phase);
      var sx = st.x * cw;
      var sy = st.y * ch;
      if (i % 4 === 0) {
        drawSprite(s.crimson, sx, sy, 22 + st.r * 8, 0.45 * tw);
      }
      ctx.fillStyle = i % 3 === 0 ? '#ff6c7c' : '#e2d8f0';
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Luminous haze behind Mr. Fool's seat
    drawSprite(s.gold, cw * 0.5, ch * 0.34, 290, 0.24);
    drawSprite(s.crimson, cw * 0.5, ch * 0.12, 240, 0.16);

    // Infinite drifting gray fog banks
    drawFogLayer(dt, 0.52);

    // Long perspective bronze Tarot Table + high-back throne silhouettes
    var tyTop = ch * 0.46;
    var tyBot = ch * 0.78;
    ctx.fillStyle = '#1b1412';
    ctx.beginPath();
    ctx.moveTo(cw * 0.34, tyTop);
    ctx.lineTo(cw * 0.66, tyTop);
    ctx.lineTo(cw * 0.92, tyBot);
    ctx.lineTo(cw * 0.08, tyBot);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 174, 102, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner bronze inlay line
    ctx.strokeStyle = 'rgba(245, 221, 162, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cw * 0.38, tyTop + 12);
    ctx.lineTo(cw * 0.62, tyTop + 12);
    ctx.lineTo(cw * 0.84, tyBot - 16);
    ctx.lineTo(cw * 0.16, tyBot - 16);
    ctx.closePath();
    ctx.stroke();

    drawMotes(dt, t, s.gold, 0.45);
  }

  function drawBgAudreyEstate(dt, t) {
    var s = ensureSprites();
    ctx.fillStyle = '#19140e';
    ctx.fillRect(0, 0, cw, ch);

    // Warm sunlit upper conservatory glow
    drawSprite(s.gold, cw * 0.5, ch * 0.16, cw * 1.15, 0.32);

    // Ivory archway silhouettes
    ctx.strokeStyle = 'rgba(240, 224, 186, 0.28)';
    ctx.lineWidth = 4;
    for (var i = 0; i < 3; i++) {
      var ax = cw * (0.16 + i * 0.34);
      var ar = cw * 0.14;
      ctx.beginPath();
      ctx.arc(ax, ch * 0.28, ar, Math.PI, 0);
      ctx.lineTo(ax + ar, ch * 0.68);
      ctx.lineTo(ax - ar, ch * 0.68);
      ctx.closePath();
      ctx.stroke();
    }

    // Slanted warm golden afternoon shafts
    ctx.fillStyle = 'rgba(255, 232, 168, 0.08)';
    ctx.beginPath();
    ctx.moveTo(cw * 0.18, 0);
    ctx.lineTo(cw * 0.46, 0);
    ctx.lineTo(cw * 0.78, ch * 0.85);
    ctx.lineTo(cw * 0.36, ch * 0.85);
    ctx.closePath();
    ctx.fill();

    // Glittering chandelier silhouette
    var chx = cw * 0.5;
    var chy = ch * 0.14 + Math.sin(t * 0.6) * 2;
    ctx.strokeStyle = 'rgba(245, 218, 138, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(chx, 0);
    ctx.lineTo(chx, chy);
    ctx.moveTo(chx - 52, chy + 12);
    ctx.quadraticCurveTo(chx, chy + 28, chx + 52, chy + 12);
    ctx.stroke();
    var cDots = [-46, -24, 0, 24, 46];
    for (var d = 0; d < cDots.length; d++) {
      var pulse = 0.75 + 0.25 * Math.sin(t * 3.1 + d * 1.4);
      drawSprite(s.gold, chx + cDots[d], chy + 16 + (d === 2 ? 6 : 0), 34 * pulse, 0.55);
    }

    // Polished marble floor horizon
    ctx.fillStyle = '#0f0c09';
    ctx.fillRect(0, ch * 0.66, cw, ch);

    drawMotes(dt, t, s.gold, 0.75);
  }

  /* -------------------- PARTICLE LAYER HELPERS -------------------- */
  function drawRain(dt, intensity) {
    var count = Math.round(MAX_RAIN * intensity);
    ctx.strokeStyle = 'rgba(186, 210, 238, 0.34)';
    ctx.lineWidth = intensity > 0.8 ? 1.5 : 1.1;
    ctx.beginPath();
    for (var i = 0; i < count; i++) {
      var r = rainPool[i];
      r.y += dt * r.spd * (intensity > 0.8 ? 1.45 : 1.0);
      r.x -= dt * 0.18 * (intensity > 0.8 ? 1.3 : 1.0);
      if (r.y > 1.06) { r.y = -0.05; r.x = Math.random() * 1.2; }
      if (r.x < -0.1) r.x += 1.2;
      var rx = r.x * cw;
      var ry = r.y * ch;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - r.len * 0.24, ry + r.len);
    }
    ctx.stroke();
  }

  function drawEmbers(dt, t, intensity, flameMode) {
    var s = ensureSprites();
    var count = Math.round(MAX_EMBERS * intensity);
    for (var i = 0; i < count; i++) {
      var e = emberPool[i];
      e.y -= dt * e.vy;
      e.x += dt * e.vx + Math.sin(t * 2.4 + e.phase) * dt * 0.018;
      if (e.burst) {
        e.life -= dt * 0.45;
        if (e.life <= 0) {
          e.burst = false;
          e.y = 0.98;
          e.x = Math.random();
          e.vy = 0.07 + Math.random() * 0.16;
          e.size = 10 + Math.random() * 20;
          e.life = 0.5 + Math.random() * 0.5;
        }
      } else if (e.y < -0.05) {
        e.y = 0.95 + Math.random() * 0.12;
        e.x = flameMode ? 0.15 + Math.random() * 0.7 : 0.25 + Math.random() * 0.5;
        e.life = 0.7 + Math.random() * 0.3;
      }
      drawSprite(flameMode ? s.flame : s.amber, e.x * cw, e.y * ch, e.size, Math.min(0.85, e.life));
    }
  }

  function drawMotes(dt, t, sprite, alphaScale) {
    for (var i = 0; i < MAX_MOTES; i++) {
      var m = motePool[i];
      m.y -= dt * m.vy;
      m.x += Math.sin(t * 0.9 + m.phase) * dt * m.drift;
      if (m.y < -0.04) { m.y = 1.04; m.x = Math.random(); }
      if (m.x < -0.04) m.x = 1.04;
      if (m.x > 1.04) m.x = -0.04;
      var tw = 0.5 + 0.5 * Math.sin(t * 1.8 + m.phase);
      drawSprite(sprite, m.x * cw, m.y * ch, m.size, tw * 0.6 * alphaScale);
    }
  }

  function drawFogLayer(dt, alphaScale) {
    var s = ensureSprites();
    for (var i = 0; i < MAX_FOG; i++) {
      var f = fogPool[i];
      f.x += dt * f.spd;
      if (f.x > 1.35) f.x = -0.35;
      if (f.x < -0.35) f.x = 1.35;
      drawSprite(s.fog, f.x * cw, f.y * ch, cw * f.rx * 2.2, f.alpha * alphaScale);
    }
  }

  function drawRipples(dt, strokeHex) {
    ctx.strokeStyle = strokeHex;
    ctx.lineWidth = 1.8;
    for (var i = 0; i < MAX_RIPPLES; i++) {
      var rp = ripplePool[i];
      if (!rp.active) continue;
      rp.r += dt * 78;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
      if (rp.alpha <= 0.01) {
        rp.active = false;
        continue;
      }
      ctx.globalAlpha = rp.alpha * 0.6;
      ctx.beginPath();
      ctx.arc(rp.x * cw, rp.y * ch, rp.r, 0, 6.283);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawCardGlints(dt, t, intensity) {
    var count = Math.round(MAX_GLINTS * intensity);
    for (var i = 0; i < count; i++) {
      var g = glintPool[i];
      g.y += dt * g.vy;
      g.rot += dt * g.vrot;
      if (g.y < -0.05) g.y = 1.05;
      if (g.y > 1.05) g.y = -0.05;
      var tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + g.phase));
      ctx.save();
      ctx.translate(g.x * cw, g.y * ch);
      ctx.rotate(g.rot);
      ctx.globalAlpha = tw * 0.85;
      ctx.fillStyle = g.crimson ? '#ee5c68' : '#f5dda2';
      ctx.beginPath();
      ctx.moveTo(0, -g.size);
      ctx.lineTo(g.size * 0.55, 0);
      ctx.lineTo(0, g.size);
      ctx.lineTo(-g.size * 0.55, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function renderStageCanvas(dt) {
    var t = elapsed;
    switch (state.activeBg) {
      case 'washroom_ritual': drawBgWashroom(dt, t); break;
      case 'forest_night': drawBgForest(dt, t); break;
      case 'backlund_street': drawBgBacklund(dt, t); break;
      case 'detective_parlor': drawBgParlor(dt, t); break;
      case 'harvest_church': drawBgHarvestChurch(dt, t); break;
      case 'exhibition_hall': drawBgExhibition(dt, t); break;
      case 'sefirah_table': drawBgSefirah(dt, t); break;
      case 'audrey_estate': drawBgAudreyEstate(dt, t); break;
      default: drawBgBacklund(dt, t); break;
    }

    // Active Beat VFX overlays drawn right on canvas (zero blur!)
    if (state.activeFx === 'rain_heavy' && state.activeBg !== 'backlund_street') {
      drawRain(dt, 1);
    }
    if (state.activeFx === 'fog_swirl') {
      drawFogLayer(dt * 1.9, 0.72);
    }
    if (state.activeFx === 'flame' && state.activeBg !== 'washroom_ritual') {
      drawEmbers(dt, t, 1, true);
    }
    if (state.activeFx === 'card_glint' && state.activeBg !== 'exhibition_hall') {
      drawCardGlints(dt, t, 1);
    }
    if (state.activeFx === 'spirit_vision') {
      var s = ensureSprites();
      if (Math.random() < dt * 2.4) {
        spawnRipple(0.5, 0.44, Math.min(cw, ch) * 0.65, 'indigo');
      }
      drawRipples(dt, '#9ca8ff');
      drawMotes(dt, t, s.indigo, 0.9);
    }
    if (state.activeFx === 'whisper') {
      if (Math.random() < dt * 1.8) {
        spawnRipple(0.5, 0.42, Math.min(cw, ch) * 0.52, 'blue');
      }
      drawRipples(dt, '#9ad8ff');
    }
  }

  /* -------------------- MINIATURE CARD SVG ATMOSPHERES -------------------- */
  function buildCardAtmosphereSvg(bgId) {
    switch (bgId) {
      case 'washroom_ritual':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#0d121d"/>' +
          '<rect x="78" y="16" width="84" height="72" fill="#182438" stroke="#c9a24b" stroke-width="2.5"/>' +
          '<circle cx="120" cy="52" r="22" fill="none" stroke="#85cfff" stroke-opacity="0.5" stroke-width="1.5"/>' +
          '<circle cx="120" cy="52" r="34" fill="none" stroke="#85cfff" stroke-opacity="0.25" stroke-width="1.2"/>' +
          '<rect x="116" y="88" width="8" height="22" fill="#e6d6b8"/>' +
          '<ellipse cx="120" cy="82" rx="4" ry="8" fill="#ffb84d"/>' +
          '<circle cx="52" cy="108" r="3" fill="#ff7832" opacity="0.8"/>' +
          '<circle cx="188" cy="100" r="2.5" fill="#ffba52" opacity="0.85"/>' +
          '<rect y="108" width="240" height="27" fill="#07090f"/></svg>';
      case 'forest_night':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#09131e"/>' +
          '<circle cx="176" cy="34" r="18" fill="#e4effa"/>' +
          '<circle cx="183" cy="30" r="15" fill="#09131e"/>' +
          '<polygon points="34,12 10,120 58,120" fill="#060c14"/>' +
          '<polygon points="78,24 52,124 104,124" fill="#0b1824"/>' +
          '<polygon points="154,18 126,124 182,124" fill="#070f18"/>' +
          '<polygon points="212,26 184,124 240,124" fill="#050a10"/>' +
          '<ellipse cx="44" cy="94" rx="3" ry="2" fill="#ffb833"/>' +
          '<ellipse cx="56" cy="94" rx="3" ry="2" fill="#ffb833"/>' +
          '<rect y="112" width="240" height="23" fill="#04080d" opacity="0.9"/></svg>';
      case 'backlund_street':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#12141c"/>' +
          '<rect x="158" y="24" width="28" height="72" fill="#090a0f"/>' +
          '<polygon points="154,24 172,6 190,24" fill="#090a0f"/>' +
          '<circle cx="172" cy="40" r="7" fill="#f3d689"/>' +
          '<rect x="0" y="54" width="240" height="44" fill="#0a0c12"/>' +
          '<rect x="38" y="42" width="4" height="60" fill="#050609"/>' +
          '<circle cx="40" cy="40" r="22" fill="#e6b355" opacity="0.28"/>' +
          '<circle cx="40" cy="40" r="5" fill="#ffdf8a"/>' +
          '<line x1="90" y1="8" x2="78" y2="38" stroke="#9dbbd8" stroke-opacity="0.35"/>' +
          '<line x1="130" y1="20" x2="118" y2="54" stroke="#9dbbd8" stroke-opacity="0.35"/>' +
          '<line x1="205" y1="12" x2="193" y2="48" stroke="#9dbbd8" stroke-opacity="0.35"/>' +
          '<rect y="94" width="240" height="41" fill="#14161f"/></svg>';
      case 'detective_parlor':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#1c140f"/>' +
          '<path d="M90,118 L90,74 A30,30 0 0,1 150,74 L150,118 Z" fill="#0b0705" stroke="#c99b4f" stroke-width="2"/>' +
          '<ellipse cx="120" cy="98" rx="18" ry="14" fill="#ff9436" opacity="0.72"/>' +
          '<ellipse cx="120" cy="100" rx="9" ry="9" fill="#ffe188"/>' +
          '<path d="M36,34 Q100,56 126,24 T204,40" fill="none" stroke="#f5dda2" stroke-opacity="0.4" stroke-width="1.2"/>' +
          '<circle cx="36" cy="34" r="3" fill="#f5dda2"/>' +
          '<circle cx="126" cy="24" r="3.5" fill="#f5dda2"/>' +
          '<circle cx="204" cy="40" r="3" fill="#f5dda2"/></svg>';
      case 'harvest_church':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#17120e"/>' +
          '<circle cx="120" cy="46" r="34" fill="#291f17" stroke="#e2ba60" stroke-width="2.5"/>' +
          '<circle cx="120" cy="46" r="22" fill="#b83242" opacity="0.72"/>' +
          '<circle cx="120" cy="46" r="12" fill="#f6d884"/>' +
          '<polygon points="94,76 146,76 206,135 34,135" fill="#f5d98a" opacity="0.16"/>' +
          '<rect x="0" y="0" width="24" height="135" fill="#0b0806"/>' +
          '<rect x="216" y="0" width="24" height="135" fill="#0b0806"/></svg>';
      case 'exhibition_hall':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#171113"/>' +
          '<path d="M0,104 Q120,-12 240,104" fill="none" stroke="#d9b263" stroke-opacity="0.35" stroke-width="1.5"/>' +
          '<circle cx="42" cy="36" r="18" fill="none" stroke="#d9b263" stroke-opacity="0.55" stroke-width="3" stroke-dasharray="6 4"/>' +
          '<circle cx="198" cy="38" r="22" fill="none" stroke="#d9b263" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="7 5"/>' +
          '<rect x="98" y="48" width="44" height="54" fill="rgba(235,220,190,0.08)" stroke="#e0b354" stroke-width="1.5"/>' +
          '<polygon points="120,62 128,74 120,86 112,74" fill="#ee5c68"/>' +
          '<rect y="102" width="240" height="33" fill="#0c080a"/></svg>';
      case 'sefirah_table':
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#0f111a"/>' +
          '<circle cx="44" cy="24" r="2.2" fill="#ee5c68"/>' +
          '<circle cx="120" cy="18" r="3" fill="#ee5c68"/>' +
          '<circle cx="192" cy="28" r="2.2" fill="#f5dda2"/>' +
          '<circle cx="80" cy="36" r="1.8" fill="#d8d2ea"/>' +
          '<ellipse cx="120" cy="64" rx="110" ry="26" fill="#9ca2ba" opacity="0.16"/>' +
          '<polygon points="82,76 158,76 218,132 22,132" fill="#1e1513" stroke="#d9b263" stroke-width="2"/></svg>';
      case 'audrey_estate':
      default:
        return '<svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice">' +
          '<rect width="240" height="135" fill="#1e1811"/>' +
          '<polygon points="48,0 136,0 210,135 90,135" fill="#f8dc94" opacity="0.14"/>' +
          '<path d="M24,116 L24,52 A28,28 0 0,1 80,52 L80,116" fill="none" stroke="#ecd9b0" stroke-opacity="0.32" stroke-width="2"/>' +
          '<path d="M160,116 L160,52 A28,28 0 0,1 216,52 L216,116" fill="none" stroke="#ecd9b0" stroke-opacity="0.32" stroke-width="2"/>' +
          '<line x1="120" y1="0" x2="120" y2="28" stroke="#f5dda2" stroke-width="2"/>' +
          '<path d="M92,30 Q120,44 148,30" fill="none" stroke="#f5dda2" stroke-width="2"/>' +
          '<circle cx="102" cy="32" r="4" fill="#ffe89c"/>' +
          '<circle cx="120" cy="38" r="5" fill="#ffe89c"/>' +
          '<circle cx="138" cy="32" r="4" fill="#ffe89c"/></svg>';
    }
  }

  /* -------------------- CONSISTENT PROCEDURAL CHARACTER RENDERER -------------------- */
  function exprFaceSvg(expr, eyesCol, id) {
    var browL = 'M72,76 Q80,74 87,76';
    var browR = 'M93,76 Q100,74 108,76';
    var eyeH = 4.2;
    var mouth = 'M83,104 Q90,106 97,104';

    switch (expr) {
      case 'shock':
        browL = 'M72,72 Q80,66 87,72';
        browR = 'M93,72 Q100,66 108,72';
        eyeH = 6.2;
        mouth = 'M84,104 Q90,113 96,104 Q90,100 84,104 Z';
        break;
      case 'smirk':
        browL = 'M72,76 Q80,74 87,77';
        browR = 'M93,75 Q100,70 108,74';
        eyeH = 3.8;
        mouth = 'M83,105 Q92,109 100,101';
        break;
      case 'focus':
        browL = 'M72,74 L87,79';
        browR = 'M108,74 L93,79';
        eyeH = 3.3;
        mouth = 'M84,105 L96,105';
        break;
      case 'warn':
        browL = 'M72,73 L87,78';
        browR = 'M108,73 L93,78';
        eyeH = 4.6;
        mouth = 'M83,108 Q90,102 97,108';
        break;
      case 'awe':
        browL = 'M72,71 Q80,67 87,72';
        browR = 'M93,72 Q100,67 108,71';
        eyeH = 5.4;
        mouth = 'M86,105 A4,4.5 0 1,0 94,105 A4,4.5 0 1,0 86,105';
        break;
      case 'calm':
      default:
        break;
    }

    var isFors = id === 'fors';
    if (isFors && expr === 'calm') eyeH = 2.8;

    return '<path d="' + browL + '" fill="none" stroke="#241b16" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="' + browR + '" fill="none" stroke="#241b16" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="80" cy="86" rx="4.2" ry="' + eyeH + '" fill="#f7f4ee"/>' +
      '<ellipse cx="100" cy="86" rx="4.2" ry="' + eyeH + '" fill="#f7f4ee"/>' +
      '<circle cx="80" cy="86" r="2.7" fill="' + esc(eyesCol) + '"/>' +
      '<circle cx="100" cy="86" r="2.7" fill="' + esc(eyesCol) + '"/>' +
      '<circle cx="81" cy="85" r="0.9" fill="#ffffff"/>' +
      '<circle cx="101" cy="85" r="0.9" fill="#ffffff"/>' +
      '<path d="M90,89 L88,97 L92,98" fill="none" stroke="rgba(90,56,40,0.35)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="' + mouth + '" fill="' + (expr === 'shock' || expr === 'awe' ? '#4a1d22' : 'none') + '" stroke="#5a332d" stroke-width="2" stroke-linecap="round"/>';
  }

  function buildSusieSvg(expr) {
    var earTilt = expr === 'shock' ? -10 : 0;
    return '<svg class="ep-actor-svg compact-pet" viewBox="0 0 150 150" aria-hidden="true">' +
      '<ellipse cx="75" cy="140" rx="48" ry="8" fill="rgba(0,0,0,0.45)"/>' +
      // Wagging tail
      '<path d="M108,108 Q134,88 128,66" fill="none" stroke="#d99f4c" stroke-width="11" stroke-linecap="round"/>' +
      // Body
      '<ellipse cx="76" cy="112" rx="34" ry="26" fill="#d9a04e"/>' +
      '<ellipse cx="72" cy="116" rx="22" ry="18" fill="#f0c87d"/>' +
      // Legs
      '<rect x="52" y="122" width="12" height="18" rx="6" fill="#c98e3d"/>' +
      '<rect x="82" y="122" width="12" height="18" rx="6" fill="#c98e3d"/>' +
      // Velvet collar + brass tag
      '<rect x="50" y="88" width="44" height="8" rx="4" fill="#942b38"/>' +
      '<circle cx="72" cy="100" r="5" fill="#f6d794" stroke="#7d5a1c" stroke-width="1"/>' +
      // Head
      '<ellipse cx="72" cy="64" rx="28" ry="25" fill="#e2ad5c"/>' +
      // Floppy ears
      '<path d="M48,54 Q30,68 38,94 Q50,90 52,68 Z" fill="#c48735" transform="rotate(' + earTilt + ' 48 54)"/>' +
      '<path d="M96,54 Q114,68 106,94 Q94,90 92,68 Z" fill="#c48735" transform="rotate(' + (-earTilt) + ' 96 54)"/>' +
      // Snout & nose
      '<ellipse cx="72" cy="72" rx="14" ry="11" fill="#f5d493"/>' +
      '<ellipse cx="72" cy="68" rx="6" ry="4.5" fill="#2b1b12"/>' +
      // Friendly eyes
      '<circle cx="60" cy="58" r="4" fill="#2c1910"/>' +
      '<circle cx="84" cy="58" r="4" fill="#2c1910"/>' +
      '<circle cx="61.5" cy="56.5" r="1.4" fill="#fff"/>' +
      '<circle cx="85.5" cy="56.5" r="1.4" fill="#fff"/>' +
      '<path d="M64,76 Q72,82 80,76" fill="none" stroke="#4d311c" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  function buildBlackCatSvg(expr) {
    var arch = expr === 'shock' || expr === 'warn' ? -10 : 0;
    return '<svg class="ep-actor-svg compact-pet" viewBox="0 0 150 150" aria-hidden="true">' +
      '<ellipse cx="75" cy="140" rx="44" ry="8" fill="rgba(0,0,0,0.52)"/>' +
      // Flicking tail
      '<path d="M104,114 Q136,88 122,48 Q118,36 128,32" fill="none" stroke="#181b24" stroke-width="8" stroke-linecap="round"/>' +
      // Sleek arched body
      '<path d="M40,136 L44,104 Q72,' + (76 + arch) + ' 104,102 L106,136 L94,136 L90,116 Q72,110 56,116 L52,136 Z" fill="#141720" stroke="#2d3242" stroke-width="1.5"/>' +
      // Head
      '<ellipse cx="52" cy="76" rx="22" ry="19" fill="#141720" stroke="#2d3242" stroke-width="1.5"/>' +
      // Pointed ears
      '<polygon points="34,64 38,38 52,58" fill="#141720" stroke="#2d3242" stroke-width="1.5"/>' +
      '<polygon points="54,58 68,38 72,64" fill="#141720" stroke="#2d3242" stroke-width="1.5"/>' +
      // Inner amber ear glint
      '<polygon points="39,58 41,45 48,57" fill="#3a2c18"/>' +
      '<polygon points="58,57 65,45 67,58" fill="#3a2c18"/>' +
      // Glowing amber eyes
      '<ellipse cx="44" cy="76" rx="6" ry="' + (expr === 'shock' ? 5.2 : 3.6) + '" fill="#ffbe38"/>' +
      '<ellipse cx="62" cy="76" rx="6" ry="' + (expr === 'shock' ? 5.2 : 3.6) + '" fill="#ffbe38"/>' +
      '<ellipse cx="44" cy="76" rx="1.6" ry="3.4" fill="#120c05"/>' +
      '<ellipse cx="62" cy="76" rx="1.6" ry="3.4" fill="#120c05"/>' +
      // Whiskers
      '<path d="M36,84 L18,80 M36,87 L18,89 M68,84 L86,80 M68,87 L86,89" stroke="#6f7485" stroke-width="1" opacity="0.65"/>' +
      '</svg>';
  }

  function buildHumanSvg(cast, expr) {
    var id = cast.id;
    var skin = cast.skin || '#ebd4be';
    var hair = cast.hair || '#1d1a1a';
    var eyes = cast.eyes || '#4a3525';
    var col = cast.color || '#c9a24b';
    var acc = cast.accent || '#f3d98b';

    var torsoFill = '#1b1822';
    var lapelFill = col;
    var shoulderW = 54;
    if (id === 'utravsky') { torsoFill = '#4c3626'; lapelFill = '#d6ad5a'; shoulderW = 74; }
    else if (id === 'audrey') { torsoFill = '#ebe0c9'; lapelFill = '#e2be5a'; shoulderW = 48; }
    else if (id === 'emlyn') { torsoFill = '#2a121b'; lapelFill = '#b82d44'; }
    else if (id === 'alger') { torsoFill = '#162c42'; lapelFill = '#4aa0d9'; shoulderW = 60; }
    else if (id === 'derrick') { torsoFill = '#2e2a24'; lapelFill = '#e6b84c'; shoulderW = 56; }
    else if (id === 'isengard') { torsoFill = '#4f4030'; lapelFill = '#c7a474'; shoulderW = 58; }
    else if (id === 'kaslana') { torsoFill = '#272c36'; lapelFill = '#9eb4cc'; shoulderW = 50; }
    else if (id === 'fors') { torsoFill = '#2b2438'; lapelFill = '#a082eb'; shoulderW = 50; }
    else if (id === 'xio') { torsoFill = '#232029'; lapelFill = '#d18f4b'; shoulderW = 46; }
    else if (id === 'sharron') { torsoFill = '#15161f'; lapelFill = '#b8c8df'; shoulderW = 46; }
    else if (id === 'roselle') { torsoFill = '#3b151e'; lapelFill = '#e6bc55'; shoulderW = 62; }
    else if (id === 'capus') { torsoFill = '#1f1624'; lapelFill = '#8c5c9c'; shoulderW = 56; }
    else if (id === 'adel') { torsoFill = '#707880'; lapelFill = '#b0bac4'; shoulderW = 50; }
    else if (id === 'stuart') { torsoFill = '#2e3828'; lapelFill = '#95b882'; shoulderW = 52; }
    else if (id === 'maric') { torsoFill = '#1c2020'; lapelFill = '#7a8f85'; shoulderW = 54; }

    var parts = ['<svg class="ep-actor-svg" viewBox="0 0 180 256" aria-hidden="true">'];

    // Soft ground shadow
    parts.push('<ellipse cx="90" cy="248" rx="' + (shoulderW + 4) + '" ry="7" fill="rgba(0,0,0,0.45)"/>');

    // Back dawn/radiance halos
    if (id === 'utravsky' || id === 'derrick' || id === 'roselle') {
      parts.push('<circle cx="90" cy="84" r="' + (id === 'utravsky' ? 54 : 46) + '" fill="none" stroke="' + esc(acc) + '" stroke-width="2" stroke-opacity="0.65" stroke-dasharray="' + (id === 'derrick' ? '5 4' : 'none') + '"/>');
      parts.push('<circle cx="90" cy="84" r="40" fill="' + esc(acc) + '" opacity="0.14"/>');
    }

    // Long back hair (Audrey / Fors / Sharron / Kaslana)
    if (id === 'audrey') {
      parts.push('<path d="M52,72 Q40,128 48,188 L132,188 Q140,128 128,72 Z" fill="' + esc(hair) + '"/>');
    } else if (id === 'fors') {
      parts.push('<path d="M54,68 Q46,118 52,162 L128,162 Q134,118 126,68 Z" fill="' + esc(hair) + '"/>');
    } else if (id === 'sharron') {
      parts.push('<path d="M56,74 Q48,118 56,158 L124,158 Q132,118 124,74 Z" fill="' + esc(hair) + '"/>');
    } else if (id === 'kaslana') {
      parts.push('<path d="M56,74 Q54,110 60,138 L120,138 Q126,110 124,74 Z" fill="' + esc(hair) + '"/>');
    }

    // Hood behind Capus
    if (id === 'capus') {
      parts.push('<path d="M44,126 Q42,36 90,34 Q138,36 136,126 Z" fill="#17101c" stroke="#5b3b66" stroke-width="2"/>');
    }

    // Torso / Coat / Gown
    parts.push('<path d="M' + (90 - shoulderW) + ',148 Q' + (90 - shoulderW - 6) + ',202 ' + (90 - shoulderW + 2) + ',248 L' + (90 + shoulderW - 2) + ',248 Q' + (90 + shoulderW + 6) + ',202 ' + (90 + shoulderW) + ',148 Q120,126 90,124 Q60,126 ' + (90 - shoulderW) + ',148 Z" fill="' + esc(torsoFill) + '" stroke="rgba(245,221,162,0.22)" stroke-width="1.2"/>');

    // Collar / Lapel / Cravat / Stole
    if (id === 'audrey') {
      parts.push('<path d="M68,128 L90,164 L112,128 Z" fill="#fff7e6"/>');
      parts.push('<circle cx="90" cy="128" r="3" fill="#fff"/><circle cx="82" cy="127" r="2.6" fill="#fff"/><circle cx="98" cy="127" r="2.6" fill="#fff"/>');
    } else if (id === 'utravsky') {
      parts.push('<path d="M72,126 L90,240 L108,126 Z" fill="#3a281c"/>');
      // Wooden prayer beads
      for (var bd = 0; bd < 7; bd++) {
        var bx = 72 + bd * 6;
        var by = 136 + Math.sin((bd / 6) * Math.PI) * 26;
        parts.push('<circle cx="' + bx + '" cy="' + by + '" r="3.4" fill="#a87642" stroke="#422913" stroke-width="0.8"/>');
      }
    } else if (id === 'emlyn') {
      parts.push('<path d="M58,120 L74,158 L90,136 L106,158 L122,120 Z" fill="#6b1526" stroke="#e05c72" stroke-width="1.2"/>');
    } else if (id === 'klein') {
      parts.push('<path d="M74,126 L90,174 L106,126 Z" fill="#f0e8d8"/>');
      parts.push('<path d="M86,128 L94,128 L92,162 L88,162 Z" fill="#231c1e"/>');
      parts.push('<path d="M90,174 Q112,188 124,174" fill="none" stroke="#d9b263" stroke-width="1.5"/>');
    } else {
      parts.push('<path d="M74,126 L90,168 L106,126 Z" fill="' + esc(lapelFill) + '" opacity="0.88"/>');
    }

    // Neck
    parts.push('<rect x="80" y="108" width="20" height="24" rx="8" fill="' + esc(skin) + '"/>');

    // Head
    parts.push('<ellipse cx="90" cy="84" rx="28" ry="33" fill="' + esc(skin) + '"/>');

    // Roselle glowing golden mask
    if (id === 'roselle') {
      parts.push('<path d="M64,74 Q90,64 116,74 L112,102 Q90,116 68,102 Z" fill="rgba(245,212,118,0.88)" stroke="#fff0b8" stroke-width="1.5"/>');
    }

    // Hair bangs / front
    if (id === 'klein' || id === 'emlyn' || id === 'maric' || id === 'stuart' || id === 'alger' || id === 'derrick' || id === 'isengard' || id === 'adel') {
      parts.push('<path d="M61,76 Q64,46 90,46 Q116,46 119,76 Q106,62 90,64 Q74,62 61,76 Z" fill="' + esc(hair) + '"/>');
    } else if (id === 'audrey' || id === 'fors' || id === 'sharron' || id === 'kaslana' || id === 'xio') {
      parts.push('<path d="M58,82 Q58,46 90,46 Q122,46 122,82 Q112,58 90,62 Q68,58 58,82 Z" fill="' + esc(hair) + '"/>');
    } else if (id === 'utravsky') {
      parts.push('<path d="M59,74 Q64,48 90,48 Q116,48 121,74 Q108,60 90,60 Q72,60 59,74 Z" fill="' + esc(hair) + '"/>');
      // Gentle beard
      parts.push('<path d="M63,92 Q64,126 90,130 Q116,126 117,92 Q106,108 90,108 Q74,108 63,92 Z" fill="' + esc(hair) + '"/>');
    }

    // Face expression
    if (id === 'roselle') {
      parts.push('<ellipse cx="79" cy="84" rx="5" ry="2.6" fill="#fff7d6"/>');
      parts.push('<ellipse cx="101" cy="84" rx="5" ry="2.6" fill="#fff7d6"/>');
    } else {
      parts.push(exprFaceSvg(expr, eyes, id));
    }

    // Isengard neat mustache
    if (id === 'isengard') {
      parts.push('<path d="M76,101 Q84,96 90,101 Q96,96 104,101" fill="none" stroke="#4a3e33" stroke-width="3.6" stroke-linecap="round"/>');
    }

    // Klein gold-rimmed glasses
    if (id === 'klein') {
      parts.push('<circle cx="80" cy="86" r="8" fill="none" stroke="#d9b263" stroke-width="1.3"/>');
      parts.push('<circle cx="100" cy="86" r="8" fill="none" stroke="#d9b263" stroke-width="1.3"/>');
      parts.push('<line x1="88" y1="86" x2="92" y2="86" stroke="#d9b263" stroke-width="1.3"/>');
    }

    // Signature Hats
    if (id === 'klein') {
      parts.push('<rect x="52" y="50" width="76" height="8" rx="4" fill="#121016" stroke="#2c2630" stroke-width="1"/>');
      parts.push('<rect x="64" y="10" width="52" height="44" rx="4" fill="#15121a" stroke="#2c2630" stroke-width="1"/>');
      parts.push('<rect x="64" y="42" width="52" height="7" fill="#c9a24b"/>');
    } else if (id === 'isengard') {
      parts.push('<path d="M54,56 Q90,34 126,56 Z" fill="#6b5640" stroke="#3d3023" stroke-width="1.4"/>');
      parts.push('<rect x="50" y="54" width="80" height="6" rx="3" fill="#4f3e2d"/>');
    } else if (id === 'xio') {
      parts.push('<path d="M58,58 Q90,36 122,58 Z" fill="#2c2633" stroke="#d18f4b" stroke-width="1.2"/>');
    } else if (id === 'sharron') {
      parts.push('<path d="M52,68 Q56,36 90,36 Q124,36 128,68" fill="none" stroke="#181824" stroke-width="11"/>');
      parts.push('<circle cx="62" cy="54" r="5" fill="#9eaec7"/>');
      parts.push('<circle cx="118" cy="54" r="5" fill="#9eaec7"/>');
    } else if (id === 'audrey') {
      parts.push('<path d="M108,48 Q126,40 124,58 Q112,56 108,48 Z" fill="#e2be5a" stroke="#fff2c2" stroke-width="1"/>');
    } else if (id === 'roselle') {
      parts.push('<path d="M44,56 Q90,14 136,56 Q90,46 44,56 Z" fill="#1e1216" stroke="#f5cf6e" stroke-width="2"/>');
    } else if (id === 'capus') {
      parts.push('<path d="M46,120 Q46,38 90,38 Q134,38 134,120" fill="none" stroke="#6b4775" stroke-width="6" opacity="0.65"/>');
    }

    // Signature Props / Accessories
    if (id === 'klein') {
      parts.push('<line x1="138" y1="158" x2="146" y2="246" stroke="#5e4326" stroke-width="5" stroke-linecap="round"/>');
      parts.push('<circle cx="138" cy="154" r="7" fill="#d9b263"/>');
    } else if (id === 'fors') {
      parts.push('<circle cx="134" cy="166" r="14" fill="rgba(140,188,255,0.22)"/>');
      parts.push('<path d="M134,154 L134,178 M128,160 L140,160 M129,174 L134,174" stroke="#9ad0ff" stroke-width="2.4" stroke-linecap="round"/>');
    } else if (id === 'isengard') {
      parts.push('<circle cx="132" cy="162" r="11" fill="rgba(220,238,255,0.18)" stroke="#d9b263" stroke-width="2.5"/>');
      parts.push('<line x1="140" y1="170" x2="152" y2="188" stroke="#6e4b2a" stroke-width="4" stroke-linecap="round"/>');
    } else if (id === 'xio') {
      parts.push('<polygon points="72,158 76,166 84,167 78,172 80,180 72,175 64,180 66,172 60,167 68,166" fill="#f5c97a" stroke="#7d531b" stroke-width="1"/>');
    } else if (id === 'capus') {
      parts.push('<rect x="122" y="156" width="22" height="8" rx="4" fill="#c7834c" stroke="#5e3616" stroke-width="1"/>');
    } else if (id === 'audrey') {
      parts.push('<path d="M122,190 L148,160 A26,26 0 0,1 158,188 Z" fill="#f5e7c1" stroke="#c99e42" stroke-width="1.2"/>');
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function buildActorHtml(cast, expr, extraScale) {
    if (!cast || cast.id === 'narrator') return '';
    if (cast.portrait) {
      return '<div class="ep-actor-portrait-wrap">' +
        '<img src="' + esc(cast.portrait) + '" alt="' + esc(cast.name) + '" onerror="this.style.opacity=0.15"/>' +
        (cast.id === 'amon' ? '<span class="ep-actor-monocle-ring"></span>' : '') +
        '</div>';
    }
    if (cast.id === 'susie') return buildSusieSvg(expr);
    if (cast.id === 'black_cat') return buildBlackCatSvg(expr);
    return buildHumanSvg(cast, expr);
  }

  function buildMiniBadgeHtml(castId) {
    var cast = getData().CAST[castId];
    if (!cast || castId === 'narrator') return '';
    if (cast.portrait) {
      return '<span class="ep-cast-badge" title="' + esc(cast.name) + '">' +
        '<img src="' + esc(cast.portrait) + '" alt="' + esc(cast.name) + '"/></span>';
    }
    if (castId === 'susie') {
      return '<span class="ep-cast-badge" title="' + esc(cast.name) + '" style="background:#261a0e">' +
        '<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="11" fill="#e2ad5c"/><ellipse cx="10" cy="23" rx="4" ry="8" fill="#b87b2d"/><ellipse cx="30" cy="23" rx="4" ry="8" fill="#b87b2d"/><circle cx="16" cy="19" r="2" fill="#2c1910"/><circle cx="24" cy="19" r="2" fill="#2c1910"/><circle cx="20" cy="25" r="2.6" fill="#2b1b12"/></svg></span>';
    }
    if (castId === 'black_cat') {
      return '<span class="ep-cast-badge" title="' + esc(cast.name) + '" style="background:#0c0d14">' +
        '<svg viewBox="0 0 40 40"><polygon points="10,18 12,6 19,16" fill="#181c26"/><polygon points="21,16 28,6 30,18" fill="#181c26"/><circle cx="20" cy="24" r="10" fill="#181c26"/><ellipse cx="16" cy="23" rx="2.8" ry="1.8" fill="#ffbe38"/><ellipse cx="24" cy="23" rx="2.8" ry="1.8" fill="#ffbe38"/></svg></span>';
    }
    var hatSvg = '';
    if (castId === 'klein') hatSvg = '<rect x="11" y="4" width="18" height="10" fill="#15121a"/><rect x="7" y="13" width="26" height="3" fill="#c9a24b"/>';
    else if (castId === 'utravsky') hatSvg = '<circle cx="20" cy="20" r="16" fill="none" stroke="#fff0b5" stroke-width="1.8" opacity="0.7"/>';
    else if (castId === 'isengard') hatSvg = '<path d="M9,16 Q20,6 31,16 Z" fill="#6b5640"/>';
    else if (castId === 'sharron') hatSvg = '<path d="M9,20 Q20,4 31,20" fill="none" stroke="#181824" stroke-width="4.5"/>';
    return '<span class="ep-cast-badge" title="' + esc(cast.name) + '" style="border-color:' + esc(cast.color || '#d9b263') + '">' +
      '<svg viewBox="0 0 40 40">' +
      '<rect width="40" height="40" fill="#14101c"/>' +
      '<ellipse cx="20" cy="36" rx="13" ry="9" fill="' + esc(cast.color || '#2a2232') + '"/>' +
      '<circle cx="20" cy="21" r="9.5" fill="' + esc(cast.skin || '#ebd4be') + '"/>' +
      '<path d="M10.5,20 Q12,10 20,10 Q28,10 29.5,20 Q24,15 20,15 Q16,15 10.5,20 Z" fill="' + esc(cast.hair || '#1d1a1a') + '"/>' +
      hatSvg +
      '<circle cx="16.8" cy="21.5" r="1.4" fill="' + esc(cast.eyes || '#2c1f1a') + '"/>' +
      '<circle cx="23.2" cy="21.5" r="1.4" fill="' + esc(cast.eyes || '#2c1f1a') + '"/>' +
      '</svg></span>';
  }

  /* -------------------- SHELF VIEW -------------------- */
  function renderShelf() {
    if (!state.mountedContainer) return;
    var D = getData();
    var batches = D.BATCHES || [];
    if (!batches.length) {
      state.mountedContainer.innerHTML = '<div class="ep-empty-state">No chapter batches loaded yet.</div>';
      return;
    }

    var activeBatch = null;
    for (var i = 0; i < batches.length; i++) {
      if (batches[i].id === state.activeBatchId) { activeBatch = batches[i]; break; }
    }
    if (!activeBatch) {
      activeBatch = batches[0];
      state.activeBatchId = activeBatch.id;
    }

    var eps = activeBatch.episodes || [];
    var watchedCount = 0;
    for (var j = 0; j < eps.length; j++) {
      if (isWatched(eps[j].ch)) watchedCount++;
    }
    var pct = eps.length ? Math.round((watchedCount / eps.length) * 100) : 0;

    var continueCh = null;
    if (state.progress.lastCh != null && findEpisode(state.progress.lastCh)) {
      continueCh = state.progress.lastCh;
    } else if (eps.length) {
      continueCh = eps[0].ch;
    }

    var pillsHtml = '';
    for (var b = 0; b < batches.length; b++) {
      var bt = batches[b];
      var isFuture = !bt.episodes || bt.episodes.length === 0;
      pillsHtml += '<button type="button" class="ep-batch-pill' +
        (bt.id === activeBatch.id ? ' active' : '') +
        (isFuture ? ' future' : '') +
        '" data-batch-id="' + esc(bt.id) + '">' + esc(bt.label) + '</button>';
    }

    var cardsHtml = '';
    if (!eps.length) {
      cardsHtml = '<div class="ep-empty-state">This batch is being scribed above the Gray Fog.<br/>Check back soon for new animated chapters.</div>';
    } else {
      for (var k = 0; k < eps.length; k++) {
        var ep = eps[k];
        var watched = isWatched(ep.ch);
        var isLast = state.progress.lastCh === ep.ch;
        var castList = (ep.cast || []).filter(function (id) { return id !== 'narrator'; });
        var showMax = 4;
        var badges = '';
        for (var c = 0; c < Math.min(castList.length, showMax); c++) {
          badges += buildMiniBadgeHtml(castList[c]);
        }
        if (castList.length > showMax) {
          badges += '<span class="ep-cast-badge ep-cast-more">+' + (castList.length - showMax) + '</span>';
        }

        cardsHtml += '<button type="button" class="ep-card' +
          (watched ? ' watched' : '') + (isLast ? ' is-last' : '') +
          '" data-open-ep="' + ep.ch + '">' +
          '<div class="ep-card-art">' +
            buildCardAtmosphereSvg(ep.bg) +
            '<span class="ep-card-ch-badge">Ch. ' + ep.ch + '</span>' +
            (watched ? '<span class="ep-card-watch-seal" title="Watched">&#10003;</span>' : '') +
            '<span class="ep-card-play-chip">&#9654;</span>' +
          '</div>' +
          '<div class="ep-card-body">' +
            '<div class="ep-card-title">' + esc(ep.title) + '</div>' +
            '<div class="ep-card-setting">' + esc(ep.setting || '') + '</div>' +
            '<div class="ep-card-footer">' +
              '<div class="ep-cast-strip">' + badges + '</div>' +
              '<span class="ep-card-tag">' + esc((ep.loreTag || '').split('·')[0].trim()) + '</span>' +
            '</div>' +
          '</div>' +
        '</button>';
      }
    }

    var continueLabel = state.progress.lastCh != null ? ('Continue Ch. ' + continueCh) : ('Start Ch. ' + continueCh);
    state.mountedContainer.innerHTML =
      '<div class="ep-shelf">' +
        '<div class="ep-shelf-header">' +
          '<div class="ep-shelf-top">' +
            '<div style="min-width:0">' +
              '<div class="ep-shelf-kicker">Animated Chapter Companion</div>' +
              '<h2 class="ep-shelf-title">' + esc(activeBatch.label) + '</h2>' +
              '<div class="ep-shelf-sub">' + esc(activeBatch.subtitle || '') + '</div>' +
            '</div>' +
            (continueCh != null
              ? '<button type="button" class="ep-continue-btn" data-open-ep="' + continueCh + '">&#9654; ' + esc(continueLabel) + '</button>'
              : '') +
          '</div>' +
          '<div class="ep-batch-row">' + pillsHtml + '</div>' +
          '<div class="ep-progress-wrap">' +
            '<div class="ep-progress-meta">' +
              '<span>Batch Progress</span>' +
              '<span class="ep-progress-count">' + watchedCount + ' / ' + eps.length + ' Watched</span>' +
            '</div>' +
            '<div class="ep-progress-track"><div class="ep-progress-fill" style="width:' + pct + '%"></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="ep-grid">' + cardsHtml + '</div>' +
      '</div>';

    // Bind shelf interactions
    var batchBtns = state.mountedContainer.querySelectorAll('[data-batch-id]');
    for (var bi = 0; bi < batchBtns.length; bi++) {
      batchBtns[bi].addEventListener('click', function () {
        playUiClick();
        state.activeBatchId = this.getAttribute('data-batch-id');
        renderShelf();
      });
    }
    var epBtns = state.mountedContainer.querySelectorAll('[data-open-ep]');
    for (var ei = 0; ei < epBtns.length; ei++) {
      epBtns[ei].addEventListener('click', function () {
        var chNum = parseInt(this.getAttribute('data-open-ep'), 10);
        if (!isNaN(chNum)) openEpisode(chNum);
      });
    }
  }

  /* -------------------- PLAYER OVERLAY DOM -------------------- */
  function ensurePlayerDom() {
    if (state.dom) return state.dom;
    var overlay = document.createElement('div');
    overlay.id = 'ep-player-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div id="ep-player-stage">' +
        '<canvas id="ep-bg-canvas"></canvas>' +
        '<div class="ep-fx-wash" id="ep-fx-wash"></div>' +
        '<div class="ep-stage-vignette"></div>' +
        '<div class="ep-flash-layer" id="ep-flash-layer"></div>' +
        '<div class="ep-top-bar">' +
          '<button type="button" class="ep-icon-btn" id="ep-close-btn" aria-label="Close Episode">&#10005;</button>' +
          '<div class="ep-top-meta">' +
            '<div class="ep-top-title" id="ep-top-title"></div>' +
            '<div class="ep-top-sub" id="ep-top-sub"></div>' +
          '</div>' +
          '<span class="ep-beat-counter" id="ep-beat-counter">1 / 1</span>' +
        '</div>' +
        '<div class="ep-actors-layer" id="ep-actors-layer"></div>' +
        '<div class="ep-swipe-hint" id="ep-swipe-hint">Tap or swipe &larr; &rarr; to step beats</div>' +
        '<div class="ep-dialogue-dock">' +
          '<div class="ep-dialogue-box" id="ep-dialogue-box">' +
            '<div class="ep-speaker-row">' +
              '<div class="ep-speaker-badge" id="ep-speaker-badge">' +
                '<span class="ep-speaker-dot" id="ep-speaker-dot"></span>' +
                '<span class="ep-speaker-name" id="ep-speaker-name"></span>' +
              '</div>' +
              '<span class="ep-expr-pill" id="ep-expr-pill"></span>' +
            '</div>' +
            '<p class="ep-dialogue-text" id="ep-dialogue-text"></p>' +
            '<div class="ep-lore-note" id="ep-lore-note" style="display:none">' +
              '<span class="ep-lore-note-icon">&#10022;</span>' +
              '<span id="ep-lore-note-text"></span>' +
            '</div>' +
            '<div class="ep-auto-bar-wrap" id="ep-auto-bar-wrap" style="opacity:0">' +
              '<div class="ep-auto-bar-fill" id="ep-auto-bar-fill"></div>' +
            '</div>' +
          '</div>' +
          '<div class="ep-dots-row" id="ep-dots-row"></div>' +
          '<div class="ep-controls-row">' +
            '<button type="button" class="ep-ctrl-btn" id="ep-prev-btn">&#8249; Prev</button>' +
            '<div class="ep-ctrl-center">' +
              '<button type="button" class="ep-ctrl-btn" id="ep-auto-btn">&#9654; Auto</button>' +
              '<button type="button" class="ep-speed-btn" id="ep-speed-btn" title="Auto-play speed">3.8s</button>' +
            '</div>' +
            '<button type="button" class="ep-ctrl-btn primary" id="ep-next-btn">Next &#8250;</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ep-complete-modal" id="ep-complete-modal">' +
        '<div class="ep-complete-card">' +
          '<div class="ep-complete-seal">&#10003;</div>' +
          '<div class="ep-complete-kicker" id="ep-comp-kicker">Episode Sealed</div>' +
          '<h3 class="ep-complete-title" id="ep-comp-title"></h3>' +
          '<p class="ep-complete-summary" id="ep-comp-summary"></p>' +
          '<div class="ep-reward-pill" id="ep-comp-reward"></div>' +
          '<div class="ep-complete-actions">' +
            '<button type="button" class="ep-complete-btn primary" id="ep-comp-next-btn">Next Episode &#8594;</button>' +
            '<div class="ep-complete-sub-row">' +
              '<button type="button" class="ep-complete-btn" id="ep-comp-replay-btn">Watch Again</button>' +
              '<button type="button" class="ep-complete-btn" id="ep-comp-shelf-btn">Episode Shelf</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    canvas = overlay.querySelector('#ep-bg-canvas');
    ctx = canvas.getContext('2d');
    ensureSprites();
    initPools();

    state.dom = {
      overlay: overlay,
      stage: overlay.querySelector('#ep-player-stage'),
      fxWash: overlay.querySelector('#ep-fx-wash'),
      flash: overlay.querySelector('#ep-flash-layer'),
      closeBtn: overlay.querySelector('#ep-close-btn'),
      topTitle: overlay.querySelector('#ep-top-title'),
      topSub: overlay.querySelector('#ep-top-sub'),
      counter: overlay.querySelector('#ep-beat-counter'),
      actors: overlay.querySelector('#ep-actors-layer'),
      hint: overlay.querySelector('#ep-swipe-hint'),
      dialogueBox: overlay.querySelector('#ep-dialogue-box'),
      speakerDot: overlay.querySelector('#ep-speaker-dot'),
      speakerName: overlay.querySelector('#ep-speaker-name'),
      exprPill: overlay.querySelector('#ep-expr-pill'),
      dialogueText: overlay.querySelector('#ep-dialogue-text'),
      loreNote: overlay.querySelector('#ep-lore-note'),
      loreNoteText: overlay.querySelector('#ep-lore-note-text'),
      autoBarWrap: overlay.querySelector('#ep-auto-bar-wrap'),
      autoBarFill: overlay.querySelector('#ep-auto-bar-fill'),
      dots: overlay.querySelector('#ep-dots-row'),
      prevBtn: overlay.querySelector('#ep-prev-btn'),
      autoBtn: overlay.querySelector('#ep-auto-btn'),
      speedBtn: overlay.querySelector('#ep-speed-btn'),
      nextBtn: overlay.querySelector('#ep-next-btn'),
      compModal: overlay.querySelector('#ep-complete-modal'),
      compKicker: overlay.querySelector('#ep-comp-kicker'),
      compTitle: overlay.querySelector('#ep-comp-title'),
      compSummary: overlay.querySelector('#ep-comp-summary'),
      compReward: overlay.querySelector('#ep-comp-reward'),
      compNextBtn: overlay.querySelector('#ep-comp-next-btn'),
      compReplayBtn: overlay.querySelector('#ep-comp-replay-btn'),
      compShelfBtn: overlay.querySelector('#ep-comp-shelf-btn')
    };

    bindPlayerEvents(state.dom);
    return state.dom;
  }

  function bindPlayerEvents(dom) {
    dom.closeBtn.addEventListener('click', function () {
      playUiClick();
      closePlayer();
    });

    dom.prevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      stepBeat(-1);
    });

    dom.nextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      stepBeat(1);
    });

    dom.autoBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleAutoPlay();
    });

    dom.speedBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      cycleSpeed();
    });

    dom.compReplayBtn.addEventListener('click', function () {
      playUiClick();
      hideComplete();
      state.beatIndex = 0;
      renderBeat();
      if (state.autoPlay) scheduleAutoNext();
    });

    dom.compShelfBtn.addEventListener('click', function () {
      playUiClick();
      closePlayer();
    });

    dom.compNextBtn.addEventListener('click', function () {
      var nxt = findNextEpisode(state.currentBatch, state.currentEp?.ch);
      if (nxt) {
        openEpisode(nxt.ep.ch);
      } else {
        closePlayer();
      }
    });

    // Proper touch swipe LEFT/RIGHT + tap stage step (passive: false on touchmove!)
    var sx = 0, sy = 0, dx = 0, dy = 0, touching = false, startTarget = null;
    dom.stage.addEventListener('touchstart', function (e) {
      if (state.completeOpen || !e.touches || e.touches.length !== 1) return;
      startTarget = e.target;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      dx = 0;
      dy = 0;
      touching = true;
    }, { passive: true });

    dom.stage.addEventListener('touchmove', function (e) {
      if (!touching || state.completeOpen || !e.touches || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - sx;
      dy = e.touches[0].clientY - sy;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        e.preventDefault();
      }
    }, { passive: false });

    dom.stage.addEventListener('touchend', function () {
      if (!touching) return;
      touching = false;
      if (state.completeOpen) return;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0) stepBeat(1);
        else stepBeat(-1);
        return;
      }
      // Clean tap outside buttons steps beat
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && !isControlTarget(startTarget)) {
        var rect = dom.stage.getBoundingClientRect();
        var relX = (sx - rect.left) / Math.max(1, rect.width);
        stepBeat(relX < 0.26 ? -1 : 1);
      }
    }, { passive: true });

    // Desktop / Playwright click fallback on stage
    dom.stage.addEventListener('click', function (e) {
      if (state.completeOpen || isControlTarget(e.target)) return;
      var rect = dom.stage.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      stepBeat(relX < 0.26 ? -1 : 1);
    });

    // Visibility & resize listeners
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopLoop();
        clearAutoTimer();
      } else if (state.playerOpen && !state.pausedExternally) {
        resizeCanvas();
        startLoop();
        if (state.autoPlay && !state.completeOpen) scheduleAutoNext();
      }
    });

    window.addEventListener('resize', function () {
      if (state.playerOpen) resizeCanvas();
    });
  }

  function isControlTarget(el) {
    if (!el || !el.closest) return false;
    return !!el.closest('button, .ep-controls-row, .ep-dots-row, .ep-top-bar');
  }

  /* -------------------- AUTO-PLAY ENGINE -------------------- */
  function clearAutoTimer() {
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
    if (state.autoRafId) {
      cancelAnimationFrame(state.autoRafId);
      state.autoRafId = null;
    }
  }

  function updateAutoUi() {
    var dom = state.dom;
    if (!dom) return;
    var sp = getSpeedObj();
    dom.speedBtn.textContent = sp.short;
    dom.autoBtn.classList.toggle('auto-active', state.autoPlay);
    dom.autoBtn.innerHTML = state.autoPlay ? '&#10074;&#10074; Pause' : '&#9654; Auto';
    dom.autoBarWrap.style.opacity = state.autoPlay ? '1' : '0';
    if (!state.autoPlay) dom.autoBarFill.style.width = '0%';
  }

  function scheduleAutoNext() {
    clearAutoTimer();
    if (!state.autoPlay || !state.playerOpen || state.completeOpen || document.hidden) return;
    var dur = getSpeedObj().ms;
    state.autoStartAt = performance.now();
    if (state.dom) state.dom.autoBarFill.style.width = '0%';

    function animBar(now) {
      if (!state.autoPlay || !state.playerOpen || state.completeOpen) return;
      var frac = Math.min(1, (now - state.autoStartAt) / dur);
      if (state.dom) state.dom.autoBarFill.style.width = (frac * 100).toFixed(1) + '%';
      if (frac < 1) {
        state.autoRafId = requestAnimationFrame(animBar);
      }
    }
    state.autoRafId = requestAnimationFrame(animBar);

    state.autoTimer = setTimeout(function () {
      state.autoTimer = null;
      if (state.autoPlay && state.playerOpen && !state.completeOpen) {
        stepBeat(1, true);
      }
    }, dur);
  }

  function toggleAutoPlay() {
    playUiClick();
    state.autoPlay = !state.autoPlay;
    updateAutoUi();
    if (state.autoPlay) {
      scheduleAutoNext();
    } else {
      clearAutoTimer();
    }
  }

  function cycleSpeed() {
    playUiClick();
    var idx = 0;
    for (var i = 0; i < SPEEDS.length; i++) {
      if (SPEEDS[i].id === state.progress.speed) { idx = i; break; }
    }
    state.progress.speed = SPEEDS[(idx + 1) % SPEEDS.length].id;
    saveProgress();
    updateAutoUi();
    if (state.autoPlay && !state.completeOpen) scheduleAutoNext();
  }

  /* -------------------- RENDER CURRENT BEAT -------------------- */
  function triggerBeatFx(fx) {
    var dom = state.dom;
    state.activeFx = fx || 'none';
    dom.fxWash.className = 'ep-fx-wash';
    dom.stage.classList.remove('ep-fx-shake');
    dom.flash.className = 'ep-flash-layer';
    void dom.flash.offsetWidth; // restart CSS flash animation cleanly

    if (fx === 'flash_gold') {
      dom.flash.classList.add('gold');
      haptic('light');
    } else if (fx === 'flash_crimson') {
      dom.flash.classList.add('crimson');
      haptic('medium');
    } else if (fx === 'shake') {
      void dom.stage.offsetWidth;
      dom.stage.classList.add('ep-fx-shake');
      haptic('medium');
    } else if (fx === 'spirit_vision') {
      dom.fxWash.classList.add('spirit-vision');
    } else if (fx === 'whisper') {
      dom.fxWash.classList.add('whisper');
    } else if (fx === 'fog_swirl') {
      dom.fxWash.classList.add('fog-swirl');
    } else if (fx === 'flame') {
      state.fxBurstKind = 'flame';
      state.fxBurstTime = elapsed;
      triggerEmberBurst();
      dom.flash.classList.add('gold');
    }
  }

  function renderActorsForBeat(ep, beat) {
    var dom = state.dom;
    var CAST = getData().CAST || {};
    var speakerId = beat.speaker || 'narrator';
    var isNarrator = speakerId === 'narrator';
    var side = beat.side || 'center';

    var castIds = (ep.cast || []).filter(function (id) { return id !== 'narrator' && CAST[id]; });
    var slots = [];

    if (isNarrator) {
      // Show evocative center sigil + up to 2 silhouette cast members softly behind
      var html = '<svg class="ep-narrator-sigil" viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="#d9b263" stroke-opacity="0.6" stroke-width="1.2"/>' +
        '<circle cx="60" cy="60" r="38" fill="none" stroke="#f5dda2" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 6"/>' +
        '<polygon points="60,14 70,50 106,60 70,70 60,106 50,70 14,60 50,50" fill="none" stroke="#d9b263" stroke-opacity="0.6" stroke-width="1.2"/>' +
        '</svg>';
      var preview = castIds.slice(0, 2);
      for (var p = 0; p < preview.length; p++) {
        var pc = CAST[preview[p]];
        var pSide = preview.length === 1 ? 'center' : (p === 0 ? 'left' : 'right');
        var pScale = (pc.scale || 1) * 0.88;
        html += '<div class="ep-actor-slot pos-' + pSide + ' is-narrator-mode">' +
          '<div class="ep-actor-inner" style="transform:translate3d(-50%,0,0) scale(' + pScale.toFixed(2) + ')">' +
            '<div class="ep-actor-breathe" style="animation-delay:' + (p * 0.9) + 's">' +
              buildActorHtml(pc, 'calm') +
            '</div>' +
          '</div></div>';
      }
      dom.actors.innerHTML = html;
      return;
    }

    // Speaker always shown at their beat.side
    slots.push({ id: speakerId, side: side, speaking: true, expr: beat.expr || 'calm' });

    // Pick 1 companion listener on the opposite side for living two-shot staging
    if (side !== 'center') {
      var oppSide = side === 'left' ? 'right' : 'left';
      var listenerId = null;
      for (var i = 0; i < castIds.length; i++) {
        if (castIds[i] !== speakerId) { listenerId = castIds[i]; break; }
      }
      if (listenerId) {
        slots.push({ id: listenerId, side: oppSide, speaking: false, expr: 'calm' });
      }
    }

    var out = '';
    for (var s = 0; s < slots.length; s++) {
      var sl = slots[s];
      var cObj = CAST[sl.id];
      if (!cObj) continue;
      var baseScale = cObj.scale || 1;
      // Preserve Father Utravsky's towering 1.38x stature, Susie 0.62x, Black Cat 0.44x!
      // Clamp visual box neatly so everyone stays beautifully framed on 412px mobile.
      var finalScale = Math.min(1.36, Math.max(0.76, baseScale));
      if (sl.id === 'susie' || sl.id === 'black_cat') finalScale = sl.id === 'susie' ? 1.0 : 0.94;
      finalScale = sl.speaking ? (finalScale * 1.05) : (finalScale * 0.9);
      out += '<div class="ep-actor-slot pos-' + sl.side + (sl.speaking ? ' is-speaking' : ' is-listening') + '">' +
        '<div class="ep-actor-inner" style="transform:translate3d(-50%,0,0) scale(' + finalScale.toFixed(2) + ')">' +
          '<div class="ep-actor-rim"></div>' +
          '<div class="ep-actor-breathe" style="animation-delay:' + (s * 1.1) + 's">' +
            buildActorHtml(cObj, sl.expr) +
          '</div>' +
          '<span class="ep-actor-tag">' + esc(cObj.name.split(' ')[0]) + '</span>' +
        '</div></div>';
    }
    dom.actors.innerHTML = out;
  }

  function renderBeat() {
    var ep = state.currentEp;
    var dom = state.dom;
    if (!ep || !dom) return;
    var beats = ep.beats || [];
    if (!beats.length) return;
    state.beatIndex = Math.max(0, Math.min(beats.length - 1, state.beatIndex));
    var beat = beats[state.beatIndex];
    var cast = getData().CAST[beat.speaker] || { id: 'narrator', name: 'Chronicle', color: '#d9b263', accent: '#f5dda2' };

    state.activeBg = beat.bg || ep.bg || 'backlund_street';
    triggerBeatFx(beat.fx || 'none');
    playSfx(beat.sfx);

    dom.topTitle.textContent = 'Ch. ' + ep.ch + ' · ' + ep.title;
    dom.topSub.textContent = ep.setting || '';
    dom.counter.textContent = (state.beatIndex + 1) + ' / ' + beats.length;

    renderActorsForBeat(ep, beat);

    var isNarrator = cast.id === 'narrator';
    dom.dialogueBox.classList.toggle('narrator', isNarrator);
    dom.speakerDot.style.background = cast.accent || cast.color || '#f5dda2';
    dom.speakerName.textContent = cast.name;
    dom.speakerName.style.color = isNarrator ? '#e6d3a3' : (cast.accent || '#f5dda2');
    dom.exprPill.textContent = beat.expr || 'calm';
    dom.exprPill.style.display = isNarrator ? 'none' : 'inline-block';

    // Re-trigger subtle reveal animation cleanly
    dom.dialogueText.style.animation = 'none';
    void dom.dialogueText.offsetWidth;
    dom.dialogueText.style.animation = '';
    dom.dialogueText.textContent = beat.text || '';

    if (beat.note) {
      dom.loreNote.style.display = 'flex';
      dom.loreNoteText.textContent = beat.note;
    } else {
      dom.loreNote.style.display = 'none';
      dom.loreNoteText.textContent = '';
    }

    // Progress Dots
    var dotsHtml = '';
    for (var i = 0; i < beats.length; i++) {
      var cls = i === state.beatIndex ? 'active' : (i < state.beatIndex ? 'done' : '');
      dotsHtml += '<button type="button" class="ep-dot ' + cls + '" data-dot-idx="' + i + '" aria-label="Beat ' + (i + 1) + '"></button>';
    }
    dom.dots.innerHTML = dotsHtml;
    var dotBtns = dom.dots.querySelectorAll('[data-dot-idx]');
    for (var d = 0; d < dotBtns.length; d++) {
      dotBtns[d].addEventListener('click', function (e) {
        e.stopPropagation();
        playUiClick();
        state.beatIndex = parseInt(this.getAttribute('data-dot-idx'), 10);
        renderBeat();
        if (state.autoPlay) scheduleAutoNext();
      });
    }

    dom.prevBtn.disabled = state.beatIndex === 0;
    var isLast = state.beatIndex >= beats.length - 1;
    dom.nextBtn.innerHTML = isLast ? 'Finish &#10003;' : 'Next &#8250;';
  }

  function stepBeat(dir, fromAuto) {
    if (!state.currentEp || state.completeOpen) return;
    if (!state.hintHidden && state.dom?.hint) {
      state.hintHidden = true;
      state.dom.hint.classList.add('hidden');
    }
    var beats = state.currentEp.beats || [];
    if (dir < 0) {
      if (state.beatIndex > 0) {
        if (!fromAuto) playUiClick();
        state.beatIndex--;
        renderBeat();
        if (state.autoPlay) scheduleAutoNext();
      }
      return;
    }
    // dir > 0
    if (state.beatIndex < beats.length - 1) {
      if (!fromAuto) playUiClick();
      state.beatIndex++;
      renderBeat();
      if (state.autoPlay) scheduleAutoNext();
    } else {
      showComplete();
    }
  }

  /* -------------------- EPISODE COMPLETION & REWARDS -------------------- */
  function showComplete() {
    clearAutoTimer();
    state.completeOpen = true;
    var dom = state.dom;
    var ep = state.currentEp;
    if (!dom || !ep) return;

    var firstTime = !isWatched(ep.ch);
    if (firstTime) {
      state.progress.watched.push(ep.ch);
    }
    state.progress.lastCh = ep.ch;
    saveProgress();

    dom.compKicker.textContent = firstTime ? 'First Watch Sealed' : 'Episode Sealed';
    dom.compTitle.textContent = 'Ch. ' + ep.ch + ' · ' + ep.title;
    dom.compSummary.textContent = ep.summary || '';

    if (firstTime) {
      dom.compReward.className = 'ep-reward-pill';
      dom.compReward.textContent = '+£15 · +20 XP · +5% Digestion';
      try {
        state.callbacks?.onReward?.({
          coins: 15,
          digestion: 5,
          xp: 20,
          label: 'Ch. ' + ep.ch + ' · ' + ep.title
        });
      } catch (e) { /* ignore */ }
      try { window.LOTM_AUDIO?.playAscend?.(); } catch (e) { /* ignore */ }
      try { window.LOTM_FX?.burst?.(window.innerWidth * 0.5, window.innerHeight * 0.42, '#f5dda2', 26); } catch (e) { /* ignore */ }
    } else {
      dom.compReward.className = 'ep-reward-pill already';
      dom.compReward.textContent = 'Already Watched · Lore Seal Preserved';
    }

    var nxt = findNextEpisode(state.currentBatch, ep.ch);
    if (nxt) {
      dom.compNextBtn.style.display = 'block';
      dom.compNextBtn.textContent = 'Next Episode: Ch. ' + nxt.ep.ch + ' →';
    } else {
      dom.compNextBtn.textContent = 'Batch Complete ✓';
    }

    dom.compModal.classList.add('open');
    renderShelf();
  }

  function hideComplete() {
    state.completeOpen = false;
    state.dom?.compModal?.classList.remove('open');
  }

  /* -------------------- PUBLIC API -------------------- */
  function openEpisode(chNum) {
    var found = findEpisode(chNum);
    if (!found) {
      try { state.callbacks?.toast?.('Episode Ch. ' + chNum + ' not found.'); } catch (e) { /* ignore */ }
      return false;
    }

    var dom = ensurePlayerDom();
    state.currentBatch = found.batch;
    state.currentEp = found.ep;
    state.activeBatchId = found.batch.id;
    state.beatIndex = 0;
    state.playerOpen = true;
    state.completeOpen = false;
    state.hintHidden = false;
    state.progress.lastCh = found.ep.ch;
    saveProgress();

    dom.compModal.classList.remove('open');
    dom.hint.classList.remove('hidden');
    dom.overlay.classList.add('open');
    dom.overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('episode-player-open');

    try { window.LOTM_AUDIO?.playCardFlip?.(); } catch (e) { /* ignore */ }
    if (found.ep.mood) {
      try { window.LOTM_AUDIO?.setMood?.(found.ep.mood); } catch (e) { /* ignore */ }
    }
    try { window.LOTM_FX?.pause?.(); } catch (e) { /* ignore */ }

    updateAutoUi();
    resizeCanvas();
    renderBeat();
    startLoop();
    if (state.autoPlay) scheduleAutoNext();
    return true;
  }

  function closePlayer() {
    if (!state.playerOpen) return;
    state.playerOpen = false;
    state.completeOpen = false;
    clearAutoTimer();
    stopLoop();
    if (state.dom) {
      state.dom.overlay.classList.remove('open');
      state.dom.overlay.setAttribute('aria-hidden', 'true');
      state.dom.compModal.classList.remove('open');
    }
    document.body.classList.remove('episode-player-open');
    if (!document.body.classList.contains('world-active')) {
      try { window.LOTM_FX?.resume?.(); } catch (e) { /* ignore */ }
    }
    renderShelf();
  }

  function mount(containerEl, callbacks) {
    state.mountedContainer = containerEl || null;
    if (callbacks && typeof callbacks === 'object') {
      state.callbacks = callbacks;
    }
    renderShelf();
  }

  function pause() {
    state.pausedExternally = true;
    stopLoop();
    clearAutoTimer();
  }

  function resume() {
    state.pausedExternally = false;
    if (state.playerOpen && !document.hidden) {
      resizeCanvas();
      startLoop();
      if (state.autoPlay && !state.completeOpen) scheduleAutoNext();
    }
  }

  function getProgress() {
    return {
      watched: state.progress.watched.slice(),
      lastCh: state.progress.lastCh
    };
  }

  function isOpen() {
    return !!state.playerOpen;
  }

  window.LOTM_EPISODES = {
    mount: mount,
    openEpisode: openEpisode,
    close: closePlayer,
    isOpen: isOpen,
    pause: pause,
    resume: resume,
    getProgress: getProgress
  };
})();
