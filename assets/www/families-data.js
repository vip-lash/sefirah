/* ═══════════════════════════════════════════════════════════════════════════
   SEFIRAH v5.0.0 — Encyclopedia of Major LOTM Families
   24 Noble, Royal, Imperial, Angel & Ancient Houses (window.LOTM_FAMILIES)
   NOTE: Strictly spoiler-safe on character fates — zero death/alive status tags.
   ═══════════════════════════════════════════════════════════════════════════ */

window.LOTM_FAMILIES = [
  /* ─── 1. FOUR GREAT FIFTH-EPOCH RULING HOUSES ─── */
  {
    id: "augustus",
    name: "Augustus Family",
    epithet: "Sovereigns of the Iron & Fog Crown",
    tier: "Royal",
    pathwayIds: ["justiciar", "black-emperor"],
    pathwayLabel: "Justiciar (Arbiter) · Secret Black Emperor Links",
    backing: "Evernight Goddess · Lord of Storms · God of Steam & Machinery",
    peakEpoch: "5th Epoch",
    epochs: [4, 5],
    seat: "Backlund · St. George's Palace",
    globeLocId: "backlund",
    emblem: "crown",
    color: "#d8b25a",
    summary: "The reigning royal house of the Loen Kingdom, founded after the collapse of the Trunsoest United Empire with the blessing of three orthodox churches. Ruling from glittering Backlund, the Augustus dynasty commands parliament, navy, and the royal Arbiter lineage while concealing ominous subterranean rituals tied to law and imperial apotheosis.",
    history: [
      { epoch: "4th Epoch", title: "Vassal Dukes of Trunsoest", note: "Served as high-ranking military dukes under the Night Emperor's united banner, absorbing Arbiter laws, seals, and noble legions." },
      { epoch: "Early 5th Epoch", title: "Founding of the Loen Kingdom", note: "William Augustus I claimed the fertile eastern plains of the Northern Continent and forged the founding compact with the Evernight and Storm churches." },
      { epoch: "5th Epoch (1170s–1200s)", title: "Steam & Naval Expansion", note: "Responded to Roselle Gustav's industrial revolution by financing ironclads, railways, and overseas colonies across the Southern Continent." },
      { epoch: "5th Epoch (1349–1352)", title: "The Backlund Secret Project", note: "Beneath the fog of the capital, King George Augustus III orchestrated a vast clandestine scheme involving ancient mausoleums and imperial law." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["William Augustus I (Founding Sovereign of Loen)", "George Augustus III (Reigning Monarch)"] },
      { rank: "Royal Council & Princes", entries: ["Prince Edessak Augustus (Royal Heir & Patron)", "Royal Dukes of the Arbiter Bloodline"] },
      { rank: "Core Bloodline", entries: ["House of Augustus Palace Guard", "Direct Royal Line of Backlund"] },
      { rank: "Allied Branches", entries: ["Loen Cabinet & Admiralty Loyalist Houses", "MI9 Secret Intelligence Wardens"] }
    ],
    allies: ["Church of the Evernight Goddess", "Church of the Lord of Storms", "Church of Steam & Machinery", "House of Hall"],
    rivals: ["House of Sauron / Intis Republic", "House of Einhorn / Feysac Empire", "Aurora Order & Subversive Sects"],
    members: ["William Augustus I", "George Augustus III", "Prince Edessak Augustus"],
    heirlooms: ["Crown of Loen & Royal Scepter", "Arbiter High-Sequence Formulas", "Backlund Royal Mausoleum Seals", "0-02 Trunsoest Lineage Charters"]
  },
  {
    id: "sauron",
    name: "Sauron Family",
    epithet: "Crimson Marshals of Old Intis",
    tier: "Royal",
    pathwayIds: ["red-priest", "demoness"],
    pathwayLabel: "Red Priest (Hunter)",
    backing: "Historic Eternal Blazing Sun & God of Steam Allies",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Trier · Old Royal Quarter",
    globeLocId: "trier",
    emblem: "flame",
    color: "#d96348",
    summary: "Once the proud royal dynasty of the Kingdom of Intis, descended from Fourth Epoch warlords who mastered the Red Priest pathway of fire, conspiracy, and command. Toppled from the throne by Emperor Roselle's republican revolution, the Saurons endure within Intis's secret military circles and dark underground crypts linked to the fused Sauron-Einhorn-Medici legend.",
    history: [
      { epoch: "4th Epoch", title: "Champions of the War of Four Emperors", note: "Commanded elite Hunter legions across the central-western Northern Continent, trading blows and pacts with Tudor and Einhorn lines." },
      { epoch: "Early 5th Epoch", title: "Dynasty of the Kingdom of Intis", note: "Established the pre-revolutionary Intis throne with backing from the Eternal Blazing Sun, styling Trier as a jewel of marble and romance." },
      { epoch: "5th Epoch (1173–1192)", title: "The Gustav Revolution", note: "Emperor Roselle Gustav dismantled the monarchy, scattering royal Sauron factions into exiled salons, secret ministries, and occult conspiracies." },
      { epoch: "5th Epoch (1349–1352)", title: "Shadows Beneath Trier & Backlund", note: "Remnant Sauron scions maintain deep ties with Intis espionage, the Red Angel's lingering echo, and quiet alignments with the Demoness Sect." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Old Royal Sauron Patriarchs", "Sauron & Einhorn (Historic War-Line Legacy)"] },
      { rank: "High Council / Elders", entries: ["Red Priest Conspirator Lineage", "Exiled Royal Generals & Advisors"] },
      { rank: "Core Bloodline", entries: ["Sauron-Branch Aristocrats in Trier"] },
      { rank: "Covert Agents", entries: ["Intis Intelligence & Diplomatic Attachés", "Demoness-Linked Underground Cells"] }
    ],
    allies: ["Eternal Blazing Sun (historic)", "Iron and Blood Cross Order", "Demoness Sect (situational)"],
    rivals: ["House of Gustav", "House of Augustus / Loen", "Church of Steam Reformists"],
    members: ["Sauron & Einhorn"],
    heirlooms: ["Hunter Sequence War Manuals", "Intis Old-Crown Signets", "Crimson Marshal Sealed Charms", "Trier Underground Vault Keys"]
  },
  {
    id: "einhorn",
    name: "Einhorn Family",
    epithet: "Ironblood Tsars of the North",
    tier: "Royal",
    pathwayIds: ["red-priest", "twilight-giant"],
    pathwayLabel: "Red Priest (Hunter) · Twilight Giant Backing",
    backing: "Church of the God of Combat",
    peakEpoch: "5th Epoch",
    epochs: [4, 5],
    seat: "St. Millom · Winter Citadel",
    globeLocId: "st-millom",
    emblem: "tower",
    color: "#73a8cc",
    summary: "The towering, steel-hearted imperial house of the Feysac Empire, forged amid glaciers and mountain fortresses where legends of ancient giants still linger. Carrying the Red Priest pathway in their blood alongside fierce devotion to the God of Combat, the Einhorns prize valor, discipline, and iron conquest above polite Backlund intrigue.",
    history: [
      { epoch: "4th Epoch", title: "Giants' Human Champions", note: "Held the frozen northern frontier during the collapse of the ancient empires, guarding relics of the Twilight Giant heritage." },
      { epoch: "Early 5th Epoch", title: "Rise of the Feysac Empire", note: "United the northern clans around St. Millom beneath the banners of the God of Combat, becoming the continent's foremost military powerhouse." },
      { epoch: "5th Epoch (1300s)", title: "Continental Arms Race", note: "Challenged Loen and Intis across the northern seas and colonial routes, forging massive ironclad fleets and warrior legions." },
      { epoch: "5th Epoch (1350–1352)", title: "Storm over the Northern Continent", note: "Secretly coordinated Red Priest maneuvers and high-tier offensive strikes as the fragile balance of the Seven Churches trembled." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Feysac Founding Warlords", "Sauron & Einhorn (Historic Red Priest Tie)"] },
      { rank: "Imperial Marshals", entries: ["High Admirals of the Northern Seas", "Keepers of the Twilight Banners"] },
      { rank: "Core Bloodline", entries: ["Imperial House of St. Millom", "Winter Citadel Heir-Line"] },
      { rank: "Banner Orders", entries: ["Giant-Blooded Guard Regiments", "Church of Combat Knights"] }
    ],
    allies: ["Church of the God of Combat", "Intis Republic (strategic pacts)", "Sauron-Linked War Orders"],
    rivals: ["House of Augustus / Loen Kingdom", "Church of the Evernight Goddess", "Church of the Lord of Storms"],
    members: ["Sauron & Einhorn"],
    heirlooms: ["Twilight Standard of St. Millom", "Red Priest Battle Formations", "Frozen Citadel Armor Relics", "Northern Fleet Brass Charts"]
  },
  {
    id: "castiya",
    name: "Castiya Family",
    epithet: "Wardens of the Fertile Scales",
    tier: "Royal",
    pathwayIds: ["justiciar", "mother"],
    pathwayLabel: "Justiciar (Arbiter) · Earth Mother Patronage",
    backing: "Church of Earth Mother",
    peakEpoch: "5th Epoch",
    epochs: [4, 5],
    seat: "Feynapotter City · Emerald Court",
    globeLocId: "feynapotter-city",
    emblem: "scales",
    color: "#82b86e",
    summary: "The serene yet formidable royal dynasty of the Feynapotter Kingdom, ruling the golden agricultural heartlands south-west of Intis. Born of the Trunsoest imperial diaspora, House Castiya pairs the stern precision of the Justiciar pathway with the bountiful blessing of the Earth Mother, serving as the continent's granary and quiet diplomatic counterweight.",
    history: [
      { epoch: "4th Epoch", title: "Magistrates of the United Empire", note: "Administered agrarian provinces and southern border laws beneath the Night Emperor Trunsoest's legal order." },
      { epoch: "Early 5th Epoch", title: "Founding of Feynapotter", note: "Stabilized the verdant central-south valleys and secured enduring protection from the Church of Earth Mother." },
      { epoch: "5th Epoch (1200s)", title: "Diplomacy of Grain & Steel", note: "Maintained sovereign neutrality through calculated treaties while projecting naval influence into the southern trade lanes." },
      { epoch: "5th Epoch (1349–1352)", title: "Awakening in the Southern Balance", note: "Stood at the center of shifting divine alignments as the Earth Mother and Feynapotter clergy weighed the looming world war." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Founding Sovereign of Castiya", "Court of the Golden Scales"] },
      { rank: "High Council / Elders", entries: ["Royal Arbiter Magistrates", "Earth Mother Envoy Prelates"] },
      { rank: "Core Bloodline", entries: ["Castiya Crown Line of Feynapotter City"] },
      { rank: "Provincial Vassals", entries: ["Lenburg, Masin & Segar Border Lords", "Granary Guild Guardians"] }
    ],
    allies: ["Church of Earth Mother", "Southern Agricultural Guilds", "Independent Buffer Nations"],
    rivals: ["Intis Expansionists", "Colonial Pirate Coalitions", "Abyssal & Cultic Infiltrators"],
    members: ["House of Castiya Sovereigns", "Royal Arbiter Council"],
    heirlooms: ["Balance of Feynapotter", "Justiciar Statutory Ledgers", "Harvest Blessing Chalices", "Emerald Court Boundary Seals"]
  },

  /* ─── 2. TUDOR & FIVE ANGEL FAMILIES ─── */
  {
    id: "tudor",
    name: "Tudor Family",
    epithet: "Dynasty of the Blood Emperor",
    tier: "Imperial",
    pathwayIds: ["red-priest", "black-emperor"],
    pathwayLabel: "Red Priest (Hunter) · Former Black Emperor Line",
    backing: "Autonomous Blood Empire · Supported by Adam & Amon",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Ancient Trier Underground · Imperial Ruins",
    globeLocId: "trier",
    emblem: "flame",
    color: "#c93845",
    summary: "One of the supreme imperial houses of the Fourth Epoch, forged when Alista Tudor cast aside his Black Emperor station under Solomon and seized the madness-soaked Red Priest throne. Backed by five dread Angel Families—Abraham, Antigonus, Amon, Jacob, and Tamara—the Blood Empire turned the Northern Continent into a crucible of divine fire before collapsing in the War of the Four Emperors.",
    history: [
      { epoch: "Early 4th Epoch", title: "Duke under Black Emperor Solomon", note: "Alista Tudor served as one of the highest dukes of the Solomon Empire, holding immense prestige on the Lawyer pathway." },
      { epoch: "Mid 4th Epoch", title: "Ascension of the Blood Emperor", note: "Through a ruthless apotheosis ritual aided by ancient angels and drawing upon Medici's legacy, Alista became the mad Sequence 0 Red Priest." },
      { epoch: "Mid-Late 4th Epoch", title: "Patron of the Five Angel Families", note: "Gathered Abraham, Antigonus, Amon, Jacob, and Tamara beneath the Tudor banner to contest Trunsoest and Solomon across the world." },
      { epoch: "Late 4th Epoch", title: "Fall in the War of Four Emperors", note: "The Blood Empire shattered amid apocalyptic clashes; its crimson seals and ruins still haunt subterranean Trier centuries later." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Alista Tudor (Blood Emperor — Sequence 0 Red Priest)"] },
      { rank: "Five Pillar Angel Families", entries: ["Abraham Family", "Antigonus Family", "Amon Family", "Jacob Family", "Tamara Family"] },
      { rank: "Imperial War Court", entries: ["Red Priest Conquerors & Crimson Marshals", "Secret Pact Architects"] },
      { rank: "Fifth Epoch Echoes", entries: ["Subterranean Trier Ruins & Blood-Seal Vaults", "Hidden Red Priest Relics"] }
    ],
    allies: ["Abraham Family (historic)", "Antigonus Family (historic)", "Amon & Adam (historic pacts)", "Tamara & Jacob Families (historic)"],
    rivals: ["Solomon Empire", "Trunsoest United Empire", "Balam Empire / Salinger", "Orthodox Gods of the 4th Epoch"],
    members: ["Alista Tudor", "Bethel Abraham", "Amon", "Antigonus"],
    heirlooms: ["Blood Emperor's Crimson Regalia", "Tudor Subterranean War Seals", "Fourth Epoch Red Priest Formulas", "Shattered Imperial Mausoleum Keys"]
  },
  {
    id: "abraham",
    name: "Abraham Family",
    epithet: "Masters of the Door & Space",
    tier: "Angel",
    pathwayIds: ["door"],
    pathwayLabel: "Door (Apprentice)",
    backing: "Independent · Former Tudor Empire Ally",
    peakEpoch: "4th Epoch",
    epochs: [3, 4, 5],
    seat: "Backlund & Scattered Sanctuaries",
    globeLocId: "backlund",
    emblem: "door",
    color: "#8eb2d0",
    summary: "The foremost Angel Family of the Door pathway, renowned across epochs as unmatched travelers, scribes, and architects of space. Once the proudest dukes of the Tudor Empire under King of Angels Bethel Abraham, the family endured a millennium-long curse after Mr. Door's exile beyond the Astral Barrier filled every full moon with perilous ravings.",
    history: [
      { epoch: "3rd–Early 4th Epoch", title: "Ascent of Bethel Abraham", note: "Bethel Abraham gathered the three Sequence 1 Key of Stars characteristics and stood alongside the era's supreme beings." },
      { epoch: "4th Epoch", title: "Duke of the Tudor Empire", note: "Served as a pillar of the Blood Empire until the chaotic climax of the War of the Four Emperors led to Bethel's banishment beyond the cosmos." },
      { epoch: "Early 5th Epoch", title: "The Full-Moon Curse", note: "Driven into secrecy by orthodox purges and the corrupting whispers of Mr. Door during every full moon, the family broke into tiny hidden cells." },
      { epoch: "5th Epoch (1349–1352)", title: "Reckoning & Renewal", note: "Guardian elders like Dorian Gray Abraham passed ancient wisdom to a new generation while confronting defectors and aiding the Tarot Club." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Bethel Abraham (Mr. Door — King of Angels)"] },
      { rank: "High Council / Elders", entries: ["Elders holding Scribe & Secrets Sorcerer lineages"] },
      { rank: "Core Bloodline", entries: ["Dorian Gray Abraham (Keeper of Formulas)", "Lawrence (Elder Archivist)"] },
      { rank: "Dispersed Descendants", entries: ["Fors Wall (Apprentice Heir & Tarot Club)", "Botis (Defector to Aurora Order)"] }
    ],
    allies: ["Tudor Empire (historic)", "Tamara Family (historic)", "Klein Moretti / Tarot Club (late 5th)"],
    rivals: ["Orthodox Churches (historic hunts)", "Aurora Order Defectors", "Amon (coveting the Door authority)"],
    members: ["Bethel Abraham", "Dorian Gray Abraham", "Fors Wall", "Botis"],
    heirlooms: ["Leymano's Travels", "Traveller's Journal & Door Formulas", "Apprentice Sealed Artifacts", "Key of Stars Legacy Notes"]
  },
  {
    id: "antigonus",
    name: "Antigonus Family",
    epithet: "Heirs of the Hornacis Demonic Wolf",
    tier: "Angel",
    pathwayIds: ["fool", "darkness"],
    pathwayLabel: "Fool (Seer) · Darkness (Ancient Lineage)",
    backing: "Demonic Wolf Flegrea Remnant · Former Tudor Ally",
    peakEpoch: "4th Epoch",
    epochs: [2, 3, 4, 5],
    seat: "Hornacis Main Peak · Nation of the Evernight",
    globeLocId: "hornacis-peak",
    emblem: "wolf",
    color: "#9d8ad4",
    summary: "An ancient, shrouded Angel Family tracing its monstrous bloodline back to the Second Epoch's Demonic Wolf Flegrea. Guardians of the Fool pathway and founders of the eerie Nation of the Evernight atop Hornacis Main Peak, their notebooks, marionettes, and sealed artifacts ignite the very first mysteries of Book 1 in Tingen City.",
    history: [
      { epoch: "2nd Epoch", title: "Bloodline of Demonic Wolf Flegrea", note: "Born from the lineage of the eight-legged Demonic Wolf holding authority over Darkness and the Fool pathways." },
      { epoch: "3rd–4th Epoch", title: "Nation of the Evernight", note: "Built a ghostly mountain realm upon Hornacis Main Peak and aligned with the Tudor Empire as one of its five dread Angel Families." },
      { epoch: "Late 4th Epoch", title: "Fall to the Evernight Order", note: "Shattered in a devastating purge by the Church of the Evernight Goddess, who reclaimed the peak's secrets and sealed the ancient angel above." },
      { epoch: "5th Epoch (1349–1352)", title: "The Antigonus Notebook", note: "A single blood-bound journal wandering through Tingen set Klein Moretti upon the Seer pathway, pulling him straight toward Hornacis." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Demonic Wolf Flegrea (Ancient Ancestor)", "Antigonus (Half-Fool of Hornacis Peak)"] },
      { rank: "Kindred & Mythic Kin", entries: ["Kotar (Demonic Wolf of the Curtain)", "Mother of the Sky (Ancient Hornacis Legend)"] },
      { rank: "Mountain Court", entries: ["Keepers of the Nation of the Evernight", "Bizarre Sorcerer Bloodline"] },
      { rank: "Fifth Epoch Traces", entries: ["Ray Bieber (Unwitting Descendant in Tingen)", "Scattered Hornacis Seer Relics"] }
    ],
    allies: ["Tudor Empire (historic)", "Secretive Hornacis Spirits"],
    rivals: ["Church of the Evernight Goddess", "Zaratul / Secret Order", "Rival Fool Pathway Contenders"],
    members: ["Antigonus", "Flegrea", "Kotar", "Ray Bieber"],
    heirlooms: ["Antigonus Family Notebook", "Box of the Great Old Ones", "Demonic Wolf Curtain Heritage", "Nation of the Evernight Treasure"]
  },
  {
    id: "amon",
    name: "Amon Family",
    epithet: "The Monocle-Bearing Angel of Time",
    tier: "Angel",
    pathwayIds: ["error"],
    pathwayLabel: "Error (Marauder)",
    backing: "Autonomous · Twin Lineage of the Ancient Sun God",
    peakEpoch: "3rd–5th Epoch",
    epochs: [3, 4, 5],
    seat: "Forsaken Land of the Gods · Chernobyl",
    globeLocId: "chernobyl",
    emblem: "monocle",
    color: "#e4be58",
    summary: "The strangest 'family' in history: an entire aristocratic bloodline composed almost entirely of a single smiling being wearing a crystal monocle over his right eye. Born from the Ancient Sun God alongside his twin brother Adam, Blasphemer Amon multiplies via Parasitism across epochs, collecting bugs, steals, and identities while terrifying even angels and gods.",
    history: [
      { epoch: "3rd Epoch", title: "Born from the Ancient Sun God", note: "Emerged as the King of Angels of the Error pathway, embodying pure mischief, theft of fate, and terrifying brilliance." },
      { epoch: "4th Epoch", title: "Shadow Behind the Tudor Empire", note: "Entered enigmatic pacts alongside Adam with Alista Tudor, earning recognition as one of the Five Angel Families without binding himself to loyalty." },
      { epoch: "5th Epoch (1349–1352)", title: "Stalker of Backlund & the Gray Fog", note: "Unleashed countless avatars into Backlund and pursued Pallez Zoroast, Jacob remnants, and the owner of Sefirah Castle with chilling amusement." },
      { epoch: "Late Book 1", title: "The Shadowed Pursuit", note: "Clashed repeatedly with Klein Moretti across the Forsaken Land of the Gods and Astral World over the supreme authority of Error and Door." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Ancient Sun God (Creator Origin)", "Amon (Blasphemer · Angel of Time)"] },
      { rank: "Twin Counterpart", entries: ["Adam (Brother · Twilight Hermit Order / Visionary)"] },
      { rank: "Main Body & Avatars", entries: ["High-Sequence Parasitic Avatars (Worm of Time)", "Cloned Nobles & Monocle-Bearing Decoys"] },
      { rank: "Minor Parasites", entries: ["Ravens, Peasants, Merchants & Cultists across Backlund"] }
    ],
    allies: ["Adam (twin brother)", "Tudor Empire (historic pact)"],
    rivals: ["Klein Moretti / Mr. Fool", "Pallez Zoroast", "Jacob Family", "Bethel Abraham (Door Authority)"],
    members: ["Amon", "Adam", "Ancient Sun God"],
    heirlooms: ["Crystal Monocle (Uniqueness Manifestation)", "Ancient Sun God Legacy", "Stolen Fates & Sequence Characteristics"]
  },
  {
    id: "jacob",
    name: "Jacob Family",
    epithet: "Silent Heirs of the Marauder",
    tier: "Angel",
    pathwayIds: ["error"],
    pathwayLabel: "Error (Marauder)",
    backing: "Independent · Former Solomon & Tudor Veteran Line",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Backlund & Hidden Estates",
    globeLocId: "backlund",
    emblem: "mask",
    color: "#b89662",
    summary: "One of the twin mortal Angel Families of the Marauder pathway alongside Zoroast, balancing cunning concealment with ancient noble pride. Caught between Amon's relentless hunts and the shifting alliances of the Fourth Epoch, the Jacobs survived into the Fifth Epoch by erasing their public name and whispering secrets only behind masks and locked crypts.",
    history: [
      { epoch: "4th Epoch", title: "Rivals of Zoroast & Tudor Allies", note: "Held vast Marauder archives and fought fiercely over high-sequence Error characteristics during the turbulent imperial wars." },
      { epoch: "Late 4th Epoch", title: "Flight from the Monocle", note: "After witnessing Amon's terrifying dominion over the pathway, the Jacobs fragmented into hidden underground branches." },
      { epoch: "Early 5th Epoch", title: "Subtle Guardians in Loen", note: "Maintained clandestine tombs and quiet noble fronts across Backlund and the provinces, trading relics with extreme caution." },
      { epoch: "5th Epoch (1350s)", title: "The Crypt beneath Backlund", note: "Elders such as Flora Jacob endured deep beneath ordinary streets, intersecting with unsuspecting apprentices like Hazel Macht." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Founding Marauder Angel of House Jacob"] },
      { rank: "High Council / Elders", entries: ["Flora Jacob (Hidden Backlund Elder)", "Keepers of the Masked Vaults"] },
      { rank: "Core Bloodline", entries: ["Dispersed Error-Pathway Lineage Holders"] },
      { rank: "Outer Protégés", entries: ["Clandestine Apprentices (e.g., Hazel Macht's Encounter)"] }
    ],
    allies: ["Tudor Empire (historic)", "Secret Black-Market Relic Brokers"],
    rivals: ["Amon", "Zoroast Family (historic Error rivalry)", "Orthodox Church Inquisitors"],
    members: ["Flora Jacob", "Hazel Macht"],
    heirlooms: ["Jacob Family Tomb Relics", "Marauder High-Sequence Formulas", "Concealed Identity Masks", "Fourth Epoch Stolen Charms"]
  },
  {
    id: "tamara",
    name: "Tamara Family",
    epithet: "Silent Navigators of the Astral Gate",
    tier: "Angel",
    pathwayIds: ["door", "justiciar"],
    pathwayLabel: "Door (Apprentice) · Arbiter Diplomatic Ties",
    backing: "Independent · Former Tudor Empire Ally",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Midseashire & Remote Coastal Sanctuaries",
    globeLocId: "midseashire",
    emblem: "star",
    color: "#78a6c8",
    summary: "A quiet yet deeply entrenched Angel Family of the Door pathway that stood beside Abraham in the Tudor Empire's high court while preserving diplomatic bridges to Arbiter and Trunsoest law. Shunning the spotlight after the War of the Four Emperors, House Tamara hoards pristine Fourth Epoch star-maps, sealed spatial corridors, and rare formulas far from the eyes of orthodox churches.",
    history: [
      { epoch: "Early 4th Epoch", title: "Spatial Cartographers of the Imperium", note: "Charted secret Spirit World passages and fortified royal palaces with intricate Apprentice seals." },
      { epoch: "Mid 4th Epoch", title: "Pillar of the Five Angel Families", note: "Stood alongside Abraham, Antigonus, Amon, and Jacob under the Tudor Empire's blood-red banners." },
      { epoch: "Late 4th Epoch", title: "Great Withdrawal", note: "When the Blood Empire collapsed, Tamara sealed its ancestral estates behind spatial labyrinths and severed overt political ties." },
      { epoch: "5th Epoch", title: "Quiet Watchers of the Sea & Stars", note: "Retains cautious influence among scholarly nobles and travelers, guarding remnants of Door and legal-charter lore from Abraham defectors and Amon." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Founding Angel of House Tamara"] },
      { rank: "High Council / Elders", entries: ["Astral Cartographers & Spatial Wardens"] },
      { rank: "Core Bloodline", entries: ["Tamara Sanctuary Keepers", "Diplomatic Envoy Line (Arbiter Ties)"] },
      { rank: "Outer Agents", entries: ["Wandermages & Antiquarian Scholars"] }
    ],
    allies: ["Tudor Empire (historic)", "Abraham Family (historic)", "Moderate Arbiter Noble Lines"],
    rivals: ["Amon", "Aurora Order Defectors", "Orthodox Relic Confiscators"],
    members: ["House Tamara Elders", "Spatial Archivist Line"],
    heirlooms: ["Tamara Star Charts", "Spirit World Corridor Keys", "Door Sequence Sealed Scrolls", "Trunsoest Treaty Copies"]
  },

  /* ─── 3. SOLOMON & TRUNSOEST IMPERIAL HOUSES ─── */
  {
    id: "solomon",
    name: "Solomon Family",
    epithet: "House of the Black Emperor",
    tier: "Imperial",
    pathwayIds: ["black-emperor"],
    pathwayLabel: "Black Emperor (Lawyer)",
    backing: "True Creator (Historic) · Independent Remnants",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Backlund Ruins & The Five Seas",
    globeLocId: "backlund",
    emblem: "crown",
    color: "#a998d6",
    summary: "Founders of the grand first empire of the Fourth Epoch, established by Black Emperor Solomon—a master of distortion, loophole, and imperial decree. Supported by the True Creator and served by Zaratul, Zoroast, and early Tudor, the Solomon dynasty defined an age before fracturing into Five Seas pirate royalty and shadowy legal conspirators.",
    history: [
      { epoch: "Early 4th Epoch", title: "Founding of the Solomon Empire", note: "Solomon ascended to Sequence 0 Black Emperor, uniting vast swaths of the Northern Continent behind imposing obsidian mausoleums." },
      { epoch: "Mid 4th Epoch", title: "Betrayal of Tudor & Trunsoest", note: "Six orthodox gods backed a shattering coalition; Dukes Alista Tudor and Trunsoest broke away, casting the empire into brutal civil war." },
      { epoch: "Late 4th Epoch", title: "The Emperor's Dark Return", note: "Using the Black Emperor's legendary resurrection mechanics, Solomon stirred anew to confront the Blood and Night Empires in the War of Four Emperors." },
      { epoch: "5th Epoch", title: "King of the Five Seas", note: "The royal lineage sails beyond continental laws; Nast Solomon rules the storm-swept ocean as the foremost of the Four Pirate Kings." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Solomon (Black Emperor — Sequence 0 Lawyer)"] },
      { rank: "Imperial Dukes (Historic)", entries: ["Zaratul Family (Historic Ally)", "Zoroast Family (Historic Ally)", "Pre-Defection Tudor & Trunsoest"] },
      { rank: "Core Bloodline", entries: ["Imperial Mausoleum Wardens", "Lawyer-Pathway Royal Legists"] },
      { rank: "Fifth Epoch Heirs", entries: ["Nast Solomon (King of the Five Seas)", "Black Emperor Flagship Fleet"] }
    ],
    allies: ["True Creator (historic)", "Zaratul Family (historic)", "Zoroast Family (historic)", "Five Seas Pirate Alliance"],
    rivals: ["Tudor Empire", "Trunsoest United Empire", "Loen Royal Navy", "Orthodox Churches"],
    members: ["Solomon", "Nast Solomon"],
    heirlooms: ["Nine Imperial Mausoleum Plans", "The Black Emperor's Edicts", "Flagship Black Tulip Lineage", "Distortion Law Tablets"]
  },
  {
    id: "trunsoest",
    name: "Trunsoest Family",
    epithet: "Architects of the Night Emperor's Law",
    tier: "Imperial",
    pathwayIds: ["justiciar", "black-emperor"],
    pathwayLabel: "Justiciar (Arbiter) · Lawyer Origin",
    backing: "Six Orthodox Deities of the Fourth Epoch",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Trier & Backlund Legal Sanctums",
    globeLocId: "trier",
    emblem: "scales",
    color: "#d4bf82",
    summary: "The supreme legal imperial house of the Fourth Epoch, raised by Night Emperor Trunsoest with the combined backing of the six orthodox gods to counterbalance Solomon and Tudor. Though the empire itself divided into Loen, Intis, Feysac, and Feynapotter at the dawn of the Fifth Epoch, Trunsoest's legacy endures inside the living, terrifying Grade 0 artifact known as the Brass Book.",
    history: [
      { epoch: "Early 4th Epoch", title: "Duke under Solomon", note: "Trunsoest governed imperial provinces under Solomon before aligning with Evernight and the orthodox pantheon." },
      { epoch: "Mid 4th Epoch", title: "Rise of the Trunsoest United Empire", note: "Established a disciplined empire anchored by Justice and Arbiter law, uniting the nobility that would later birth Loen, Feysac, and Feynapotter." },
      { epoch: "Late 4th Epoch", title: "The War of Four Emperors", note: "Fought to the bitter end against Alista Tudor, Solomon, and Death Salinger, forging strict mystical statutes that still echo in modern law." },
      { epoch: "5th Epoch", title: "The Brass Book Lives On", note: "The former vassals—Augustus, Castiya, and others—divided the throne, while 0-02 Trunsoest Brass Book enforces merciless rule wherever it opens." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Trunsoest (Night Emperor — Sequence 0 Justiciar)"] },
      { rank: "Imperial Consorts & Advisors", entries: ["Auernia (Historic Imperial Consort)", "Six-Church Papal Liaisons"] },
      { rank: "Vassal Ducal Lines", entries: ["Early Augustus House", "Early Castiya House", "Early Sauron & Einhorn Marshals"] },
      { rank: "Living Legacy", entries: ["0-02 Trunsoest Brass Book", "Fifth Epoch Legal & Arbiter Traditions"] }
    ],
    allies: ["Evernight Goddess (historic)", "Lord of Storms (historic)", "Eternal Blazing Sun (historic)", "Augustus & Castiya Lines"],
    rivals: ["Solomon Empire", "Tudor Empire", "Balam Death Empire"],
    members: ["Trunsoest", "Auernia", "0-02 Trunsoest Brass Book"],
    heirlooms: ["0-02 Trunsoest Brass Book", "Imperial Codices of Order", "Justiciar Crown Fragments", "Arbiter High-Court Charters"]
  },
  {
    id: "zaratul",
    name: "Zaratul Family",
    epithet: "Grandmasters of the Secret Order",
    tier: "Angel",
    pathwayIds: ["fool"],
    pathwayLabel: "Fool (Seer)",
    backing: "Secret Order · Former Solomon Empire Pillar",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Constant & Veiled Intis Sanctums",
    globeLocId: "constant",
    emblem: "quill",
    color: "#947cc4",
    summary: "Masters of the Fool pathway and founders of the shadowy Secret Order, standing among the most ancient and enigmatic Angel Families of the Northern Continent. From mentoring young Roselle Gustav in the mysteries of the Seer pathway to pulling marionette strings behind royal revolutions, Zaratul treats entire centuries as a grand stage play.",
    history: [
      { epoch: "4th Epoch", title: "Oracle of the Solomon Empire", note: "Guided the Black Emperor's empire from behind silken curtains, perfecting marionette craft and historical projection arts." },
      { epoch: "Early 5th Epoch", title: "Founding of the Secret Order", note: "Withdrew from open noble courts to operate as a hidden society hoarding Fool pathway formulas and ancient diaries." },
      { epoch: "5th Epoch (1170s)", title: "Patron of Early Roselle", note: "Crossed paths with Roselle Gustav and introduced the future Emperor to the occult world before Roselle switched pathways to avoid the family's grasp." },
      { epoch: "5th Epoch (1349–1352)", title: "Contest of the Seer", note: "Dispatched agents such as Rosago and stepped into the fog of Backlund as Klein Moretti ascended the very same pathway." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Zaratul (Sequence 1 Attendant of Mysteries)", "Ancient Zaratul Patriarch (Hornacis-Era Lineage)"] },
      { rank: "High Council / Elders", entries: ["Secret Order Scholars of Yore", "Marionette Masters of Constant"] },
      { rank: "Field Operatives", entries: ["Rosago (Backlund Infiltrator)", "Hidden Intis & Loen Sleeper Agents"] },
      { rank: "Outer Circles", entries: ["Occult Bookstores & Secret Order Initiates"] }
    ],
    allies: ["Solomon Empire (historic)", "Intis Shadow Brokers (situational)"],
    rivals: ["Antigonus Family", "Klein Moretti / Tarot Club", "Emperor Roselle Gustav (later estrangement)", "Evernight Church"],
    members: ["Zaratul", "Rosago"],
    heirlooms: ["Secret Order Seer Compendium", "Ancient Roselle Diary Fragments", "Marionette Workshop Relics", "Historical Fog Projections"]
  },
  {
    id: "zoroast",
    name: "Zoroast Family",
    epithet: "Patience of the Worm of Time",
    tier: "Angel",
    pathwayIds: ["error"],
    pathwayLabel: "Error (Marauder)",
    backing: "Independent · Former Solomon Empire Pillar",
    peakEpoch: "4th Epoch",
    epochs: [4, 5],
    seat: "Backlund · Unseen Shadows",
    globeLocId: "backlund",
    emblem: "feather",
    color: "#c8a468",
    summary: "An ancient Marauder Angel Family that once stood alongside the Solomon Empire before enduring centuries of shadow war against Blasphemer Amon. Guided by the cautious, razor-sharp Sequence 1 angel Pallez Zoroast, the family proves that survival in the world of Beyonders belongs not to the loudest emperor, but to the sharpest mind willing to wait a century.",
    history: [
      { epoch: "4th Epoch", title: "Time-Thieves of Solomon", note: "Served as one of the supreme noble houses of the Black Emperor's court, safeguarding high-sequence Marauder relics." },
      { epoch: "Late 4th–Early 5th Epoch", title: "The Great Hunt of Amon", note: "Pallez Zoroast escaped total absorption by shedding his rank, hiding in the folds of human society, and outmaneuvering Amon's avatars." },
      { epoch: "5th Epoch (1349)", title: "Mentor in the Fog", note: "Quietly settled within Leonard Mitchell's shadow in Tingen and Backlund, guiding the young Nighthawk Poet with wry humor and lethal cunning." },
      { epoch: "5th Epoch (1350–1352)", title: "Alliance with the Fool", note: "Stepped into careful cooperation with Klein Moretti and the Tarot Club to counter Amon's tightening net around Backlund." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Pallez Zoroast (Sequence 1 Worm of Time)"] },
      { rank: "Historic Elders", entries: ["Former Solomon Court Angels of Zoroast"] },
      { rank: "Core Bloodline", entries: ["Scattered Hidden Descendants across the Northern Continent"] },
      { rank: "Trusted Protegés", entries: ["Leonard Mitchell (Vessel & Apprentice — Tarot Club)"] }
    ],
    allies: ["Solomon Empire (historic)", "Leonard Mitchell", "Klein Moretti / Tarot Club"],
    rivals: ["Amon", "Jacob Family (historic pathway rivalry)", "Orthodox Artifact Hunters"],
    members: ["Pallez Zoroast", "Leonard Mitchell"],
    heirlooms: ["Pallez's Time-Looping Charms", "Ancient Solomon Era Relics", "Parasitic Concealment Arts", "Error Pathway Lore"]
  },
  {
    id: "medici",
    name: "Medici Family",
    epithet: "Lineage of the Red Angel of War",
    tier: "Angel",
    pathwayIds: ["red-priest"],
    pathwayLabel: "Red Priest (Hunter)",
    backing: "Former King of Angels under the Ancient Sun God",
    peakEpoch: "3rd–4th Epoch",
    epochs: [3, 4, 5],
    seat: "Trier Subterranean Crypts & Backlund Undergrounds",
    globeLocId: "trier",
    emblem: "flame",
    color: "#e0523c",
    summary: "Born around Medici, the fearless Red Angel and King of Angels of War who commanded armies under the Ancient Sun God. Betrayed during the Blood Emperor's horrific apotheosis ritual, Medici's lineage fused with Sauron and Einhorn remnants into an immortal, razor-tongued spirit of provocation and inferno that fuels modern Iron and Blood conspiracies.",
    history: [
      { epoch: "3rd Epoch", title: "King of Angels of the Ancient Sun God", note: "Medici served as the supreme general of the ASG's golden court, leading relentless crusades across the eastern continent." },
      { epoch: "Early 4th Epoch", title: "The Rose Redemption Echo", note: "Following the Third Epoch cataclysm, Medici carried the fierce banner of vengeance and the Red Priest authority into the chaotic age of empires." },
      { epoch: "Mid 4th Epoch", title: "The Blood Emperor's Ritual", note: "Alista Tudor drew upon Medici alongside Sauron and Einhorn bloodlines, trapping the three rival nobles into a single warped, vengeful composite spirit." },
      { epoch: "5th Epoch (1350–1352)", title: "Provoker from Beneath the Earth", note: "Stirring inside Backlund's forgotten crypts, the fused Sauron-Einhorn-Medici spirit delights in mocking gods, kings, and young angels alike." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Medici (Red Angel · King of Angels of War)"] },
      { rank: "Fused War-Spirit Trinity", entries: ["Medici (Primary Voice)", "Sauron & Einhorn (Entangled Ancient Spirits)"] },
      { rank: "Allied Orders", entries: ["Rose Redemption (historic)", "Iron and Blood Cross Order"] },
      { rank: "Fifth Epoch Heirs", entries: ["Hidden Hunter Cells & Underground Agitators"] }
    ],
    allies: ["Ancient Sun God (3rd Epoch)", "Rose Redemption (historic)", "Iron and Blood Cross Order"],
    rivals: ["Alista Tudor", "Adam & Amon (bitter betrayers)", "True Creator (fractured Third Epoch ties)"],
    members: ["Medici", "Sauron & Einhorn"],
    heirlooms: ["Red Priest Conqueror Characteristics", "Ancient War Banners of the 3rd Epoch", "Flames of Provocation Charms", "Trier Underground Vault Seals"]
  },

  /* ─── 4. DEATH & ABYSS FAMILIES ─── */
  {
    id: "eggers",
    name: "Eggers Family",
    epithet: "The Pale Scribes of Forgotten Graves",
    tier: "Royal",
    pathwayIds: ["death"],
    pathwayLabel: "Death (Corpse Collector)",
    backing: "Descended from Death Salinger · Independent",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Tingen City & Backlund Universities",
    globeLocId: "tingen",
    emblem: "skull",
    color: "#7fb2a4",
    summary: "A quiet Northern Continent bloodline carrying the ancient, chilled majesty of the Southern Continent's Balam Death Empire. Anchored by Azik Eggers—the Death Consul whose memories fracture across reincarnations—the family walks gracefully between dusty university lecture halls and the boundless silence of the Underworld, serving as Klein Moretti's most trusted mentor.",
    history: [
      { epoch: "4th Epoch", title: "Consul of the Balam Empire", note: "Born of Death Salinger's bloodline, Azik commanded the legions of the Underworld in the Southern Continent alongside golden bronze whistles." },
      { epoch: "Late 4th Epoch", title: "Fractured Soul & Wandering", note: "After the Pale Era's catastrophic climax, Azik's soul split across cycles of forgetting, leaving him to wander northward through centuries." },
      { epoch: "5th Epoch", title: "Quiet Academics of Loen", note: "The modern Eggers name settled into ordinary scholarly dignity across Tingen and Backlund, unaware of the mythic weight inside its blood." },
      { epoch: "5th Epoch (1349–1352)", title: "Mentor to Mr. Fool", note: "Meeting Klein Moretti in Tingen ignited Azik's buried memories, forging a lifelong bond through letters, copper whistles, and underworld journeys." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Salinger (Ancestral Death Origin)", "Azik Eggers (Death Consul — Sequence 2)"] },
      { rank: "Underworld Retainers", entries: ["Pale Skeleton Messengers & Spectral Steeds"] },
      { rank: "Core Bloodline", entries: ["Northern Continent Eggers Scholars", "Southern Balam Royal Kin (historic)"] },
      { rank: "Trusted Companions", entries: ["Klein Moretti (Friend & Correspondent)"] }
    ],
    allies: ["House of Salinger (historic)", "Klein Moretti / Tarot Club", "Moderate Numinous Factions"],
    rivals: ["Ince Zangwill / 0-08", "Royal Numinous Episcopate (certain factions)", "Southern Colonial Exploiters"],
    members: ["Azik Eggers", "Salinger"],
    heirlooms: ["Azik's Copper Whistle", "Death Consul Soul-Fragments", "Bronze Feather & Underworld Seals", "Ancient Balam Letters"]
  },
  {
    id: "balam-death",
    name: "House of Salinger",
    epithet: "Sovereigns of the Underworld & Balam",
    tier: "Imperial",
    pathwayIds: ["death"],
    pathwayLabel: "Death (Corpse Collector) · Red Priest Fusion",
    backing: "Autonomous Death Empire of the Southern Continent",
    peakEpoch: "4th Epoch",
    epochs: [2, 3, 4, 5],
    seat: "East Balam · Bone Citadel & Paz Basin",
    globeLocId: "east-balam",
    emblem: "skull",
    color: "#6fa8a2",
    summary: "The formidable imperial dynasty of the Southern Continent, forged by Salinger—Death Himself—who unified East and West Balam beneath bone banners and river-borne spirit guides. During the Fourth Epoch's dreaded Pale Era, Salinger allied with the Primordial Demoness and shook the Northern Continent before northern churches pushed the remnants into the shadowy Numinous Episcopate.",
    history: [
      { epoch: "2nd–3rd Epoch", title: "Legacy of the Phoenix Ancestor", note: "Rooted in ancient Phoenix and Death traditions of the Southern Continent following Kvastir's reign." },
      { epoch: "4th Epoch", title: "The Balam Death Empire", note: "Salinger established a vast river-valley empire uniting East and West Balam around reverence for ancestors, spirits, and the Underworld." },
      { epoch: "Late 4th Epoch", title: "The Pale Era", note: "Allied with the Primordial Demoness against the weakened Northern empires, nearly seizing the Red Priest Uniqueness before orthodox intervention." },
      { epoch: "5th Epoch", title: "The Numinous Episcopate", note: "Despite Loen and Intis colonization, Salinger's royal bloodline and Death priests persist in secret jungles, river tombs, and the Artificial Death project." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Salinger (Sequence 0 Death · Emperor of Balam)", "Phoenix Ancestor Kvastir (Predecessor Legend)"] },
      { rank: "Royal Consuls", entries: ["Azik Eggers (Death Consul)", "High Priests of the Underworld"] },
      { rank: "Fifth Epoch Heirs", entries: ["Numinous Episcopate Royal & Artificial Death Factions", "Ludwell (Hell Admiral — Royal Tie)"] },
      { rank: "Regional Houses", entries: ["East & West Balam Spirit Keepers", "Paz Valley Bone-Guilds"] }
    ],
    allies: ["Primordial Demoness (Pale Era pact)", "Numinous Episcopate", "Highland Resistance Cells"],
    rivals: ["Trunsoest United Empire (historic)", "Loen & Intis Colonial Governors", "Church of the Evernight Goddess"],
    members: ["Salinger", "Kvastir", "Azik Eggers", "Ludwell"],
    heirlooms: ["Artificial Death Blueprints", "Pale Era Bone Scepters", "Underworld River Charters", "Bronze Messenger Whistles"]
  },
  {
    id: "beria",
    name: "Beria Family",
    epithet: "Aristocrats of the Cold Abyss",
    tier: "Great Noble",
    pathwayIds: ["abyss"],
    pathwayLabel: "Abyss (Criminal)",
    backing: "Devil Monarch Heritage · Secret Abyssal Cults",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Backlund · Hidden Underworld Parlors",
    globeLocId: "backlund",
    emblem: "chalice",
    color: "#c74c5b",
    summary: "One of the three infamous Devil families—alongside Nois and Andariel—concealing monstrous Abyssal instincts behind immaculate Fifth Epoch tailoring and chilled poise. Bound to the Criminal pathway of desire, blood rituals, and heightened danger premonition, the Berias slip through polite cities like sharks beneath glass, leaving only cold ashes and crimson crime scenes.",
    history: [
      { epoch: "2nd–3rd Epoch", title: "Echoes of the Dark Abyss", note: "Draws its dark mystical tradition from the chaotic demonic races ruled by Devil Monarch Farbauti." },
      { epoch: "4th Epoch", title: "Exile from Open Nobility", note: "Cast out from legitimate imperial courts as orthodox laws hardened, forcing the lineage into covert criminal guilds and distant seas." },
      { epoch: "5th Epoch", title: "The Three Devil Houses", note: "Formed an uneasy subterranean triad with Nois and Andariel, smuggling forbidden formulas and eluding orthodox Nighthawks and Mandated Punishers." },
      { epoch: "5th Epoch (1350)", title: "The Backlund Serial Mysteries", note: "Jason Beria enacted calculated desire-blood rituals beneath Backlund's smog, drawing Sherlock Moriarty and the churches into a harrowing hunt." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Farbauti (Ancient Abyssal Inspiration)", "Elder Demon Patriarchs of House Beria"] },
      { rank: "High Council / Elders", entries: ["High-Sequence Desire Apostles", "Blood-Rite Custodians"] },
      { rank: "Core Bloodline", entries: ["Jason Beria (Backlund Operative)", "Hidden Aristocratic Branch"] },
      { rank: "Outer Pawns", entries: ["Corrupted Street Rings & Smuggling Brokers"] }
    ],
    allies: ["Nois Family", "Andariel Family", "Dark Side of the Universe (distant resonance)"],
    rivals: ["Church of the Evernight Goddess", "Church of the Lord of Storms", "Official Beyonder Detectives"],
    members: ["Jason Beria"],
    heirlooms: ["Abyssal Blood Chalices", "Desire Apostle Formulas", "Sulfur & Rune Murder Compendiums", "Premonition Bone-Charms"]
  },
  {
    id: "nois",
    name: "Nois Family",
    epithet: "Whisperers of the Sunken Gulf",
    tier: "Great Noble",
    pathwayIds: ["abyss"],
    pathwayLabel: "Abyss (Criminal)",
    backing: "Abyssal Undercurrents · Independent Triad",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Abyss Entrance & Remote Five Seas Coves",
    globeLocId: "abyss-entrance",
    emblem: "mask",
    color: "#b35c74",
    summary: "The most reclusive of the three great Devil families, keeping watch over forbidden sea routes near the rumoured Abyss Entrance beyond the Fog Sea. Practicing cold emotional detachment and terrifying demonic alchemy, House Nois trades secretly with Beria and Andariel while guarding formulas of the deepest corruption.",
    history: [
      { epoch: "4th Epoch", title: "Flight to the Southern Fringes", note: "Retreated from the northern empires' purges to shadowy volcanic islands and coastal canyons bordering uncharted waters." },
      { epoch: "Early 5th Epoch", title: "Pact of the Three Houses", note: "Aligned quietly with Beria and Andariel to ensure Abyssal formulas survived relentless orthodox crusades." },
      { epoch: "Mid 5th Epoch", title: "Silent Brokers of the Five Seas", note: "Supplied poison, cold-blooded charms, and demonic contraband to desperate pirates and rogue occultists." },
      { epoch: "Late 5th Epoch", title: "Stirrings of the Abyss", note: "Sensed the subtle weakening of seals near the remote ocean rifts as outer corruption swelled across the planet." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Ancient Demon-Blooded Founders of Nois"] },
      { rank: "High Council / Elders", entries: ["Masked Elders of the Gulf", "Abyssal Lore Keepers"] },
      { rank: "Core Bloodline", entries: ["Seclusion Branches & Cold-Blooded Assassins"] },
      { rank: "Maritime Contacts", entries: ["Rogue Captains & Black-Market Couriers"] }
    ],
    allies: ["Beria Family", "Andariel Family", "Rogue Abyssal Hermits"],
    rivals: ["Orthodox Churches", "Northern Naval Admiralties", "Rival Pirate Admirals"],
    members: ["House Nois Elders", "Gulf Circle Initiates"],
    heirlooms: ["Whispering Horn Relics", "Abyssal Poison Ledgers", "Obsidian Premonition Masks", "Sea-Chart Fragments of the Rift"]
  },
  {
    id: "andariel",
    name: "Andariel Family",
    epithet: "Embers of the Unspoken Pact",
    tier: "Great Noble",
    pathwayIds: ["abyss"],
    pathwayLabel: "Abyss (Criminal)",
    backing: "Abyssal Triad · Distant Mother Tree Resonance",
    peakEpoch: "4th–5th Epoch",
    epochs: [4, 5],
    seat: "Fog Sea & Outer Abyssal Sanctums",
    globeLocId: "fog-sea-archipelago",
    emblem: "flame",
    color: "#b8563c",
    summary: "Completing the dreaded triad alongside Beria and Nois, House Andariel embodies the sulfurous, wrathful aspect of the Abyss pathway—flame, torment, and brazen contempt for human law. Rarely entering polite capitals openly, their descendants surface only when ancient seals fracture or when desire spills violently into the waking world.",
    history: [
      { epoch: "4th Epoch", title: "Ashen Aristocrats", note: "Carved secret strongholds during the chaotic interregnum between the Four Emperors, perfecting infernal hexes and blood curses." },
      { epoch: "Early 5th Epoch", title: "The Scattered Covenant", note: "Avoided total erasure by orthodox crusaders by hiding behind false genealogies and desolate oceanic sanctuaries." },
      { epoch: "5th Epoch (1200s–1300s)", title: "Trades in Desire & Flame", note: "Maintained secret correspondence with Beria and Nois, exchanging rare demonic materials and unholy rituals." },
      { epoch: "5th Epoch (1350s)", title: "Omen of the Deep", note: "With the Barrier thinning and ancient evils whispering across the seas, Andariel elders tightened their hidden circles." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Founding Sulfur-Line Ancestors of Andariel"] },
      { rank: "High Council / Elders", entries: ["Elder Desire Casters & Pact Keepers"] },
      { rank: "Core Bloodline", entries: ["Hidden Bloodlines across Fringe Archipelagos"] },
      { rank: "Outer Initiates", entries: ["Cultic Agents & Forbidden Formula Seekers"] }
    ],
    allies: ["Beria Family", "Nois Family", "Abyssal Outer Cults"],
    rivals: ["Church of the Eternal Blazing Sun", "Church of the Lord of Storms", "Official Beyonders"],
    members: ["House Andariel Elders", "Sulfur Circle Wardens"],
    heirlooms: ["Sulfur-Bound Grimoires", "Abyssal Flame Braziers", "Cursed Desire Talismans", "Broken Chain Relics"]
  },

  /* ─── 5. ANCIENT & NOTABLE FIFTH-EPOCH HOUSES ─── */
  {
    id: "demoness-cheek",
    name: "House of Cheek",
    epithet: "Sovereigns of Mirror, Frost & Calamity",
    tier: "Imperial",
    pathwayIds: ["demoness"],
    pathwayLabel: "Demoness (Assassin)",
    backing: "Primordial Demoness Cheek · Demoness Sect",
    peakEpoch: "4th–5th Epoch",
    epochs: [3, 4, 5],
    seat: "Backlund & Hidden Mirror Sanctuaries",
    globeLocId: "backlund",
    emblem: "rose",
    color: "#d46a92",
    summary: "Less a feudal clan than a glittering, venomous royal dynasty of mirrors and silk orbiting Cheek, the Primordial Demoness. Operating through the secretive Demoness Sect across Backlund, Trier, and the Five Seas, its high-ranking Saints and Ladies orchestrate plagues, royal seductions, and catastrophic plots with breathtaking grace.",
    history: [
      { epoch: "3rd–4th Epoch", title: "Ascension of Primordial Demoness Cheek", note: "Seizing the Uniqueness of the Demoness pathway, Cheek forged a shadowy sovereign house rivaling the greatest empires of the Fourth Epoch." },
      { epoch: "Late 4th Epoch", title: "The Pale Era Alliance", note: "Combined calamity, plague, and frost with Death Salinger's underworld legions, scorching vast swaths of the Northern Continent." },
      { epoch: "5th Epoch", title: "The Demoness Sect in High Society", note: "Re-established influence through veiled salons, royal mistresses, and pirate queens such as Vice Admiral Ailment Tracy." },
      { epoch: "5th Epoch (1349–1352)", title: "The Great Smog & Mirror War", note: "Katarina Pelle, Trissy Cheek, Shermane, and Panatiya wove chilling plots through Backlund's smog, palaces, and royal intrigue." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Primordial Demoness (Cheek — Sequence 0)"] },
      { rank: "Saints of the Sect", entries: ["Katarina Pelle (Saintess of White)", "Panatiya (Demoness of Despair / Gray)"] },
      { rank: "Core Circle & Scions", entries: ["Trissy Cheek (High-Profile Envoy)", "Tracy (Vice Admiral Ailment)"] },
      { rank: "Outer Flowers", entries: ["Shermane (Backlund Salon)", "Hidden Mirror Agents across Loen & Intis"] }
    ],
    allies: ["Balam Death / Salinger (Pale Era)", "Selected Intis & Loen Conspirators", "Sauron Shadow Networks (situational)"],
    rivals: ["Church of the Evernight Goddess", "Aurora Order (clashing plots)", "Red Priest Pathway Contenders", "Klein Moretti"],
    members: ["Primordial Demoness", "Katarina Pelle", "Trissy Cheek", "Tracy", "Panatiya", "Shermane"],
    heirlooms: ["Primordial Mirror Relics", "Demoness Sect Silk Charms", "Disease & Calamity Formulas", "Frost-Glass Sanctum Keys"]
  },
  {
    id: "sanguine-clans",
    name: "Ancient Sanguine Clans",
    epithet: "Children of the Crimson Moon",
    tier: "Ancient Race",
    pathwayIds: ["moon", "mother"],
    pathwayLabel: "Moon (Apothecary) · Earth Mother Grace",
    backing: "Sanguine Ancestor Lilith (Earth Mother)",
    peakEpoch: "2nd–5th Epoch",
    epochs: [2, 3, 4, 5],
    seat: "Backlund · Old Castles & Harvest Sanctums",
    globeLocId: "backlund",
    emblem: "moon",
    color: "#d8586c",
    summary: "The proud, immortal aristocratic race descended from Sanguine Ancestor Lilith—one of the Eight Ancient Gods of the Second Epoch and secret sovereign of the Moon and Mother pathways. Organized beneath ancient dukes and viscounts such as Nibbs Odora, Ernes Boyar, and the White lineage, the Sanguine disdain coarse mortal haste, delighting in fine dolls, crimson wine, and ancient apothecary arts.",
    history: [
      { epoch: "2nd Epoch", title: "Age of Ancestor Lilith", note: "Created as the favored extraordinary race under the Crimson Moon of the Dark Epoch, ruling grand night-courts across the old world." },
      { epoch: "3rd–4th Epoch", title: "Silent Pact & Realignment", note: "With the fall of the Ancient Gods and secret shifts of divine identity, the surviving clans preserved their aristocratic hierarchy beneath hidden banners." },
      { epoch: "5th Epoch", title: "The Scarlet Council", note: "High clans including Odora, Boyar, and White live discreetly inside Backlund and Feynapotter, allied quietly with the Church of Earth Mother." },
      { epoch: "5th Epoch (1350–1352)", title: "Awakening of Emlyn White", note: "Inspired by prophecies of a Sanguine Messiah and urged onward by the Tarot Club, young Emlyn White stepped from his doll shop into the council's radiant future." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Earth Mother / Lilith (Sanguine Ancestor)"] },
      { rank: "High Dukes & Elders", entries: ["Nibbs Odora (Grand Duke of the Sanguine)"] },
      { rank: "Viscounts & Clan Pillars", entries: ["Ernes Boyar (Viscount of Boyar Clan)", "Elders of Odora, Boyar & White Houses"] },
      { rank: "Proud Young Scions", entries: ["Emlyn White (Tarot Club · The Moon)", "Apothecary Artisans & Night Sentinels"] }
    ],
    allies: ["Church of Earth Mother", "Klein Moretti / Tarot Club (via The Moon)"],
    rivals: ["Rose School of Thought (Chained / Moon rivalry)", "Orthodox Vampire Hunters", "Ancient Flegrea Cult Remnants"],
    members: ["Earth Mother", "Nibbs Odora", "Ernes Boyar", "Emlyn White"],
    heirlooms: ["Lilith's Ring", "Moon Paper Figurines & Crimson Rings", "Ancient Apothecary Potions", "Scarlet Castle Lineal Charters"]
  },
  {
    id: "gustav",
    name: "House of Gustav",
    epithet: "Forge of the Industrial Emperor",
    tier: "Imperial",
    pathwayIds: ["paragon", "hermit", "black-emperor"],
    pathwayLabel: "Paragon (Savant) · Hermit · Black Emperor",
    backing: "Intis Republic · Church of Steam & Machinery (Historic)",
    peakEpoch: "5th Epoch",
    epochs: [5],
    seat: "Trier · Imperial Palace & Element Dawn",
    globeLocId: "trier",
    emblem: "quill",
    color: "#e0a952",
    summary: "The meteoric, world-shaking Fifth Epoch dynasty founded by Emperor Roselle Gustav—the brilliant transmigrator who reshaped civilization with steam engines, printing presses, legal codes, and Tarot cards. Ascending from humble Savant through Mystery Pryer to the awe-inspiring Black Emperor throne, Roselle leaves an indelible legacy carried across the oceans by his formidable daughter, Queen Mystic Bernadette Gustav.",
    history: [
      { epoch: "5th Epoch (1173–1182)", title: "Rise of the Consul & Inventor", note: "Born into an ordinary Intis family, Roselle revolutionized manufacturing, literature, and science while toppling the stagnant Sauron monarchy." },
      { epoch: "5th Epoch (1182–1192)", title: "Crowning of Emperor Roselle", note: "Established the Intis Empire, crafted the legendary Cards of Blasphemy, and penned secret diaries encoded in Mandarin for a future traveler." },
      { epoch: "5th Epoch (1192–1198)", title: "The Leap to Black Emperor", note: "Seeking ultimate freedom beyond the Astral Barrier and corruption, Roselle executed a breathtaking late-stage shift to the Black Emperor pathway." },
      { epoch: "5th Epoch (1349–1352)", title: "Legacy of Element Dawn", note: "Aboard the flagship Dawn, Queen Mystic Bernadette Gustav sails the Five Seas on the Hermit pathway, uncovering her father's final truths alongside Cattleya." }
    ],
    hierarchy: [
      { rank: "Apex / Founder", entries: ["Emperor Roselle Gustav (Black Emperor & Father of Industry)"] },
      { rank: "Heir & Fleet Sovereign", entries: ["Bernadette Gustav (Queen Mystic · Leader of Element Dawn)"] },
      { rank: "Sworn Protégés", entries: ["Cattleya (Admiral of Stars · Tarot Club)"] },
      { rank: "Civil & Cultural Legacy", entries: ["Intis Inventors' Guilds", "Keepers of the Gustav Diaries & Blasphemy Cards"] }
    ],
    allies: ["Church of Steam & Machinery (historic)", "Element Dawn Pirate Crew", "Klein Moretti / Tarot Club"],
    rivals: ["Zaratul / Secret Order", "House of Sauron", "Hidden Sage / Moses Ascetic Order", "Outer Cosmic Corrupters"],
    members: ["Emperor Roselle Gustav", "Bernadette Gustav", "Cattleya"],
    heirlooms: ["The 22 Cards of Blasphemy", "Roselle's Encoded Diaries", "Flagship Dawn & Hermit Grimoires", "Pale Death & Steam Prototypes"]
  },
  {
    id: "hall",
    name: "House of Hall",
    epithet: "First Velvet House of Backlund",
    tier: "Great Noble",
    pathwayIds: ["visionary"],
    pathwayLabel: "Visionary (Spectator) · Secret Tarot Tie",
    backing: "Loen Aristocracy · Conservative Party Pillar",
    peakEpoch: "5th Epoch",
    epochs: [5],
    seat: "Backlund · Empress Borough Estate",
    globeLocId: "backlund",
    emblem: "feather",
    color: "#82c4a8",
    summary: "The richest and most dazzling banking-and-political house among Loen's Backlund aristocracy, anchored in the golden halls of Empress Borough. Presiding gracefully over parliament, shipping, and high-society salons under Earl Hall and Hibbert Hall, the family secretly shelters the Tarot Club's radiant Miss Justice, Audrey Hall—and her astonishingly perceptive golden retriever, Susie.",
    history: [
      { epoch: "Early–Mid 5th Epoch", title: "Pillars of Loen Finance", note: "Expanded across railways, maritime banking, and parliamentary estates to become one of the kingdom's foremost great noble families." },
      { epoch: "5th Epoch (1340s)", title: "Lords of Empress Borough", note: "Earl Hall steered the Conservative Party and forged cordial alliances with the royal court, churches, and industrialists across Backlund." },
      { epoch: "5th Epoch (1349)", title: "The Spectator's Awakening", note: "Young Audrey Hall answered the crimson light above the gray fog, stepping onto the Visionary pathway while unintentionally sharing a potion with Susie." },
      { epoch: "5th Epoch (1350–1352)", title: "Heart of Compassion & Influence", note: "While Earl Hall and Hibbert weathered war, smog, and shifting politics, Audrey quietly wielded mind-arts and immense wealth to guard Loen's people." }
    ],
    hierarchy: [
      { rank: "Apex / Head of House", entries: ["Earl Hall (Banker, Peer & Conservative Leader)"] },
      { rank: "Next Generation Heirs", entries: ["Hibbert Hall (Eldest Son & Noble Envoy)", "Alfred Hall (Distinguished Army Officer)"] },
      { rank: "Secret Mystic Jewel", entries: ["Audrey Hall (Miss Justice · Tarot Club Visionary)"] },
      { rank: "Honorary Companion", entries: ["Susie (Extraordinary Golden Retriever & Psychiatrist)"] }
    ],
    allies: ["House of Augustus / Loen Crown", "Church of the Evernight Goddess", "Glaint & Backlund Salon Friends", "Klein Moretti / Tarot Club"],
    rivals: ["Psychology Alchemists (secret clashes)", "Subversive Cults in Backlund", "Feysac & Intis Political Factions"],
    members: ["Earl Hall", "Hibbert Hall", "Audrey Hall", "Susie", "Glaint"],
    heirlooms: ["Empress Borough Mansion & Archives", "Loen Central Banking Ledgers", "Spectator Formula Manuscripts", "Mind Dragon Charm & Salve Relics"]
  }
];
