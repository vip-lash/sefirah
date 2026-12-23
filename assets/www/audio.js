/* ============================================================================
 * LOTM Grimoire — Procedural Web Audio API Sound Engine (100% Offline)
 * Exposes window.LOTM_AUDIO
 * ============================================================================ */
(function () {
  'use strict';

  var MOODS = {
    sanctum: {
      padGain: 0.22,
      padCutoff: 520,
      padQ: 1.4,
      subGain: 0.16,
      shimmerGain: 0.032,
      ninthGain: 0.028,
      fogGain: 0.10,
      fogLowFreq: 210,
      fogHighFreq: 680,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.11,
      rainGain: 0.0,
      rainFreq: 1900,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.56,
      detuneSpread: 7.5
    },
    pathways: {
      padGain: 0.20,
      padCutoff: 640,
      padQ: 1.8,
      subGain: 0.13,
      shimmerGain: 0.042,
      ninthGain: 0.035,
      fogGain: 0.085,
      fogLowFreq: 250,
      fogHighFreq: 760,
      clockGain: 0.085,
      heartbeatGain: 0.0,
      bellGain: 0.09,
      rainGain: 0.0,
      rainFreq: 1900,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.52,
      detuneSpread: 6.5
    },
    chronicle: {
      padGain: 0.24,
      padCutoff: 390,
      padQ: 1.1,
      subGain: 0.19,
      shimmerGain: 0.015,
      ninthGain: 0.012,
      fogGain: 0.125,
      fogLowFreq: 165,
      fogHighFreq: 520,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.135,
      rainGain: 0.0,
      rainFreq: 1700,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.64,
      detuneSpread: 8.5
    },
    divination: {
      padGain: 0.18,
      padCutoff: 760,
      padQ: 2.1,
      subGain: 0.10,
      shimmerGain: 0.068,
      ninthGain: 0.052,
      fogGain: 0.115,
      fogLowFreq: 280,
      fogHighFreq: 960,
      clockGain: 0.095,
      heartbeatGain: 0.0,
      bellGain: 0.10,
      rainGain: 0.0,
      rainFreq: 2000,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.68,
      detuneSpread: 9.0
    },
    sefirot: {
      padGain: 0.21,
      padCutoff: 920,
      padQ: 1.6,
      subGain: 0.11,
      shimmerGain: 0.092,
      ninthGain: 0.072,
      fogGain: 0.105,
      fogLowFreq: 310,
      fogHighFreq: 1120,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.115,
      rainGain: 0.0,
      rainFreq: 2100,
      surfGain: 0.0,
      choirGain: 0.036,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.74,
      detuneSpread: 11.0
    },
    battle: {
      padGain: 0.25,
      padCutoff: 470,
      padQ: 2.6,
      subGain: 0.24,
      shimmerGain: 0.012,
      ninthGain: 0.008,
      fogGain: 0.145,
      fogLowFreq: 155,
      fogHighFreq: 640,
      clockGain: 0.0,
      heartbeatGain: 0.34,
      bellGain: 0.095,
      rainGain: 0.0,
      rainFreq: 1700,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.44,
      detuneSpread: 12.5
    },
    // --- Interactive World Zone Moods ---
    tingen: {
      padGain: 0.20,
      padCutoff: 495,
      padQ: 1.35,
      subGain: 0.14,
      shimmerGain: 0.022,
      ninthGain: 0.020,
      fogGain: 0.068,
      fogLowFreq: 195,
      fogHighFreq: 640,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.095,
      rainGain: 0.092,
      rainFreq: 2150,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.58,
      detuneSpread: 7.0
    },
    backlund: {
      padGain: 0.19,
      padCutoff: 415,
      padQ: 1.5,
      subGain: 0.16,
      shimmerGain: 0.016,
      ninthGain: 0.012,
      fogGain: 0.118,
      fogLowFreq: 175,
      fogHighFreq: 560,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.045,
      rainGain: 0.145,
      rainFreq: 1620,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.0,
      cityChimeGain: 0.092,
      reverbWet: 0.62,
      detuneSpread: 8.5
    },
    seas: {
      padGain: 0.115,
      padCutoff: 430,
      padQ: 1.25,
      subGain: 0.11,
      shimmerGain: 0.024,
      ninthGain: 0.018,
      fogGain: 0.16,
      fogLowFreq: 195,
      fogHighFreq: 890,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.055,
      rainGain: 0.055,
      rainFreq: 1850,
      surfGain: 0.19,
      choirGain: 0.0,
      thunderGain: 0.085,
      cityChimeGain: 0.0,
      reverbWet: 0.54,
      detuneSpread: 9.0
    },
    forsaken: {
      padGain: 0.22,
      padCutoff: 305,
      padQ: 2.85,
      subGain: 0.245,
      shimmerGain: 0.008,
      ninthGain: 0.006,
      fogGain: 0.138,
      fogLowFreq: 138,
      fogHighFreq: 520,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.05,
      rainGain: 0.0,
      rainFreq: 1400,
      surfGain: 0.0,
      choirGain: 0.0,
      thunderGain: 0.19,
      cityChimeGain: 0.0,
      reverbWet: 0.72,
      detuneSpread: 13.5
    },
    sefirah: {
      padGain: 0.18,
      padCutoff: 960,
      padQ: 1.65,
      subGain: 0.095,
      shimmerGain: 0.105,
      ninthGain: 0.085,
      fogGain: 0.125,
      fogLowFreq: 320,
      fogHighFreq: 1180,
      clockGain: 0.0,
      heartbeatGain: 0.0,
      bellGain: 0.11,
      rainGain: 0.0,
      rainFreq: 2200,
      surfGain: 0.0,
      choirGain: 0.078,
      thunderGain: 0.0,
      cityChimeGain: 0.0,
      reverbWet: 0.78,
      detuneSpread: 11.5
    }
  };

  // D minor pentatonic across ~1.5 octaves (index 0..7)
  var RUNE_FREQS = [
    587.33, // D5
    698.46, // F5
    783.99, // G5
    880.00, // A5
    1046.50, // C6
    1174.66, // D6
    1396.91, // F6
    1567.98  // G6
  ];

  // Low gothic bell roots (D1/D2/A1/F2)
  var BELL_ROOTS = [73.42, 55.00, 87.31, 73.42, 65.41];

  var ctx = null;
  var masterGain = null;
  var sfxBus = null;
  var reverbSend = null;
  var reverbWetGain = null;
  var reverbNode = null;
  var compressor = null;
  var warmthLow = null;
  var warmthHigh = null;

  var pinkBuffer = null;
  var brownBuffer = null;
  var whiteBuffer = null;

  var enabled = false;
  var currentMood = 'sanctum';
  var initialized = false;
  var unlockBound = false;

  // Ambient live state
  var ambient = null;
  var ambientGen = 0;
  var ambientStopTimer = null;
  var bellTimer = null;
  var clockTimer = null;
  var heartbeatTimer = null;
  var thunderTimer = null;
  var cityChimeTimer = null;
  var clockToggle = false;
  var stepToggle = false;

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function safeNow() {
    return ctx ? ctx.currentTime : 0;
  }

  function isReady() {
    if (!ctx || !enabled || !masterGain) return false;
    if (ctx.state === 'suspended') {
      try {
        ctx.resume().catch(function () {});
      } catch (_) {}
      return false;
    }
    return ctx.state === 'running';
  }

  function getMoodConfig(mood) {
    return MOODS[mood] || MOODS.sanctum;
  }

  function createNoiseBuffers(audioCtx) {
    var sr = audioCtx.sampleRate || 44100;

    // White noise (2s mono)
    var wLen = Math.floor(sr * 2);
    var wBuf = audioCtx.createBuffer(1, wLen, sr);
    var wData = wBuf.getChannelData(0);
    for (var i = 0; i < wLen; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    // Pink noise (4s stereo, Paul Kellet filter, crossfaded loop edges)
    var pLen = Math.floor(sr * 4);
    var pBuf = audioCtx.createBuffer(2, pLen, sr);
    for (var ch = 0; ch < 2; ch++) {
      var pData = pBuf.getChannelData(ch);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var j = 0; j < pLen; j++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        pData[j] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      // Smooth loop seam
      var fade = Math.min(2048, Math.floor(pLen * 0.05));
      for (var k = 0; k < fade; k++) {
        var t = k / fade;
        pData[k] = pData[k] * t + pData[pLen - fade + k] * (1 - t);
      }
    }

    // Brown noise (4s stereo, deep velvet rumble)
    var brLen = Math.floor(sr * 4);
    var brBuf = audioCtx.createBuffer(2, brLen, sr);
    for (var bch = 0; bch < 2; bch++) {
      var brData = brBuf.getChannelData(bch);
      var last = 0;
      var peak = 0.001;
      for (var n = 0; n < brLen; n++) {
        var wn = Math.random() * 2 - 1;
        last = (last + 0.02 * wn) / 1.02;
        brData[n] = last;
        var abs = Math.abs(last);
        if (abs > peak) peak = abs;
      }
      var norm = 0.72 / peak;
      for (var m = 0; m < brLen; m++) {
        brData[m] *= norm;
      }
      var bFade = Math.min(2048, Math.floor(brLen * 0.05));
      for (var f = 0; f < bFade; f++) {
        var ft = f / bFade;
        brData[f] = brData[f] * ft + brData[brLen - bFade + f] * (1 - ft);
      }
    }

    whiteBuffer = wBuf;
    pinkBuffer = pBuf;
    brownBuffer = brBuf;
  }

  function createCathedralImpulse(audioCtx, duration, decay) {
    var sr = audioCtx.sampleRate || 44100;
    var length = Math.floor(sr * duration);
    var impulse = audioCtx.createBuffer(2, length, sr);

    // Subtle early reflections (seconds) for realistic gothic nave space
    var reflections = [
      { t: 0.019, g: 0.42 },
      { t: 0.031, g: 0.34 },
      { t: 0.047, g: 0.28 },
      { t: 0.071, g: 0.22 },
      { t: 0.103, g: 0.16 }
    ];

    for (var ch = 0; ch < 2; ch++) {
      var data = impulse.getChannelData(ch);
      var lpState = 0;
      for (var i = 0; i < length; i++) {
        var progress = i / length;
        // Soft attack fade-in over first 14ms so transients never smear harshly
        var env = Math.pow(1 - progress, decay);
        if (i < sr * 0.014) {
          env *= i / (sr * 0.014);
        }
        // Darken tail smoothly via one-pole lowpass
        var alpha = 0.48 - progress * 0.34;
        var sample = (Math.random() * 2 - 1) * env;
        lpState = lpState + alpha * (sample - lpState);
        data[i] = lpState * 0.9;
      }
      for (var r = 0; r < reflections.length; r++) {
        var idx = Math.floor((reflections[r].t + (ch === 1 ? 0.0045 : 0)) * sr);
        if (idx < length) {
          data[idx] += (r % 2 === 0 ? 1 : -1) * reflections[r].g * (ch === 0 ? 0.9 : 1.0);
        }
      }
    }
    return impulse;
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
    if (wetLevel > 0 && reverbSend) {
      var wg = ctx.createGain();
      wg.gain.value = wetLevel;
      tail.connect(wg);
      wg.connect(reverbSend);
      if (cleanupNodes) cleanupNodes.push(wg);
    }
  }

  function scheduleCleanup(nodes, stopAt) {
    var ms = Math.max(80, Math.ceil((stopAt - safeNow()) * 1000) + 120);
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
      if (ctx.state === 'suspended') {
        try {
          ctx.resume().then(function () {
            if (enabled) {
              ensureAmbientRunning();
              fadeMasterTo(0.88, 0.45);
            }
          }).catch(function () {});
        } catch (_) {}
      } else if (enabled && !ambient) {
        ensureAmbientRunning();
      }
    };
    var events = ['pointerdown', 'touchstart', 'click', 'keydown'];
    for (var i = 0; i < events.length; i++) {
      document.addEventListener(events[i], unlock, { passive: true, capture: true });
    }
  }

  function fadeMasterTo(target, timeConst) {
    if (!ctx || !masterGain) return;
    var now = safeNow();
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(target, now, Math.max(0.02, timeConst || 0.25));
    } catch (_) {
      masterGain.gain.value = target;
    }
  }

  function init() {
    try {
      if (typeof window === 'undefined') return false;
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;

      if (!ctx) {
        ctx = new AudioCtor({ latencyHint: 'interactive' });

        masterGain = ctx.createGain();
        masterGain.gain.value = enabled ? 0.88 : 0.0001;

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 1.0;

        warmthLow = ctx.createBiquadFilter();
        warmthLow.type = 'lowshelf';
        warmthLow.frequency.value = 135;
        warmthLow.gain.value = 2.4;

        warmthHigh = ctx.createBiquadFilter();
        warmthHigh.type = 'highshelf';
        warmthHigh.frequency.value = 5200;
        warmthHigh.gain.value = -1.6;

        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 4.2;
        compressor.attack.value = 0.008;
        compressor.release.value = 0.24;

        // Cathedral reverb send bus
        reverbSend = ctx.createGain();
        reverbSend.gain.value = 0.85;

        var preDelay = ctx.createDelay(0.15);
        preDelay.delayTime.value = 0.024;

        var revDamp = ctx.createBiquadFilter();
        revDamp.type = 'lowpass';
        revDamp.frequency.value = 3700;
        revDamp.Q.value = 0.7;

        reverbWetGain = ctx.createGain();
        reverbWetGain.gain.value = getMoodConfig(currentMood).reverbWet;

        try {
          reverbNode = ctx.createConvolver();
          reverbNode.buffer = createCathedralImpulse(ctx, 3.1, 2.75);
          reverbSend.connect(preDelay);
          preDelay.connect(revDamp);
          revDamp.connect(reverbNode);
          reverbNode.connect(reverbWetGain);
          reverbWetGain.connect(masterGain);
        } catch (_) {
          // Graceful fallback: gentle dark echo delay if ConvolverNode fails
          var fbDelay = ctx.createDelay(0.6);
          fbDelay.delayTime.value = 0.23;
          var fbGain = ctx.createGain();
          fbGain.gain.value = 0.36;
          reverbSend.connect(revDamp);
          revDamp.connect(fbDelay);
          fbDelay.connect(fbGain);
          fbGain.connect(fbDelay);
          fbDelay.connect(reverbWetGain);
          reverbWetGain.connect(masterGain);
        }

        sfxBus.connect(masterGain);
        masterGain.connect(warmthLow);
        warmthLow.connect(warmthHigh);
        warmthHigh.connect(compressor);
        compressor.connect(ctx.destination);

        createNoiseBuffers(ctx);
        initialized = true;
      }

      bindUnlockHandlers();

      if (ctx.state === 'suspended') {
        try {
          ctx.resume().then(function () {
            if (enabled) ensureAmbientRunning();
          }).catch(function () {});
        } catch (_) {}
      } else if (enabled) {
        ensureAmbientRunning();
      }

      return true;
    } catch (_) {
      return false;
    }
  }

  /* --------------------------------------------------------------------------
   * Ambient Soundscape Builder & Schedulers
   * -------------------------------------------------------------------------- */
  function clearAmbientTimers() {
    if (bellTimer !== null) {
      clearTimeout(bellTimer);
      bellTimer = null;
    }
    if (clockTimer !== null) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
    if (heartbeatTimer !== null) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (thunderTimer !== null) {
      clearTimeout(thunderTimer);
      thunderTimer = null;
    }
    if (cityChimeTimer !== null) {
      clearTimeout(cityChimeTimer);
      cityChimeTimer = null;
    }
  }

  function scheduleNextThunder(gen) {
    if (thunderTimer !== null) clearTimeout(thunderTimer);
    if (!enabled || gen !== ambientGen) return;
    var delayMs = 10000 + Math.random() * 9000;
    thunderTimer = setTimeout(function () {
      thunderTimer = null;
      if (!enabled || gen !== ambientGen) return;
      if (isReady()) {
        triggerDistantThunder();
      }
      scheduleNextThunder(gen);
    }, delayMs);
  }

  function triggerDistantThunder() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (!cfg.thunderGain || cfg.thunderGain <= 0.005 || !brownBuffer) return;

      var now = safeNow();
      var amp = cfg.thunderGain * (0.72 + Math.random() * 0.48);
      var dur = 2.9 + Math.random() * 1.4;
      var pan = (Math.random() - 0.5) * 0.85;
      var nodes = [];

      var src = ctx.createBufferSource();
      src.buffer = brownBuffer;
      src.playbackRate.value = 0.65 + Math.random() * 0.25;

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.85;
      lp.frequency.setValueAtTime(190, now);
      lp.frequency.linearRampToValueAtTime(340, now + 0.16);
      lp.frequency.exponentialRampToValueAtTime(58, now + dur);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp * 0.78, now + 0.12);
      env.gain.exponentialRampToValueAtTime(amp * 0.34, now + 0.62);
      env.gain.linearRampToValueAtTime(amp * 0.92, now + 0.88);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(lp);
      lp.connect(env);
      connectOut(env, 0.78, 0.82, pan, nodes);
      src.start(now, Math.random() * 1.8, dur + 0.1);
      nodes.push(src, lp, env);

      // Faint low sky-crack sub swell
      var sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(52, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 1.4);
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(amp * 0.38, now + 0.09);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      sub.connect(sg);
      connectOut(sg, 0.85, 0.35, pan * 0.5, nodes);
      sub.start(now);
      sub.stop(now + 1.5);
      nodes.push(sub, sg);

      scheduleCleanup(nodes, now + dur + 0.35);
    } catch (_) {}
  }

  function scheduleNextCityChime(gen) {
    if (cityChimeTimer !== null) clearTimeout(cityChimeTimer);
    if (!enabled || gen !== ambientGen) return;
    var delayMs = 12000 + Math.random() * 7500;
    cityChimeTimer = setTimeout(function () {
      cityChimeTimer = null;
      if (!enabled || gen !== ambientGen) return;
      if (isReady()) {
        triggerCityClockChime();
      }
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
      // Muted distant Backlund clock-tower motif (D4 - C4 - Bb3 - F3)
      var motif = [293.66, 261.63, 233.08, 174.61];
      var nodes = [];

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      lp.Q.value = 0.7;
      connectOut(lp, 0.25, 0.95, 0.38, nodes);
      nodes.push(lp);

      for (var i = 0; i < motif.length; i++) {
        var t = now + i * 0.92;
        var f = motif[i];
        var partials = [
          { r: 1.0, g: 0.65, d: 2.3 },
          { r: 2.0, g: 0.22, d: 1.4 },
          { r: 2.4, g: 0.09, d: 0.9 }
        ];
        for (var p = 0; p < partials.length; p++) {
          var o = ctx.createOscillator();
          o.type = p === 0 ? 'sine' : 'triangle';
          o.frequency.value = f * partials[p].r;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp * partials[p].g, t + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, t + partials[p].d);
          o.connect(g);
          g.connect(lp);
          o.start(t);
          o.stop(t + partials[p].d + 0.1);
          nodes.push(o, g);
        }
      }

      scheduleCleanup(nodes, now + 5.8);
    } catch (_) {}
  }

  function scheduleNextBell(gen) {
    if (bellTimer !== null) clearTimeout(bellTimer);
    if (!enabled || gen !== ambientGen) return;
    // Occasional faint deep distant bell toll every 14–22 seconds
    var delayMs = 14000 + Math.random() * 8000;
    bellTimer = setTimeout(function () {
      bellTimer = null;
      if (!enabled || gen !== ambientGen) return;
      if (isReady()) {
        triggerDistantBell();
      }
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
      var amp = cfg.bellGain * (0.78 + Math.random() * 0.35);

      var bus = ctx.createGain();
      bus.gain.value = 1.0;

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(680, now);
      lp.frequency.exponentialRampToValueAtTime(210, now + 6.5);
      lp.Q.value = 0.9;

      // Authentic minor-third bronze church bell partial ratios
      var partials = [
        { r: 0.5, g: 0.36, d: 7.4 }, // Hum
        { r: 1.0, g: 0.48, d: 6.2 }, // Prime
        { r: 1.19, g: 0.24, d: 5.0 }, // Minor tierce
        { r: 1.50, g: 0.16, d: 4.1 }, // Quint
        { r: 2.00, g: 0.14, d: 3.4 }, // Nominal
        { r: 2.76, g: 0.06, d: 2.2 }  // Distant shimmer
      ];

      var nodes = [bus, lp];
      var maxEnd = now + 8.0;

      for (var i = 0; i < partials.length; i++) {
        var p = partials[i];
        var osc = ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = root * p.r * (1 + (Math.random() - 0.5) * 0.004);

        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, now);
        pg.gain.linearRampToValueAtTime(amp * p.g, now + 0.035 + i * 0.008);
        pg.gain.exponentialRampToValueAtTime(0.0001, now + p.d);

        osc.connect(pg);
        pg.connect(lp);
        osc.start(now);
        osc.stop(now + p.d + 0.25);
        nodes.push(osc, pg);
      }

      lp.connect(bus);
      connectOut(bus, 0.28, 0.92, (Math.random() - 0.5) * 0.65, nodes);
      scheduleCleanup(nodes, maxEnd);
    } catch (_) {}
  }

  function triggerClockTickInternal() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (cfg.clockGain <= 0.005) return;

      var now = safeNow();
      clockToggle = !clockToggle;
      var gScale = cfg.clockGain;
      var pan = clockToggle ? -0.22 : 0.22;

      var out = ctx.createGain();
      out.gain.value = gScale;

      // Tiny damped brass impulse
      var osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(clockToggle ? 2480 : 1960, now);
      osc.frequency.exponentialRampToValueAtTime(clockToggle ? 1120 : 880, now + 0.022);

      var og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.48, now + 0.002);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

      osc.connect(og);
      og.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);

      var nodes = [out, osc, og];

      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = clockToggle ? 3900 : 3100;
        bp.Q.value = 3.2;
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.55, now + 0.0015);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

        ns.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        ns.start(now, Math.random() * 1.4, 0.03);
        nodes.push(ns, bp, ng);
      }

      connectOut(out, 0.48, 0.72, pan, nodes);
      scheduleCleanup(nodes, now + 0.25);
    } catch (_) {}
  }

  function triggerHeartbeatPulse() {
    try {
      if (!isReady()) return;
      var cfg = getMoodConfig(currentMood);
      if (cfg.heartbeatGain <= 0.01) return;

      var now = safeNow();
      var base = cfg.heartbeatGain;

      var beat = function (offset, freqStart, freqEnd, level, dur) {
        var t = now + offset;
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqStart, t);
        osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur * 0.75);

        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 125;

        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(level, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(lp);
        lp.connect(g);
        var bNodes = [osc, lp, g];
        connectOut(g, 0.95, 0.26, 0, bNodes);

        osc.start(t);
        osc.stop(t + dur + 0.05);
        scheduleCleanup(bNodes, t + dur + 0.1);
      };

      // Lub-dub double pulse
      beat(0.0, 62, 34, base, 0.34);
      beat(0.22, 54, 30, base * 0.66, 0.30);
    } catch (_) {}
  }

  function startAmbientTimers(gen) {
    clearAmbientTimers();
    if (!enabled || gen !== ambientGen) return;

    scheduleNextBell(gen);
    scheduleNextThunder(gen);
    scheduleNextCityChime(gen);

    clockTimer = setInterval(function () {
      if (!enabled || gen !== ambientGen) {
        clearAmbientTimers();
        return;
      }
      if (currentMood === 'pathways' || currentMood === 'divination') {
        triggerClockTickInternal();
      }
    }, 1050);

    heartbeatTimer = setInterval(function () {
      if (!enabled || gen !== ambientGen) {
        clearAmbientTimers();
        return;
      }
      if (currentMood === 'battle') {
        triggerHeartbeatPulse();
      }
    }, 880);
  }

  function ensureAmbientRunning() {
    if (!ctx || !enabled) return;
    if (ambientStopTimer !== null) {
      clearTimeout(ambientStopTimer);
      ambientStopTimer = null;
    }
    if (ambient) {
      applyMoodToAmbient(currentMood, 0.8);
      if (bellTimer === null && clockTimer === null && heartbeatTimer === null) {
        startAmbientTimers(ambientGen);
      }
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
    ambMaster.gain.setTargetAtTime(1.0, now, 0.55);
    ambMaster.connect(masterGain);
    allNodes.push(ambMaster);

    // --- 1) Layered D-Minor Gothic Cathedral Pad ---
    var padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(cfg.padCutoff, now);
    padFilter.Q.setValueAtTime(cfg.padQ, now);

    var padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.value = 0.055; // very slow cathedral breath
    var padLfoGain = ctx.createGain();
    padLfoGain.gain.value = 140;
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padFilter.frequency);
    padLfo.start(now);
    stoppables.push(padLfo);

    var padGain = ctx.createGain();
    padGain.gain.setValueAtTime(cfg.padGain, now);
    padFilter.connect(padGain);

    var padRevSend = ctx.createGain();
    padRevSend.gain.value = 0.72;
    padGain.connect(ambMaster);
    padGain.connect(padRevSend);
    padRevSend.connect(reverbSend);

    allNodes.push(padFilter, padLfo, padLfoGain, padGain, padRevSend);

    // D minor cathedral voicing: D2, A2, F3, A3, C4
    var padVoices = [
      { freq: 73.42, type: 'sawtooth', g: 0.22, pan: -0.25, dMul: -1 },
      { freq: 73.42, type: 'triangle', g: 0.26, pan: 0.25, dMul: 1 },
      { freq: 110.00, type: 'sawtooth', g: 0.16, pan: -0.45, dMul: -0.8 },
      { freq: 110.00, type: 'sawtooth', g: 0.15, pan: 0.45, dMul: 0.9 },
      { freq: 174.61, type: 'sawtooth', g: 0.12, pan: -0.35, dMul: 1.0 },
      { freq: 220.00, type: 'triangle', g: 0.11, pan: 0.35, dMul: -0.7 },
      { freq: 261.63, type: 'triangle', g: 0.075, pan: 0.0, dMul: 0.6 }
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
      if (vp) {
        vg.connect(vp);
        vp.connect(padFilter);
        allNodes.push(vp);
      } else {
        vg.connect(padFilter);
      }
      osc.start(now);
      stoppables.push(osc);
      detuneOscs.push({ osc: osc, dMul: v.dMul });
      allNodes.push(osc, vg);
    }

    // Subtle secondary LFO breathing on the pad gain
    var breathLfo = ctx.createOscillator();
    breathLfo.type = 'sine';
    breathLfo.frequency.value = 0.037;
    var breathGain = ctx.createGain();
    breathGain.gain.value = 0.03;
    breathLfo.connect(breathGain);
    breathGain.connect(padGain.gain);
    breathLfo.start(now);
    stoppables.push(breathLfo);
    allNodes.push(breathLfo, breathGain);

    // --- 2) Sub-Bass Cathedral Foundation ---
    var subGain = ctx.createGain();
    subGain.gain.setValueAtTime(cfg.subGain, now);
    var subLp = ctx.createBiquadFilter();
    subLp.type = 'lowpass';
    subLp.frequency.value = 115;

    var subOsc1 = ctx.createOscillator();
    subOsc1.type = 'sine';
    subOsc1.frequency.value = 36.71; // D1
    var subOsc2 = ctx.createOscillator();
    subOsc2.type = 'triangle';
    subOsc2.frequency.value = 73.42; // D2
    var subO2g = ctx.createGain();
    subO2g.gain.value = 0.28;

    subOsc1.connect(subLp);
    subOsc2.connect(subO2g);
    subO2g.connect(subLp);
    subLp.connect(subGain);
    subGain.connect(ambMaster);
    subOsc1.start(now);
    subOsc2.start(now);
    stoppables.push(subOsc1, subOsc2);
    allNodes.push(subGain, subLp, subOsc1, subOsc2, subO2g);

    // --- 3) Ethereal 9th & Shimmer Layer (Sefirot / Divination) ---
    var ninthGain = ctx.createGain();
    ninthGain.gain.setValueAtTime(cfg.ninthGain, now);
    var ninthOsc1 = ctx.createOscillator();
    ninthOsc1.type = 'sine';
    ninthOsc1.frequency.value = 329.63; // E4
    var ninthOsc2 = ctx.createOscillator();
    ninthOsc2.type = 'sine';
    ninthOsc2.frequency.value = 329.63;
    ninthOsc2.detune.value = 6.5;

    var ninthLp = ctx.createBiquadFilter();
    ninthLp.type = 'lowpass';
    ninthLp.frequency.value = 1200;

    ninthOsc1.connect(ninthLp);
    ninthOsc2.connect(ninthLp);
    ninthLp.connect(ninthGain);
    ninthGain.connect(reverbSend);
    ninthGain.connect(ambMaster);
    ninthOsc1.start(now);
    ninthOsc2.start(now);
    stoppables.push(ninthOsc1, ninthOsc2);
    allNodes.push(ninthGain, ninthOsc1, ninthOsc2, ninthLp);

    var shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(cfg.shimmerGain, now);
    var shOsc1 = ctx.createOscillator();
    shOsc1.type = 'sine';
    shOsc1.frequency.value = 440.0; // A4
    var shOsc2 = ctx.createOscillator();
    shOsc2.type = 'sine';
    shOsc2.frequency.value = 587.33; // D5
    var shOsc2g = ctx.createGain();
    shOsc2g.gain.value = 0.65;
    var shLfo = ctx.createOscillator();
    shLfo.type = 'sine';
    shLfo.frequency.value = 0.11;
    var shLfoG = ctx.createGain();
    shLfoG.gain.value = 0.012;
    shLfo.connect(shLfoG);
    shLfoG.connect(shimmerGain.gain);

    shOsc1.connect(shimmerGain);
    shOsc2.connect(shOsc2g);
    shOsc2g.connect(shimmerGain);
    shimmerGain.connect(reverbSend);
    shOsc1.start(now);
    shOsc2.start(now);
    shLfo.start(now);
    stoppables.push(shOsc1, shOsc2, shLfo);
    allNodes.push(shimmerGain, shOsc1, shOsc2, shOsc2g, shLfo, shLfoG);

    // --- 4) Soft Gray Fog Wind Noise Bed (Brown + Pink, LFO drifting bandpass) ---
    var fogGain = ctx.createGain();
    fogGain.gain.setValueAtTime(cfg.fogGain, now);
    fogGain.connect(ambMaster);
    var fogRevSend = ctx.createGain();
    fogRevSend.gain.value = 0.55;
    fogGain.connect(fogRevSend);
    fogRevSend.connect(reverbSend);
    allNodes.push(fogGain, fogRevSend);

    var fogLowBp = ctx.createBiquadFilter();
    fogLowBp.type = 'bandpass';
    fogLowBp.frequency.setValueAtTime(cfg.fogLowFreq, now);
    fogLowBp.Q.value = 0.9;

    var fogLowLfo = ctx.createOscillator();
    fogLowLfo.type = 'sine';
    fogLowLfo.frequency.value = 0.048;
    var fogLowLfoG = ctx.createGain();
    fogLowLfoG.gain.value = 75;
    fogLowLfo.connect(fogLowLfoG);
    fogLowLfoG.connect(fogLowBp.frequency);
    fogLowLfo.start(now);
    stoppables.push(fogLowLfo);

    var fogHighBp = ctx.createBiquadFilter();
    fogHighBp.type = 'bandpass';
    fogHighBp.frequency.setValueAtTime(cfg.fogHighFreq, now);
    fogHighBp.Q.value = 1.65;

    var fogHighLfo = ctx.createOscillator();
    fogHighLfo.type = 'sine';
    fogHighLfo.frequency.value = 0.071;
    var fogHighLfoG = ctx.createGain();
    fogHighLfoG.gain.value = 220;
    fogHighLfo.connect(fogHighLfoG);
    fogHighLfoG.connect(fogHighBp.frequency);
    fogHighLfo.start(now);
    stoppables.push(fogHighLfo);

    var fogHighMix = ctx.createGain();
    fogHighMix.gain.value = 0.42;

    if (brownBuffer) {
      var brSrc = ctx.createBufferSource();
      brSrc.buffer = brownBuffer;
      brSrc.loop = true;
      brSrc.connect(fogLowBp);
      fogLowBp.connect(fogGain);
      brSrc.start(now);
      stoppables.push(brSrc);
      allNodes.push(brSrc);
    }

    if (pinkBuffer) {
      var pkSrc = ctx.createBufferSource();
      pkSrc.buffer = pinkBuffer;
      pkSrc.loop = true;
      pkSrc.connect(fogHighBp);
      fogHighBp.connect(fogHighMix);
      fogHighMix.connect(fogGain);
      pkSrc.start(now);
      stoppables.push(pkSrc);
      allNodes.push(pkSrc);
    }

    allNodes.push(fogLowBp, fogLowLfo, fogLowLfoG, fogHighBp, fogHighLfo, fogHighLfoG, fogHighMix);

    // --- 5) Victorian Rain Hiss Layer (Tingen / Backlund / Seas) ---
    var rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(Math.max(0.0001, cfg.rainGain || 0), now);
    rainGain.connect(ambMaster);
    var rainRevSend = ctx.createGain();
    rainRevSend.gain.value = 0.28;
    rainGain.connect(rainRevSend);
    rainRevSend.connect(reverbSend);
    allNodes.push(rainGain, rainRevSend);

    var rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 680;
    var rainBp = ctx.createBiquadFilter();
    rainBp.type = 'bandpass';
    rainBp.frequency.setValueAtTime(cfg.rainFreq || 1900, now);
    rainBp.Q.value = 0.72;
    rainHp.connect(rainBp);
    rainBp.connect(rainGain);
    allNodes.push(rainHp, rainBp);

    if (pinkBuffer) {
      var rainSrc = ctx.createBufferSource();
      rainSrc.buffer = pinkBuffer;
      rainSrc.loop = true;
      rainSrc.playbackRate.value = 1.12;
      rainSrc.connect(rainHp);
      rainSrc.start(now, 0.4);
      stoppables.push(rainSrc);
      allNodes.push(rainSrc);
    }

    // --- 6) Rolling Lowpass Ocean Surf Layer (Five Seas) ---
    var surfGain = ctx.createGain();
    surfGain.gain.setValueAtTime(Math.max(0.0001, cfg.surfGain || 0), now);
    surfGain.connect(ambMaster);
    var surfRevSend = ctx.createGain();
    surfRevSend.gain.value = 0.42;
    surfGain.connect(surfRevSend);
    surfRevSend.connect(reverbSend);
    allNodes.push(surfGain, surfRevSend);

    var surfLp = ctx.createBiquadFilter();
    surfLp.type = 'lowpass';
    surfLp.frequency.setValueAtTime(420, now);
    surfLp.Q.value = 0.9;
    var surfWaveGain = ctx.createGain();
    surfWaveGain.gain.value = 0.65;

    var surfLfo = ctx.createOscillator();
    surfLfo.type = 'sine';
    surfLfo.frequency.value = 0.135; // ~7.4s ocean wave period
    var surfLfoFreqG = ctx.createGain();
    surfLfoFreqG.gain.value = 280;
    var surfLfoAmpG = ctx.createGain();
    surfLfoAmpG.gain.value = 0.32;
    surfLfo.connect(surfLfoFreqG);
    surfLfoFreqG.connect(surfLp.frequency);
    surfLfo.connect(surfLfoAmpG);
    surfLfoAmpG.connect(surfWaveGain.gain);
    surfLfo.start(now);
    stoppables.push(surfLfo);

    surfLp.connect(surfWaveGain);
    surfWaveGain.connect(surfGain);
    allNodes.push(surfLp, surfWaveGain, surfLfo, surfLfoFreqG, surfLfoAmpG);

    if (brownBuffer) {
      var surfSrc = ctx.createBufferSource();
      surfSrc.buffer = brownBuffer;
      surfSrc.loop = true;
      surfSrc.playbackRate.value = 0.85;
      surfSrc.connect(surfLp);
      surfSrc.start(now, 1.1);
      stoppables.push(surfSrc);
      allNodes.push(surfSrc);
    }

    // --- 7) Ethereal High Choir Layer (Sefirah Castle / Sefirot) ---
    var choirGain = ctx.createGain();
    choirGain.gain.setValueAtTime(Math.max(0.0001, cfg.choirGain || 0), now);
    choirGain.connect(ambMaster);
    var choirRevSend = ctx.createGain();
    choirRevSend.gain.value = 0.95;
    choirGain.connect(choirRevSend);
    choirRevSend.connect(reverbSend);

    var choirIn = ctx.createGain();
    choirIn.gain.value = 0.8;
    var chForm1 = ctx.createBiquadFilter();
    chForm1.type = 'bandpass';
    chForm1.frequency.value = 560;
    chForm1.Q.value = 3.2;
    var chForm2 = ctx.createBiquadFilter();
    chForm2.type = 'bandpass';
    chForm2.frequency.value = 1280;
    chForm2.Q.value = 3.6;

    var chLfo = ctx.createOscillator();
    chLfo.type = 'sine';
    chLfo.frequency.value = 0.058;
    var chLfoG1 = ctx.createGain();
    chLfoG1.gain.value = 140;
    var chLfoG2 = ctx.createGain();
    chLfoG2.gain.value = 260;
    chLfo.connect(chLfoG1);
    chLfo.connect(chLfoG2);
    chLfoG1.connect(chForm1.frequency);
    chLfoG2.connect(chForm2.frequency);
    chLfo.start(now);
    stoppables.push(chLfo);

    var chF1g = ctx.createGain();
    chF1g.gain.value = 0.82;
    var chF2g = ctx.createGain();
    chF2g.gain.value = 0.44;
    choirIn.connect(chForm1);
    choirIn.connect(chForm2);
    chForm1.connect(chF1g);
    chForm2.connect(chF2g);
    chF1g.connect(choirGain);
    chF2g.connect(choirGain);
    allNodes.push(choirGain, choirRevSend, choirIn, chForm1, chForm2, chLfo, chLfoG1, chLfoG2, chF1g, chF2g);

    var choirVoices = [
      { f: 293.66, g: 0.24, pan: -0.4, d: -6 }, // D4
      { f: 440.00, g: 0.22, pan: 0.4, d: 6 },   // A4
      { f: 587.33, g: 0.16, pan: -0.22, d: 4 }, // D5
      { f: 659.25, g: 0.11, pan: 0.22, d: -5 }  // E5 airy ninth
    ];
    for (var cv = 0; cv < choirVoices.length; cv++) {
      var cvi = choirVoices[cv];
      var co = ctx.createOscillator();
      co.type = 'sawtooth';
      co.frequency.value = cvi.f;
      co.detune.value = cvi.d;
      var cog = ctx.createGain();
      cog.gain.value = cvi.g;
      var cop = makePan(cvi.pan);
      co.connect(cog);
      if (cop) {
        cog.connect(cop);
        cop.connect(choirIn);
        allNodes.push(cop);
      } else {
        cog.connect(choirIn);
      }
      co.start(now);
      stoppables.push(co);
      allNodes.push(co, cog);
    }

    ambient = {
      gen: gen,
      master: ambMaster,
      padFilter: padFilter,
      padGain: padGain,
      subGain: subGain,
      shimmerGain: shimmerGain,
      ninthGain: ninthGain,
      fogGain: fogGain,
      fogLowBp: fogLowBp,
      fogHighBp: fogHighBp,
      rainGain: rainGain,
      rainBp: rainBp,
      surfGain: surfGain,
      choirGain: choirGain,
      detuneOscs: detuneOscs,
      allNodes: allNodes,
      stoppables: stoppables
    };

    startAmbientTimers(gen);
  }

  function applyMoodToAmbient(mood, timeConst) {
    if (!ctx) return;
    var cfg = getMoodConfig(mood);
    var now = safeNow();
    var tc = Math.max(0.08, timeConst || 0.9);

    try {
      if (reverbWetGain) {
        reverbWetGain.gain.setTargetAtTime(cfg.reverbWet, now, tc);
      }
      if (!ambient) return;
      ambient.padGain.gain.setTargetAtTime(cfg.padGain, now, tc);
      ambient.padFilter.frequency.setTargetAtTime(cfg.padCutoff, now, tc);
      ambient.padFilter.Q.setTargetAtTime(cfg.padQ, now, tc);
      ambient.subGain.gain.setTargetAtTime(cfg.subGain, now, tc);
      ambient.shimmerGain.gain.setTargetAtTime(cfg.shimmerGain, now, tc);
      ambient.ninthGain.gain.setTargetAtTime(cfg.ninthGain, now, tc);
      ambient.fogGain.gain.setTargetAtTime(cfg.fogGain, now, tc);
      ambient.fogLowBp.frequency.setTargetAtTime(cfg.fogLowFreq, now, tc);
      ambient.fogHighBp.frequency.setTargetAtTime(cfg.fogHighFreq, now, tc);
      if (ambient.rainGain) {
        ambient.rainGain.gain.setTargetAtTime(Math.max(0.0001, cfg.rainGain || 0), now, tc);
      }
      if (ambient.rainBp && cfg.rainFreq) {
        ambient.rainBp.frequency.setTargetAtTime(cfg.rainFreq, now, tc);
      }
      if (ambient.surfGain) {
        ambient.surfGain.gain.setTargetAtTime(Math.max(0.0001, cfg.surfGain || 0), now, tc);
      }
      if (ambient.choirGain) {
        ambient.choirGain.gain.setTargetAtTime(Math.max(0.0001, cfg.choirGain || 0), now, tc);
      }
      for (var i = 0; i < ambient.detuneOscs.length; i++) {
        var d = ambient.detuneOscs[i];
        d.osc.detune.setTargetAtTime(d.dMul * cfg.detuneSpread, now, tc);
      }
    } catch (_) {}
  }

  function stopAmbientGracefully() {
    ambientGen += 1;
    clearAmbientTimers();
    if (!ambient) return;

    var doomed = ambient;
    ambient = null;

    if (ambientStopTimer !== null) {
      clearTimeout(ambientStopTimer);
      ambientStopTimer = null;
    }

    try {
      var now = safeNow();
      doomed.master.gain.cancelScheduledValues(now);
      doomed.master.gain.setTargetAtTime(0.0001, now, 0.14);
    } catch (_) {}

    ambientStopTimer = setTimeout(function () {
      ambientStopTimer = null;
      for (var i = 0; i < doomed.stoppables.length; i++) {
        try { doomed.stoppables[i].stop(); } catch (_) {}
      }
      for (var j = 0; j < doomed.allNodes.length; j++) {
        try { doomed.allNodes[j].disconnect(); } catch (_) {}
      }
    }, 700);
  }

  /* --------------------------------------------------------------------------
   * Public Control API
   * -------------------------------------------------------------------------- */
  function setEnabled(flag) {
    try {
      var next = !!flag;
      if (next === enabled && (!next || (ctx && ambient && ctx.state === 'running'))) {
        return;
      }
      enabled = next;

      if (enabled) {
        if (!initialized || !ctx) {
          init();
        }
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          try {
            ctx.resume().then(function () {
              if (enabled) {
                ensureAmbientRunning();
                fadeMasterTo(0.88, 0.35);
              }
            }).catch(function () {});
          } catch (_) {}
        } else {
          ensureAmbientRunning();
          fadeMasterTo(0.88, 0.35);
        }
      } else {
        fadeMasterTo(0.0001, 0.12);
        stopAmbientGracefully();
      }
    } catch (_) {}
  }

  function isEnabled() {
    return !!enabled;
  }

  function setMood(mood) {
    try {
      var key = (typeof mood === 'string' && MOODS[mood]) ? mood : 'sanctum';
      if (key === currentMood && ambient) return;
      currentMood = key;
      if (ctx) {
        applyMoodToAmbient(key, 0.95);
      }
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
   * One-Shot Procedural Sound Effects
   * -------------------------------------------------------------------------- */

  // Silky ethereal Spirit-World whoosh
  function playSwipe(velocity) {
    try {
      if (!isReady()) return;
      var vel = clamp(typeof velocity === 'number' && isFinite(velocity) ? velocity : 1, 0.35, 2.4);
      var now = safeNow();
      var dur = clamp(0.46 - vel * 0.08, 0.24, 0.52);
      var peak = clamp(0.11 + vel * 0.055, 0.09, 0.24);
      var nodes = [];

      if (pinkBuffer) {
        var src = ctx.createBufferSource();
        src.buffer = pinkBuffer;
        src.playbackRate.value = 0.85 + vel * 0.22;

        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 2.4;
        bp.frequency.setValueAtTime(240 + vel * 90, now);
        bp.frequency.exponentialRampToValueAtTime(1150 + vel * 620, now + dur * 0.42);
        bp.frequency.exponentialRampToValueAtTime(340, now + dur);

        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + dur * 0.28);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp);
        bp.connect(g);
        connectOut(g, 0.72, 0.65, (Math.random() - 0.5) * 0.45, nodes);
        src.start(now, Math.random() * 2.5, dur + 0.08);
        nodes.push(src, bp, g);
      }

      // Faint ethereal shimmer glide
      var sh = ctx.createOscillator();
      sh.type = 'sine';
      var baseF = 587.33 * (0.94 + vel * 0.08);
      sh.frequency.setValueAtTime(baseF, now);
      sh.frequency.exponentialRampToValueAtTime(baseF * 1.5, now + dur * 0.85);

      var shG = ctx.createGain();
      shG.gain.setValueAtTime(0.0001, now);
      shG.gain.linearRampToValueAtTime(0.022 + vel * 0.012, now + dur * 0.25);
      shG.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.1);

      sh.connect(shG);
      connectOut(shG, 0.35, 0.88, 0.15, nodes);
      sh.start(now);
      sh.stop(now + dur * 1.2 + 0.05);
      nodes.push(sh, shG);

      scheduleCleanup(nodes, now + dur * 1.3 + 0.2);
    } catch (_) {}
  }

  // Crisp tactile parchment snap + crystalline rising chime
  function playCardFlip() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // Parchment double-transient snap
      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2100, now);
        bp.frequency.exponentialRampToValueAtTime(1150, now + 0.09);
        bp.Q.value = 1.6;

        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.18, now + 0.006);
        ng.gain.exponentialRampToValueAtTime(0.018, now + 0.032);
        ng.gain.linearRampToValueAtTime(0.12, now + 0.044);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);

        ns.connect(bp);
        bp.connect(ng);
        connectOut(ng, 0.85, 0.32, 0.0, nodes);
        ns.start(now, Math.random() * 1.2, 0.14);
        nodes.push(ns, bp, ng);
      }

      // Soft cardstock low puff
      var th = ctx.createOscillator();
      th.type = 'sine';
      th.frequency.setValueAtTime(165, now);
      th.frequency.exponentialRampToValueAtTime(68, now + 0.065);
      var tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.09, now + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      th.connect(tg);
      connectOut(tg, 0.8, 0.18, 0, nodes);
      th.start(now);
      th.stop(now + 0.085);
      nodes.push(th, tg);

      // Crystalline rising chime triad (A5 -> D6 -> F6)
      var chimeNotes = [
        { f: 880.00, t: 0.025, d: 0.62, g: 0.055, p: -0.22 },
        { f: 1174.66, t: 0.068, d: 0.72, g: 0.06, p: 0.0 },
        { f: 1396.91, t: 0.115, d: 0.86, g: 0.05, p: 0.24 }
      ];
      for (var i = 0; i < chimeNotes.length; i++) {
        var c = chimeNotes[i];
        var ct = now + c.t;
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = c.f;

        var ov = ctx.createOscillator();
        ov.type = 'triangle';
        ov.frequency.value = c.f * 2.002;
        var ovG = ctx.createGain();
        ovG.gain.value = 0.18;

        var cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, ct);
        cg.gain.linearRampToValueAtTime(c.g, ct + 0.008);
        cg.gain.exponentialRampToValueAtTime(0.0001, ct + c.d);

        osc.connect(cg);
        ov.connect(ovG);
        ovG.connect(cg);
        connectOut(cg, 0.56, 0.82, c.p, nodes);

        osc.start(ct);
        ov.start(ct);
        osc.stop(ct + c.d + 0.06);
        ov.stop(ct + c.d + 0.06);
        nodes.push(osc, ov, ovG, cg);
      }

      scheduleCleanup(nodes, now + 1.15);
    } catch (_) {}
  }

  // Rich resonant arcane harmonic chord + sparkle tail
  function playMagicCast(freq) {
    try {
      if (!isReady()) return;
      var root = clamp(typeof freq === 'number' && isFinite(freq) ? freq : 523.25, 110, 1760);
      var now = safeNow();
      var nodes = [];

      var chordBus = ctx.createGain();
      chordBus.gain.setValueAtTime(0.0001, now);
      chordBus.gain.linearRampToValueAtTime(0.16, now + 0.05);
      chordBus.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 2.6;
      lp.frequency.setValueAtTime(root * 1.4, now);
      lp.frequency.exponentialRampToValueAtTime(Math.min(5800, root * 7.2), now + 0.18);
      lp.frequency.exponentialRampToValueAtTime(root * 1.8, now + 1.65);

      lp.connect(chordBus);
      connectOut(chordBus, 0.65, 0.85, 0, nodes);
      nodes.push(chordBus, lp);

      // Resonant mystical chord: sub-octave, root, fifth, octave, minor-7th shimmer
      var ratios = [
        { r: 0.5, type: 'sine', g: 0.42, d: 0 },
        { r: 1.0, type: 'triangle', g: 0.36, d: -5 },
        { r: 1.0, type: 'sawtooth', g: 0.16, d: 5 },
        { r: 1.5, type: 'triangle', g: 0.28, d: 3 },
        { r: 2.0, type: 'sine', g: 0.22, d: -4 }
      ];

      for (var i = 0; i < ratios.length; i++) {
        var rt = ratios[i];
        var o = ctx.createOscillator();
        o.type = rt.type;
        o.frequency.value = root * rt.r;
        o.detune.value = rt.d;
        var og = ctx.createGain();
        og.gain.value = rt.g;
        o.connect(og);
        og.connect(lp);
        o.start(now);
        o.stop(now + 1.85);
        nodes.push(o, og);
      }

      // Crystalline sparkle tail
      var sparkles = [2.0, 2.5, 3.0, 3.75, 4.0, 5.0];
      for (var s = 0; s < sparkles.length; s++) {
        var st = now + 0.08 + s * 0.075 + Math.random() * 0.03;
        var sp = ctx.createOscillator();
        sp.type = 'sine';
        sp.frequency.value = Math.min(4800, root * sparkles[s]);
        var sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, st);
        sg.gain.linearRampToValueAtTime(0.036 * (1 - s * 0.1), st + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.0001, st + 0.55);
        sp.connect(sg);
        connectOut(sg, 0.38, 0.92, (s % 2 === 0 ? -1 : 1) * (0.25 + s * 0.08), nodes);
        sp.start(st);
        sp.stop(st + 0.6);
        nodes.push(sp, sg);
      }

      scheduleCleanup(nodes, now + 2.05);
    } catch (_) {}
  }

  // Soft antique brass pocket-watch tick
  function playPendulumTick() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      clockToggle = !clockToggle;
      var nodes = [];

      var out = ctx.createGain();
      out.gain.value = 0.24;
      nodes.push(out);

      // Primary brass body ping
      var b1 = ctx.createOscillator();
      b1.type = 'triangle';
      b1.frequency.setValueAtTime(clockToggle ? 2620 : 2240, now);
      b1.frequency.exponentialRampToValueAtTime(clockToggle ? 1480 : 1240, now + 0.026);
      var b1g = ctx.createGain();
      b1g.gain.setValueAtTime(0.0001, now);
      b1g.gain.linearRampToValueAtTime(0.55, now + 0.0018);
      b1g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      b1.connect(b1g);
      b1g.connect(out);
      b1.start(now);
      b1.stop(now + 0.045);
      nodes.push(b1, b1g);

      // High metallic escapement overtone
      var b2 = ctx.createOscillator();
      b2.type = 'sine';
      b2.frequency.value = clockToggle ? 4620 : 4120;
      var b2g = ctx.createGain();
      b2g.gain.setValueAtTime(0.0001, now);
      b2g.gain.linearRampToValueAtTime(0.28, now + 0.001);
      b2g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      b2.connect(b2g);
      b2g.connect(out);
      b2.start(now);
      b2.stop(now + 0.025);
      nodes.push(b2, b2g);

      // Crisp micro noise transient
      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = clockToggle ? 4100 : 3400;
        bp.Q.value = 3.0;
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.75, now + 0.0012);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
        ns.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        ns.start(now, Math.random() * 1.4, 0.025);
        nodes.push(ns, bp, ng);
      }

      connectOut(out, 0.72, 0.42, clockToggle ? -0.14 : 0.14, nodes);
      scheduleCleanup(nodes, now + 0.22);
    } catch (_) {}
  }

  // Snappy crisp wax-seal fracture sound
  function playWaxCrack() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      var crackHit = function (offset, freq, gain, dur, pan) {
        var t = now + offset;
        if (whiteBuffer) {
          var ns = ctx.createBufferSource();
          ns.buffer = whiteBuffer;
          var hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(freq, t);
          hp.frequency.exponentialRampToValueAtTime(freq * 0.42, t + dur);
          hp.Q.value = 1.9;
          var ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, t);
          ng.gain.linearRampToValueAtTime(gain, t + 0.0018);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          ns.connect(hp);
          hp.connect(ng);
          connectOut(ng, 0.88, 0.26, pan, nodes);
          ns.start(t, Math.random() * 1.3, dur + 0.02);
          nodes.push(ns, hp, ng);
        }

        var pop = ctx.createOscillator();
        pop.type = 'triangle';
        pop.frequency.setValueAtTime(freq * 0.26, t);
        pop.frequency.exponentialRampToValueAtTime(110, t + Math.min(0.04, dur));
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, t);
        pg.gain.linearRampToValueAtTime(gain * 0.55, t + 0.002);
        pg.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.045, dur * 1.2));
        pop.connect(pg);
        connectOut(pg, 0.85, 0.2, pan, nodes);
        pop.start(t);
        pop.stop(t + 0.06);
        nodes.push(pop, pg);
      };

      // Main fracture + brittle secondary splinters
      crackHit(0.0, 2900, 0.34, 0.055, 0.0);
      crackHit(0.019, 4400, 0.20, 0.032, -0.18);
      crackHit(0.041, 3600, 0.16, 0.028, 0.22);
      crackHit(0.066, 5100, 0.11, 0.022, -0.08);

      // Subtle low seal-release thump
      var th = ctx.createOscillator();
      th.type = 'sine';
      th.frequency.setValueAtTime(145, now);
      th.frequency.exponentialRampToValueAtTime(52, now + 0.09);
      var tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.16, now + 0.004);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      th.connect(tg);
      connectOut(tg, 0.85, 0.22, 0, nodes);
      th.start(now);
      th.stop(now + 0.12);
      nodes.push(th, tg);

      scheduleCleanup(nodes, now + 0.35);
    } catch (_) {}
  }

  // Grand triumphant cathedral gong + rising choir-like harmonic fifth chord
  function playAscend() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // 1) Cathedral gong strike
      var gongBus = ctx.createGain();
      gongBus.gain.value = 1.0;
      var gongLp = ctx.createBiquadFilter();
      gongLp.type = 'lowpass';
      gongLp.frequency.setValueAtTime(3400, now);
      gongLp.frequency.exponentialRampToValueAtTime(520, now + 4.4);

      var gongPartials = [
        { f: 73.42, g: 0.28, d: 4.6, t: 'sine' },
        { f: 110.00, g: 0.20, d: 4.2, t: 'triangle' },
        { f: 146.83, g: 0.18, d: 3.9, t: 'sine' },
        { f: 207.65, g: 0.09, d: 2.9, t: 'triangle' }, // bronze shimmer
        { f: 293.66, g: 0.11, d: 3.2, t: 'sine' },
        { f: 440.00, g: 0.07, d: 2.5, t: 'sine' }
      ];
      for (var i = 0; i < gongPartials.length; i++) {
        var gp = gongPartials[i];
        var go = ctx.createOscillator();
        go.type = gp.t;
        go.frequency.value = gp.f;
        var gg = ctx.createGain();
        gg.gain.setValueAtTime(0.0001, now);
        gg.gain.linearRampToValueAtTime(gp.g, now + 0.02 + i * 0.006);
        gg.gain.exponentialRampToValueAtTime(0.0001, now + gp.d);
        go.connect(gg);
        gg.connect(gongLp);
        go.start(now);
        go.stop(now + gp.d + 0.15);
        nodes.push(go, gg);
      }
      gongLp.connect(gongBus);
      connectOut(gongBus, 0.56, 0.88, 0, nodes);
      nodes.push(gongBus, gongLp);

      // Gong shimmer splash
      if (pinkBuffer) {
        var gs = ctx.createBufferSource();
        gs.buffer = pinkBuffer;
        var gbp = ctx.createBiquadFilter();
        gbp.type = 'bandpass';
        gbp.frequency.setValueAtTime(1600, now);
        gbp.frequency.exponentialRampToValueAtTime(620, now + 2.2);
        gbp.Q.value = 1.2;
        var gng = ctx.createGain();
        gng.gain.setValueAtTime(0.0001, now);
        gng.gain.linearRampToValueAtTime(0.14, now + 0.04);
        gng.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
        gs.connect(gbp);
        gbp.connect(gng);
        connectOut(gng, 0.4, 0.85, 0, nodes);
        gs.start(now, Math.random() * 1.5, 2.4);
        nodes.push(gs, gbp, gng);
      }

      // 2) Rising choir-like open fifth chord (D3, A3, D4, A4, D5)
      var choirBus = ctx.createGain();
      choirBus.gain.setValueAtTime(0.0001, now);
      choirBus.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      choirBus.gain.linearRampToValueAtTime(0.22, now + 0.95);
      choirBus.gain.exponentialRampToValueAtTime(0.0001, now + 4.3);

      // Dual vocal formant filters sweeping from dark 'oo' to radiant 'ah'
      var form1 = ctx.createBiquadFilter();
      form1.type = 'bandpass';
      form1.Q.value = 2.8;
      form1.frequency.setValueAtTime(340, now + 0.1);
      form1.frequency.exponentialRampToValueAtTime(760, now + 1.8);
      form1.frequency.exponentialRampToValueAtTime(520, now + 4.0);

      var form2 = ctx.createBiquadFilter();
      form2.type = 'bandpass';
      form2.Q.value = 3.2;
      form2.frequency.setValueAtTime(860, now + 0.1);
      form2.frequency.exponentialRampToValueAtTime(1420, now + 1.8);
      form2.frequency.exponentialRampToValueAtTime(1020, now + 4.0);

      var f1g = ctx.createGain();
      f1g.gain.value = 0.9;
      var f2g = ctx.createGain();
      f2g.gain.value = 0.48;

      var choirInput = ctx.createGain();
      choirInput.connect(form1);
      choirInput.connect(form2);
      form1.connect(f1g);
      form2.connect(f2g);
      f1g.connect(choirBus);
      f2g.connect(choirBus);
      connectOut(choirBus, 0.46, 0.96, 0, nodes);
      nodes.push(choirInput, form1, form2, f1g, f2g, choirBus);

      var choirNotes = [
        { f: 146.83, g: 0.24, pan: -0.35 },
        { f: 220.00, g: 0.20, pan: 0.35 },
        { f: 293.66, g: 0.22, pan: -0.2 },
        { f: 440.00, g: 0.16, pan: 0.2 },
        { f: 587.33, g: 0.12, pan: 0.0 }
      ];
      for (var c = 0; c < choirNotes.length; c++) {
        var cn = choirNotes[c];
        for (var det = -1; det <= 1; det += 2) {
          var co = ctx.createOscillator();
          co.type = 'sawtooth';
          co.frequency.setValueAtTime(cn.f * 0.965, now + 0.05);
          co.frequency.exponentialRampToValueAtTime(cn.f, now + 0.72);
          co.detune.value = det * (6.5 + c * 1.1);
          var cg = ctx.createGain();
          cg.gain.value = cn.g * 0.55;
          var cp = makePan(cn.pan + det * 0.12);
          co.connect(cg);
          if (cp) {
            cg.connect(cp);
            cp.connect(choirInput);
            nodes.push(cp);
          } else {
            cg.connect(choirInput);
          }
          co.start(now + 0.05);
          co.stop(now + 4.4);
          nodes.push(co, cg);
        }
      }

      // 3) Luminous ascending fifth bells
      var bells = [587.33, 880.00, 1174.66, 1760.00];
      for (var b = 0; b < bells.length; b++) {
        var bt = now + 0.28 + b * 0.19;
        var bo = ctx.createOscillator();
        bo.type = 'sine';
        bo.frequency.value = bells[b];
        var bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, bt);
        bg.gain.linearRampToValueAtTime(0.065 - b * 0.008, bt + 0.014);
        bg.gain.exponentialRampToValueAtTime(0.0001, bt + 2.0);
        bo.connect(bg);
        connectOut(bg, 0.36, 0.92, (b % 2 === 0 ? -0.3 : 0.3), nodes);
        bo.start(bt);
        bo.stop(bt + 2.1);
        nodes.push(bo, bg);
      }

      scheduleCleanup(nodes, now + 4.8);
    } catch (_) {}
  }

  // Arcane combat burst (sub punch + crackling high-pass noise burst)
  function playHit(isCrit) {
    try {
      if (!isReady()) return;
      var crit = !!isCrit;
      var now = safeNow();
      var nodes = [];

      // Sub punch
      var sub = ctx.createOscillator();
      sub.type = crit ? 'triangle' : 'sine';
      sub.frequency.setValueAtTime(crit ? 185 : 140, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + (crit ? 0.26 : 0.17));
      var subG = ctx.createGain();
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(crit ? 0.42 : 0.30, now + 0.005);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.28 : 0.19));
      sub.connect(subG);
      connectOut(subG, 0.92, 0.28, 0, nodes);
      sub.start(now);
      sub.stop(now + 0.32);
      nodes.push(sub, subG);

      // Crackling high-pass noise burst
      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(crit ? 2100 : 1600, now);
        hp.frequency.exponentialRampToValueAtTime(crit ? 680 : 950, now + (crit ? 0.24 : 0.12));

        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(crit ? 0.32 : 0.22, now + 0.004);
        ng.gain.exponentialRampToValueAtTime(0.03, now + 0.045);
        if (crit) {
          ng.gain.linearRampToValueAtTime(0.18, now + 0.068);
        }
        ng.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.28 : 0.15));

        ns.connect(hp);
        hp.connect(ng);
        connectOut(ng, 0.85, crit ? 0.62 : 0.34, 0, nodes);
        ns.start(now, Math.random() * 1.1, crit ? 0.32 : 0.18);
        nodes.push(ns, hp, ng);
      }

      // Sharp arcane snap / crit metallic ring
      var arc = ctx.createOscillator();
      arc.type = 'sawtooth';
      arc.frequency.setValueAtTime(crit ? 980 : 560, now);
      arc.frequency.exponentialRampToValueAtTime(crit ? 220 : 150, now + (crit ? 0.22 : 0.1));
      var arcBp = ctx.createBiquadFilter();
      arcBp.type = 'bandpass';
      arcBp.frequency.value = crit ? 1850 : 1100;
      arcBp.Q.value = crit ? 2.4 : 1.5;
      var arcG = ctx.createGain();
      arcG.gain.setValueAtTime(0.0001, now);
      arcG.gain.linearRampToValueAtTime(crit ? 0.18 : 0.10, now + 0.003);
      arcG.gain.exponentialRampToValueAtTime(0.0001, now + (crit ? 0.25 : 0.11));
      arc.connect(arcBp);
      arcBp.connect(arcG);
      connectOut(arcG, 0.72, 0.56, 0, nodes);
      arc.start(now);
      arc.stop(now + 0.28);
      nodes.push(arc, arcBp, arcG);

      if (crit) {
        // Luminous critical chime ring
        var ring = ctx.createOscillator();
        ring.type = 'sine';
        ring.frequency.setValueAtTime(1174.66, now + 0.01);
        ring.frequency.exponentialRampToValueAtTime(1760.00, now + 0.09);
        var ringG = ctx.createGain();
        ringG.gain.setValueAtTime(0.0001, now + 0.01);
        ringG.gain.linearRampToValueAtTime(0.095, now + 0.02);
        ringG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        ring.connect(ringG);
        connectOut(ringG, 0.45, 0.88, 0, nodes);
        ring.start(now + 0.01);
        ring.stop(now + 0.78);
        nodes.push(ring, ringG);
      }

      scheduleCleanup(nodes, now + (crit ? 0.95 : 0.45));
    } catch (_) {}
  }

  // Eerie low dissonance rumble + muted thud
  function playDamage() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // Muted chest thud
      var thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(102, now);
      thud.frequency.exponentialRampToValueAtTime(32, now + 0.24);
      var tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.32, now + 0.008);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      thud.connect(tg);
      connectOut(tg, 0.9, 0.25, 0, nodes);
      thud.start(now);
      thud.stop(now + 0.34);
      nodes.push(thud, tg);

      // Eerie minor-second / tritone rumble
      var disFreqs = [73.42, 77.78, 103.83]; // D2 + Eb2 + Ab2
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(135, now + 0.85);
      lp.Q.value = 1.9;

      var dg = ctx.createGain();
      dg.gain.setValueAtTime(0.0001, now);
      dg.gain.linearRampToValueAtTime(0.14, now + 0.03);
      dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

      lp.connect(dg);
      connectOut(dg, 0.72, 0.62, 0, nodes);
      nodes.push(lp, dg);

      for (var i = 0; i < disFreqs.length; i++) {
        var osc = ctx.createOscillator();
        osc.type = i === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(disFreqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(disFreqs[i] * 0.88, now + 0.85);
        var og = ctx.createGain();
        og.gain.value = 0.42;
        osc.connect(og);
        og.connect(lp);
        osc.start(now);
        osc.stop(now + 0.98);
        nodes.push(osc, og);
      }

      if (brownBuffer) {
        var bs = ctx.createBufferSource();
        bs.buffer = brownBuffer;
        var blp = ctx.createBiquadFilter();
        blp.type = 'lowpass';
        blp.frequency.value = 260;
        var bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.linearRampToValueAtTime(0.22, now + 0.012);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        bs.connect(blp);
        blp.connect(bg);
        connectOut(bg, 0.8, 0.4, 0, nodes);
        bs.start(now, Math.random() * 2.0, 0.5);
        nodes.push(bs, blp, bg);
      }

      scheduleCleanup(nodes, now + 1.1);
    } catch (_) {}
  }

  // Pentatonic mystical bell ascending as user traces ritual runes (index 0..7)
  function playRuneNode(index) {
    try {
      if (!isReady()) return;
      var rawIdx = typeof index === 'number' && isFinite(index) ? Math.floor(index) : 0;
      var idx = clamp(rawIdx, 0, RUNE_FREQS.length - 1);
      var freq = RUNE_FREQS[idx];
      var now = safeNow();
      var pan = ((idx / 7) - 0.5) * 0.65;
      var nodes = [];

      var bus = ctx.createGain();
      bus.gain.value = 1.0;
      nodes.push(bus);

      // Mystical bell partials: sub-warmth, fundamental, crystal fifth/overtone
      var partials = [
        { r: 0.5, g: 0.045, d: 0.95, t: 'sine' },
        { r: 1.0, g: 0.115, d: 1.25, t: 'sine' },
        { r: 2.0, g: 0.042, d: 0.82, t: 'triangle' },
        { r: 2.756, g: 0.022, d: 0.55, t: 'sine' } // glassy occult bell shimmer
      ];

      for (var i = 0; i < partials.length; i++) {
        var p = partials[i];
        var osc = ctx.createOscillator();
        osc.type = p.t;
        osc.frequency.value = freq * p.r;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.g, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        osc.connect(g);
        g.connect(bus);
        osc.start(now);
        osc.stop(now + p.d + 0.05);
        nodes.push(osc, g);
      }

      connectOut(bus, 0.54, 0.88, pan, nodes);
      scheduleCleanup(nodes, now + 1.45);
    } catch (_) {}
  }

  // Eerie breathing mystical wind sigh
  function playWhisper() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 1.45;
      var nodes = [];

      if (pinkBuffer) {
        var src = ctx.createBufferSource();
        src.buffer = pinkBuffer;
        src.playbackRate.value = 0.92;

        // Dual vocal-formant bandpass filters for ghostly sigh
        var f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.Q.value = 4.2;
        f1.frequency.setValueAtTime(420, now);
        f1.frequency.exponentialRampToValueAtTime(860, now + 0.48);
        f1.frequency.exponentialRampToValueAtTime(520, now + dur);

        var f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.Q.value = 5.4;
        f2.frequency.setValueAtTime(1450, now);
        f2.frequency.exponentialRampToValueAtTime(2480, now + 0.55);
        f2.frequency.exponentialRampToValueAtTime(1180, now + dur);

        var f1g = ctx.createGain();
        f1g.gain.value = 0.72;
        var f2g = ctx.createGain();
        f2g.gain.value = 0.54;

        var env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.16, now + 0.34);
        env.gain.exponentialRampToValueAtTime(0.09, now + 0.72);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(f1);
        src.connect(f2);
        f1.connect(f1g);
        f2.connect(f2g);
        f1g.connect(env);
        f2g.connect(env);
        connectOut(env, 0.36, 0.94, (Math.random() - 0.5) * 0.75, nodes);

        src.start(now, Math.random() * 2.2, dur + 0.12);
        nodes.push(src, f1, f2, f1g, f2g, env);
      }

      // Faint breathy spirit harmonic undertone
      var air = ctx.createOscillator();
      air.type = 'sine';
      air.frequency.setValueAtTime(293.66, now); // D4
      air.frequency.exponentialRampToValueAtTime(277.18, now + dur); // slight eerie drift
      var airG = ctx.createGain();
      airG.gain.setValueAtTime(0.0001, now);
      airG.gain.linearRampToValueAtTime(0.018, now + 0.42);
      airG.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      air.connect(airG);
      connectOut(airG, 0.25, 0.95, 0.18, nodes);
      air.start(now);
      air.stop(now + dur + 0.08);
      nodes.push(air, airG);

      scheduleCleanup(nodes, now + dur + 0.25);
    } catch (_) {}
  }

  // Subtle metallic brass detent click
  function playClick() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      var out = ctx.createGain();
      out.gain.value = 0.22;
      nodes.push(out);

      var m1 = ctx.createOscillator();
      m1.type = 'triangle';
      m1.frequency.setValueAtTime(1920, now);
      m1.frequency.exponentialRampToValueAtTime(980, now + 0.016);
      var m1g = ctx.createGain();
      m1g.gain.setValueAtTime(0.0001, now);
      m1g.gain.linearRampToValueAtTime(0.55, now + 0.0014);
      m1g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      m1.connect(m1g);
      m1g.connect(out);
      m1.start(now);
      m1.stop(now + 0.028);
      nodes.push(m1, m1g);

      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 3400;
        bp.Q.value = 2.6;
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.45, now + 0.001);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);
        ns.connect(bp);
        bp.connect(ng);
        ng.connect(out);
        ns.start(now, Math.random() * 1.4, 0.02);
        nodes.push(ns, bp, ng);
      }

      connectOut(out, 0.85, 0.18, 0, nodes);
      scheduleCleanup(nodes, now + 0.12);
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
   * Interactive 2D World Sound Effects
   * -------------------------------------------------------------------------- */

  // Subtle crisp tap/step for 'stone' | 'wood' | 'ash' | 'marble'
  function playFootstep(surface) {
    try {
      if (!isReady()) return;
      var surf = (surface === 'wood' || surface === 'ash' || surface === 'marble') ? surface : 'stone';
      var now = safeNow();
      stepToggle = !stepToggle;
      var jitter = 0.93 + Math.random() * 0.14;
      var pan = stepToggle ? -0.11 : 0.11;
      var nodes = [];

      if (surf === 'stone') {
        if (whiteBuffer) {
          var ns = ctx.createBufferSource();
          ns.buffer = whiteBuffer;
          var bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime((stepToggle ? 1480 : 1290) * jitter, now);
          bp.Q.value = 1.9;
          var ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, now);
          ng.gain.linearRampToValueAtTime(0.085, now + 0.005);
          ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
          ns.connect(bp);
          bp.connect(ng);
          connectOut(ng, 0.78, 0.34, pan, nodes);
          ns.start(now, Math.random() * 1.4, 0.065);
          nodes.push(ns, bp, ng);
        }
        var heel = ctx.createOscillator();
        heel.type = 'sine';
        heel.frequency.setValueAtTime(125 * jitter, now);
        heel.frequency.exponentialRampToValueAtTime(56, now + 0.042);
        var hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.075, now + 0.004);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
        heel.connect(hg);
        connectOut(hg, 0.85, 0.18, pan, nodes);
        heel.start(now);
        heel.stop(now + 0.06);
        nodes.push(heel, hg);
        scheduleCleanup(nodes, now + 0.22);
      } else if (surf === 'wood') {
        var knock = ctx.createOscillator();
        knock.type = 'triangle';
        knock.frequency.setValueAtTime((stepToggle ? 245 : 210) * jitter, now);
        knock.frequency.exponentialRampToValueAtTime(98, now + 0.065);
        var kg = ctx.createGain();
        kg.gain.setValueAtTime(0.0001, now);
        kg.gain.linearRampToValueAtTime(0.115, now + 0.004);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.078);
        knock.connect(kg);
        connectOut(kg, 0.82, 0.32, pan, nodes);
        knock.start(now);
        knock.stop(now + 0.09);
        nodes.push(knock, kg);

        if (pinkBuffer) {
          var wns = ctx.createBufferSource();
          wns.buffer = pinkBuffer;
          var wbp = ctx.createBiquadFilter();
          wbp.type = 'bandpass';
          wbp.frequency.value = 780 * jitter;
          wbp.Q.value = 1.6;
          var wng = ctx.createGain();
          wng.gain.setValueAtTime(0.0001, now);
          wng.gain.linearRampToValueAtTime(0.07, now + 0.006);
          wng.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
          wns.connect(wbp);
          wbp.connect(wng);
          connectOut(wng, 0.72, 0.26, pan, nodes);
          wns.start(now, Math.random() * 2.5, 0.08);
          nodes.push(wns, wbp, wng);
        }
        scheduleCleanup(nodes, now + 0.25);
      } else if (surf === 'ash') {
        if (pinkBuffer) {
          var ans = ctx.createBufferSource();
          ans.buffer = pinkBuffer;
          var abp = ctx.createBiquadFilter();
          abp.type = 'bandpass';
          abp.frequency.setValueAtTime(1150 * jitter, now);
          abp.frequency.exponentialRampToValueAtTime(2450 * jitter, now + 0.09);
          abp.Q.value = 1.1;
          var ang = ctx.createGain();
          ang.gain.setValueAtTime(0.0001, now);
          ang.gain.linearRampToValueAtTime(0.095, now + 0.024);
          ang.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
          ans.connect(abp);
          abp.connect(ang);
          connectOut(ang, 0.74, 0.45, pan, nodes);
          ans.start(now, Math.random() * 2.2, 0.13);
          nodes.push(ans, abp, ang);
        }
        scheduleCleanup(nodes, now + 0.28);
      } else {
        // 'marble' — delicate echoing Sefirah Castle tap
        if (whiteBuffer) {
          var mns = ctx.createBufferSource();
          mns.buffer = whiteBuffer;
          var mbp = ctx.createBiquadFilter();
          mbp.type = 'bandpass';
          mbp.frequency.value = (stepToggle ? 2450 : 2180) * jitter;
          mbp.Q.value = 3.2;
          var mng = ctx.createGain();
          mng.gain.setValueAtTime(0.0001, now);
          mng.gain.linearRampToValueAtTime(0.075, now + 0.0025);
          mng.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
          mns.connect(mbp);
          mbp.connect(mng);
          connectOut(mng, 0.56, 0.78, pan, nodes);
          mns.start(now, Math.random() * 1.4, 0.04);
          nodes.push(mns, mbp, mng);
        }
        var mp = ctx.createOscillator();
        mp.type = 'sine';
        mp.frequency.setValueAtTime(720 * jitter, now);
        mp.frequency.exponentialRampToValueAtTime(360, now + 0.032);
        var mpg = ctx.createGain();
        mpg.gain.setValueAtTime(0.0001, now);
        mpg.gain.linearRampToValueAtTime(0.04, now + 0.002);
        mpg.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
        mp.connect(mpg);
        connectOut(mpg, 0.45, 0.85, pan, nodes);
        mp.start(now);
        mp.stop(now + 0.055);
        nodes.push(mp, mpg);
        scheduleCleanup(nodes, now + 0.35);
      }
    } catch (_) {}
  }

  // Ethereal ascending crystal shimmer on enable / descending whisper on disable
  function playSpiritVision(active) {
    try {
      if (!isReady()) return;
      var on = active !== false;
      var now = safeNow();
      var nodes = [];

      if (on) {
        var notes = [587.33, 880.00, 1174.66, 1567.98]; // D5 A5 D6 G6 mystical open glow
        for (var i = 0; i < notes.length; i++) {
          var t = now + i * 0.055;
          var o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = notes[i];
          var ov = ctx.createOscillator();
          ov.type = 'triangle';
          ov.frequency.value = notes[i] * 2.003;
          var ovg = ctx.createGain();
          ovg.gain.value = 0.14;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.068 - i * 0.009, t + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
          o.connect(g);
          ov.connect(ovg);
          ovg.connect(g);
          connectOut(g, 0.42, 0.94, (i - 1.5) * 0.22, nodes);
          o.start(t);
          ov.start(t);
          o.stop(t + 1.22);
          ov.stop(t + 1.22);
          nodes.push(o, ov, ovg, g);
        }

        if (pinkBuffer) {
          var ps = ctx.createBufferSource();
          ps.buffer = pinkBuffer;
          var bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.value = 2.6;
          bp.frequency.setValueAtTime(420, now);
          bp.frequency.exponentialRampToValueAtTime(2600, now + 0.58);
          var pg = ctx.createGain();
          pg.gain.setValueAtTime(0.0001, now);
          pg.gain.linearRampToValueAtTime(0.11, now + 0.16);
          pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
          ps.connect(bp);
          bp.connect(pg);
          connectOut(pg, 0.35, 0.92, 0, nodes);
          ps.start(now, Math.random() * 2.0, 1.0);
          nodes.push(ps, bp, pg);
        }
        scheduleCleanup(nodes, now + 1.5);
      } else {
        // Descending whisper veil closing
        var desc = [880.00, 587.33, 440.00];
        for (var j = 0; j < desc.length; j++) {
          var dt = now + j * 0.065;
          var do1 = ctx.createOscillator();
          do1.type = 'sine';
          do1.frequency.setValueAtTime(desc[j], dt);
          do1.frequency.exponentialRampToValueAtTime(desc[j] * 0.92, dt + 0.58);
          var dg = ctx.createGain();
          dg.gain.setValueAtTime(0.0001, dt);
          dg.gain.linearRampToValueAtTime(0.048 - j * 0.008, dt + 0.02);
          dg.gain.exponentialRampToValueAtTime(0.0001, dt + 0.62);
          do1.connect(dg);
          connectOut(dg, 0.38, 0.90, (1 - j) * 0.18, nodes);
          do1.start(dt);
          do1.stop(dt + 0.68);
          nodes.push(do1, dg);
        }

        if (pinkBuffer) {
          var dps = ctx.createBufferSource();
          dps.buffer = pinkBuffer;
          var dbp = ctx.createBiquadFilter();
          dbp.type = 'bandpass';
          dbp.Q.value = 3.1;
          dbp.frequency.setValueAtTime(2150, now);
          dbp.frequency.exponentialRampToValueAtTime(340, now + 0.72);
          var dpg = ctx.createGain();
          dpg.gain.setValueAtTime(0.0001, now);
          dpg.gain.linearRampToValueAtTime(0.115, now + 0.12);
          dpg.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
          dps.connect(dbp);
          dbp.connect(dpg);
          connectOut(dpg, 0.34, 0.92, 0, nodes);
          dps.start(now, Math.random() * 2.0, 0.85);
          nodes.push(dps, dbp, dpg);
        }
        scheduleCleanup(nodes, now + 1.15);
      }
    } catch (_) {}
  }

  // Snappy pressurized air-pop + crisp whistling tail
  function playAirBullet() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // Pressurized chamber snap
      var pop = ctx.createOscillator();
      pop.type = 'triangle';
      pop.frequency.setValueAtTime(420, now);
      pop.frequency.exponentialRampToValueAtTime(86, now + 0.085);
      var popG = ctx.createGain();
      popG.gain.setValueAtTime(0.0001, now);
      popG.gain.linearRampToValueAtTime(0.28, now + 0.003);
      popG.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
      pop.connect(popG);
      connectOut(popG, 0.9, 0.3, 0, nodes);
      pop.start(now);
      pop.stop(now + 0.12);
      nodes.push(pop, popG);

      // Sharp pressurized air burst + whistle tail
      if (whiteBuffer) {
        var ns = ctx.createBufferSource();
        ns.buffer = whiteBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 3.6;
        bp.frequency.setValueAtTime(2400, now);
        bp.frequency.exponentialRampToValueAtTime(760, now + 0.24);
        var ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.24, now + 0.004);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        ns.connect(bp);
        bp.connect(ng);
        connectOut(ng, 0.82, 0.45, 0, nodes);
        ns.start(now, Math.random() * 1.2, 0.28);
        nodes.push(ns, bp, ng);
      }

      // Faint bullet-whistle sine
      var wh = ctx.createOscillator();
      wh.type = 'sine';
      wh.frequency.setValueAtTime(1680, now + 0.01);
      wh.frequency.exponentialRampToValueAtTime(640, now + 0.22);
      var whG = ctx.createGain();
      whG.gain.setValueAtTime(0.0001, now + 0.01);
      whG.gain.linearRampToValueAtTime(0.048, now + 0.03);
      whG.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      wh.connect(whG);
      connectOut(whG, 0.55, 0.65, 0, nodes);
      wh.start(now + 0.01);
      wh.stop(now + 0.26);
      nodes.push(wh, whG);

      scheduleCleanup(nodes, now + 0.42);
    } catch (_) {}
  }

  // Silky flame-jump / blink whoosh
  function playDash() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 0.34;
      var nodes = [];

      if (pinkBuffer) {
        var src = ctx.createBufferSource();
        src.buffer = pinkBuffer;
        src.playbackRate.value = 1.28;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.9;
        bp.frequency.setValueAtTime(380, now);
        bp.frequency.exponentialRampToValueAtTime(2850, now + 0.09);
        bp.frequency.exponentialRampToValueAtTime(480, now + dur);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp);
        bp.connect(g);
        connectOut(g, 0.78, 0.58, (Math.random() - 0.5) * 0.4, nodes);
        src.start(now, Math.random() * 2.0, dur + 0.06);
        nodes.push(src, bp, g);
      }

      // Brief warm blink shimmer
      var bl = ctx.createOscillator();
      bl.type = 'sine';
      bl.frequency.setValueAtTime(523.25, now);
      bl.frequency.exponentialRampToValueAtTime(1046.5, now + 0.14);
      var blG = ctx.createGain();
      blG.gain.setValueAtTime(0.0001, now);
      blG.gain.linearRampToValueAtTime(0.062, now + 0.025);
      blG.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      bl.connect(blG);
      connectOut(blG, 0.48, 0.78, 0, nodes);
      bl.start(now);
      bl.stop(now + 0.32);
      nodes.push(bl, blG);

      scheduleCleanup(nodes, now + 0.55);
    } catch (_) {}
  }

  // Deep swirling spatial resonance sweep
  function playPortal() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var dur = 1.65;
      var nodes = [];

      // Low spatial vortex sub
      var sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(54, now);
      sub.frequency.exponentialRampToValueAtTime(118, now + 0.62);
      sub.frequency.exponentialRampToValueAtTime(42, now + dur);
      var subG = ctx.createGain();
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.24, now + 0.28);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      sub.connect(subG);
      connectOut(subG, 0.85, 0.65, 0, nodes);
      sub.start(now);
      sub.stop(now + dur + 0.1);
      nodes.push(sub, subG);

      // Swirling resonant bandpass chord
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.8;
      bp.frequency.setValueAtTime(220, now);
      bp.frequency.exponentialRampToValueAtTime(1920, now + 0.72);
      bp.frequency.exponentialRampToValueAtTime(340, now + dur);

      var lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 4.2;
      var lfoG = ctx.createGain();
      lfoG.gain.value = 160;
      lfo.connect(lfoG);
      lfoG.connect(bp.frequency);
      lfo.start(now);
      lfo.stop(now + dur + 0.1);

      var cBus = ctx.createGain();
      cBus.gain.setValueAtTime(0.0001, now);
      cBus.gain.linearRampToValueAtTime(0.18, now + 0.34);
      cBus.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      bp.connect(cBus);
      connectOut(cBus, 0.45, 0.96, 0, nodes);
      nodes.push(bp, lfo, lfoG, cBus);

      var vortexNotes = [146.83, 220.00, 293.66, 440.00];
      for (var i = 0; i < vortexNotes.length; i++) {
        var o = ctx.createOscillator();
        o.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        o.frequency.value = vortexNotes[i];
        o.detune.value = (i % 2 === 0 ? -9 : 9);
        var og = ctx.createGain();
        og.gain.value = 0.25;
        o.connect(og);
        og.connect(bp);
        o.start(now);
        o.stop(now + dur + 0.08);
        nodes.push(o, og);
      }

      if (pinkBuffer) {
        var ps = ctx.createBufferSource();
        ps.buffer = pinkBuffer;
        var pbp = ctx.createBiquadFilter();
        pbp.type = 'bandpass';
        pbp.Q.value = 2.0;
        pbp.frequency.setValueAtTime(300, now);
        pbp.frequency.exponentialRampToValueAtTime(2200, now + 0.68);
        pbp.frequency.exponentialRampToValueAtTime(420, now + dur);
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.0001, now);
        pg.gain.linearRampToValueAtTime(0.14, now + 0.28);
        pg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        ps.connect(pbp);
        pbp.connect(pg);
        connectOut(pg, 0.35, 0.92, 0, nodes);
        ps.start(now, Math.random() * 1.8, dur + 0.1);
        nodes.push(ps, pbp, pg);
      }

      scheduleCleanup(nodes, now + dur + 0.4);
    } catch (_) {}
  }

  // Sparkling twin gold-pound coin chime
  function playLoot() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      var coins = [
        { t: 0.0, freqs: [2093.0, 3136.0, 4698.6], g: 0.072, pan: -0.22 },
        { t: 0.088, freqs: [2637.0, 3951.1, 5274.0], g: 0.082, pan: 0.22 }
      ];
      for (var c = 0; c < coins.length; c++) {
        var cn = coins[c];
        var ct = now + cn.t;
        for (var i = 0; i < cn.freqs.length; i++) {
          var o = ctx.createOscillator();
          o.type = i === 0 ? 'sine' : 'triangle';
          o.frequency.value = cn.freqs[i];
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, ct);
          g.gain.linearRampToValueAtTime(cn.g * (i === 0 ? 1.0 : i === 1 ? 0.36 : 0.16), ct + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, ct + (i === 0 ? 0.52 : 0.28));
          o.connect(g);
          connectOut(g, 0.58, 0.78, cn.pan, nodes);
          o.start(ct);
          o.stop(ct + 0.58);
          nodes.push(o, g);
        }
      }

      scheduleCleanup(nodes, now + 0.85);
    } catch (_) {}
  }

  // Majestic triumphant brass/bell triad fanfare
  function playQuestComplete() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // Rising D-major heroic brass triad (D4 -> F#4 -> A4 -> D5 sustained chord)
      var hits = [
        { f: 293.66, t: 0.0, d: 0.55, g: 0.12, p: -0.28 },
        { f: 369.99, t: 0.16, d: 0.55, g: 0.12, p: 0.28 },
        { f: 440.00, t: 0.32, d: 0.65, g: 0.13, p: -0.18 },
        // Grand sustained triad bloom
        { f: 293.66, t: 0.50, d: 2.1, g: 0.11, p: -0.35 },
        { f: 369.99, t: 0.50, d: 2.1, g: 0.095, p: 0.35 },
        { f: 440.00, t: 0.50, d: 2.1, g: 0.10, p: -0.15 },
        { f: 587.33, t: 0.50, d: 2.35, g: 0.115, p: 0.15 }
      ];

      var brassLp = ctx.createBiquadFilter();
      brassLp.type = 'lowpass';
      brassLp.frequency.setValueAtTime(1400, now);
      brassLp.frequency.linearRampToValueAtTime(2800, now + 0.62);
      brassLp.frequency.exponentialRampToValueAtTime(1100, now + 2.8);
      brassLp.Q.value = 1.4;
      connectOut(brassLp, 0.56, 0.90, 0, nodes);
      nodes.push(brassLp);

      for (var i = 0; i < hits.length; i++) {
        var h = hits[i];
        var ht = now + h.t;
        var o1 = ctx.createOscillator();
        o1.type = 'sawtooth';
        o1.frequency.value = h.f;
        o1.detune.value = -4;
        var o2 = ctx.createOscillator();
        o2.type = 'triangle';
        o2.frequency.value = h.f;
        o2.detune.value = 4;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ht);
        g.gain.linearRampToValueAtTime(h.g, ht + 0.032);
        g.gain.exponentialRampToValueAtTime(0.0001, ht + h.d);
        o1.connect(g);
        o2.connect(g);
        var p = makePan(h.p);
        if (p) {
          g.connect(p);
          p.connect(brassLp);
          nodes.push(p);
        } else {
          g.connect(brassLp);
        }
        o1.start(ht);
        o2.start(ht);
        o1.stop(ht + h.d + 0.08);
        o2.stop(ht + h.d + 0.08);
        nodes.push(o1, o2, g);
      }

      // Shimmering bell crown over the final chord
      var bells = [1174.66, 1479.98, 1760.00, 2349.32];
      for (var b = 0; b < bells.length; b++) {
        var bt = now + 0.52 + b * 0.095;
        var bo = ctx.createOscillator();
        bo.type = 'sine';
        bo.frequency.value = bells[b];
        var bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, bt);
        bg.gain.linearRampToValueAtTime(0.062 - b * 0.008, bt + 0.01);
        bg.gain.exponentialRampToValueAtTime(0.0001, bt + 1.8);
        bo.connect(bg);
        connectOut(bg, 0.36, 0.92, (b % 2 === 0 ? -0.3 : 0.3), nodes);
        bo.start(bt);
        bo.stop(bt + 1.88);
        nodes.push(bo, bg);
      }

      scheduleCleanup(nodes, now + 3.1);
    } catch (_) {}
  }

  // Warm gentle wooden/brass chime
  function playInteract() {
    try {
      if (!isReady()) return;
      var now = safeNow();
      var nodes = [];

      // Soft warm wood body
      var wd = ctx.createOscillator();
      wd.type = 'triangle';
      wd.frequency.setValueAtTime(280, now);
      wd.frequency.exponentialRampToValueAtTime(145, now + 0.07);
      var wdg = ctx.createGain();
      wdg.gain.setValueAtTime(0.0001, now);
      wdg.gain.linearRampToValueAtTime(0.11, now + 0.006);
      wdg.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      wd.connect(wdg);
      connectOut(wdg, 0.72, 0.38, 0, nodes);
      wd.start(now);
      wd.stop(now + 0.1);
      nodes.push(wd, wdg);

      // Warm brass chime pair (G5 -> D6)
      var tones = [
        { f: 783.99, t: 0.012, g: 0.072, d: 0.48, p: -0.15 },
        { f: 1174.66, t: 0.062, g: 0.058, d: 0.58, p: 0.15 }
      ];
      for (var i = 0; i < tones.length; i++) {
        var tn = tones[i];
        var tt = now + tn.t;
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = tn.f;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime(tn.g, tt + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, tt + tn.d);
        o.connect(g);
        connectOut(g, 0.52, 0.76, tn.p, nodes);
        o.start(tt);
        o.stop(tt + tn.d + 0.06);
        nodes.push(o, g);
      }

      scheduleCleanup(nodes, now + 0.85);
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
