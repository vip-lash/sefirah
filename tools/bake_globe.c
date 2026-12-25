/*
 * bake_globe.c — High-realism 3D-spherical equirectangular satellite baker
 * for the Lord of the Mysteries planet.
 *
 * Outputs (raw binary PPM/PGM into <prefix>_*):
 *   <prefix>_day.ppm    (1536 x 768, RGB8)  Satellite albedo + bathymetry + dendritic hillshade
 *   <prefix>_bump.ppm   (1024 x 512, RGB8)  R=elevation, G=water specular mask, B=city lights
 *   <prefix>_clouds.ppm (1024 x 512, RGB8)  Cloud/mist RGB tint (white / storm / silver mist)
 *   <prefix>_alpha.pgm  (1024 x 512, G8)    Cloud/mist alpha (0..220)
 *
 * Compile: gcc -O3 -lm bake_globe.c -o bake_globe
 */

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

#define DAY_W 1536
#define DAY_H 768
#define MAP_W 1024
#define MAP_H 512

static inline float clampf(float x, float a, float b) {
    return x < a ? a : (x > b ? b : x);
}
static inline float lerpf(float a, float b, float t) {
    return a + (b - a) * t;
}
static inline float smoothstep(float e0, float e1, float x) {
    float t = clampf((x - e0) / (e1 - e0), 0.0f, 1.0f);
    return t * t * (3.0f - 2.0f * t);
}

/* =========================================================================
 * 3D Gradient Noise on the Unit Sphere (zero longitude seam / polar pinch)
 * ========================================================================= */
static uint8_t perm[512];

static void init_noise(uint32_t seed) {
    uint8_t p[256];
    for (int i = 0; i < 256; i++) p[i] = (uint8_t)i;
    uint32_t s = seed;
    for (int i = 255; i > 0; i--) {
        s = s * 1664525u + 1013904223u;
        int j = (int)((s >> 16) % (uint32_t)(i + 1));
        uint8_t tmp = p[i]; p[i] = p[j]; p[j] = tmp;
    }
    for (int i = 0; i < 512; i++) perm[i] = p[i & 255];
}

static inline float grad3(int hash, float x, float y, float z) {
    int h = hash & 15;
    float u = h < 8 ? x : y;
    float v = h < 4 ? y : (h == 12 || h == 14 ? x : z);
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}

static inline float fade(float t) {
    return t * t * t * (t * (t * 6.0f - 15.0f) + 10.0f);
}

static float perlin3(float x, float y, float z) {
    int X = (int)floorf(x) & 255;
    int Y = (int)floorf(y) & 255;
    int Z = (int)floorf(z) & 255;
    x -= floorf(x); y -= floorf(y); z -= floorf(z);
    float u = fade(x), v = fade(y), w = fade(z);
    int A  = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
    int B  = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;

    float x1 = lerpf(grad3(perm[AA], x, y, z), grad3(perm[BA], x - 1, y, z), u);
    float x2 = lerpf(grad3(perm[AB], x, y - 1, z), grad3(perm[BB], x - 1, y - 1, z), u);
    float y1 = lerpf(x1, x2, v);

    float x3 = lerpf(grad3(perm[AA + 1], x, y, z - 1), grad3(perm[BA + 1], x - 1, y, z - 1), u);
    float x4 = lerpf(grad3(perm[AB + 1], x, y - 1, z - 1), grad3(perm[BB + 1], x - 1, y - 1, z - 1), u);
    float y2 = lerpf(x3, x4, v);
    return lerpf(y1, y2, w);
}

static inline void rot3(float *x, float *y, float *z) {
    float nx =  0.80f * (*x) + 0.48f * (*y) - 0.36f * (*z);
    float ny = -0.36f * (*x) + 0.80f * (*y) + 0.48f * (*z);
    float nz =  0.48f * (*x) - 0.36f * (*y) + 0.80f * (*z);
    *x = nx; *y = ny; *z = nz;
}

static float fbm3(float x, float y, float z, int octaves, float lacunarity, float gain) {
    float sum = 0.0f, amp = 0.5f, norm = 0.0f;
    for (int i = 0; i < octaves; i++) {
        sum += amp * perlin3(x, y, z);
        norm += amp;
        x *= lacunarity; y *= lacunarity; z *= lacunarity;
        rot3(&x, &y, &z);
        amp *= gain;
    }
    return sum / norm;
}

/* Sharp dendritic ridged multifractal for realistic mountain chains */
static float ridged3(float x, float y, float z, int octaves) {
    float sum = 0.0f, amp = 0.5f, weight = 1.0f, norm = 0.0f;
    for (int i = 0; i < octaves; i++) {
        float n = perlin3(x, y, z);
        float s = 1.0f - fabsf(n);
        s = s * s;
        s *= weight;
        weight = clampf(s * 2.1f, 0.15f, 1.0f);
        sum += s * amp;
        norm += amp;
        x *= 2.12f; y *= 2.12f; z *= 2.12f;
        rot3(&x, &y, &z);
        amp *= 0.48f;
    }
    return sum / norm;
}

/* =========================================================================
 * Spherical Geometry Helpers
 * ========================================================================= */
static inline float dlon(float a, float b) {
    float d = a - b;
    while (d > 180.0f) d -= 360.0f;
    while (d < -180.0f) d += 360.0f;
    return d;
}

static float ellipse_blob(float lon, float lat, float clat, float clon,
                          float rlat, float rlon, float angle_deg, float sharp) {
    float dy = lat - clat;
    float c = cosf(clat * (float)M_PI / 180.0f);
    if (c < 0.25f) c = 0.25f;
    float dx = dlon(lon, clon) * c;
    float rad = angle_deg * (float)M_PI / 180.0f;
    float ca = cosf(rad), sa = sinf(rad);
    float rx = (dx * ca + dy * sa) / (rlon * c);
    float ry = (-dx * sa + dy * ca) / rlat;
    float d = sqrtf(rx * rx + ry * ry);
    return smoothstep(1.0f + sharp, 1.0f - sharp, d);
}

static float capsule_blob(float lon, float lat,
                          float lat0, float lon0, float lat1, float lon1,
                          float width, float feather) {
    float mid_lat = 0.5f * (lat0 + lat1);
    float c = cosf(mid_lat * (float)M_PI / 180.0f);
    if (c < 0.25f) c = 0.25f;
    float bx = dlon(lon1, lon0) * c, by = lat1 - lat0;
    float px = dlon(lon, lon0) * c, py = lat - lat0;
    float vv = bx * bx + by * by + 1e-6f;
    float t = clampf((px * bx + py * by) / vv, 0.0f, 1.0f);
    float cx = t * bx, cy = t * by;
    float dist = sqrtf((px - cx) * (px - cx) + (py - cy) * (py - cy));
    return smoothstep(width + feather, fmaxf(0.0f, width - feather), dist);
}

static inline float smax(float a, float b, float k) {
    float h = clampf(0.5f + 0.5f * (b - a) / k, 0.0f, 1.0f);
    return lerpf(a, b, h) + k * h * (1.0f - h);
}

/* =========================================================================
 * Planet Sample Evaluation
 * ========================================================================= */
typedef struct {
    float elev;        /* [-1..+1], sea level = 0 */
    float mtn_belt;    /* tectonic mountain envelope 0..1 */
    float ridge;       /* sharp dendritic ridge 0..1 */
    float river;       /* river mask 0..1 */
    float w_north;
    float w_south;
    float w_forsaken;
    float w_western;
    float w_polar;
    float w_island;
    float trench;      /* oceanic Abyssal trench near -165, 10 */
    float ember;       /* volcanic fissure glow in Forsaken Land */
    float mist_edge;   /* organic mist rim weight around Western Continent */
    float e_mask;      /* raw Western Continent land influence (for clouds!) */
} SampleInfo;

static SampleInfo eval_planet(float lon, float lat, float sx, float sy, float sz) {
    SampleInfo out;
    memset(&out, 0, sizeof(out));

    /* Two-stage 3D domain warping for organic fractal plate-tectonic coastlines */
    float wx1 = fbm3(sx * 2.2f + 1.7f, sy * 2.2f - 3.2f, sz * 2.2f + 0.4f, 4, 2.08f, 0.52f);
    float wy1 = fbm3(sx * 2.2f - 4.1f, sy * 2.2f + 2.3f, sz * 2.2f - 1.9f, 4, 2.08f, 0.52f);
    float wz1 = fbm3(sx * 2.2f + 0.9f, sy * 2.2f + 5.1f, sz * 2.2f + 3.7f, 4, 2.08f, 0.52f);

    float wx2 = fbm3(sx * 5.8f + wx1 * 1.4f, sy * 5.8f + wy1 * 1.4f, sz * 5.8f + wz1 * 1.4f, 4, 2.12f, 0.52f);
    float wy2 = fbm3(sx * 5.8f - wy1 * 1.4f, sy * 5.8f + wz1 * 1.4f, sz * 5.8f + wx1 * 1.4f, 4, 2.12f, 0.52f);

    float c_lat = fmaxf(0.32f, cosf(lat * (float)M_PI / 180.0f));
    float wlat = lat + wy1 * 7.8f + wy2 * 3.2f;
    float wlon = lon + (wx1 * 10.5f + wx2 * 4.4f) / c_lat;
    if (wlon > 180.0f) wlon -= 360.0f;
    if (wlon < -180.0f) wlon += 360.0f;

    /* Fine coastline & elevation noises */
    float det_low  = fbm3(sx * 4.8f + wx1 * 0.8f, sy * 4.8f + wy1 * 0.8f, sz * 4.8f + wz1 * 0.8f, 5, 2.12f, 0.52f);
    float det_mid  = fbm3(sx * 14.0f + wx2 * 0.7f, sy * 14.0f + wy2 * 0.7f, sz * 14.0f, 4, 2.12f, 0.50f);
    float det_fine = fbm3(sx * 36.0f + 2.3f, sy * 36.0f - 1.7f, sz * 36.0f + 0.9f, 3, 2.15f, 0.48f);
    float ridge_m  = ridged3(sx * 6.4f + wx1 * 0.65f, sy * 6.4f + wy1 * 0.65f, sz * 6.4f + wz1 * 0.65f, 6);
    float ridge_f  = ridged3(sx * 18.0f + wx2 * 0.5f, sy * 18.0f + wy2 * 0.5f, sz * 18.0f, 4);

    /* --- 1. NORTHERN CONTINENT (North America modified) --- */
    float n_land = 0.0f;
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 59.5f, -104.0f, 10.5f, 30.0f, -6.0f, 0.30f), 0.14f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 57.5f, -126.0f, 8.8f, 13.5f, 26.0f, 0.28f), 0.12f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 44.5f, -97.0f, 12.0f, 25.0f, 3.0f, 0.26f), 0.14f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 43.0f, -71.0f, 9.0f, 14.5f, 18.0f, 0.24f), 0.12f);
    n_land = smax(n_land, capsule_blob(wlon, wlat, 39.5f, -62.5f, 47.0f, -66.5f, 4.4f, 3.4f), 0.10f);
    n_land = smax(n_land, capsule_blob(wlon, wlat, 41.0f, -74.0f, 45.0f, -66.0f, 5.5f, 3.2f), 0.10f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 51.0f, -75.5f, 7.6f, 9.0f, -12.0f, 0.24f), 0.10f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 28.5f, -104.0f, 9.5f, 16.0f, -18.0f, 0.25f), 0.12f);
    n_land = smax(n_land, ellipse_blob(wlon, wlat, 29.5f, -84.0f, 7.5f, 10.5f, 6.0f, 0.22f), 0.12f);
    /* Sinuous tapering isthmus */
    n_land = smax(n_land, capsule_blob(wlon, wlat, 22.5f, -97.0f, 15.0f, -87.0f, 4.5f, 3.4f), 0.08f);
    n_land = smax(n_land, capsule_blob(wlon, wlat, 15.0f, -87.0f, 9.2f, -77.5f, 2.7f, 2.4f), 0.06f);
    /* Carve realistic bays & gulfs */
    n_land -= ellipse_blob(wlon, wlat, 63.5f, -82.0f, 6.8f, 10.5f, -10.0f, 0.30f) * 0.72f;
    n_land -= ellipse_blob(wlon, wlat, 22.0f, -77.0f, 5.5f, 8.8f, -10.0f, 0.32f) * 0.78f;
    n_land -= ellipse_blob(wlon, wlat, 35.0f, -118.0f, 7.0f, 6.0f, 20.0f, 0.30f) * 0.55f;
    /* Keep key cities solidly inland */
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 42.0f, -70.0f, 3.0f, 4.2f, 0, 0.35f) * 0.92f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 44.0f, -67.0f, 2.4f, 3.2f, 0, 0.35f) * 0.88f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 40.0f, -62.0f, 2.0f, 2.9f, 0, 0.35f) * 0.86f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 46.0f, -66.0f, 2.0f, 2.9f, 0, 0.35f) * 0.86f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 28.0f, -79.0f, 2.2f, 3.1f, 0, 0.35f) * 0.86f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 29.0f, -87.0f, 2.3f, 3.1f, 0, 0.35f) * 0.86f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 31.0f, -83.0f, 2.5f, 3.4f, 0, 0.35f) * 0.86f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 60.0f, -95.0f, 3.5f, 5.5f, 0, 0.35f) * 0.90f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 62.0f, -112.0f, 3.8f, 5.5f, 0, 0.35f) * 0.90f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 45.0f, -103.0f, 3.2f, 4.0f, 0, 0.35f) * 0.88f);
    n_land = fmaxf(n_land, ellipse_blob(lon, lat, 28.0f, -102.0f, 3.2f, 4.0f, 0, 0.35f) * 0.88f);
    n_land = clampf(n_land, 0.0f, 1.0f);

    /* --- 2. SOUTHERN CONTINENT (South America modified) --- */
    float s_land = 0.0f;
    s_land = smax(s_land, ellipse_blob(wlon, wlat, 2.0f, -64.0f, 11.8f, 16.5f, -12.0f, 0.25f), 0.14f);
    s_land = smax(s_land, ellipse_blob(wlon, wlat, -12.0f, -53.0f, 14.8f, 19.5f, 14.0f, 0.25f), 0.14f);
    s_land = smax(s_land, ellipse_blob(wlon, wlat, -24.0f, -60.0f, 15.0f, 12.5f, 16.0f, 0.24f), 0.12f);
    s_land = smax(s_land, capsule_blob(wlon, wlat, -28.0f, -62.0f, -51.0f, -66.5f, 6.2f, 4.2f), 0.10f);
    s_land = smax(s_land, ellipse_blob(wlon, wlat, -51.0f, -66.0f, 4.5f, 5.5f, 12.0f, 0.28f), 0.10f);
    /* Amazon-like mouth bay indentation */
    s_land -= ellipse_blob(wlon, wlat, -2.0f, -44.0f, 4.5f, 5.5f, 20.0f, 0.32f) * 0.50f;
    s_land = fmaxf(s_land, ellipse_blob(lon, lat, -6.0f, -71.0f, 3.0f, 3.5f, 0, 0.35f) * 0.88f);
    s_land = fmaxf(s_land, ellipse_blob(lon, lat, -12.0f, -54.0f, 3.0f, 3.6f, 0, 0.35f) * 0.88f);
    s_land = fmaxf(s_land, ellipse_blob(lon, lat, -22.0f, -66.0f, 3.0f, 3.6f, 0, 0.35f) * 0.88f);
    s_land = fmaxf(s_land, ellipse_blob(lon, lat, -34.0f, -60.0f, 2.8f, 3.5f, 0, 0.35f) * 0.88f);
    s_land = fmaxf(s_land, ellipse_blob(lon, lat, -44.0f, -64.0f, 3.4f, 4.4f, 0, 0.35f) * 0.88f);
    s_land = clampf(s_land, 0.0f, 1.0f);

    /* --- 3. FORSAKEN LAND OF THE GODS (West Eurasia + Africa modified) --- */
    float f_land = 0.0f;
    f_land = smax(f_land, ellipse_blob(wlon, wlat, 47.0f, 24.0f, 11.8f, 31.5f, 4.0f, 0.26f), 0.14f);
    f_land = smax(f_land, ellipse_blob(wlon, wlat, 45.0f, 52.0f, 13.5f, 19.5f, -8.0f, 0.26f), 0.14f);
    f_land = smax(f_land, ellipse_blob(wlon, wlat, 44.0f, 2.0f, 8.2f, 12.8f, 10.0f, 0.24f), 0.12f);
    f_land = smax(f_land, ellipse_blob(wlon, wlat, 12.0f, 31.0f, 16.5f, 27.5f, -4.0f, 0.25f), 0.14f);
    f_land = smax(f_land, ellipse_blob(wlon, wlat, -9.5f, 27.0f, 19.5f, 18.5f, 6.0f, 0.24f), 0.14f);
    f_land = smax(f_land, ellipse_blob(wlon, wlat, 10.0f, 52.0f, 10.2f, 12.5f, 18.0f, 0.24f), 0.12f);
    /* Mediterranean-style scarred rift basin + Baltic/North-sea northern inlets */
    f_land -= capsule_blob(wlon, wlat, 31.5f, -12.0f, 29.8f, 23.0f, 4.2f, 2.8f) * 0.92f;
    f_land -= capsule_blob(wlon, wlat, 27.5f, 52.0f, 19.5f, 66.0f, 2.8f, 2.2f) * 0.78f;
    f_land -= ellipse_blob(wlon, wlat, 55.0f, 8.0f, 5.2f, 6.8f, 15.0f, 0.30f) * 0.65f;
    f_land -= ellipse_blob(wlon, wlat, -2.0f, 11.0f, 7.0f, 6.5f, 0.0f, 0.30f) * 0.68f;
    /* Clean misty strait separating Forsaken Land from Western Continent */
    f_land *= (1.0f - smoothstep(66.0f, 71.5f, wlon) * 0.95f);
    f_land = fmaxf(f_land, ellipse_blob(lon, lat, 18.0f, 40.0f, 3.8f, 4.4f, 0, 0.35f) * 0.92f);
    f_land = fmaxf(f_land, ellipse_blob(lon, lat, 8.0f, 52.0f, 3.6f, 4.2f, 0, 0.35f) * 0.92f);
    f_land = fmaxf(f_land, ellipse_blob(lon, lat, 36.0f, 26.0f, 4.0f, 4.6f, 0, 0.35f) * 0.92f);
    f_land = fmaxf(f_land, ellipse_blob(lon, lat, 42.0f, 48.0f, 4.2f, 5.2f, 0, 0.35f) * 0.92f);
    f_land = clampf(f_land, 0.0f, 1.0f);

    /* --- 4. WESTERN CONTINENT (East/South Asia modified) --- */
    float e_land = 0.0f;
    e_land = smax(e_land, ellipse_blob(wlon, wlat, 36.0f, 112.0f, 17.5f, 29.0f, 5.0f, 0.25f), 0.14f);
    e_land = smax(e_land, ellipse_blob(wlon, wlat, 45.0f, 134.0f, 11.5f, 18.0f, 18.0f, 0.24f), 0.12f);
    e_land = smax(e_land, ellipse_blob(wlon, wlat, 19.0f, 92.0f, 13.5f, 11.5f, -8.0f, 0.24f), 0.12f);
    e_land = smax(e_land, ellipse_blob(wlon, wlat, 15.0f, 114.0f, 10.5f, 12.0f, 16.0f, 0.24f), 0.12f);
    /* Indochina / island arc curve (Japan/Taiwan/Malay style!) */
    e_land = smax(e_land, ellipse_blob(wlon, wlat, 7.5f, 106.0f, 6.0f, 4.8f, -24.0f, 0.24f), 0.10f);
    e_land = smax(e_land, capsule_blob(wlon, wlat, 28.0f, 144.0f, 42.0f, 150.0f, 2.2f, 2.0f), 0.08f);
    /* Carve Bay-of-Bengal / South-China-Sea style deep indentations */
    e_land -= ellipse_blob(wlon, wlat, 13.0f, 102.0f, 6.0f, 5.5f, 10.0f, 0.30f) * 0.72f;
    e_land -= ellipse_blob(wlon, wlat, 29.0f, 132.0f, 5.5f, 6.5f, -15.0f, 0.30f) * 0.58f;
    e_land *= (1.0f - smoothstep(82.0f, 76.0f, wlon) * 0.96f);
    e_land = fmaxf(e_land, ellipse_blob(lon, lat, 30.0f, 114.0f, 4.5f, 5.5f, 0, 0.35f) * 0.90f);
    e_land = clampf(e_land, 0.0f, 1.0f);
    out.e_mask = e_land;

    /* --- 5. KEY ISLAND ARCHIPELAGOS (organic warped islets!) --- */
    float isl = 0.0f;
    /* Rorsted Archipelago & Bayam (-54, 18) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*1.4f, lat + wy2*1.1f, 18.0f, -54.0f, 2.2f, 3.0f, -18.0f, 0.32f) * 0.96f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 18.0f, -54.0f, 1.15f, 1.7f, -15.0f, 0.35f) * 1.0f);
    isl = fmaxf(isl, ellipse_blob(lon + wx2*0.9f, lat + wy2*0.8f, 15.8f, -50.2f, 1.3f, 1.7f, 22.0f, 0.35f) * 0.88f);
    isl = fmaxf(isl, ellipse_blob(lon + wx2*0.8f, lat + wy2*0.8f, 20.6f, -56.4f, 1.1f, 1.5f, -35.0f, 0.35f) * 0.84f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 19.5f, -49.5f, 0.85f, 1.25f, 10.0f, 0.35f) * 0.80f);
    /* Gargas Archipelago (-41, 35) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*0.9f, lat + wy2*0.8f, 35.0f, -41.0f, 1.45f, 2.0f, 14.0f, 0.35f) * 0.98f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 33.4f, -43.5f, 1.0f, 1.35f, -25.0f, 0.35f) * 0.85f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 36.8f, -39.2f, 0.95f, 1.35f, 35.0f, 0.35f) * 0.82f);
    /* Sonia Island (-38, 27) & Bansy Harbor (-35, 29) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*1.1f, lat + wy2*0.9f, 27.6f, -37.2f, 2.2f, 2.9f, 28.0f, 0.32f) * 0.92f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 27.0f, -38.0f, 1.25f, 1.7f, 25.0f, 0.35f) * 1.0f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 29.0f, -35.0f, 1.25f, 1.7f, 20.0f, 0.35f) * 1.0f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 25.4f, -40.5f, 0.85f, 1.25f, -15.0f, 0.35f) * 0.80f);
    /* Oravi Island (-26, 23) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*0.9f, lat + wy2*0.8f, 23.0f, -26.0f, 1.35f, 1.85f, -10.0f, 0.35f) * 0.98f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 21.8f, -24.1f, 0.8f, 1.15f, 30.0f, 0.35f) * 0.80f);
    /* Fog Sea Archipelago (-145, 24) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*1.0f, lat + wy2*0.9f, 24.0f, -145.0f, 1.5f, 2.1f, -18.0f, 0.35f) * 0.98f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 27.2f, -149.2f, 1.1f, 1.65f, 28.0f, 0.35f) * 0.86f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 20.8f, -141.5f, 1.1f, 1.6f, 12.0f, 0.35f) * 0.84f);
    isl = fmaxf(isl, ellipse_blob(lon, lat, 26.2f, -140.4f, 0.85f, 1.25f, -20.0f, 0.35f) * 0.80f);
    /* Primitive Island (-138, 12) */
    isl = fmaxf(isl, ellipse_blob(lon + wx2*0.9f, lat + wy2*0.8f, 12.0f, -138.0f, 1.55f, 2.15f, 22.0f, 0.35f) * 0.98f);

    /* --- 6. POLAR ICE CAPS (broken organic drift in north, sculpted shelf in south) --- */
    float s_cap = smoothstep(-64.5f + det_low * 7.5f + wy1 * 4.5f, -72.0f + det_low * 5.0f, lat);
    float n_cap_edge = smoothstep(73.5f + det_low * 8.2f + wx1 * 5.5f, 82.0f + det_low * 5.0f, lat);
    float drift = smoothstep(-0.18f, 0.25f, det_mid * 0.85f + det_low * 0.55f);
    float n_cap = n_cap_edge * (0.20f + 0.80f * drift);
    float polar = fmaxf(s_cap, n_cap);

    /* Keep key seas open OCEAN */
    float open_berserk = ellipse_blob(lon, lat, 28.0f, -16.0f, 8.5f, 8.5f, 0.0f, 0.35f);
    float open_ruins   = ellipse_blob(lon, lat, 42.0f, -20.0f, 7.5f, 8.5f, 0.0f, 0.35f);
    float open_abyss   = ellipse_blob(lon, lat, 10.0f, -165.0f, 8.0f, 9.0f, 0.0f, 0.35f);
    float sea_carve = fmaxf(open_berserk, fmaxf(open_ruins, open_abyss));
    f_land *= (1.0f - sea_carve * 0.96f);
    n_land *= (1.0f - sea_carve * 0.96f);

    float raw_land = fmaxf(fmaxf(n_land, s_land), fmaxf(f_land, e_land));
    raw_land = fmaxf(raw_land, isl);

    /* High-frequency crisp fractal coastline carving */
    float coast_noise = det_low * 0.22f + det_mid * 0.14f + det_fine * 0.07f;
    float land_sdf = (raw_land - 0.39f) + coast_noise * (1.0f - isl * 0.55f);

    if (polar > 0.04f) {
        land_sdf = fmaxf(land_sdf, polar * 0.50f - 0.16f);
    }

    float rsum = n_land + s_land + f_land + e_land + 1e-4f;
    out.w_north    = n_land / rsum;
    out.w_south    = s_land / rsum;
    out.w_forsaken = f_land / rsum;
    out.w_western  = e_land / rsum;
    out.w_polar    = polar;
    out.w_island   = isl;

    /* Organic mist boundary ring around Western Continent (used for cloud veil!) */
    out.mist_edge = smoothstep(0.06f, 0.32f, e_land) * (1.0f - smoothstep(0.45f, 0.85f, e_land));

    /* Ocean bathymetry with realistic mid-ocean ridges & sinuous Abyssal trench */
    float ocean_ridge = ridged3(sx * 4.2f + wx1 * 0.45f, sy * 4.2f + wy1 * 0.45f, sz * 4.2f + wz1 * 0.45f, 5);
    float ocean_depth = -0.58f + ocean_ridge * 0.30f + det_low * 0.14f + det_mid * 0.06f;

    /* Sinuous Mariana-style trench curving through Abyss Entrance (-165, 10) */
    float t_warp = wx1 * 6.5f + wy2 * 3.0f;
    out.trench = capsule_blob(lon + t_warp, lat + wy1 * 5.0f, 1.0f, -172.0f, 19.0f, -157.0f, 1.8f, 4.2f)
               * (0.65f + 0.35f * (1.0f - ocean_ridge));
    ocean_depth -= out.trench * 0.38f;

    if (land_sdf <= 0.0f) {
        float shelf = smoothstep(-0.30f, 0.0f, land_sdf);
        out.elev = clampf(lerpf(ocean_depth, -0.008f, shelf * shelf * 0.88f + shelf * 0.12f), -1.0f, -0.001f);
        return out;
    }

    /* --- 7. REALISTIC DENDRITIC LAND ELEVATION & TECTONIC SPINES --- */
    float base = smoothstep(0.0f, 0.52f, land_sdf) * 0.19f
               + (det_low * 0.5f + 0.5f) * 0.09f
               + det_mid * 0.045f + det_fine * 0.025f;

    /* Narrow, sharp mountain chains (warped so they snake like real geology!) */
    float hornacis = capsule_blob(wlon, wlat, 45.2f, -77.5f, 54.5f, -72.2f, 2.0f, 3.0f);
    hornacis = fmaxf(hornacis, ellipse_blob(lon + wx2*1.2f, lat + wy2*1.0f, 50.0f, -75.0f, 2.2f, 2.0f, -20.0f, 0.32f));

    float rockies  = capsule_blob(wlon, wlat, 61.5f, -125.0f, 32.0f, -108.0f, 2.8f, 4.5f);
    float intis_hi = ellipse_blob(wlon, wlat, 45.0f, -103.0f, 3.4f, 4.8f, 12.0f, 0.30f);
    float feysac_p = capsule_blob(wlon, wlat, 63.0f, -122.0f, 61.0f, -92.0f, 2.2f, 3.4f);

    float andes    = capsule_blob(wlon, wlat, 4.5f, -73.0f, -49.5f, -70.2f, 1.8f, 2.8f);
    andes = fmaxf(andes, ellipse_blob(lon + wx2*0.9f, lat + wy2*0.8f, -6.0f, -71.0f, 2.8f, 2.5f, 0.0f, 0.32f));

    float gkc      = capsule_blob(wlon, wlat, 32.0f, 20.5f, 42.5f, 31.5f, 2.5f, 3.6f);
    float f_rim    = capsule_blob(wlon, wlat, 48.0f, 40.0f, 36.0f, 56.0f, 2.4f, 3.6f);
    float f_spine  = capsule_blob(wlon, wlat, 12.0f, 28.0f, -14.0f, 34.0f, 2.2f, 3.5f);

    float himal    = capsule_blob(wlon, wlat, 24.5f, 84.0f, 31.5f, 114.0f, 3.2f, 4.8f);
    himal = fmaxf(himal, capsule_blob(wlon, wlat, 31.5f, 114.0f, 42.0f, 128.0f, 2.3f, 3.8f));
    float tibet    = ellipse_blob(wlon, wlat, 33.5f, 99.0f, 6.2f, 11.5f, 5.0f, 0.30f);

    float ant_dome = smoothstep(-70.0f, -86.0f, lat) * 0.42f;

    float mtn_belt = hornacis * 0.96f + rockies * 0.80f + intis_hi * 0.48f + feysac_p * 0.68f
                   + andes * 1.05f + gkc * 0.98f + f_rim * 0.62f + f_spine * 0.46f
                   + himal * 1.12f + tibet * 0.45f;
    mtn_belt = clampf(mtn_belt, 0.0f, 1.25f);

    /* Multiply heavily by sharp ridged noise so mountains are jagged ridges, NOT puffy hills! */
    float sharp_r = ridge_m * 0.72f + ridge_f * 0.28f;
    float mountain_h = mtn_belt * (0.12f + 0.74f * powf(sharp_r, 1.25f));
    float micro_hill = ridge_m * 0.05f * smoothstep(0.03f, 0.28f, land_sdf);
    float isl_peak   = isl * (0.12f + 0.19f * ridge_f);

    out.mtn_belt = clampf(mtn_belt, 0.0f, 1.0f);
    out.ridge    = sharp_r;

    /* Branching volcanic ember fissures along eastern Forsaken Land rifts */
    float rift_zone = ellipse_blob(wlon, wlat, 34.0f, 54.0f, 18.0f, 13.0f, -14.0f, 0.32f)
                    + ellipse_blob(wlon, wlat, 42.0f, 48.0f, 9.0f, 8.0f, 12.0f, 0.32f) * 0.7f;
    float lava_vein = smoothstep(0.76f, 0.92f, ridge_f);
    out.ember = clampf(rift_zone * lava_vein * out.w_forsaken * (1.0f - polar), 0.0f, 1.0f);

    /* Subtle sinuous rivers (strongly domain-warped so they meander naturally!) */
    float rw1 = fbm3(sx * 10.0f + wx1 * 1.2f, sy * 10.0f + wy1 * 1.2f, sz * 10.0f, 3, 2.1f, 0.5f);
    float rw2 = fbm3(sx * 10.0f - 2.2f, sy * 10.0f + wz1 * 1.2f, sz * 10.0f + 1.5f, 3, 2.1f, 0.5f);
    float rlon = lon + rw1 * 4.2f;
    float rlat = lat + rw2 * 2.8f;
    float riv = 0.0f;
    if (out.w_north > 0.35f && lat > 34.0f && lat < 48.0f) {
        riv = fmaxf(riv, capsule_blob(rlon, rlat, 45.2f, -73.8f, 39.8f, -61.2f, 0.14f, 0.22f));
        riv = fmaxf(riv, capsule_blob(rlon, rlat, 46.5f, -101.0f, 36.8f, -86.5f, 0.14f, 0.22f));
    }
    if (out.w_south > 0.35f) {
        riv = fmaxf(riv, capsule_blob(rlon, rlat, -4.0f, -68.5f, -11.5f, -43.5f, 0.20f, 0.28f));
        riv = fmaxf(riv, capsule_blob(rlon, rlat, -24.0f, -61.0f, -38.0f, -57.8f, 0.15f, 0.24f));
    }
    if (out.w_western > 0.35f) {
        riv = fmaxf(riv, capsule_blob(rlon, rlat, 31.0f, 108.0f, 31.5f, 134.0f, 0.16f, 0.24f));
    }
    out.river = clampf(riv * (1.0f - smoothstep(0.28f, 0.55f, mtn_belt * sharp_r)) * (1.0f - polar), 0.0f, 1.0f);

    float total_h = base + mountain_h + micro_hill + isl_peak + ant_dome;
    total_h -= out.river * 0.038f;
    out.elev = clampf(total_h, 0.008f, 1.0f);
    return out;
}

/* =========================================================================
 * Canonical LOTM Hubs (exact coordinates matching globe-data.js)
 * ========================================================================= */
typedef struct {
    const char *name;
    float lon, lat;
    float radius, intensity;
    int is_pale;
    int expect_land;
} HubDef;

static const HubDef HUBS[] = {
    {"Backlund",         -70.0f,  42.0f, 3.8f, 1.00f, 0, 1},
    {"Tingen",           -67.0f,  44.0f, 1.9f, 0.74f, 0, 1},
    {"Pritz Harbor",     -62.0f,  40.0f, 1.8f, 0.72f, 0, 1},
    {"Enmat Harbor",     -66.0f,  46.0f, 1.6f, 0.62f, 0, 1},
    {"Constant",         -68.0f,  41.0f, 1.6f, 0.64f, 0, 1},
    {"Midseashire",      -74.0f,  41.0f, 1.8f, 0.60f, 0, 1},
    {"Hornacis Peak",    -75.0f,  50.0f, 0.8f, 0.14f, 0, 1},
    {"Trier",            -96.0f,  42.0f, 3.6f, 1.00f, 0, 1},
    {"Intis Highlands", -103.0f,  45.0f, 1.6f, 0.45f, 0, 1},
    {"St. Millom",       -95.0f,  60.0f, 2.6f, 0.85f, 0, 1},
    {"Feysac Tundra",   -112.0f,  62.0f, 1.2f, 0.25f, 0, 1},
    {"Feynapotter City",-102.0f,  28.0f, 2.6f, 0.86f, 0, 1},
    {"Lenburg",          -83.0f,  31.0f, 2.0f, 0.72f, 0, 1},
    {"Masin",            -79.0f,  28.0f, 1.6f, 0.60f, 0, 1},
    {"Segar",            -87.0f,  29.0f, 1.5f, 0.54f, 0, 1},
    {"East Balam",       -54.0f, -12.0f, 2.4f, 0.78f, 0, 1},
    {"West Balam",       -66.0f, -22.0f, 2.3f, 0.74f, 0, 1},
    {"Highland Kingdom", -71.0f,  -6.0f, 1.7f, 0.52f, 0, 1},
    {"Paz River Valley", -60.0f, -34.0f, 1.8f, 0.50f, 0, 1},
    {"Calderon Ruins",   -64.0f, -44.0f, 0.9f, 0.16f, 0, 1},
    {"Bayam/Rorsted",    -54.0f,  18.0f, 2.0f, 0.82f, 0, 1},
    {"Gargas Arch.",     -41.0f,  35.0f, 1.2f, 0.46f, 0, 1},
    {"Sonia Island",     -38.0f,  27.0f, 1.3f, 0.52f, 0, 1},
    {"Bansy Harbor",     -35.0f,  29.0f, 1.3f, 0.54f, 0, 1},
    {"Oravi Island",     -26.0f,  23.0f, 1.2f, 0.44f, 0, 1},
    {"Berserk Vortex",   -16.0f,  28.0f, 0.0f, 0.00f, 0, 0},
    {"Sea of Ruins",     -20.0f,  42.0f, 0.0f, 0.00f, 0, 0},
    {"Fog Sea Arch.",   -145.0f,  24.0f, 1.2f, 0.34f, 0, 1},
    {"Abyss Entrance",  -165.0f,  10.0f, 0.0f, 0.00f, 0, 0},
    {"Primitive Island",-138.0f,  12.0f, 0.9f, 0.22f, 0, 1},
    {"City of Silver",    40.0f,  18.0f, 2.2f, 1.00f, 1, 1},
    {"City of the Moon",  52.0f,   8.0f, 1.6f, 0.76f, 1, 1},
    {"Giant King Court",  26.0f,  36.0f, 1.0f, 0.14f, 0, 1},
    {"Chernobyl",         48.0f,  42.0f, 1.0f, 0.10f, 0, 1},
    {"Western Mist Seal",114.0f,  30.0f, 2.4f, 0.38f, 0, 1},
};
static const int NUM_HUBS = (int)(sizeof(HUBS) / sizeof(HUBS[0]));

typedef struct { float lat0, lon0, lat1, lon1, inten; } RoadDef;
static const RoadDef ROADS[] = {
    {42.0f, -70.0f, 44.0f, -67.0f, 0.34f},
    {42.0f, -70.0f, 40.0f, -62.0f, 0.32f},
    {42.0f, -70.0f, 41.0f, -74.0f, 0.30f},
    {44.0f, -67.0f, 46.0f, -66.0f, 0.26f},
    {41.0f, -74.0f, 42.0f, -96.0f, 0.26f},
    {42.0f, -96.0f, 28.0f,-102.0f, 0.22f},
    {42.0f, -96.0f, 60.0f, -95.0f, 0.20f},
    {41.0f, -74.0f, 31.0f, -83.0f, 0.24f},
    {31.0f, -83.0f, 28.0f, -79.0f, 0.22f},
    {31.0f, -83.0f, 29.0f, -87.0f, 0.22f},
};
static const int NUM_ROADS = (int)(sizeof(ROADS) / sizeof(ROADS[0]));

typedef struct { float r, g, b; } Vec3;
static inline Vec3 v3(float r, float g, float b) { Vec3 o = {r, g, b}; return o; }
static inline Vec3 vmix(Vec3 a, Vec3 b, float t) {
    t = clampf(t, 0.0f, 1.0f);
    return v3(lerpf(a.r, b.r, t), lerpf(a.g, b.g, t), lerpf(a.b, b.b, t));
}

static void write_ppm(const char *path, int w, int h, const uint8_t *rgb) {
    FILE *f = fopen(path, "wb");
    if (!f) { perror(path); exit(1); }
    fprintf(f, "P6\n%d %d\n255\n", w, h);
    fwrite(rgb, 1, (size_t)w * (size_t)h * 3u, f);
    fclose(f);
}

static void write_pgm(const char *path, int w, int h, const uint8_t *g) {
    FILE *f = fopen(path, "wb");
    if (!f) { perror(path); exit(1); }
    fprintf(f, "P5\n%d %d\n255\n", w, h);
    fwrite(g, 1, (size_t)w * (size_t)h, f);
    fclose(f);
}

static inline void sphere_vec(float lon_deg, float lat_deg, float *x, float *y, float *z) {
    float lr = lat_deg * (float)M_PI / 180.0f;
    float nr = lon_deg * (float)M_PI / 180.0f;
    float cl = cosf(lr);
    *x = cl * cosf(nr);
    *y = sinf(lr);
    *z = cl * sinf(nr);
}

int main(int argc, char **argv) {
    const char *prefix = (argc > 1) ? argv[1] : "/tmp/lotm_globe";
    init_noise(13490728u);

    /* --- PASS 1: Day Satellite Albedo + Elevation (1536 x 768) --- */
    printf("[bake] Computing %dx%d elevation & biome fields...\n", DAY_W, DAY_H);
    float *elev_buf = (float *)malloc((size_t)DAY_W * DAY_H * sizeof(float));
    SampleInfo *sbuf = (SampleInfo *)malloc((size_t)DAY_W * DAY_H * sizeof(SampleInfo));
    uint8_t *day_rgb = (uint8_t *)malloc((size_t)DAY_W * DAY_H * 3);
    if (!elev_buf || !sbuf || !day_rgb) { fprintf(stderr, "OOM\n"); return 1; }

    for (int py = 0; py < DAY_H; py++) {
        float lat = 90.0f - ((py + 0.5f) / (float)DAY_H) * 180.0f;
        for (int px = 0; px < DAY_W; px++) {
            float lon = ((px + 0.5f) / (float)DAY_W) * 360.0f - 180.0f;
            float sx, sy, sz;
            sphere_vec(lon, lat, &sx, &sy, &sz);
            SampleInfo info = eval_planet(lon, lat, sx, sy, sz);
            size_t idx = (size_t)py * DAY_W + px;
            elev_buf[idx] = info.elev;
            sbuf[idx] = info;
        }
    }

    int mismatches = 0;
    for (int i = 0; i < NUM_HUBS; i++) {
        float sx, sy, sz;
        sphere_vec(HUBS[i].lon, HUBS[i].lat, &sx, &sy, &sz);
        SampleInfo info = eval_planet(HUBS[i].lon, HUBS[i].lat, sx, sy, sz);
        int is_land = info.elev > 0.0f ? 1 : 0;
        if (is_land != HUBS[i].expect_land) {
            mismatches++;
            printf("  MISMATCH %-18s (%6.1f,%5.1f) elev=%+.3f\n",
                   HUBS[i].name, HUBS[i].lon, HUBS[i].lat, info.elev);
        }
    }
    printf("[verify] Total terrain mismatches: %d / %d\n", mismatches, NUM_HUBS);

    for (int py = 0; py < DAY_H; py++) {
        float lat = 90.0f - ((py + 0.5f) / (float)DAY_H) * 180.0f;
        float abslat = fabsf(lat);
        int pym = py > 0 ? py - 1 : 0;
        int pyp = py < DAY_H - 1 ? py + 1 : DAY_H - 1;
        float coslat = fmaxf(0.28f, cosf(lat * (float)M_PI / 180.0f));

        for (int px = 0; px < DAY_W; px++) {
            float lon = ((px + 0.5f) / (float)DAY_W) * 360.0f - 180.0f;
            float sx, sy, sz;
            sphere_vec(lon, lat, &sx, &sy, &sz);

            size_t idx = (size_t)py * DAY_W + px;
            const SampleInfo *si = &sbuf[idx];
            float h = si->elev;

            float n1 = fbm3(sx * 10.5f + 5.2f, sy * 10.5f - 1.3f, sz * 10.5f + 2.7f, 4, 2.10f, 0.52f);
            float n2 = fbm3(sx * 30.0f - 2.1f, sy * 30.0f + 3.4f, sz * 30.0f - 0.8f, 3, 2.12f, 0.50f);
            float n3 = ridged3(sx * 24.0f + 1.4f, sy * 24.0f - 2.8f, sz * 24.0f + 3.2f, 3);

            int pxm = (px + DAY_W - 1) % DAY_W;
            int pxp = (px + 1) % DAY_W;
            float hL = elev_buf[(size_t)py * DAY_W + pxm];
            float hR = elev_buf[(size_t)py * DAY_W + pxp];
            float hU = elev_buf[(size_t)pym * DAY_W + px];
            float hD = elev_buf[(size_t)pyp * DAY_W + px];
            float dx = (hR - hL) * 20.0f / coslat;
            float dy = (hD - hU) * 20.0f;
            float havg = 0.25f * (hL + hR + hU + hD);
            float ao = clampf(1.0f - (havg - h) * 5.2f, 0.66f, 1.12f);

            float nx = -dx, ny = dy, nz = 1.0f;
            float nlen = sqrtf(nx * nx + ny * ny + nz * nz);
            nx /= nlen; ny /= nlen; nz /= nlen;
            float ndl = nx * (-0.50f) + ny * (0.44f) + nz * 0.75f;
            float shade = lerpf(0.68f, 1.18f, clampf(ndl, 0.0f, 1.0f));

            Vec3 col;
            if (h <= 0.0f) {
                float d = clampf(-h, 0.0f, 1.0f);
                Vec3 c_abyss = v3(0.020f, 0.068f, 0.130f); /* #051121 */
                Vec3 c_deep  = v3(0.036f, 0.145f, 0.258f); /* #092542 */
                Vec3 c_mid   = v3(0.062f, 0.255f, 0.390f);
                Vec3 c_shelf = v3(0.118f, 0.428f, 0.535f); /* #1e6d88 */
                Vec3 c_shoal = v3(0.205f, 0.605f, 0.660f);

                if (d < 0.07f)      col = vmix(c_shoal, c_shelf, d / 0.07f);
                else if (d < 0.23f) col = vmix(c_shelf, c_mid, (d - 0.07f) / 0.16f);
                else if (d < 0.56f) col = vmix(c_mid, c_deep, (d - 0.23f) / 0.33f);
                else                col = vmix(c_deep, c_abyss, (d - 0.56f) / 0.44f);

                /* Deep indigo sinuous abyssal trench */
                if (si->trench > 0.01f) {
                    col = vmix(col, v3(0.012f, 0.030f, 0.075f), si->trench * 0.72f);
                }

                float oshade = lerpf(0.84f, 1.15f, clampf(ndl, 0.0f, 1.0f));
                col.r *= oshade * (0.93f + 0.10f * n1);
                col.g *= oshade * (0.94f + 0.10f * n1);
                col.b *= oshade * (0.96f + 0.08f * n1);
                float foam = smoothstep(-0.015f, -0.002f, h) * (0.24f + 0.24f * n2);
                col = vmix(col, v3(0.75f, 0.87f, 0.92f), foam * (1.0f - si->w_polar));
            } else {
                float moisture = clampf(0.55f + 0.46f * fbm3(sx * 3.4f - 3.3f, sy * 3.4f + 1.2f, sz * 3.4f + 4.5f, 4, 2.05f, 0.5f)
                                        + 0.22f * cosf(lat * (float)M_PI / 90.0f) - 0.26f * smoothstep(16.0f, 32.0f, abslat),
                                        0.0f, 1.0f);

                Vec3 c_sand   = v3(0.71f, 0.62f, 0.45f);
                Vec3 c_jung   = v3(0.08f, 0.25f, 0.11f); /* lush deep emerald rainforest */
                Vec3 c_forest = v3(0.15f, 0.32f, 0.14f); /* Loen emerald hills */
                Vec3 c_grass  = v3(0.31f, 0.42f, 0.19f); /* Intis olive/vineyard plains */
                Vec3 c_golden = v3(0.56f, 0.47f, 0.25f); /* Feynapotter fertile golden basins */
                Vec3 c_desert = v3(0.68f, 0.54f, 0.35f); /* warm arid ochre */
                Vec3 c_taiga  = v3(0.17f, 0.25f, 0.18f); /* Feysac dark spruce taiga */
                Vec3 c_tundra = v3(0.42f, 0.43f, 0.37f);
                Vec3 c_rock   = v3(0.33f, 0.31f, 0.29f); /* realistic dark brownish-slate rock */
                Vec3 c_snow   = v3(0.89f, 0.92f, 0.95f);

                Vec3 std_col = vmix(c_desert, c_grass, smoothstep(0.20f, 0.50f, moisture));
                std_col = vmix(std_col, c_forest, smoothstep(0.50f, 0.78f, moisture));
                /* Tropical emerald Balam */
                float trop = smoothstep(23.0f, 3.0f, abslat);
                std_col = vmix(std_col, c_jung, trop * smoothstep(0.38f, 0.72f, moisture) * 0.92f);
                /* Regional satellite nuances */
                std_col = vmix(std_col, v3(0.34f, 0.44f, 0.20f), ellipse_blob(lon, lat, 42.0f, -96.0f, 9.0f, 12.0f, 0, 0.35f) * 0.42f);
                std_col = vmix(std_col, c_golden, ellipse_blob(lon, lat, 28.0f, -104.0f, 8.5f, 13.0f, -10.0f, 0.35f) * 0.60f);
                std_col = vmix(std_col, v3(0.15f, 0.35f, 0.16f), ellipse_blob(lon, lat, 43.0f, -69.0f, 6.5f, 8.5f, 10.0f, 0.35f) * 0.58f);
                /* Subtle lush green floodplains flanking rivers */
                std_col = vmix(std_col, v3(0.17f, 0.34f, 0.15f), smoothstep(0.05f, 0.4f, si->river) * 0.45f);
                /* Boreal Feysac & Patagonian steppe */
                std_col = vmix(std_col, c_taiga, smoothstep(49.0f, 60.0f, lat) * 0.85f);
                std_col = vmix(std_col, c_tundra, smoothstep(59.0f, 68.0f, lat) * 0.72f);
                std_col = vmix(std_col, v3(0.45f, 0.41f, 0.32f), smoothstep(-30.0f, -48.0f, lat) * 0.68f);

                /* --- FORSAKEN LAND: rich volcanic slate, ash badlands, pale gray canyons --- */
                Vec3 f_obsidian = v3(0.15f, 0.15f, 0.17f);
                Vec3 f_ash      = v3(0.25f, 0.24f, 0.26f);
                Vec3 f_badland  = v3(0.35f, 0.32f, 0.31f);
                Vec3 f_pale     = v3(0.55f, 0.56f, 0.59f);
                Vec3 for_col = vmix(f_obsidian, f_ash, clampf(0.52f + n1 * 0.65f, 0.0f, 1.0f));
                for_col = vmix(for_col, f_badland, smoothstep(-0.10f, 0.45f, n1 * 0.7f + (n3 - 0.5f) * 0.45f) * 0.50f);
                for_col = vmix(for_col, f_pale, smoothstep(0.35f, 0.82f, si->mtn_belt * si->ridge) * 0.90f);
                /* Subtle crimson/amber volcanic rift glow */
                if (si->ember > 0.01f) {
                    Vec3 ember_c = vmix(v3(0.62f, 0.14f, 0.05f), v3(0.95f, 0.48f, 0.10f), clampf(si->ember * 1.45f, 0.0f, 1.0f));
                    for_col = vmix(for_col, ember_c, si->ember * 0.88f);
                }

                /* --- WESTERN CONTINENT: dramatic emerald valleys, amber steppe, pale mist --- */
                Vec3 w_valley  = v3(0.11f, 0.30f, 0.18f);
                Vec3 w_jade    = v3(0.20f, 0.38f, 0.27f);
                Vec3 w_steppe  = v3(0.58f, 0.47f, 0.28f);
                Vec3 w_mist    = v3(0.66f, 0.73f, 0.76f);
                Vec3 west_col  = vmix(w_valley, w_jade, clampf(0.5f + n1 * 0.7f, 0.0f, 1.0f));
                float steppe_m = smoothstep(30.0f, 44.0f, lat) * smoothstep(126.0f, 94.0f, lon) * (0.65f + 0.35f * (n1 * 0.5f + 0.5f));
                west_col = vmix(west_col, w_steppe, steppe_m * 0.78f);
                /* Subtle cool silvery mist tint strongest toward the western seal */
                float seal_tint = 0.14f + 0.18f * smoothstep(115.0f, 78.0f, lon) + 0.08f * smoothstep(0.1f, 0.5f, n1);
                west_col = vmix(west_col, w_mist, clampf(seal_tint, 0.0f, 0.40f));

                col = std_col;
                col = vmix(col, for_col, clampf(si->w_forsaken * 1.15f, 0.0f, 1.0f));
                col = vmix(col, west_col, clampf(si->w_western * 1.12f, 0.0f, 1.0f));

                /* High-frequency satellite canopy / soil grain */
                float grain = 0.86f + 0.24f * n2 + 0.09f * (n3 - 0.5f);
                col.r *= grain; col.g *= grain; col.b *= grain;

                /* Coastal beach / cliff variation */
                float beach = smoothstep(0.036f, 0.004f, h) * (1.0f - si->mtn_belt) * (1.0f - si->w_forsaken * 0.80f);
                col = vmix(col, c_sand, beach * 0.56f);

                /* Sharp granite/slate rock on steep mountain ridges */
                float r_fac = si->mtn_belt * si->ridge;
                float rock_m = smoothstep(0.24f, 0.52f, r_fac + h * 0.32f) * (1.0f - si->w_forsaken * 0.35f);
                col = vmix(col, c_rock, rock_m * 0.85f);

                /* Crisp snow ONLY on highest sharp ridge crests (no marshmallow blobs!) */
                float snow_line = 0.60f - 0.26f * smoothstep(32.0f, 68.0f, abslat) + 0.08f * n1;
                float snow_val  = h * 0.72f + r_fac * 0.48f;
                float snow_m = smoothstep(snow_line, snow_line + 0.12f, snow_val);
                Vec3 local_snow = vmix(c_snow, v3(0.72f, 0.74f, 0.78f), si->w_forsaken * 0.52f);
                col = vmix(col, local_snow, snow_m * (1.0f - si->ember * 0.85f));

                /* Polar Ice Caps */
                if (si->w_polar > 0.04f) {
                    Vec3 ice_c = vmix(v3(0.78f, 0.85f, 0.91f), v3(0.94f, 0.96f, 0.99f), clampf(h * 1.4f + 0.35f, 0.0f, 1.0f));
                    col = vmix(col, ice_c, smoothstep(0.08f, 0.50f, si->w_polar));
                }

                /* Subtle rivers */
                if (si->river > 0.05f) {
                    col = vmix(col, v3(0.08f, 0.28f, 0.42f), si->river * 0.72f);
                }

                float s_eff = lerpf(shade * ao, 1.08f, si->ember * 0.72f);
                col.r *= s_eff; col.g *= s_eff; col.b *= s_eff;
            }

            day_rgb[idx * 3 + 0] = (uint8_t)clampf(col.r * 255.0f, 0.0f, 255.0f);
            day_rgb[idx * 3 + 1] = (uint8_t)clampf(col.g * 255.0f, 0.0f, 255.0f);
            day_rgb[idx * 3 + 2] = (uint8_t)clampf(col.b * 255.0f, 0.0f, 255.0f);
        }
    }

    char path[512];
    snprintf(path, sizeof(path), "%s_day.ppm", prefix);
    write_ppm(path, DAY_W, DAY_H, day_rgb);
    free(elev_buf);
    free(sbuf);
    free(day_rgb);

    /* --- PASS 2: Bump / Specular / City Lights (1024 x 512) --- */
    printf("[bake] Computing %dx%d bump/specular/lights map...\n", MAP_W, MAP_H);
    uint8_t *bump_rgb = (uint8_t *)malloc((size_t)MAP_W * MAP_H * 3);
    if (!bump_rgb) { fprintf(stderr, "OOM\n"); return 1; }

    for (int py = 0; py < MAP_H; py++) {
        float lat = 90.0f - ((py + 0.5f) / (float)MAP_H) * 180.0f;
        float coslat = fmaxf(0.25f, cosf(lat * (float)M_PI / 180.0f));
        for (int px = 0; px < MAP_W; px++) {
            float lon = ((px + 0.5f) / (float)MAP_W) * 360.0f - 180.0f;
            float sx, sy, sz;
            sphere_vec(lon, lat, &sx, &sy, &sz);

            SampleInfo si = eval_planet(lon, lat, sx, sy, sz);

            float r_val = (si.elev <= 0.0f)
                ? clampf(127.0f * (1.0f + si.elev), 0.0f, 127.0f)
                : clampf(128.0f + 127.0f * si.elev, 128.0f, 255.0f);

            float g_val = 0.0f;
            if (si.elev <= 0.0f) {
                g_val = 255.0f * (1.0f - smoothstep(0.08f, 0.45f, si.w_polar));
            } else if (si.river > 0.25f) {
                g_val = 200.0f * si.river;
            }

            float lights = 0.0f;
            if (si.elev > 0.0f && si.w_polar < 0.35f) {
                /* High-frequency twinkling urban cluster breakup */
                float spark = fbm3(sx * 120.0f + 1.1f, sy * 120.0f - 2.3f, sz * 120.0f + 0.7f, 2, 2.2f, 0.5f);
                float sprawl = smoothstep(-0.20f, 0.44f, spark);

                for (int i = 0; i < NUM_HUBS; i++) {
                    if (HUBS[i].intensity <= 0.01f) continue;
                    float dy = lat - HUBS[i].lat;
                    if (fabsf(dy) > HUBS[i].radius * 1.45f) continue;
                    float dx = dlon(lon, HUBS[i].lon) * coslat;
                    float dist = sqrtf(dx * dx + dy * dy);
                    if (dist < HUBS[i].radius * 1.40f) {
                        float t = dist / HUBS[i].radius;
                        float core = expf(-t * t * 4.5f);
                        float halo = expf(-t * t * 1.35f) * (0.18f + 0.82f * sprawl);
                        float val = HUBS[i].intensity * (core + 0.68f * halo);
                        if (HUBS[i].is_pale) {
                            val = HUBS[i].intensity * (expf(-t * t * 6.0f) * 1.18f + 0.26f * halo);
                        }
                        lights = fmaxf(lights, val);
                    }
                }

                float r_noise = smoothstep(-0.12f, 0.42f, fbm3(sx * 68.0f, sy * 68.0f, sz * 68.0f, 2, 2.15f, 0.5f));
                for (int i = 0; i < NUM_ROADS; i++) {
                    float rd = capsule_blob(lon, lat, ROADS[i].lat0, ROADS[i].lon0,
                                            ROADS[i].lat1, ROADS[i].lon1, 0.28f, 0.45f);
                    if (rd > 0.01f) {
                        lights = fmaxf(lights, rd * ROADS[i].inten * (0.30f + 0.70f * r_noise));
                    }
                }

                float speck_n = fbm3(sx * 165.0f - 4.2f, sy * 165.0f + 1.8f, sz * 165.0f + 3.1f, 2, 2.1f, 0.5f);
                float speck = smoothstep(0.48f, 0.76f, speck_n);
                float habit = 0.0f;
                if (si.w_north > 0.4f && lat > 20.0f && lat < 58.0f) habit = 0.36f;
                if (si.w_south > 0.4f && lat > -40.0f && lat < 6.0f) habit = 0.24f;
                if (si.w_western > 0.4f && lat > 12.0f && lat < 46.0f) habit = 0.20f;
                lights = fmaxf(lights, speck * habit * (1.0f - smoothstep(0.32f, 0.62f, si.mtn_belt * si.ridge)));
                lights = fmaxf(lights, si.ember * 0.45f);
            }

            size_t idx = ((size_t)py * MAP_W + px) * 3u;
            bump_rgb[idx + 0] = (uint8_t)clampf(r_val, 0.0f, 255.0f);
            bump_rgb[idx + 1] = (uint8_t)clampf(g_val, 0.0f, 255.0f);
            bump_rgb[idx + 2] = (uint8_t)clampf(lights * 255.0f, 0.0f, 255.0f);
        }
    }

    snprintf(path, sizeof(path), "%s_bump.ppm", prefix);
    write_ppm(path, MAP_W, MAP_H, bump_rgb);
    free(bump_rgb);

    /* --- PASS 3: Atmospheric Clouds + Berserk Sea Vortex + Organic Western Mist Veil --- */
    printf("[bake] Computing %dx%d atmospheric clouds & organic mist veil...\n", MAP_W, MAP_H);
    uint8_t *cld_rgb = (uint8_t *)malloc((size_t)MAP_W * MAP_H * 3);
    uint8_t *cld_a   = (uint8_t *)malloc((size_t)MAP_W * MAP_H);
    if (!cld_rgb || !cld_a) { fprintf(stderr, "OOM\n"); return 1; }

    for (int py = 0; py < MAP_H; py++) {
        float lat = 90.0f - ((py + 0.5f) / (float)MAP_H) * 180.0f;
        float abslat = fabsf(lat);
        for (int px = 0; px < MAP_W; px++) {
            float lon = ((px + 0.5f) / (float)MAP_W) * 360.0f - 180.0f;
            float sx, sy, sz;
            sphere_vec(lon, lat, &sx, &sy, &sz);

            /* Swirled trade-wind global cloud deck */
            float wx = fbm3(sx * 2.6f + 3.1f, sy * 4.8f - 1.4f, sz * 2.6f + 0.9f, 4, 2.08f, 0.52f);
            float wy = fbm3(sx * 2.6f - 1.7f, sy * 4.8f + 2.8f, sz * 2.6f - 2.2f, 4, 2.08f, 0.52f);
            float c_noise = fbm3(sx * 3.8f + wx * 1.35f, sy * 6.5f + wy * 0.95f, sz * 3.8f - wx * 0.95f, 5, 2.12f, 0.54f);
            float c_fine  = fbm3(sx * 12.0f + wy * 1.0f, sy * 16.0f, sz * 12.0f + wx * 1.0f, 3, 2.12f, 0.50f);

            float itcz = expf(-powf(lat / 11.0f, 2.0f)) * 0.20f;
            float jet  = expf(-powf((abslat - 48.0f) / 15.0f, 2.0f)) * 0.22f;
            float sub_clear = expf(-powf((abslat - 24.0f) / 10.5f, 2.0f)) * 0.14f;

            float cloud = smoothstep(0.05f - itcz - jet + sub_clear, 0.45f - itcz * 0.35f - jet * 0.35f, c_noise + 0.20f * c_fine);
            cloud *= 0.72f;
            Vec3 rgb = v3(0.97f, 0.98f, 1.00f);

            /* --- Berserk Sea Churning Storm Vortex (turbulent asymmetric hurricane!) --- */
            float b_cos = cosf(28.0f * (float)M_PI / 180.0f);
            float bx = dlon(lon, -16.0f) * b_cos;
            float by = lat - 28.0f;
            float br = sqrtf(bx * bx + by * by);
            if (br < 28.0f) {
                float theta = atan2f(by, bx);
                float turb = fbm3(sx * 9.0f + wx * 1.4f, sy * 9.0f + wy * 1.4f, sz * 9.0f, 4, 2.15f, 0.55f);
                float br_w = br + wx * 5.2f + wy * 3.8f + turb * 3.2f;
                /* Layered asymmetric rainbands instead of uniform propeller */
                float s1 = sinf(theta * 2.0f - br * 0.42f + wx * 4.5f + turb * 2.6f) * 0.5f + 0.5f;
                float s2 = sinf(theta * 3.0f - br * 0.68f - wy * 3.6f + turb * 3.2f) * 0.5f + 0.5f;
                float bands = clampf(powf(s1, 1.2f) * 0.65f + powf(s2, 1.6f) * 0.55f, 0.0f, 1.0f);
                float eyewall = smoothstep(24.0f, 5.5f, br_w) * (1.0f - smoothstep(3.0f, 0.7f, br) * 0.85f);
                float outer_core = smoothstep(14.0f, 2.5f, br_w) * 0.35f;
                float vortex = clampf(eyewall * (0.28f + 0.72f * bands) * (0.62f + 0.38f * (c_fine * 0.5f + 0.5f)) + outer_core, 0.0f, 0.90f);
                Vec3 storm_c = vmix(v3(0.74f, 0.80f, 0.88f), v3(0.95f, 0.96f, 0.99f), bands);
                rgb = vmix(rgb, storm_c, clampf(vortex * 1.1f, 0.0f, 1.0f));
                cloud = fmaxf(cloud, vortex * 0.92f);
            }

            /* --- Billowing Ethereal Silver-Gray Mist Wreath Around Western Continent --- */
            float m_lat_w = (lat - 30.0f) / 29.0f;
            float m_lon_w = dlon(lon, 114.0f) / 40.0f;
            float m_dist  = sqrtf(m_lat_w * m_lat_w + m_lon_w * m_lon_w);
            float mist_n1 = fbm3(sx * 4.4f + wx * 1.1f, sy * 4.4f + wy * 0.9f, sz * 4.4f - wx * 0.8f, 4, 2.1f, 0.54f);
            float mist_n2 = fbm3(sx * 10.5f - wy * 0.9f, sy * 10.5f + wx * 0.8f, sz * 10.5f, 3, 2.1f, 0.52f);
            float md_warp = m_dist + mist_n1 * 0.30f + mist_n2 * 0.12f;
            /* Wide feathery elliptical cloud ring (no hard coastline trace, no straight line!) */
            float wreath = smoothstep(0.32f, 0.78f, md_warp) * smoothstep(1.36f, 0.82f, md_warp);
            /* Extra ethereal buildup drifting off the western border facing Forsaken Land */
            float w_plume = ellipse_blob(lon + wx * 6.5f + mist_n1 * 8.0f, lat + wy * 5.0f, 30.0f, 78.0f, 22.0f, 10.5f, 8.0f, 0.65f);
            float haze = smoothstep(1.18f, 0.25f, md_warp) * 0.22f * clampf(0.55f + 0.45f * mist_n1, 0.0f, 1.0f);
            float mist_wisp = clampf(0.45f + 0.65f * mist_n1 + 0.32f * mist_n2, 0.0f, 1.0f);
            float mist_a = clampf(wreath * 0.58f * mist_wisp + w_plume * 0.52f * mist_wisp + haze, 0.0f, 0.72f);
            if (mist_a > 0.01f) {
                Vec3 mist_c = v3(0.84f, 0.89f, 0.95f);
                rgb = vmix(rgb, mist_c, clampf(mist_a * 1.25f, 0.0f, 1.0f));
                cloud = fmaxf(cloud, mist_a);
            }

            size_t idx = ((size_t)py * MAP_W + px);
            cld_rgb[idx * 3 + 0] = (uint8_t)clampf(rgb.r * 255.0f, 0.0f, 255.0f);
            cld_rgb[idx * 3 + 1] = (uint8_t)clampf(rgb.g * 255.0f, 0.0f, 255.0f);
            cld_rgb[idx * 3 + 2] = (uint8_t)clampf(rgb.b * 255.0f, 0.0f, 255.0f);
            cld_a[idx] = (uint8_t)clampf(cloud * 214.0f, 0.0f, 214.0f);
        }
    }

    snprintf(path, sizeof(path), "%s_clouds.ppm", prefix);
    write_ppm(path, MAP_W, MAP_H, cld_rgb);
    snprintf(path, sizeof(path), "%s_alpha.pgm", prefix);
    write_pgm(path, MAP_W, MAP_H, cld_a);
    free(cld_rgb);
    free(cld_a);

    printf("[bake] Done!\n");
    return mismatches > 0 ? 2 : 0;
}
