// Lord of the Mysteries — 2D Interactive World Data
// Authentic Book 1 zones, Tarot Table (all 22 Pathways), NPCs, Enemies, Relics, Diaries, Quests & Spells.

window.LOTM_WORLD_DATA = (() => {
  const ZONES = {
    tingen: {
      id: "tingen",
      name: "Tingen City",
      subtitle: "TINGEN CITY · 1349 · VOL. 1",
      width: 1800,
      height: 1400,
      sx: 900,
      sy: 1080,
      weather: "rain",
      mood: "tingen",
      floor: "cobble",
      footstep: "stone",
      palette: {
        bg: "#0b0e14",
        ground: "#161b24",
        groundAlt: "#1e2430",
        road: "#222936",
        accent: "#e6c373",
        ambientLight: "rgba(10, 14, 24, 0.56)",
        tint: "rgba(38, 52, 78, 0.14)",
        fogColor: "rgba(170, 185, 205, 0.14)",
        lampColor: "#f7b955",
        vignette: "rgba(4, 6, 12, 0.72)"
      },
      props: [
        { x: 810, y: 0, w: 180, h: 1400, kind: "road", label: "Iron Street" },
        { x: 0, y: 650, w: 1800, h: 140, kind: "road", label: "Daffodil Street" },
        { x: 690, y: 260, w: 420, h: 190, kind: "plaza", label: "St. Selena Plaza" },
        { x: 900, y: 720, r: 44, kind: "fountain", label: "Iron St. Fountain", color: "#8ba6c9" },
        { x: 850, y: 40, w: 100, h: 55, kind: "arch", label: "Cathedral Gate" },
        { x: 1620, y: 660, w: 80, h: 130, kind: "arch", label: "Steam Train Arch" },
        { x: 740, y: 980, w: 60, h: 24, kind: "bench" },
        { x: 1000, y: 980, w: 60, h: 24, kind: "bench" },
        { x: 650, y: 840, r: 24, kind: "tree" },
        { x: 1150, y: 840, r: 24, kind: "tree" },
        { x: 650, y: 550, r: 22, kind: "tree" },
        { x: 1150, y: 550, r: 22, kind: "tree" }
      ],
      buildings: [
        { x: 780, y: 90, w: 240, h: 170, label: "St. Selena Cathedral", kind: "cathedral" },
        { x: 140, y: 150, w: 300, h: 160, label: "Blackthorn Security Co.", kind: "office" },
        { x: 1300, y: 170, w: 280, h: 180, label: "Tingen Library", kind: "library" },
        { x: 140, y: 810, w: 260, h: 150, label: "Divination Club", kind: "club" },
        { x: 1340, y: 820, w: 250, h: 160, label: "Moretti Apartment", kind: "apartment" },
        { x: 160, y: 1110, w: 210, h: 140, label: "Zouteland Rowhouses", kind: "house" },
        { x: 1390, y: 1120, w: 210, h: 140, label: "Iron St. Watchhouse", kind: "house" }
      ],
      lamps: [
        { x: 785, y: 310, color: "#f7b955", r: 160 },
        { x: 1015, y: 310, color: "#f7b955", r: 160 },
        { x: 465, y: 340, color: "#f7b955", r: 150 },
        { x: 1270, y: 365, color: "#f0b454", r: 150 },
        { x: 790, y: 635, color: "#f7b955", r: 165 },
        { x: 1010, y: 635, color: "#f7b955", r: 165 },
        { x: 790, y: 805, color: "#f7b955", r: 160 },
        { x: 1010, y: 805, color: "#f7b955", r: 160 },
        { x: 430, y: 820, color: "#f5b04f", r: 145 },
        { x: 1315, y: 830, color: "#f5b04f", r: 145 },
        { x: 785, y: 1050, color: "#f7b955", r: 170 },
        { x: 1015, y: 1050, color: "#f7b955", r: 170 },
        { x: 1560, y: 720, color: "#e8a84b", r: 160 },
        { x: 240, y: 660, color: "#e8a84b", r: 145 }
      ],
      portals: [
        {
          x: 900,
          y: 365,
          r: 36,
          targetZone: "sefirah",
          tx: 900,
          ty: 1180,
          label: "Gray Fog Gate → Sefirah Castle",
          color: "#a8c7f0"
        },
        {
          x: 1660,
          y: 720,
          r: 36,
          targetZone: "backlund",
          tx: 210,
          ty: 720,
          label: "Steam Train Arch → Backlund",
          color: "#e6c373"
        }
      ]
    },

    sefirah: {
      id: "sefirah",
      name: "Sefirah Castle",
      subtitle: "ABOVE THE GRAY FOG · SEFIRAH CASTLE",
      width: 1800,
      height: 1400,
      sx: 900,
      sy: 1180,
      weather: "starlight",
      mood: "sefirah",
      floor: "marble",
      footstep: "marble",
      palette: {
        bg: "#090c14",
        ground: "#151a28",
        groundAlt: "#1e2538",
        road: "#242d42",
        accent: "#d9e3f5",
        ambientLight: "rgba(18, 22, 36, 0.36)",
        tint: "rgba(140, 168, 215, 0.14)",
        fogColor: "rgba(210, 220, 240, 0.24)",
        lampColor: "#dce7ff",
        vignette: "rgba(8, 10, 18, 0.58)"
      },
      props: [
        { x: 350, y: 180, w: 1100, h: 870, kind: "platform", label: "Hall Above the Fog" },
        { x: 800, y: 1050, w: 200, h: 290, kind: "bridge", label: "Floating Stone Bridge" },
        { x: 800, y: 80, w: 200, h: 105, kind: "bridge", label: "North Fog Span" },
        { x: 180, y: 550, w: 170, h: 130, kind: "bridge", label: "West Crimson Span" },
        { x: 1450, y: 550, w: 170, h: 130, kind: "bridge", label: "East Storm Span" },
        { x: 900, y: 615, r: 300, kind: "circle", label: "Celestial Astrolabe", color: "#e6c373" }
      ],
      buildings: [
        { x: 815, y: 310, w: 170, h: 610, label: "Bronze Tarot Table", kind: "table" },
        { x: 420, y: 230, w: 72, h: 72, label: "Fog Pillar", kind: "pillar" },
        { x: 1308, y: 230, w: 72, h: 72, label: "Fog Pillar", kind: "pillar" },
        { x: 420, y: 920, w: 72, h: 72, label: "Fog Pillar", kind: "pillar" },
        { x: 1308, y: 920, w: 72, h: 72, label: "Fog Pillar", kind: "pillar" }
      ],
      tarotChairs: [
        // Head of the table — Mr. Fool
        { x: 900, y: 248, pathwayId: "fool", seatName: "The Fool · Mr. Fool", roman: "0", side: "head" },

        // Left side — 10 Pathway Chairs symmetrically spaced (y = 363 .. 867, step 56)
        { x: 755, y: 363, pathwayId: "visionary", seatName: "Justice · Visionary", roman: "III", side: "left" },
        { x: 755, y: 419, pathwayId: "tyrant", seatName: "Hanged Man · Tyrant", roman: "V", side: "left" },
        { x: 755, y: 475, pathwayId: "sun", seatName: "The Sun · Sun", roman: "IV", side: "left" },
        { x: 755, y: 531, pathwayId: "door", seatName: "Magician · Door", roman: "II", side: "left" },
        { x: 755, y: 587, pathwayId: "justiciar", seatName: "Judgement · Justiciar", roman: "XIX", side: "left" },
        { x: 755, y: 643, pathwayId: "moon", seatName: "The Moon · Moon", roman: "XXI", side: "left" },
        { x: 755, y: 699, pathwayId: "hermit", seatName: "The Hermit · Hermit", roman: "XIII", side: "left" },
        { x: 755, y: 755, pathwayId: "darkness", seatName: "The Star · Darkness", roman: "VIII", side: "left" },
        { x: 755, y: 811, pathwayId: "death", seatName: "Death · Ferryman", roman: "IX", side: "left" },
        { x: 755, y: 867, pathwayId: "twilight-giant", seatName: "Strength · Twilight", roman: "X", side: "left" },

        // Right side — 10 Pathway Chairs symmetrically spaced (y = 363 .. 867, step 56)
        { x: 1045, y: 363, pathwayId: "white-tower", seatName: "Tower · White Tower", roman: "VI", side: "right" },
        { x: 1045, y: 419, pathwayId: "hanged-man", seatName: "Sacrifice · Hanged Man", roman: "VII", side: "right" },
        { x: 1045, y: 475, pathwayId: "demoness", seatName: "Empress · Demoness", roman: "XI", side: "right" },
        { x: 1045, y: 531, pathwayId: "red-priest", seatName: "Chariot · Red Priest", roman: "XII", side: "right" },
        { x: 1045, y: 587, pathwayId: "paragon", seatName: "Hierophant · Paragon", roman: "XIV", side: "right" },
        { x: 1045, y: 643, pathwayId: "wheel-of-fortune", seatName: "Wheel · Fortune", roman: "XV", side: "right" },
        { x: 1045, y: 699, pathwayId: "abyss", seatName: "Devil · Abyss", roman: "XVI", side: "right" },
        { x: 1045, y: 755, pathwayId: "chained", seatName: "Temperance · Chained", roman: "XVII", side: "right" },
        { x: 1045, y: 811, pathwayId: "black-emperor", seatName: "Emperor · Black Emp.", roman: "XVIII", side: "right" },
        { x: 1045, y: 867, pathwayId: "mother", seatName: "Harvest · Mother", roman: "XX", side: "right" },

        // Foot of the table — The World
        { x: 900, y: 982, pathwayId: "error", seatName: "The World · Error", roman: "I", side: "foot" }
      ],
      lamps: [
        { x: 456, y: 266, color: "#dce7ff", r: 220 },
        { x: 1344, y: 266, color: "#dce7ff", r: 220 },
        { x: 456, y: 956, color: "#dce7ff", r: 220 },
        { x: 1344, y: 956, color: "#dce7ff", r: 220 },
        { x: 900, y: 248, color: "#f5dda2", r: 230 },
        { x: 900, y: 615, color: "#e6c373", r: 260 },
        { x: 900, y: 982, color: "#cfe0ff", r: 220 },
        { x: 900, y: 1210, color: "#c2d6f8", r: 190 }
      ],
      portals: [
        {
          x: 900,
          y: 1290,
          r: 36,
          targetZone: "tingen",
          tx: 900,
          ty: 450,
          label: "Return → Tingen City",
          color: "#f2cb79"
        },
        {
          x: 240,
          y: 615,
          r: 36,
          targetZone: "backlund",
          tx: 1060,
          ty: 1060,
          label: "Crimson Mist → Backlund",
          color: "#e07b87"
        },
        {
          x: 1560,
          y: 615,
          r: 36,
          targetZone: "seas",
          tx: 260,
          ty: 720,
          label: "Storm Tide → The Five Seas",
          color: "#6db3f2"
        },
        {
          x: 900,
          y: 125,
          r: 36,
          targetZone: "forsaken",
          tx: 900,
          ty: 1170,
          label: "Lightning Rift → Forsaken Land",
          color: "#b7c4ff"
        }
      ],
      tarotGathering: {
        title: "Tarot Club Gathering",
        subtitle: "Monday · Three O'Clock · Above the Gray Fog",
        reward: { coins: 25, digestion: 10, xp: 40, label: "Tarot Club Gathering" },
        lines: [
          { speaker: "Justice · Audrey Hall", color: "#cbd4e6", text: "\"Good afternoon, Mr. Fool!\" *curtsies gracefully beside Susie's quiet memory*" },
          { speaker: "The Hanged Man · Alger", color: "#5e9cdb", text: "*bows deeply* \"As always, Mr. Fool's timing suggests the currents of the Fifth Epoch are shifting once more.\"" },
          { speaker: "The Sun · Derrick Berg", color: "#f2c155", text: "\"Praise the Fool! Will the City of Silver finally glimpse the dawn this year?\"" },
          { speaker: "The Magician · Fors Wall", color: "#90b8db", text: "*glances nervously at the foot of the table* \"Good afternoon, Mr. Fool… please tell me Mr. World isn't taking another bounty today.\"" },
          { speaker: "Judgement · Xio Derecha", color: "#e0c988", text: "\"Good afternoon, Mr. Fool. Order holds firm across Backlund's shadow markets.\"" },
          { speaker: "The Moon · Emlyn White", color: "#e3687a", text: "\"Hmph! The glorious Sanguine Messiah is present—though I still need two more rare porcelain dolls.\"" },
          { speaker: "The Hermit · Cattleya", color: "#98a9de", text: "*adjusts heavy spectacles and bows* \"I bring fresh pages from Emperor Roselle's scattered diaries for Your perusal.\"" }
        ]
      }
    },

    backlund: {
      id: "backlund",
      name: "Backlund Gaslight District",
      subtitle: "BACKLUND · VOL. 2 & 4 · GREAT SMOG",
      width: 1800,
      height: 1400,
      sx: 210,
      sy: 720,
      weather: "fog",
      mood: "backlund",
      floor: "cobble",
      footstep: "stone",
      palette: {
        bg: "#0e0a0e",
        ground: "#1a171c",
        groundAlt: "#231e24",
        road: "#2a2329",
        accent: "#d98276",
        ambientLight: "rgba(18, 12, 18, 0.62)",
        tint: "rgba(165, 52, 68, 0.14)",
        fogColor: "rgba(210, 178, 152, 0.2)",
        lampColor: "#f0a94e",
        vignette: "rgba(10, 5, 10, 0.76)"
      },
      props: [
        { x: 0, y: 635, w: 1800, h: 135, kind: "road", label: "East Borough Way" },
        { x: 780, y: 0, w: 150, h: 610, kind: "canal", label: "Tussock Canal" },
        { x: 780, y: 790, w: 150, h: 610, kind: "canal", label: "Tussock Canal" },
        { x: 750, y: 610, w: 210, h: 180, kind: "bridge", label: "East Borough Bridge" },
        { x: 250, y: 360, w: 170, h: 100, kind: "plaza", label: "Mansion Courtyard" },
        { x: 1180, y: 350, w: 180, h: 110, kind: "plaza", label: "Harvest Square" },
        { x: 1620, y: 640, w: 85, h: 130, kind: "arch", label: "Pritz Harbor Express" },
        { x: 640, y: 600, r: 22, kind: "tree" },
        { x: 1060, y: 600, r: 22, kind: "tree" }
      ],
      buildings: [
        { x: 150, y: 140, w: 340, h: 200, label: "Empress Borough Mansion", kind: "mansion" },
        { x: 170, y: 1010, w: 300, h: 170, label: "Backlund Library", kind: "library" },
        { x: 1120, y: 150, w: 300, h: 185, label: "Harvest Church", kind: "cathedral" },
        { x: 1230, y: 1000, w: 280, h: 180, label: "Sanguine Crypt", kind: "crypt" },
        { x: 520, y: 390, w: 190, h: 130, label: "East Borough Tenement", kind: "house" },
        { x: 520, y: 860, w: 190, h: 130, label: "Cherwood Rowhouses", kind: "house" }
      ],
      lamps: [
        { x: 185, y: 635, color: "#f0a94e", r: 155 },
        { x: 420, y: 625, color: "#f0a94e", r: 165 },
        { x: 755, y: 615, color: "#ffbd59", r: 180 },
        { x: 965, y: 615, color: "#ffbd59", r: 180 },
        { x: 755, y: 785, color: "#ffbd59", r: 180 },
        { x: 965, y: 785, color: "#ffbd59", r: 180 },
        { x: 330, y: 375, color: "#f2ba66", r: 165 },
        { x: 1270, y: 365, color: "#f5c76e", r: 175 },
        { x: 330, y: 975, color: "#d67b87", r: 150 },
        { x: 1365, y: 970, color: "#c94c5e", r: 170 },
        { x: 1060, y: 1120, color: "#b6c9e8", r: 165 },
        { x: 1580, y: 700, color: "#e8a84b", r: 160 }
      ],
      portals: [
        {
          x: 110,
          y: 720,
          r: 36,
          targetZone: "tingen",
          tx: 1545,
          ty: 720,
          label: "Express Line → Tingen City",
          color: "#f2cb79"
        },
        {
          x: 1060,
          y: 1190,
          r: 36,
          targetZone: "sefirah",
          tx: 340,
          ty: 615,
          label: "Gray Fog Gate → Sefirah Castle",
          color: "#a8c7f0"
        },
        {
          x: 1660,
          y: 700,
          r: 36,
          targetZone: "seas",
          tx: 260,
          ty: 720,
          label: "Pritz Harbor → The Five Seas",
          color: "#6db3f2"
        }
      ]
    },

    seas: {
      id: "seas",
      name: "The Five Seas",
      subtitle: "SONIA & BERSERK SEAS · VOL. 3",
      width: 1800,
      height: 1400,
      sx: 260,
      sy: 720,
      weather: "storm",
      mood: "seas",
      floor: "harbor",
      footstep: "wood",
      palette: {
        bg: "#07111a",
        ground: "#0c2033",
        groundAlt: "#112b42",
        road: "#3d2f24",
        accent: "#6db3f2",
        ambientLight: "rgba(8, 16, 28, 0.56)",
        tint: "rgba(35, 92, 145, 0.14)",
        fogColor: "rgba(155, 195, 225, 0.16)",
        lampColor: "#f7c46a",
        vignette: "rgba(4, 10, 18, 0.72)"
      },
      props: [
        { x: 0, y: 0, w: 420, h: 1400, kind: "quay", label: "Bayam Harbor Quay" },
        { x: 420, y: 635, w: 340, h: 170, kind: "pier", label: "Main Harbor Pier" },
        { x: 760, y: 645, w: 490, h: 145, kind: "pier", label: "Storm Reef Walk" },
        { x: 660, y: 140, w: 460, h: 300, kind: "ship_deck", label: "The Future" },
        { x: 660, y: 950, w: 460, h: 300, kind: "ship_deck", label: "Golden Dream" },
        { x: 700, y: 440, w: 120, h: 205, kind: "pier", label: "North Gangplank" },
        { x: 700, y: 805, w: 120, h: 145, kind: "pier", label: "South Gangplank" },
        { x: 1120, y: 260, w: 130, h: 90, kind: "pier", label: "Reef Bridge" },
        { x: 1120, y: 1030, w: 110, h: 90, kind: "pier", label: "Bansy Span" },
        { x: 1240, y: 120, w: 440, h: 380, kind: "islet", label: "Lighthouse Reef" },
        { x: 1220, y: 920, w: 460, h: 380, kind: "islet", label: "Bansy Ruin Islet" },
        { x: 1250, y: 500, w: 430, h: 420, kind: "pier", label: "Outer Storm Shoal" }
      ],
      buildings: [
        { x: 60, y: 180, w: 220, h: 170, label: "Harbor Tavern", kind: "house" },
        { x: 60, y: 1020, w: 230, h: 170, label: "Cargo Warehouse", kind: "office" },
        { x: 780, y: 175, w: 210, h: 120, label: "The Future Cabin", kind: "ship_cabin" },
        { x: 780, y: 1090, w: 210, h: 120, label: "Golden Dream Cabin", kind: "ship_cabin" },
        { x: 1380, y: 180, w: 140, h: 140, label: "Storm Lighthouse", kind: "lighthouse" },
        { x: 1350, y: 1020, w: 200, h: 150, label: "Bansy Ruin Altar", kind: "ruin" }
      ],
      lamps: [
        { x: 310, y: 310, color: "#f7c46a", r: 165 },
        { x: 310, y: 720, color: "#f7c46a", r: 175 },
        { x: 560, y: 660, color: "#f7c46a", r: 165 },
        { x: 890, y: 325, color: "#9de38a", r: 165 },
        { x: 890, y: 1055, color: "#f5d787", r: 175 },
        { x: 1450, y: 250, color: "#d6ecff", r: 280 },
        { x: 1450, y: 985, color: "#d95f6e", r: 175 },
        { x: 1590, y: 700, color: "#8fb7ff", r: 185 },
        { x: 340, y: 1120, color: "#e6b460", r: 155 }
      ],
      portals: [
        {
          x: 135,
          y: 720,
          r: 36,
          targetZone: "backlund",
          tx: 1545,
          ty: 700,
          label: "Ferry → Backlund",
          color: "#d98276"
        },
        {
          x: 240,
          y: 455,
          r: 36,
          targetZone: "sefirah",
          tx: 1445,
          ty: 615,
          label: "Fog Beacon → Sefirah Castle",
          color: "#a8c7f0"
        },
        {
          x: 1630,
          y: 700,
          r: 36,
          targetZone: "forsaken",
          tx: 260,
          ty: 700,
          label: "Abyssal Rift → Forsaken Land",
          color: "#b7c4ff"
        }
      ]
    },

    forsaken: {
      id: "forsaken",
      name: "Forsaken Land of the Gods",
      subtitle: "CITY OF SILVER & AMON · VOL. 6–8",
      width: 1800,
      height: 1400,
      sx: 900,
      sy: 1180,
      weather: "ash",
      mood: "forsaken",
      floor: "ash",
      footstep: "ash",
      palette: {
        bg: "#070608",
        ground: "#121116",
        groundAlt: "#1a1820",
        road: "#222029",
        accent: "#d8e0f2",
        ambientLight: "rgba(8, 6, 12, 0.66)",
        tint: "rgba(130, 62, 74, 0.14)",
        fogColor: "rgba(145, 138, 155, 0.15)",
        lampColor: "#dfe9ff",
        vignette: "rgba(4, 3, 6, 0.8)"
      },
      props: [
        { x: 690, y: 290, w: 420, h: 120, kind: "steps", label: "Giant King's Court Steps" },
        { x: 1420, y: 700, r: 220, kind: "circle", label: "Clockwork Monocle Arena", color: "#c996f5" },
        { x: 330, y: 290, r: 260, kind: "plaza", label: "City of Silver Light", color: "#e6f0ff" },
        { x: 820, y: 410, w: 160, h: 900, kind: "road", label: "Lightning-Scarred Path" },
        { x: 120, y: 635, w: 1150, h: 130, kind: "road", label: "Ash Road" }
      ],
      buildings: [
        { x: 220, y: 180, w: 220, h: 220, label: "City of Silver Spire", kind: "spire" },
        { x: 680, y: 95, w: 440, h: 185, label: "Giant King's Court", kind: "ruin" },
        { x: 1190, y: 420, w: 68, h: 68, label: "Cracked Pillar", kind: "pillar" },
        { x: 1580, y: 420, w: 68, h: 68, label: "Cracked Pillar", kind: "pillar" },
        { x: 180, y: 1020, w: 140, h: 140, label: "Obsidian Monolith", kind: "monolith" },
        { x: 1420, y: 1080, w: 160, h: 130, label: "Obsidian Monolith", kind: "monolith" }
      ],
      lamps: [
        { x: 330, y: 290, color: "#eef4ff", r: 300 },
        { x: 520, y: 380, color: "#dce7ff", r: 170 },
        { x: 900, y: 330, color: "#f5d793", r: 210 },
        { x: 1420, y: 700, color: "#d6a4ff", r: 260 },
        { x: 1270, y: 700, color: "#f2c36b", r: 160 },
        { x: 900, y: 1180, color: "#b7c4ff", r: 185 },
        { x: 200, y: 700, color: "#80bfff", r: 165 },
        { x: 740, y: 700, color: "#c95868", r: 155 }
      ],
      portals: [
        {
          x: 900,
          y: 1290,
          r: 36,
          targetZone: "sefirah",
          tx: 900,
          ty: 205,
          label: "Gray Fog Gate → Sefirah Castle",
          color: "#a8c7f0"
        },
        {
          x: 135,
          y: 700,
          r: 36,
          targetZone: "seas",
          tx: 1515,
          ty: 700,
          label: "Abyssal Rift → The Five Seas",
          color: "#6db3f2"
        }
      ]
    }
  };

  const NPCS = [
    // Tingen City (6)
    {
      id: "dunn_smith",
      name: "Dunn Smith",
      role: "Captain of Tingen Nighthawks",
      zone: "tingen",
      x: 380,
      y: 365,
      color: "#9189bd",
      pathway: "darkness",
      sprite: "captain",
      emblem: "nighthawk",
      visual: { hat: "tophat", cloakColor: "#1b1e29", accessory: "cane" },
      quips: [
        "We are guardians, but also miserable wretches…",
        "Wait—where did I leave my pipe again?",
        "Never gaze carelessly into the dark."
      ],
      questId: "q_tingen_notebook",
      openPathway: "darkness",
      lines: [
        "We are guardians, but also a bunch of miserable wretches that are constantly fighting against threats and madness.",
        "Something stirred near the cathedral plaza. The Antigonus family notebook left a fragment nearby—find it before a Wraith reaches it.",
        "Remember: never gaze carelessly into darkness, and keep your humanity anchored."
      ],
      choices: [
        { label: "I'll investigate the clue.", reply: "Good. Bring the fragment into focus and purge the Shadow Wraith haunting Iron Street.", action: "accept_quest" },
        { label: "How do I digest my potion?", reply: "Remember Old Neil's hint: the potion's name is the key. Act out its philosophy, yet never forget you are only acting." }
      ]
    },
    {
      id: "old_neil",
      name: "Old Neil",
      role: "Nighthawk Archive Keeper",
      zone: "tingen",
      x: 215,
      y: 365,
      color: "#98a9de",
      pathway: "hermit",
      sprite: "elder",
      emblem: "book",
      visual: { hat: "tophat", cloakColor: "#2c2738", accessory: "book" },
      quips: [
        "Do as you will, but do no harm.",
        "Hand-ground coffee makes the accounts add up!",
        "Try Spirit Vision in the fog, lad."
      ],
      openPathway: "hermit",
      lines: [
        "Ah, Klein! Still juggling expenses for hand-ground coffee? A Mystery Pryer lives by one motto: do as you will, but do no harm.",
        "Try toggling your Spirit Vision (👁) in the fog. Many truths refuse to show themselves to mortal eyes."
      ],
      choices: [
        { label: "Teach me about Spirit Vision.", reply: "It lifts the veil onto the astral hues around us—hidden footprints, concealed badges, even the whispers of danger." },
        { label: "I'll check on you later.", reply: "Good lad. Stop by anytime... I'm only reading old rituals." }
      ]
    },
    {
      id: "leonard_mitchell",
      name: "Leonard Mitchell",
      role: "Nighthawk · Midnight Poet",
      zone: "tingen",
      x: 505,
      y: 410,
      color: "#7f79b8",
      pathway: "darkness",
      sprite: "poet",
      emblem: "nighthawk",
      visual: { hat: "tophat", cloakColor: "#222136", accessory: "none" },
      quips: [
        "Feels like the opening stanza of an era…",
        "Quiet, old man! I'm reciting poetry.",
        "Rain over Tingen gaslight never lies."
      ],
      openPathway: "darkness",
      lines: [
        "Rain over Tingen gaslight… feels like the opening stanza of an era, doesn't it?",
        "Sometimes I feel like I'm the protagonist of this story. …Wait, why is an old voice inside my head laughing?"
      ],
      choices: [
        { label: "Have you seen Dunn?", reply: "He's right outside Blackthorn—probably forgetting where he left his pipe again." },
        { label: "Watch the alleyways.", reply: "Already on it. A Shadow Wraith has been drifting west of Iron Street." }
      ]
    },
    {
      id: "daly_simone",
      name: "Daly Simone",
      role: "Spirit Medium",
      zone: "tingen",
      x: 700,
      y: 335,
      color: "#9bb5b3",
      pathway: "death",
      sprite: "medium",
      emblem: "rose",
      visual: { hat: "hood", cloakColor: "#233033", accessory: "lantern" },
      quips: [
        "The dead are politer than the living.",
        "Step softly—spirits are listening.",
        "Dance lightly with the shadow, darling."
      ],
      openPathway: "death",
      lines: [
        "Don't look so tense, darling. The dead are usually far politer than the living.",
        "Step into the Gray Fog Gate on St. Selena Plaza when you're ready to visit Sefirah Castle above the fog."
      ]
    },
    {
      id: "azik_eggers",
      name: "Azik Eggers",
      role: "History Lecturer",
      zone: "tingen",
      x: 1260,
      y: 415,
      color: "#c7b299",
      pathway: "death",
      sprite: "gentleman",
      emblem: "whistle",
      visual: { hat: "tophat", cloakColor: "#262326", accessory: "whistle" },
      quips: [
        "Do you still remember your name?",
        "Every journey has its destination.",
        "Blow the copper whistle if you need me."
      ],
      openPathway: "death",
      lines: [
        "Every journey has its destination. Good night, my friend—should you ever lose your way, blow the copper whistle.",
        "I keep dreaming of brass halls and endless plains of death… perhaps the library holds answers."
      ]
    },
    {
      id: "benson_melissa",
      name: "Benson & Melissa",
      role: "Moretti Family",
      zone: "tingen",
      x: 1290,
      y: 910,
      color: "#e6c373",
      pathway: "fool",
      sprite: "civilian",
      emblem: "tophat",
      visual: { hat: "tophat", cloakColor: "#362d26", accessory: "book" },
      quips: [
        "Bread was 6 pence instead of 5 today!",
        "Come home safe in one piece, brother.",
        "Why do you keep polishing that cane?"
      ],
      lines: [
        "Melissa: \"Did you remember to buy bread for 5 pence instead of 6? And why do you keep muttering about mystical fog?\"",
        "Benson: \"Relax, Melissa—as long as our brother comes home safe in one piece, that's worth more than gold pounds.\""
      ]
    },

    // Sefirah Castle (7)
    {
      id: "audrey_hall",
      name: "Audrey Hall",
      role: "Justice · Tarot Club",
      zone: "sefirah",
      x: 645,
      y: 365,
      color: "#cbd4e6",
      pathway: "visionary",
      sprite: "noble",
      emblem: "spectator",
      visual: { hat: "none", cloakColor: "#dce3f0", accessory: "dog" },
      quips: [
        "Good afternoon, Mr. Fool!",
        "Susie, stay calm—she's a very good Spectator.",
        "Backlund's smiles are so transparent."
      ],
      openPathway: "visionary",
      lines: [
        "Good afternoon, Mr. Fool! Every time I rise above the Gray Fog, Backlund's grand balls feel so delightfully transparent.",
        "Inspect the glowing chairs around the bronze table—each resonates with one of the twenty-two divine pathways."
      ]
    },
    {
      id: "alger_wilson",
      name: "Alger Wilson",
      role: "The Hanged Man",
      zone: "sefirah",
      x: 645,
      y: 475,
      color: "#5e9cdb",
      pathway: "tyrant",
      sprite: "captain",
      emblem: "storm",
      visual: { hat: "captain", cloakColor: "#1e3552", accessory: "lantern" },
      quips: [
        "Mr. Fool's gaze spans an entire epoch…",
        "Nothing above the fog is coincidence.",
        "Mind the storm on the Sonia Sea."
      ],
      openPathway: "tyrant",
      lines: [
        "The fact that Mr. Fool allows us to walk among these twenty-two seats means His gaze spans an entire epoch.",
        "Be wary of the Error seat at the foot of the table. Nothing involving the Blasphemer happens by coincidence."
      ]
    },
    {
      id: "derrick_berg",
      name: "Derrick Berg",
      role: "The Sun · City of Silver",
      zone: "sefirah",
      x: 645,
      y: 585,
      color: "#f2c155",
      pathway: "sun",
      sprite: "acolyte",
      emblem: "sun",
      visual: { hat: "hood", cloakColor: "#473c22", accessory: "lantern" },
      quips: [
        "Praise the Fool!",
        "What does real sunlight feel like?",
        "The City of Silver will see the dawn."
      ],
      openPathway: "sun",
      lines: [
        "Praise the Fool! When you step through the North Lightning Rift, please help Chief Colin bring light back to the City of Silver.",
        "The Sun pathway burns away every shadow in the Forsaken Land."
      ]
    },
    {
      id: "fors_wall",
      name: "Fors Wall",
      role: "The Magician · Novelist",
      zone: "sefirah",
      x: 645,
      y: 695,
      color: "#90b8db",
      pathway: "door",
      sprite: "mage",
      emblem: "book",
      visual: { hat: "hood", cloakColor: "#232e42", accessory: "book" },
      quips: [
        "Please don't assign another commission!",
        "Wait—is Gehrman Sparrow watching?",
        "Deadlines are scarier than full moons."
      ],
      openPathway: "door",
      lines: [
        "Ugh, I just want to stay home and write romance novels instead of worrying about full-moon ravings and terrifying bounty hunters.",
        "Still… Blinking through walls with the Door pathway makes escaping deadlines wonderfully easy!"
      ]
    },
    {
      id: "xio_derecha",
      name: "Xio Derecha",
      role: "Judgement · Bounty Hunter",
      zone: "sefirah",
      x: 645,
      y: 810,
      color: "#e0c988",
      pathway: "justiciar",
      sprite: "hunter",
      emblem: "giant",
      visual: { hat: "none", cloakColor: "#3a3122", accessory: "sword" },
      quips: [
        "Flight is prohibited here!",
        "Truth will be judged in full.",
        "Speak plainly. Keep order."
      ],
      openPathway: "justiciar",
      lines: [
        "I keep my words short and my decrees binding. \"Flight is prohibited here!\"",
        "The fog above the world is peaceful, yet I won't rest until the truth behind my father's framing is judged."
      ]
    },
    {
      id: "emlyn_white",
      name: "Emlyn White",
      role: "The Moon · Sanguine",
      zone: "sefirah",
      x: 1155,
      y: 475,
      color: "#e3687a",
      pathway: "moon",
      sprite: "noble",
      emblem: "moon",
      visual: { hat: "tophat", cloakColor: "#3d1c26", accessory: "none" },
      quips: [
        "I am a Sanguine, not a Vampire!",
        "Have you seen any rare porcelain dolls?",
        "I am obviously the chosen Messiah!"
      ],
      openPathway: "moon",
      lines: [
        "Hmph! First, do not call us vampires—we are the proud Sanguine! Second, have you seen any limited-edition porcelain dolls?",
        "And please don't send me back to Father Utravsky's Harvest Church… he keeps making me sweep the garden!"
      ]
    },
    {
      id: "cattleya",
      name: "Cattleya",
      role: "The Hermit · Admiral of Stars",
      zone: "sefirah",
      x: 1155,
      y: 695,
      color: "#98a9de",
      pathway: "hermit",
      sprite: "mage",
      emblem: "pirate",
      visual: { hat: "hood", cloakColor: "#22253b", accessory: "book" },
      quips: [
        "Roselle's diaries still hide secrets…",
        "Four portals ring this ancient hall.",
        "Starlight bends to those who wait."
      ],
      openPathway: "hermit",
      lines: [
        "Queen Mystic keeps searching the starry expanse for Emperor Roselle's scattered diaries.",
        "Four portals ring this hall: Tingen south, Backlund west, the Five Seas east, and the Forsaken Land north."
      ]
    },

    // Backlund (5)
    {
      id: "sharron",
      name: "Sharron",
      role: "Miss Bodyguard · Temperance",
      zone: "backlund",
      x: 560,
      y: 620,
      color: "#a69eb5",
      pathway: "chained",
      sprite: "wraith",
      emblem: "rose",
      visual: { hat: "none", cloakColor: "#221e2b", accessory: "none" },
      quips: [
        "…The fog smells wrong tonight.",
        "Restrain desire. Endure the chain.",
        "Mirrors lie in Backlund's mist."
      ],
      questId: "q_backlund_smog",
      openPathway: "chained",
      lines: [
        "…The fog smells wrong tonight.",
        "Demoness shades and restless wraiths prowl the East Borough bridge. Purge two threats before the Great Smog deepens."
      ],
      choices: [
        { label: "I'll clear the bridge.", reply: "Be careful. Mirrors lie in Backlund's mist.", action: "accept_quest" },
        { label: "Who stands beside you?", reply: "Maric. We keep Temperance intact when others surrender to madness." }
      ]
    },
    {
      id: "maric",
      name: "Maric",
      role: "Temperance Card Player",
      zone: "backlund",
      x: 460,
      y: 620,
      color: "#8f889e",
      pathway: "chained",
      sprite: "gentleman",
      emblem: "rose",
      visual: { hat: "tophat", cloakColor: "#242129", accessory: "cane" },
      quips: [
        "A reasonable development… no, wait.",
        "Try Spirit Vision on the bridge.",
        "Keep your chain tight on full moons."
      ],
      openPathway: "chained",
      lines: [
        "Don't bother staring at the bridge without Spirit Vision. Some clues sit right beneath your boots.",
        "If the moon turns crimson, keep your blade ready and your desires chained."
      ]
    },
    {
      id: "father_utravsky",
      name: "Father Utravsky",
      role: "Bishop of Harvest Church",
      zone: "backlund",
      x: 1270,
      y: 405,
      color: "#7dbb77",
      pathway: "mother",
      sprite: "elder",
      emblem: "mushroom",
      visual: { hat: "hood", cloakColor: "#283626", accessory: "lantern" },
      quips: [
        "The Earth Mother forgives even pirates.",
        "Sweep gently, Emlyn—humility heals.",
        "May your harvest stay uncorrupted."
      ],
      openPathway: "mother",
      lines: [
        "The Earth Mother welcomes all souls—even proud Sanguine who need a gentle reminder of humility.",
        "May your harvests be bountiful and your spirit uncorrupted."
      ]
    },
    {
      id: "will_auceptin",
      name: "Will Auceptin",
      role: "Angel of Fate (In Disguise)",
      zone: "backlund",
      x: 330,
      y: 425,
      color: "#dce4ed",
      pathway: "wheel-of-fortune",
      sprite: "civilian",
      emblem: "whistle",
      visual: { hat: "none", cloakColor: "#d0d7e3", accessory: "none" },
      quips: [
        "Bring strawberry ice cream next time.",
        "Beware the right-eye monocle…",
        "Luck turns softly like a silver wheel."
      ],
      openPathway: "wheel-of-fortune",
      lines: [
        "Do you have strawberry ice cream? Fate says I deserve a very large scoop today.",
        "Ouroboros hasn't found me yet—just flip the Wheel gently and don't mention my real name."
      ],
      choices: [
        { label: "Buy Will imaginary ice cream.", reply: "Hmph! Acceptable. May your luck stay stacked for the bridge ahead!" },
        { label: "Warn me about Amon.", reply: "If you ever see a crystal monocle on someone's right eye… turn around immediately." }
      ]
    },
    {
      id: "arrodes",
      name: "Arrodes",
      role: "Sycophantic Silver Mirror",
      zone: "backlund",
      x: 330,
      y: 935,
      color: "#d4e6f9",
      pathway: "white-tower",
      sprite: "mirror",
      emblem: "mirror",
      visual: { hat: "none", cloakColor: "#a8bfd8", accessory: "lantern" },
      quips: [
        "Oh Supreme, Great, Luminous Master!",
        "Question: ready for Truth or Dare?",
        "Your humble servant bows eternally!"
      ],
      lines: [
        "Oh Supreme, Great, Luminous Master! Your humble servant Arrodes awaits your glorious command!",
        "Question: On a scale of 1 to 10, how embarrassed were you the last time you accidentally missed a Dash? …No answer needed, Great Master!"
      ],
      choices: [
        { label: "Where is Roselle's diary?", reply: "A wicked little diary page waits just south-east of Empress Borough Courtyard! 'The taste of a Demoness…' oh my!" },
        { label: "Stand by, Arrodes.", reply: "As You wish, Great Master! May lightning strike all who dare block Your path!" }
      ]
    },

    // The Five Seas (4)
    {
      id: "danitz",
      name: "Danitz",
      role: "Blazing Danitz · Oracle?",
      zone: "seas",
      x: 560,
      y: 720,
      color: "#e35a4c",
      pathway: "red-priest",
      sprite: "hunter",
      emblem: "pirate",
      visual: { hat: "none", cloakColor: "#4a1f1c", accessory: "scarf" },
      quips: [
        "Dogshit!",
        "Don't say Gehrman Sparrow's name!",
        "Lightning nearly singed my scarf!"
      ],
      questId: "q_seas_danitz",
      openPathway: "red-priest",
      lines: [
        "Dogshit! That lightning nearly fried my eyebrows off again!",
        "Listen, Captain—if you're heading toward the Storm Lighthouse Reef, grab the lost Roselle Diary page before the Bansy cultists burn it!"
      ],
      choices: [
        { label: "I'll recover the diary.", reply: "Praise the—uh, thanks! Go north-east over the reef walk. Watch out for Sea Wraiths!", action: "accept_quest" },
        { label: "Where is Gehrman Sparrow?", reply: "Shhh!! Don't say that name loud—I still have nightmares about him staring at me silently!" }
      ]
    },
    {
      id: "edwina_edwards",
      name: "Edwina Edwards",
      role: "Vice Admiral Iceberg",
      zone: "seas",
      x: 890,
      y: 1015,
      color: "#b7cedd",
      pathway: "white-tower",
      sprite: "captain",
      emblem: "book",
      visual: { hat: "captain", cloakColor: "#2d3f54", accessory: "book" },
      quips: [
        "History rewards those who read closely.",
        "Knowledge outlasts every storm.",
        "Mind the Golden Dream's library."
      ],
      openPathway: "white-tower",
      lines: [
        "Welcome aboard the Golden Dream. Even in tempest waters, history rewards those who read closely.",
        "Roselle's diary pages reveal a civilization lost beyond the fog—collect all five if you can."
      ]
    },
    {
      id: "frank_lee",
      name: "Frank Lee",
      role: "First Mate · Mushroom King",
      zone: "seas",
      x: 890,
      y: 355,
      color: "#7dbb77",
      pathway: "mother",
      sprite: "acolyte",
      emblem: "mushroom",
      visual: { hat: "none", cloakColor: "#2a3d27", accessory: "lantern" },
      quips: [
        "Try my new milk-flavored mushroom!",
        "Why is everyone jumping overboard?",
        "It only twitches a little bit!"
      ],
      openPathway: "mother",
      lines: [
        "Hey! Want to try my new mushroom? It grows on fish scales, sings lullabies, and tastes just like beef stew!",
        "Wait—why is everyone screaming and jumping overboard? It only twitches a little bit!"
      ]
    },
    {
      id: "anderson_hood",
      name: "Anderson Hood",
      role: "Strongest Hunter · Provoker",
      zone: "seas",
      x: 1340,
      y: 555,
      color: "#e35a4c",
      pathway: "red-priest",
      sprite: "hunter",
      emblem: "pirate",
      visual: { hat: "none", cloakColor: "#47211d", accessory: "scarf" },
      quips: [
        "Almost as stylish as me. Almost.",
        "Never answer Bansy voices at dusk.",
        "Oh look, another amateur provoker!"
      ],
      openPathway: "red-priest",
      lines: [
        "Not bad, not bad—you walk almost half as stylishly as me. Almost.",
        "East lies the Abyssal Rift straight into the Forsaken Land. Check your sanity before stepping through, rookie!"
      ]
    },

    // Forsaken Land of the Gods (3)
    {
      id: "colin_iliad",
      name: "Chief Colin Iliad",
      role: "Chief of the City of Silver",
      zone: "forsaken",
      x: 520,
      y: 380,
      color: "#d99260",
      pathway: "twilight-giant",
      sprite: "captain",
      emblem: "giant",
      visual: { hat: "helm", cloakColor: "#3a3029", accessory: "sword" },
      quips: [
        "The City of Silver will see the sun.",
        "Hold the silver greatsword high.",
        "Dawn waits past this endless night."
      ],
      questId: "q_forsaken_dawn",
      openPathway: "twilight-giant",
      lines: [
        "For two thousand years we walked through lightning and eternal night, dreaming of a sun we had never seen.",
        "Amon's Monocle Avatar waits inside the Clockwork Arena to the east. Strike Him down—and let dawn finally break."
      ],
      choices: [
        { label: "I will face Amon.", reply: "Then take the blessing of the City of Silver. Watch His red telegraph rings closely!", action: "accept_quest" },
        { label: "Remember to rest.", reply: "We have rested enough in darkness. Go forward, Lightseeker." }
      ]
    },
    {
      id: "lovia",
      name: "Elder Lovia",
      role: "Elder of the City of Silver",
      zone: "forsaken",
      x: 330,
      y: 485,
      color: "#b8444e",
      pathway: "hanged-man",
      sprite: "elder",
      emblem: "rose",
      visual: { hat: "hood", cloakColor: "#361920", accessory: "cane" },
      quips: [
        "I have never betrayed Silver.",
        "Look beneath the ash with Spirit Vision.",
        "Bear the shadow so others see light."
      ],
      openPathway: "hanged-man",
      lines: [
        "I have never betrayed the City of Silver.",
        "Activate Spirit Vision on the Giant King's Court steps—something sacred lingers hidden beneath the ash."
      ]
    },
    {
      id: "amon",
      name: "Amon",
      role: "Blasphemer · Angel of Time",
      zone: "forsaken",
      x: 1270,
      y: 700,
      color: "#d6b078",
      pathway: "error",
      sprite: "monocle",
      emblem: "monocle",
      portrait: "img/char_amon.jpg",
      visual: { hat: "pointy", cloakColor: "#1b1624", accessory: "monocle" },
      quips: [
        "*clicks monocle* Interesting…",
        "Is that your fate, or mine now?",
        "Step into the Clockwork Ring!"
      ],
      openPathway: "error",
      lines: [
        "Oh? You actually crossed the Gray Fog to come play with me? *adjusts crystal monocle*",
        "How delightfully amusing. Step inside the Clockwork Ring—let's see how long before I steal your fate, your spells, and your little lantern."
      ],
      choices: [
        { label: "Face His Monocle Avatar!", reply: "Hehehe… Let the game begin! Step right inside the ring.", action: "trigger_boss" },
        { label: "Maybe check my own right eye first…", reply: "Too late—have you checked whether your own monocle was already there?" }
      ]
    }
  ];

  const ENEMIES = [
    // Tingen City (all > 350px from spawn 900, 1080)
    {
      id: "en_tingen_wraith_1",
      zone: "tingen",
      name: "Shadow Wraith",
      x: 580,
      y: 550,
      hp: 65,
      dmg: 10,
      speed: 78,
      color: "#7f68c9",
      xp: 35,
      coins: 18,
      digestion: 6,
      boss: false
    },
    {
      id: "en_tingen_wraith_2",
      zone: "tingen",
      name: "Shadow Wraith",
      x: 1190,
      y: 575,
      hp: 65,
      dmg: 10,
      speed: 78,
      color: "#7f68c9",
      xp: 35,
      coins: 18,
      digestion: 6,
      boss: false
    },
    {
      id: "en_tingen_lunatic",
      zone: "tingen",
      name: "Rampaging Lunatic",
      x: 490,
      y: 1040,
      hp: 85,
      dmg: 14,
      speed: 92,
      color: "#c94c5e",
      xp: 45,
      coins: 22,
      digestion: 7,
      boss: false
    },
    {
      id: "en_tingen_marionette",
      zone: "tingen",
      name: "Secret Order Marionette",
      x: 1260,
      y: 1140,
      hp: 95,
      dmg: 13,
      speed: 84,
      color: "#d6b078",
      xp: 52,
      coins: 26,
      digestion: 8,
      boss: false
    },
    {
      id: "en_tingen_ince",
      zone: "tingen",
      name: "Ince Zangwill's 0-08 Phantom",
      x: 1520,
      y: 490,
      hp: 190,
      dmg: 18,
      speed: 96,
      color: "#e35a4c",
      xp: 120,
      coins: 75,
      digestion: 15,
      boss: true,
      emblem: "quill",
      flavor: "A spectral echo of the traitorous Archbishop, driven by the Quill of Alzuhod scribbling fatal coincidences in the fog.",
      quips: [
        "This is a reasonable development.",
        "Every line inked in shadow obeys 0-08.",
        "You were never meant to leave Tingen."
      ]
    },

    // Backlund (safe from spawn 210,720 & arrival 1060,1060)
    {
      id: "en_backlund_shade_1",
      zone: "backlund",
      name: "Demoness Mirror Shade",
      x: 995,
      y: 455,
      hp: 95,
      dmg: 14,
      speed: 98,
      color: "#d66b8e",
      xp: 50,
      coins: 28,
      digestion: 8,
      boss: false
    },
    {
      id: "en_backlund_wraith",
      zone: "backlund",
      name: "Shadow Wraith",
      x: 1020,
      y: 770,
      hp: 85,
      dmg: 13,
      speed: 86,
      color: "#8977cc",
      xp: 45,
      coins: 24,
      digestion: 7,
      boss: false
    },
    {
      id: "en_backlund_lunatic",
      zone: "backlund",
      name: "Rampaging Lunatic",
      x: 1540,
      y: 470,
      hp: 105,
      dmg: 16,
      speed: 95,
      color: "#cf4a57",
      xp: 55,
      coins: 30,
      digestion: 8,
      boss: false
    },
    {
      id: "en_backlund_marionette",
      zone: "backlund",
      name: "Secret Order Marionette",
      x: 645,
      y: 230,
      hp: 110,
      dmg: 15,
      speed: 88,
      color: "#e0be74",
      xp: 60,
      coins: 32,
      digestion: 9,
      boss: false
    },
    {
      id: "en_backlund_shade_2",
      zone: "backlund",
      name: "Demoness Mirror Shade",
      x: 1560,
      y: 955,
      hp: 98,
      dmg: 15,
      speed: 98,
      color: "#d66b8e",
      xp: 52,
      coins: 28,
      digestion: 8,
      boss: false
    },

    // The Five Seas (safe from spawn 260,720)
    {
      id: "en_seas_bansy_1",
      zone: "seas",
      name: "Bansy Cultist",
      x: 1410,
      y: 955,
      hp: 105,
      dmg: 15,
      speed: 86,
      color: "#b8444e",
      xp: 56,
      coins: 32,
      digestion: 9,
      boss: false
    },
    {
      id: "en_seas_bansy_2",
      zone: "seas",
      name: "Bansy Cultist",
      x: 1585,
      y: 1205,
      hp: 115,
      dmg: 16,
      speed: 90,
      color: "#b8444e",
      xp: 60,
      coins: 35,
      digestion: 9,
      boss: false
    },
    {
      id: "en_seas_wraith",
      zone: "seas",
      name: "Shadow Wraith",
      x: 1140,
      y: 710,
      hp: 95,
      dmg: 14,
      speed: 92,
      color: "#5e9cdb",
      xp: 50,
      coins: 28,
      digestion: 8,
      boss: false
    },
    {
      id: "en_seas_shade",
      zone: "seas",
      name: "Demoness Mirror Shade",
      x: 1155,
      y: 350,
      hp: 105,
      dmg: 15,
      speed: 96,
      color: "#d66b8e",
      xp: 55,
      coins: 30,
      digestion: 8,
      boss: false
    },

    // Forsaken Land of the Gods (safe from 900,1180 & 260,700)
    {
      id: "en_forsaken_giant_1",
      zone: "forsaken",
      name: "Fallen Giant Shade",
      x: 785,
      y: 550,
      hp: 140,
      dmg: 18,
      speed: 82,
      color: "#d99260",
      xp: 75,
      coins: 45,
      digestion: 10,
      boss: false
    },
    {
      id: "en_forsaken_giant_2",
      zone: "forsaken",
      name: "Fallen Giant Shade",
      x: 1060,
      y: 470,
      hp: 145,
      dmg: 19,
      speed: 84,
      color: "#d99260",
      xp: 78,
      coins: 48,
      digestion: 10,
      boss: false
    },
    {
      id: "en_forsaken_wraith",
      zone: "forsaken",
      name: "Shadow Wraith",
      x: 625,
      y: 880,
      hp: 115,
      dmg: 16,
      speed: 94,
      color: "#9884d6",
      xp: 62,
      coins: 36,
      digestion: 9,
      boss: false
    },
    {
      id: "en_forsaken_amon_boss",
      zone: "forsaken",
      name: "Amon's Monocle Avatar",
      x: 1480,
      y: 700,
      hp: 260,
      dmg: 22,
      speed: 108,
      color: "#e6c373",
      xp: 180,
      coins: 120,
      digestion: 22,
      boss: true,
      emblem: "monocle",
      portrait: "img/char_amon.jpg",
      flavor: "A smiling projection of the Angel of Time wearing a pointy hat and gleaming right-eye crystal monocle—ready to steal your fate.",
      quips: [
        "*clicks monocle* How delightful.",
        "Careful—I might steal your Dash.",
        "You forgot to anchor your thoughts!"
      ]
    }
  ];

  const DIARIES = [
    {
      id: "diary_tingen",
      title: "Roselle Diary · Tingen Entry",
      date: "May 14th",
      zone: "tingen",
      text: "\"May 14th. I invented the printing press, poker, and steamships, and people call me a genius. If only I hadn't skipped choosing Seer, Marauder, or Apprentice…\""
    },
    {
      id: "diary_sefirah",
      title: "Roselle Diary · Above the Fog",
      date: "August 3rd",
      zone: "sefirah",
      text: "\"August 3rd. Beware the Spectator. Beware the monocle. And above all, do NOT glance directly at the Crimson Moon after midnight… Wait—is there a fourth pillar?\""
    },
    {
      id: "diary_backlund",
      title: "Roselle Diary · Backlund Rumor",
      date: "October 22nd",
      zone: "backlund",
      text: "\"October 22nd. Honestly… the taste of a Demoness ain't bad. (Note to future transmigrators: do NOT repeat my mistakes!)\""
    },
    {
      id: "diary_seas",
      title: "Roselle Diary · The Five Seas",
      date: "January 9th",
      zone: "seas",
      text: "\"January 9th. Sailing the Sonia Sea at dawn. If anyone hears whispered screams from Bansy Harbor, turn the rudder and pray to the Fool—or whatever keeps you sane.\""
    },
    {
      id: "diary_forsaken",
      title: "Roselle Diary · Door & Stars",
      date: "December 28th",
      zone: "forsaken",
      text: "\"December 28th. I came, I saw, I recorded. There is a fourth pillar? If dawn ever breaks over the Forsaken Land, remember the guardians who held the lamp in the dark.\""
    }
  ];

  const RELICS = [
    // Tingen City
    {
      id: "rel_antigonus_fragment",
      zone: "tingen",
      x: 605,
      y: 215,
      name: "Antigonus Notebook Fragment",
      kind: "artifact",
      text: "A torn parchment stained with shadowy ink bearing the twisted symbol of the Secret Order and faint traces of Sefirah fog.",
      coins: 25,
      xp: 45,
      digestion: 10,
      pathwayId: "fool"
    },
    {
      id: "rel_diary_tingen_1",
      zone: "tingen",
      x: 1475,
      y: 1055,
      name: "Roselle Diary Page I",
      kind: "diary",
      text: DIARIES[0].text,
      coins: 20,
      xp: 35,
      digestion: 6
    },
    {
      id: "rel_tingen_spirit_1",
      zone: "tingen",
      x: 520,
      y: 720,
      name: "Concealed Nighthawk Badge",
      kind: "artifact",
      hiddenInSpiritVision: true,
      text: "Hidden beneath a veil of Evernight concealment, this silver star emblem hums softly with calming dreamlight.",
      coins: 35,
      xp: 50,
      digestion: 9,
      pathwayId: "darkness"
    },
    {
      id: "rel_tingen_coins_1",
      zone: "tingen",
      x: 270,
      y: 1035,
      name: "Gold Pounds Pouch",
      kind: "coin",
      text: "Five crisp Loen gold pound notes tucked beside a gaslamp post—enough for half a month of bread and coffee!",
      coins: 30,
      xp: 18,
      digestion: 3
    },
    {
      id: "rel_tingen_artifact",
      zone: "tingen",
      x: 1625,
      y: 1065,
      name: "Mutated Sun Emblem Shard",
      kind: "characteristic",
      text: "A tiny gleaming splinter reminiscent of Sealed Artifact 3-0782. It warms your palm like faint morning sunlight.",
      coins: 28,
      xp: 40,
      digestion: 8,
      pathwayId: "sun"
    },

    // Sefirah Castle
    {
      id: "rel_sefirah_diary",
      zone: "sefirah",
      x: 530,
      y: 985,
      name: "Roselle Diary · Fog Warning",
      kind: "diary",
      text: DIARIES[1].text,
      coins: 25,
      xp: 40,
      digestion: 7
    },
    {
      id: "rel_sefirah_rune",
      zone: "sefirah",
      x: 1245,
      y: 295,
      name: "Celestial Worthy's Residual Rune",
      kind: "artifact",
      hiddenInSpiritVision: true,
      text: "Only visible through Spirit Vision: an ancient golden-blue seal vibrating with the authority of Space-Time and Mysteries.",
      coins: 45,
      xp: 65,
      digestion: 12,
      pathwayId: "fool"
    },
    {
      id: "rel_sefirah_char",
      zone: "sefirah",
      x: 1245,
      y: 985,
      name: "Worm of Spirit Echo",
      kind: "characteristic",
      text: "A translucent curling filament suspended above the marble floor. Your spiritual digestion accelerates gently.",
      coins: 30,
      xp: 45,
      digestion: 10,
      pathwayId: "fool"
    },
    {
      id: "rel_sefirah_coin",
      zone: "sefirah",
      x: 530,
      y: 295,
      name: "Tarot Club Offering",
      kind: "coin",
      text: "An offering of glistening gold pounds left upon the altar by Miss Justice as thanks for Mr. Fool's grace.",
      coins: 50,
      xp: 25,
      digestion: 4
    },

    // Backlund
    {
      id: "rel_diary_backlund",
      zone: "backlund",
      x: 340,
      y: 525,
      name: "Roselle Diary · Backlund",
      kind: "diary",
      text: DIARIES[2].text,
      coins: 28,
      xp: 40,
      digestion: 7
    },
    {
      id: "rel_backlund_artifact",
      zone: "backlund",
      x: 1380,
      y: 1255,
      name: "Crimson Moon Chalice",
      kind: "artifact",
      text: "A delicate silver goblet faintly shimmering with Sanguine vitality. Emlyn would probably lecture you for an hour about its lineage.",
      coins: 40,
      xp: 52,
      digestion: 9,
      pathwayId: "moon"
    },
    {
      id: "rel_backlund_spirit",
      zone: "backlund",
      x: 855,
      y: 700,
      name: "Great Smog Clue",
      kind: "artifact",
      hiddenInSpiritVision: true,
      text: "Lingering on East Borough Bridge in the Spirit Plane: soot-stained sigils linking the Great Smog to a royal apotheosis plot!",
      coins: 48,
      xp: 68,
      digestion: 12
    },
    {
      id: "rel_backlund_coin",
      zone: "backlund",
      x: 645,
      y: 1125,
      name: "Noble's Gold Pound Chest",
      kind: "coin",
      text: "A velvet-lined lockbox forgotten behind Cherwood Rowhouses—stuffed with gleaming Backlund gold sovereigns!",
      coins: 55,
      xp: 25,
      digestion: 4
    },
    {
      id: "rel_backlund_char",
      zone: "backlund",
      x: 1555,
      y: 260,
      name: "Wraith Characteristic Dust",
      kind: "characteristic",
      text: "Cold pale motes drifting from a Temperance ward. Restores your poise against the full moon's whispers.",
      coins: 36,
      xp: 48,
      digestion: 9,
      pathwayId: "chained"
    },

    // The Five Seas
    {
      id: "rel_diary_seas",
      zone: "seas",
      x: 1465,
      y: 425,
      name: "Lost Roselle Diary Page",
      kind: "diary",
      text: DIARIES[3].text,
      coins: 35,
      xp: 55,
      digestion: 9
    },
    {
      id: "rel_seas_artifact",
      zone: "seas",
      x: 1580,
      y: 965,
      name: "Creeping Hunger Echo",
      kind: "artifact",
      text: "A spectral fragment of a notorious skin-glove swirling with grazing shadows and cold sea brine.",
      coins: 45,
      xp: 60,
      digestion: 11,
      pathwayId: "hanged-man"
    },
    {
      id: "rel_seas_spirit",
      zone: "seas",
      x: 1275,
      y: 1145,
      name: "Bansy Bloody Warning",
      kind: "artifact",
      hiddenInSpiritVision: true,
      text: "Only visible in Spirit Vision: crimson handprints warn, 'Do not answer the voices of Bansy Harbor after sunset.'",
      coins: 42,
      xp: 60,
      digestion: 10
    },
    {
      id: "rel_seas_coin",
      zone: "seas",
      x: 345,
      y: 1165,
      name: "Pirate Doubloon Chest",
      kind: "coin",
      text: "Half-buried beside the cargo warehouse—gleaming gold doubloons liberated from an unlucky pirate admiral.",
      coins: 60,
      xp: 28,
      digestion: 4
    },
    {
      id: "rel_seas_char",
      zone: "seas",
      x: 725,
      y: 385,
      name: "Frank Lee's Mutated Spore",
      kind: "characteristic",
      text: "A suspiciously glowing mushroom cap that faintly smells of milk and steak. Even demigods refuse to eat this.",
      coins: 38,
      xp: 50,
      digestion: 10,
      pathwayId: "mother"
    },

    // Forsaken Land of the Gods
    {
      id: "rel_diary_forsaken",
      zone: "forsaken",
      x: 485,
      y: 965,
      name: "Roselle Diary · Final Words",
      kind: "diary",
      text: DIARIES[4].text,
      coins: 40,
      xp: 65,
      digestion: 10
    },
    {
      id: "rel_forsaken_slate",
      zone: "forsaken",
      x: 900,
      y: 350,
      name: "First Blasphemy Slate Fragment",
      kind: "artifact",
      hiddenInSpiritVision: true,
      text: "Shimmering beneath Spirit Vision on the Giant King's Court steps: primordial script outlining the twenty-two paths to divinity!",
      coins: 80,
      xp: 95,
      digestion: 16
    },
    {
      id: "rel_forsaken_artifact",
      zone: "forsaken",
      x: 165,
      y: 475,
      name: "Dawn Silver Emblem",
      kind: "artifact",
      text: "Forged by guardians of the City of Silver, this pale crest radiates warm defiance against the pitch-black sky.",
      coins: 55,
      xp: 70,
      digestion: 12,
      pathwayId: "twilight-giant"
    },
    {
      id: "rel_forsaken_char",
      zone: "forsaken",
      x: 1620,
      y: 320,
      name: "Worm of Time Crystal",
      kind: "characteristic",
      text: "A microscopic twelve-segmented crystal ticking backward—dropped carelessly by a passing monocle-wearing avatar.",
      coins: 65,
      xp: 80,
      digestion: 14,
      pathwayId: "error"
    },
    {
      id: "rel_forsaken_coin",
      zone: "forsaken",
      x: 1265,
      y: 1165,
      name: "Giant King's Fallen Gold",
      kind: "coin",
      text: "Massive tarnished coins from an extinct golden age of giants, still heavy with ancient spirituality.",
      coins: 75,
      xp: 35,
      digestion: 5
    }
  ];

  const QUESTS = [
    {
      id: "q_tingen_notebook",
      title: "The Antigonus Clue",
      zone: "tingen",
      summary: "Investigate the Blackthorn clues, claim the Antigonus fragment, and purge a Shadow Wraith in Tingen.",
      steps: [
        { id: "s1", type: "talk", target: "dunn_smith", label: "Speak with Dunn Smith", count: 1 },
        { id: "s2", type: "collect", target: "rel_antigonus_fragment", label: "Find the Antigonus Fragment", count: 1 },
        { id: "s3", type: "defeat", target: "en_tingen_wraith_1", zone: "tingen", label: "Defeat a Shadow Wraith in Tingen", count: 1 }
      ],
      reward: { coins: 65, xp: 110, digestion: 18, label: "Antigonus Clue Solved" }
    },
    {
      id: "q_sefirah_fool",
      title: "Seats Above the Fog",
      zone: "sefirah",
      summary: "Ascend to Sefirah Castle and awaken 3 Tarot Seats around the long bronze table.",
      steps: [
        { id: "s1", type: "visit", target: "sefirah", label: "Enter Sefirah Castle", count: 1 },
        { id: "s2", type: "awaken_chairs", target: "tarotChairs", label: "Awaken 3 Tarot Seats", count: 3 }
      ],
      reward: { coins: 75, xp: 125, digestion: 20, label: "Tarot Table Awakened" }
    },
    {
      id: "q_backlund_smog",
      title: "Shadows in the Smog",
      zone: "backlund",
      summary: "Meet Sharron in Backlund and purge 2 supernatural threats near the East Borough bridge.",
      steps: [
        { id: "s1", type: "talk", target: "sharron", label: "Speak with Sharron", count: 1 },
        { id: "s2", type: "defeat_zone", target: "backlund", label: "Purge 2 threats in Backlund", count: 2 }
      ],
      reward: { coins: 85, xp: 140, digestion: 20, label: "Backlund Bridge Secured" }
    },
    {
      id: "q_seas_danitz",
      title: "Dogshit & Diaries",
      zone: "seas",
      summary: "Meet Blazing Danitz on the Five Seas pier and recover the lost Roselle Diary page near the lighthouse.",
      steps: [
        { id: "s1", type: "talk", target: "danitz", label: "Talk to Danitz on the pier", count: 1 },
        { id: "s2", type: "collect", target: "rel_diary_seas", label: "Recover the lost Roselle Diary", count: 1 }
      ],
      reward: { coins: 90, xp: 150, digestion: 22, label: "Diary Recovered" }
    },
    {
      id: "q_forsaken_dawn",
      title: "Light for the Forsaken",
      zone: "forsaken",
      summary: "Reach the City of Silver, speak with Chief Colin Iliad, and confront Amon's Monocle Avatar!",
      steps: [
        { id: "s1", type: "talk", target: "colin_iliad", label: "Speak with Chief Colin Iliad", count: 1 },
        { id: "s2", type: "defeat", target: "en_forsaken_amon_boss", zone: "forsaken", label: "Defeat Amon's Monocle Avatar", count: 1 }
      ],
      reward: { coins: 180, xp: 280, digestion: 35, label: "Dawn Breaks Over Silver" }
    }
  ];

  // Exact match for all 22 Pathway IDs from window.LOTM_DATA.PATHWAYS
  const PATHWAY_SPELLS = {
    fool: { name: "Air Bullet", color: "#e6c373", projColor: "#ffe9ad", dashName: "Flame Jump", speed: 620, dmg: 22, shape: "orb" },
    error: { name: "Time Theft Bolt", color: "#d6b078", projColor: "#f7dfa8", dashName: "Loophole Step", speed: 650, dmg: 23, shape: "clock" },
    door: { name: "Starlight Blink", color: "#90b8db", projColor: "#cce9ff", dashName: "Spatial Blink", speed: 680, dmg: 21, shape: "star" },
    visionary: { name: "Mind Lance", color: "#cbd4e6", projColor: "#eef4ff", dashName: "Dream Slip", speed: 600, dmg: 20, shape: "ring" },
    sun: { name: "Solar Flare", color: "#f2c155", projColor: "#fff0a6", dashName: "Lightseeker Dash", speed: 630, dmg: 25, shape: "star" },
    tyrant: { name: "Lightning Spear", color: "#5e9cdb", projColor: "#b5e0ff", dashName: "Gale Surge", speed: 700, dmg: 26, shape: "bolt" },
    "white-tower": { name: "Prism Ray", color: "#b7cedd", projColor: "#e6f6ff", dashName: "Deductive Step", speed: 640, dmg: 22, shape: "diamond" },
    "hanged-man": { name: "Shadow Fang", color: "#b8444e", projColor: "#ff707d", dashName: "Shadow Melt", speed: 590, dmg: 25, shape: "shard" },
    darkness: { name: "Slumber Poem", color: "#9189bd", projColor: "#d3c9ff", dashName: "Night Conceal", speed: 580, dmg: 21, shape: "crescent" },
    death: { name: "Pale Flame", color: "#9bb5b3", projColor: "#d5fffb", dashName: "Underworld Fade", speed: 570, dmg: 24, shape: "orb" },
    "twilight-giant": { name: "Dawn Blade", color: "#d99260", projColor: "#ffd0a1", dashName: "Silver Charge", speed: 610, dmg: 28, shape: "crescent" },
    demoness: { name: "Frost Needle", color: "#d66b8e", projColor: "#ffc2d8", dashName: "Mirror Substitute", speed: 660, dmg: 24, shape: "shard" },
    "red-priest": { name: "Fire Raven", color: "#e35a4c", projColor: "#ffaa75", dashName: "Hunter Roll", speed: 640, dmg: 27, shape: "diamond" },
    hermit: { name: "Starlight Spell", color: "#98a9de", projColor: "#d6e0ff", dashName: "Scroll Shift", speed: 620, dmg: 23, shape: "star" },
    paragon: { name: "Brass Pulse", color: "#d6a96a", projColor: "#ffe0ab", dashName: "Piston Leap", speed: 610, dmg: 24, shape: "clock" },
    "wheel-of-fortune": { name: "Fate Coin", color: "#dce4ed", projColor: "#ffffff", dashName: "Lucky Slip", speed: 650, dmg: 23, shape: "ring" },
    abyss: { name: "Sulfur Fire", color: "#cf4a57", projColor: "#ff7f6e", dashName: "Devil Lunge", speed: 600, dmg: 27, shape: "shard" },
    chained: { name: "Cursed Chain", color: "#a69eb5", projColor: "#e2daf0", dashName: "Wraith Phase", speed: 580, dmg: 24, shape: "ring" },
    "black-emperor": { name: "Distort Bolt", color: "#a9a7c7", projColor: "#d8d6f5", dashName: "Rule Twist", speed: 630, dmg: 25, shape: "diamond" },
    justiciar: { name: "Decree Beam", color: "#e0c988", projColor: "#fff0ba", dashName: "Order Stride", speed: 640, dmg: 24, shape: "bolt" },
    mother: { name: "Toxic Spore", color: "#7dbb77", projColor: "#c2ffba", dashName: "Vine Spring", speed: 560, dmg: 23, shape: "orb" },
    moon: { name: "Crimson Bolt", color: "#e3687a", projColor: "#ffb0bc", dashName: "Bat Swarm", speed: 650, dmg: 24, shape: "crescent" }
  };

  return { ZONES, QUESTS, DIARIES, RELICS, NPCS, ENEMIES, PATHWAY_SPELLS };
})();
