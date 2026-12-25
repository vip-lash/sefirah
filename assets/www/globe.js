/* ============================================================
   SEFIRAH v5.0.0 — 3D INTERACTIVE WORLD EXPLORER (GOOGLE EARTH STYLE)
   Primary Renderer: WebGL 1.0 Lit Sphere (Bump, Ocean Specular,
     Day/Night Terminator, City Lights, Drifting Clouds, Atmosphere,
     Twinkling Starfield, Crimson Moon)
   Fallback Renderer: Canvas 2D Equirectangular-to-Orthographic Sphere
   Flat Mode: Zoomable/Pannable Equirectangular Satellite Atlas
   Locked 60fps Pixel OLED: zero blur filters, zero canvas shadows
   ============================================================ */
(function () {
  "use strict";

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;
  var FOV_MIN_TAN = Math.tan(21 * DEG); // 42deg narrow-axis FOV for natural 3D curvature

  var SUN_TARGETS = {
    day: { lonOff: -14, lat: 24 },
    dusk: { lonOff: 58, lat: 16 },
    night: { lonOff: 152, lat: -8 }
  };

  var SHORT_LABELS = {
    "hornacis-peak": "Hornacis",
    "berserk-sea": "Berserk Sea",
    "feynapotter-city": "Feynapotter",
    "giant-kings-court": "Giant's Court",
    "western-continent": "Mist Seal",
    "city-of-the-moon": "Moon City",
    "fog-sea-archipelago": "Fog Sea",
    "gargas-archipelago": "Gargas",
    "calderon-ruins": "Calderon",
    "paz-river-valley": "Paz Valley",
    "highland-kingdom": "Highlands",
    "abyss-entrance": "The Abyss",
    "primitive-island": "Primitive Isle",
    "intis-highlands": "Intis Hills",
    "chernobyl": "Chernobyl",
    "bayam": "Bayam",
    "tingen": "Tingen",
    "pritz-harbor": "Pritz",
    "enmat-harbor": "Enmat",
    "sonia-island": "Sonia Isle",
    "bansy-harbor": "Bansy",
    "oravi-island": "Oravi"
  };

  var CAT_LABELS = {
    empire: "Imperial Capital",
    city: "City / Province",
    sea: "Sea / Archipelago",
    mythic: "Mythic Site",
    forbidden: "Forbidden Zone"
  };

  var EPOCH_ROMANS = { 0: "0", 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V" };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function wrapLon(lon) {
    var d = ((lon + 180) % 360 + 360) % 360 - 180;
    return d === -180 && lon > 0 ? 180 : d;
  }
  function shortestLonDelta(from, to) {
    var d = ((to - from + 540) % 360) - 180;
    return d;
  }
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function fmtCoord(lat, lon) {
    var ns = lat >= 0 ? "N" : "S";
    var ew = lon >= 0 ? "E" : "W";
    return Math.abs(lat).toFixed(1) + "\u00B0" + ns + " \u00B7 " + Math.abs(lon).toFixed(1) + "\u00B0" + ew;
  }
  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getPathwayName(id) {
    var list = (window.LOTM_DATA && window.LOTM_DATA.PATHWAYS) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i].name;
    }
    return id.replace(/-/g, " ").replace(/\b\w/g, function (m) { return m.toUpperCase(); });
  }

  /* ==================== SPHERICAL & PROJECTION MATH ==================== */
  // Body-fixed sphere vector: lat=0, lon=0 -> (0,0,+1), lon=+90E -> (+1,0,0), lat=+90N -> (0,+1,0)
  function latLonToVec3(lat, lon) {
    var lr = lat * DEG;
    var lo = lon * DEG;
    var cl = Math.cos(lr);
    return [cl * Math.sin(lo), Math.sin(lr), cl * Math.cos(lo)];
  }

  function worldToView(v, camLat, camLon) {
    var clo = Math.cos(camLon * DEG), slo = Math.sin(camLon * DEG);
    var cla = Math.cos(camLat * DEG), sla = Math.sin(camLat * DEG);
    // Rotate Y by -camLon
    var x1 = v[0] * clo - v[2] * slo;
    var y1 = v[1];
    var z1 = v[0] * slo + v[2] * clo;
    // Rotate X by +camLat
    var x2 = x1;
    var y2 = y1 * cla - z1 * sla;
    var z2 = y1 * sla + z1 * cla;
    return [x2, y2, z2];
  }

  function getCameraParams(w, h, zoom) {
    var aspect = w / Math.max(1, h);
    var tanHalfX, tanHalfY;
    if (aspect < 1) {
      tanHalfX = FOV_MIN_TAN;
      tanHalfY = FOV_MIN_TAN / aspect;
    } else {
      tanHalfY = FOV_MIN_TAN;
      tanHalfX = FOV_MIN_TAN * aspect;
    }
    // Orbit distance so planet fills ~78% of narrow viewport dimension at zoom=1.0
    var dOrbit = Math.sqrt(1 + 1 / Math.pow(0.78 * FOV_MIN_TAN, 2));
    var d = 1.0 + (dOrbit - 1.0) / Math.pow(clamp(zoom, 1.0, 4.2), 1.15);
    return {
      aspect: aspect,
      tanHalfX: tanHalfX,
      tanHalfY: tanHalfY,
      camDist: d,
      dOrbit: dOrbit
    };
  }

  function makePerspective(tanHalfX, tanHalfY, near, far) {
    var out = new Float32Array(16);
    var nf = 1 / (near - far);
    out[0] = 1 / tanHalfX;
    out[5] = 1 / tanHalfY;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }

  function makeGlobeModelView(camLat, camLon, camDist, extraYawRad) {
    // Column-major matrix: View = T(0,0,-camDist) * Rx(+camLat) * Ry(-camLon + extraYawRad)
    // Matches worldToView() identically!
    var a = camLat * DEG;
    var b = -camLon * DEG + (extraYawRad || 0);
    var ca = Math.cos(a), sa = Math.sin(a);
    var cb = Math.cos(b), sb = Math.sin(b);
    var m = new Float32Array(16);
    // Column 0 (x)
    m[0] = cb;
    m[1] = sa * sb;
    m[2] = -ca * sb;
    m[3] = 0;
    // Column 1 (y)
    m[4] = 0;
    m[5] = ca;
    m[6] = sa;
    m[7] = 0;
    // Column 2 (z)
    m[8] = sb;
    m[9] = -sa * cb;
    m[10] = ca * cb;
    m[11] = 0;
    // Column 3 (translation)
    m[12] = 0;
    m[13] = 0;
    m[14] = -camDist;
    m[15] = 1;
    return m;
  }

  function makeSphereGeometry(latSegs, lonSegs, radius) {
    var positions = [];
    var uvs = [];
    var indices = [];
    for (var i = 0; i <= latSegs; i++) {
      var v = i / latSegs;
      var lat = 90 - v * 180;
      var lr = lat * DEG;
      var cl = Math.cos(lr);
      var sl = Math.sin(lr);
      for (var j = 0; j <= lonSegs; j++) {
        var u = j / lonSegs;
        var lon = -180 + u * 360;
        var lo = lon * DEG;
        var x = cl * Math.sin(lo) * radius;
        var y = sl * radius;
        var z = cl * Math.cos(lo) * radius;
        positions.push(x, y, z);
        uvs.push(u, v);
      }
    }
    var stride = lonSegs + 1;
    for (var r = 0; r < latSegs; r++) {
      for (var c = 0; c < lonSegs; c++) {
        var a = r * stride + c;
        var b = a + 1;
        var d = (r + 1) * stride + c;
        var e = d + 1;
        // Outward-facing CCW triangles
        indices.push(a, d, b);
        indices.push(b, d, e);
      }
    }
    return {
      positions: new Float32Array(positions),
      uvs: new Float32Array(uvs),
      indices: new Uint16Array(indices)
    };
  }

  /* ==================== WEBGL 1.0 SHADERS ==================== */
  var STAR_VS = [
    "attribute vec2 aPos;",
    "attribute float aSize;",
    "attribute float aSeed;",
    "uniform float uTime;",
    "uniform vec2 uShift;",
    "varying float vAlpha;",
    "varying float vSeed;",
    "void main() {",
    "  vec2 p = mod(aPos + uShift + 1.0, 2.0) - 1.0;",
    "  gl_Position = vec4(p, 0.99, 1.0);",
    "  gl_PointSize = aSize;",
    "  float tw = 0.65 + 0.35 * sin(uTime * (1.2 + fract(aSeed * 7.3) * 2.1) + aSeed * 41.0);",
    "  vAlpha = (0.35 + 0.6 * fract(aSeed * 3.7)) * tw;",
    "  vSeed = aSeed;",
    "}"
  ].join("\n");

  var STAR_FS = [
    "precision mediump float;",
    "varying float vAlpha;",
    "varying float vSeed;",
    "void main() {",
    "  vec2 d = gl_PointCoord - vec2(0.5);",
    "  float r = dot(d, d);",
    "  if (r > 0.25) discard;",
    "  float core = smoothstep(0.25, 0.02, r);",
    "  vec3 tint = vSeed < 0.2 ? vec3(1.0, 0.86, 0.72) : (vSeed < 0.45 ? vec3(0.76, 0.86, 1.0) : vec3(0.96, 0.94, 0.9));",
    "  gl_FragColor = vec4(tint, core * vAlpha);",
    "}"
  ].join("\n");

  var MOON_VS = [
    "attribute vec2 aQuad;",
    "uniform vec2 uCenter;",
    "uniform vec2 uScale;",
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = aQuad;",
    "  gl_Position = vec4(uCenter + aQuad * uScale, 0.95, 1.0);",
    "}"
  ].join("\n");

  var MOON_FS = [
    "precision mediump float;",
    "varying vec2 vUv;",
    "uniform float uTime;",
    "uniform float uNightMix;",
    "float hash21(vec2 p) {",
    "  p = fract(p * vec2(123.34, 456.21));",
    "  p += dot(p, p + 45.32);",
    "  return fract(p.x * p.y);",
    "}",
    "float vnoise(vec2 p) {",
    "  vec2 i = floor(p); vec2 f = fract(p);",
    "  f = f * f * (3.0 - 2.0 * f);",
    "  float a = hash21(i); float b = hash21(i + vec2(1.0, 0.0));",
    "  float c = hash21(i + vec2(0.0, 1.0)); float d = hash21(i + vec2(1.0, 1.0));",
    "  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);",
    "}",
    "void main() {",
    "  float r = length(vUv);",
    "  if (r > 1.0) discard;",
    "  float halo = exp(-r * 2.8) * 0.44 * (0.55 + 0.45 * uNightMix);",
    "  float disc = smoothstep(0.455, 0.425, r);",
    "  vec2 m = vUv / 0.44;",
    "  float mr2 = dot(m, m);",
    "  float mz = sqrt(max(0.0, 1.0 - mr2));",
    "  float maria = vnoise(m * 2.7 + vec2(1.4, -0.8)) * 0.6 + vnoise(m * 5.8 - vec2(0.5, 2.1)) * 0.3 + vnoise(m * 11.2) * 0.1;",
    "  float c1 = smoothstep(0.28, 0.14, length(m - vec2(-0.22, 0.24)));",
    "  float c2 = smoothstep(0.22, 0.09, length(m - vec2(0.26, -0.18)));",
    "  float c3 = smoothstep(0.32, 0.12, length(m - vec2(-0.08, -0.26)));",
    "  float basin = clamp(maria * 0.72 - c1 * 0.24 - c2 * 0.2 - c3 * 0.26, 0.0, 1.0);",
    "  vec3 nrm = normalize(vec3(m, mz));",
    "  float shade = clamp(dot(nrm, normalize(vec3(-0.38, 0.28, 0.88))), 0.12, 1.0);",
    "  float limb = pow(mz, 0.45);",
    "  vec3 darkMare = vec3(0.42, 0.08, 0.13);",
    "  vec3 highLand = vec3(0.95, 0.44, 0.48);",
    "  vec3 moonCol = mix(darkMare, highLand, basin) * (0.45 + 0.68 * shade) * limb;",
    "  vec3 rimGlow = vec3(1.0, 0.42, 0.46) * pow(1.0 - mz, 3.0) * disc * 0.35;",
    "  vec3 haloCol = vec3(0.84, 0.18, 0.26) * halo * (0.94 + 0.06 * sin(uTime * 0.7));",
    "  vec3 col = haloCol + (moonCol + rimGlow) * disc;",
    "  float alpha = max(halo, disc);",
    "  gl_FragColor = vec4(col, alpha);",
    "}"
  ].join("\n");

  var PLANET_VS = [
    "attribute vec3 aPos;",
    "attribute vec2 aUv;",
    "uniform mat4 uProj;",
    "uniform mat4 uModelView;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "varying vec2 vUv;",
    "void main() {",
    "  vec4 pv = uModelView * vec4(aPos, 1.0);",
    "  vPosView = pv.xyz;",
    "  vNormalView = normalize((uModelView * vec4(aPos, 0.0)).xyz);",
    "  vUv = aUv;",
    "  gl_Position = uProj * pv;",
    "}"
  ].join("\n");

  var PLANET_FS = [
    "precision highp float;",
    "uniform sampler2D uDayTex;",
    "uniform sampler2D uBumpTex;",
    "uniform vec3 uSunView;",
    "uniform float uTime;",
    "uniform float uTexReady;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "varying vec2 vUv;",
    "void main() {",
    "  vec3 N = normalize(vNormalView);",
    "  vec3 V = normalize(-vPosView);",
    "  vec3 L = normalize(uSunView);",
    "  float rawNdotL = dot(N, L);",
    "",
    "  vec3 dayCol;",
    "  float elev = 0.45;",
    "  float oceanMask = 0.6;",
    "  float cityMask = 0.0;",
    "  if (uTexReady > 0.5) {",
    "    dayCol = texture2D(uDayTex, vUv).rgb;",
    "    vec3 data = texture2D(uBumpTex, vUv).rgb;",
    "    elev = data.r;",
    "    oceanMask = smoothstep(0.32, 0.72, data.g);",
    "    cityMask = data.b;",
    "    // Real-time mountain relief bump from R channel wrapping across lon seam",
    "    vec2 dU = vec2(1.0 / 1024.0, 0.0);",
    "    vec2 dV = vec2(0.0, 1.0 / 512.0);",
    "    float hL = texture2D(uBumpTex, vec2(fract(vUv.x - dU.x), vUv.y)).r;",
    "    float hR = texture2D(uBumpTex, vec2(fract(vUv.x + dU.x), vUv.y)).r;",
    "    float hU = texture2D(uBumpTex, vec2(vUv.x, clamp(vUv.y - dV.y, 0.0, 1.0))).r;",
    "    float hD = texture2D(uBumpTex, vec2(vUv.x, clamp(vUv.y + dV.y, 0.0, 1.0))).r;",
    "    vec3 upRef = abs(N.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
    "    vec3 T = normalize(cross(upRef, N));",
    "    vec3 B = normalize(cross(N, T));",
    "    float bumpAmp = mix(0.18, 2.5, smoothstep(0.51, 0.62, elev));",
    "    N = normalize(N + T * ((hL - hR) * bumpAmp) + B * ((hU - hD) * bumpAmp));",
    "  } else {",
    "    dayCol = vec3(0.06, 0.16, 0.28);",
    "  }",
    "",
    "  float ndotl = dot(N, L);",
    "  float dayMix = smoothstep(-0.18, 0.22, rawNdotL);",
    "  float diffuse = clamp(ndotl * 1.12 + 0.08, 0.0, 1.0);",
    "",
    "  // Subtle golden-crimson twilight band along the solar terminator",
    "  float term = exp(-pow((rawNdotL - 0.01) / 0.13, 2.0));",
    "  vec3 twilightTint = vec3(0.96, 0.52, 0.26) * term * 0.42;",
    "",
    "  // Night ambient sapphire moonlight so dark continents & snowy peaks remain readable",
    "  vec3 nightBase = dayCol * vec3(0.24, 0.28, 0.44) + vec3(0.012, 0.022, 0.048);",
    "  vec3 litLand = dayCol * (0.14 + 1.02 * diffuse) + twilightTint * (0.38 + dayCol);",
    "  vec3 col = mix(nightBase, litLand, dayMix);",
    "",
    "  // Ocean Fresnel sheen & crisp solar specular glint",
    "  float ndotv = clamp(dot(N, V), 0.0, 1.0);",
    "  float fresnel = pow(1.0 - ndotv, 3.6);",
    "  vec3 H = normalize(L + V);",
    "  float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * smoothstep(-0.02, 0.2, rawNdotL);",
    "  col += vec3(1.0, 0.93, 0.78) * spec * 0.65;",
    "  col += vec3(0.18, 0.48, 0.84) * fresnel * oceanMask * (0.2 + 0.46 * dayMix);",
    "",
    "  // Multi-tap glowing amber city lights + soft atmospheric bloom (B channel)",
    "  float nightFactor = smoothstep(0.16, -0.22, rawNdotL);",
    "  float twinkle = 0.9 + 0.1 * sin(uTime * 2.6 + vUv.x * 380.0 + vUv.y * 210.0);",
    "  float cHalo = 0.0;",
    "  vec2 bStep = vec2(3.2 / 1024.0, 3.2 / 512.0);",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x + bStep.x), vUv.y)).b;",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x - bStep.x), vUv.y)).b;",
    "  cHalo += texture2D(uBumpTex, vec2(vUv.x, clamp(vUv.y + bStep.y, 0.0, 1.0))).b;",
    "  cHalo += texture2D(uBumpTex, vec2(vUv.x, clamp(vUv.y - bStep.y, 0.0, 1.0))).b;",
    "  vec2 bStep2 = vec2(6.5 / 1024.0, 6.5 / 512.0);",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x + bStep2.x), clamp(vUv.y + bStep2.y, 0.0, 1.0))).b * 0.65;",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x - bStep2.x), clamp(vUv.y + bStep2.y, 0.0, 1.0))).b * 0.65;",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x + bStep2.x), clamp(vUv.y - bStep2.y, 0.0, 1.0))).b * 0.65;",
    "  cHalo += texture2D(uBumpTex, vec2(fract(vUv.x - bStep2.x), clamp(vUv.y - bStep2.y, 0.0, 1.0))).b * 0.65;",
    "  cHalo = clamp((cHalo / 5.4) - 0.06, 0.0, 1.0);",
    "  float cleanCity = smoothstep(0.14, 0.88, cityMask) * (1.0 - oceanMask * 0.7);",
    "  float isSilver = clamp(smoothstep(0.055, 0.015, length(vUv - vec2(0.611, 0.40))) + smoothstep(0.045, 0.012, length(vUv - vec2(0.644, 0.456))), 0.0, 1.0);",
    "  vec3 coreCol = mix(vec3(1.0, 0.78, 0.32), vec3(0.76, 0.92, 1.0), isSilver);",
    "  vec3 haloCol = mix(vec3(1.0, 0.50, 0.10), vec3(0.45, 0.78, 1.0), isSilver);",
    "  col += haloCol * cHalo * nightFactor * 0.88;",
    "  col += coreCol * cleanCity * nightFactor * twinkle * 0.86;",
    "",
    "  // Inner Rayleigh atmospheric scatter rim",
    "  vec3 atmoDay = vec3(0.32, 0.62, 0.96);",
    "  vec3 atmoDusk = vec3(0.92, 0.56, 0.32);",
    "  vec3 atmoCol = mix(atmoDay, atmoDusk, term * 0.65);",
    "  float rim = pow(1.0 - clamp(dot(normalize(vNormalView), V), 0.0, 1.0), 3.1);",
    "  col = mix(col, atmoCol, rim * (0.18 + 0.5 * max(0.0, rawNdotL + 0.35)));",
    "",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  var CLOUD_VS = [
    "attribute vec3 aPos;",
    "attribute vec2 aUv;",
    "uniform mat4 uProj;",
    "uniform mat4 uModelView;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "varying vec2 vUv;",
    "void main() {",
    "  vec4 pv = uModelView * vec4(aPos, 1.0);",
    "  vPosView = pv.xyz;",
    "  vNormalView = normalize((uModelView * vec4(aPos, 0.0)).xyz);",
    "  vUv = aUv;",
    "  gl_Position = uProj * pv;",
    "}"
  ].join("\n");

  var CLOUD_FS = [
    "precision mediump float;",
    "uniform sampler2D uCloudTex;",
    "uniform vec3 uSunView;",
    "uniform float uCloudOffset;",
    "uniform float uTime;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "varying vec2 vUv;",
    "void main() {",
    "  vec2 uv = vec2(fract(vUv.x + uCloudOffset), vUv.y);",
    "  vec4 c = texture2D(uCloudTex, uv);",
    "  float a = c.a * (0.92 + 0.08 * sin(uTime * 0.8 + vUv.x * 20.0 + vUv.y * 14.0));",
    "  if (a < 0.02) discard;",
    "  vec3 N = normalize(vNormalView);",
    "  vec3 V = normalize(-vPosView);",
    "  float ndotl = dot(N, normalize(uSunView));",
    "  float dayMix = smoothstep(-0.22, 0.25, ndotl);",
    "  float term = exp(-pow((ndotl - 0.0) / 0.16, 2.0));",
    "  vec3 lit = mix(vec3(0.16, 0.19, 0.32), vec3(0.95, 0.96, 1.0), dayMix) + vec3(0.85, 0.48, 0.28) * term * 0.28;",
    "  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);",
    "  vec3 outCol = mix(c.rgb * lit, lit + vec3(0.15, 0.24, 0.38), rim * 0.35);",
    "  gl_FragColor = vec4(outCol, a * (0.28 + 0.56 * dayMix + 0.14 * rim));",
    "}"
  ].join("\n");

  var ATMO_VS = [
    "attribute vec3 aPos;",
    "uniform mat4 uProj;",
    "uniform mat4 uModelView;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "void main() {",
    "  vec4 pv = uModelView * vec4(aPos, 1.0);",
    "  vPosView = pv.xyz;",
    "  vNormalView = normalize((uModelView * vec4(aPos, 0.0)).xyz);",
    "  gl_Position = uProj * pv;",
    "}"
  ].join("\n");

  var ATMO_FS = [
    "precision mediump float;",
    "uniform vec3 uSunView;",
    "varying vec3 vNormalView;",
    "varying vec3 vPosView;",
    "void main() {",
    "  vec3 N = normalize(vNormalView);",
    "  vec3 V = normalize(-vPosView);",
    "  // Back-face halo: dot(N, V) is negative inside, approaches 0 at outer limb",
    "  float rim = clamp(0.66 - dot(-N, V), 0.0, 1.0);",
    "  float glow = pow(rim, 3.8);",
    "  float sunSide = smoothstep(-0.35, 0.65, dot(N, normalize(uSunView)));",
    "  vec3 dayCol = vec3(0.32, 0.68, 1.0);",
    "  vec3 goldCol = vec3(0.95, 0.72, 0.42);",
    "  vec3 col = mix(vec3(0.16, 0.24, 0.52), mix(dayCol, goldCol, 0.22), sunSide);",
    "  gl_FragColor = vec4(col * glow * 1.15, glow * 0.85);",
    "}"
  ].join("\n");

  function compileShader(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  /* ==================== MODULE STATE ==================== */
  var state = {
    mounted: false,
    paused: false,
    mode: "globe", // "globe" | "flat"
    sunMode: "day", // Vibrant sunlit globe on launch; Dusk & Night buttons showcase terminator & glowing amber cities
    epoch: 5,
    lat: 26,
    lon: -64, // Frame Northern Continent + Five Seas + Southern Continent gracefully
    zoom: 1.06,
    velLat: 0,
    velLon: 0,
    selectedId: null,
    renderer: "init",
    // Smooth sun angles
    sunLonOff: SUN_TARGETS.day.lonOff,
    sunLat: SUN_TARGETS.day.lat,
    // Flat atlas pan/zoom
    flatZoom: 1.0,
    flatTx: 0,
    flatTy: 0,
    // Fly-to tween
    fly: null,
    time: 0
  };

  var dom = {};
  var callbacks = {};
  var glCtx = null;
  var c2dCtx = null;
  var pinEls = {};
  var rafId = 0;
  var lastTs = 0;
  var textures = {
    day: null,
    bump: null,
    clouds: null,
    loadedCount: 0,
    dayReady: false,
    bumpReady: false,
    cloudsReady: false,
    dayBuf: null,
    bumpBuf: null,
    cloudBuf: null
  };

  var activePointers = new Map();
  var dragInfo = null;
  var pinchStartDist = 0;
  var pinchStartZoom = 1;
  var sheetDrag = null;
  var lastDragSuppressUntil = 0;
  var visibilityBound = false;

  /* ==================== TEXTURE LOADING ==================== */
  function loadTextures(onAnyLoaded) {
    function loadOne(key, src) {
      var img = new Image();
      img.decoding = "async";
      img.onload = function () {
        textures[key] = img;
        textures[key + "Ready"] = true;
        textures.loadedCount++;
        // Also extract pixel buffers lazily if Canvas 2D fallback is used
        if (state.renderer === "canvas2d") {
          extractImageBuffer(key, img);
        }
        if (glCtx && !glCtx.lost) {
          uploadGLTexture(key, img);
        }
        if (textures.dayReady && dom.loading) {
          dom.loading.classList.add("is-done");
        }
        if (onAnyLoaded) onAnyLoaded(key, img);
      };
      img.onerror = function () {
        if (dom.loading) dom.loading.classList.add("is-done");
      };
      img.src = src;
    }
    loadOne("day", "img/globe_day.jpg");
    loadOne("bump", "img/globe_bump.jpg");
    loadOne("clouds", "img/globe_clouds.png");
  }

  function extractImageBuffer(key, img) {
    try {
      var w = key === "day" ? 512 : 256;
      var h = key === "day" ? 256 : 128;
      var off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      var octx = off.getContext("2d");
      octx.drawImage(img, 0, 0, w, h);
      textures[key + "Buf"] = { w: w, h: h, data: octx.getImageData(0, 0, w, h).data };
    } catch (e) {
      textures[key + "Buf"] = null;
    }
  }

  function isPowerOfTwo(v) {
    return (v & (v - 1)) === 0 && v > 0;
  }

  function uploadGLTexture(key, img) {
    var gl = glCtx && glCtx.gl;
    if (!gl) return;
    var tex = glCtx.tex[key];
    if (!tex) return;
    var w = img.naturalWidth || img.width || 0;
    var h = img.naturalHeight || img.height || 0;
    var pot = isPowerOfTwo(w) && isPowerOfTwo(h);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /* ==================== WEBGL SETUP ==================== */
  function initWebGL(canvas) {
    var opts = { alpha: true, antialias: true, depth: true, powerPreference: "high-performance" };
    var gl = null;
    try {
      gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
    } catch (e) {
      gl = null;
    }
    if (!gl) return null;

    var pPlanet = createProgram(gl, PLANET_VS, PLANET_FS);
    var pCloud = createProgram(gl, CLOUD_VS, CLOUD_FS);
    var pAtmo = createProgram(gl, ATMO_VS, ATMO_FS);
    var pStar = createProgram(gl, STAR_VS, STAR_FS);
    var pMoon = createProgram(gl, MOON_VS, MOON_FS);
    if (!pPlanet || !pCloud || !pAtmo || !pStar || !pMoon) return null;

    function makeBuf(target, data) {
      var b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    }

    var sphere = makeSphereGeometry(48, 64, 1.0);
    var cloudGeo = makeSphereGeometry(32, 48, 1.016);
    var atmoGeo = makeSphereGeometry(28, 36, 1.155);

    var spherePos = makeBuf(gl.ARRAY_BUFFER, sphere.positions);
    var sphereUv = makeBuf(gl.ARRAY_BUFFER, sphere.uvs);
    var sphereIdx = makeBuf(gl.ELEMENT_ARRAY_BUFFER, sphere.indices);

    var cloudPos = makeBuf(gl.ARRAY_BUFFER, cloudGeo.positions);
    var cloudUv = makeBuf(gl.ARRAY_BUFFER, cloudGeo.uvs);
    var cloudIdx = makeBuf(gl.ELEMENT_ARRAY_BUFFER, cloudGeo.indices);

    var atmoPos = makeBuf(gl.ARRAY_BUFFER, atmoGeo.positions);
    var atmoIdx = makeBuf(gl.ELEMENT_ARRAY_BUFFER, atmoGeo.indices);

    // Starfield (280 stars)
    var starCount = 280;
    var starData = new Float32Array(starCount * 4);
    for (var i = 0; i < starCount; i++) {
      var h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      var h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      var h3 = Math.sin(i * 419.2 + 371.9) * 43758.5453;
      var h4 = Math.sin(i * 631.7 + 129.1) * 43758.5453;
      starData[i * 4 + 0] = (h1 - Math.floor(h1)) * 2 - 1;
      starData[i * 4 + 1] = (h2 - Math.floor(h2)) * 2 - 1;
      starData[i * 4 + 2] = 1.2 + (h3 - Math.floor(h3)) * 2.2;
      starData[i * 4 + 3] = h4 - Math.floor(h4);
    }
    var starBuf = makeBuf(gl.ARRAY_BUFFER, starData);

    // Crimson moon quad
    var quadBuf = makeBuf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    function makePlaceholderTex(r, g, b, a) {
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, a]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }

    var ctxObj = {
      gl: gl,
      lost: false,
      pPlanet: pPlanet,
      pCloud: pCloud,
      pAtmo: pAtmo,
      pStar: pStar,
      pMoon: pMoon,
      sphere: { pos: spherePos, uv: sphereUv, idx: sphereIdx, count: sphere.indices.length },
      cloud: { pos: cloudPos, uv: cloudUv, idx: cloudIdx, count: cloudGeo.indices.length },
      atmo: { pos: atmoPos, idx: atmoIdx, count: atmoGeo.indices.length },
      stars: { buf: starBuf, count: starCount },
      quad: quadBuf,
      tex: {
        day: makePlaceholderTex(12, 34, 62, 255),
        bump: makePlaceholderTex(120, 180, 0, 255),
        clouds: makePlaceholderTex(255, 255, 255, 0)
      },
      loc: {
        planet: {
          aPos: gl.getAttribLocation(pPlanet, "aPos"),
          aUv: gl.getAttribLocation(pPlanet, "aUv"),
          uProj: gl.getUniformLocation(pPlanet, "uProj"),
          uModelView: gl.getUniformLocation(pPlanet, "uModelView"),
          uDayTex: gl.getUniformLocation(pPlanet, "uDayTex"),
          uBumpTex: gl.getUniformLocation(pPlanet, "uBumpTex"),
          uSunView: gl.getUniformLocation(pPlanet, "uSunView"),
          uTime: gl.getUniformLocation(pPlanet, "uTime"),
          uTexReady: gl.getUniformLocation(pPlanet, "uTexReady")
        },
        cloud: {
          aPos: gl.getAttribLocation(pCloud, "aPos"),
          aUv: gl.getAttribLocation(pCloud, "aUv"),
          uProj: gl.getUniformLocation(pCloud, "uProj"),
          uModelView: gl.getUniformLocation(pCloud, "uModelView"),
          uCloudTex: gl.getUniformLocation(pCloud, "uCloudTex"),
          uSunView: gl.getUniformLocation(pCloud, "uSunView"),
          uCloudOffset: gl.getUniformLocation(pCloud, "uCloudOffset"),
          uTime: gl.getUniformLocation(pCloud, "uTime")
        },
        atmo: {
          aPos: gl.getAttribLocation(pAtmo, "aPos"),
          uProj: gl.getUniformLocation(pAtmo, "uProj"),
          uModelView: gl.getUniformLocation(pAtmo, "uModelView"),
          uSunView: gl.getUniformLocation(pAtmo, "uSunView")
        },
        star: {
          aPos: gl.getAttribLocation(pStar, "aPos"),
          aSize: gl.getAttribLocation(pStar, "aSize"),
          aSeed: gl.getAttribLocation(pStar, "aSeed"),
          uTime: gl.getUniformLocation(pStar, "uTime"),
          uShift: gl.getUniformLocation(pStar, "uShift")
        },
        moon: {
          aQuad: gl.getAttribLocation(pMoon, "aQuad"),
          uCenter: gl.getUniformLocation(pMoon, "uCenter"),
          uScale: gl.getUniformLocation(pMoon, "uScale"),
          uTime: gl.getUniformLocation(pMoon, "uTime"),
          uNightMix: gl.getUniformLocation(pMoon, "uNightMix")
        }
      }
    };

    canvas.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      ctxObj.lost = true;
      switchToCanvas2D();
    }, false);

    return ctxObj;
  }

  /* ==================== CANVAS 2D FALLBACK ==================== */
  function switchToCanvas2D() {
    if (!dom.canvas) return;
    state.renderer = "canvas2d";
    if (dom.rendererTag) dom.rendererTag.textContent = "Canvas 2D";
    var c = dom.canvas2d;
    if (!c) return;
    c.style.display = "block";
    if (dom.canvas) dom.canvas.style.display = "none";
    c2dCtx = {
      canvas: c,
      ctx: c.getContext("2d"),
      sphereSize: 280,
      off: document.createElement("canvas"),
      stars: []
    };
    c2dCtx.off.width = c2dCtx.sphereSize;
    c2dCtx.off.height = c2dCtx.sphereSize;
    c2dCtx.octx = c2dCtx.off.getContext("2d");
    c2dCtx.imgData = c2dCtx.octx.createImageData(c2dCtx.sphereSize, c2dCtx.sphereSize);
    for (var i = 0; i < 160; i++) {
      c2dCtx.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.4,
        a: 0.3 + Math.random() * 0.65,
        s: Math.random() * 6.28
      });
    }
    if (textures.day) extractImageBuffer("day", textures.day);
    if (textures.bump) extractImageBuffer("bump", textures.bump);
    if (textures.clouds) extractImageBuffer("clouds", textures.clouds);
  }

  function renderCanvas2D(w, h) {
    if (!c2dCtx) return;
    var ctx = c2dCtx.ctx;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c2dCtx.canvas.width !== Math.round(w * dpr) || c2dCtx.canvas.height !== Math.round(h * dpr)) {
      c2dCtx.canvas.width = Math.round(w * dpr);
      c2dCtx.canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Space backdrop gradient
    var bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, "#12132a");
    bg.addColorStop(0.58, "#080612");
    bg.addColorStop(1, "#030207");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    var sxOff = -state.lon / 360 * 0.4;
    var syOff = state.lat / 180 * 0.25;
    for (var i = 0; i < c2dCtx.stars.length; i++) {
      var st = c2dCtx.stars[i];
      var sx = (((st.x + sxOff) % 1) + 1) % 1 * w;
      var sy = (((st.y + syOff) % 1) + 1) % 1 * h;
      var al = st.a * (0.65 + 0.35 * Math.sin(state.time * 1.8 + st.s));
      ctx.fillStyle = "rgba(245,238,225," + al.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson Moon behind upper right horizon (radial gradient glow)
    var moonX = w * 0.79;
    var moonY = h * 0.24;
    var moonGrad = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 44);
    moonGrad.addColorStop(0, "rgba(240,104,108,0.92)");
    moonGrad.addColorStop(0.28, "rgba(182,42,54,0.85)");
    moonGrad.addColorStop(0.52, "rgba(150,30,44,0.28)");
    moonGrad.addColorStop(1, "rgba(150,30,44,0)");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
    ctx.fill();

    // Exact sphere pixel radius matching perspective projection
    var cam = getCameraParams(w, h, state.zoom);
    var rNdc = 1 / (Math.sqrt(Math.max(0.01, cam.camDist * cam.camDist - 1)) * cam.tanHalfX);
    var radPx = rNdc * (w * 0.5);
    var cx = w * 0.5;
    var cy = h * 0.5;

    // Atmosphere halo
    var atmo = ctx.createRadialGradient(cx, cy, radPx * 0.88, cx, cy, radPx * 1.22);
    atmo.addColorStop(0, "rgba(88,162,255,0.42)");
    atmo.addColorStop(0.55, "rgba(62,126,232,0.2)");
    atmo.addColorStop(1, "rgba(20,40,90,0)");
    ctx.fillStyle = atmo;
    ctx.beginPath();
    ctx.arc(cx, cy, radPx * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // Render orthographic sphere pixels into offscreen buffer
    var sz = c2dCtx.sphereSize;
    var out = c2dCtx.imgData.data;
    var dayBuf = textures.dayBuf;
    var bumpBuf = textures.bumpBuf;
    var cloudBuf = textures.cloudBuf;
    var clo = Math.cos(state.lon * DEG), slo = Math.sin(state.lon * DEG);
    var cla = Math.cos(state.lat * DEG), sla = Math.sin(state.lat * DEG);
    var sunVec = worldToView(latLonToVec3(state.sunLat, wrapLon(state.lon + state.sunLonOff)), state.lat, state.lon);
    var cloudShift = 0.0018 * Math.sin(state.time * 0.25);
    var half = sz * 0.5;
    var invHalf = 1 / (half - 1);

    for (var py = 0; py < sz; py++) {
      var ny = -(py - half) * invHalf;
      var ny2 = ny * ny;
      for (var px = 0; px < sz; px++) {
        var nx = (px - half) * invHalf;
        var r2 = nx * nx + ny2;
        var idx = (py * sz + px) * 4;
        if (r2 > 1.0) {
          out[idx + 3] = 0;
          continue;
        }
        var nz = Math.sqrt(1 - r2);
        // Undo view rotation X(-camLat), then Y(+camLon)
        var y1 = ny * cla + nz * sla;
        var z1 = -ny * sla + nz * cla;
        var wx = nx * clo + z1 * slo;
        var wy = y1;
        var wz = -nx * slo + z1 * clo;
        var lat = Math.asin(clamp(wy, -1, 1));
        var lon = Math.atan2(wx, wz);
        var u = (lon * RAD + 180) / 360;
        var v = (90 - lat * RAD) / 180;

        var dr = 16, dg = 42, db = 74;
        if (dayBuf) {
          var dx = ((Math.floor(u * dayBuf.w) % dayBuf.w) + dayBuf.w) % dayBuf.w;
          var dy = clamp(Math.floor(v * dayBuf.h), 0, dayBuf.h - 1);
          var di = (dy * dayBuf.w + dx) * 4;
          dr = dayBuf.data[di];
          dg = dayBuf.data[di + 1];
          db = dayBuf.data[di + 2];
        }
        var ndotl = nx * sunVec[0] + ny * sunVec[1] + nz * sunVec[2];
        var dayMix = clamp((ndotl + 0.16) / 0.38, 0, 1);
        var term = Math.exp(-Math.pow((ndotl - 0.01) / 0.14, 2));
        var lit = 0.14 + 0.94 * clamp(ndotl * 1.1 + 0.08, 0, 1);
        var cr = dr * (0.14 * (1 - dayMix) + lit * dayMix) + term * 90;
        var cg = dg * (0.16 * (1 - dayMix) + lit * dayMix) + term * 42;
        var cb = db * (0.28 * (1 - dayMix) + lit * dayMix) + term * 18;

        if (bumpBuf && ndotl < 0.1) {
          var bx = ((Math.floor(u * bumpBuf.w) % bumpBuf.w) + bumpBuf.w) % bumpBuf.w;
          var by = clamp(Math.floor(v * bumpBuf.h), 0, bumpBuf.h - 1);
          var bIdx = (by * bumpBuf.w + bx) * 4;
          var oceanG = bumpBuf.data[bIdx + 1] / 255;
          var city = bumpBuf.data[bIdx + 2] / 255;
          var cleanCity = clamp((city - 0.16) / 0.76, 0, 1) * (oceanG > 0.5 ? 0.15 : 1.0);
          var nf = clamp((0.1 - ndotl) / 0.3, 0, 1);
          var glow = Math.pow(cleanCity, 1.15) * nf * 290;
          cr += glow;
          cg += glow * 0.74;
          cb += glow * 0.34;
        }
        if (cloudBuf) {
          var cu = ((u + cloudShift) % 1 + 1) % 1;
          var cxp = Math.floor(cu * cloudBuf.w) % cloudBuf.w;
          var cyp = clamp(Math.floor(v * cloudBuf.h), 0, cloudBuf.h - 1);
          var ca2 = cloudBuf.data[(cyp * cloudBuf.w + cxp) * 4 + 3] / 255;
          var clMix = ca2 * (0.25 + 0.55 * dayMix);
          var clTone = 75 + 170 * dayMix;
          cr = cr * (1 - clMix) + clTone * clMix;
          cg = cg * (1 - clMix) + (clTone + 4) * clMix;
          cb = cb * (1 - clMix) + (clTone + 10) * clMix;
        }
        var rim = Math.pow(1 - nz, 3);
        cr += 68 * rim * (0.2 + 0.5 * dayMix);
        cg += 145 * rim * (0.2 + 0.5 * dayMix);
        cb += 235 * rim * (0.2 + 0.5 * dayMix);

        out[idx] = clamp(cr, 0, 255);
        out[idx + 1] = clamp(cg, 0, 255);
        out[idx + 2] = clamp(cb, 0, 255);
        out[idx + 3] = 255;
      }
    }
    c2dCtx.octx.putImageData(c2dCtx.imgData, 0, 0);
    ctx.drawImage(c2dCtx.off, cx - radPx, cy - radPx, radPx * 2, radPx * 2);
  }

  /* ==================== WEBGL RENDER FRAME ==================== */
  function renderWebGL(w, h) {
    var gl = glCtx.gl;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = Math.round(w * dpr);
    var ph = Math.round(h * dpr);
    if (dom.canvas.width !== pw || dom.canvas.height !== ph) {
      dom.canvas.width = pw;
      dom.canvas.height = ph;
    }
    gl.viewport(0, 0, pw, ph);
    gl.clearColor(0.02, 0.015, 0.04, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Deep-space starfield
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(glCtx.pStar);
    gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.stars.buf);
    var ls = glCtx.loc.star;
    gl.enableVertexAttribArray(ls.aPos);
    gl.vertexAttribPointer(ls.aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(ls.aSize);
    gl.vertexAttribPointer(ls.aSize, 1, gl.FLOAT, false, 16, 8);
    gl.enableVertexAttribArray(ls.aSeed);
    gl.vertexAttribPointer(ls.aSeed, 1, gl.FLOAT, false, 16, 12);
    gl.uniform1f(ls.uTime, state.time);
    gl.uniform2f(ls.uShift, -state.lon / 360 * 0.45, state.lat / 180 * 0.25);
    gl.drawArrays(gl.POINTS, 0, glCtx.stars.count);
    gl.disableVertexAttribArray(ls.aPos);
    gl.disableVertexAttribArray(ls.aSize);
    gl.disableVertexAttribArray(ls.aSeed);

    // 2. Crimson Moon orb hovering behind the upper-right planetary limb
    gl.useProgram(glCtx.pMoon);
    gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.quad);
    var lm = glCtx.loc.moon;
    gl.enableVertexAttribArray(lm.aQuad);
    gl.vertexAttribPointer(lm.aQuad, 2, gl.FLOAT, false, 0, 0);
    var moonScale = Math.min(w, h) * 0.145;
    var aspect = w / Math.max(1, h);
    gl.uniform2f(lm.uCenter, aspect < 1 ? 0.62 : 0.48, aspect < 1 ? 0.48 : 0.56);
    gl.uniform2f(lm.uScale, (moonScale / (w * 0.5)), (moonScale / (h * 0.5)));
    gl.uniform1f(lm.uTime, state.time);
    gl.uniform1f(lm.uNightMix, state.sunMode === "night" ? 1.0 : (state.sunMode === "dusk" ? 0.65 : 0.25));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(lm.aQuad);

    // Compute camera & sun direction in view space
    var cam = getCameraParams(w, h, state.zoom);
    var proj = makePerspective(cam.tanHalfX, cam.tanHalfY, 0.1, 20.0);
    var mv = makeGlobeModelView(state.lat, state.lon, cam.camDist, 0);
    var sunWorld = latLonToVec3(state.sunLat, wrapLon(state.lon + state.sunLonOff));
    var sunView = worldToView(sunWorld, state.lat, state.lon);

    // 3. Planet Sphere
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.disable(gl.BLEND);
    gl.useProgram(glCtx.pPlanet);
    var lp = glCtx.loc.planet;
    gl.uniformMatrix4fv(lp.uProj, false, proj);
    gl.uniformMatrix4fv(lp.uModelView, false, mv);
    gl.uniform3f(lp.uSunView, sunView[0], sunView[1], sunView[2]);
    gl.uniform1f(lp.uTime, state.time);
    gl.uniform1f(lp.uTexReady, textures.dayReady ? 1.0 : 0.0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glCtx.tex.day);
    gl.uniform1i(lp.uDayTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, glCtx.tex.bump);
    gl.uniform1i(lp.uBumpTex, 1);

    gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.sphere.pos);
    gl.enableVertexAttribArray(lp.aPos);
    gl.vertexAttribPointer(lp.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.sphere.uv);
    gl.enableVertexAttribArray(lp.aUv);
    gl.vertexAttribPointer(lp.aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glCtx.sphere.idx);
    gl.drawElements(gl.TRIANGLES, glCtx.sphere.count, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(lp.aPos);
    gl.disableVertexAttribArray(lp.aUv);

    // 4. Drifting Cloud / Gray Fog Shell
    if (textures.cloudsReady) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(glCtx.pCloud);
      var lc = glCtx.loc.cloud;
      gl.uniformMatrix4fv(lc.uProj, false, proj);
      gl.uniformMatrix4fv(lc.uModelView, false, mv);
      gl.uniform3f(lc.uSunView, sunView[0], sunView[1], sunView[2]);
      gl.uniform1f(lc.uCloudOffset, 0.0018 * Math.sin(state.time * 0.25));
      gl.uniform1f(lc.uTime, state.time);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glCtx.tex.clouds);
      gl.uniform1i(lc.uCloudTex, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.cloud.pos);
      gl.enableVertexAttribArray(lc.aPos);
      gl.vertexAttribPointer(lc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.cloud.uv);
      gl.enableVertexAttribArray(lc.aUv);
      gl.vertexAttribPointer(lc.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glCtx.cloud.idx);
      gl.drawElements(gl.TRIANGLES, glCtx.cloud.count, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(lc.aPos);
      gl.disableVertexAttribArray(lc.aUv);
      gl.depthMask(true);
    }

    // 5. Outer Atmospheric Rayleigh Limb Halo (back-face additive)
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.cullFace(gl.FRONT);
    gl.depthMask(false);
    gl.useProgram(glCtx.pAtmo);
    var la = glCtx.loc.atmo;
    gl.uniformMatrix4fv(la.uProj, false, proj);
    gl.uniformMatrix4fv(la.uModelView, false, mv);
    gl.uniform3f(la.uSunView, sunView[0], sunView[1], sunView[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.atmo.pos);
    gl.enableVertexAttribArray(la.aPos);
    gl.vertexAttribPointer(la.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glCtx.atmo.idx);
    gl.drawElements(gl.TRIANGLES, glCtx.atmo.count, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(la.aPos);
    gl.depthMask(true);
    gl.cullFace(gl.BACK);
    gl.disable(gl.BLEND);
  }

  /* ==================== FLAT ATLAS LAYOUT ==================== */
  function getFlatMetrics(w, h) {
    var baseW = Math.max(w, h * 1.45);
    var baseH = baseW * 0.5;
    if (baseH < h * 0.72) {
      baseH = h * 0.72;
      baseW = baseH * 2;
    }
    return { baseW: baseW, baseH: baseH };
  }

  function clampFlatPan(w, h) {
    var m = getFlatMetrics(w, h);
    var mapW = m.baseW * state.flatZoom;
    var mapH = m.baseH * state.flatZoom;
    var minX = Math.min(0, w - mapW);
    var maxX = mapW < w ? (w - mapW) * 0.5 : 0;
    var minY = Math.min((h - mapH) * 0.5, h - mapH - 60);
    var maxY = mapH < h ? (h - mapH) * 0.5 : 60;
    state.flatTx = clamp(state.flatTx, minX, maxX);
    state.flatTy = clamp(state.flatTy, minY, maxY);
    if (dom.flatInner) {
      dom.flatInner.style.width = m.baseW.toFixed(1) + "px";
      dom.flatInner.style.height = m.baseH.toFixed(1) + "px";
      dom.flatInner.style.transform = "translate3d(" + state.flatTx.toFixed(1) + "px," + state.flatTy.toFixed(1) + "px,0) scale(" + state.flatZoom.toFixed(4) + ")";
    }
    return { baseW: m.baseW, baseH: m.baseH };
  }

  function centerFlatOnLatLon(lat, lon, targetZoom) {
    if (!dom.stage) return;
    var w = dom.stage.clientWidth || 412;
    var h = dom.stage.clientHeight || 720;
    state.flatZoom = clamp(targetZoom || state.flatZoom, 1.0, 4.0);
    var m = getFlatMetrics(w, h);
    var u = (lon + 180) / 360;
    var v = (90 - lat) / 180;
    state.flatTx = w * 0.5 - u * m.baseW * state.flatZoom;
    state.flatTy = h * 0.5 - v * m.baseH * state.flatZoom;
    clampFlatPan(w, h);
  }

  /* ==================== PIN PROJECTION & DECLUTTERING ==================== */
  function updatePins(w, h) {
    var locs = (window.LOTM_GLOBE_DATA && window.LOTM_GLOBE_DATA.LOCATIONS) || [];
    var isFlat = state.mode === "flat";
    var cam = isFlat ? null : getCameraParams(w, h, state.zoom);
    var flatM = isFlat ? clampFlatPan(w, h) : null;
    var horizonZ = cam ? (1.0 / cam.camDist + 0.04) : -1;
    var effectiveZoom = isFlat ? state.flatZoom : state.zoom;

    var projected = [];
    for (var i = 0; i < locs.length; i++) {
      var loc = locs[i];
      var el = pinEls[loc.id];
      if (!el) continue;
      var sx, sy, visible = false, depth = 0;
      if (isFlat) {
        var u = (loc.lon + 180) / 360;
        var v = (90 - loc.lat) / 180;
        sx = state.flatTx + u * flatM.baseW * state.flatZoom;
        sy = state.flatTy + v * flatM.baseH * state.flatZoom;
        visible = sx >= -40 && sx <= w + 40 && sy >= -40 && sy <= h + 40;
        depth = 1;
      } else {
        var vec = latLonToVec3(loc.lat, loc.lon);
        var pv = worldToView(vec, state.lat, state.lon);
        depth = pv[2];
        if (pv[2] > horizonZ) {
          var zCam = cam.camDist - pv[2];
          var ndcX = pv[0] / (zCam * cam.tanHalfX);
          var ndcY = pv[1] / (zCam * cam.tanHalfY);
          sx = (ndcX * 0.5 + 0.5) * w;
          sy = (0.5 - ndcY * 0.5) * h;
          visible = sx >= -30 && sx <= w + 30 && sy >= -30 && sy <= h + 30;
        }
      }
      var isSel = state.selectedId === loc.id;
      var minZoomForPin = loc.priority === 1 ? 1.0 : (loc.priority === 2 ? 1.32 : 1.78);
      if (!isSel && !isFlat && effectiveZoom < minZoomForPin) {
        visible = false;
      }
      if (!visible) {
        el.classList.add("is-hidden");
        el.style.transform = "translate3d(-9999px,-9999px,0)";
        continue;
      }
      projected.push({ loc: loc, el: el, sx: sx, sy: sy, depth: depth, isSel: isSel });
    }

    // Sort highest priority first so collision boxes preserve major capitals & selected pin
    projected.sort(function (a, b) {
      if (a.isSel !== b.isSel) return a.isSel ? -1 : 1;
      if (a.loc.priority !== b.loc.priority) return a.loc.priority - b.loc.priority;
      return b.depth - a.depth;
    });

    // Reserve dot hitboxes first so NO label ever paints across a neighboring dot!
    var dotBoxes = [];
    for (var dIdx = 0; dIdx < projected.length; dIdx++) {
      var dp = projected[dIdx];
      dotBoxes.push({ x: dp.sx - 10, y: dp.sy - 10, w: 20, h: 20, id: dp.loc.id });
    }

    var labelBoxes = [];
    var useShort = effectiveZoom < 1.85;
    for (var k = 0; k < projected.length; k++) {
      var item = projected[k];
      var pEl = item.el;
      pEl.classList.remove("is-hidden");
      pEl.classList.toggle("is-selected", item.isSel);
      var lblSpan = pEl.querySelector(".globe-pin-label");
      var displayName = useShort
        ? (SHORT_LABELS[item.loc.id] || item.loc.name.split(" \u00B7 ")[0])
        : item.loc.name.split(" \u00B7 ")[0];
      if (lblSpan && lblSpan.textContent !== displayName) {
        lblSpan.textContent = displayName;
      }

      var showLabel = item.isSel ||
        (isFlat ? (item.loc.priority === 1 || (item.loc.priority === 2 && state.flatZoom >= 1.25) || state.flatZoom >= 1.85) :
          (item.loc.priority === 1 || (item.loc.priority === 2 && state.zoom >= 1.5) || (item.loc.priority === 3 && state.zoom >= 2.1)));

      if (showLabel) {
        var estW = Math.min(130, displayName.length * 6.4 + 18);
        var bx = item.sx - estW * 0.5;
        var by = item.sy + 14;
        var bw = estW;
        var bh = 22;
        var collides = false;
        if (!item.isSel) {
          for (var bIdx = 0; bIdx < labelBoxes.length; bIdx++) {
            var ob = labelBoxes[bIdx];
            if (bx < ob.x + ob.w + 4 && bx + bw + 4 > ob.x && by < ob.y + ob.h + 4 && by + bh + 4 > ob.y) {
              collides = true;
              break;
            }
          }
          if (!collides) {
            for (var dbIdx = 0; dbIdx < dotBoxes.length; dbIdx++) {
              var db = dotBoxes[dbIdx];
              if (db.id === item.loc.id) continue;
              if (bx < db.x + db.w && bx + bw > db.x && by < db.y + db.h && by + bh > db.y) {
                collides = true;
                break;
              }
            }
          }
        }
        if (collides) {
          showLabel = false;
        } else {
          labelBoxes.push({ x: bx, y: by, w: bw, h: bh });
        }
      }
      pEl.classList.toggle("is-label-hidden", !showLabel);
      pEl.style.zIndex = item.isSel ? "20" : String(Math.round(5 + item.depth * 10));
      pEl.style.transform = "translate3d(" + item.sx.toFixed(1) + "px," + item.sy.toFixed(1) + "px,0) translate(-50%,-14px)";
    }

    if (dom.coords) {
      var zLbl = isFlat ? state.flatZoom.toFixed(1) + "\u00D7" : state.zoom.toFixed(1) + "\u00D7";
      dom.coords.textContent = fmtCoord(state.lat, state.lon) + "  \u00B7  " + zLbl;
    }
  }

  /* ==================== EPOCH OVERLAY ==================== */
  function updateEpochUI() {
    var data = window.LOTM_GLOBE_DATA || {};
    var epMap = data.EPOCH_TERRITORIES || {};
    var info = epMap[state.epoch] || epMap[5] || { epoch: state.epoch, roman: EPOCH_ROMANS[state.epoch] || "V", label: "Fifth Epoch", era: "", color: "#d9b263", caption: "" };

    if (dom.epochBtns) {
      for (var i = 0; i < dom.epochBtns.length; i++) {
        var b = dom.epochBtns[i];
        b.classList.toggle("is-active", Number(b.getAttribute("data-epoch")) === state.epoch);
      }
    }
    if (dom.epochBanner) {
      dom.epochBanner.style.setProperty("--ep-color", info.color || "#d9b263");
      if (dom.epochTitle) dom.epochTitle.textContent = info.roman + " \u00B7 " + info.label;
      if (dom.epochEra) dom.epochEra.textContent = info.era || "";
      if (dom.epochCaption) dom.epochCaption.textContent = info.caption || "";
    }

    // Update subtle epoch sub-labels on pins
    var locs = data.LOCATIONS || [];
    for (var j = 0; j < locs.length; j++) {
      var loc = locs[j];
      var el = pinEls[loc.id];
      if (!el) continue;
      var sub = el.querySelector(".globe-pin-sub");
      if (sub) {
        var isHub = loc.priority === 1 && (state.epoch === 5 || state.epoch === 4 || (state.epoch === 3 && (loc.id === "chernobyl" || loc.id === "giant-kings-court" || loc.id === "city-of-silver" || loc.id === "city-of-the-moon")) || (state.epoch === 2 && (loc.id === "giant-kings-court" || loc.id === "sonia-island" || loc.id === "hornacis-peak")) || (state.epoch === 1 && (loc.id === "western-continent" || loc.id === "chernobyl")));
        el.classList.toggle("is-epoch-hub", isHub);
        var eText = (loc.epochs && loc.epochs[state.epoch]) || "";
        sub.textContent = state.epoch <= 4 && eText ? ("Epoch " + (EPOCH_ROMANS[state.epoch] || state.epoch)) : "";
      }
    }

    // If dossier sheet is open, highlight the active epoch row
    if (dom.sheet && dom.sheet.classList.contains("is-open") && state.selectedId) {
      var rows = dom.sheet.querySelectorAll(".globe-epoch-row");
      for (var r = 0; r < rows.length; r++) {
        rows[r].classList.toggle("is-current", Number(rows[r].getAttribute("data-ep")) === state.epoch);
      }
    }
  }

  /* ==================== LOCATION DOSSIER SHEET ==================== */
  function findLocation(locId) {
    var locs = (window.LOTM_GLOBE_DATA && window.LOTM_GLOBE_DATA.LOCATIONS) || [];
    for (var i = 0; i < locs.length; i++) {
      if (locs[i].id === locId) return locs[i];
    }
    return null;
  }

  function openLocationSheet(locId) {
    var loc = findLocation(locId);
    if (!loc || !dom.sheet) return;
    state.selectedId = loc.id;
    dom.sheet.setAttribute("data-loc-id", loc.id);

    var epRows = [1, 2, 3, 4, 5].map(function (ep) {
      var txt = (loc.epochs && loc.epochs[ep]) || "No chronicle recorded for this era.";
      return '<div class="globe-epoch-row' + (ep === state.epoch ? ' is-current' : '') + '" data-ep="' + ep + '">' +
        '<div class="globe-epoch-num">' + EPOCH_ROMANS[ep] + '</div>' +
        '<div class="globe-epoch-text">' + escHtml(txt) + '</div>' +
        '</div>';
    }).join("");

    var pwChips = (loc.pathwayIds || []).map(function (pid) {
      return '<button type="button" class="globe-link-chip" data-pw-id="' + escHtml(pid) + '">' +
        '<span>&#10023;</span>' + escHtml(getPathwayName(pid)) +
        '</button>';
    }).join("");

    var lmChips = (loc.landmarks || []).map(function (lm) {
      return '<span class="globe-link-chip is-landmark">' + escHtml(lm) + '</span>';
    }).join("");

    var chChips = (loc.notableChars || []).map(function (ch) {
      return '<button type="button" class="globe-link-chip is-char" data-char-name="' + escHtml(ch) + '">' +
        escHtml(ch) + ' &rsaquo;' +
        '</button>';
    }).join("");

    dom.sheetInner.innerHTML =
      '<div class="globe-sheet-head">' +
        '<div>' +
          '<div class="globe-sheet-badges">' +
            '<span class="globe-cat-badge" data-cat="' + escHtml(loc.category) + '">' + escHtml(CAT_LABELS[loc.category] || loc.category) + '</span>' +
            '<span class="globe-sheet-coords">' + escHtml(fmtCoord(loc.lat, loc.lon)) + '</span>' +
          '</div>' +
          '<h3 class="globe-sheet-title">' + escHtml(loc.name) + '</h3>' +
          '<div class="globe-sheet-region">' + escHtml(loc.region) + '</div>' +
        '</div>' +
        '<button type="button" class="globe-sheet-close" id="globe-sheet-close-btn" aria-label="Close location dossier">&times;</button>' +
      '</div>' +
      '<div class="globe-sheet-body">' +
        '<p class="globe-sheet-summary">' + escHtml(loc.summary) + '</p>' +
        '<div class="globe-meta-grid">' +
          '<div class="globe-meta-card"><div class="globe-meta-lbl">Controlling Power</div><div class="globe-meta-val">' + escHtml(loc.faction) + '</div></div>' +
          '<div class="globe-meta-card"><div class="globe-meta-lbl">Backing Deity</div><div class="globe-meta-val">' + escHtml(loc.deity) + '</div></div>' +
        '</div>' +
        '<div><h4 class="globe-sec-title">Epoch Chronicle (I&ndash;V)</h4><div class="globe-epoch-hist">' + epRows + '</div></div>' +
        (pwChips ? '<div><h4 class="globe-sec-title">Associated Pathways</h4><div class="globe-chip-row">' + pwChips + '</div></div>' : '') +
        (lmChips ? '<div><h4 class="globe-sec-title">Key Landmarks</h4><div class="globe-chip-row">' + lmChips + '</div></div>' : '') +
        (chChips ? '<div><h4 class="globe-sec-title">Notable Figures</h4><div class="globe-chip-row">' + chChips + '</div></div>' : '') +
      '</div>' +
      '<div class="globe-sheet-foot">' +
        '<button type="button" class="globe-foot-btn" id="globe-sheet-flyaway-btn">Fly Away</button>' +
        '<button type="button" class="globe-foot-btn is-ghost" id="globe-sheet-done-btn">Close</button>' +
      '</div>';

    dom.sheet.style.transform = "";
    dom.sheet.classList.add("is-open");

    // Wire actions inside sheet
    var closeBtn = dom.sheet.querySelector("#globe-sheet-close-btn");
    var doneBtn = dom.sheet.querySelector("#globe-sheet-done-btn");
    var flyAwayBtn = dom.sheet.querySelector("#globe-sheet-flyaway-btn");
    if (closeBtn) closeBtn.onclick = closeLocationSheet;
    if (doneBtn) doneBtn.onclick = closeLocationSheet;
    if (flyAwayBtn) flyAwayBtn.onclick = function () {
      closeLocationSheet();
      resetView();
    };

    var pBtns = dom.sheet.querySelectorAll("[data-pw-id]");
    for (var i = 0; i < pBtns.length; i++) {
      pBtns[i].addEventListener("click", function () {
        var pid = this.getAttribute("data-pw-id");
        if (callbacks && typeof callbacks.openPathway === "function") {
          callbacks.openPathway(pid);
        }
      });
    }
    var cBtns = dom.sheet.querySelectorAll("[data-char-name]");
    for (var j = 0; j < cBtns.length; j++) {
      cBtns[j].addEventListener("click", function () {
        var cname = this.getAttribute("data-char-name");
        if (callbacks && typeof callbacks.openCharacter === "function") {
          callbacks.openCharacter(cname);
        }
      });
    }
  }

  function closeLocationSheet() {
    if (!dom.sheet) return;
    dom.sheet.style.transform = "";
    dom.sheet.classList.remove("is-open");
    state.selectedId = null;
  }

  /* ==================== ANIMATION LOOP ==================== */
  function stepFrame(ts) {
    if (!state.mounted || state.paused) {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(stepFrame);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    state.time += dt;

    // Smooth sun mode transition
    var sunT = SUN_TARGETS[state.sunMode] || SUN_TARGETS.dusk;
    var sunLerp = 1 - Math.exp(-5.0 * dt);
    state.sunLonOff += shortestLonDelta(state.sunLonOff, sunT.lonOff) * sunLerp;
    state.sunLat += (sunT.lat - state.sunLat) * sunLerp;

    // Fly-to arc animation
    if (state.fly) {
      var f = state.fly;
      f.elapsed += dt;
      var t = clamp(f.elapsed / f.duration, 0, 1);
      var e = easeInOutCubic(t);
      if (state.mode === "flat") {
        centerFlatOnLatLon(
          f.fromLat + (f.toLat - f.fromLat) * e,
          wrapLon(f.fromLon + f.dLon * e),
          f.fromZoom + (f.toZoom - f.fromZoom) * e
        );
      } else {
        state.lat = f.fromLat + (f.toLat - f.fromLat) * e;
        state.lon = wrapLon(f.fromLon + f.dLon * e);
        state.zoom = f.fromZoom + (f.toZoom - f.fromZoom) * e;
      }
      if (t >= 1) {
        var onDone = f.onDone;
        state.fly = null;
        if (onDone) onDone();
      }
    } else if (!dragInfo && state.mode === "globe") {
      // Smooth velocity inertia decay
      if (Math.abs(state.velLat) > 0.02 || Math.abs(state.velLon) > 0.02) {
        state.lat = clamp(state.lat + state.velLat * dt, -82, 82);
        state.lon = wrapLon(state.lon + state.velLon * dt);
        var damp = Math.pow(0.06, dt); // snappy Google Earth glide
        state.velLat *= damp;
        state.velLon *= damp;
      }
    }

    var w = dom.stage ? dom.stage.clientWidth : 412;
    var h = dom.stage ? dom.stage.clientHeight : 720;
    if (w < 10 || h < 10) return;

    if (state.mode === "globe") {
      if (state.renderer === "webgl" && glCtx && !glCtx.lost) {
        renderWebGL(w, h);
      } else if (state.renderer === "canvas2d") {
        renderCanvas2D(w, h);
      }
    }
    updatePins(w, h);
  }

  function startLoop() {
    if (!rafId && state.mounted && !state.paused) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(stepFrame);
    }
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  /* ==================== CONTROLS & GESTURES ==================== */
  function bindStageGestures() {
    var stage = dom.stage;
    if (!stage) return;

    function dist(p1, p2) {
      var dx = p1.x - p2.x;
      var dy = p1.y - p2.y;
      return Math.sqrt(dx * dx + dy * dy);
    }

    var TAP_SLOP_PX = 7;

    stage.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest(".globe-hud-top, .globe-hud-bottom, .globe-zoom-rail, .globe-loc-sheet")) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 1) {
        var startedOnPin = Boolean(ev.target.closest(".globe-pin"));
        if (!startedOnPin) {
          state.fly = null;
          state.velLat = 0;
          state.velLon = 0;
        }
        dragInfo = {
          startX: ev.clientX,
          startY: ev.clientY,
          lastX: ev.clientX,
          lastY: ev.clientY,
          lastTime: performance.now(),
          moved: false,
          startedOnPin: startedOnPin,
          captured: false
        };
      } else if (activePointers.size === 2) {
        var pts = Array.from(activePointers.values());
        pinchStartDist = dist(pts[0], pts[1]);
        pinchStartZoom = state.mode === "flat" ? state.flatZoom : state.zoom;
        dragInfo = null;
        state.fly = null;
        state.velLat = 0;
        state.velLon = 0;
        lastDragSuppressUntil = performance.now() + 300;
        stage.classList.add("is-dragging");
        activePointers.forEach(function (_, pid) {
          try { stage.setPointerCapture(pid); } catch (e) {}
        });
      }
    });

    stage.addEventListener("pointermove", function (ev) {
      if (!activePointers.has(ev.pointerId)) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 2) {
        var pts = Array.from(activePointers.values());
        var d = dist(pts[0], pts[1]);
        if (pinchStartDist > 8) {
          var nextZoom = pinchStartZoom * (d / pinchStartDist);
          if (state.mode === "flat") {
            var w = stage.clientWidth || 412;
            var h = stage.clientHeight || 720;
            var oldZ = state.flatZoom;
            state.flatZoom = clamp(nextZoom, 1.0, 4.0);
            var midX = (pts[0].x + pts[1].x) * 0.5;
            var midY = (pts[0].y + pts[1].y) * 0.5;
            var ratio = state.flatZoom / Math.max(0.01, oldZ);
            state.flatTx = midX - (midX - state.flatTx) * ratio;
            state.flatTy = midY - (midY - state.flatTy) * ratio;
            clampFlatPan(w, h);
          } else {
            state.zoom = clamp(nextZoom, 1.0, 4.2);
          }
        }
        return;
      }

      if (!dragInfo) return;
      if (!dragInfo.moved) {
        var totalDx = ev.clientX - dragInfo.startX;
        var totalDy = ev.clientY - dragInfo.startY;
        if (Math.hypot(totalDx, totalDy) <= TAP_SLOP_PX) return;
        dragInfo.moved = true;
        dragInfo.lastX = ev.clientX;
        dragInfo.lastY = ev.clientY;
        dragInfo.lastTime = performance.now();
        state.fly = null;
        state.velLat = 0;
        state.velLon = 0;
        lastDragSuppressUntil = performance.now() + 300;
        stage.classList.add("is-dragging");
        if (!dragInfo.captured) {
          dragInfo.captured = true;
          try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        return;
      }

      var dx = ev.clientX - dragInfo.lastX;
      var dy = ev.clientY - dragInfo.lastY;
      var now = performance.now();
      var dtSec = Math.max(0.008, (now - dragInfo.lastTime) / 1000);
      dragInfo.lastX = ev.clientX;
      dragInfo.lastY = ev.clientY;
      dragInfo.lastTime = now;

      if (state.mode === "flat") {
        state.flatTx += dx;
        state.flatTy += dy;
        var w2 = stage.clientWidth || 412;
        var h2 = stage.clientHeight || 720;
        var m = clampFlatPan(w2, h2);
        state.lon = wrapLon(((w2 * 0.5 - state.flatTx) / (m.baseW * state.flatZoom)) * 360 - 180);
        state.lat = clamp(90 - ((h2 * 0.5 - state.flatTy) / (m.baseH * state.flatZoom)) * 180, -82, 82);
      } else {
        var sens = 0.28 / Math.pow(state.zoom, 0.88);
        var dLon = -dx * sens;
        var dLat = dy * sens;
        state.lon = wrapLon(state.lon + dLon);
        state.lat = clamp(state.lat + dLat, -82, 82);
        state.velLon = clamp(dLon / dtSec, -220, 220);
        state.velLat = clamp(dLat / dtSec, -160, 160);
      }
    });

    function onPointerEnd(ev) {
      var wasMoved = dragInfo && dragInfo.moved;
      activePointers.delete(ev.pointerId);
      if (activePointers.size === 0) {
        if (wasMoved) {
          lastDragSuppressUntil = performance.now() + 260;
        }
        dragInfo = null;
        pinchStartDist = 0;
        stage.classList.remove("is-dragging");
      } else if (activePointers.size === 1) {
        var only = activePointers.values().next().value;
        dragInfo = {
          startX: only.x,
          startY: only.y,
          lastX: only.x,
          lastY: only.y,
          lastTime: performance.now(),
          moved: true,
          startedOnPin: false,
          captured: false
        };
        pinchStartDist = 0;
      }
    }
    stage.addEventListener("pointerup", onPointerEnd);
    stage.addEventListener("pointercancel", onPointerEnd);

    stage.addEventListener("wheel", function (ev) {
      if (ev.target.closest(".globe-loc-sheet")) return;
      ev.preventDefault();
      state.fly = null;
      var delta = ev.deltaY < 0 ? 1.18 : 0.85;
      if (state.mode === "flat") {
        var rect = stage.getBoundingClientRect();
        var mx = ev.clientX - rect.left;
        var my = ev.clientY - rect.top;
        var oldZ = state.flatZoom;
        state.flatZoom = clamp(state.flatZoom * delta, 1.0, 4.0);
        var ratio = state.flatZoom / Math.max(0.01, oldZ);
        state.flatTx = mx - (mx - state.flatTx) * ratio;
        state.flatTy = my - (my - state.flatTy) * ratio;
        clampFlatPan(stage.clientWidth, stage.clientHeight);
      } else {
        state.zoom = clamp(state.zoom * delta, 1.0, 4.2);
      }
    }, { passive: false });

    // Pull-down to dismiss on the dossier sheet handle
    var sheet = dom.sheet;
    sheet.addEventListener("pointerdown", function (ev) {
      var handle = ev.target.closest(".globe-sheet-handle-bar, .globe-sheet-head");
      if (!handle) return;
      if (ev.target.closest("button")) return;
      sheetDrag = { y0: ev.clientY, dy: 0 };
      sheet.classList.add("is-dragging");
    });
    window.addEventListener("pointermove", function (ev) {
      if (!sheetDrag) return;
      var dy = Math.max(0, ev.clientY - sheetDrag.y0);
      sheetDrag.dy = dy;
      sheet.style.transform = "translate3d(0," + dy.toFixed(0) + "px,0)";
    });
    window.addEventListener("pointerup", function () {
      if (!sheetDrag) return;
      var dy = sheetDrag.dy;
      sheetDrag = null;
      sheet.classList.remove("is-dragging");
      sheet.style.transform = "";
      if (dy > 85) {
        closeLocationSheet();
      }
    });
  }

  /* ==================== PUBLIC ACTIONS ==================== */
  function flyToCoords(lat, lon, targetZoom, onDone) {
    state.velLat = 0;
    state.velLon = 0;
    var destZoom = clamp(targetZoom || 2.1, 1.0, state.mode === "flat" ? 4.0 : 4.2);
    state.fly = {
      fromLat: state.lat,
      fromLon: state.lon,
      fromZoom: state.mode === "flat" ? state.flatZoom : state.zoom,
      toLat: clamp(lat, -82, 82),
      dLon: shortestLonDelta(state.lon, lon),
      toZoom: destZoom,
      elapsed: 0,
      duration: 0.72,
      onDone: onDone || null
    };
  }

  function flyTo(locId, opts) {
    var loc = findLocation(locId);
    if (!loc) return false;
    var zoom = 2.35;
    var openSheet = true;
    if (typeof opts === "number") {
      zoom = opts;
    } else if (opts && typeof opts === "object") {
      if (typeof opts.zoom === "number") zoom = opts.zoom;
      if (opts.openSheet === false) openSheet = false;
      if (typeof opts.epoch === "number") setEpoch(opts.epoch);
    }
    state.selectedId = loc.id;
    flyToCoords(loc.lat, loc.lon, zoom, function () {
      if (openSheet) openLocationSheet(loc.id);
    });
    // Also open dossier quickly when already near or let fly finish cleanly
    if (openSheet) openLocationSheet(loc.id);
    return true;
  }

  function resetView() {
    flyToCoords(26, -64, 1.06);
  }

  function setEpoch(epochNum) {
    var n = clamp(Math.round(Number(epochNum)), 0, 5);
    if (isNaN(n)) n = 5;
    state.epoch = n;
    updateEpochUI();
  }

  function setMode(mode) {
    var m = mode === "flat" ? "flat" : "globe";
    if (state.mode === m) return;
    state.mode = m;
    state.fly = null;
    if (dom.root) dom.root.classList.toggle("is-flat", m === "flat");
    if (dom.modeBtns) {
      for (var i = 0; i < dom.modeBtns.length; i++) {
        var b = dom.modeBtns[i];
        b.classList.toggle("is-active", b.getAttribute("data-mode") === m);
      }
    }
    if (dom.rendererTag) {
      dom.rendererTag.textContent = m === "flat" ? "Flat Atlas" : (state.renderer === "webgl" ? "WebGL 3D" : "Canvas 2D");
    }
    if (m === "flat") {
      // Frame whole world atlas gracefully on mode switch when not explicitly flying
      centerFlatOnLatLon(16, -24, 1.0);
    } else {
      state.zoom = clamp(state.flatZoom, 1.0, 4.2);
    }
    if (dom.stage) updatePins(dom.stage.clientWidth, dom.stage.clientHeight);
  }

  function setSunMode(sunMode) {
    if (!SUN_TARGETS[sunMode]) sunMode = "day";
    state.sunMode = sunMode;
    if (dom.sunBtns) {
      for (var i = 0; i < dom.sunBtns.length; i++) {
        var b = dom.sunBtns[i];
        b.classList.toggle("is-active", b.getAttribute("data-sun") === sunMode);
      }
    }
  }

  function pause() {
    state.paused = true;
    stopLoop();
  }

  function resume() {
    state.paused = false;
    startLoop();
  }

  function getState() {
    return {
      mounted: state.mounted,
      paused: state.paused,
      mode: state.mode,
      sunMode: state.sunMode,
      epoch: state.epoch,
      lat: Number(state.lat.toFixed(2)),
      lon: Number(state.lon.toFixed(2)),
      zoom: Number((state.mode === "flat" ? state.flatZoom : state.zoom).toFixed(2)),
      selectedId: state.selectedId,
      renderer: state.renderer
    };
  }

  /* ==================== MOUNT DOM ==================== */
  function mount(containerEl, cb) {
    if (!containerEl) return;
    callbacks = cb || {};
    var data = window.LOTM_GLOBE_DATA || { LOCATIONS: [], REGIONS: [], EPOCH_TERRITORIES: {} };

    containerEl.innerHTML =
      '<div class="globe-root" id="globe-root" data-no-tab-swipe>' +
        '<div class="globe-stage" id="globe-stage" data-no-tab-swipe>' +
          '<canvas class="globe-canvas globe-canvas-3d" id="globe-webgl-canvas"></canvas>' +
          '<canvas class="globe-canvas globe-canvas-3d" id="globe-2d-canvas" style="display:none;"></canvas>' +
          '<div class="globe-flat-wrap" id="globe-flat-wrap">' +
            '<div class="globe-flat-inner" id="globe-flat-inner">' +
              '<img class="globe-flat-img" src="img/globe_day.jpg" alt="World Satellite Atlas" draggable="false" />' +
              '<img class="globe-flat-clouds" src="img/globe_clouds.png" alt="" draggable="false" />' +
              '<div class="globe-flat-grid"></div>' +
            '</div>' +
          '</div>' +
          '<div class="globe-pins-layer" id="globe-pins-layer"></div>' +
          '<div class="globe-loading" id="globe-loading">' +
            '<div class="globe-loading-ring"></div>' +
            '<div class="globe-loading-txt">Charting the Astral World</div>' +
          '</div>' +
        '</div>' +

        '<div class="globe-hud-top">' +
          '<div class="globe-ctrl-row">' +
            '<div class="globe-seg" role="group" aria-label="Projection mode">' +
              '<button type="button" class="globe-seg-btn is-active" data-mode="globe">3D Globe</button>' +
              '<button type="button" class="globe-seg-btn" data-mode="flat">Flat Map</button>' +
            '</div>' +
            '<div class="globe-seg" role="group" aria-label="Sun illumination">' +
              '<button type="button" class="globe-seg-btn is-active" data-sun="day">Day</button>' +
              '<button type="button" class="globe-seg-btn" data-sun="dusk">Dusk</button>' +
              '<button type="button" class="globe-seg-btn" data-sun="night">Night</button>' +
            '</div>' +
          '</div>' +
          '<div class="globe-epoch-bar" role="tablist" aria-label="Epoch overlays">' +
            '<button type="button" class="globe-epoch-btn" data-epoch="1">1st</button>' +
            '<button type="button" class="globe-epoch-btn" data-epoch="2">2nd</button>' +
            '<button type="button" class="globe-epoch-btn" data-epoch="3">3rd</button>' +
            '<button type="button" class="globe-epoch-btn" data-epoch="4">4th</button>' +
            '<button type="button" class="globe-epoch-btn is-active" data-epoch="5">5th</button>' +
          '</div>' +
          '<div class="globe-epoch-banner" id="globe-epoch-banner">' +
            '<div class="globe-epoch-banner-head">' +
              '<span class="globe-epoch-banner-title" id="globe-epoch-title">V &middot; Fifth Epoch</span>' +
              '<span class="globe-epoch-banner-era" id="globe-epoch-era">The Iron Age &middot; 1&ndash;1352+</span>' +
            '</div>' +
            '<div class="globe-epoch-banner-caption" id="globe-epoch-caption"></div>' +
          '</div>' +
        '</div>' +

        '<div class="globe-zoom-rail" aria-label="Zoom controls">' +
          '<button type="button" class="globe-zoom-btn" id="globe-zoom-in" aria-label="Zoom in">+</button>' +
          '<button type="button" class="globe-zoom-btn" id="globe-zoom-out" aria-label="Zoom out">&minus;</button>' +
          '<button type="button" class="globe-zoom-btn is-reset" id="globe-zoom-reset" aria-label="Reset view">&#8634;</button>' +
        '</div>' +

        '<div class="globe-hud-bottom">' +
          '<div class="globe-telemetry">' +
            '<div class="globe-coord-pill" id="globe-coords">30.0&deg;N &middot; 62.0&deg;W</div>' +
            '<div class="globe-renderer-tag" id="globe-renderer-tag">WebGL 3D</div>' +
          '</div>' +
          '<div class="globe-region-strip" id="globe-region-strip"></div>' +
        '</div>' +

        '<aside class="globe-loc-sheet" id="globe-loc-sheet" aria-label="Location dossier">' +
          '<div class="globe-sheet-handle-bar"><div class="globe-sheet-grabber"></div></div>' +
          '<div id="globe-loc-sheet-inner"></div>' +
        '</aside>' +
      '</div>';

    dom.root = containerEl.querySelector("#globe-root");
    dom.stage = containerEl.querySelector("#globe-stage");
    dom.canvas = containerEl.querySelector("#globe-webgl-canvas");
    dom.canvas2d = containerEl.querySelector("#globe-2d-canvas");
    dom.flatInner = containerEl.querySelector("#globe-flat-inner");
    dom.pinsLayer = containerEl.querySelector("#globe-pins-layer");
    dom.loading = containerEl.querySelector("#globe-loading");
    dom.modeBtns = containerEl.querySelectorAll(".globe-seg-btn[data-mode]");
    dom.sunBtns = containerEl.querySelectorAll(".globe-seg-btn[data-sun]");
    dom.epochBtns = containerEl.querySelectorAll(".globe-epoch-btn[data-epoch]");
    dom.epochBanner = containerEl.querySelector("#globe-epoch-banner");
    dom.epochTitle = containerEl.querySelector("#globe-epoch-title");
    dom.epochEra = containerEl.querySelector("#globe-epoch-era");
    dom.epochCaption = containerEl.querySelector("#globe-epoch-caption");
    dom.coords = containerEl.querySelector("#globe-coords");
    dom.rendererTag = containerEl.querySelector("#globe-renderer-tag");
    dom.regionStrip = containerEl.querySelector("#globe-region-strip");
    dom.sheet = containerEl.querySelector("#globe-loc-sheet");
    dom.sheetInner = containerEl.querySelector("#globe-loc-sheet-inner");

    // Build region fly chips
    dom.regionStrip.innerHTML = (data.REGIONS || []).map(function (reg) {
      return '<button type="button" class="globe-region-chip" data-reg-id="' + escHtml(reg.id) + '" style="--reg-color:' + escHtml(reg.color) + '">' +
        '<span class="globe-region-dot"></span>' + escHtml(reg.short || reg.label) +
        '</button>';
    }).join("");
    var regBtns = dom.regionStrip.querySelectorAll(".globe-region-chip");
    for (var ri = 0; ri < regBtns.length; ri++) {
      regBtns[ri].addEventListener("click", function () {
        var rid = this.getAttribute("data-reg-id");
        var regs = data.REGIONS || [];
        for (var k = 0; k < regs.length; k++) {
          if (regs[k].id === rid) {
            closeLocationSheet();
            flyToCoords(regs[k].lat, regs[k].lon, regs[k].zoom || 1.6);
            break;
          }
        }
      });
    }

    // Build pin DOM markers
    pinEls = {};
    var frag = document.createDocumentFragment();
    var locs = data.LOCATIONS || [];
    for (var i = 0; i < locs.length; i++) {
      var loc = locs[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "globe-pin";
      btn.setAttribute("data-loc-id", loc.id);
      btn.setAttribute("data-cat", loc.category);
      btn.setAttribute("aria-label", loc.name);
      btn.style.touchAction = "none";
      btn.innerHTML =
        '<div class="globe-pin-dot-wrap">' +
          '<span class="globe-pin-ring"></span>' +
          '<span class="globe-pin-dot"></span>' +
        '</div>' +
        '<span class="globe-pin-stem"></span>' +
        '<span class="globe-pin-label">' + escHtml(loc.name.split(" \u00B7 ")[0]) + '</span>' +
        '<span class="globe-pin-sub"></span>';
      (function (id) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (performance.now() < lastDragSuppressUntil) {
            ev.preventDefault();
            return;
          }
          flyTo(id, { zoom: Math.max(state.mode === "flat" ? state.flatZoom : state.zoom, 1.9), openSheet: true });
        });
      })(loc.id);
      pinEls[loc.id] = btn;
      frag.appendChild(btn);
    }
    dom.pinsLayer.appendChild(frag);

    // Wire mode, sun, epoch, zoom buttons
    for (var mi = 0; mi < dom.modeBtns.length; mi++) {
      dom.modeBtns[mi].addEventListener("click", function () {
        setMode(this.getAttribute("data-mode"));
      });
    }
    for (var si = 0; si < dom.sunBtns.length; si++) {
      dom.sunBtns[si].addEventListener("click", function () {
        setSunMode(this.getAttribute("data-sun"));
      });
    }
    for (var ei = 0; ei < dom.epochBtns.length; ei++) {
      dom.epochBtns[ei].addEventListener("click", function () {
        setEpoch(Number(this.getAttribute("data-epoch")));
      });
    }
    containerEl.querySelector("#globe-zoom-in").addEventListener("click", function () {
      state.fly = null;
      if (state.mode === "flat") {
        centerFlatOnLatLon(state.lat, state.lon, state.flatZoom * 1.32);
      } else {
        state.zoom = clamp(state.zoom * 1.32, 1.0, 4.2);
      }
    });
    containerEl.querySelector("#globe-zoom-out").addEventListener("click", function () {
      state.fly = null;
      if (state.mode === "flat") {
        centerFlatOnLatLon(state.lat, state.lon, state.flatZoom * 0.76);
      } else {
        state.zoom = clamp(state.zoom * 0.76, 1.0, 4.2);
      }
    });
    containerEl.querySelector("#globe-zoom-reset").addEventListener("click", function () {
      closeLocationSheet();
      resetView();
    });

    // Initialize WebGL (with seamless Canvas 2D fallback)
    glCtx = initWebGL(dom.canvas);
    if (glCtx) {
      state.renderer = "webgl";
      if (dom.rendererTag) dom.rendererTag.textContent = "WebGL 3D";
    } else {
      switchToCanvas2D();
    }

    bindStageGestures();
    updateEpochUI();
    loadTextures();

    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          stopLoop();
        } else if (state.mounted && !state.paused) {
          startLoop();
        }
      });
    }

    state.mounted = true;
    state.paused = false;
    startLoop();
  }

  window.LOTM_GLOBE = {
    mount: mount,
    pause: pause,
    resume: resume,
    flyTo: flyTo,
    setEpoch: setEpoch,
    setMode: setMode,
    setSunMode: setSunMode,
    closeSheet: closeLocationSheet,
    getState: getState
  };
})();
