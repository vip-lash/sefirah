// Lord of the Mysteries — Chapter Episode Companion Dataset
// Volume 2: Faceless (Backlund) — Batch 1: Chapters 300–320
// Original concise dramatic adaptations structured for future multi-batch expansion.

window.LOTM_EPISODES_DATA = (() => {
  const CAST = {
    klein: {
      id: "klein",
      name: "Sherlock Moriarty",
      role: "Detective · Magician (Klein)",
      color: "#c9a24b",
      accent: "#f3d98b",
      hair: "#1d1a1a",
      eyes: "#5a3d28",
      skin: "#ebd4be",
      outfit: "Double-breasted black Victorian coat, ivory cravat, pocket watch chain",
      hat: "Black silk top hat",
      accessory: "Gold-rimmed glasses, brass cane & copper whistle",
      scale: 1.0
    },
    audrey: {
      id: "audrey",
      name: "Audrey Hall",
      role: "Miss Justice · Spectator",
      color: "#e2be5a",
      accent: "#9ee5b8",
      hair: "#e8c468",
      eyes: "#37a66a",
      skin: "#f6e4d2",
      outfit: "Ivory-gold Victorian gown with layered lace sleeves",
      hat: "Gilded silk ribbon hairpin",
      accessory: "Pearl choker & folded fan",
      scale: 0.96
    },
    susie: {
      id: "susie",
      name: "Susie",
      role: "Golden Retriever Companion",
      color: "#d99f4c",
      accent: "#f6d794",
      hair: "#d9a04e",
      eyes: "#4d311c",
      skin: "#d9a04e",
      outfit: "Glossy golden coat with neatly trimmed velvet collar",
      hat: "None",
      accessory: "Brass name tag & alert floppy ears",
      scale: 0.62
    },
    fors: {
      id: "fors",
      name: "Fors Wall",
      role: "Miss Magician · Apprentice",
      color: "#8c6cd9",
      accent: "#cdbaff",
      hair: "#6e4631",
      eyes: "#7d6847",
      skin: "#f1dcc8",
      outfit: "Dark writer's wool coat, layered scarf & satchel",
      hat: "None",
      accessory: "Faint blue Apprentice key-sigil glow",
      scale: 0.96
    },
    xio: {
      id: "xio",
      name: "Xio Derecha",
      role: "Miss Judgement · Arbiter",
      color: "#d18f4b",
      accent: "#f5c97a",
      hair: "#e0be6f",
      eyes: "#4a6c8c",
      skin: "#edd5be",
      outfit: "Fitted dark vest, cuffed boots & short riding jacket",
      hat: "Tucked cap",
      accessory: "Brass bounty hunter badge & rapier hilt",
      scale: 0.90
    },
    utravsky: {
      id: "utravsky",
      name: "Father Utravsky",
      role: "Bishop · Dawn Paladin",
      color: "#e6b85c",
      accent: "#fff0b5",
      hair: "#594131",
      eyes: "#523b2c",
      skin: "#e0c2a6",
      outfit: "Simple brown Harvest Church robe stretched over massive shoulders",
      hat: "None",
      accessory: "Gentle beard, wooden prayer beads & faint golden dawn halo",
      scale: 1.38
    },
    emlyn: {
      id: "emlyn",
      name: "Emlyn White",
      role: "Sanguine Noble · Apothecary",
      color: "#b82d44",
      accent: "#f08a9a",
      hair: "#1a171c",
      eyes: "#c91e3a",
      skin: "#f4ebe8",
      outfit: "Aristocratic black coat with high crimson velvet collar",
      hat: "None",
      accessory: "Silver ring & reluctant church broom",
      scale: 1.0
    },
    isengard: {
      id: "isengard",
      name: "Isengard Stanton",
      role: "Senior Private Detective",
      color: "#8f7556",
      accent: "#e3c9a1",
      hair: "#5e5044",
      eyes: "#47413a",
      skin: "#e4cab0",
      outfit: "Tailored brown tweed three-piece suit & wool overcoat",
      hat: "Deerstalker-style flat cap",
      accessory: "Neat mustache, briar pipe & brass magnifying glass",
      scale: 1.02
    },
    kaslana: {
      id: "kaslana",
      name: "Kaslana",
      role: "Private Detective",
      color: "#7e8fa6",
      accent: "#d1dfef",
      hair: "#bfc7d1",
      eyes: "#445a70",
      skin: "#ebdbd0",
      outfit: "Poised tailored charcoal coat with slate silk lapels",
      hat: "None",
      accessory: "Keen gaze & silver fountain pen",
      scale: 0.98
    },
    stuart: {
      id: "stuart",
      name: "Stuart",
      role: "Young Private Detective",
      color: "#7d9e6b",
      accent: "#cde3be",
      hair: "#6e4e35",
      eyes: "#54412e",
      skin: "#e8ceb5",
      outfit: "Buttoned olive waistcoat, rolled cuffs & tweed jacket",
      hat: "None",
      accessory: "Tousled hair & dog-eared clue notepad",
      scale: 0.96
    },
    adel: {
      id: "adel",
      name: "Adel",
      role: "Backlund Citizen",
      color: "#7f8c96",
      accent: "#c4d1db",
      hair: "#5a493d",
      eyes: "#606c75",
      skin: "#eadcd2",
      outfit: "Plain linen shirt & crumpled suspenders",
      hat: "None",
      accessory: "Trembling hands & pale exhausted expression",
      scale: 0.96
    },
    capus: {
      id: "capus",
      name: "Capus",
      role: "Amateur Occultist",
      color: "#6b4775",
      accent: "#c28bd1",
      hair: "#2d252e",
      eyes: "#695c6b",
      skin: "#dfd1c5",
      outfit: "Frayed dark ritual robe inked with pale symbols",
      hat: "Deep cloth hood",
      accessory: "Tarnished copper whistle & ritual chalk",
      scale: 0.98
    },
    black_cat: {
      id: "black_cat",
      name: "Black Cat",
      role: "Uncanny Alley Feline",
      color: "#1b1d24",
      accent: "#f5b041",
      hair: "#12141a",
      eyes: "#ffb833",
      skin: "#12141a",
      outfit: "Sleek obsidian fur arched in sudden alarm",
      hat: "Pointed ears",
      accessory: "Glowing amber eyes & flicking tail",
      scale: 0.44
    },
    alger: {
      id: "alger",
      name: "Alger Wilson",
      role: "The Hanged Man · Sailor",
      color: "#2f6b99",
      accent: "#7bc6f7",
      hair: "#263a52",
      eyes: "#3d6a8f",
      skin: "#d8bda1",
      outfit: "Heavy captain's coat trimmed in storm-blue braid",
      hat: "None",
      accessory: "Deep weathered poise & brass sextant clasp",
      scale: 1.07
    },
    derrick: {
      id: "derrick",
      name: "Derrick Berg",
      role: "The Sun · City of Silver",
      color: "#e6b84c",
      accent: "#fff1a8",
      hair: "#b8965c",
      eyes: "#8f713d",
      skin: "#e3c5a6",
      outfit: "Reinforced City of Silver linen & leather tunic",
      hat: "None",
      accessory: "Subtle warm golden radiance",
      scale: 1.03
    },
    sharron: {
      id: "sharron",
      name: "Sharron",
      role: "Temperance Faction · Wraith",
      color: "#5f6e82",
      accent: "#c8d7eb",
      hair: "#e5cb7c",
      eyes: "#5d87b8",
      skin: "#f6efe9",
      outfit: "Layered black gothic lace dress with ivory trim",
      hat: "Small dark Victorian bonnet",
      accessory: "Porcelain stillness & translucent pallor",
      scale: 0.94
    },
    maric: {
      id: "maric",
      name: "Maric",
      role: "Temperance Faction · Zombie",
      color: "#4d5952",
      accent: "#a8bdb1",
      hair: "#222426",
      eyes: "#6d7d74",
      skin: "#d9dedb",
      outfit: "High-collared dark coat buttoned to the throat",
      hat: "None",
      accessory: "Sharp cheekbones & wary silver-gray stare",
      scale: 1.02
    },
    roselle: {
      id: "roselle",
      name: "Emperor Roselle",
      role: "Historical Silhouette · Intis",
      color: "#d4a63f",
      accent: "#ffe08a",
      hair: "#3d2c1e",
      eyes: "#f5cf6e",
      skin: "#1a1510",
      outfit: "Regal imperial greatcoat lined in gold filigree",
      hat: "Gilded bicorn crest silhouette",
      accessory: "Luminous golden mask & mythic aura",
      scale: 1.08
    },
    amon: {
      id: "amon",
      name: "Amon",
      role: "Angel of Time · Blasphemer",
      color: "#8040b8",
      accent: "#e6d2ff",
      hair: "#15151a",
      eyes: "#1a1a22",
      skin: "#ede3d8",
      outfit: "Plain classic black robe & soft dark cuffs",
      hat: "Pointed soft wizard hat",
      accessory: "Crystal monocle over the right eye",
      scale: 1.0,
      portrait: "img/char_amon.jpg"
    },
    narrator: {
      id: "narrator",
      name: "Chronicle",
      role: "Narration",
      color: "#b89f6b",
      accent: "#e6d3a3",
      hair: "none",
      eyes: "none",
      skin: "none",
      outfit: "Atmospheric italic narration",
      hat: "None",
      accessory: "Faint quill whisper",
      scale: 1.0
    }
  };

  const BACKGROUNDS = {
    washroom_ritual: {
      id: "washroom_ritual",
      name: "Dim Washroom Ritual",
      mood: "battle",
      sky: "#141824",
      accent: "#f59e42",
      desc: "Fogged tiled mirror, flickering candle, whistle ripples & leaping flames."
    },
    forest_night: {
      id: "forest_night",
      name: "Moonlit Outskirts Forest",
      mood: "divination",
      sky: "#0d1620",
      accent: "#9cc2e6",
      desc: "Swaying gothic pines, silver crescent light, drifting mist & amber eyes."
    },
    backlund_street: {
      id: "backlund_street",
      name: "Backlund Fog & Gaslamps",
      mood: "backlund",
      sky: "#15171e",
      accent: "#e8b454",
      desc: "Wet cobblestones, angled rain, amber lamps, coal smog & clocktower shadow."
    },
    detective_parlor: {
      id: "detective_parlor",
      name: "Detective Exchange Parlor",
      mood: "backlund",
      sky: "#1f1814",
      accent: "#d9a252",
      desc: "Mahogany arches, warm hearth embers & golden threads of deduction."
    },
    harvest_church: {
      id: "harvest_church",
      name: "Harvest Church Nave",
      mood: "tingen",
      sky: "#1e1a16",
      accent: "#f2c96b",
      desc: "Towering stained-glass rose window, sunbeams & rising incense motes."
    },
    exhibition_hall: {
      id: "exhibition_hall",
      name: "Roselle Exhibition Atrium",
      mood: "backlund",
      sky: "#1b1614",
      accent: "#e0b354",
      desc: "Vaulted glass hall, rotating brass gears, glowing cases & card glints."
    },
    sefirah_table: {
      id: "sefirah_table",
      name: "Above the Gray Fog",
      mood: "sefirah",
      sky: "#161822",
      accent: "#d49a6a",
      desc: "Infinite drifting fog, crimson stars overhead & the long bronze table."
    },
    audrey_estate: {
      id: "audrey_estate",
      name: "Hall Family Conservatory",
      mood: "backlund",
      sky: "#211d17",
      accent: "#f5d784",
      desc: "Chandelier motes, ivory archways & warm afternoon light over polished floors."
    }
  };

  const BATCH_300_320 = {
    id: "300-320",
    label: "Ch. 300–320",
    subtitle: "Vol. 2 · Backlund Magician Arc",
    volume: 2,
    episodes: [
      {
        ch: 300,
        title: "Spirit Dance",
        volume: 2,
        setting: "Backlund · Dim Washroom",
        mood: "battle",
        bg: "washroom_ritual",
        cast: ["klein", "adel", "black_cat", "narrator"],
        summary: "Sherlock breaks a runaway Spirit Dance trap using Azik's copper whistle and a sharp Flaming Jump as a startled black cat erupts into chaos.",
        loreTag: "Azik's Whistle · Flaming Jump",
        beats: [
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "A single flickering candle turns the cramped washroom mirror into a pool of cold ripples.",
            note: "Spirit Dance rituals invite wandering spirits—usually far more than an amateur bargains for."
          },
          {
            speaker: "adel",
            expr: "shock",
            side: "left",
            fx: "shake",
            sfx: "hit",
            text: "My legs won't stop turning—make the singing stop! The air feels like ice!"
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "right",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Easy now. Let the brass speak louder than the circle.",
            note: "A Seer's Spirit Vision spots the tangled tether draining Adel's vitality."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "right",
            fx: "flash_gold",
            sfx: "magic",
            text: "A pale tremor rolls from Azik's copper whistle, snapping the phantom grip apart in a single chime."
          },
          {
            speaker: "black_cat",
            expr: "shock",
            side: "left",
            fx: "flame",
            sfx: "flame",
            text: "Hiss—! Glowing amber eyes flare as orange fire leaps between match-heads and Sherlock vanishes into flame."
          }
        ]
      },
      {
        ch: 301,
        title: "Awakening",
        volume: 2,
        setting: "Outskirts · Secluded Forest",
        mood: "divination",
        bg: "forest_night",
        cast: ["capus", "black_cat", "narrator"],
        summary: "Beneath silver pines, occultist Capus stands over a chalked corpse and summons a dangerous stir—until the sleek black cat cries out in dread.",
        loreTag: "Amateur Occult Circle",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Far from Backlund's gaslamps, crooked pines lean inward over a freshly scratched ritual ring."
          },
          {
            speaker: "capus",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "magic",
            text: "Everything is aligned—the chalk, the corpse, the quiet wood. Answer the call and wake."
          },
          {
            speaker: "capus",
            expr: "smirk",
            side: "left",
            fx: "flash_crimson",
            sfx: "whisper",
            text: "He lifts a tarnished copper whistle to his lips, coaxing something restless back from the dark.",
            note: "Backlund is teeming with half-taught occultists copying fragments they barely understand."
          },
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "shake",
            sfx: "hit",
            text: "For one breathless second, the forest breeze dies. Even the insects go silent around the corpse."
          },
          {
            speaker: "black_cat",
            expr: "shock",
            side: "right",
            fx: "flash_gold",
            sfx: "hit",
            text: "A sharp, terrified yowl splits the clearing as amber eyes lock onto what just stirred inside the circle."
          }
        ]
      },
      {
        ch: 302,
        title: "A Clue",
        volume: 2,
        setting: "Backlund · Minsk Street Fog",
        mood: "backlund",
        bg: "backlund_street",
        cast: ["klein", "black_cat", "narrator"],
        summary: "Rain turns Backlund's cobblestones into dark mirrors as Sherlock threads together the copper whistle echo and the restless black cat sighting.",
        loreTag: "Seer Deduction · Foggy Trail",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "rain_heavy",
            sfx: "tick",
            text: "Gaslamps blur into bruised gold along wet stones as Sherlock walks home beneath a tilted umbrella."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "none",
            sfx: "tick",
            text: "A Spirit Dance trap, a borrowed whistle resonance, and a black cat sharp enough to flee before fire."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Coincidences rarely stack that neatly in Backlund—someone drew those threads on purpose.",
            note: "Whenever Klein senses tidy 'coincidences,' his instincts immediately guard against hidden manipulation."
          },
          {
            speaker: "black_cat",
            expr: "calm",
            side: "right",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "A pair of amber eyes blinks once from an iron fencepost before melting effortlessly back into the mist."
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "left",
            fx: "card_glint",
            sfx: "chime",
            text: "Good. Now I know which alley of this city deserves a closer look tomorrow."
          }
        ]
      },
      {
        ch: 303,
        title: "Rookie",
        volume: 2,
        setting: "Backlund · Wet Alleyways",
        mood: "backlund",
        bg: "backlund_street",
        cast: ["xio", "fors", "klein", "narrator"],
        summary: "A seemingly ordinary rookie lead collides with Backlund's hidden Beyonder underworld, drawing sharp-eyed bounty hunter Xio and sleepy writer Fors.",
        loreTag: "Backlund Underworld",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "rain_heavy",
            sfx: "whisper",
            text: "In the capital, even a trembling rookie can stumble straight into a three-way mystery overnight."
          },
          {
            speaker: "xio",
            expr: "warn",
            side: "left",
            fx: "none",
            sfx: "tick",
            text: "Watch your footing around East Borough bounties. Half the easy tips turn out to have fangs."
          },
          {
            speaker: "fors",
            expr: "calm",
            side: "right",
            fx: "none",
            sfx: "whisper",
            text: "I only wanted peace to finish a manuscript, yet every rumor lately drags me past another occult mess.",
            note: "Fors prefers cozy couches and royalties, while Xio thrives on sharp discipline and direct leads."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "From across the foggy street, Sherlock reads the faint aura clinging to the passing messenger—freshly frightened, still amateur."
          },
          {
            speaker: "narrator",
            expr: "smirk",
            side: "center",
            fx: "fog_swirl",
            sfx: "chime",
            text: "One clumsy footstep in Backlund sends ripples across every quiet circle watching from behind curtains."
          }
        ]
      },
      {
        ch: 304,
        title: "Feathers",
        volume: 2,
        setting: "Backlund · Dim Investigation Site",
        mood: "divination",
        bg: "backlund_street",
        cast: ["klein", "stuart", "narrator"],
        summary: "Stray feathers and lingering spiritual soot catch Sherlock's eye, offering a subtle trail invisible to ordinary constables.",
        loreTag: "Spirit Vision · Astral Residue",
        beats: [
          {
            speaker: "stuart",
            expr: "focus",
            side: "right",
            fx: "none",
            sfx: "card",
            text: "Nothing stolen, no forced latch—just mud, soot, and a couple of windblown feathers by the sill."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "To plain sight, they're scraps. Under Spirit Vision, pale blue threads still cling to the quill tips."
          },
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "fog_swirl",
            sfx: "magic",
            text: "Every ritual leaves fingerprints in the unseen—scents of fear, wax smoke, and hurried chants."
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "left",
            fx: "card_glint",
            sfx: "tick",
            text: "Wait a moment. If feathers carry a trace of the sender, let the pendulum tell me whether this road bites back.",
            note: "Divination is a Seer's lantern—never a blind promise, always a caution sign."
          },
          {
            speaker: "stuart",
            expr: "smirk",
            side: "right",
            fx: "none",
            sfx: "chime",
            text: "You've got a sharp nose, Moriarty. No wonder Stanton invited you to the next parlor meeting."
          }
        ]
      },
      {
        ch: 305,
        title: "The Detective Exchange",
        volume: 2,
        setting: "Backlund · Parlor Meeting",
        mood: "backlund",
        bg: "detective_parlor",
        cast: ["isengard", "kaslana", "stuart", "klein"],
        summary: "Private detectives gather around warm hearthlight to trade clippings, odd murders, and quiet warnings about the creeping fog across Backlund.",
        loreTag: "Detective Circle · Shared Cases",
        beats: [
          {
            speaker: "isengard",
            expr: "calm",
            side: "left",
            fx: "none",
            sfx: "chime",
            text: "Welcome, colleagues. Tea is hot, tobacco is dry, and the city's criminals are sadly busier than ever."
          },
          {
            speaker: "kaslana",
            expr: "focus",
            side: "right",
            fx: "card_glint",
            sfx: "card",
            text: "Three unsolved disappearances share one oddity—not missing purses, but witnesses forgetting why they walked down the lane."
          },
          {
            speaker: "stuart",
            expr: "warn",
            side: "right",
            fx: "none",
            sfx: "tick",
            text: "The police write half of them off as drink or smog fever. Nobody seems eager to link the dots."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "whisper",
            text: "Sherlock adjusts his gold-rimmed glasses, offering one modest observation while hiding ten deeper suspicions.",
            note: "Isengard Stanton's parlor becomes Klein's trusted secular hub for spotting patterns across the capital."
          },
          {
            speaker: "isengard",
            expr: "awe",
            side: "left",
            fx: "flash_gold",
            sfx: "chime",
            text: "Sharp eye, Moriarty. Keep your lantern lit—this winter in Backlund feels heavier than usual."
          }
        ]
      },
      {
        ch: 306,
        title: "Giant Bishop",
        volume: 2,
        setting: "Backlund · Harvest Church",
        mood: "tingen",
        bg: "harvest_church",
        cast: ["utravsky", "klein", "narrator"],
        summary: "Beneath golden stained glass, Sherlock meets Father Utravsky—a gentle-eyed bishop standing over 2.2 meters tall inside humble brown robes.",
        loreTag: "Church of Earth Mother",
        beats: [
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Sunlight drops through a glowing rose window, gilding wooden pews and rising trails of quiet incense."
          },
          {
            speaker: "klein",
            expr: "shock",
            side: "left",
            fx: "none",
            sfx: "tick",
            text: "The shadow climbing the pulpit wall looks like a cathedral pillar—until it turns around and bows politely."
          },
          {
            speaker: "utravsky",
            expr: "calm",
            side: "right",
            fx: "none",
            sfx: "chime",
            text: "Welcome, traveler. Sit beneath the warm light; every weary soul is safe at the Harvest Church."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Over two meters tall, yet his voice lands soft as wheat grain. Behind that peace sits staggering physical power.",
            note: "Father Utravsky towers at roughly 2.2 meters—a legend in the district long before anyone knows his past."
          },
          {
            speaker: "utravsky",
            expr: "smirk",
            side: "right",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Do not mind my size. I spent years learning that gentle hands hold far more weight than iron fists."
          }
        ]
      },
      {
        ch: 307,
        title: "Dawn Paladin",
        volume: 2,
        setting: "Backlund · Harvest Church Nave",
        mood: "tingen",
        bg: "harvest_church",
        cast: ["utravsky", "klein", "narrator"],
        summary: "Sherlock senses the calm steel behind Father Utravsky's mercy—the disciplined heritage of a Dawn Paladin who left piracy for penance.",
        loreTag: "Warrior Pathway · Dawn Paladin",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "flash_gold",
            sfx: "chime",
            text: "Soup bowls steam near the side door while the towering priest quietly mends a torn prayer bench."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "That aura isn't mere piety—it's honed dawn light, steady as forged armor."
          },
          {
            speaker: "utravsky",
            expr: "warn",
            side: "right",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Once I lived by storms and violence. The Mother reminded me that protecting the harvest takes greater courage.",
            note: "Dawn Paladins wield radiant strength, armor-shattering strikes, and fearsome presence against darkness."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "tick",
            text: "Reformed pirate or saint—having a giant Dawn Paladin guarding this street beats any iron lock."
          },
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "fog_swirl",
            sfx: "ascend",
            text: "In a city poisoned by fog and ambition, quiet mercy feels like the rarest miracle of all."
          }
        ]
      },
      {
        ch: 308,
        title: "A Prepared Magician",
        volume: 2,
        setting: "Backlund · Sherlock's Study",
        mood: "divination",
        bg: "detective_parlor",
        cast: ["klein", "narrator"],
        summary: "Embracing the Magician pathway's acting principle, Sherlock lines his coat with matches, paper figurines, charms, and escape contingencies.",
        loreTag: "Magician Pathway · Acting Method",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "card_glint",
            sfx: "tick",
            text: "Spread across mahogany wood sit slim matchboxes, folded paper men, silver charms, and a quiet brass cane."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "flame",
            sfx: "flame",
            text: "Fire-matches in the left cuff for jumps. Paper figurines tucked near the chest for sudden blades."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "flash_gold",
            sfx: "magic",
            text: "An audience claps at the illusion, never guessing the magician practiced every exit twice before sundown.",
            note: "Sequence 7 Magician thrives on staging, misdirection, and thorough preparation."
          },
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "spirit_vision",
            sfx: "chime",
            text: "With every small habit tightened, the potion inside Klein settles another crisp degree closer to harmony."
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "left",
            fx: "card_glint",
            sfx: "card",
            text: "Let the curtain rise whenever it likes. I'm ready for more than one ending."
          }
        ]
      },
      {
        ch: 309,
        title: "Choosing One Out Of Two",
        volume: 2,
        setting: "Above the Gray Fog · Sefirah",
        mood: "sefirah",
        bg: "sefirah_table",
        cast: ["klein", "narrator"],
        summary: "Two perilous threads cross Sherlock's desk. Above the drifting gray fog, he weighs risks with cold precision before committing to one road.",
        loreTag: "Divination · High-Stakes Choice",
        beats: [
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "fog_swirl",
            sfx: "ascend",
            text: "Above endless silent mist, crimson stars hang motionless over the long bronze table."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "center",
            fx: "card_glint",
            sfx: "card",
            text: "Path one: strike the hidden trail head-on and risk drawing high-sequence eyes. Path two: circle wide and lose the timing."
          },
          {
            speaker: "klein",
            expr: "warn",
            side: "center",
            fx: "spirit_vision",
            sfx: "vision",
            text: "He lowers the topaz pendulum. A taut clockwise spin answers—danger lies either way, only the odds differ.",
            note: "Gray Fog divination shields Klein from interference while stripping away noise."
          },
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "flash_crimson",
            sfx: "whisper",
            text: "In Backlund, stalling invites predators to pick your battlefield for you."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "center",
            fx: "flash_gold",
            sfx: "magic",
            text: "Then I pick my own stage—one step at a time, with both eyes wide open."
          }
        ]
      },
      {
        ch: 310,
        title: "National Atmospheric Pollution Council",
        volume: 2,
        setting: "Backlund · Smog-Stained Streets",
        mood: "backlund",
        bg: "backlund_street",
        cast: ["narrator", "klein", "audrey"],
        summary: "Coal smog presses down on Backlund while politicians proudly champion a new Atmospheric Pollution Council—leaving Sherlock uneasy beneath darkening skies.",
        loreTag: "Backlund Smog · Storm Brewing",
        beats: [
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Yellow-gray haze clings to brick chimneys as parliament heralds a grand new council to fight the coal smoke."
          },
          {
            speaker: "audrey",
            expr: "warn",
            side: "right",
            fx: "none",
            sfx: "tick",
            text: "Half the nobility treats the council like a fashionable salon topic—while the East Borough can barely breathe."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "rain_heavy",
            sfx: "whisper",
            text: "Soot stains my collar within ten minutes. Still, speeches rarely stop ash from piling in the gutters.",
            note: "Backlund's worsening industrial smog casts an unforgettable shadow over Volume 2."
          },
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "flash_crimson",
            sfx: "tick",
            text: "Beneath bureaucratic ink and glittering balls, a darker pressure gathers behind the curtain of smoke."
          },
          {
            speaker: "klein",
            expr: "warn",
            side: "left",
            fx: "none",
            sfx: "chime",
            text: "Whenever the city grows this breathless, I prefer keeping a charm close to my wrist."
          }
        ]
      },
      {
        ch: 311,
        title: "Observing Each Other",
        volume: 2,
        setting: "Backlund · Foggy Intersection",
        mood: "backlund",
        bg: "backlund_street",
        cast: ["klein", "sharron", "maric", "narrator"],
        summary: "Beneath amber lamps, wary Beyonders trade quiet stares—Sherlock weighing Sharron's porcelain calm and Maric's tight-lipped resolve.",
        loreTag: "Temperance Faction · Quiet Truce",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Two silhouettes stand nearly motionless in the mist, speaking less than the rain ticking off slate eaves."
          },
          {
            speaker: "maric",
            expr: "warn",
            side: "right",
            fx: "none",
            sfx: "tick",
            text: "Keep your distance until we know which shadow is hunting you—and which one is hunting us."
          },
          {
            speaker: "sharron",
            expr: "calm",
            side: "right",
            fx: "spirit_vision",
            sfx: "vision",
            text: "You plan ahead. That makes you useful... and difficult to read."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "chime",
            text: "Mutual caution is the healthiest contract in Backlund. Shall we call it a fair starting point?",
            note: "Miss Sharron and Maric embody the restrained discipline of the Temperance faction."
          },
          {
            speaker: "narrator",
            expr: "focus",
            side: "center",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Nobody blinks first. Yet for the first time, the chess pieces tilt toward a cautious alliance."
          }
        ]
      },
      {
        ch: 312,
        title: "A Failed Disguise",
        volume: 2,
        setting: "Backlund · Lamplit Alley",
        mood: "battle",
        bg: "backlund_street",
        cast: ["klein", "isengard", "narrator"],
        summary: "A hasty disguise crumbles under sharp detective eyes and Spirit Vision—proving that small slips in breath and posture betray even clever actors.",
        loreTag: "Observation · Cover Unraveled",
        beats: [
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "rain_heavy",
            sfx: "tick",
            text: "A bowler hat and borrowed accent might fool a tavern keeper—rarely a seasoned detective."
          },
          {
            speaker: "isengard",
            expr: "focus",
            side: "right",
            fx: "none",
            sfx: "tick",
            text: "The coat is tailored broad, yet the shoulders sit narrow. Whoever wore that face hurried out the door."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Worse—the aura color flickers like fresh dye in rain. A mask drawn without conviction leaks truth.",
            note: "Observing real flaws sharpens Klein's future mastery over disguise and identity."
          },
          {
            speaker: "narrator",
            expr: "shock",
            side: "center",
            fx: "shake",
            sfx: "hit",
            text: "Caught in the mismatch, the hasty cover cracks in one sharp glance beneath the corner gaslamp."
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "left",
            fx: "card_glint",
            sfx: "chime",
            text: "Lesson noted. Real disguises live in posture, hesitation, and tiny forgotten habits."
          }
        ]
      },
      {
        ch: 313,
        title: "The Ancient Deities",
        volume: 2,
        setting: "Above the Gray Fog · Sefirah",
        mood: "sefirah",
        bg: "sefirah_table",
        cast: ["derrick", "alger", "audrey", "klein"],
        summary: "Through fragmented myths from the City of Silver and sea-chart lore, the Tarot Club peeks back at the fallen gods of the Second and Third Epochs.",
        loreTag: "Ancient Gods · Epoch Lore",
        beats: [
          {
            speaker: "derrick",
            expr: "awe",
            side: "right",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Our elders still speak of fallen ancient deities—giants, elves, and terrifying kings from before the darkness.",
            note: "The City of Silver preserves broken history from the Forsaken Land of the Gods."
          },
          {
            speaker: "alger",
            expr: "focus",
            side: "left",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Modern churches claim unbroken radiance, yet the sea hides ruins carved to names nobody dares pray aloud."
          },
          {
            speaker: "audrey",
            expr: "shock",
            side: "right",
            fx: "card_glint",
            sfx: "chime",
            text: "Wait—if those ancient races ruled entire pathways, how did so many thrones fall silent at once?"
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "center",
            fx: "spirit_vision",
            sfx: "ascend",
            text: "Shrouded in gray fog, Mr. Fool stays calmly unreadable—listening keenly while collecting every priceless scrap."
          },
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "flash_crimson",
            sfx: "ascend",
            text: "Across the bronze table, the Fifth Epoch suddenly feels remarkably young."
          }
        ]
      },
      {
        ch: 314,
        title: "Possible",
        volume: 2,
        setting: "Above the Gray Fog · Tarot Club",
        mood: "sefirah",
        bg: "sefirah_table",
        cast: ["klein", "audrey", "alger", "fors", "derrick"],
        summary: "Gathering beneath crimson stars, the Tarot Club tests daring deals and new alliances—realizing how much becomes possible under Mr. Fool's gaze.",
        loreTag: "Tarot Gathering · Bold Plans",
        beats: [
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "fog_swirl",
            sfx: "ascend",
            text: "Crimson pillars bloom around the bronze table, seating distinct figures beneath soft veils of fog."
          },
          {
            speaker: "fors",
            expr: "shock",
            side: "left",
            fx: "card_glint",
            sfx: "chime",
            text: "Every time I sit here, impossible trades sound like ordinary Monday errands."
          },
          {
            speaker: "alger",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "card",
            text: "When information travels instantly across continents, even small players gain room to move empires."
          },
          {
            speaker: "audrey",
            expr: "focus",
            side: "right",
            fx: "flash_gold",
            sfx: "magic",
            text: "If we coordinate our clues carefully, Backlund won't catch any of us blind."
          },
          {
            speaker: "klein",
            expr: "calm",
            side: "center",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Mr. Fool taps the armrest once—silent approval masking a furiously spinning strategist's mind.",
            note: "Every Tarot Gathering exponentially expands Klein's reach beyond anything a lone detective could manage."
          }
        ]
      },
      {
        ch: 315,
        title: "Return to Harvest Church",
        volume: 2,
        setting: "Backlund · Harvest Church",
        mood: "tingen",
        bg: "harvest_church",
        cast: ["klein", "utravsky", "emlyn", "narrator"],
        summary: "Sherlock revisits Father Utravsky and encounters aristocratic Sanguine Emlyn White—fuming indignantly while doing reluctant chores beneath the rose window.",
        loreTag: "Sanguine Noble · Emlyn White",
        beats: [
          {
            speaker: "utravsky",
            expr: "calm",
            side: "right",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Ah, Mr. Moriarty. Emlyn is making wonderful progress learning humility and sweeping the west aisle."
          },
          {
            speaker: "emlyn",
            expr: "shock",
            side: "left",
            fx: "flash_crimson",
            sfx: "hit",
            text: "I am a noble Sanguine heir, not a custodian! Stop grinning like I'm a stray hound!"
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "chime",
            text: "Your velvet collar looks immaculate, Mr. White. Truly inspiring devotion to the Harvest.",
            note: "Emlyn White fiercely resists being called a 'vampire'—insisting on the noble title Sanguine."
          },
          {
            speaker: "utravsky",
            expr: "smirk",
            side: "right",
            fx: "none",
            sfx: "tick",
            text: "A few more quiet weeks and perhaps he will stop glaring at the bread baskets."
          },
          {
            speaker: "emlyn",
            expr: "warn",
            side: "left",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "Mark my words—once I clear this absurd debt, I'm going straight home to my dolls!"
          }
        ]
      },
      {
        ch: 316,
        title: "Never Perform Unprepared",
        volume: 2,
        setting: "Backlund · Study & Backstreets",
        mood: "divination",
        bg: "detective_parlor",
        cast: ["klein", "narrator"],
        summary: "Checking every match, whistle, charm, and paper cutout twice, Sherlock honors the Magician's unbreakable golden rule before heading into danger.",
        loreTag: "Magician's Creed · Contingencies",
        beats: [
          {
            speaker: "narrator",
            expr: "focus",
            side: "center",
            fx: "card_glint",
            sfx: "tick",
            text: "A faint clock ticks beside the hearth as Sherlock lays out Plan A, Plan B, and a swift Plan C."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "flame",
            sfx: "flame",
            text: "Matches dry. Paper figurines cut crisp. Copper whistle wrapped tight inside its iron box."
          },
          {
            speaker: "klein",
            expr: "warn",
            side: "left",
            fx: "none",
            sfx: "whisper",
            text: "A Magician never performs unprepared. One forgotten pocket can turn a curtain call into a funeral.",
            note: "Klein's caution and triple-layered backup plans define his survival across Volume 2."
          },
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "spirit_vision",
            sfx: "magic",
            text: "Behind calm brown eyes, escape doors, lamp angles, and lantern spacing already form a neat mental map."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "flash_gold",
            sfx: "chime",
            text: "Right. Now let's inspect that glittering exhibition before the real storm arrives."
          }
        ]
      },
      {
        ch: 317,
        title: "Roselle Memorial Exhibition",
        volume: 2,
        setting: "Backlund · Grand Glass Atrium",
        mood: "backlund",
        bg: "exhibition_hall",
        cast: ["roselle", "klein", "audrey", "narrator"],
        summary: "Steam gears turn beneath gleaming glass domes celebrating Emperor Roselle—yet a darker rumor clings to the hall like the glint of a Card of Blasphemy.",
        loreTag: "Card of Blasphemy Shadow",
        beats: [
          {
            speaker: "narrator",
            expr: "awe",
            side: "center",
            fx: "flash_gold",
            sfx: "ascend",
            text: "Vaulted glass arches blaze above turning brass gears, scale ships, and portraits of Intis's legendary Emperor."
          },
          {
            speaker: "roselle",
            expr: "smirk",
            side: "center",
            fx: "card_glint",
            sfx: "card",
            text: "An imperial silhouette gleams behind gilded frames—genius inventor, shameless rogue, and secret keeper of the Cards.",
            note: "Roselle Gustav revolutionized science, steam machinery, and even tarot mysticism."
          },
          {
            speaker: "audrey",
            expr: "awe",
            side: "right",
            fx: "none",
            sfx: "chime",
            text: "Every noble in Backlund is dazzled by the clockwork—yet half of them don't notice how tense the guards look."
          },
          {
            speaker: "klein",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Sherlock pauses beside a display case. Behind polite applause, invisible tension tightens around a rumored Card of Blasphemy."
          },
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "flash_crimson",
            sfx: "card",
            text: "A single phantom card glint ripples across the polished floor—far deadlier than any jewel on display."
          }
        ]
      },
      {
        ch: 318,
        title: "Verification",
        volume: 2,
        setting: "Backlund · Quiet Parlor",
        mood: "divination",
        bg: "detective_parlor",
        cast: ["fors", "xio", "klein", "narrator"],
        summary: "Through a subtle wall-passing Door Opening demonstration and careful questions, cautious Beyonders verify each other without exposing their secrets.",
        loreTag: "Apprentice · Door Opening",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "fog_swirl",
            sfx: "tick",
            text: "Doors are latched, curtains drawn, and nobody offers their full name before proof hits the table."
          },
          {
            speaker: "fors",
            expr: "focus",
            side: "right",
            fx: "flash_gold",
            sfx: "magic",
            text: "She presses both palms to plain oak—and a pale shimmering outline opens right through solid wall.",
            note: "Door Opening lets an Apprentice pass directly through non-reinforced walls and locks."
          },
          {
            speaker: "xio",
            expr: "warn",
            side: "right",
            fx: "none",
            sfx: "hit",
            text: "That's the trick verified. Now we trade facts cleanly—no half-truths, no ambush later."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Clean, disciplined, and sensibly paranoid. I respect professionals who check the locks twice."
          },
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "card_glint",
            sfx: "chime",
            text: "Trust in Backlund isn't bought with speeches—it's earned one verified test at a time."
          }
        ]
      },
      {
        ch: 319,
        title: "Audrey's \"Adventure\"",
        volume: 2,
        setting: "Backlund · Hall Estate Conservatory",
        mood: "backlund",
        bg: "audrey_estate",
        cast: ["audrey", "susie", "narrator"],
        summary: "Escaping tedious piano scales with golden retriever Susie quietly at her side, Audrey turns a brisk outing into a daring Spectator expedition.",
        loreTag: "Spectator · Susie's Outing",
        beats: [
          {
            speaker: "narrator",
            expr: "calm",
            side: "center",
            fx: "flash_gold",
            sfx: "chime",
            text: "Sunlight spills across ivory arches while a grand piano waits completely neglected in the drawing room."
          },
          {
            speaker: "audrey",
            expr: "smirk",
            side: "left",
            fx: "none",
            sfx: "tick",
            text: "One more minute of scales and I might melt. Come on, Susie—it's time for our little adventure!"
          },
          {
            speaker: "susie",
            expr: "awe",
            side: "right",
            fx: "none",
            sfx: "chime",
            text: "Tail wagging once in dignified approval, Susie trots neatly beside her mistress's silk hem.",
            note: "Susie has quietly become far more perceptive than any ordinary golden retriever in Backlund."
          },
          {
            speaker: "audrey",
            expr: "focus",
            side: "left",
            fx: "spirit_vision",
            sfx: "vision",
            text: "Behind a polite noble smile, emerald eyes catalogue every twitch, forced laugh, and flicker of greed across the hall."
          },
          {
            speaker: "narrator",
            expr: "smirk",
            side: "center",
            fx: "card_glint",
            sfx: "magic",
            text: "Every great Spectator learns fastest in the wild—especially when everyone mistakes her for a sheltered debutante."
          }
        ]
      },
      {
        ch: 320,
        title: "Action",
        volume: 2,
        setting: "Backlund · Night Streets & Atrium",
        mood: "battle",
        bg: "exhibition_hall",
        cast: ["klein", "sharron", "maric", "fors", "xio", "narrator"],
        summary: "All threads converge as night falls over Backlund. With charms primed and allies in position, Sherlock steps off the sidelines into decisive action!",
        loreTag: "Arc Turning Point · Night Op",
        beats: [
          {
            speaker: "narrator",
            expr: "warn",
            side: "center",
            fx: "rain_heavy",
            sfx: "ascend",
            text: "Evening fog clamps down across Backlund's brass domes as every clocktower strikes the appointed hour."
          },
          {
            speaker: "sharron",
            expr: "calm",
            side: "right",
            fx: "fog_swirl",
            sfx: "whisper",
            text: "The perimeter is quiet. When the signal flares, there will be no second chance."
          },
          {
            speaker: "maric",
            expr: "focus",
            side: "right",
            fx: "none",
            sfx: "hit",
            text: "Move crisp and stay out of the main lamps. Let the enemy think they still hold the board."
          },
          {
            speaker: "fors",
            expr: "warn",
            side: "left",
            fx: "spirit_vision",
            sfx: "magic",
            text: "Exit walls are charted—Xio and I keep the outer corner clear."
          },
          {
            speaker: "klein",
            expr: "smirk",
            side: "left",
            fx: "flash_gold",
            sfx: "flame",
            text: "Matches tucked. Whistle ready. Stage lit. Gentlemen and ladies—let the night's performance begin!",
            note: "All preparations from Ch. 300–319 lock together as the Backlund Magician Arc surges into high gear."
          }
        ]
      }
    ]
  };

  return {
    CAST,
    BACKGROUNDS,
    BATCHES: [BATCH_300_320]
  };
})();
