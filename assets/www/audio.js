/* ============================================================================
 * LOTM Grimoire — Purified Procedural Web Audio API Engine (100% Offline)
 * Exposes window.LOTM_AUDIO (23 methods, 11 moods, stereo delay echo, music-box)
 * Engineered for crystal-clear, zero-static playback on Android WebView / Pixel
 * ============================================================================ */
(function () {
  'use strict';

  // Ambient beds are strictly mellowed: wind <= 380 Hz, rain <= 950 Hz (0.012-0.024 max)
  var MOODS = {
    sanctum: {
      padGain: 0.16, padCutoff: 490, padQ: 0.85, subGain: 0.12, celloGain: 0.085,
      shimmerGain: 0.024, ninthGain: 0.020, fogGain: 0.016, fogLowFreq: 190, fogHighFreq: 340,
      rainGain: 0.0, rainFreq: 820, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.085, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.058, musicMs: 1450, reverbWet: 0.48, detuneSpread: 5.5
    },
    pathways: {
      padGain: 0.145, padCutoff: 560, padQ: 0.9, subGain: 0.10, celloGain: 0.075,
      shimmerGain: 0.030, ninthGain: 0.025, fogGain: 0.014, fogLowFreq: 210, fogHighFreq: 360,
      rainGain: 0.0, rainFreq: 820, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.055, heartbeatGain: 0.0, bellGain: 0.07, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.062, musicMs: 1180, reverbWet: 0.44, detuneSpread: 5.0
    },
    chronicle: {
      padGain: 0.165, padCutoff: 370, padQ: 0.8, subGain: 0.14, celloGain: 0.105,
      shimmerGain: 0.014, ninthGain: 0.010, fogGain: 0.018, fogLowFreq: 165, fogHighFreq: 300,
      rainGain: 0.0, rainFreq: 780, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.10, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.050, musicMs: 1850, reverbWet: 0.54, detuneSpread: 6.0
    },
    divination: {
      padGain: 0.14, padCutoff: 640, padQ: 0.95, subGain: 0.085, celloGain: 0.065,
      shimmerGain: 0.045, ninthGain: 0.036, fogGain: 0.016, fogLowFreq: 220, fogHighFreq: 370,
      rainGain: 0.0, rainFreq: 860, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.060, heartbeatGain: 0.0, bellGain: 0.075, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.064, musicMs: 1280, reverbWet: 0.58, detuneSpread: 6.5
    },
    sefirot: {
      padGain: 0.15, padCutoff: 780, padQ: 0.85, subGain: 0.085, celloGain: 0.06,
      shimmerGain: 0.060, ninthGain: 0.048, fogGain: 0.015, fogLowFreq: 230, fogHighFreq: 380,
      rainGain: 0.0, rainFreq: 900, surfGain: 0.0, choirGain: 0.036,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.08, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.062, musicMs: 1550, reverbWet: 0.62, detuneSpread: 7.5
    },
    battle: {
      padGain: 0.175, padCutoff: 440, padQ: 1.4, subGain: 0.17, celloGain: 0.115,
      shimmerGain: 0.010, ninthGain: 0.008, fogGain: 0.022, fogLowFreq: 155, fogHighFreq: 330,
      rainGain: 0.0, rainFreq: 760, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.24, bellGain: 0.065, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.056, musicMs: 560, reverbWet: 0.36, detuneSpread: 8.5
    },
    // --- Interactive World Zone Moods ---
    tingen: {
      padGain: 0.15, padCutoff: 465, padQ: 0.85, subGain: 0.105, celloGain: 0.095,
      shimmerGain: 0.020, ninthGain: 0.016, fogGain: 0.014, fogLowFreq: 185, fogHighFreq: 325,
      rainGain: 0.017, rainFreq: 920, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.075, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.064, musicMs: 920, reverbWet: 0.50, detuneSpread: 5.5
    },
    backlund: {
      padGain: 0.145, padCutoff: 390, padQ: 0.9, subGain: 0.125, celloGain: 0.10,
      shimmerGain: 0.014, ninthGain: 0.011, fogGain: 0.018, fogLowFreq: 170, fogHighFreq: 310,
      rainGain: 0.023, rainFreq: 860, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.04, thunderGain: 0.0, cityChimeGain: 0.075,
      musicGain: 0.056, musicMs: 1380, reverbWet: 0.54, detuneSpread: 6.5
    },
    seas: {
      padGain: 0.105, padCutoff: 410, padQ: 0.8, subGain: 0.095, celloGain: 0.08,
      shimmerGain: 0.020, ninthGain: 0.016, fogGain: 0.024, fogLowFreq: 185, fogHighFreq: 365,
      rainGain: 0.012, rainFreq: 880, surfGain: 0.062, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.05, thunderGain: 0.055, cityChimeGain: 0.0,
      musicGain: 0.058, musicMs: 1120, reverbWet: 0.48, detuneSpread: 6.5
    },
    forsaken: {
      padGain: 0.16, padCutoff: 295, padQ: 1.5, subGain: 0.175, celloGain: 0.12,
      shimmerGain: 0.008, ninthGain: 0.006, fogGain: 0.022, fogLowFreq: 140, fogHighFreq: 285,
      rainGain: 0.0, rainFreq: 720, surfGain: 0.0, choirGain: 0.0,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.04, thunderGain: 0.11, cityChimeGain: 0.0,
      musicGain: 0.048, musicMs: 2250, reverbWet: 0.62, detuneSpread: 9.0
    },
    sefirah: {
      padGain: 0.145, padCutoff: 800, padQ: 0.85, subGain: 0.08, celloGain: 0.055,
      shimmerGain: 0.068, ninthGain: 0.056, fogGain: 0.016, fogLowFreq: 240, fogHighFreq: 380,
      rainGain: 0.0, rainFreq: 900, surfGain: 0.0, choirGain: 0.056,
      clockGain: 0.0, heartbeatGain: 0.0, bellGain: 0.085, thunderGain: 0.0, cityChimeGain: 0.0,
      musicGain: 0.066, musicMs: 1520, reverbWet: 0.66, detuneSpread: 7.5
    }
  };

  // Sparse haunting Music-Box / Celesta motifs (D minor / Phrygian gothic colors)
  var MOTIFS = {
    sanctum:    [293.66, 440.00, 349.23, 523.25, 440.00, 329.63, 349.23, 293.66],
    pathways:   [293.66, 349.23, 440.00, 329.63, 392.00, 440.00, 523.25, 440.00],
    chronicle:  [220.00, 293.66, 261.63, 220.00, 174.61, 220.00],
    divination: [293.66, 440.00, 523.25, 349.23, 329.63, 440.00, 587.33, 523.25],
    sefirot:    [440.00, 587.33, 659.25, 880.00, 659.25, 523.25, 587.33, 440.00],
    sefirah:    [440.00, 587.33, 659.25, 880.00, 1174.66, 880.00, 698.46, 659.25],
    // Melancholic Victorian parlor waltz (3/4 feel)
    tingen:     [293.66, 440.00, 349.23, 233.08, 349.23, 293.66, 196.00, 293.66, 233.08, 220.00, 329.63, 277.18],
    // Mysterious foggy nocturnal Phrygian motif
    backlund:   [293.66, 311.13, 220.00, 349.23, 311.13, 293.66, 196.00, 220.00],
    // Sweeping open-fifth sea ballad
    seas:       [293.66, 440.00, 587.33, 523.25, 440.00, 392.00, 349.23, 329.63],
    // Solemn sparse void chimes
    forsaken:   [146.83, 220.00, 155.56, 146.83, 174.61, 130.81],
    // Tense gothic pulse ostinato
    battle:     [146.83, 220.00, 233.08, 220.00, 174.61, 220.00, 155.56, 220.00]
  };

  var RUNE_FREQS = [587.33, 698.46, 783.99, 880.00, 1046.50, 1174.66, 1396.91, 1567.98];
  var BELL_ROOTS = [73.42, 55.00, 87.31, 73.42, 65.41];

  var ctx = null;
  var masterGain = null;
  var ambientBus = null;
  var ambientLowpass = null;
  var sfxBus = null;
  var echoSend = null;
  var echoWetGain = null;
  var warmthLow = null;
  var warmthHigh = null;
  var compressor = null;
  var limiter = null;

  var pinkBuffer = null;
  var brownBuffer = null;
  var whiteBuffer = null;

  var enabled = false;
  var currentMood = 'sanctum';
  var initialized = false;
  var unlockBound = false;
  var visBound = false;
  var appHidden = false;

  // Ambient live state
  var ambient = null;
  var ambientGen = 0;
  var ambientStopTimer = null;
  var bellTimer = null;
  var clockTimer = null;
  var heartbeatTimer = null;
  var thunderTimer = null;
  var cityChimeTimer = null;
  var musicTimer = null;
  var motifIndex = 0;
  var clockToggle = false;
  var stepToggle = false;

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function safeNow() {
    return ctx ? ctx.currentTime : 0;
  }

  function getMoodConfig(mood) {
    return MOODS[mood] || MOODS.sanctum;
  }

  function isReady() {
    if (!ctx || !enabled || appHidden || !masterGain) return false;
    if (ctx.state === 'suspended') {
      try { ctx.resume().catch(function () {}); } catch (_) {}
      return false;
    }
    return ctx.state === 'running';
  }

  // Smooth click-free AudioParam transition (never jumps or uses 0 exp targets)
  function smoothParam(param, target, timeConst, isGain) {
    if (!ctx || !param) return;
    var now = safeNow();
    var tc = Math.max(0.08, timeConst || 0.45);
    var safeTarget = isGain ? Math.max(0.0001, target) : target;
    if (!isFinite(safeTarget)) return;
    try {
      var cur = param.value;
      if (!isFinite(cur) || (isGain && cur < 0.0001)) {
        cur = isGain ? 0.0001 : safeTarget;
      }
      param.cancelScheduledValues(now);
      param.setValueAtTime(cur, now);
      param.setTargetAtTime(safeTarget, now, tc);
    } catch (_) {
      try { param.value = safeTarget; } catch (__) {}
    }
  }

  // Equal-power 0.25s cosine/sine loop crossfade + DC offset removal
  function makeSeamlessLoop(data, sr) {
    var len = data.length;
    var mean = 0;
    for (var i = 0; i < len; i++) mean += data[i];
    mean /= len;
    for (var j = 0; j < len; j++) data[j] -= mean;

    var fade = Math.min(Math.floor(sr * 0.25), Math.floor(len * 0.12));
    if (fade < 8) return;
    for (var k = 0; k < fade; k++) {
      var t = k / fade;
      var gIn = Math.sin(t * Math.PI * 0.5);
      var gOut = Math.cos(t * Math.PI * 0.5);
      var tailIdx = len - fade + k;
      var blended = data[k] * gIn + data[tailIdx] * gOut;
      data[k] = blended;
    }
  }

  function createNoiseBuffers(audioCtx) {
    var sr = audioCtx.sampleRate || 44100;

    // White noise (2.5s mono, soft-scaled for crisp SFX transients)
    var wLen = Math.floor(sr * 2.5);
    var wBuf = audioCtx.createBuffer(1, wLen, sr);
    var wData = wBuf.getChannelData(0);
    for (var i = 0; i < wLen; i++) {
      wData[i] = (Math.random() * 2 - 1) * 0.85;
    }
    makeSeamlessLoop(wData, sr);

    // Pink noise (6s stereo, mellowed Paul Kellet filter, seamless 0.25s crossfade)
    var pLen = Math.floor(sr * 6);
    var pBuf = audioCtx.createBuffer(2, pLen, sr);
    for (var ch = 0; ch < 2; ch++) {
      var pData = pBuf.getChannelData(ch);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      var pPeak = 0.001;
      for (var j = 0; j < pLen; j++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        var val = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.10;
        b6 = white * 0.115926;
        pData[j] = val;
        if (Math.abs(val) > pPeak) pPeak = Math.abs(val);
      }
      var pNorm = 0.55 / pPeak;
      for (var pn = 0; pn < pLen; pn++) pData[pn] *= pNorm;
      makeSeamlessLoop(pData, sr);
    }

    // Brown noise (6s stereo, deep velvet rumble, seamless 0.25s crossfade)
    var brLen = Math.floor(sr * 6);
    var brBuf = audioCtx.createBuffer(2, brLen, sr);
    for (var bch = 0; bch < 2; bch++) {
      var brData = brBuf.getChannelData(bch);
      var last = 0;
      var bPeak = 0.001;
      for (var n = 0; n < brLen; n++) {
        var wn = Math.random() * 2 - 1;
        last = (last + 0.018 * wn) / 1.018;
        brData[n] = last;
        if (Math.abs(last) > bPeak) bPeak = Math.abs(last);
      }
      var bNorm = 0.58 / bPeak;
      for (var m = 0; m < brLen; m++) brData[m] *= bNorm;
      makeSeamlessLoop(brData, sr);
    }

    whiteBuffer = wBuf;
    pinkBuffer = pBuf;
    brownBuffer = brBuf;
  }

  function makePan(value) {
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = clamp(value, -1, 1);
      return p;
    }
    return null;
  }

  function connectOut(node, dryLevel, wetLevel, panValue, cleanupNodes) {
    if (!ctx || !sfxBus) return;
    var tail = node;
    if (typeof panValue === 'number') {
      var pan = makePan(panValue);
      if (pan) {
        node.connect(pan);
        tail = pan;
        if (cleanupNodes) cleanupNodes.push(pan);
      }
    }
    if (dryLevel > 0) {
      var dg = ctx.createGain();
      dg.gain.value = dryLevel;
      tail.connect(dg);
      dg.connect(sfxBus);
      if (cleanupNodes) cleanupNodes.push(dg);
    }
    if (wetLevel > 0 && echoSend) {
      var wg = ctx.createGain();
      wg.gain.value = wetLevel;
      tail.connect(wg);
      wg.connect(echoSend);
      if (cleanupNodes) cleanupNodes.push(wg);
    }
  }

  function scheduleCleanup(nodes, stopAt) {
    var ms = Math.max(90, Math.ceil((stopAt - safeNow()) * 1000) + 140);
    setTimeout(function () {
      for (var i = 0; i < nodes.length; i++) {
        try {
          if (nodes[i] && typeof nodes[i].disconnect === 'function') {
            nodes[i].disconnect();
          }
        } catch (_) {}
      }
    }, ms);
  }

  function bindUnlockHandlers() {
    if (unlockBound || typeof document === 'undefined') return;
    unlockBound = true;
    var unlock = function () {
      if (!ctx) {
        if (enabled) init();
        return;
      }
      if (ctx.state === 'suspended' && !appHidden) {
        try {
          ctx.resume().then(function () {
            if (enabled && !appHidden) {
              ensureAmbientRunning();
              smoothParam(masterGain.gain, 0.78, 0.4, true);
            }
          }).catch(function () {});
        } catch (_) {}
      } else if (enabled && !appHidden && !ambient) {
        ensureAmbientRunning();
      }
    };
    var events = ['pointerdown', 'touchstart', 'click', 'keydown'];
    for (var i = 0; i < events.length; i++) {
      document.addEventListener(events[i], unlock, { passive: true, capture: true });
    }
  }

  function bindVisibilityHandler() {
    if (visBound || typeof document === 'undefined') return;
    visBound = true;
    var onVis = function () {
      try {
        if (document.hidden) {
          appHidden = true;
          clearAmbientTimers();
          if (masterGain) smoothParam(masterGain.gain, 0.0001, 0.14, true);
        } else {
          appHidden = false;
          if (!enabled || !ctx) return;
          var restore = function () {
            if (!enabled || appHidden) return;
            ensureAmbientRunning();
            if (ambient) startAmbientTimers(ambientGen);
            smoothParam(masterGain.gain, 0.78, 0.45, true);
          };
          if (ctx.state === 'suspended') {
            try { ctx.resume().then(restore).catch(function () {}); } catch (_) {}
          } else {
            restore();
          }
        }
      } catch (_) {}
    };
    document.addEventListener('visibilitychange', onVis);
  }

  // Ultra-light stereo ping-pong feedback delay network (replaces heavy ConvolverNode!)
  function buildStereoEchoNetwork(audioCtx) {
    echoSend = audioCtx.createGain();
    echoSend.gain.value = 0.72;

    var inHp = audioCtx.createBiquadFilter();
    inHp.type = 'highpass';
    inHp.frequency.value = 135;

    var delayL = audioCtx.createDelay(1.0);
    delayL.delayTime.value = 0.21;
    var delayR = audioCtx.createDelay(1.0);
    delayR.delayTime.value = 0.31;

    var dampL = audioCtx.createBiquadFilter();
    dampL.type = 'lowpass';
    dampL.frequency.value = 2150;
    dampL.Q.value = 0.55;

    var dampR = audioCtx.createBiquadFilter();
    dampR.type = 'lowpass';
    dampR.frequency.value = 1950;
    dampR.Q.value = 0.55;

    var fbLtoR = audioCtx.createGain();
    fbLtoR.gain.value = 0.34;
    var fbRtoL = audioCtx.createGain();
    fbRtoL.gain.value = 0.32;

    var panL = makePan(-0.55);
    var panR = makePan(0.55);

    echoWetGain = audioCtx.createGain();
    echoWetGain.gain.value = getMoodConfig(currentMood).reverbWet;

    echoSend.connect(inHp);
    inHp.connect(delayL);
    inHp.connect(delayR);

    delayL.connect(dampL);
    delayR.connect(dampR);

    // Cross-feedback stereo diffusion with warm high-cut damping
    dampL.connect(fbLtoR);
    fbLtoR.connect(delayR);
    dampR.connect(fbRtoL);
    fbRtoL.connect(delayL);

    if (panL && panR) {
      dampL.connect(panL);
      dampR.connect(panR);
      panL.connect(echoWetGain);
      panR.connect(echoWetGain);
    } else {
      dampL.connect(echoWetGain);
      dampR.connect(echoWetGain);
    }
    echoWetGain.connect(masterGain);
  }

  function init() {
    try {
      if (typeof window === 'undefined') return false;
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;

      if (!ctx) {
        ctx = new AudioCtor({ latencyHint: 'playback' });

        masterGain = ctx.createGain();
        masterGain.gain.value = (enabled && !appHidden) ? 0.78 : 0.0001;

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.92;

        // Ambient bus with warm 4.9kHz high-cut so zero harsh hiss can ever leak
        ambientBus = ctx.createGain();
        ambientBus.gain.value = 1.0;
        ambientLowpass = ctx.createBiquadFilter();
        ambientLowpass.type = 'lowpass';
        ambientLowpass.frequency.value = 4900;
        ambientLowpass.Q.value = 0.55;
        ambientBus.connect(ambientLowpass);
        ambientLowpass.connect(masterGain);

        warmthLow = ctx.createBiquadFilter();
        warmthLow.type = 'lowshelf';
        warmthLow.frequency.value = 135;
        warmthLow.gain.value = 1.8;

        warmthHigh = ctx.createBiquadFilter();
        warmthHigh.type = 'highshelf';
        warmthHigh.frequency.value = 4400;
        warmthHigh.gain.value = -2.2;

        // Gentle glue compressor + brickwall safety limiter right before destination
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 3.2;
        compressor.attack.value = 0.012;
        compressor.release.value = 0.24;

        limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -3.0;
        limiter.knee.value = 4.0;
        limiter.ratio.value = 20.0;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.12;

        buildStereoEchoNetwork(ctx);

        sfxBus.connect(masterGain);
        masterGain.connect(warmthLow);
        warmthLow.connect(warmthHigh);
        warmthHigh.connect(compressor);
        compressor.connect(limiter);
        limiter.connect(ctx.destination);

        createNoiseBuffers(ctx);
        initialized = true;
      }

      bindUnlockHandlers();
      bindVisibilityHandler();

      if (ctx.state === 'suspended' && !appHidden) {
        try {
          ctx.resume().then(function () {
            if (enabled && !appHidden) ensureAmbientRunning();
          }).catch(function () {});
        } catch (_) {}
      } else if (enabled && !appHidden) {
        ensureAmbientRunning();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  /* --------------------------------------------------------------------------
   * Ambient Schedulers (paused cleanly when tab is hidden)
   * -------------------------------------------------------------------------- */
  function clearAmbientTimers() {
    if (bellTimer !== null) { clearTimeout(bellTimer); bellTimer = null; }
    if (thunderTimer !== null) { clearTimeout(thunderTimer); thunderTimer = null; }
    if (cityChimeTimer !== null) { clearTimeout(cityChimeTimer); cityChimeTimer = null; }
    if (clockTimer !== null) { clearInterval(clockTimer); clockTimer = null; }
    if (heartbeatTimer !== null) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
    if (musicTimer !== null) { clearTimeout(musicTimer); musicTimer = null; }
  }

  function scheduleNextMusicNote(gen) {
    if (musicTimer !== null) clearTimeout(musicTimer);
    if (!enabled || appHidden || gen !== ambientGen) return;
    var cfg = getMoodConfig(currentMood);
    var baseMs = cfg.musicMs || 1400;
    // Slight organic phrasing pause at the end of a motif
    var motif = MOTIFS[currentMood] || MOTIFS.sanctum;
    var atPhraseEnd = (motifIndex % motif.length) === (motif.length - 1);
    var delayMs = baseMs * (atPhraseEnd ? 1.85 : (0.94 + Math.random() * 0.14));

    musicTimer = setTimeout(function () {
      musicTimer = null;
      if (!enabled || appHidden || gen !== ambientGen) return;
      if (isReady()) {
        triggerMusicBoxNote();
      }
      scheduleNextMusicNote(gen);
    }, delayMs);
  }

  function triggerMusicBoxNote() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (!cfg.musicGain || cfg.musicGain <= 0.002) return;

      var motif = MOTIFS[currentMood] || MOTIFS.sanctum;
      var freq = motif[motifIndex % motif.length];
      motifIndex = (motifIndex + 1) % motif.length;

      var now = safeNow();
      var amp = cfg.musicGain * (0.86 + Math.random() * 0.24);
      var dur = currentMood === 'battle' ? 0.85 : (currentMood === 'forsaken' ? 3.2 : 2.35);
      var pan = Math.sin(motifIndex * 0.9) * 0.42;
      var nodes = [];

      // Celesta / music-box fundamental (pure sine) + soft glassy octave harmonic
      var o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = freq;

      var o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = freq * 2.001;
      var o2g = ctx.createGain();
      o2g.gain.value = (currentMood === 'sefirah' || currentMood === 'sefirot') ? 0.22 : 0.12;

      var o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.value = freq * 3.0;
      var o3g = ctx.createGain();
      o3g.gain.value = 0.04;

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(3400, freq * 4.5), now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), now + dur * 0.85);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp, now + 0.014);
      env.gain.exponentialRampToValueAtTime(amp * 0.34, now + 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o1.connect(lp);
      o2.connect(o2g);
      o2g.connect(lp);
      o3.connect(o3g);
      o3g.connect(lp);
      lp.connect(env);

      // Route into warm ambient bus + silky stereo echo
      var tail = env;
      var p = makePan(pan);
      if (p) { env.connect(p); tail = p; nodes.push(p); }
      var dg = ctx.createGain();
      dg.gain.value = 0.56;
      var wg = ctx.createGain();
      wg.gain.value = 0.82;
      tail.connect(dg);
      dg.connect(ambientBus);
      tail.connect(wg);
      wg.connect(echoSend);

      o1.start(now); o2.start(now); o3.start(now);
      o1.stop(now + dur + 0.08);
      o2.stop(now + dur + 0.08);
      o3.stop(now + dur + 0.08);
      nodes.push(o1, o2, o2g, o3, o3g, lp, env, dg, wg);
      scheduleCleanup(nodes, now + dur + 0.3);
    } catch (_) {}
  }

  function scheduleNextBell(gen) {
    if (bellTimer !== null) clearTimeout(bellTimer);
    if (!enabled || appHidden || gen !== ambientGen) return;
    var delayMs = 15000 + Math.random() * 8000;
    bellTimer = setTimeout(function () {
      bellTimer = null;
      if (!enabled || appHidden || gen !== ambientGen) return;
      if (isReady()) triggerDistantBell();
      scheduleNextBell(gen);
    }, delayMs);
  }

  function triggerDistantBell() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (cfg.bellGain <= 0.001) return;

      var now = safeNow();
      var root = BELL_ROOTS[Math.floor(Math.random() * BELL_ROOTS.length)];
      var amp = cfg.bellGain * (0.78 + Math.random() * 0.3);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(560, now);
      lp.frequency.exponentialRampToValueAtTime(190, now + 5.8);
      lp.Q.value = 0.7;

      var partials = [
        { r: 0.5, g: 0.36, d: 6.4 },
        { r: 1.0, g: 0.46, d: 5.4 },
        { r: 1.19, g: 0.20, d: 4.4 },
        { r: 1.50, g: 0.14, d: 3.6 },
        { r: 2.00, g: 0.10, d: 2.8 }
      ];
      var nodes = [lp];
      for (var i = 0; i < partials.length; i++) {
        var p = partials[i];
        var osc = ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = root * p.r;
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, now);
        pg.gain.linearRampToValueAtTime(amp * p.g, now + 0.045 + i * 0.008);
        pg.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        osc.connect(pg);
        pg.connect(lp);
        osc.start(now);
        osc.stop(now + p.d + 0.15);
        nodes.push(osc, pg);
      }
      connectOut(lp, 0.28, 0.78, (Math.random() - 0.5) * 0.55, nodes);
      scheduleCleanup(nodes, now + 6.9);
    } catch (_) {}
  }

  function scheduleNextThunder(gen) {
    if (thunderTimer !== null) clearTimeout(thunderTimer);
    if (!enabled || appHidden || gen !== ambientGen) return;
    var delayMs = 11000 + Math.random() * 9000;
    thunderTimer = setTimeout(function () {
      thunderTimer = null;
      if (!enabled || appHidden || gen !== ambientGen) return;
      if (isReady()) triggerDistantThunder();
      scheduleNextThunder(gen);
    }, delayMs);
  }

  function triggerDistantThunder() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (!cfg.thunderGain || cfg.thunderGain <= 0.005 || !brownBuffer) return;

      var now = safeNow();
      var amp = cfg.thunderGain * (0.7 + Math.random() * 0.4);
      var dur = 3.0 + Math.random() * 1.2;
      var pan = (Math.random() - 0.5) * 0.75;
      var nodes = [];

      var src = ctx.createBufferSource();
      src.buffer = brownBuffer;
      src.playbackRate.value = 0.62 + Math.random() * 0.2;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(140, now);
      lp.frequency.linearRampToValueAtTime(220, now + 0.22);
      lp.frequency.exponentialRampToValueAtTime(52, now + dur);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp * 0.72, now + 0.18);
      env.gain.exponentialRampToValueAtTime(amp * 0.30, now + 0.75);
      env.gain.linearRampToValueAtTime(amp * 0.85, now + 1.05);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(lp);
      lp.connect(env);
      connectOut(env, 0.72, 0.62, pan, nodes);
      src.start(now, Math.random() * 2.0, dur + 0.1);
      nodes.push(src, lp, env);
      scheduleCleanup(nodes, now + dur + 0.35);
    } catch (_) {}
  }

  function scheduleNextCityChime(gen) {
    if (cityChimeTimer !== null) clearTimeout(cityChimeTimer);
    if (!enabled || appHidden || gen !== ambientGen) return;
    var delayMs = 13000 + Math.random() * 7000;
    cityChimeTimer = setTimeout(function () {
      cityChimeTimer = null;
      if (!enabled || appHidden || gen !== ambientGen) return;
      if (isReady()) triggerCityClockChime();
      scheduleNextCityChime(gen);
    }, delayMs);
  }

  function triggerCityClockChime() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (!cfg.cityChimeGain || cfg.cityChimeGain <= 0.005) return;

      var now = safeNow();
      var amp = cfg.cityChimeGain;
      var motif = [293.66, 261.63, 233.08, 174.61];
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 560;
      lp.Q.value = 0.6;
      var nodes = [lp];
      connectOut(lp, 0.28, 0.84, 0.35, nodes);

      for (var i = 0; i < motif.length; i++) {
        var t = now + i * 0.94;
        var f = motif[i];
        var parts = [{ r: 1.0, g: 0.62, d: 2.2 }, { r: 2.0, g: 0.18, d: 1.3 }];
        for (var p = 0; p < parts.length; p++) {
          var o = ctx.createOscillator();
          o.type = p === 0 ? 'sine' : 'triangle';
          o.frequency.value = f * parts[p].r;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp * parts[p].g, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + parts[p].d);
          o.connect(g);
          g.connect(lp);
          o.start(t);
          o.stop(t + parts[p].d + 0.1);
          nodes.push(o, g);
        }
      }
      scheduleCleanup(nodes, now + 5.6);
    } catch (_) {}
  }

  function triggerClockTickInternal() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (cfg.clockGain <= 0.005) return;

      var now = safeNow();
      clockToggle = !clockToggle;
      var out = ctx.createGain();
      out.gain.value = cfg.clockGain;
      var osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(clockToggle ? 2150 : 1780, now);
      osc.frequency.exponentialRampToValueAtTime(clockToggle ? 980 : 810, now + 0.02);
      var og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.45, now + 0.0025);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
      osc.connect(og);
      og.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
      var nodes = [out, osc, og];
      connectOut(out, 0.48, 0.56, clockToggle ? -0.2 : 0.2, nodes);
      scheduleCleanup(nodes, now + 0.2);
    } catch (_) {}
  }

  function triggerHeartbeatPulse() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (cfg.heartbeatGain <= 0.01) return;

      var now = safeNow();
      var base = cfg.heartbeatGain;
      var beat = function (offset, fs, fe, level, dur) {
        var t = now + offset;
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fs, t);
        osc.frequency.exponentialRampToValueAtTime(fe, t + dur * 0.72);
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 115;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(level, t + 0.022);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(lp);
        lp.connect(g);
        var bn = [osc, lp, g];
        connectOut(g, 0.9, 0.18, 0, bn);
        osc.start(t);
        osc.stop(t + dur + 0.05);
        scheduleCleanup(bn, t + dur + 0.12);
      };
      beat(0.0, 58, 34, base, 0.34);
      beat(0.22, 50, 30, base * 0.62, 0.30);
    } catch (_) {}
  }

  function startAmbientTimers(gen) {
    clearAmbientTimers();
    if (!enabled || appHidden || gen !== ambientGen) return;

    scheduleNextBell(gen);
    scheduleNextThunder(gen);
    scheduleNextCityChime(gen);
    scheduleNextMusicNote(gen);

    clockTimer = setInterval(function () {
      if (!enabled || appHidden || gen !== ambientGen) { clearAmbientTimers(); return; }
      if (currentMood === 'pathways' || currentMood === 'divination') triggerClockTickInternal();
    }, 1050);

    heartbeatTimer = setInterval(function () {
      if (!enabled || appHidden || gen !== ambientGen) { clearAmbientTimers(); return; }
      if (currentMood === 'battle') triggerHeartbeatPulse();
    }, 900);
  }

  /* --------------------------------------------------------------------------
   * Ambient Soundscape Graph (Pure, Warm, Ultra-Low Noise Floor)
   * -------------------------------------------------------------------------- */
  function ensureAmbientRunning() {
    if (!ctx || !enabled || appHidden) return;
    if (ambientStopTimer !== null) {
      clearTimeout(ambientStopTimer);
      ambientStopTimer = null;
    }
    if (ambient) {
      applyMoodToAmbient(currentMood, 0.75);
      if (bellTimer === null && musicTimer === null) startAmbientTimers(ambientGen);
      return;
    }

    ambientGen += 1;
    var gen = ambientGen;
    var cfg = getMoodConfig(currentMood);
    var now = safeNow();
    var allNodes = [];
    var stoppables = [];

    var ambMaster = ctx.createGain();
    ambMaster.gain.setValueAtTime(0.0001, now);
    ambMaster.gain.setTargetAtTime(1.0, now, 0.65);
    ambMaster.connect(ambientBus);
    allNodes.push(ambMaster);

    // 1) Warm D-Minor Cathedral Pad (smooth triangle/sine blend + gentle LFO)
    var padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(cfg.padCutoff, now);
    padFilter.Q.setValueAtTime(cfg.padQ, now);

    var padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.value = 0.05;
    var padLfoG = ctx.createGain();
    padLfoG.gain.value = 95;
    padLfo.connect(padLfoG);
    padLfoG.connect(padFilter.frequency);
    padLfo.start(now);
    stoppables.push(padLfo);

    var padGain = ctx.createGain();
    padGain.gain.setValueAtTime(Math.max(0.0001, cfg.padGain), now);
    padFilter.connect(padGain);
    var padEcho = ctx.createGain();
    padEcho.gain.value = 0.48;
    padGain.connect(ambMaster);
    padGain.connect(padEcho);
    padEcho.connect(echoSend);
    allNodes.push(padFilter, padLfo, padLfoG, padGain, padEcho);

    var padVoices = [
      { freq: 73.42, type: 'triangle', g: 0.28, pan: -0.22, dMul: -1 },
      { freq: 73.42, type: 'sine',     g: 0.26, pan:  0.22, dMul:  1 },
      { freq: 110.00, type: 'triangle', g: 0.18, pan: -0.40, dMul: -0.8 },
      { freq: 110.00, type: 'sawtooth', g: 0.09, pan:  0.40, dMul:  0.8 },
      { freq: 174.61, type: 'triangle', g: 0.14, pan: -0.32, dMul:  1.0 },
      { freq: 220.00, type: 'sine',     g: 0.13, pan:  0.32, dMul: -0.7 },
      { freq: 261.63, type: 'sine',     g: 0.08, pan:  0.00, dMul:  0.6 }
    ];
    var detuneOscs = [];
    for (var i = 0; i < padVoices.length; i++) {
      var v = padVoices[i];
      var osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.value = v.freq;
      osc.detune.value = v.dMul * cfg.detuneSpread;
      var vg = ctx.createGain();
      vg.gain.value = v.g;
      var vp = makePan(v.pan);
      osc.connect(vg);
      if (vp) { vg.connect(vp); vp.connect(padFilter); allNodes.push(vp); }
      else { vg.connect(padFilter); }
      osc.start(now);
      stoppables.push(osc);
      detuneOscs.push({ osc: osc, dMul: v.dMul });
      allNodes.push(osc, vg);
    }

    // 2) Warm Muffled Cello / Organ Bass Swell (pure soul underneath)
    var celloGain = ctx.createGain();
    celloGain.gain.setValueAtTime(Math.max(0.0001, cfg.celloGain), now);
    var celloLp = ctx.createBiquadFilter();
    celloLp.type = 'lowpass';
    celloLp.frequency.value = 250;
    celloLp.Q.value = 0.7;
    var celloSwell = ctx.createGain();
    celloSwell.gain.value = 0.74;
    var celloLfo = ctx.createOscillator();
    celloLfo.type = 'sine';
    celloLfo.frequency.value = 0.085;
    var celloLfoG = ctx.createGain();
    celloLfoG.gain.value = 0.24;
    celloLfo.connect(celloLfoG);
    celloLfoG.connect(celloSwell.gain);
    celloLfo.start(now);
    stoppables.push(celloLfo);

    var cOsc1 = ctx.createOscillator();
    cOsc1.type = 'sawtooth';
    cOsc1.frequency.value = 73.42; // D2
    var cOsc2 = ctx.createOscillator();
    cOsc2.type = 'triangle';
    cOsc2.frequency.value = 110.00; // A2
    var cO2g = ctx.createGain();
    cO2g.gain.value = 0.55;
    cOsc1.connect(celloLp);
    cOsc2.connect(cO2g);
    cO2g.connect(celloLp);
    celloLp.connect(celloSwell);
    celloSwell.connect(celloGain);
    celloGain.connect(ambMaster);
    cOsc1.start(now);
    cOsc2.start(now);
    stoppables.push(cOsc1, cOsc2);
    allNodes.push(celloGain, celloLp, celloSwell, celloLfo, celloLfoG, cOsc1, cOsc2, cO2g);

    // 3) Sub-Bass Cathedral Foundation
    var subGain = ctx.createGain();
    subGain.gain.setValueAtTime(Math.max(0.0001, cfg.subGain), now);
    var subLp = ctx.createBiquadFilter();
    subLp.type = 'lowpass';
    subLp.frequency.value = 95;
    var subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = 36.71; // D1
    subOsc.connect(subLp);
    subLp.connect(subGain);
    subGain.connect(ambMaster);
    subOsc.start(now);
    stoppables.push(subOsc);
    allNodes.push(subGain, subLp, subOsc);

    // 4) Ethereal Ninth & Shimmer Layer
    var ninthGain = ctx.createGain();
    ninthGain.gain.setValueAtTime(Math.max(0.0001, cfg.ninthGain), now);
    var nOsc1 = ctx.createOscillator(); nOsc1.type = 'sine'; nOsc1.frequency.value = 329.63;
    var nOsc2 = ctx.createOscillator(); nOsc2.type = 'sine'; nOsc2.frequency.value = 329.63; nOsc2.detune.value = 4.5;
    nOsc1.connect(ninthGain); nOsc2.connect(ninthGain);
    ninthGain.connect(echoSend); ninthGain.connect(ambMaster);
    nOsc1.start(now); nOsc2.start(now);
    stoppables.push(nOsc1, nOsc2);
    allNodes.push(ninthGain, nOsc1, nOsc2);

    var shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(Math.max(0.0001, cfg.shimmerGain), now);
    var shOsc1 = ctx.createOscillator(); shOsc1.type = 'sine'; shOsc1.frequency.value = 440.0;
    var shOsc2 = ctx.createOscillator(); shOsc2.type = 'sine'; shOsc2.frequency.value = 587.33;
    var shO2g = ctx.createGain(); shO2g.gain.value = 0.6;
    shOsc1.connect(shimmerGain);
    shOsc2.connect(shO2g); shO2g.connect(shimmerGain);
    shimmerGain.connect(echoSend);
    shOsc1.start(now); shOsc2.start(now);
    stoppables.push(shOsc1, shOsc2);
    allNodes.push(shimmerGain, shOsc1, shOsc2, shO2g);

    // 5) Ultra-Soft Velvet Wind Murmur (strictly capped <= 380 Hz — ZERO static!)
    var fogGain = ctx.createGain();
    fogGain.gain.setValueAtTime(Math.max(0.0001, cfg.fogGain), now);
    fogGain.connect(ambMaster);
    var fogLowLp = ctx.createBiquadFilter();
    fogLowLp.type = 'lowpass';
    fogLowLp.frequency.setValueAtTime(Math.min(360, cfg.fogLowFreq), now);
    fogLowLp.Q.value = 0.6;
    var fogHighLp = ctx.createBiquadFilter();
    fogHighLp.type = 'lowpass';
    fogHighLp.frequency.setValueAtTime(Math.min(380, cfg.fogHighFreq), now);
    fogHighLp.Q.value = 0.7;
    var fogHighMix = ctx.createGain();
    fogHighMix.gain.value = 0.35;

    var fogLfo = ctx.createOscillator();
    fogLfo.type = 'sine';
    fogLfo.frequency.value = 0.045;
    var fogLfoG = ctx.createGain();
    fogLfoG.gain.value = 48;
    fogLfo.connect(fogLfoG);
    fogLfoG.connect(fogLowLp.frequency);
    fogLfo.start(now);
    stoppables.push(fogLfo);

    if (brownBuffer) {
      var brSrc = ctx.createBufferSource();
      brSrc.buffer = brownBuffer;
      brSrc.loop = true;
      brSrc.connect(fogLowLp);
      fogLowLp.connect(fogGain);
      brSrc.start(now);
      stoppables.push(brSrc);
      allNodes.push(brSrc);
    }
    if (pinkBuffer) {
      var pkSrc = ctx.createBufferSource();
      pkSrc.buffer = pinkBuffer;
      pkSrc.loop = true;
      pkSrc.connect(fogHighLp);
      fogHighLp.connect(fogHighMix);
      fogHighMix.connect(fogGain);
      pkSrc.start(now, 0.8);
      stoppables.push(pkSrc);
      allNodes.push(pkSrc);
    }
    allNodes.push(fogGain, fogLowLp, fogHighLp, fogHighMix, fogLfo, fogLfoG);

    // 6) Mellow Distant Rain Murmur (strictly <= 950 Hz, gain 0.012-0.024 — NEVER hiss!)
    var rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(Math.max(0.0001, cfg.rainGain || 0), now);
    rainGain.connect(ambMaster);
    var rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.setValueAtTime(Math.min(950, cfg.rainFreq || 850), now);
    rainLp.Q.value = 0.55;
    var rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 260;
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    if (pinkBuffer) {
      var rSrc = ctx.createBufferSource();
      rSrc.buffer = pinkBuffer;
      rSrc.loop = true;
      rSrc.playbackRate.value = 0.92;
      rSrc.connect(rainHp);
      rSrc.start(now, 1.9);
      stoppables.push(rSrc);
      allNodes.push(rSrc);
    }
    allNodes.push(rainGain, rainLp, rainHp);

    // 7) Deep Rolling Ocean Surf (Five Seas, <= 320 Hz velvet swell)
    var surfGain = ctx.createGain();
    surfGain.gain.setValueAtTime(Math.max(0.0001, cfg.surfGain || 0), now);
    surfGain.connect(ambMaster);
    var surfLp = ctx.createBiquadFilter();
    surfLp.type = 'lowpass';
    surfLp.frequency.setValueAtTime(215, now);
    surfLp.Q.value = 0.7;
    var surfWaveG = ctx.createGain();
    surfWaveG.gain.value = 0.65;
    var surfLfo = ctx.createOscillator();
    surfLfo.type = 'sine';
    surfLfo.frequency.value = 0.13;
    var surfLfoFreq = ctx.createGain();
    surfLfoFreq.gain.value = 95;
    var surfLfoAmp = ctx.createGain();
    surfLfoAmp.gain.value = 0.30;
    surfLfo.connect(surfLfoFreq); surfLfoFreq.connect(surfLp.frequency);
    surfLfo.connect(surfLfoAmp); surfLfoAmp.connect(surfWaveG.gain);
    surfLfo.start(now);
    stoppables.push(surfLfo);
    surfLp.connect(surfWaveG); surfWaveG.connect(surfGain);
    if (brownBuffer) {
      var sSrc = ctx.createBufferSource();
      sSrc.buffer = brownBuffer;
      sSrc.loop = true;
      sSrc.playbackRate.value = 0.80;
      sSrc.connect(surfLp);
      sSrc.start(now, 2.7);
      stoppables.push(sSrc);
      allNodes.push(sSrc);
    }
    allNodes.push(surfGain, surfLp, surfWaveG, surfLfo, surfLfoFreq, surfLfoAmp);

    // 8) Ethereal Formant High Choir (Sefirah / Sefirot)
    var choirGain = ctx.createGain();
    choirGain.gain.setValueAtTime(Math.max(0.0001, cfg.choirGain || 0), now);
    choirGain.connect(ambMaster);
    var choirEcho = ctx.createGain();
    choirEcho.gain.value = 0.78;
    choirGain.connect(choirEcho); choirEcho.connect(echoSend);
    var choirIn = ctx.createGain(); choirIn.gain.value = 0.82;
    var chF1 = ctx.createBiquadFilter(); chF1.type = 'bandpass'; chF1.frequency.value = 540; chF1.Q.value = 2.6;
    var chF2 = ctx.createBiquadFilter(); chF2.type = 'bandpass'; chF2.frequency.value = 1120; chF2.Q.value = 3.0;
    var chLfo = ctx.createOscillator(); chLfo.type = 'sine'; chLfo.frequency.value = 0.055;
    var chLG1 = ctx.createGain(); chLG1.gain.value = 110;
    var chLG2 = ctx.createGain(); chLG2.gain.value = 190;
    chLfo.connect(chLG1); chLfo.connect(chLG2);
    chLG1.connect(chF1.frequency); chLG2.connect(chF2.frequency);
    chLfo.start(now); stoppables.push(chLfo);
    var cf1g = ctx.createGain(); cf1g.gain.value = 0.82;
    var cf2g = ctx.createGain(); cf2g.gain.value = 0.36;
    choirIn.connect(chF1); choirIn.connect(chF2);
    chF1.connect(cf1g); chF2.connect(cf2g);
    cf1g.connect(choirGain); cf2g.connect(choirGain);
    allNodes.push(choirGain, choirEcho, choirIn, chF1, chF2, chLfo, chLG1, chLG2, cf1g, cf2g);

    var choirVoices = [
      { f: 293.66, g: 0.24, pan: -0.38, d: -5 },
      { f: 440.00, g: 0.22, pan:  0.38, d:  5 },
      { f: 587.33, g: 0.16, pan: -0.20, d:  3.5 },
      { f: 659.25, g: 0.10, pan:  0.20, d: -4 }
    ];
    for (var cv = 0; cv < choirVoices.length; cv++) {
      var cvi = choirVoices[cv];
      var co = ctx.createOscillator();
      co.type = 'triangle';
      co.frequency.value = cvi.f;
      co.detune.value = cvi.d;
      var cog = ctx.createGain(); cog.gain.value = cvi.g;
      var cop = makePan(cvi.pan);
      co.connect(cog);
      if (cop) { cog.connect(cop); cop.connect(choirIn); allNodes.push(cop); }
      else { cog.connect(choirIn); }
      co.start(now);
      stoppables.push(co);
      allNodes.push(co, cog);
    }

    ambient = {
      gen: gen, master: ambMaster, padFilter: padFilter, padGain: padGain,
      celloGain: celloGain, subGain: subGain, shimmerGain: shimmerGain,
      ninthGain: ninthGain, fogGain: fogGain, fogLowLp: fogLowLp, fogHighLp: fogHighLp,
      rainGain: rainGain, rainLp: rainLp, surfGain: surfGain, choirGain: choirGain,
      detuneOscs: detuneOscs, allNodes: allNodes, stoppables: stoppables
    };

    startAmbientTimers(gen);
  }

  function applyMoodToAmbient(mood, timeConst) {
    if (!ctx) return;
    var cfg = getMoodConfig(mood);
    var tc = Math.max(0.08, timeConst || 0.85);
    smoothParam(echoWetGain && echoWetGain.gain, cfg.reverbWet, tc, true);
    if (!ambient) return;
    smoothParam(ambient.padGain.gain, cfg.padGain, tc, true);
    smoothParam(ambient.padFilter.frequency, cfg.padCutoff, tc, false);
    smoothParam(ambient.padFilter.Q, cfg.padQ, tc, false);
    smoothParam(ambient.celloGain.gain, cfg.celloGain, tc, true);
    smoothParam(ambient.subGain.gain, cfg.subGain, tc, true);
    smoothParam(ambient.shimmerGain.gain, cfg.shimmerGain, tc, true);
    smoothParam(ambient.ninthGain.gain, cfg.ninthGain, tc, true);
    smoothParam(ambient.fogGain.gain, cfg.fogGain, tc, true);
    smoothParam(ambient.fogLowLp.frequency, Math.min(360, cfg.fogLowFreq), tc, false);
    smoothParam(ambient.fogHighLp.frequency, Math.min(380, cfg.fogHighFreq), tc, false);
    smoothParam(ambient.rainGain.gain, cfg.rainGain || 0, tc, true);
    smoothParam(ambient.rainLp.frequency, Math.min(950, cfg.rainFreq || 850), tc, false);
    smoothParam(ambient.surfGain.gain, cfg.surfGain || 0, tc, true);
    smoothParam(ambient.choirGain.gain, cfg.choirGain || 0, tc, true);
    for (var i = 0; i < ambient.detuneOscs.length; i++) {
      var d = ambient.detuneOscs[i];
      smoothParam(d.osc.detune, d.dMul * cfg.detuneSpread, tc, false);
    }
  }

  function stopAmbientGracefully() {
    ambientGen += 1;
    clearAmbientTimers();
    if (!ambient) return;
    var doomed = ambient;
    ambient = null;
    if (ambientStopTimer !== null) { clearTimeout(ambientStopTimer); ambientStopTimer = null; }
    smoothParam(doomed.master.gain, 0.0001, 0.14, true);
    ambientStopTimer = setTimeout(function () {
      ambientStopTimer = null;
      for (var i = 0; i < doomed.stoppables.length; i++) {
        try { doomed.stoppables[i].stop(); } catch (_) {}
      }
      for (var j = 0; j < doomed.allNodes.length; j++) {
        try { doomed.allNodes[j].disconnect(); } catch (_) {}
      }
    }, 760);
  }

  /* --------------------------------------------------------------------------
   * Public Control API
   * -------------------------------------------------------------------------- */
  function setEnabled(flag) {
    try {
      var next = !!flag;
      if (next === enabled && (!next || (ctx && ambient && ctx.state === 'running'))) return;
      enabled = next;
      if (enabled) {
        if (!initialized || !ctx) init();
        if (!ctx) return;
        if (ctx.state === 'suspended' && !appHidden) {
          try {
            ctx.resume().then(function () {
              if (enabled && !appHidden) {
                ensureAmbientRunning();
                smoothParam(masterGain.gain, 0.78, 0.35, true);
              }
            }).catch(function () {});
          } catch (_) {}
        } else if (!appHidden) {
          ensureAmbientRunning();
          smoothParam(masterGain.gain, 0.78, 0.35, true);
        }
      } else {
        if (masterGain) smoothParam(masterGain.gain, 0.0001, 0.12, true);
        stopAmbientGracefully();
      }
    } catch (_) {}
  }

  function isEnabled() { return !!enabled; }

  function setMood(mood) {
    try {
      var key = (typeof mood === 'string' && MOODS[mood]) ? mood : 'sanctum';
      if (key === currentMood && ambient) return;
      currentMood = key;
      motifIndex = 0;
      if (ctx) {
        applyMoodToAmbient(key, 0.9);
        if (ambient && enabled && !appHidden) scheduleNextMusicNote(ambientGen);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
   * Procedural Sound Effects (Silky, Damped, Zero Static)
   * -------------------------------------------------------------------------- */
  function playSwipe(velocity) {
    try {
      if (!isReady()) return;
      var vel = clamp(typeof velocity === 'number' && isFinite(velocity) ? velocity : 1, 0.35, 2.2);
      var now = safeNow();
      var dur = clamp(0.42 - vel * 0.06, 0.24, 0.46);
      var peak = clamp(0.055 + vel * 0.025, 0.045, 0.11);
      var nodes = [];

      if (pinkBuffer) {
        var src = ctx.createBufferSource();
        src.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 2.0;
        bp.frequency.setValueAtTime(220, now);
        bp.frequency.exponentialRampToValueAtTime(760 + vel * 240, now + dur * 0.42);
        bp.frequency.exponentialRampToValueAtTime(260, now + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + dur * 0.28);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp); bp.connect(g);
        connectOut(g, 0.68, 0.56, (Math.random() - 0.5) * 0.4, nodes);
        src.start(now, Math.random() * 3.0, dur + 0.08);
        nodes.push(src, bp, g);
      }

      var sh = ctx.createOscillator();
      sh.type = 'sine';
      var baseF = 587.33 * (0.94 + vel * 0.07);
      sh.frequency.setValueAtTime(baseF, now);
      sh.frequency.exponentialRampToValueAtTime(baseF * 1.5, now + dur * 0.85);
      var shG = ctx.createGain();
      shG.gain.setValueAtTime(0.0001, now);
      shG.gain.linearRampToValueAtTime(0.022 + vel * 0.01, now + dur * 0.25);
      shG.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.1);
      sh.connect(shG);
      connectOut(shG, 0.38, 0.72, 0.14, nodes);
      sh.start(now); sh.stop(now + dur * 1.15 + 0.05);
      nodes.push(sh, shG);
      scheduleCleanup(nodes, now + dur * 1.3 + 0.2);
    } catch (_) {}
  }

  function playCardFlip() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      if (pinkBuffer) {
        var ns = ctx.createBufferSource(); ns.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.5;
        bp.frequency.setValueAtTime(1250, now);
        bp.frequency.exponentialRampToValueAtTime(720, now + 0.09);
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.11, now + 0.008);
        ng.gain.exponentialRampToValueAtTime(0.015, now + 0.032);
        ng.gain.linearRampToValueAtTime(0.075, now + 0.044);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
        ns.connect(bp); bp.connect(ng);
        connectOut(ng, 0.8, 0.28, 0, nodes);
        ns.start(now, Math.random() * 2.5, 0.13);
        nodes.push(ns, bp, ng);
      }
      var th = ctx.createOscillator(); th.type = 'sine';
      th.frequency.setValueAtTime(155, now); th.frequency.exponentialRampToValueAtTime(68, now + 0.065);
      var tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now); tg.gain.linearRampToValueAtTime(0.08, now + 0.006); tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      th.connect(tg); connectOut(tg, 0.8, 0.16, 0, nodes);
      th.start(now); th.stop(now + 0.085); nodes.push(th, tg);

      var chime = [{ f: 880.0, t: 0.024, d: 0.58, g: 0.05, p: -0.2 }, { f: 1174.66, t: 0.066, d: 0.68, g: 0.055, p: 0 }, { f: 1396.91, t: 0.11, d: 0.82, g: 0.046, p: 0.2 }];
      for (var i = 0; i < chime.length; i++) {
        var c = chime[i], ct = now + c.t;
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = c.f;
        var cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, ct); cg.gain.linearRampToValueAtTime(c.g, ct + 0.01); cg.gain.exponentialRampToValueAtTime(0.0001, ct + c.d);
        o.connect(cg); connectOut(cg, 0.56, 0.72, c.p, nodes);
        o.start(ct); o.stop(ct + c.d + 0.05); nodes.push(o, cg);
      }
      scheduleCleanup(nodes, now + 1.05);
    } catch (_) {}
  }

  function playMagicCast(freq) {
    try {
      if (!isReady()) return;
      var root = clamp(typeof freq === 'number' && isFinite(freq) ? freq : 523.25, 110, 1760);
      var now = safeNow();
      var nodes = [];
      var bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.linearRampToValueAtTime(0.14, now + 0.05);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.6;
      lp.frequency.setValueAtTime(root * 1.4, now);
      lp.frequency.exponentialRampToValueAtTime(Math.min(4200, root * 5.2), now + 0.18);
      lp.frequency.exponentialRampToValueAtTime(root * 1.5, now + 1.55);
      lp.connect(bus); connectOut(bus, 0.62, 0.75, 0, nodes);
      nodes.push(bus, lp);

      var ratios = [
        { r: 0.5, t: 'sine', g: 0.42, d: 0 },
        { r: 1.0, t: 'triangle', g: 0.36, d: -4 },
        { r: 1.5, t: 'triangle', g: 0.28, d: 3 },
        { r: 2.0, t: 'sine', g: 0.22, d: -3 }
      ];
      for (var i = 0; i < ratios.length; i++) {
        var rt = ratios[i];
        var o = ctx.createOscillator(); o.type = rt.t; o.frequency.value = root * rt.r; o.detune.value = rt.d;
        var og = ctx.createGain(); og.gain.value = rt.g;
        o.connect(og); og.connect(lp);
        o.start(now); o.stop(now + 1.75); nodes.push(o, og);
      }
      var spk = [2.0, 2.5, 3.0, 4.0];
      for (var s = 0; s < spk.length; s++) {
        var st = now + 0.08 + s * 0.085;
        var sp = ctx.createOscillator(); sp.type = 'sine'; sp.frequency.value = Math.min(3600, root * spk[s]);
        var sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, st); sg.gain.linearRampToValueAtTime(0.032 - s * 0.005, st + 0.01); sg.gain.exponentialRampToValueAtTime(0.0001, st + 0.52);
        sp.connect(sg); connectOut(sg, 0.38, 0.80, (s % 2 === 0 ? -0.3 : 0.3), nodes);
        sp.start(st); sp.stop(st + 0.58); nodes.push(sp, sg);
      }
      scheduleCleanup(nodes, now + 1.9);
    } catch (_) {}
  }

  function playPendulumTick() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      clockToggle = !clockToggle;
      var nodes = [];
      var out = ctx.createGain(); out.gain.value = 0.20; nodes.push(out);
      var b1 = ctx.createOscillator(); b1.type = 'triangle';
      b1.frequency.setValueAtTime(clockToggle ? 2280 : 1980, now);
      b1.frequency.exponentialRampToValueAtTime(clockToggle ? 1280 : 1080, now + 0.024);
      var b1g = ctx.createGain();
      b1g.gain.setValueAtTime(0.0001, now); b1g.gain.linearRampToValueAtTime(0.55, now + 0.002); b1g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      b1.connect(b1g); b1g.connect(out); b1.start(now); b1.stop(now + 0.04); nodes.push(b1, b1g);
      connectOut(out, 0.72, 0.38, clockToggle ? -0.14 : 0.14, nodes);
      scheduleCleanup(nodes, now + 0.2);
    } catch (_) {}
  }

  function playWaxCrack() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var hit = function (off, freq, gain, dur, pan) {
        var t = now + off;
        if (pinkBuffer) {
          var ns = ctx.createBufferSource(); ns.buffer = pinkBuffer;
          var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
          bp.frequency.setValueAtTime(freq, t); bp.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur);
          var ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(gain, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          ns.connect(bp); bp.connect(ng); connectOut(ng, 0.85, 0.22, pan, nodes);
          ns.start(t, Math.random() * 2.5, dur + 0.02); nodes.push(ns, bp, ng);
        }
        var pop = ctx.createOscillator(); pop.type = 'triangle';
        pop.frequency.setValueAtTime(freq * 0.24, t); pop.frequency.exponentialRampToValueAtTime(95, t + Math.min(0.04, dur));
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, t); pg.gain.linearRampToValueAtTime(gain * 0.52, t + 0.003); pg.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.045, dur * 1.2));
        pop.connect(pg); connectOut(pg, 0.82, 0.18, pan, nodes);
        pop.start(t); pop.stop(t + 0.06); nodes.push(pop, pg);
      };
      hit(0.0, 1950, 0.22, 0.055, 0.0);
      hit(0.022, 2600, 0.13, 0.032, -0.16);
      hit(0.045, 2200, 0.10, 0.028, 0.18);
      scheduleCleanup(nodes, now + 0.32);
    } catch (_) {}
  }

  function playAscend() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var gongLp = ctx.createBiquadFilter(); gongLp.type = 'lowpass';
      gongLp.frequency.setValueAtTime(2400, now); gongLp.frequency.exponentialRampToValueAtTime(480, now + 4.0);
      connectOut(gongLp, 0.52, 0.78, 0, nodes); nodes.push(gongLp);

      var gp = [
        { f: 73.42, g: 0.24, d: 4.2, t: 'sine' }, { f: 110.0, g: 0.18, d: 3.8, t: 'triangle' },
        { f: 146.83, g: 0.16, d: 3.5, t: 'sine' }, { f: 293.66, g: 0.10, d: 2.9, t: 'sine' }, { f: 440.0, g: 0.06, d: 2.4, t: 'sine' }
      ];
      for (var i = 0; i < gp.length; i++) {
        var go = ctx.createOscillator(); go.type = gp[i].t; go.frequency.value = gp[i].f;
        var gg = ctx.createGain();
        gg.gain.setValueAtTime(0.0001, now); gg.gain.linearRampToValueAtTime(gp[i].g, now + 0.025 + i * 0.006); gg.gain.exponentialRampToValueAtTime(0.0001, now + gp[i].d);
        go.connect(gg); gg.connect(gongLp); go.start(now); go.stop(now + gp[i].d + 0.12); nodes.push(go, gg);
      }

      var choirBus = ctx.createGain();
      choirBus.gain.setValueAtTime(0.0001, now);
      choirBus.gain.linearRampToValueAtTime(0.19, now + 0.85);
      choirBus.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);
      var f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 2.6;
      f1.frequency.setValueAtTime(360, now + 0.08); f1.frequency.exponentialRampToValueAtTime(760, now + 1.6); f1.frequency.exponentialRampToValueAtTime(500, now + 3.7);
      choirBus.connect(f1); connectOut(f1, 0.45, 0.88, 0, nodes); nodes.push(choirBus, f1);

      var cn = [146.83, 220.0, 293.66, 440.0, 587.33];
      for (var c = 0; c < cn.length; c++) {
        var co = ctx.createOscillator(); co.type = 'triangle';
        co.frequency.setValueAtTime(cn[c] * 0.97, now + 0.04); co.frequency.exponentialRampToValueAtTime(cn[c], now + 0.68);
        var cg = ctx.createGain(); cg.gain.value = 0.22;
        co.connect(cg); cg.connect(choirBus); co.start(now + 0.04); co.stop(now + 4.0); nodes.push(co, cg);
      }
      var bells = [587.33, 880.0, 1174.66, 1760.0];
      for (var b = 0; b < bells.length; b++) {
        var bt = now + 0.25 + b * 0.18;
        var bo = ctx.createOscillator(); bo.type = 'sine'; bo.frequency.value = bells[b];
        var bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, bt); bg.gain.linearRampToValueAtTime(0.058 - b * 0.008, bt + 0.015); bg.gain.exponentialRampToValueAtTime(0.0001, bt + 1.85);
        bo.connect(bg); connectOut(bg, 0.36, 0.82, (b % 2 === 0 ? -0.28 : 0.28), nodes);
        bo.start(bt); bo.stop(bt + 1.95); nodes.push(bo, bg);
      }
      scheduleCleanup(nodes, now + 4.3);
    } catch (_) {}
  }

  function playHit(isCrit) {
    try {
      if (!isReady()) return;
      var crit = !!isCrit;
      var now = safeNow();
      var nodes = [];
      var sub = ctx.createOscillator(); sub.type = crit ? 'triangle' : 'sine';
      sub.frequency.setValueAtTime(crit ? 175 : 138, now); sub.frequency.exponentialRampToValueAtTime(34, now + (crit ? 0.24 : 0.16));
      var subG = ctx.createGain();
      subG.gain.setValueAtTime(0.0001, now); subG.gain.linearRampToValueAtTime(crit ? 0.34 : 0.25, now + 0.005); subG.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.26 : 0.18));
      sub.connect(subG); connectOut(subG, 0.9, 0.22, 0, nodes);
      sub.start(now); sub.stop(now + 0.3); nodes.push(sub, subG);

      if (pinkBuffer) {
        var ns = ctx.createBufferSource(); ns.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(crit ? 1650 : 1200, now); bp.frequency.exponentialRampToValueAtTime(520, now + (crit ? 0.2 : 0.11));
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now); ng.gain.linearRampToValueAtTime(crit ? 0.18 : 0.13, now + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.22 : 0.13));
        ns.connect(bp); bp.connect(ng); connectOut(ng, 0.8, crit ? 0.45 : 0.26, 0, nodes);
        ns.start(now, Math.random() * 2.5, crit ? 0.25 : 0.16); nodes.push(ns, bp, ng);
      }
      if (crit) {
        var ring = ctx.createOscillator(); ring.type = 'sine';
        ring.frequency.setValueAtTime(1174.66, now + 0.01); ring.frequency.exponentialRampToValueAtTime(1760.0, now + 0.09);
        var rg = ctx.createGain();
        rg.gain.setValueAtTime(0.0001, now + 0.01); rg.gain.linearRampToValueAtTime(0.075, now + 0.02); rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
        ring.connect(rg); connectOut(rg, 0.44, 0.78, 0, nodes);
        ring.start(now + 0.01); ring.stop(now + 0.68); nodes.push(ring, rg);
      }
      scheduleCleanup(nodes, now + (crit ? 0.8 : 0.4));
    } catch (_) {}
  }

  function playDamage() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var thud = ctx.createOscillator(); thud.type = 'sine';
      thud.frequency.setValueAtTime(98, now); thud.frequency.exponentialRampToValueAtTime(32, now + 0.24);
      var tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now); tg.gain.linearRampToValueAtTime(0.28, now + 0.008); tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      thud.connect(tg); connectOut(tg, 0.88, 0.22, 0, nodes);
      thud.start(now); thud.stop(now + 0.32); nodes.push(thud, tg);

      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.4;
      lp.frequency.setValueAtTime(340, now); lp.frequency.exponentialRampToValueAtTime(125, now + 0.78);
      var dg = ctx.createGain();
      dg.gain.setValueAtTime(0.0001, now); dg.gain.linearRampToValueAtTime(0.12, now + 0.03); dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.84);
      lp.connect(dg); connectOut(dg, 0.72, 0.52, 0, nodes); nodes.push(lp, dg);

      var dis = [73.42, 77.78, 103.83];
      for (var i = 0; i < dis.length; i++) {
        var o = ctx.createOscillator(); o.type = 'triangle';
        o.frequency.setValueAtTime(dis[i], now); o.frequency.exponentialRampToValueAtTime(dis[i] * 0.88, now + 0.78);
        var og = ctx.createGain(); og.gain.value = 0.42;
        o.connect(og); og.connect(lp); o.start(now); o.stop(now + 0.88); nodes.push(o, og);
      }
      scheduleCleanup(nodes, now + 1.0);
    } catch (_) {}
  }

  function playRuneNode(index) {
    try {
      if (!isReady()) return;
      var raw = typeof index === 'number' && isFinite(index) ? Math.floor(index) : 0;
      var idx = clamp(raw, 0, RUNE_FREQS.length - 1);
      var freq = RUNE_FREQS[idx];
      var now = safeNow();
      var pan = ((idx / 7) - 0.5) * 0.58;
      var nodes = [];
      var bus = ctx.createGain(); bus.gain.value = 1.0; nodes.push(bus);
      var parts = [
        { r: 0.5, g: 0.04, d: 0.9, t: 'sine' }, { r: 1.0, g: 0.105, d: 1.15, t: 'sine' },
        { r: 2.0, g: 0.036, d: 0.76, t: 'triangle' }, { r: 2.756, g: 0.016, d: 0.48, t: 'sine' }
      ];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var o = ctx.createOscillator(); o.type = p.t; o.frequency.value = freq * p.r;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(p.g, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        o.connect(g); g.connect(bus); o.start(now); o.stop(now + p.d + 0.05); nodes.push(o, g);
      }
      connectOut(bus, 0.54, 0.78, pan, nodes);
      scheduleCleanup(nodes, now + 1.35);
    } catch (_) {}
  }

  function playWhisper() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 1.35;
      var nodes = [];
      if (pinkBuffer) {
        var src = ctx.createBufferSource(); src.buffer = pinkBuffer; src.playbackRate.value = 0.88;
        var f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 3.8;
        f1.frequency.setValueAtTime(360, now); f1.frequency.exponentialRampToValueAtTime(680, now + 0.46); f1.frequency.exponentialRampToValueAtTime(380, now + dur);
        var env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now); env.gain.linearRampToValueAtTime(0.068, now + 0.34); env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(f1); f1.connect(env);
        connectOut(env, 0.36, 0.82, (Math.random() - 0.5) * 0.65, nodes);
        src.start(now, Math.random() * 2.5, dur + 0.1); nodes.push(src, f1, env);
      }
      var air = ctx.createOscillator(); air.type = 'sine';
      air.frequency.setValueAtTime(293.66, now); air.frequency.exponentialRampToValueAtTime(277.18, now + dur);
      var airG = ctx.createGain();
      airG.gain.setValueAtTime(0.0001, now); airG.gain.linearRampToValueAtTime(0.02, now + 0.4); airG.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      air.connect(airG); connectOut(airG, 0.28, 0.84, 0.16, nodes);
      air.start(now); air.stop(now + dur + 0.08); nodes.push(air, airG);
      scheduleCleanup(nodes, now + dur + 0.25);
    } catch (_) {}
  }

  function playClick() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var m1 = ctx.createOscillator(); m1.type = 'triangle';
      m1.frequency.setValueAtTime(1780, now); m1.frequency.exponentialRampToValueAtTime(920, now + 0.016);
      var m1g = ctx.createGain();
      m1g.gain.setValueAtTime(0.0001, now); m1g.gain.linearRampToValueAtTime(0.11, now + 0.002); m1g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      m1.connect(m1g); connectOut(m1g, 0.85, 0.16, 0, nodes);
      m1.start(now); m1.stop(now + 0.03); nodes.push(m1, m1g);
      scheduleCleanup(nodes, now + 0.12);
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
   * Interactive 2D World Sound Effects
   * -------------------------------------------------------------------------- */
  function playFootstep(surface) {
    try {
      if (!isReady()) return;
      var surf = (surface === 'wood' || surface === 'ash' || surface === 'marble') ? surface : 'stone';
      var now = safeNow();
      stepToggle = !stepToggle;
      var jitter = 0.93 + Math.random() * 0.14;
      var pan = stepToggle ? -0.10 : 0.10;
      var nodes = [];

      if (surf === 'wood') {
        var k = ctx.createOscillator(); k.type = 'triangle';
        k.frequency.setValueAtTime((stepToggle ? 235 : 200) * jitter, now);
        k.frequency.exponentialRampToValueAtTime(92, now + 0.06);
        var kg = ctx.createGain();
        kg.gain.setValueAtTime(0.0001, now); kg.gain.linearRampToValueAtTime(0.095, now + 0.004); kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);
        k.connect(kg); connectOut(kg, 0.82, 0.28, pan, nodes);
        k.start(now); k.stop(now + 0.085); nodes.push(k, kg);
      } else if (surf === 'marble') {
        var mp = ctx.createOscillator(); mp.type = 'sine';
        mp.frequency.setValueAtTime((stepToggle ? 740 : 660) * jitter, now);
        mp.frequency.exponentialRampToValueAtTime(340, now + 0.032);
        var mpg = ctx.createGain();
        mpg.gain.setValueAtTime(0.0001, now); mpg.gain.linearRampToValueAtTime(0.048, now + 0.002); mpg.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
        mp.connect(mpg); connectOut(mpg, 0.48, 0.72, pan, nodes);
        mp.start(now); mp.stop(now + 0.055); nodes.push(mp, mpg);
      } else if (surf === 'ash') {
        if (pinkBuffer) {
          var ans = ctx.createBufferSource(); ans.buffer = pinkBuffer;
          var abp = ctx.createBiquadFilter(); abp.type = 'bandpass'; abp.Q.value = 1.1;
          abp.frequency.setValueAtTime(620 * jitter, now); abp.frequency.exponentialRampToValueAtTime(940 * jitter, now + 0.085);
          var ang = ctx.createGain();
          ang.gain.setValueAtTime(0.0001, now); ang.gain.linearRampToValueAtTime(0.052, now + 0.022); ang.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
          ans.connect(abp); abp.connect(ang); connectOut(ang, 0.74, 0.36, pan, nodes);
          ans.start(now, Math.random() * 2.5, 0.12); nodes.push(ans, abp, ang);
        }
      } else {
        // 'stone'
        var h = ctx.createOscillator(); h.type = 'sine';
        h.frequency.setValueAtTime((stepToggle ? 132 : 118) * jitter, now);
        h.frequency.exponentialRampToValueAtTime(56, now + 0.045);
        var hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, now); hg.gain.linearRampToValueAtTime(0.072, now + 0.004); hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        h.connect(hg); connectOut(hg, 0.85, 0.18, pan, nodes);
        h.start(now); h.stop(now + 0.06); nodes.push(h, hg);
        if (pinkBuffer) {
          var sns = ctx.createBufferSource(); sns.buffer = pinkBuffer;
          var sbp = ctx.createBiquadFilter(); sbp.type = 'bandpass'; sbp.frequency.value = 820 * jitter; sbp.Q.value = 1.6;
          var sng = ctx.createGain();
          sng.gain.setValueAtTime(0.0001, now); sng.gain.linearRampToValueAtTime(0.042, now + 0.004); sng.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
          sns.connect(sbp); sbp.connect(sng); connectOut(sng, 0.72, 0.28, pan, nodes);
          sns.start(now, Math.random() * 2.5, 0.05); nodes.push(sns, sbp, sng);
        }
      }
      scheduleCleanup(nodes, now + 0.28);
    } catch (_) {}
  }

  function playSpiritVision(active) {
    try {
      if (!isReady()) return;
      var on = active !== false;
      var now = safeNow();
      var nodes = [];
      var notes = on ? [587.33, 880.0, 1174.66, 1567.98] : [880.0, 587.33, 440.0];
      for (var i = 0; i < notes.length; i++) {
        var t = now + i * 0.058;
        var o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(notes[i], t);
        if (!on) o.frequency.exponentialRampToValueAtTime(notes[i] * 0.92, t + 0.56);
        var g = ctx.createGain();
        var dur = on ? 1.05 : 0.62;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((on ? 0.062 : 0.046) - i * 0.008, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); connectOut(g, 0.42, 0.84, (i - 1.5) * 0.2, nodes);
        o.start(t); o.stop(t + dur + 0.06); nodes.push(o, g);
      }
      if (pinkBuffer) {
        var ps = ctx.createBufferSource(); ps.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2.6;
        bp.frequency.setValueAtTime(on ? 380 : 940, now);
        bp.frequency.exponentialRampToValueAtTime(on ? 960 : 280, now + 0.58);
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, now); pg.gain.linearRampToValueAtTime(0.055, now + 0.14); pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
        ps.connect(bp); bp.connect(pg); connectOut(pg, 0.35, 0.8, 0, nodes);
        ps.start(now, Math.random() * 2.5, 0.85); nodes.push(ps, bp, pg);
      }
      scheduleCleanup(nodes, now + 1.35);
    } catch (_) {}
  }

  function playAirBullet() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var pop = ctx.createOscillator(); pop.type = 'triangle';
      pop.frequency.setValueAtTime(410, now); pop.frequency.exponentialRampToValueAtTime(86, now + 0.085);
      var popG = ctx.createGain();
      popG.gain.setValueAtTime(0.0001, now); popG.gain.linearRampToValueAtTime(0.24, now + 0.004); popG.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      pop.connect(popG); connectOut(popG, 0.88, 0.28, 0, nodes);
      pop.start(now); pop.stop(now + 0.115); nodes.push(pop, popG);

      var wh = ctx.createOscillator(); wh.type = 'sine';
      wh.frequency.setValueAtTime(1480, now + 0.01); wh.frequency.exponentialRampToValueAtTime(580, now + 0.22);
      var whG = ctx.createGain();
      whG.gain.setValueAtTime(0.0001, now + 0.01); whG.gain.linearRampToValueAtTime(0.045, now + 0.025); whG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      wh.connect(whG); connectOut(whG, 0.56, 0.62, 0, nodes);
      wh.start(now + 0.01); wh.stop(now + 0.26); nodes.push(wh, whG);

      if (pinkBuffer) {
        var ns = ctx.createBufferSource(); ns.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.0;
        bp.frequency.setValueAtTime(1150, now); bp.frequency.exponentialRampToValueAtTime(520, now + 0.22);
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now); ng.gain.linearRampToValueAtTime(0.11, now + 0.005); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
        ns.connect(bp); bp.connect(ng); connectOut(ng, 0.78, 0.36, 0, nodes);
        ns.start(now, Math.random() * 2.5, 0.25); nodes.push(ns, bp, ng);
      }
      scheduleCleanup(nodes, now + 0.38);
    } catch (_) {}
  }

  function playDash() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 0.32;
      var nodes = [];
      if (pinkBuffer) {
        var src = ctx.createBufferSource(); src.buffer = pinkBuffer;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.9;
        bp.frequency.setValueAtTime(320, now); bp.frequency.exponentialRampToValueAtTime(980, now + 0.09); bp.frequency.exponentialRampToValueAtTime(360, now + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.12, now + 0.045); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp); bp.connect(g); connectOut(g, 0.75, 0.48, (Math.random() - 0.5) * 0.35, nodes);
        src.start(now, Math.random() * 2.5, dur + 0.06); nodes.push(src, bp, g);
      }
      var bl = ctx.createOscillator(); bl.type = 'sine';
      bl.frequency.setValueAtTime(523.25, now); bl.frequency.exponentialRampToValueAtTime(1046.5, now + 0.14);
      var blG = ctx.createGain();
      blG.gain.setValueAtTime(0.0001, now); blG.gain.linearRampToValueAtTime(0.056, now + 0.025); blG.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      bl.connect(blG); connectOut(blG, 0.48, 0.72, 0, nodes);
      bl.start(now); bl.stop(now + 0.3); nodes.push(bl, blG);
      scheduleCleanup(nodes, now + 0.5);
    } catch (_) {}
  }

  function playPortal() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 1.55;
      var nodes = [];
      var sub = ctx.createOscillator(); sub.type = 'sine';
      sub.frequency.setValueAtTime(54, now); sub.frequency.exponentialRampToValueAtTime(112, now + 0.6); sub.frequency.exponentialRampToValueAtTime(42, now + dur);
      var subG = ctx.createGain();
      subG.gain.setValueAtTime(0.0001, now); subG.gain.linearRampToValueAtTime(0.20, now + 0.26); subG.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      sub.connect(subG); connectOut(subG, 0.85, 0.56, 0, nodes);
      sub.start(now); sub.stop(now + dur + 0.08); nodes.push(sub, subG);

      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(220, now); bp.frequency.exponentialRampToValueAtTime(1480, now + 0.7); bp.frequency.exponentialRampToValueAtTime(300, now + dur);
      var cBus = ctx.createGain();
      cBus.gain.setValueAtTime(0.0001, now); cBus.gain.linearRampToValueAtTime(0.16, now + 0.32); cBus.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      bp.connect(cBus); connectOut(cBus, 0.45, 0.86, 0, nodes); nodes.push(bp, cBus);

      var vn = [146.83, 220.0, 293.66, 440.0];
      for (var i = 0; i < vn.length; i++) {
        var o = ctx.createOscillator(); o.type = 'triangle';
        o.frequency.value = vn[i]; o.detune.value = (i % 2 === 0 ? -7 : 7);
        var og = ctx.createGain(); og.gain.value = 0.28;
        o.connect(og); og.connect(bp); o.start(now); o.stop(now + dur + 0.08); nodes.push(o, og);
      }
      scheduleCleanup(nodes, now + dur + 0.35);
    } catch (_) {}
  }

  function playLoot() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var coins = [
        { t: 0.0, f: [1567.98, 2349.32, 3135.96], g: 0.068, pan: -0.2 },
        { t: 0.09, f: [2093.0, 2637.02, 3951.07], g: 0.075, pan: 0.2 }
      ];
      for (var c = 0; c < coins.length; c++) {
        var cn = coins[c], ct = now + cn.t;
        for (var i = 0; i < cn.f.length; i++) {
          var o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = cn.f[i];
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, ct); g.gain.linearRampToValueAtTime(cn.g * (i === 0 ? 1 : i === 1 ? 0.35 : 0.14), ct + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, ct + (i === 0 ? 0.48 : 0.26));
          o.connect(g); connectOut(g, 0.56, 0.72, cn.pan, nodes);
          o.start(ct); o.stop(ct + 0.54); nodes.push(o, g);
        }
      }
      scheduleCleanup(nodes, now + 0.8);
    } catch (_) {}
  }

  function playQuestComplete() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2;
      lp.frequency.setValueAtTime(1200, now); lp.frequency.linearRampToValueAtTime(2400, now + 0.6); lp.frequency.exponentialRampToValueAtTime(980, now + 2.6);
      connectOut(lp, 0.54, 0.82, 0, nodes); nodes.push(lp);

      var hits = [
        { f: 293.66, t: 0.0, d: 0.52, g: 0.11 }, { f: 369.99, t: 0.16, d: 0.52, g: 0.11 },
        { f: 440.00, t: 0.32, d: 0.60, g: 0.12 }, { f: 293.66, t: 0.48, d: 2.0, g: 0.10 },
        { f: 369.99, t: 0.48, d: 2.0, g: 0.09 }, { f: 440.00, t: 0.48, d: 2.0, g: 0.095 }, { f: 587.33, t: 0.48, d: 2.2, g: 0.11 }
      ];
      for (var i = 0; i < hits.length; i++) {
        var h = hits[i], ht = now + h.t;
        var o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = h.f; o1.detune.value = -3.5;
        var o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = h.f; o2.detune.value = 3.5;
        var o2g = ctx.createGain(); o2g.gain.value = 0.42;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ht); g.gain.linearRampToValueAtTime(h.g, ht + 0.032); g.gain.exponentialRampToValueAtTime(0.0001, ht + h.d);
        o1.connect(g); o2.connect(o2g); o2g.connect(g); g.connect(lp);
        o1.start(ht); o2.start(ht); o1.stop(ht + h.d + 0.08); o2.stop(ht + h.d + 0.08);
        nodes.push(o1, o2, o2g, g);
      }
      var bells = [1174.66, 1479.98, 1760.0, 2349.32];
      for (var b = 0; b < bells.length; b++) {
        var bt = now + 0.5 + b * 0.09;
        var bo = ctx.createOscillator(); bo.type = 'sine'; bo.frequency.value = bells[b];
        var bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, bt); bg.gain.linearRampToValueAtTime(0.056 - b * 0.008, bt + 0.012); bg.gain.exponentialRampToValueAtTime(0.0001, bt + 1.65);
        bo.connect(bg); connectOut(bg, 0.36, 0.82, (b % 2 === 0 ? -0.28 : 0.28), nodes);
        bo.start(bt); bo.stop(bt + 1.75); nodes.push(bo, bg);
      }
      scheduleCleanup(nodes, now + 2.9);
    } catch (_) {}
  }

  function playInteract() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];
      var wd = ctx.createOscillator(); wd.type = 'triangle';
      wd.frequency.setValueAtTime(270, now); wd.frequency.exponentialRampToValueAtTime(140, now + 0.07);
      var wdg = ctx.createGain();
      wdg.gain.setValueAtTime(0.0001, now); wdg.gain.linearRampToValueAtTime(0.095, now + 0.006); wdg.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      wd.connect(wdg); connectOut(wdg, 0.72, 0.36, 0, nodes);
      wd.start(now); wd.stop(now + 0.1); nodes.push(wd, wdg);

      var tones = [{ f: 783.99, t: 0.012, g: 0.068, d: 0.46, p: -0.14 }, { f: 1174.66, t: 0.06, g: 0.054, d: 0.56, p: 0.14 }];
      for (var i = 0; i < tones.length; i++) {
        var tn = tones[i], tt = now + tn.t;
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = tn.f;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(tn.g, tt + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, tt + tn.d);
        o.connect(g); connectOut(g, 0.52, 0.72, tn.p, nodes);
        o.start(tt); o.stop(tt + tn.d + 0.06); nodes.push(o, g);
      }
      scheduleCleanup(nodes, now + 0.8);
    } catch (_) {}
  }

  var api = {
    init: init,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    setMood: setMood,
    playSwipe: playSwipe,
    playCardFlip: playCardFlip,
    playMagicCast: playMagicCast,
    playPendulumTick: playPendulumTick,
    playWaxCrack: playWaxCrack,
    playAscend: playAscend,
    playHit: playHit,
    playDamage: playDamage,
    playRuneNode: playRuneNode,
    playWhisper: playWhisper,
    playClick: playClick,
    playFootstep: playFootstep,
    playSpiritVision: playSpiritVision,
    playAirBullet: playAirBullet,
    playDash: playDash,
    playPortal: playPortal,
    playLoot: playLoot,
    playQuestComplete: playQuestComplete,
    playInteract: playInteract
  };

  if (typeof window !== 'undefined') {
    window.LOTM_AUDIO = api;
  }
})();
