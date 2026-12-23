# Sefirah

An interactive **Lord of the Mysteries (Book 1)** Android game & grimoire — built completely offline with bespoke Victorian Gothic artwork, a playable 2D top-down world, procedural Web Audio, Spirit-Body-Thread VFX, swipe-driven mini-games, and a full encyclopedia of all 22 pathways, 220 sequences, and Book 1 characters by chapter.

## Features

- **Interactive 2D LOTM World (`world.js`, `world-data.js`)**
  - **5 interconnected zones:** Tingen City, Sefirah Castle (above the Gray Fog with all 22 Tarot Seats around the long bronze table), Backlund Gaslight District, The Five Seas, and the Forsaken Land of the Gods.
  - Floating 360° virtual thumbstick & tap-to-walk controls, dynamic gaslamp lighting, rain/fog/storms/ash weather, and an Atlas fast-travel minimap.
  - **Spirit Vision mode** revealing hidden footprints, Spirit Body Threads, secret relics, and enemy intent rings.
  - Pathway-specific spells, Flame Jump/Blink dash, 25 Book 1 NPCs, 5 multi-step quests, Roselle Diaries, and boss encounters (including Ince Zangwill's 0-08 Phantom & Amon's Monocle Avatar).
- **22 Standard Pathways & 220 Sequences (`data.js`, `app.js`)**
  - Painted Tarot deck cards with foil shimmer & 3D tilt, alternate names, Mythical Creature Forms, neighboring switchable paths, glowing vertical Sequence Ladder (9 → 0), swipe left/right between paths, and pull-down-to-dismiss.
- **Book 1 Chronicles (Ch. 1–1,394)**
  - 40 major characters across all 8 Volumes with faction/volume filters, sequence progressions, and a Wax Seal Spoiler Shield.
- **Trials & Rituals (`game.js`, `app.js`)**
  - Swipeable 3D Tarot Fate Deck (`PASS` / `UNSEAL` / `BIND`), Hermetic Rune-Tracing Rituals, Beyonder Boss Duel, Topaz Spirit Pendulum, Daily 3D Tarot Flip, and an Acting Method Potion Digestion Vial.
- **Procedural Audio & VFX (`audio.js`, `fx.js`)**
  - 100% offline Web Audio soundscape (cathedral pad, Gray Fog wind, rain, ocean surf, thunder, distant bells, footsteps, spell SFX, ascension gong) and 60fps Canvas Spirit-Thread trails, shockwaves, lightning, and Hermes runes.
- **Native Android Integration (`MainActivity.java`)**
  - Zero external Gradle/Maven dependencies, `minSdk 24` / `targetSdk 35`, OLED obsidian edge-to-edge layout, adaptive launcher icons, Pixel haptic feedback (`VibrationEffect`), native share sheet, and Android 13+ predictive back gesture support.

## Building the APK

Requires Java 11+, Android SDK (`platforms/android-35` and `build-tools/35.0.0`), `keytool`, and `zip`:

```bash
chmod +x build.sh
./build.sh
```

The signed APK is output to `Sefirah.apk`.

## Structure

- `AndroidManifest.xml`, `src/`, `res/` — Native Android WebView host & adaptive icons
- `assets/www/` — Offline game, UI, data, audio/FX engines, and embedded artwork
  - `world-data.js`, `world.js`, `world.css` — Playable 2D LOTM world
  - `game.js`, `game.css` — Swipe deck, rune rituals, and boss duels
  - `audio.js`, `fx.js` — Procedural Web Audio & Canvas VFX engines
  - `data.js`, `app.js`, `styles.css`, `index.html` — Grimoire shell, pathways, characters & Sefirot
