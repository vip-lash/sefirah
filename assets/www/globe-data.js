/* ============================================================
   SEFIRAH v5.0.0 — 3D GLOBE CARTOGRAPHY DATA
   35 Canonical Lord of the Mysteries Locations · 5 Epochs · 4 Regions
   Coordinate convention: lon in [-180, 180], lat in [-90, 90]
   Matches tools/bake_globe.c spherical equirectangular projection.
   NOTE: Strictly NO character death/alive status tags anywhere.
   ============================================================ */
(function () {
  "use strict";

  var REGIONS = [
    {
      id: "northern",
      label: "Northern Continent",
      short: "Northern",
      lat: 42,
      lon: -84,
      zoom: 1.65,
      color: "#d9b263",
      summary: "Heart of the Fifth Epoch's Four Great Kingdoms — Loen, Intis, Feysac, and Feynapotter — forged atop the ruins of Solomon, Tudor, and Trunsoest."
    },
    {
      id: "southern",
      label: "Southern Continent",
      short: "Southern",
      lat: -20,
      lon: -62,
      zoom: 1.75,
      color: "#69b08e",
      summary: "Land of Death and the ancient Balam Empire, divided by colonial powers across emerald rainforests, highland ridges, and haunted river basins."
    },
    {
      id: "seas",
      label: "The Five Seas",
      short: "Five Seas",
      lat: 26,
      lon: -42,
      zoom: 1.45,
      color: "#6da9d9",
      summary: "Sonia, Berserk, Fog, Sonia-adjacent Archipelagos, and the Sea of Ruins — treacherous waters ruled by admirals, kings, storms, and ancient islands."
    },
    {
      id: "eastern",
      label: "Forsaken Land & Western Continent",
      short: "East",
      lat: 26,
      lon: 66,
      zoom: 1.45,
      color: "#c97a63",
      summary: "Eastward across the Berserk Sea lies the lightless Forsaken Land of the Gods; beyond the silver mist seal waits the secluded Western Continent."
    }
  ];

  var EPOCH_TERRITORIES = {
    0: {
      epoch: 0,
      roman: "0",
      label: "Pre-Epoch",
      era: "The Modern World Before the Awakening",
      color: "#9f8ee8",
      caption: "Before the Original Creator awakened beneath the crust, this globe bore modern continents, seas, and the hidden rift of Chernobyl."
    },
    1: {
      epoch: 1,
      roman: "I",
      label: "First Epoch",
      era: "The Age of Chaos",
      color: "#a86cc1",
      caption: "Continents shattered as the Original Creator split. The Western Continent vanished behind a silver mist seal; primitive tribes clung to survival."
    },
    2: {
      epoch: 2,
      roman: "II",
      label: "Second Epoch",
      era: "The Dark Epoch",
      color: "#6482b8",
      caption: "Eight Ancient Gods — Giants, Elves, Dragons, Demonic Wolves, Phoenixes, Sanguine, Mutants, and Devils — divided sky, sea, and ash-strewn land."
    },
    3: {
      epoch: 3,
      roman: "III",
      label: "Third Epoch",
      era: "The Cataclysm Epoch",
      color: "#e6b85c",
      caption: "The Ancient Sun God unified the continent from Chernobyl and the Giant King's Court until the Rose Redemption plunged the East into eternal darkness."
    },
    4: {
      epoch: 4,
      roman: "IV",
      label: "Fourth Epoch",
      era: "The Epoch of the Gods",
      color: "#c43642",
      caption: "Solomon, Tudor, Trunsoest, and Balam clashed in the War of the Four Emperors and Pale Era, carving the ancestral seats of the Angel Families."
    },
    5: {
      epoch: 5,
      roman: "V",
      label: "Fifth Epoch",
      era: "The Iron Age · 1–1352+",
      color: "#d9b263",
      caption: "Four Northern Kingdoms and Seven Orthodox Churches rule the era of steam, railways, colonial fleets, and the quiet descent of the Fool."
    }
  };

  var LOCATIONS = [
    /* ==================== NORTHERN CONTINENT (15) ==================== */
    {
      id: "backlund",
      name: "Backlund",
      lat: 42,
      lon: -70,
      category: "empire",
      region: "Northern Continent",
      regionId: "northern",
      priority: 1,
      faction: "Loen Kingdom · Augustus Dynasty",
      deity: "Evernight Goddess · Lord of Storms · Steam & Machinery",
      pathwayIds: ["justiciar", "black-emperor", "fool", "visionary", "darkness"],
      volumes: [2, 4, 5, 6, 7],
      epochs: {
        1: "Shattered highland valley bordering the primordial eastern coast.",
        2: "Contested borderland under the shadows of Demonic Wolves and Dragons.",
        3: "Minor human settlement rising beneath the Ancient Sun God's banner.",
        4: "Seat of Tudor-Trunsoest nobles and concealed underground ruins of the Four Emperors.",
        5: "Capital of the Loen Kingdom — 'Land of Hope' shrouded in coal fog, gaslamps, and royal intrigue."
      },
      summary: "The sprawling industrial capital of the Loen Kingdom straddling the Tussock River. Divided between the opulent Empress and Cherwood Boroughs and the soot-choked East Borough, Backlund hides ancient Fourth Epoch mausoleums and secret gatherings beneath its gleaming palaces.",
      landmarks: ["Empress Borough & Boklund Street", "Saint Samuel Cathedral", "East Borough Factories", "Tussock River Bridges", "Backlund Royal Palace", "Backlund University"],
      notableChars: ["Klein Moretti", "Audrey Hall", "George Augustus III", "Prince Edessak Augustus", "Xio Derecha", "Fors Wall", "Emlyn White"]
    },
    {
      id: "tingen",
      name: "Tingen City",
      lat: 44,
      lon: -67,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 2,
      faction: "Loen Kingdom · Awwa County",
      deity: "Evernight Goddess · Lord of Storms · Steam & Machinery",
      pathwayIds: ["fool", "darkness", "death", "error"],
      volumes: [1, 7],
      epochs: {
        1: "Mist-draped eastern river terrace emerging after the First Epoch cataclysm.",
        2: "Hunting grounds near the domains of Flegrea's Demonic Wolf lineage.",
        3: "Outpost along northern pilgrimage trails following the Cataclysm.",
        4: "Provincial crossroads connected to ancient Antigonus family relics.",
        5: "A quiet university city of libraries and redbrick lanes — where Klein Moretti first awoke as the Fool."
      },
      summary: "Known as the City of Universities in Awwa County, Tingen blends academic calm with Victorian fog. Its stone streets conceal the Chanis Gate beneath Saint Selena Cathedral and mark the genesis of Book 1.",
      landmarks: ["Saint Selena Cathedral & Chanis Gate", "Blackthorn Security Company", "Tingen University", "Daffodil Street", "Khoui University", "Zouteland Street"],
      notableChars: ["Klein Moretti", "Dunn Smith", "Daly Simone", "Leonard Mitchell", "Old Neil", "Benson Moretti", "Melissa Moretti", "Azik Eggers"]
    },
    {
      id: "pritz-harbor",
      name: "Pritz Harbor",
      lat: 40,
      lon: -62,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 2,
      faction: "Loen Kingdom · Royal Navy",
      deity: "Lord of Storms · Evernight Goddess",
      pathwayIds: ["tyrant", "hermit", "paragon"],
      volumes: [2, 3, 5],
      epochs: {
        1: "Newly sunken eastern shelf battered by post-cataclysmic tides.",
        2: "Coastal frontier frequented by Elf King Soniathrym's storms.",
        3: "Small tidal refuge sheltered by barrier islands.",
        4: "Fortified maritime staging ground during the War of the Four Emperors.",
        5: "Loen's premier deep-water naval base and gateway to the Sonia Sea and colonies."
      },
      summary: "Guarding the mouth of the Tussock River where industrial coal smoke meets ocean gales, Pritz Harbor hosts Loen's ironclad squadrons, bustling spice warehouses, and Church of the Lord of Storms strongholds.",
      landmarks: ["Pritz Naval Admiralty", "Ironclad Drydocks", "Great Lighthouse of the Estuary", "Sonia Trade Exchange"],
      notableChars: ["Alger Wilson", "Danitz", "Edwina Edwards", "Cattleya"]
    },
    {
      id: "enmat-harbor",
      name: "Enmat Harbor",
      lat: 46,
      lon: -66,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Loen Kingdom · Northern Fleet",
      deity: "Lord of Storms · Evernight Goddess",
      pathwayIds: ["tyrant", "red-priest", "darkness"],
      volumes: [1, 5],
      epochs: {
        1: "Glacial coastal bay carved during continental drift.",
        2: "Ice-strewn littoral bordering northern giant and elf territories.",
        3: "Cold-water harbor supporting scattered northern survivors.",
        4: "Northern supply port contested between rival noble houses.",
        5: "Strategic Loen port linking Awwa County with northern sea lanes and Feysac border patrols."
      },
      summary: "A brisk, fog-wrapped port northeast of Tingen whose shipping lanes connect Loen's universities and timber towns to the northern coast of the Sonia Sea.",
      landmarks: ["Enmat Wharf", "Northern Customs House", "Storm Watchtower"],
      notableChars: ["Alger Wilson", "Benson Moretti"]
    },
    {
      id: "constant",
      name: "Constant",
      lat: 41,
      lon: -68,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Loen Kingdom · Midseashire Route",
      deity: "Evernight Goddess · Lord of Storms",
      pathwayIds: ["darkness", "fool"],
      volumes: [2, 4, 5],
      epochs: {
        1: "Low rolling ridge east of the continental divide.",
        2: "Wild timberland under primordial darkness.",
        3: "Quiet waystation along early human trade paths.",
        4: "Estate corridor belonging to Fourth Epoch noble lines.",
        5: "A bustling railway and river junction linking Backlund, Tingen, and coastal trade ports."
      },
      summary: "A modest commercial city within Loen's interior network, prized by travelers moving between Backlund's central boroughs and the eastern counties.",
      landmarks: ["Constant Steam Station", "Old Stone Market", "Nighthawk Regional Post"],
      notableChars: ["Klein Moretti", "Leonard Mitchell", "Dunn Smith"]
    },
    {
      id: "midseashire",
      name: "Midseashire",
      lat: 41,
      lon: -74,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Loen Kingdom · Westward County",
      deity: "Evernight Goddess · Steam & Machinery",
      pathwayIds: ["darkness", "paragon", "visionary"],
      volumes: [2, 4, 5],
      epochs: {
        1: "Broad alluvial plain shaped by ancient western rivers.",
        2: "Border march between mountain beasts and coastal tribes.",
        3: "Pastoral valley flourishing after the Cataclysm.",
        4: "Frontier province under imperial tax collectors and knight orders.",
        5: "Golden agricultural heartland and manor county supplying Backlund's noble estates."
      },
      summary: "Rolling wheatfields, stately limestone manors, and hunting lodges make Midseashire a quiet retreat for Loen's aristocracy and a vital grain corridor west of the capital.",
      landmarks: ["Midseashire Manor Estates", "Canal Locks of the West", "Provincial Cathedral"],
      notableChars: ["Audrey Hall", "Earl Hall", "Hibbert Hall", "Sir Deweyville"]
    },
    {
      id: "hornacis-peak",
      name: "Hornacis Main Peak",
      lat: 50,
      lon: -75,
      category: "mythic",
      region: "Northern Continent",
      regionId: "northern",
      priority: 1,
      faction: "Antigonus Family · Church of Evernight",
      deity: "Evernight Goddess · Antigonus",
      pathwayIds: ["fool", "darkness"],
      volumes: [1, 4, 6, 7],
      epochs: {
        1: "Towering volcanic ridge thrust skyward during the Creator's splitting.",
        2: "Ancient domain tied to the Nation of the Evernight and Demonic Wolf Flegrea.",
        3: "Hidden high-altitude sanctuary concealed from the warring gods.",
        4: "Ancestral fortress of the Antigonus Family rising above endless clouds.",
        5: "Concealed palace above the snowline guarded by Evernight's power — silent resting place of the Fool's Uniqueness."
      },
      summary: "Piercing above a sea of gray clouds at the spine of the Hornacis Mountain Range, the Main Peak holds the forgotten Palace of the Antigonus Family and the ancient Nation of the Evernight.",
      landmarks: ["Palace of the Antigonus Family", "Evernight Concealment Veil", "Stone Statues of the Peak", "Cloud-Sea Ridge"],
      notableChars: ["Antigonus", "Evernight Goddess", "Klein Moretti", "Zaratul", "Kotar"]
    },
    {
      id: "trier",
      name: "Trier",
      lat: 42,
      lon: -96,
      category: "empire",
      region: "Northern Continent",
      regionId: "northern",
      priority: 1,
      faction: "Intis Republic · Sauron Dynasty Roots",
      deity: "Eternal Blazing Sun · God of Steam and Machinery",
      pathwayIds: ["red-priest", "paragon", "sun", "demoness", "black-emperor"],
      volumes: [2, 4, 5, 6],
      epochs: {
        1: "Sunlit river basin formed between western ranges and inland plains.",
        2: "Territorial margin ruled by ancient dragon and mutant flocks.",
        3: "Flourishing river settlement touched by early Sun worship.",
        4: "Heart of the Sauron noble heartlands and buried catacombs of Fourth Epoch Blood Emperors.",
        5: "Radiant capital of the Intis Republic — shaped by Emperor Roselle's boulevards, salons, and steam marvels."
      },
      summary: "The glittering, decadent heart of the Intis Republic. Above ground rise avenues of glass arcades, cafés, and monuments raised by Emperor Roselle; far below stretch labyrinthine catacombs concealing Fourth Epoch secrets and hidden sects.",
      landmarks: ["Champ de Mars", "Catacombs of Fourth Epoch Trier", "Eternal Blazing Sun Cathedral", "Gustav Triumphal Arch", "Quartier de la Gare"],
      notableChars: ["Emperor Roselle Gustav", "Bernadette Gustav", "Zaratul", "Pallez Zoroast", "Sauron & Einhorn"]
    },
    {
      id: "intis-highlands",
      name: "Intis Highlands",
      lat: 45,
      lon: -103,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Intis Republic · Vineyard Provinces",
      deity: "Eternal Blazing Sun · God of Steam and Machinery",
      pathwayIds: ["sun", "paragon", "red-priest"],
      volumes: [2, 4, 5],
      epochs: {
        1: "Uplifted limestone plateau overlooking western winds.",
        2: "Windswept wilderness sheltered beneath rocky crags.",
        3: "Sparse highland villages trading salt and wool.",
        4: "Borderland castles guarding western approaches to the imperial heartland.",
        5: "Sun-warmed terraces of celebrated vineyards, hilltop estates, and rural machinery guilds."
      },
      summary: "West of Trier lie golden rolling plateaus famous for vintage Intis wines, old stone châteaux, and early mechanical mills constructed during Roselle's reforms.",
      landmarks: ["Grand Vineyard Châteaux", "Sunlit Plateau Abbeys", "Western Trade Road"],
      notableChars: ["Emperor Roselle Gustav", "Bernadette Gustav"]
    },
    {
      id: "st-millom",
      name: "St. Millom",
      lat: 60,
      lon: -95,
      category: "empire",
      region: "Northern Continent",
      regionId: "northern",
      priority: 1,
      faction: "Feysac Empire · Einhorn Dynasty",
      deity: "God of Combat",
      pathwayIds: ["twilight-giant", "red-priest", "darkness"],
      volumes: [4, 5, 6],
      epochs: {
        1: "Frozen northern basin born from the first great glacial surge.",
        2: "Shadowed border of the ancient Giant lineages and winter titans.",
        3: "Hardened stronghold of northern tribes venerating twilight and bronze.",
        4: "Martial bastion of House Einhorn against rival Fourth Epoch emperors.",
        5: "Fortress capital of the Feysac Empire — crowned in frost, iron foundries, and monumental bronze halls."
      },
      summary: "Anchored deep in the sub-arctic north, St. Millom mirrors the unyielding spirit of the Feysac Empire. Massive granite bastions, soaring bronze statues of the God of Combat, and roaring artillery works stand defiant against winter storms.",
      landmarks: ["Imperial Citadel of Einhorn", "Grand Cathedral of the God of Combat", "St. Millom Armor Foundries", "Twilight Parade Grounds"],
      notableChars: ["God of Combat", "Sauron & Einhorn", "Evernight Goddess"]
    },
    {
      id: "feysac-tundra",
      name: "Feysac Tundra",
      lat: 62,
      lon: -112,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Feysac Empire · Northern Marches",
      deity: "God of Combat",
      pathwayIds: ["twilight-giant", "chained", "wheel-of-fortune"],
      volumes: [5, 6],
      epochs: {
        1: "Permafrost expanse sculpted by primordial polar storms.",
        2: "Desolate outer frontier of ancient giant wanderers.",
        3: "Sparse hunting trails traced by hardy northern nomads.",
        4: "Frozen buffer shield protecting the north's western flank.",
        5: "Sub-zero steppe of pine taiga, iron mines, and watchful border garrisons."
      },
      summary: "A vast realm of howling wind, dark spruce, and frozen rivers stretching west from St. Millom toward the polar ice drift.",
      landmarks: ["Iron Watch Forts", "Permafrost Rail Terminus", "Northern Taiga Shrine"],
      notableChars: ["God of Combat", "Sauron & Einhorn"]
    },
    {
      id: "feynapotter-city",
      name: "Feynapotter City",
      lat: 28,
      lon: -102,
      category: "empire",
      region: "Northern Continent",
      regionId: "northern",
      priority: 1,
      faction: "Feynapotter Kingdom · Castiya Dynasty",
      deity: "Earth Mother",
      pathwayIds: ["mother", "moon", "hermit"],
      volumes: [4, 5, 6],
      epochs: {
        1: "Fertile volcanic basin south of the central mountain spine.",
        2: "Ancient sanctuary influenced by Sanguine Ancestor Lilith and vitality.",
        3: "Verdant agricultural valley blessed with perpetual harvests.",
        4: "Royal seat of the Castiya family balancing faith and survival.",
        5: "Sun-drenched capital of the Feynapotter Kingdom — a city of grain terraces, apothecaries, and Earth Mother cathedrals."
      },
      summary: "Cradled among fertile golden basins in the southwest of the Northern Continent, Feynapotter City is famed for abundant harvests, herbal medicine, and the deep crimson-moon heritage of the Sanguine alongside the Church of the Earth Mother.",
      landmarks: ["Harvest Cathedral of the Earth Mother", "Castiya Royal Gardens", "Golden Grain Exchange", "Old Apothecary Quarter"],
      notableChars: ["Earth Mother", "Emlyn White", "Frank Lee", "Ernes Boyar"]
    },
    {
      id: "lenburg",
      name: "Lenburg",
      lat: 31,
      lon: -83,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 2,
      faction: "Independent Buffer State · Church of Knowledge",
      deity: "God of Knowledge and Wisdom",
      pathwayIds: ["white-tower", "hermit", "paragon"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Elevated central-south karst plateau flanked by warm seas.",
        2: "Quiet refuge between warring dragons and primordial beasts.",
        3: "Mountain sanctuary of early scribes preserving lost tablets.",
        4: "Scholarly city-state enduring between rival northern emperors.",
        5: "Neutral capital of wisdom — a serene sanctuary of archives, spires, and polymath academies."
      },
      summary: "The foremost of the three neutral buffer states wedged between Loen, Intis, and Feynapotter. Lenburg's ivory towers guard the headquarters of the Church of the God of Knowledge and Wisdom.",
      landmarks: ["Cathedral of Knowledge and Wisdom", "Lenburg Great Library", "High Scholars' Square"],
      notableChars: ["God of Knowledge and Wisdom", "Edwina Edwards"]
    },
    {
      id: "masin",
      name: "Masin",
      lat: 28,
      lon: -79,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Independent Buffer State · Church of Knowledge",
      deity: "God of Knowledge and Wisdom",
      pathwayIds: ["white-tower", "justiciar"],
      volumes: [5, 6],
      epochs: {
        1: "Sunlit southern terrace descending toward the Midseashire waters.",
        2: "Early coastal ridge inhabited by isolated tribes.",
        3: "Caravan stop joining plateau scholars to southern bays.",
        4: "Fortified way-town safeguarding trade through central passes.",
        5: "Scholarly sister state to Lenburg and Segar, famed for libraries, diplomacy, and coastal orchards."
      },
      summary: "Positioned east of Lenburg along the warm southern flank of the Northern Continent, Masin maintains quiet neutrality under the protection of the Church of Knowledge and Wisdom.",
      landmarks: ["Masin Harbor Archives", "Council Hall of Scribes", "Olive Terrace Way"],
      notableChars: ["God of Knowledge and Wisdom", "Edwina Edwards"]
    },
    {
      id: "segar",
      name: "Segar",
      lat: 29,
      lon: -87,
      category: "city",
      region: "Northern Continent",
      regionId: "northern",
      priority: 3,
      faction: "Independent Buffer State · Church of Knowledge",
      deity: "God of Knowledge and Wisdom",
      pathwayIds: ["white-tower", "mother"],
      volumes: [5, 6],
      epochs: {
        1: "Western shelf of the central plateau bordering fertile plains.",
        2: "Forest highland along primordial migration corridors.",
        3: "Hilltop settlement preserving stone calendars.",
        4: "Small barony balancing Feynapotter and northern empires.",
        5: "Third of the scholarly neutral states, bridging Feynapotter's agriculture with Lenburg's wisdom."
      },
      summary: "Completing the triad of neutral nations beside Lenburg and Masin, Segar shelters astronomers, cartographers, and cautious diplomats between rival great powers.",
      landmarks: ["Segar Observatory", "Treaty Plaza", "Cedar College"],
      notableChars: ["God of Knowledge and Wisdom"]
    },

    /* ==================== SOUTHERN CONTINENT (5) ==================== */
    {
      id: "west-balam",
      name: "West Balam",
      lat: -22,
      lon: -66,
      category: "empire",
      region: "Southern Continent",
      regionId: "southern",
      priority: 1,
      faction: "Loen Colony · Balam Legacy",
      deity: "Death (historic) · Evernight · Lord of Storms",
      pathwayIds: ["death", "chained", "twilight-giant"],
      volumes: [3, 4, 5, 6],
      epochs: {
        1: "Primeval jungle basin split by vast western rivers.",
        2: "Deep canopy domain echoing with Phoenix Ancestor Kvastir's heritage.",
        3: "Heartland of early feathered-serpent and ancestor rites.",
        4: "Western bastion of the mighty Balam Empire under Death Salinger.",
        5: "Contested colonial region under Loen and local Numinous Episcopate resistance."
      },
      summary: "Stretching from emerald rainforests to misty upland valleys, West Balam still breathes with ancient death rituals, weathered step-pyramids, and the lingering shadow of the Balam Empire.",
      landmarks: ["Old Balam Pyramids", "Colonial Rail Line", "Numinous Catacombs"],
      notableChars: ["Azik Eggers", "Salinger", "Ludwell", "Patrick Bryan"]
    },
    {
      id: "east-balam",
      name: "East Balam",
      lat: -12,
      lon: -54,
      category: "empire",
      region: "Southern Continent",
      regionId: "southern",
      priority: 1,
      faction: "Colonial Frontier · Former Balam Capital",
      deity: "Death (historic) · Eternal Blazing Sun",
      pathwayIds: ["death", "red-priest", "sun"],
      volumes: [3, 4, 5, 6],
      epochs: {
        1: "Broad river delta facing the rising eastern tides.",
        2: "Ancient tropical sanctuary shaped by Phoenix and Mutant lineages.",
        3: "Early coastal kingdom of spirit mediums and obsidian altars.",
        4: "Imperial capital of the Balam Empire and anchor of the Pale Era.",
        5: "Dense plantation ports and jungle ruins fought over by Intis, Loen, and the Rose School of Thought."
      },
      summary: "Once the gleaming obsidian capital of the Balam Empire under the Blood-and-Death Consul Salinger, East Balam now blends colonial steamships with secret ancestral shrines hidden inside impenetrable rainforests.",
      landmarks: ["Balam Imperial Ruins", "River Delta Port", "Obsidian Altar District", "Spirit Medium Sanctuaries"],
      notableChars: ["Salinger", "Azik Eggers", "Suah", "Reinette Tinekerr", "Sharron", "Maric"]
    },
    {
      id: "highland-kingdom",
      name: "Highland Kingdom",
      lat: -6,
      lon: -71,
      category: "city",
      region: "Southern Continent",
      regionId: "southern",
      priority: 2,
      faction: "Highland Natives · Chained & Moon Sects",
      deity: "Chained God · Mother Tree of Desire",
      pathwayIds: ["chained", "moon", "death"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Sheer western mountain spine raised during continental upheaval.",
        2: "Cloud-wrapped summits sheltering Mutant King lineages.",
        3: "Terraced cliff sanctuaries carved out of basalt.",
        4: "Stubborn mountain realm resisting full imperial subjugation.",
        5: "Misty highland stronghold steeped in wooden masks, restraint curses, and Rose School legends."
      },
      summary: "Perched high along the jagged western spine of the Southern Continent, the Highland Kingdom endures in cloud-shrouded stone villages haunted by ancient curses and silent masked statues.",
      landmarks: ["Cloud-Wall Citadels", "Mask-Maker Terraces", "Basalt Stairways"],
      notableChars: ["Chained God", "Mother Tree of Desire", "Suah", "Maric", "Sharron"]
    },
    {
      id: "paz-river-valley",
      name: "Paz River Valley",
      lat: -34,
      lon: -60,
      category: "city",
      region: "Southern Continent",
      regionId: "southern",
      priority: 2,
      faction: "Southern Colonials · Numinous Episcopate",
      deity: "Death (historic) · Evernight Goddess",
      pathwayIds: ["death", "darkness", "fool"],
      volumes: [4, 5, 6],
      epochs: {
        1: "Wide southern flood basin carving toward polar currents.",
        2: "Cool marshlands beneath starry austral skies.",
        3: "Quiet estuary attracting wandering southern tribes.",
        4: "Prosperous river artery serving the southern imperial fleets.",
        5: "Fertile colonial valley of timber mills, fogbound plantations, and buried pale-bone relics."
      },
      summary: "Winding toward the cold southern cape of the continent, the Paz River Valley is known for sweeping river mists, silver-birch groves, and old Balam river forts repurposed by Fifth Epoch colonizers.",
      landmarks: ["Paz Estuary Docks", "Misty Floodplains", "Old Balam River Fort"],
      notableChars: ["Azik Eggers", "Patrick Bryan"]
    },
    {
      id: "calderon-ruins",
      name: "Southern Calderon Ruins",
      lat: -44,
      lon: -64,
      category: "forbidden",
      region: "Southern Continent",
      regionId: "southern",
      priority: 2,
      faction: "Underworld Threshold · Spirit World Fold",
      deity: "Death (Salinger) · Evernight Goddess",
      pathwayIds: ["death", "darkness", "door"],
      volumes: [5, 6, 7],
      epochs: {
        1: "Deep volcanic fissure echoing with the First Epoch's astral fracture.",
        2: "Bleak southernmost sanctuary revered by ancient phoenix-descended priests.",
        3: "Shadowed border where waking stone brushes the edge of the Spirit World.",
        4: "Legendary City of Calderon — gateway forged toward the Underworld of Death.",
        5: "A silent, half-real ruin of black stone pillars and eternal fog suspended beyond the mortal shore."
      },
      summary: "Hidden far south where the landmass narrows toward polar ice, the legendary City of Calderon bridges reality and the Underworld — a haunting relic of Phoenix Ancestor Kvastir and Death Salinger.",
      landmarks: ["River of Eternal Darkness Threshold", "Obsidian Gate of Calderon", "Ghostly Tower Spires"],
      notableChars: ["Salinger", "Evernight Goddess", "Azik Eggers", "Klein Moretti"]
    },

    /* ==================== THE FIVE SEAS & ISLANDS (10) ==================== */
    {
      id: "bayam",
      name: "Bayam · Rorsted Archipelago",
      lat: 18,
      lon: -54,
      category: "sea",
      region: "The Five Seas",
      regionId: "seas",
      priority: 1,
      faction: "Loen Colony · Sea God Kalvetua Cult",
      deity: "Lord of Storms · Sea God Kalvetua (The Fool)",
      pathwayIds: ["tyrant", "fool", "wheel-of-fortune", "death"],
      volumes: [3, 4, 5],
      epochs: {
        1: "Volcanic island chain thrown up between northern and southern plates.",
        2: "Shattered oceanic barrier touching the ancient elven domain.",
        3: "Sheltered lagoon islands inhabited by early maritime tribes.",
        4: "Trading stop for pirate corsairs and fleeing island cultists.",
        5: "Vibrant capital of the Rorsted Archipelago — famous for turquoise reefs, spice docks, Storm cathedrals, and the Sea God's whispers."
      },
      summary: "The jewel of the Rorsted Archipelago, Bayam blends colonial Loen masonry, bright market bazaars, and indigenous wooden totems rising beneath humid tropical skies — where Gehrman Sparrow reshaped a Sea God's legend.",
      landmarks: ["Bayam Harborfront", "Cathedral of the Waves", "Kalvetua Underground Sanctum", "Blue Mountain Island", "Resistance Hideouts"],
      notableChars: ["Klein Moretti", "Danitz", "Alger Wilson", "Kalvetua", "Elland Kag", "Frank Lee"]
    },
    {
      id: "gargas-archipelago",
      name: "Gargas Archipelago",
      lat: 35,
      lon: -41,
      category: "sea",
      region: "The Five Seas",
      regionId: "seas",
      priority: 3,
      faction: "Intis & Independent Pirate Routes",
      deity: "Lord of Storms · Eternal Blazing Sun",
      pathwayIds: ["tyrant", "hermit", "red-priest"],
      volumes: [3, 5],
      epochs: {
        1: "Basalt ridges emerging along mid-ocean rift lines.",
        2: "Storm-lashed islets frequented by deep-sea monsters.",
        3: "Uncharted shoals navigated only by daring wanderers.",
        4: "Smuggler anchorage during northern naval wars.",
        5: "A cluster of warm trade islands linking Pritz and Sonia Sea shipping corridors with hidden black markets."
      },
      summary: "Dotting the western reaches of the Sonia Sea, the Gargas Archipelago serves merchant steamships, naval cruisers, and bold bounty hunters chasing secrets between continents.",
      landmarks: ["Gargas Trade Wharf", "Smuggler's Cove", "Coral Lighthouse"],
      notableChars: ["Edwina Edwards", "Danitz", "Cattleya"]
    },
    {
      id: "sonia-island",
      name: "Sonia Island",
      lat: 27,
      lon: -38,
      category: "sea",
      region: "The Five Seas",
      regionId: "seas",
      priority: 2,
      faction: "Sonia Sea · Five Pirate Kings",
      deity: "Lord of Storms · Elf King Legacy",
      pathwayIds: ["tyrant", "error", "moon", "chained"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Broad oceanic tableland sculpted by primal seismic upheavals.",
        2: "Sacred heart of Elf King Soniathrym's sea-swept court.",
        3: "Ruined marble archipelago echoing with fading storm hymns.",
        4: "Haunted waypoint avoided by cautious imperial fleets.",
        5: "Largest isle of the central Sonia Sea — crossroads of pirate admirals, sea ruins, and hidden elven vaults."
      },
      summary: "Named for the ancient Elf King whose song once ruled the ocean, Sonia Island anchors the turquoise yet treacherous Sonia Sea — a magnet for pirates, treasure hunters, and ancient artifacts.",
      landmarks: ["Elven Tidal Ruins", "Admiral's Anchorage", "Sonia Cliffs"],
      notableChars: ["Soniathrym", "Alger Wilson", "Nast Solomon", "Cattleya", "Edwina Edwards"]
    },
    {
      id: "bansy-harbor",
      name: "Bansy Harbor",
      lat: 29,
      lon: -35,
      category: "forbidden",
      region: "The Five Seas",
      regionId: "seas",
      priority: 2,
      faction: "Quarantined Sea Port · Church of Storms",
      deity: "Lord of Storms · Red Priest (historic seal)",
      pathwayIds: ["tyrant", "red-priest", "death"],
      volumes: [3, 4, 5],
      epochs: {
        1: "Sunken caldera forming a deceptively calm natural bay.",
        2: "Coastal ridge haunted by ancient oceanic echoes.",
        3: "Small fisher's cove near the edge of the eastern fog.",
        4: "Secret anchor tied to forgotten Fourth Epoch weather rituals.",
        5: "Eerie mist-shrouded port sealed behind Storm warnings — famed for its sinister telegraph station and bloody fog."
      },
      summary: "A coastal town on Sonia Island wrapped in salt-heavy silence and old warning bells. Behind locked shutters and Storm cathedral runes lingers a chilling Fourth Epoch curse that forbids strangers after dark.",
      landmarks: ["Bansy Telegraph Office", "Sealed Storm Chapel", "Fog-Bound Pier"],
      notableChars: ["Klein Moretti", "Danitz", "Alger Wilson", "Medici"]
    },
    {
      id: "oravi-island",
      name: "Oravi Island",
      lat: 23,
      lon: -26,
      category: "sea",
      region: "The Five Seas",
      regionId: "seas",
      priority: 3,
      faction: "Sonia Sea Outpost · Independent",
      deity: "Lord of Storms · Eternal Blazing Sun",
      pathwayIds: ["tyrant", "hermit", "paragon"],
      volumes: [3, 5],
      epochs: {
        1: "Outer volcanic outcrop facing the eastern abyssal trench.",
        2: "Easternmost tidal stone near the ancient sea frontier.",
        3: "Remote rock swept by endless trade winds.",
        4: "Watchpoint observing the rising storms of the Berserk Sea.",
        5: "Easternmost civilized harbor before the roaring wall of the Berserk Sea — famed for steamship refits and strange travelers."
      },
      summary: "Perched on the very rim of navigable waters before the Berserk Sea, Oravi Island serves as a last haven for captains, adventurers, and mystics braving the lightning wall.",
      landmarks: ["Oravi Coal Pier", "Cliffside Tavern Row", "Eastern Storm Bell"],
      notableChars: ["Klein Moretti", "Danitz", "Anderson Hood", "Frank Lee"]
    },
    {
      id: "berserk-sea",
      name: "Berserk Sea Vortex",
      lat: 28,
      lon: -16,
      category: "forbidden",
      region: "The Five Seas",
      regionId: "seas",
      priority: 1,
      faction: "Natural Divine Barrier · Storm Domain",
      deity: "Lord of Storms · Ancient Sun God (barrier)",
      pathwayIds: ["tyrant", "sun", "door"],
      volumes: [3, 5, 6, 7],
      epochs: {
        1: "Oceanic fracture zone split wide open in the Age of Chaos.",
        2: "Calm central sea dividing ancient eastern and western realms.",
        3: "Transformed during the Cataclysm into a howling graveyard of thunder and maelstroms.",
        4: "Impassable tempest wall sealing off the Forsaken Land of the Gods.",
        5: "Perpetual swirling vortex of hurricane clouds, violet lightning, and impossible currents blocking eastbound sails."
      },
      summary: "A colossal cyclonic scar separating the civilized Five Seas from the Forsaken Land of the Gods. Only the narrowest legends of safe passages — or the power of deities — dare pierce its boiling clouds.",
      landmarks: ["Eye of the Perpetual Storm", "Lightning Reef Wall", "Sunken Fleet Graveyard"],
      notableChars: ["Lord of Storms", "Alger Wilson", "Klein Moretti", "Nast Solomon"]
    },
    {
      id: "sea-of-ruins",
      name: "Sea of Ruins",
      lat: 42,
      lon: -20,
      category: "mythic",
      region: "The Five Seas",
      regionId: "seas",
      priority: 2,
      faction: "Uncharted Ancient Sea · Black Emperor Fleet",
      deity: "Black Emperor (remnant) · Lord of Storms",
      pathwayIds: ["black-emperor", "tyrant", "error"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Submerged continental shelf shattered by the First Epoch deluge.",
        2: "Drowned remnants of primordial maritime spires.",
        3: "Half-submerged monument fields swept by cold currents.",
        4: "Battleground of the War of the Four Emperors — strewn with ruined palaces and lost mausoleums.",
        5: "Treacherous northern ocean scattered with sunken stone islands, phantom fleets, and the Black Emperor's legend."
      },
      summary: "North of the Berserk Sea lies a haunting expanse of broken marble pillars jutting straight from obsidian waves. Ships drift between half-drowned Fourth Epoch palaces whispered to guard lost treasures.",
      landmarks: ["Drowned Palace Arches", "Ghost Flagship Lanes", "Maelstrom Reefs"],
      notableChars: ["Nast Solomon", "Solomon", "Bernadette Gustav", "Senor"]
    },
    {
      id: "fog-sea-archipelago",
      name: "Fog Sea Archipelago",
      lat: 24,
      lon: -145,
      category: "sea",
      region: "The Five Seas",
      regionId: "seas",
      priority: 2,
      faction: "Fog Sea Pirates · Western Shipping",
      deity: "Lord of Storms · Mother Goddess Myths",
      pathwayIds: ["tyrant", "wheel-of-fortune", "fool", "hermit"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Isolated volcanic chains west of the Northern Continent.",
        2: "Endless gray fogbanks cloaking distant oceanic ruins.",
        3: "Unmapped mist islands beyond coastal navigation.",
        4: "Refuge for exiles seeking distance from imperial wars.",
        5: "Mysterious archipelago veiled in impenetrable salt mist — home to hidden shipyards, pirate kings, and wandering seers."
      },
      summary: "Lying west of the Northern Continent beyond standard compass bearings, the Fog Sea shrouds jagged volcanic islands in luminous silver vapor where fortunes change with every shifting wind.",
      landmarks: ["Silver-Mist Atolls", "Hidden Pirate Shipyard", "Uncharted Lighthouse"],
      notableChars: ["Bernadette Gustav", "Cattleya", "Tracy", "Katarina Pelle"]
    },
    {
      id: "abyss-entrance",
      name: "Abyss Entrance",
      lat: 10,
      lon: -165,
      category: "forbidden",
      region: "The Five Seas",
      regionId: "seas",
      priority: 2,
      faction: "Abyssal Domain · Devil Pathway",
      deity: "Dark Side of the Universe · Devil Monarch Farbauti",
      pathwayIds: ["abyss", "chained", "demoness"],
      volumes: [5, 6, 7],
      epochs: {
        1: "Deepest oceanic wound torn open when the Creator separated.",
        2: "Ancient threshold of Devil Monarch Farbauti's dread domain.",
        3: "Blighted trench radiating silent madness beneath calm waves.",
        4: "Avoided maritime void whispered about only in banned grimoires.",
        5: "A terrifying downward spiral of blackened water descending toward the foul depths of the Abyss."
      },
      summary: "Far west in the desolate outer reaches of the Fog Sea, the ocean itself yields to a lightless, whispering abyss associated with Devils, ancient curses, and the Dark Side of the Universe.",
      landmarks: ["Black-Water Trench", "Sunken Iron Chains", "Whispering Horizon"],
      notableChars: ["Dark Side of the Universe", "Jason Beria", "Suah"]
    },
    {
      id: "primitive-island",
      name: "Primitive Island",
      lat: 12,
      lon: -138,
      category: "mythic",
      region: "The Five Seas",
      regionId: "seas",
      priority: 3,
      faction: "Uncharted Sanctum · Ancient Beasts",
      deity: "Mother Tree of Desire · Earth Mother (myths)",
      pathwayIds: ["mother", "moon", "chained", "abyss"],
      volumes: [3, 5, 6],
      epochs: {
        1: "Prehistoric volcanic sanctuary untouched by continental erosion.",
        2: "Wild preserve echoing with colossal beasts and primordial vitality.",
        3: "Forgotten verdant isle drifting beyond maps of the gods.",
        4: "Mythical shore sought by eccentric explorers and Roselle's journals.",
        5: "Dense, roaring jungle island teeming with towering ancient creatures, rare Beyonder herbs, and buried stone totems."
      },
      summary: "An untamed emerald jewel marooned in the Fog Sea, celebrated in sailors' logs for giant primordial beasts, vibrant flora, and perilous Beyonder ingredients found nowhere else.",
      landmarks: ["Canopy of Colossi", "Obsidian Caldera Pool", "Ancient Stone Totems"],
      notableChars: ["Emperor Roselle Gustav", "Frank Lee", "Bernadette Gustav"]
    },

    /* ==================== FORSAKEN LAND & WESTERN CONTINENT (5) ==================== */
    {
      id: "city-of-silver",
      name: "City of Silver",
      lat: 18,
      lon: 40,
      category: "mythic",
      region: "Forsaken Land & Western Continent",
      regionId: "eastern",
      priority: 1,
      faction: "City of Silver · Church of the Fool (late 5th)",
      deity: "Ancient Sun God (historic) · The Fool",
      pathwayIds: ["sun", "twilight-giant", "fool", "hanged-man"],
      volumes: [1, 2, 3, 4, 5, 6],
      epochs: {
        1: "Scorched stone plateau left bare by the first awakening.",
        2: "Frontier borderland near the territories of ancient giants and sun-worshippers.",
        3: "Forged in the Cataclysm to shelter human survivors under eternal thunderbolts.",
        4: "Isolated bastion holding back darkness for over two millennia without sun or moon.",
        5: "Beacon of unyielding humanity — pale lantern-lit spires enduring lightning-torn nights until the Fool opens the door home."
      },
      summary: "Perched upon ash-gray rock deep within the lightless Forsaken Land of the Gods, the City of Silver survived over 2,500 years by flickering lightning flashes and candlelit patrols — producing Derrick Berg and Chief Colin Iliad.",
      landmarks: ["Six-Member Council Spire", "Central Hearth Altar", "Training Grounds of Silver", "Black-Grass Wilderness", "Afternoon Town Road"],
      notableChars: ["Derrick Berg", "Colin Iliad", "Lovia", "Waite Chirmont", "Joshua", "Klein Moretti"]
    },
    {
      id: "city-of-the-moon",
      name: "City of the Moon",
      lat: 8,
      lon: 52,
      category: "mythic",
      region: "Forsaken Land & Western Continent",
      regionId: "eastern",
      priority: 2,
      faction: "Moon City · Ancient Sun & Moon Survivors",
      deity: "Ancient Sun God · Mother Goddess (corruption) · The Fool",
      pathwayIds: ["moon", "mother", "sun", "fool"],
      volumes: [5, 6],
      epochs: {
        1: "Volcanic basin scarred by crimson fallout.",
        2: "Southern edge of eastern giant and sanguine migratory paths.",
        3: "Twin refuge alongside the City of Silver after the Cataclysm.",
        4: "Dwindling enclave struggling against mutations and perpetual night.",
        5: "A solemn surviving city of pale prayers, scarred lineages, and hope rekindled beside the City of Silver."
      },
      summary: "Hidden east-southeast of the City of Silver across mutated ash plains, the City of the Moon endured centuries of crimson fog and scarcity before uniting under the light of the Fool.",
      landmarks: ["Moon City Sanctuary", "Mutant Perimeter Wall", "Shrine of Pale Offerings"],
      notableChars: ["Moon City High Priestess", "Derrick Berg", "Colin Iliad", "Klein Moretti"]
    },
    {
      id: "giant-kings-court",
      name: "Giant King's Court",
      lat: 36,
      lon: 26,
      category: "mythic",
      region: "Forsaken Land & Western Continent",
      regionId: "eastern",
      priority: 1,
      faction: "Twilight Giant Seat · Ancient Sun God Legacy",
      deity: "Aurmir (2nd) · Ancient Sun God (3rd) · True Creator / Sasrir",
      pathwayIds: ["twilight-giant", "hanged-man", "sun", "error"],
      volumes: [5, 6, 7],
      epochs: {
        1: "Colossal ridge thrust upward at the western rim of the eastern continent.",
        2: "Radiant mountain capital of Giant King Aurmir, ruler of twilight and iron.",
        3: "Seized as the monumental residence of the Ancient Sun God and Sasrir's Shadow.",
        4: "Frozen forever at golden dusk inside the lightless Forsaken Land.",
        5: "A mythic golden citadel perpetually poised at sunset — crowning the path back to the outside sea."
      },
      summary: "Crowning towering ash-and-marble peaks, the Giant King's Court stands suspended in everlasting twilight. Titanic bronze columns, silent guardian halls, and the Shadow Palace of Sasrir hold the key to escaping the Forsaken Land.",
      landmarks: ["Steps of the Twilight Hall", "Palace of the Shadow (Sasrir)", "Frozen Dusk Colonnade", "Gate of the Silver Sea"],
      notableChars: ["Aurmir", "Ancient Sun God", "Sasrir", "Amon", "Colin Iliad", "Lovia", "Derrick Berg"]
    },
    {
      id: "chernobyl",
      name: "Chernobyl · Shadowed Wastes",
      lat: 42,
      lon: 48,
      category: "forbidden",
      region: "Forsaken Land & Western Continent",
      regionId: "eastern",
      priority: 1,
      faction: "Birthplace of Chaos · First Blasphemy Slate",
      deity: "Ancient Sun God (Grisha) · Original Creator · Chaos Sea",
      pathwayIds: ["sun", "visionary", "hanged-man", "error", "white-tower", "tyrant"],
      volumes: [6, 7, 8],
      epochs: {
        1: "Ground zero of the Original Creator's rupture — seeping with the Chaos Sea's dark tide.",
        2: "Sealed beneath black rock until the awakening of Grisha, the Ancient Sun God.",
        3: "Epicenter of divine awakening and the First Blasphemy Slate.",
        4: "Forbidden ash waste radiating ancient corrosion beneath lightning clouds.",
        5: "The ultimate secret of the planet's origin — a rusted Pre-Epoch ruin cradling the doorway to the Chaos Sea."
      },
      summary: "Deep within the blighted heart of the Forsaken Land stand crumbling concrete relics from before the First Epoch. Here the Ancient Sun God emerged from the Chaos Sea holding the First Blasphemy Slate.",
      landmarks: ["Rusted Reactor Shell", "Gate to the Chaos Sea", "Ash-Glass Crater", "First Slate Pedestal"],
      notableChars: ["Ancient Sun God", "Original Creator", "Amon", "Adam", "Klein Moretti"]
    },
    {
      id: "western-continent",
      name: "Western Continent Mist Seal",
      lat: 30,
      lon: 114,
      category: "mythic",
      region: "Forsaken Land & Western Continent",
      regionId: "eastern",
      priority: 1,
      faction: "Celestial Worthy's Seal · Nine Sefirot",
      deity: "Celestial Worthy of Heaven and Earth",
      pathwayIds: ["fool", "door", "error"],
      volumes: [6, 7, 8],
      epochs: {
        1: "Sealed behind an impassable luminous gray-silver veil by the Celestial Worthy.",
        2: "Isolated completely from the warring Ancient Gods across the seas.",
        3: "Untouched jade continent where hidden Sefirot slept apart from the Sun God.",
        4: "Mythical eastern frontier unreachable even by emperors and angels.",
        5: "Concealed behind swirling silver fog awaiting the dawn of the Apocalypse and the Lord of the Mysteries."
      },
      summary: "Beyond the cracked eastern rim of the Forsaken Land stretches a colossal, jade-emerald landmass shrouded in a glowing silver mist seal laid down in the First Epoch by the Celestial Worthy of Heaven and Earth.",
      landmarks: ["Boundary Veil of Silver Fog", "Jade Mountain Ridges", "Sealed Sefirot Heartland"],
      notableChars: ["Celestial Worthy of Heaven and Earth", "Klein Moretti", "Seven Lights of the Spirit World"]
    }
  ];

  window.LOTM_GLOBE_DATA = {
    REGIONS: REGIONS,
    EPOCH_TERRITORIES: EPOCH_TERRITORIES,
    LOCATIONS: LOCATIONS
  };
})();
