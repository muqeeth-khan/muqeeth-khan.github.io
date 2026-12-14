export type StoryMotif =
  // Shinobi / Naruto motifs
  | 'shinobi-village'
  | 'shinobi-scroll'
  | 'shinobi-ramen'
  | 'shinobi-bells'
  | 'shinobi-mist-bridge'
  | 'shinobi-ice-mirrors'
  | 'shinobi-forest-scroll'
  | 'shinobi-rasengan'
  | 'shinobi-valley-waterfall'
  // Pirate / One Piece motifs
  | 'pirate-windmill'
  | 'pirate-caravel'
  | 'pirate-swords'
  | 'pirate-baratie'
  | 'pirate-arlong'
  | 'pirate-reverse-mountain'
  // Titan / Siege motifs
  | 'titan-wall'
  | 'titan-breach'
  | 'titan-odm'
  | 'titan-forest'
  // Death Note / Mystery motifs
  | 'deathnote-drop'
  | 'deathnote-apple'
  | 'deathnote-broadcast'
  | 'deathnote-clockwork'
  // Noir / Vigilante / Batman / Watchmen / V
  | 'noir-gargoyle'
  | 'noir-bat-window'
  | 'noir-signal'
  | 'noir-watchtower'
  // Superhero / Spider-Man / Superman
  | 'hero-bridge'
  | 'hero-web-swing'
  | 'hero-rooftop'
  | 'hero-cosmos-leap'
  // Alchemy / FMA
  | 'alchemy-circle'
  | 'alchemy-train'
  | 'alchemy-gate'
  // Cyber / Akira / Ghost in the Shell
  | 'cyber-expressway'
  | 'cyber-core'
  | 'cyber-dome'
  // Additional Dedicated Graphic Novel / Manga Motifs
  | 'watchmen-clock'
  | 'watchmen-rorschach'
  | 'maus-memoir'
  | 'persepolis-jasmine'
  | 'calvin-sled'
  | 'calvin-tiger'
  | 'sandman-helm'
  | 'vendetta-parliament'
  | 'saga-treeship'
  | 'amarchitra-palace'
  // Fantasy / Sandman / Hobbit / Dune / Potter / Odyssey
  | 'fantasy-dreamgate'
  | 'fantasy-dune'
  | 'fantasy-shire-door'
  | 'fantasy-castle'
  | 'fantasy-odyssey'
  // Sci-Fi & Science / Hawking / Cosmos / Algorithms
  | 'science-bigbang'
  | 'science-blackhole'
  | 'science-lightcone'
  | 'science-dna'
  | 'science-atom'
  | 'science-cosmos'
  // Tech / Engineering / Geo / Humanities
  | 'tech-neural'
  | 'tech-gears'
  | 'tech-bridge'
  | 'geo-globe'
  | 'history-arch'
  | 'arts-rotunda';

export interface StoryPageBeat {
  motif: StoryMotif;
  replyMotif?: StoryMotif;
  sceneTitle: string;
  caption: string;
  dialogue: string;
  replyDialogue?: string;
  artworkSrc?: string;
  sfx: string;
  palette: [string, string, string, string]; // [skyTop, skyBottom, accent, glow]
}

export interface BookStoryChapter {
  title: string;
  subtitle: string;
  takeaway: string;
  beats: StoryPageBeat[];
}

export interface BookStoryProfile {
  coverArtwork: string;
  secondaryArtworks?: string[];
  worldTag: string;
  chapters: BookStoryChapter[];
}

export const COMIC_ARTWORKS = {
  shinobi: '/src/assets/images/comic_shinobi_world_1797089031627.jpg',
  narutoClones: '/src/assets/images/naruto_clones_forest_1797090182728.jpg',
  narutoRasengan: '/src/assets/images/naruto_rasengan_forest_1797089587583.jpg',
  narutoValley: '/src/assets/images/naruto_valley_statues_1797089585499.jpg',
  pirate: '/src/assets/images/comic_pirate_voyage_1797089029553.jpg',
  pirateSunset: '/src/assets/images/pirate_strawhat_sunset_1797089588135.jpg',
  onepieceZoro: '/src/assets/images/onepiece_zoro_swords_1797090183289.jpg',
  noir: '/src/assets/images/comic_noir_vigilante_1797089029806.jpg',
  batmanGargoyle: '/src/assets/images/batman_gargoyle_rain_1797090183651.jpg',
  citadel: '/src/assets/images/comic_walled_citadel_1797089030340.jpg',
  titanForest: '/src/assets/images/titan_odm_forest_1797089587421.jpg',
  alchemy: '/src/assets/images/comic_alchemy_transmute_1797089031681.jpg',
  fmaGate: '/src/assets/images/fma_alchemy_gate_1797090184352.jpg',
  superhero: '/src/assets/images/comic_superhero_bridge_1797089029695.jpg',
  spidermanSwing: '/src/assets/images/spiderman_skyline_swing_1797090184030.jpg',
  deathNoteNight: '/src/assets/images/deathnote_shinigami_night_1797089587020.jpg',
  deathNoteBroadcast: '/src/assets/images/deathnote_broadcast_screens_1797090182850.jpg',
  cyber: '/src/assets/images/comic_panel_cyber_1797086156405.jpg',
  adventure: '/src/assets/images/comic_panel_adventure_1797086154416.jpg',
};

export const NON_COMIC_ARTWORKS = {
  atom: '/src/assets/images/topic_science_atom_1797088151162.jpg',
  cosmos: '/src/assets/images/topic_astronomy_cosmos_1797088152108.jpg',
  gears: '/src/assets/images/topic_engineering_gears_1797088153339.jpg',
  globe: '/src/assets/images/topic_geography_globe_1797088151941.jpg',
  helix: '/src/assets/images/topic_medicine_helix_1797088151388.jpg',
  architecture: '/src/assets/images/topic_arts_architecture_1797088152751.jpg',
  polyhedra: '/src/assets/images/topic_maths_polyhedra_1797088465763.jpg',
  neural: '/src/assets/images/topic_cs_neural_1797088465575.jpg',
  history: '/src/assets/images/topic_history_civilization_1797088466408.jpg',
  vault: '/src/assets/images/topic_economics_vault_1797088468231.jpg',
  lantern: '/src/assets/images/topic_poetry_lantern_1797088466666.jpg',
  bridge: '/src/assets/images/topic_civil_bridge_1797088467029.jpg',
};

const NARUTO_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.shinobi,
  secondaryArtworks: [
    COMIC_ARTWORKS.narutoClones,
    COMIC_ARTWORKS.narutoRasengan,
    COMIC_ARTWORKS.narutoValley,
  ],
  worldTag: 'Hidden Leaf Village · Shinobi Chronicles',
  chapters: [
    {
      title: 'Ch. 1: Uzumaki Naruto & The Scroll of Seals',
      subtitle: 'Hokage Rock prank, academy trial, and forbidden jutsu',
      takeaway: 'Courage and recognition begin when someone finally believes in you.',
      beats: [
        {
          motif: 'shinobi-village',
          sceneTitle: 'Hokage Monument at Sunset',
          caption: 'High above Konoha, Naruto looks out over the carved faces of the four Hokage.',
          dialogue: '“Naruto: One day, I’ll surpass every single Hokage—believe it!”',
          sfx: 'SWOOSH!',
          palette: ['#2B1810', '#823816', '#F49338', '#FFE4A8'],
        },
        {
          motif: 'shinobi-scroll',
          sceneTitle: 'Forest Ambush & Forbidden Scroll',
          caption: 'Under silver pine moonlight, the giant Scroll of Seals unfurls across the moss.',
          dialogue: '“Naruto: Multi-Shadow Clone Jutsu—try laying a hand on Iruka-sensei now!”',
          sfx: 'POOF! POOF!',
          palette: ['#0F1A2E', '#1D3354', '#E6C98A', '#7CC6FE'],
        },
        {
          motif: 'shinobi-ramen',
          sceneTitle: 'Ichiraku Lanterns & Leaf Headband',
          caption: 'Steam rises from warm bowls as Iruka places his own forehead protector on Naruto.',
          dialogue: '“Iruka: Congratulations on graduating, Naruto. Tonight we celebrate!”',
          sfx: 'CLINK!',
          palette: ['#2A160E', '#592E1C', '#E88D4F', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 2: Team 7 & Kakashi’s Bell Test',
      subtitle: 'Three genin, two silver bells, and the rule of teamwork',
      takeaway: 'Those who abandon their comrades are worse than those who break rules.',
      beats: [
        {
          motif: 'shinobi-bells',
          sceneTitle: 'Training Ground 3 — Twin Silver Bells',
          caption: 'Two silver bells glint in the morning sun beside the three wooden training posts.',
          dialogue: '“Kakashi: You have until noon to take these bells from me.”',
          sfx: 'JINGLE!',
          palette: ['#183024', '#2F5E46', '#E6C98A', '#FAF6EC'],
        },
        {
          motif: 'shinobi-scroll',
          sceneTitle: 'Lunch by the Memorial Stone',
          caption: 'Bound to the center post, Naruto’s stomach growls while Sasuke and Sakura share rice.',
          dialogue: '“Sasuke: Eat up—if you pass out, we’ll never get those bells.”',
          sfx: 'PASS!',
          palette: ['#1F2D28', '#3B544B', '#F0B665', '#9ED2BA'],
        },
      ],
    },
    {
      title: 'Ch. 3: Journey to the Land of Waves',
      subtitle: 'Escorting bridge builder Tazuna into the mist',
      takeaway: 'Even an ordinary C-rank mission can reveal the harsh reality of the shinobi world.',
      beats: [
        {
          motif: 'shinobi-mist-bridge',
          sceneTitle: 'Puddle Ambush & Road to Wave',
          caption: 'Mist gathers along the coastal road as Team 7 shields Tazuna from Rogue Mist assassins.',
          dialogue: '“Naruto: I won’t run away again—I swear it on the pain in my hand!”',
          sfx: 'CLANG!',
          palette: ['#13252E', '#264653', '#9ED2BA', '#E6C98A'],
        },
        {
          motif: 'shinobi-ramen',
          sceneTitle: 'Tsunami’s Harbor House',
          caption: 'Beside the half-built bridge, Naruto trains until midnight climbing pine trunks with chakra.',
          dialogue: '“Sasuke: How high did you reach today, loser?”',
          sfx: 'TAP-TAP!',
          palette: ['#182032', '#2E4057', '#F4A261', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 4: Zabuza & Haku’s Crystal Ice Mirrors',
      subtitle: 'Silent killing in the mist and awakening power',
      takeaway: 'True strength arises when fighting to protect someone precious.',
      beats: [
        {
          motif: 'shinobi-mist-bridge',
          sceneTitle: 'Showdown on the Unfinished Great Bridge',
          caption: 'Thick fog swallows the bridge piers as Zabuza’s giant executioner blade slices the air.',
          dialogue: '“Kakashi: Stay alert—Zabuza fights inside complete zero-visibility mist!”',
          sfx: 'SLASH!',
          palette: ['#0E1E26', '#1F3A47', '#8FC2AB', '#E8DFCA'],
        },
        {
          motif: 'shinobi-ice-mirrors',
          sceneTitle: 'Demonic Mirroring Ice Crystals',
          caption: 'Twenty translucent crystal ice mirrors lock Naruto and Sasuke inside a freezing dome.',
          dialogue: '“Haku: Every reflection moves faster than your eyes can follow.”',
          sfx: 'SHATTER!',
          palette: ['#0F2438', '#234E70', '#8BE0FF', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 5: Chunin Exams — Written Trial & Forest',
      subtitle: 'Ibiki’s tenth question and the Forest of Death',
      takeaway: 'Courage under impossible odds defines a true shinobi more than memorized answers.',
      beats: [
        {
          motif: 'shinobi-forest-scroll',
          sceneTitle: 'Gate 44 — Canopy of Giant Roots',
          caption: 'Inside the towering woods, teams guard Heaven and Earth scrolls across storm-lashed boughs.',
          dialogue: '“Naruto: Never surrender—I’m not giving up on becoming Hokage!”',
          sfx: 'CRACKLE!',
          palette: ['#11261A', '#224731', '#E6C98A', '#7CE8FF'],
        },
        {
          motif: 'shinobi-scroll',
          sceneTitle: 'Central Tower Scroll Decryption',
          caption: 'Unlocking Heaven and Earth together summons Iruka’s teaching inscription in smoke.',
          dialogue: '“Iruka: If heaven lacks, seek knowledge; if earth lacks, sprint across the field.”',
          sfx: 'WHOOSH!',
          palette: ['#221A14', '#4B3627', '#E6C98A', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 6: Jiraiya, Toad Summoning & Chakra',
      subtitle: 'Hot springs training and the Toad Scroll contract',
      takeaway: 'Breakthrough mastery comes from patience, balance, and relentless repetition.',
      beats: [
        {
          motif: 'shinobi-rasengan',
          sceneTitle: 'Mount Myoboku Summoning Seal',
          caption: 'Ink runes spiral across the canyon floor as Naruto channels surging red and blue chakra.',
          dialogue: '“Jiraiya: Stop holding back—tap the power sleeping inside you, kid!”',
          sfx: 'SUMMON!',
          palette: ['#162638', '#254261', '#64D2FF', '#F48C06'],
        },
        {
          motif: 'shinobi-village',
          sceneTitle: 'Preliminaries & Arena Roar',
          caption: 'Under stadium banners, young shinobi match speed, sand shields, and shadow binding.',
          dialogue: '“Naruto: Watch me prove everyone wrong right here!”',
          sfx: 'THOOM!',
          palette: ['#2A1C14', '#563928', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 7: Search for Tsunade & The Rasengan',
      subtitle: 'Three training stages to forge a spinning sphere',
      takeaway: 'Focusing boundless energy into a single rotating point creates unstoppable force.',
      beats: [
        {
          motif: 'shinobi-rasengan',
          sceneTitle: 'Stage Three — Spiraling Azure Sphere',
          caption: 'A bright whirlwind of compressed blue chakra spins effortlessly in Naruto’s palm.',
          dialogue: '“Naruto: Rotation, power, and containment—I finally nailed the Rasengan!”',
          sfx: 'RASENGAN!',
          palette: ['#0B1C36', '#153666', '#4FD8FF', '#FAF6EC'],
        },
        {
          motif: 'shinobi-ramen',
          sceneTitle: 'Tanzaku Lantern Walk & Necklace Wager',
          caption: 'The First Hokage’s crystal necklace glints between raindrops as Tsunade watches stunned.',
          dialogue: '“Tsunade: That stubborn boy actually mastered the Fourth’s jutsu in one week?!”',
          sfx: 'SPARK!',
          palette: ['#1D1729', '#382B4F', '#7BE3B0', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 8: Valley of the End & Ninja Way',
      subtitle: 'Twin statues, roaring waterfall, and an unbroken vow',
      takeaway: 'A true friend never stops reaching out even when bonds are tested to the limit.',
      beats: [
        {
          motif: 'shinobi-valley-waterfall',
          sceneTitle: 'Colossal Founders Above the Abyss',
          caption: 'Misty spray rises between the two towering cliff statues overlooking the roaring river.',
          dialogue: '“Naruto: I’ll bring our team back together—that is my ninja way!”',
          sfx: 'KRAK-ROAR!',
          palette: ['#131B2E', '#283A5C', '#82D4FF', '#FE7A47'],
        },
        {
          motif: 'shinobi-village',
          sceneTitle: 'Dawn Over the Leaf Horizon',
          caption: 'First sunlight warms the carved Hokage cliff as new journeys await beyond the gates.',
          dialogue: '“Jiraiya: Pack your headband, Naruto—two and a half years of training start now!”',
          sfx: 'DAWN!',
          palette: ['#2B1810', '#6E3419', '#F7B267', '#FAF6EC'],
        },
      ],
    },
  ],
};

const ONE_PIECE_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.pirate,
  secondaryArtworks: [
    COMIC_ARTWORKS.onepieceZoro,
    COMIC_ARTWORKS.pirateSunset,
  ],
  worldTag: 'East Blue & Grand Line · Straw Hat Odyssey',
  chapters: [
    {
      title: 'Ch. 1: Romance Dawn — Windmill Village',
      subtitle: 'Shanks’ straw hat and the Gum-Gum Devil Fruit',
      takeaway: 'A treasure worth risking your life for is a promise kept across oceans.',
      beats: [
        {
          motif: 'pirate-windmill',
          sceneTitle: 'Foosha Harbor & Shanks’ Straw Hat',
          caption: 'At the wooden pier beside rolling green hills, Shanks places his straw hat on young Luffy.',
          dialogue: '“Luffy: Keep watching, Shanks—I’m gonna gather a crew and be King of the Pirates!”',
          sfx: 'SPLASH!',
          palette: ['#143447', '#2A6B8A', '#F6C25B', '#FAF6EC'],
        },
        {
          motif: 'pirate-caravel',
          sceneTitle: 'Barrel Adrift on East Blue',
          caption: 'Bursting straight out of an oak pickle barrel, Luffy launches toward open horizon.',
          dialogue: '“Luffy: Rubber powers and a dream—what more do you need at sea?”',
          sfx: 'BOING!',
          palette: ['#0F2E42', '#1F5C82', '#FE8357', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 2: Pirate Hunter Roronoa Zoro',
      subtitle: 'Shells Town courtyard and the three-sword oath',
      takeaway: 'Loyalty between equals is stronger than fear.',
      beats: [
        {
          motif: 'pirate-swords',
          sceneTitle: 'Three Katanas Under Crescent Moon',
          caption: 'Steel gleams across crossed blades as Zoro accepts Luffy’s invitation.',
          dialogue: '“Zoro: If you ever stand in the way of my ambition, you’ll see what three swords mean!”',
          sfx: 'SHING!',
          palette: ['#14261E', '#264D3B', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 3: Orange Town & Navigator Nami',
      subtitle: 'Grand Line charts and Chouchou’s treasure',
      takeaway: 'Real treasure means defending what people love.',
      beats: [
        {
          motif: 'pirate-windmill',
          sceneTitle: 'Rooftop Chart Room',
          caption: 'Sea maps of the East Blue unroll across weathered oak tables.',
          dialogue: '“Nami: You want to survive the Grand Line? Then follow my navigation!”',
          sfx: 'WHOOSH!',
          palette: ['#2E1C14', '#6E4229', '#F4A261', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 4: Syrup Village & The Going Merry',
      subtitle: 'Usopp’s tall tales and earning a true ship',
      takeaway: 'Every great voyage begins with a ship built from gratitude.',
      beats: [
        {
          motif: 'pirate-caravel',
          sceneTitle: 'Launching the Sheep-Headed Caravel',
          caption: 'White canvas sails catch the dawn breeze as the Going Merry hits open blue water.',
          dialogue: '“Usopp: Brave warrior of the sea reporting for duty!”',
          sfx: 'ANCHORS UP!',
          palette: ['#103147', '#296E96', '#E6C98A', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 5: Baratie Floating Restaurant',
      subtitle: 'Chef Sanji and Dracule Mihawk’s black blade',
      takeaway: 'True warriors respect the depth of the sea still ahead of them.',
      beats: [
        {
          motif: 'pirate-baratie',
          sceneTitle: 'Fish-Shaped Sea Deck at Sunset',
          caption: 'Lantern light reflects over waves as blades clash on the floating galleon pier.',
          dialogue: '“Sanji: Never waste food on the open ocean, and never give up on All Blue!”',
          sfx: 'CLANG!',
          palette: ['#241614', '#5A2A22', '#F49338', '#FFE4A8'],
        },
      ],
    },
    {
      title: 'Ch. 6: Arlong Park & The Straw Hat Promise',
      subtitle: 'Walk to Arlong Park and reclaiming freedom',
      takeaway: 'When a crewmate asks for help, the entire crew marches without hesitation.',
      beats: [
        {
          motif: 'pirate-arlong',
          sceneTitle: 'The Straw Hat Placed on Nami',
          caption: 'Four pirates stand together beneath storm clouds ready to topple the fortress.',
          dialogue: '“Luffy: Of course I will! Let’s go, everyone!”',
          sfx: 'GOMU GOMU!',
          palette: ['#181F30', '#334163', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 7: Loguetown — Town of Beginning & End',
      subtitle: 'Stormy square and the barrel ceremony',
      takeaway: 'Proclaiming your impossible dream out loud seals your resolve.',
      beats: [
        {
          motif: 'pirate-caravel',
          sceneTitle: 'Crew Boots on the Oak Barrel',
          caption: 'Rain lashes the deck as Luffy, Zoro, Nami, Usopp, and Sanji declare their dreams.',
          dialogue: '“Crew: To the Grand Line!”',
          sfx: 'BOOM!',
          palette: ['#112433', '#244A66', '#8FC2AB', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 8: Reverse Mountain & The Grand Line',
      subtitle: 'Sailing uphill into uncharted currents',
      takeaway: 'Beyond the Red Line lies every wonder waiting to be discovered.',
      beats: [
        {
          motif: 'pirate-reverse-mountain',
          sceneTitle: 'Ascent Up the Red Mountain Canal',
          caption: 'Four ocean currents converge uphill toward the twin lighthouses of Reverse Mountain.',
          dialogue: '“Luffy: Full speed ahead—the real adventure starts right now!”',
          sfx: 'ROAAAR!',
          palette: ['#2B1512', '#702A22', '#7DE2D1', '#FAF6EC'],
        },
      ],
    },
  ],
};

const ATTACK_ON_TITAN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.citadel,
  secondaryArtworks: [COMIC_ARTWORKS.titanForest],
  worldTag: 'Wall Maria & Survey Corps · Siege Chronicles',
  chapters: [
    {
      title: 'Ch. 1: To You, 2,000 Years From Now',
      subtitle: 'Shiganshina District behind the fifty-meter wall',
      takeaway: 'Peace inside tall walls breeds complacency until the gate shatters.',
      beats: [
        {
          motif: 'titan-wall',
          sceneTitle: 'The Fifty-Meter Stone Horizon',
          caption: 'Sunlight casts long shadows from Wall Maria across red-tiled rooftops of Shiganshina.',
          dialogue: '“Eren: One day I want to join the Survey Corps and see what lies outside!”',
          sfx: 'BELLS TOLL!',
          palette: ['#261914', '#5C3A2B', '#E6C98A', '#FAF6EC'],
        },
        {
          motif: 'titan-breach',
          sceneTitle: 'Lightning Flash Above the Outer Gate',
          caption: 'Steam billows above the parapet as golden lightning fractures the afternoon sky.',
          dialogue: '“Armin: That’s impossible—that wall is fifty meters high!”',
          sfx: 'KRAAAK-BOOM!',
          palette: ['#2E110E', '#752319', '#FF8547', '#FFE0A3'],
        },
      ],
    },
    {
      title: 'Ch. 2: That Day — Fall of Shiganshina',
      subtitle: 'Evacuation boats and the basement key',
      takeaway: 'Loss transforms helpless grief into fierce determination.',
      beats: [
        {
          motif: 'titan-wall',
          sceneTitle: 'River Gate & Brass Key',
          caption: 'Smoke drifts across the canal as Grisha entrusts the copper basement key to Eren.',
          dialogue: '“Eren: I won’t forget—whatever it takes, we will reclaim our home.”',
          sfx: 'CREAK!',
          palette: ['#1E1A22', '#42374A', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 3: The 104th Cadet Corps',
      subtitle: 'Omni-directional mobility gear training in the forest',
      takeaway: 'Precision mastery over gravity separates survival from hesitation.',
      beats: [
        {
          motif: 'titan-odm',
          sceneTitle: 'Twin Grapple Cables Through Redwood Canopy',
          caption: 'Steel wire hooks fire deep into tree trunks while cadets slice wind across boughs.',
          dialogue: '“Mikasa: Keep your balance centered and watch your gas pressure!”',
          sfx: 'SHING-ZAP!',
          palette: ['#13241D', '#274A3B', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 4: Battle for Trost District',
      subtitle: 'Second breach and rooftop resupply',
      takeaway: 'Even when panic spreads, disciplined teammates anchor the line.',
      beats: [
        {
          motif: 'titan-odm',
          sceneTitle: 'Rooftop Wire Ascent Over Trost',
          caption: 'Green signal flares arc through dusty skies above slate church towers.',
          dialogue: '“Armin: Regroup at Headquarters—every blade counts!”',
          sfx: 'FLARE!',
          palette: ['#241D1B', '#523E37', '#8FC2AB', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 5: Roar of the Rogue Titan',
      subtitle: 'Mystery power erupting from smoke and steam',
      takeaway: 'Sometimes humanity’s deadliest threat becomes its unexpected shield.',
      beats: [
        {
          motif: 'titan-breach',
          sceneTitle: 'Emerald Eyes Through Rising Steam',
          caption: 'Shockwaves ripple down cobblestones as steam pours skyward.',
          dialogue: '“Mikasa: That Titan isn’t attacking humans—it’s fighting for us!”',
          sfx: 'ROAAAR!',
          palette: ['#1A241E', '#3A4F41', '#8CE8B2', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 6: Sealing Wall Rose',
      subtitle: 'Carrying the colossal boulder across the square',
      takeaway: 'Victory costs sacrifice from every squad holding the perimeter.',
      beats: [
        {
          motif: 'titan-wall',
          sceneTitle: 'Shattered Gate Sealed at Dusk',
          caption: 'Red flares confirm humanity’s very first territorial victory on Trost’s wall.',
          dialogue: '“Commander Pixis: Dedicate your hearts—today Trost stands reclaimed!”',
          sfx: 'THOOM!',
          palette: ['#291712', '#663425', '#F49D52', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 7: Wings of Freedom — 57th Expedition',
      subtitle: 'Riding past the gates into open plains and forest',
      takeaway: 'Advancing beyond the walls reveals harsher truths than anyone imagined.',
      beats: [
        {
          motif: 'titan-forest',
          sceneTitle: 'Giant Forest Signal Formation',
          caption: 'Green, black, and acoustic flares map shifting routes under towering canopies.',
          dialogue: '“Captain Levi: Make the choice you’ll regret the least.”',
          sfx: 'WHOOSH!',
          palette: ['#0F211B', '#1E4235', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 8: Beyond the Walls & The Ocean Horizon',
      subtitle: 'Truth inside the locked Shiganshina cellar',
      takeaway: 'Every answer opens an even wider sea of questions.',
      beats: [
        {
          motif: 'titan-odm',
          sceneTitle: 'Sunrise Along the Outer Parapet',
          caption: 'Looking toward distant mountains, the Survey Corps prepares the next expedition.',
          dialogue: '“Armin: Somewhere past those hills lies a salt sea stretching forever!”',
          sfx: 'DAWN!',
          palette: ['#162436', '#2B4C70', '#8BE0FF', '#E6C98A'],
        },
      ],
    },
  ],
};

const DEATH_NOTE_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.deathNoteNight,
  secondaryArtworks: [COMIC_ARTWORKS.deathNoteBroadcast],
  worldTag: 'Kira vs. L · Psychological Cat & Mouse',
  chapters: [
    {
      title: 'Ch. 1: Boredom & The Falling Black Notebook',
      subtitle: 'Shinigami realm to high school courtyard',
      takeaway: 'Absolute power without accountability corrodes conscience rapidly.',
      beats: [
        {
          motif: 'deathnote-drop',
          sceneTitle: 'Notebook Falling Past Classroom Glass',
          caption: 'Against gray autumn rain, a black leather-bound notebook drops onto wet grass.',
          dialogue: '“Light: Write a person’s name while picturing their face—could this actually be real?”',
          sfx: 'THUD!',
          palette: ['#10131A', '#222938', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 2: Ryuk & Crimson Apples',
      subtitle: 'The Shinigami explains the rules of the notebook',
      takeaway: 'Every rule of the notebook hides a lethal loophole or price.',
      beats: [
        {
          motif: 'deathnote-apple',
          sceneTitle: 'Red Apple Under Desk Lamp Light',
          caption: 'A single crimson apple catches warm study lamp glow beside dark notebook pages.',
          dialogue: '“Ryuk: Humans are so interesting—let’s see how long this game lasts.”',
          sfx: 'CRUNCH!',
          palette: ['#1A0F12', '#3B1C24', '#FF595E', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 3: L’s Televised Broadcast Trap',
      subtitle: 'Narrowing the globe down to Kanto Region',
      takeaway: 'Ego turns invincibility into a fatal clue.',
      beats: [
        {
          motif: 'deathnote-broadcast',
          sceneTitle: 'Gothic Letter “L” Across Neon Screens',
          caption: 'A single monochrome Gothic letter flickers across every broadcast screen in Tokyo.',
          dialogue: '“L: I wanted to test a theory—and now I know you’re right here in Kanto.”',
          sfx: 'BZZT!',
          palette: ['#0B0F17', '#1C2638', '#80C7FF', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 4: Surveillance Cameras & The Mini-TV',
      subtitle: 'Zero blind spots inside Light’s own room',
      takeaway: 'A contest of minds hinges on predicting what your rival assumes is impossible.',
      beats: [
        {
          motif: 'deathnote-clockwork',
          sceneTitle: 'Watch Latch & Hidden Compartment',
          caption: 'Inside a ticking study room, tiny lenses watch every turn of the textbook.',
          dialogue: '“Light: I’ll take a potato chip... and keep writing without breaking stride.”',
          sfx: 'TICK-TOCK!',
          palette: ['#171312', '#332926', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 5: Subway Platform Deduction',
      subtitle: 'Twelve agents and a single decisive notebook page',
      takeaway: 'Every move eliminates suspects while leaving sharper footprints.',
      beats: [
        {
          motif: 'deathnote-drop',
          sceneTitle: 'Yamanote Train Doors Closing',
          caption: 'Steel doors glide shut while a folded envelope passes between commuters.',
          dialogue: '“L: Why did every agent file their final report hours apart?”',
          sfx: 'WHOOSH!',
          palette: ['#121821', '#273447', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 6: Naomi Misora in the Snow',
      subtitle: 'Crossing paths by sheer snowbound coincidence',
      takeaway: 'Caution vanishes the instant an adversary feels cornered.',
      beats: [
        {
          motif: 'deathnote-apple',
          sceneTitle: 'Snowfall Outside Police Headquarters',
          caption: 'Soft winter flakes melt along black coat shoulders beneath streetlamps.',
          dialogue: '“L: She didn’t disappear—someone erased the witness before reaching me.”',
          sfx: 'HUSH...',
          palette: ['#151B24', '#2C394A', '#DCE5DE', '#FF6B6B'],
        },
      ],
    },
    {
      title: 'Ch. 7: University Entrance Ceremony',
      subtitle: 'Two rivals seated side by side under blossom trees',
      takeaway: 'Keeping your enemy close means fighting every word with double meanings.',
      beats: [
        {
          motif: 'deathnote-broadcast',
          sceneTitle: 'Auditorium Row — Kira Meets L',
          caption: 'Two top-scoring freshmen sit inches apart while suspicion sharpens between whispers.',
          dialogue: '“L: Light Yagami... I’m L. And I suspect you might be Kira.”',
          sfx: 'GASP!',
          palette: ['#171A24', '#2F374D', '#E6C98A', '#80C7FF'],
        },
      ],
    },
    {
      title: 'Ch. 8: Tennis Court & Task Force Standoff',
      subtitle: 'Every rally doubles as psychological interrogation',
      takeaway: 'In a war of pure intellect, victory belongs to whoever never blinks first.',
      beats: [
        {
          motif: 'deathnote-clockwork',
          sceneTitle: 'Rainy Task Force Tower',
          caption: 'Blueprint tables and glowing screens illuminate two minds locked in stalemate.',
          dialogue: '“L: Justice will prevail—no matter how tangled the evidence.”',
          sfx: 'CHECKMATE!',
          palette: ['#0E141D', '#1F2B3D', '#8FC2AB', '#E6C98A'],
        },
      ],
    },
  ],
};

const BATMAN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.noir,
  secondaryArtworks: [COMIC_ARTWORKS.batmanGargoyle],
  worldTag: 'Gotham City · Year One Noir',
  chapters: [
    {
      title: 'Ch. 1: January — Arrival in Gotham',
      subtitle: 'Bruce Wayne returns while Jim Gordon rides the night train',
      takeaway: 'A corrupt city forces two newcomers to fight from opposite sides of the law.',
      beats: [
        {
          motif: 'noir-gargoyle',
          sceneTitle: 'Gotham Station & Rainy East End',
          caption: 'Sleet falls over neon pawnshops and crooked alleyways on Gordon’s first night.',
          dialogue: '“Gordon: Gotham is louder, colder, and darker than Chicago ever was.”',
          sfx: 'DRIP... DRIP...',
          palette: ['#0E1117', '#1D2430', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 2: The Study Window & The Bat Omen',
      subtitle: 'Forging a symbol criminals fear in the dark',
      takeaway: 'Justice needs a silhouette larger than any single man.',
      beats: [
        {
          motif: 'noir-bat-window',
          sceneTitle: 'Wayne Manor Study at Midnight',
          caption: 'Moonlight silhouettes a great black bat crashing through leaded study glass.',
          dialogue: '“Bruce: Yes, Father... I shall become a bat.”',
          sfx: 'CRASH!',
          palette: ['#120F17', '#2A2136', '#E6C98A', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 3: Preying on the Syndicate Dinner',
      subtitle: 'Blackout at Carmine Falcone’s penthouse',
      takeaway: 'Striking where the powerful feel untouchable breaks their myth.',
      beats: [
        {
          motif: 'noir-signal',
          sceneTitle: 'Chandeliers Shatter in Silence',
          caption: 'A smoke pellet fills the banquet hall before a shadow drops onto the marble floor.',
          dialogue: '“Batman: From this moment on, none of you are safe in Gotham’s dark.”',
          sfx: 'BOOM!',
          palette: ['#171316', '#33282E', '#FE8357', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 4: The Abandoned Tenement Siege',
      subtitle: 'SWAT helicopters, spotlights, and ultrasonic escape',
      takeaway: 'Preparation turns impossible odds into theatrical vanishes.',
      beats: [
        {
          motif: 'noir-gargoyle',
          sceneTitle: 'Helicopter Searchlights Over East End',
          caption: 'Tenement bricks crumble while a swirling cloud of cave bats blots out floodlights.',
          dialogue: '“Gordon: Watch the fire escapes—he’s already gone.”',
          sfx: 'FLAP-WHOOSH!',
          palette: ['#0C121C', '#1D2C42', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 5: Catwoman & Falcone’s Vault',
      subtitle: 'Another nocturnal figure claims the rooftops',
      takeaway: 'Every vigilante inspires echoes good and unpredictable.',
      beats: [
        {
          motif: 'noir-bat-window',
          sceneTitle: 'Skylight Theft Over Diamond District',
          caption: 'Across wet slate roofs, silver claws trace across moonlight above police sirens.',
          dialogue: '“Selina: Why let the billionaires keep all the fun?”',
          sfx: 'SLICE!',
          palette: ['#18121E', '#332440', '#F49D52', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 6: Saving Gordon’s Son on Miller Bridge',
      subtitle: 'High-speed motorcycle leap over frozen river',
      takeaway: 'Unmasked courage builds trust between the cop and the vigilante.',
      beats: [
        {
          motif: 'hero-bridge',
          sceneTitle: 'Dawn Dive Above Gotham River',
          caption: 'First morning light breaks beneath bridge cables as both men reach the parapet.',
          dialogue: '“Gordon: I’m blind without my glasses—and thank you.”',
          sfx: 'SCREECH!',
          palette: ['#182230', '#334866', '#E6C98A', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 7: Cleaning Up GCPD',
      subtitle: 'Turning evidence against Commissioner Loeb',
      takeaway: 'Enduring reform pairs street-level deterrence with honest institutions.',
      beats: [
        {
          motif: 'noir-signal',
          sceneTitle: 'Precinct Rooftop Under Storm Clouds',
          caption: 'A heavy iron searchlight awaits atop Central Headquarters.',
          dialogue: '“Gordon: Half the precinct takes bribes—starting today, that ends.”',
          sfx: 'THUNDER!',
          palette: ['#10151C', '#242F3D', '#E6C98A', '#9ED2BA'],
        },
      ],
    },
    {
      title: 'Ch. 8: Epilogue — A Calling Card in the Rain',
      subtitle: 'First alliance at the rooftop searchlight',
      takeaway: 'The war on crime never truly ends; it only enters its next chapter.',
      beats: [
        {
          motif: 'noir-signal',
          sceneTitle: 'The Signal Lights the Clouds',
          caption: 'Gordon checks his watch as a dark silhouette steps off the ledge behind him.',
          dialogue: '“Gordon: A guy who calls himself the Joker—we’ll look into it together.”',
          sfx: 'CLICK-HUM!',
          palette: ['#0B0F17', '#1E283B', '#FFE082', '#FAF6EC'],
        },
      ],
    },
  ],
};

const SPIDERMAN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.superhero,
  secondaryArtworks: [COMIC_ARTWORKS.spidermanSwing],
  worldTag: 'New York Skyline · Spider-Man: Blue',
  chapters: [
    {
      title: 'Ch. 1: Tape Recorder on Valentine’s Night',
      subtitle: 'Peter Parker remembers the autumn everything turned golden',
      takeaway: 'Even heroes carry quiet memories beneath every mask.',
      beats: [
        {
          motif: 'hero-rooftop',
          sceneTitle: 'Queens Rooftop Beneath Dusk Clouds',
          caption: 'A spinning cassette tape clicks beside red and blue web-shooters on the brick ledge.',
          dialogue: '“Peter: Hey Gwen—I wanted to tell you how it all felt back then.”',
          sfx: 'CLICK-WHIR!',
          palette: ['#1C2541', '#3A506B', '#F4A261', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 2: Midtown Science Hall & Daily Bugle',
      subtitle: 'Snapping action photos between midterms',
      takeaway: 'Balancing genius, rent money, and responsibility tests every waking hour.',
      beats: [
        {
          motif: 'hero-web-swing',
          sceneTitle: 'Swinging Past Fifth Avenue Clocktower',
          caption: 'Twin white web lines slice across yellow cab canyons five stories below.',
          dialogue: '“Spider-Man: Smile for Jameson’s front page, Rhino!”',
          sfx: 'THWIP!',
          palette: ['#162E47', '#2E5D8C', '#FF6B6B', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 3: Coffee Bean Hangouts & Motorcycles',
      subtitle: 'Friendship with Gwen, Harry, and Mary Jane',
      takeaway: 'Ordinary afternoons with friends are what the mask fights to protect.',
      beats: [
        {
          motif: 'hero-bridge',
          sceneTitle: 'Sunset Ride Over Manhattan Bridge',
          caption: 'Golden light bounces off steel cables as traffic streams toward Brooklyn.',
          dialogue: '“Gwen: Careful around curves, Tiger—we’ve got finals on Monday!”',
          sfx: 'VROOOM!',
          palette: ['#2B2138', '#6B3D52', '#F7B267', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 4: Rhino & Vulture Above Hudson Docks',
      subtitle: 'Outsmarting sheer brute force with agility and chemistry',
      takeaway: 'Brains and webbing beat raw power every time.',
      beats: [
        {
          motif: 'hero-web-swing',
          sceneTitle: 'Aerial Web Net Over Pier 42',
          caption: 'A woven tensile web snaps taut between two harbor cranes.',
          dialogue: '“Spider-Man: Hope you like hanging out, Vulture!”',
          sfx: 'THWIP-SNAP!',
          palette: ['#10263D', '#204C78', '#80C7FF', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 5: Kraven’s Jungle Rooftop Hunt',
      subtitle: 'Cold rain and sharpened instincts across Manhattan',
      takeaway: 'Spider-Sense warns of danger before conscious thought catches up.',
      beats: [
        {
          motif: 'hero-rooftop',
          sceneTitle: 'Greenhouse Conservatory Trap',
          caption: 'Mist curls around iron glass arches as glowing eyes glint between ferns.',
          dialogue: '“Spider-Man: Wait—my head’s buzzing like a fire alarm!”',
          sfx: 'ZAP-TING!',
          palette: ['#10261F', '#204D3E', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 6: Goblin Glider Over Brooklyn',
      subtitle: 'Smoke trails and pumpkin bombs lighting the river',
      takeaway: 'Personal enemies strike closest to the heart.',
      beats: [
        {
          motif: 'hero-bridge',
          sceneTitle: 'Twin Tower Cables at Twilight',
          caption: 'Violet exhaust trails curve around steel suspension stays high above the East River.',
          dialogue: '“Spider-Man: Leave everyone else out of this, Osborn!”',
          sfx: 'WHOOSH-BAM!',
          palette: ['#23152E', '#4F2466', '#FE8357', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 7: Holding the Bridge Span',
      subtitle: 'Stretching strength beyond every physical limit',
      takeaway: 'With great power comes the will never to let go.',
      beats: [
        {
          motif: 'hero-web-swing',
          sceneTitle: 'Golden Web Anchors Along Steel Deck',
          caption: 'Cables strain against wind as web anchors lock fast across both towers.',
          dialogue: '“Spider-Man: Just hold on—I’ve got you!”',
          sfx: 'CREAAAK!',
          palette: ['#1C2B42', '#395785', '#FFE082', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 8: Blue Horizon & Moving Forward',
      subtitle: 'Dawn breaks over New York as the tape clicks finished',
      takeaway: 'Love and memory turn grief into enduring compassion.',
      beats: [
        {
          motif: 'hero-rooftop',
          sceneTitle: 'Morning Sunlight Above Midtown',
          caption: 'Fresh sunlight gleams across glass spires as Spider-Man arcs into a clear morning sky.',
          dialogue: '“Peter: Thanks for listening, Gwen. See you on the skyline.”',
          sfx: 'THWIP!',
          palette: ['#18314F', '#32639E', '#F7B267', '#FAF6EC'],
        },
      ],
    },
  ],
};

const FMA_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.alchemy,
  secondaryArtworks: [COMIC_ARTWORKS.fmaGate],
  worldTag: 'Amestris · Fullmetal Alchemist',
  chapters: [
    {
      title: 'Ch. 1: Forbidden Transmutation & Automail',
      subtitle: 'Equivalent Exchange and the Gate of Truth',
      takeaway: 'To obtain anything, something of equal value must be lost.',
      beats: [
        {
          motif: 'alchemy-circle',
          sceneTitle: 'Chalk Transmutation Circle in Resembool',
          caption: 'Golden sparks arc across stone glyphs as two brothers vow to restore what was lost.',
          dialogue: '“Edward: Get up, Al—we’re burning the house behind us and moving forward!”',
          sfx: 'ZZZAP!',
          palette: ['#1E1412', '#422822', '#F4B942', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 2: Liore & The False Crimson Stone',
      subtitle: 'Exposing deception beneath desert sun',
      takeaway: 'True alchemy respects the natural laws of matter and life.',
      beats: [
        {
          motif: 'alchemy-train',
          sceneTitle: 'Steam Express Across Eastern Plains',
          caption: 'The State Alchemist silver pocket watch gleams inside a dusty train compartment.',
          dialogue: '“Alphonse: Don’t forget what’s engraved inside that watch, Brother.”',
          sfx: 'CHOO-CHOO!',
          palette: ['#241C16', '#543D2D', '#E6C98A', '#FE8357'],
        },
      ],
    },
    {
      title: 'Ch. 3: Central Command & Mustang’s Squad',
      subtitle: 'Entering the military maze for Philosopher’s Stone clues',
      takeaway: 'Allies inside flawed systems keep hope alive.',
      beats: [
        {
          motif: 'alchemy-circle',
          sceneTitle: 'Flame Alchemist’s Ignition Array',
          caption: 'White-gloved transmutation sparks flare cleanly beside arched headquarters windows.',
          dialogue: '“Mustang: Keep digging into the Central archives, Fullmetal.”',
          sfx: 'FWOOSH!',
          palette: ['#1D1214', '#4A1F24', '#FF7847', '#FFE4A8'],
        },
      ],
    },
    {
      title: 'Ch. 4: Library Fire & Cipher Notes',
      subtitle: 'Decoding Dr. Marcoh’s hidden research recipe',
      takeaway: 'Ciphers conceal devastating moral costs beneath clinical formulas.',
      beats: [
        {
          motif: 'alchemy-gate',
          sceneTitle: 'First Branch Library Vault',
          caption: 'Leather ledgers open beneath brass reading lamps to reveal a terrible secret.',
          dialogue: '“Edward: Every recipe here hides the exact same truth...”',
          sfx: 'FLIP!',
          palette: ['#18171C', '#33303B', '#E6C98A', '#9ED2BA'],
        },
      ],
    },
    {
      title: 'Ch. 5: Laboratory 5 Under the Moon',
      subtitle: 'Automail repair and confronting the armored guardians',
      takeaway: 'Human worth never depends on flesh, steel, or rank.',
      beats: [
        {
          motif: 'alchemy-circle',
          sceneTitle: 'Subterranean Stone Chamber',
          caption: 'Glowing chalk arrays light damp brick corridors far below Central.',
          dialogue: '“Alphonse: Even inside hollow armor, my soul remembers who we are!”',
          sfx: 'CLANG!',
          palette: ['#121822', '#26344A', '#64D2FF', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 6: Rush Valley Automail Workshops',
      subtitle: 'Winry’s craftsmanship and mechanical precision',
      takeaway: 'Every mechanical limb embodies the artisan who built it.',
      beats: [
        {
          motif: 'tech-gears',
          sceneTitle: 'Precision Steel Joint Bench',
          caption: 'Brass wrenches, spring couplings, and gleaming steel plates shine under workshop lamps.',
          dialogue: '“Winry: Take better care of my automail, Ed!”',
          sfx: 'CLANK-TURN!',
          palette: ['#1F1916', '#45352C', '#E6C98A', '#9ED2BA'],
        },
      ],
    },
    {
      title: 'Ch. 7: Dublith & Teacher Izumi Curtis',
      subtitle: 'One is All, All is One',
      takeaway: 'Individual lives form tiny threads inside a single vast cycle.',
      beats: [
        {
          motif: 'alchemy-train',
          sceneTitle: 'Mountain Cabin & River Valley',
          caption: 'Steam curls above valley tracks as Ed and Al survive Yock Island once more.',
          dialogue: '“Izumi: Think of the whole world—one is all, and all is one!”',
          sfx: 'WHOOSH!',
          palette: ['#14241D', '#2A4A3B', '#9ED2BA', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 8: Before the Gate of Truth',
      subtitle: 'Finding a new principle beyond Equivalent Exchange',
      takeaway: 'A heart forged of steel refuses to trade human lives for shortcuts.',
      beats: [
        {
          motif: 'alchemy-gate',
          sceneTitle: 'The Towering Stone Doors of Truth',
          caption: 'Carved reliefs spiral across two monumental doors glowing inside white infinity.',
          dialogue: '“Edward: We’ll get our bodies back without ever sacrificing anyone!”',
          sfx: 'ROAAAR!',
          palette: ['#191E26', '#3A4659', '#FAF6EC', '#E6C98A'],
        },
      ],
    },
  ],
};

const AKIRA_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.cyber,
  secondaryArtworks: [COMIC_ARTWORKS.cyber, COMIC_ARTWORKS.deathNoteNight, COMIC_ARTWORKS.noir],
  worldTag: 'Neo-Tokyo 2019 · Cybernetic Metropolis',
  chapters: [
    {
      title: 'Ch. 1: Highway 13 — Capsule Gang Chase',
      subtitle: 'Kaneda’s red bike streaking across Neo-Tokyo asphalt',
      takeaway: 'Speed and rebellion collide with buried military experiments.',
      beats: [
        {
          motif: 'cyber-expressway',
          sceneTitle: 'Elevated Expressway Neon Trails',
          caption: 'Twin crimson taillight ribbons blur beneath towering holographic megastructures.',
          dialogue: '“Kaneda: Stay off my rear wheel—this road belongs to the Capsules!”',
          sfx: 'VROOOM!',
          palette: ['#140C1C', '#2D163E', '#FF4D6D', '#64D2FF'],
        },
      ],
    },
    {
      title: 'Ch. 2: Esper Number 26 & Awakening',
      subtitle: 'Tetsuo’s collision on the cracked highway',
      takeaway: 'Power unleashed without self-control reshapes everything nearby.',
      beats: [
        {
          motif: 'cyber-dome',
          sceneTitle: 'Shockwave Crater Under Streetlamps',
          caption: 'Asphalt cracks ripple outward in concentric golden rings under midnight rain.',
          dialogue: '“Tetsuo: My head... something inside is waking up!”',
          sfx: 'KRAK-OOOM!',
          palette: ['#0E1424', '#233259', '#64D2FF', '#FF6B6B'],
        },
      ],
    },
    {
      title: 'Ch. 3: Underground Lab & Cryogenic Vault',
      subtitle: 'Colonel Shikishima’s secret beneath Olympic Stadium',
      takeaway: 'Old disasters stay buried only until hubris reopens the vault.',
      beats: [
        {
          motif: 'cyber-core',
          sceneTitle: 'Cryogenic Sphere Seven Stories Deep',
          caption: 'Frost mists drift across cooling coils surrounding the containment orb.',
          dialogue: '“Colonel: Whatever happens, nobody enters Chamber Zero.”',
          sfx: 'HISSSS!',
          palette: ['#0B1B24', '#16384A', '#72EFDD', '#E6C98A'],
        },
      ],
    },
    {
      title: 'Ch. 4: Rooftop Escape & Laser Sights',
      subtitle: 'Rescuing Kei across darkened skyscraper cranes',
      takeaway: 'Survival inside a locked-down city relies on instinct and loyalty.',
      beats: [
        {
          motif: 'cyber-expressway',
          sceneTitle: 'Helicopter Beams Over Skybridge',
          caption: 'Steel cranes tower above glowing red towers as motorcycles leap the ramp.',
          dialogue: '“Kei: Hold tight—the orbital defense grid just locked onto us!”',
          sfx: 'PEW-ZAP!',
          palette: ['#181024', '#382052', '#FE8357', '#64D2FF'],
        },
      ],
    },
    {
      title: 'Ch. 5: Orbital Laser SOL Strike',
      subtitle: 'A beam of pure energy slices the bay',
      takeaway: 'Even orbital weapons fail to contain psychic resonance.',
      beats: [
        {
          motif: 'cyber-dome',
          sceneTitle: 'Sky-Splitting Orbital Beam',
          caption: 'A vertical pillar of blinding amber light parts storm clouds over Tokyo Bay.',
          dialogue: '“Kaneda: Wait—he just deflected a satellite strike bare-handed?!”',
          sfx: 'BWAAAM!',
          palette: ['#1E0E18', '#521A34', '#FFE082', '#64D2FF'],
        },
      ],
    },
    {
      title: 'Ch. 6: Ruins of Olympic Stadium',
      subtitle: 'Kaneda confronts Tetsuo across shattered concrete',
      takeaway: 'Pride cannot erase childhood brotherhood.',
      beats: [
        {
          motif: 'cyber-core',
          sceneTitle: 'Stadium Floodlights Through Dust',
          caption: 'Shattered concrete tiers frame two old friends standing opposite each other.',
          dialogue: '“Kaneda: Snap out of it, Tetsuo—you don’t have to do this alone!”',
          sfx: 'THOOM!',
          palette: ['#16131C', '#382D45', '#FF595E', '#FAF6EC'],
        },
      ],
    },
    {
      title: 'Ch. 7: Awakening of Number 28',
      subtitle: 'Light swallows the skyline in silence',
      takeaway: 'Pure energy returns all matter to a clean white slate.',
      beats: [
        {
          motif: 'cyber-dome',
          sceneTitle: 'Expanding White Singularity',
          caption: 'A silent luminous sphere expands calmly over ruined towers.',
          dialogue: '“Akira: It is time to begin again.”',
          sfx: 'FLASH!',
          palette: ['#101829', '#25385C', '#FAF6EC', '#64D2FF'],
        },
      ],
    },
    {
      title: 'Ch. 8: Dawn Over Neo-Tokyo',
      subtitle: 'Sunlight through shattered glass and rising hope',
      takeaway: 'From collapsed ruins, survivors build a freer city of their own.',
      beats: [
        {
          motif: 'cyber-expressway',
          sceneTitle: 'Sunrise Along Cracked Bridge Road',
          caption: 'Warm amber sunrise breaks between clouds as Kaneda and Kei ride forward.',
          dialogue: '“Kaneda: Look at that sky—Tokyo’s still standing!”',
          sfx: 'VROOOM!',
          palette: ['#241618', '#5E322C', '#F7B267', '#FAF6EC'],
        },
      ],
    },
  ],
};

// Dedicated profiles for Watchmen, Maus, Persepolis, Sandman, Calvin & Hobbes, V for Vendetta, Saga, Amar Chitra Katha
const WATCHMEN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.noir,
  secondaryArtworks: [COMIC_ARTWORKS.batmanGargoyle],
  worldTag: 'Midnight Clock · Watchmen Mystery',
  chapters: [
    'At Midnight, All the Agents',
    'Absent Friends & Comedian’s Badge',
    'The Judge of All the Earth',
    'Watchmaker on Mars',
    'Fearful Symmetry',
    'The Abyss Gazes Also',
    'A Brother to Dragons',
    'Look on My Works, Ye Mighty...',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Alan Moore & Dave Gibbons · New York 1985',
    takeaway: `Deconstructing heroes beneath the shadow of the Doomsday Clock (Chapter ${idx + 1}).`,
    beats: [
      {
        motif: idx % 2 === 0 ? 'watchmen-clock' : 'watchmen-rorschach',
        replyMotif: idx % 2 === 0 ? 'watchmen-rorschach' : 'noir-watchtower',
        sceneTitle: sub,
        caption: `Five minutes to midnight ticks across Manhattan as Rorschach investigates ${sub}.`,
        dialogue: idx === 0
          ? '“Rorschach: Tonight a comedian died in New York—and somebody knows why.”'
          : idx === 3
            ? '“Dr. Manhattan: The clockwork turns, yet nobody notices the missing gears.”'
            : '“Nite Owl: We were only supposed to protect the city—not rewrite its fate.”',
        replyDialogue: '“Laurie: Who watches the watchmen when the clock strikes twelve?”',
        sfx: idx === 3 ? 'TICK-TOCK' : 'DRIP...',
        palette: ['#181620', '#2E2B3D', '#F4C93B', '#FAF6EC'],
      },
    ],
  })),
};

const MAUS_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.adventure,
  worldTag: 'Rego Park & Poland · Survival Memoir',
  chapters: [
    'The Sheik & Sosnowiec',
    'The Honeymoon Shadow',
    'Prisoner of War',
    'The Noose Tightens',
    'Mouse Holes & Attic Hideouts',
    'Mouse Trap at the Border',
    'Auschwitz Gates & Numbers',
    'All Such Stories End in Memory',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Art Spiegelman · Father & Son Testimony',
    takeaway: 'Ink and charcoal memory preserve fragile family survival across generations.',
    beats: [
      {
        motif: 'maus-memoir',
        replyMotif: idx % 2 === 0 ? 'history-arch' : 'deathnote-clockwork',
        sceneTitle: sub,
        caption: `Vladek’s tape-recorded recollections from ${sub} unfold in stark ink woodcut shadows.`,
        dialogue: idx === 0
          ? '“Vladek: Write it down carefully, Artie—every hiding place kept us alive one more day.”'
          : '“Artie: How do I draw silence when words feel too small for what happened?”',
        replyDialogue: '“Vladek: Even inside the cellar dark, Anja and I never let go of each other.”',
        sfx: 'CLICK-REC',
        palette: ['#1C1A17', '#3B362F', '#D8D0C5', '#FAF6EC'],
      },
    ],
  })),
};

const PERSEPOLIS_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.adventure,
  worldTag: 'Tehran & Vienna · Marjane Satrapi',
  chapters: [
    'The Veil & The Bicycle',
    'The Water Cell & Uncle Anoosh',
    'Persepolis & The Key',
    'The Heroes Return',
    'The Cigarette & Rebellion',
    'The Passport to Vienna',
    'Winter Snow & Books',
    'The Return Home',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Childhood Rebellion & Jasmine Nights',
    takeaway: 'Humor, books, and family courage sustain identity through upheaval.',
    beats: [
      {
        motif: 'persepolis-jasmine',
        replyMotif: idx % 2 === 0 ? 'fantasy-shire-door' : 'history-arch',
        sceneTitle: sub,
        caption: `High-contrast black-and-white panels capture Marji’s fearless spirit during ${sub}.`,
        dialogue: idx === 1
          ? '“Uncle Anoosh: Never forget where you came from, little Marji—keep reading everything.”'
          : '“Marji: Grandmother’s jasmine blossoms always remind me who I really am!”',
        replyDialogue: '“Grandmother: Integrity is the one thing no border can ever confiscate.”',
        sfx: 'RUSTLE',
        palette: ['#151518', '#2C2D33', '#E6C98A', '#FAF6EC'],
      },
    ],
  })),
};

const SANDMAN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.alchemy,
  secondaryArtworks: [COMIC_ARTWORKS.fmaGate],
  worldTag: 'The Dreaming · Morpheus Chronicles',
  chapters: [
    'Sleep of the Just',
    'Imperfect Hosts',
    'Dream a Little Dream of Me',
    'A Hope in Hell',
    'Passengers Through Fog',
    '24 Hours in the Diner',
    'Sound and Fury',
    'The Sound of Her Wings',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Neil Gaiman · Lord of Dreams Reclaiming His Tools',
    takeaway: 'Stories, dreams, and memory bind waking reality together.',
    beats: [
      {
        motif: 'sandman-helm',
        replyMotif: idx % 2 === 0 ? 'fantasy-dreamgate' : 'alchemy-circle',
        sceneTitle: sub,
        caption: `Starlit sand swirls through gothic stained glass as Morpheus seeks his Helm and Ruby.`,
        dialogue: '“Morpheus: Even seventy years of imprisonment cannot stop the Lord of Dreams.”',
        replyDialogue: '“Death: Take my hand, little brother—look how bright the waking park shines.”',
        sfx: 'SHIMMER',
        palette: ['#0B0E17', '#1C2238', '#80C7FF', '#E6C98A'],
      },
    ],
  })),
};

const CALVIN_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.adventure,
  worldTag: 'Backyard Woods & Snowy Hills · Calvin & Hobbes',
  chapters: [
    'Spaceman Spiff Crash-Lands',
    'The Transmogrifier Box',
    'Wagon Down Suicide Hill',
    'Snow Goons on the Lawn',
    'G.R.O.S.S. Secret Treehouse',
    'Tyrannosaurs in F-14s',
    'Tracer Bullet Investigates',
    'Let’s Go Exploring!',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Bill Watterson · Imagination Unleashed',
    takeaway: 'A cardboard box and a stuffed tiger can out-invent the entire universe.',
    beats: [
      {
        motif: idx % 2 === 0 ? 'calvin-sled' : 'calvin-tiger',
        replyMotif: idx % 2 === 0 ? 'calvin-tiger' : 'calvin-sled',
        sceneTitle: sub,
        caption: `Red sled runners carve fresh powder down the steep pine hill during ${sub}.`,
        dialogue: idx === 7
          ? '“Calvin: It’s a magical world, Hobbes, ol’ buddy... Let’s go exploring!”'
          : '“Calvin: Hang on, Hobbes—velocity beats aerodynamics every single time!”',
        replyDialogue: '“Hobbes: A tuna sandwich would greatly improve our scientific mission.”',
        sfx: 'WHOOOOSH!',
        palette: ['#183446', '#2E5E7A', '#FE8357', '#FAF6EC'],
      },
    ],
  })),
};

const VENDETTA_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.noir,
  secondaryArtworks: [COMIC_ARTWORKS.batmanGargoyle],
  worldTag: 'Shadow Gallery · Remember the Fifth of November',
  chapters: [
    'The Villain & Fifth of November',
    'The Voice of Fate',
    'Victims & Shadow Gallery',
    'This Vicious Cabaret',
    'The Land of Do-As-You-Please',
    'Valerie’s Letter in Cell IV',
    'Blackout Over Jordan Tower',
    'The Train Beneath Victoria',
  ].map((sub, idx) => ({
    title: `Act ${idx + 1}: ${sub}`,
    subtitle: 'Alan Moore & David Lloyd · London',
    takeaway: 'Ideas are bulletproof even when cities stand beneath curfew.',
    beats: [
      {
        motif: 'vendetta-parliament',
        replyMotif: idx % 2 === 0 ? 'noir-signal' : 'noir-gargoyle',
        sceneTitle: sub,
        caption: `Crimson fireworks bloom behind Big Ben while V’s roses rest beside shattered marble.`,
        dialogue: '“V: Beneath this mask there is more than flesh—there is an idea.”',
        replyDialogue: '“Evey: Look up at the sky—the whole city is wide awake tonight!”',
        sfx: 'BOOM-FIZZ!',
        palette: ['#1A0F14', '#3D1D29', '#FF595E', '#FFE082'],
      },
    ],
  })),
};

const SAGA_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.pirateSunset,
  worldTag: 'Cleave & Rocketship Forest · Space Opera',
  chapters: [
    'Wreath & Landfall Refugees',
    'The Wooden Tree-Rocket Launches',
    'Quietus Lighthouse',
    'Sextillion Orbit',
    'Phang & The Comet’s Edge',
    'Ghost-Nanny Izabel’s Lantern',
    'Lying Cat Speaks Truth',
    'Across Endless Nebula',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Brian K. Vaughan & Fiona Staples',
    takeaway: 'Love and family defy galaxies torn apart by endless war.',
    beats: [
      {
        motif: 'saga-treeship',
        replyMotif: idx % 2 === 0 ? 'science-cosmos' : 'fantasy-dreamgate',
        sceneTitle: sub,
        caption: `A living wooden tree-ship trails emerald leaves across violet nebulae in ${sub}.`,
        dialogue: '“Alana: Hold onto Hazel—we’re jumping straight past the blockade!”',
        replyDialogue: '“Marko: Wherever this tree-ship sails, our daughter grows up free.”',
        sfx: 'WARP-LEAF!',
        palette: ['#1A132B', '#3E2866', '#9ED2BA', '#F7B267'],
      },
    ],
  })),
};

const AMARCHITRA_PROFILE: BookStoryProfile = {
  coverArtwork: COMIC_ARTWORKS.adventure,
  worldTag: 'Classical Epics & Legends · Amar Chitra Katha',
  chapters: [
    'Ayodhya Dawn & Royal Bow',
    'Golden Lotus River Crossing',
    'Rishyamukha Peak Alliance',
    'Hanuman’s Leap Across the Sea',
    'Tenali Rama & The Royal Court',
    'Birbal’s Lantern Riddle',
    'Rani of Jhansi at the Ramparts',
    'Festival of Lamps',
  ].map((sub, idx) => ({
    title: `Ch. ${idx + 1}: ${sub}`,
    subtitle: 'Anant Pai · Heritage Illustrated Tales',
    takeaway: 'Wisdom, wit, and courage outshine brute strength across timeless legends.',
    beats: [
      {
        motif: 'amarchitra-palace',
        replyMotif: idx % 2 === 0 ? 'history-arch' : 'fantasy-castle',
        sceneTitle: sub,
        caption: `Saffron banners and sandstone arches frame classical heroism in ${sub}.`,
        dialogue: idx === 4
          ? '“Tenali Rama: A sharp question unties knots no sword can cut!”'
          : '“Narrator: Brave hearts carry light across mountains and oceans alike.”',
        replyDialogue: '“Storyteller: Turn the page as lamps flicker along the palace courtyard.”',
        sfx: 'SHANKH!',
        palette: ['#2E160E', '#75331B', '#F4B942', '#FAF6EC'],
      },
    ],
  })),
};

// Key curated profiles by exact lowercase title match
const CURATED_STORY_PROFILES: Record<string, BookStoryProfile> = {
  'naruto, vol. 1': NARUTO_PROFILE,
  'one piece, vol. 1': ONE_PIECE_PROFILE,
  'attack on titan, vol. 1': ATTACK_ON_TITAN_PROFILE,
  'death note, vol. 1': DEATH_NOTE_PROFILE,
  'batman: year one': BATMAN_PROFILE,
  'spider-man: blue': SPIDERMAN_PROFILE,
  'fullmetal alchemist': FMA_PROFILE,
  'akira, vol. 1': AKIRA_PROFILE,
  'watchmen': WATCHMEN_PROFILE,
  'maus': MAUS_PROFILE,
  'persepolis': PERSEPOLIS_PROFILE,
  'the sandman: preludes': SANDMAN_PROFILE,
  'calvin and hobbes': CALVIN_PROFILE,
  'v for vendetta': VENDETTA_PROFILE,
  'saga, vol. 1': SAGA_PROFILE,
  'amar chitra katha': AMARCHITRA_PROFILE,
};

// Keyword-matched comic story generator for every other comic book (Watchmen, Maus, Persepolis, Sandman, Calvin & Hobbes, etc.)
function buildSmartComicProfile(title: string, author: string): BookStoryProfile {
  const t = title.toLowerCase();
  if (t.includes('watchmen') || t.includes('vendetta') || t.includes('daredevil') || t.includes('from hell')) {
    return {
      coverArtwork: COMIC_ARTWORKS.noir,
      secondaryArtworks: [COMIC_ARTWORKS.noir, COMIC_ARTWORKS.deathNoteNight, COMIC_ARTWORKS.cyber],
      worldTag: `${title} · Graphic Novel Chronicles`,
      chapters: BATMAN_PROFILE.chapters.map((ch, idx) => ({
        title: `Act ${idx + 1}: ${title.split(':')[0]} — ${ch.title.replace(/^Ch\.\s*\d+:\s*/i, '')}`,
        subtitle: `${author} · Nocturnal Investigation Scene ${idx + 1}`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b) => ({
          ...b,
          caption: `${title} — ${b.caption}`,
          dialogue: `“${title.split(',')[0]}: Every shadow hides the truth behind the mask.”`,
        })),
      })),
    };
  }

  if (t.includes('superman') || t.includes('invincible') || t.includes('kingdom come') || t.includes('scott pilgrim')) {
    return {
      coverArtwork: COMIC_ARTWORKS.superhero,
      secondaryArtworks: [COMIC_ARTWORKS.superhero, COMIC_ARTWORKS.cyber, COMIC_ARTWORKS.noir],
      worldTag: `${title} · Heroic Action Arc`,
      chapters: SPIDERMAN_PROFILE.chapters.map((ch, idx) => ({
        title: `Issue ${idx + 1}: ${title.split(',')[0]} — Skyline Rising`,
        subtitle: `${author} · Chapter ${idx + 1} Storyboard`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b, bIdx) => ({
          ...b,
          motif: bIdx % 2 === 0 ? 'hero-cosmos-leap' : 'hero-rooftop',
          caption: `${title} — Chapter ${idx + 1}: ${b.sceneTitle}.`,
          dialogue: `“${title.split(',')[0]}: No matter how high the storm climbs, we keep flying!”`,
        })),
      })),
    };
  }

  if (t.includes('berserk') || t.includes('vinland') || t.includes('vagabond') || t.includes('amar chitra')) {
    return {
      coverArtwork: COMIC_ARTWORKS.citadel,
      secondaryArtworks: [COMIC_ARTWORKS.citadel, COMIC_ARTWORKS.titanForest, COMIC_ARTWORKS.narutoValley],
      worldTag: `${title} · Epic Blade & Citadel Saga`,
      chapters: ATTACK_ON_TITAN_PROFILE.chapters.map((ch, idx) => ({
        title: `Chronicle ${idx + 1}: ${title.split(',')[0]} — Fortress & Oath`,
        subtitle: `${author} · Episode ${idx + 1}`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b) => ({
          ...b,
          caption: `${title} — ${b.sceneTitle}.`,
          dialogue: `“${title.split(',')[0]}: Steel and resolve endure beyond every winter siege.”`,
        })),
      })),
    };
  }

  if (t.includes('ghost in the shell') || t.includes('chainsaw') || t.includes('monster')) {
    return {
      coverArtwork: COMIC_ARTWORKS.cyber,
      secondaryArtworks: [COMIC_ARTWORKS.cyber, COMIC_ARTWORKS.deathNoteNight, COMIC_ARTWORKS.noir],
      worldTag: `${title} · Neon & Shadow Arc`,
      chapters: AKIRA_PROFILE.chapters.map((ch, idx) => ({
        title: `File ${idx + 1}: ${title.split(',')[0]} — ${ch.title.replace(/^Ch\.\s*\d+:\s*/i, '')}`,
        subtitle: `${author} · Arc ${idx + 1}`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b) => ({
          ...b,
          caption: `${title} — ${b.sceneTitle}.`,
          dialogue: `“${title.split(',')[0]}: Follow the signal beneath the midnight streets.”`,
        })),
      })),
    };
  }

  if (t.includes('sandman') || t.includes('hellboy') || t.includes('nausica')) {
    return {
      coverArtwork: COMIC_ARTWORKS.alchemy,
      secondaryArtworks: [COMIC_ARTWORKS.alchemy, COMIC_ARTWORKS.deathNoteNight, COMIC_ARTWORKS.adventure],
      worldTag: `${title} · Mythic & Arcane Tales`,
      chapters: FMA_PROFILE.chapters.map((ch, idx) => ({
        title: `Dream ${idx + 1}: ${title.split(':')[0]} — Gates & Sigils`,
        subtitle: `${author} · Tale ${idx + 1}`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b) => ({
          ...b,
          motif: idx % 2 === 0 ? 'fantasy-dreamgate' : 'alchemy-circle',
          caption: `${title} — Stepping across thresholds of dream and memory.`,
          dialogue: `“${title.split(':')[0]}: Stories outlive kingdoms when carved into memory.”`,
        })),
      })),
    };
  }

  if (t.includes('tintin') || t.includes('asterix') || t.includes('bone') || t.includes('saga')) {
    return {
      coverArtwork: COMIC_ARTWORKS.pirate,
      secondaryArtworks: [COMIC_ARTWORKS.pirate, COMIC_ARTWORKS.pirateSunset, COMIC_ARTWORKS.adventure],
      worldTag: `${title} · World Voyage & Adventure`,
      chapters: ONE_PIECE_PROFILE.chapters.map((ch, idx) => ({
        title: `Voyage ${idx + 1}: ${title.split(':')[0]} — Uncharted Trail`,
        subtitle: `${author} · Adventure Chapter ${idx + 1}`,
        takeaway: ch.takeaway,
        beats: ch.beats.map((b) => ({
          ...b,
          caption: `${title} — Setting out across distant coasts and hidden maps.`,
          dialogue: `“${title.split(':')[0]}: Next stop—the mystery waiting past the ridge!”`,
        })),
      })),
    };
  }

  // Persepolis, Maus, Calvin and Hobbes, Blankets, Yotsuba, Y: The Last Man
  return {
    coverArtwork: COMIC_ARTWORKS.adventure,
    secondaryArtworks: [COMIC_ARTWORKS.adventure, COMIC_ARTWORKS.pirateSunset, COMIC_ARTWORKS.shinobi],
    worldTag: `${title} · Illustrated Graphic Memoir`,
    chapters: [
      'Early Days & First Sketchbook',
      'Crossroads & Lantern Streets',
      'Voices Across Borders',
      'Storm Clouds Over Home',
      'Secret Letters & Courage',
      'Winter Journey',
      'Breaking Daylight',
      'Memories Inked Forever',
    ].map((sub, idx) => ({
      title: `Part ${idx + 1}: ${sub}`,
      subtitle: `${title} — ${author}`,
      takeaway: `Scene ${idx + 1} explores memory, humor, and courage in ${title}.`,
      beats: [
        {
          motif: idx % 2 === 0 ? 'fantasy-shire-door' : 'history-arch',
          sceneTitle: `${title} — ${sub}`,
          caption: `${author} frames ${sub.toLowerCase()} with bold expressive ink contrast.`,
          dialogue: `“${title}: Every frame preserves a moment time tried to erase.”`,
          sfx: idx % 2 === 0 ? 'SKETCH!' : 'TURN!',
          palette: idx % 2 === 0 ? ['#1D2D27', '#355447', '#E6C98A', '#FAF6EC'] : ['#2B1B17', '#5E382E', '#F49D52', '#FAF6EC'],
        },
      ],
    })),
  };
}

// Curated Non-Comic Profiles for Flagship Books
const BRIEF_HISTORY_PROFILE: BookStoryProfile = {
  coverArtwork: NON_COMIC_ARTWORKS.cosmos,
  worldTag: 'Cosmology & Spacetime · Stephen Hawking',
  chapters: [
    {
      title: 'Ch. 1: Our Picture of the Universe',
      subtitle: 'From turtle towers and geocentric spheres to galactic skies',
      takeaway: 'Good scientific theories make clear predictions testable by observation.',
      beats: [{ motif: 'science-cosmos', sceneTitle: 'Concentric Celestial Spheres', caption: 'Tracing humanity’s shift from Earth-centered skies to vast galactic horizons.', dialogue: '“Why does the universe go to all the bother of existing?”', sfx: 'ORBIT', palette: ['#0D1426', '#192647', '#E6C98A', '#8BE0FF'] }],
    },
    {
      title: 'Ch. 2: Space and Time',
      subtitle: 'Newtonian absolutes overturned by Einstein’s light cones',
      takeaway: 'No signal travels faster than light, weaving space and time into one fabric.',
      beats: [{ motif: 'science-lightcone', sceneTitle: 'Relativistic Spacetime Light Cones', caption: 'Future and past light cones tilt softly near massive stars.', dialogue: '“Time flows differently depending on motion and gravity.”', sfx: 'c = CONST', palette: ['#111829', '#202E4F', '#64D2FF', '#E6C98A'] }],
    },
    {
      title: 'Ch. 3: The Expanding Universe',
      subtitle: 'Hubble’s redshift and galaxies rushing apart',
      takeaway: 'Distant galaxies recede faster the farther away they lie, pointing to a cosmic beginning.',
      beats: [{ motif: 'science-bigbang', sceneTitle: 'Hubble Redshift & Expanding Horizon', caption: 'Light waves stretch toward crimson as space itself expands between clusters.', dialogue: '“The universe is not static—it is growing moment by moment.”', sfx: 'REDSHIFT', palette: ['#1B1026', '#3B1E4F', '#FE8357', '#FAF6EC'] }],
    },
    {
      title: 'Ch. 4: The Uncertainty Principle',
      subtitle: 'Quantum packets, particle waves, and probability',
      takeaway: 'At subatomic scales, position and momentum cannot both be pinned down exactly.',
      beats: [{ motif: 'science-atom', sceneTitle: 'Quantum Wave-Particle Interference', caption: 'Orbital clouds shimmer where classical trajectories dissolve into probabilities.', dialogue: '“Nature sets a fundamental limit to certainty itself.”', sfx: 'Δx·Δp ≥ ħ/2', palette: ['#0E221D', '#1B4238', '#9ED2BA', '#E6C98A'] }],
    },
    {
      title: 'Ch. 5: Elementary Particles & Forces',
      subtitle: 'Quarks, bosons, and symmetries of matter',
      takeaway: 'Four fundamental interactions govern everything from nuclei to galaxy clusters.',
      beats: [{ motif: 'tech-neural', sceneTitle: 'Particle Symmetry Lattice', caption: 'Quark triads exchange force carriers across microscopic symmetries.', dialogue: '“Symmetry principles unite forces once thought entirely separate.”', sfx: 'SPIN 1/2', palette: ['#151A24', '#283347', '#E6C98A', '#7CE8FF'] }],
    },
    {
      title: 'Ch. 6: Black Holes',
      subtitle: 'Event horizons, tidal collapse, and Chandrasekhar limit',
      takeaway: 'When massive stars collapse past their critical radius, escape velocity exceeds light.',
      beats: [{ motif: 'science-blackhole', sceneTitle: 'Event Horizon & Accretion Disk', caption: 'Superheated golden plasma spirals fiercely into an inescapable shadow.', dialogue: '“Beyond the event horizon, all paths curve inward.”', sfx: 'SINGULARITY', palette: ['#0A0B10', '#1E1B2E', '#FF8547', '#FFE0A3'] }],
    },
    {
      title: 'Ch. 7: Black Holes Ain’t So Black',
      subtitle: 'Quantum pairs and Hawking radiation at the horizon',
      takeaway: 'Quantum fluctuations let black holes glow faintly and slowly evaporate.',
      beats: [{ motif: 'science-blackhole', sceneTitle: 'Hawking Pair Creation Near Horizon', caption: 'Virtual particle pairs separate across the horizon edge, carrying tiny energy outward.', dialogue: '“Even black holes radiate warmth back to the cosmos.”', sfx: 'THERMAL GLOW', palette: ['#0F1322', '#262C47', '#8BE0FF', '#E6C98A'] }],
    },
    {
      title: 'Ch. 8: The Arrow of Time & Origin',
      subtitle: 'Thermodynamic, psychological, and cosmological time',
      takeaway: 'Rising entropy explains why we remember the past and not the future.',
      beats: [{ motif: 'science-cosmos', sceneTitle: 'No-Boundary Cosmic Horizon', caption: 'Three arrows of time align smoothly inside an expanding, cooling universe.', dialogue: '“Disorder grows along the direction our clocks tick forward.”', sfx: 'ENTROPY ↑', palette: ['#161B2E', '#2D3A5E', '#E6C98A', '#9ED2BA'] }],
    },
  ],
};

const DUNE_PROFILE: BookStoryProfile = {
  coverArtwork: NON_COMIC_ARTWORKS.globe,
  worldTag: 'Arrakis · Frank Herbert',
  chapters: [
    { title: 'Ch. 1: Caladan Farewell & Gom Jabbar', subtitle: 'Leaving oceanic Caladan for desert Arrakis', takeAwayPlaceholder: '', takeaway: 'Fear is the mind-killer; survival begins with composure.' },
    { title: 'Ch. 2: Arrakeen Citadel & Spice Harvest', subtitle: 'Carryalls, harvesters, and desert winds', takeaway: 'Control of Melange shapes imperial politics across stars.' },
    { title: 'Ch. 3: Ornithopters Over the Deep Erg', subtitle: 'Mechanical wings scanning seismic wormsign', takeaway: 'Desert storms demand keen perception above shifting dunes.' },
    { title: 'Ch. 4: Escape Into the Sietch', subtitle: 'Stillsuits, water discipline, and Fremen hospitality', takeAwayPlaceholder: '', takeaway: 'Every drop of moisture binds the Fremen tribe together.' },
    { title: 'Ch. 5: Riding Shai-Hulud', subtitle: 'Maker hooks and sandworm mastery', takeaway: 'True leadership earns respect by riding the storm itself.' },
    { title: 'Ch. 6: Water of Life Awakening', subtitle: 'Ancestral memory and desert ecology', takeAwayPlaceholder: '', takeaway: 'Ecological balance turns barren rock into living oasis.' },
    { title: 'Ch. 7: Battle of Arrakeen', subtitle: 'Atomic shield wall and desert storm assault', takeAwayPlaceholder: '', takeaway: 'Desert power overturns complacent armies.' },
    { title: 'Ch. 8: Muad’Dib’s Golden Path', subtitle: 'Prophecy, empire, and uncharted horizons', takeAwayPlaceholder: '', takeaway: 'Seeing the future carries the heaviest burden of choice.' },
  ].map((c, idx) => ({
    title: c.title,
    subtitle: c.subtitle,
    takeaway: c.takeaway,
    beats: [
      {
        motif: idx % 2 === 0 ? 'fantasy-dune' : 'science-cosmos',
        sceneTitle: c.title.replace(/^Ch\.\s*\d+:\s*/, ''),
        caption: `Twin moons shine over rippling crimson dunes of Arrakis during ${c.title}.`,
        dialogue: '“Paul Atreides: He who controls the spice controls the universe.”',
        sfx: idx === 4 ? 'WORMSIGN!' : 'DESERT WIND',
        palette: ['#2E170E', '#75381A', '#F4A261', '#FFE8B5'],
      },
    ],
  })),
};

const HOBBIT_PROFILE: BookStoryProfile = {
  coverArtwork: NON_COMIC_ARTWORKS.lantern,
  worldTag: 'Middle-earth · J. R. R. Tolkien',
  chapters: [
    'An Unexpected Party at Bag End',
    'Trollshaws & Misty Mountain Tunnels',
    'Riddles in the Dark',
    'Out of the Frying-Pan & Beorn’s Hall',
    'Mirkwood Webs & Elvenking’s Doors',
    'Lake-town Beneath the Lonely Mountain',
    'Smaug’s Golden Hoard',
    'The Road Goes Ever On',
  ].map((label, idx) => ({
    title: `Ch. ${idx + 1}: ${label}`,
    subtitle: 'There and Back Again — Bilbo Baggins',
    takeaway: 'Smallest hands often tip the balance of great quests.',
    beats: [
      {
        motif: idx === 0 ? 'fantasy-shire-door' : idx === 6 ? 'alchemy-circle' : 'fantasy-castle',
        sceneTitle: label,
        caption: `Lanterns and ancient map runes mark ${label.toLowerCase()} across Bilbo’s journey.`,
        dialogue: '“Gandalf: True courage is knowing not when to take a life, but when to spare one.”',
        sfx: idx === 6 ? 'DRAGONFIRE!' : 'QUEST!',
        palette: idx % 2 === 0 ? ['#172B1E', '#2C5239', '#E6C98A', '#FAF6EC'] : ['#291812', '#5C3122', '#FE8357', '#E6C98A'],
      },
    ],
  })),
};

// Non-comic rack motif pool + multi-artwork rotation so illustrated pages never repeat
const NON_COMIC_CONFIG: Record<string, { artworks: string[]; motifs: StoryMotif[]; palette: [string, string, string, string] }> = {
  science: { artworks: [NON_COMIC_ARTWORKS.atom, NON_COMIC_ARTWORKS.cosmos, NON_COMIC_ARTWORKS.helix], motifs: ['science-atom', 'science-dna', 'science-cosmos', 'science-blackhole', 'science-lightcone'], palette: ['#122620', '#23473C', '#E6C98A', '#9ED2BA'] },
  maths: { artworks: [NON_COMIC_ARTWORKS.polyhedra, NON_COMIC_ARTWORKS.neural, NON_COMIC_ARTWORKS.architecture], motifs: ['science-lightcone', 'tech-neural', 'science-atom', 'arts-rotunda', 'science-cosmos'], palette: ['#191E28', '#2C3647', '#E6C98A', '#9ED2BA'] },
  cs: { artworks: [NON_COMIC_ARTWORKS.neural, NON_COMIC_ARTWORKS.polyhedra, NON_COMIC_ARTWORKS.gears], motifs: ['tech-neural', 'cyber-core', 'science-lightcone', 'tech-gears', 'arts-rotunda'], palette: ['#11181F', '#202E3B', '#80C7FF', '#E6C98A'] },
  mechanical: { artworks: [NON_COMIC_ARTWORKS.gears, NON_COMIC_ARTWORKS.bridge, NON_COMIC_ARTWORKS.atom], motifs: ['tech-gears', 'tech-bridge', 'alchemy-train', 'science-atom', 'tech-neural'], palette: ['#1C1E22', '#343840', '#E6C98A', '#FE8357'] },
  electrical: { artworks: [NON_COMIC_ARTWORKS.gears, NON_COMIC_ARTWORKS.neural, NON_COMIC_ARTWORKS.atom], motifs: ['tech-gears', 'tech-neural', 'cyber-core', 'science-atom', 'science-lightcone'], palette: ['#161D24', '#283642', '#FFE082', '#80C7FF'] },
  electronics: { artworks: [NON_COMIC_ARTWORKS.neural, NON_COMIC_ARTWORKS.gears, NON_COMIC_ARTWORKS.polyhedra], motifs: ['tech-neural', 'cyber-core', 'tech-gears', 'science-lightcone', 'science-atom'], palette: ['#121922', '#233245', '#7DE2D1', '#E6C98A'] },
  civil: { artworks: [NON_COMIC_ARTWORKS.bridge, NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.globe], motifs: ['tech-bridge', 'history-arch', 'geo-globe', 'arts-rotunda', 'tech-gears'], palette: ['#12262B', '#234952', '#E6C98A', '#9ED2BA'] },
  fiction: { artworks: [NON_COMIC_ARTWORKS.lantern, NON_COMIC_ARTWORKS.history, NON_COMIC_ARTWORKS.cosmos], motifs: ['fantasy-castle', 'fantasy-dune', 'fantasy-shire-door', 'fantasy-odyssey', 'fantasy-dreamgate'], palette: ['#1F1926', '#3B2E4A', '#E6C98A', '#FE8357'] },
  history: { artworks: [NON_COMIC_ARTWORKS.history, NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.globe], motifs: ['history-arch', 'geo-globe', 'fantasy-odyssey', 'arts-rotunda', 'fantasy-castle'], palette: ['#281D16', '#523A2B', '#E6C98A', '#FAF6EC'] },
  growth: { artworks: [NON_COMIC_ARTWORKS.vault, NON_COMIC_ARTWORKS.lantern, NON_COMIC_ARTWORKS.polyhedra], motifs: ['arts-rotunda', 'tech-neural', 'science-lightcone', 'history-arch', 'geo-globe'], palette: ['#172821', '#2B4A3D', '#E6C98A', '#9ED2BA'] },
  philosophy: { artworks: [NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.lantern, NON_COMIC_ARTWORKS.cosmos], motifs: ['arts-rotunda', 'history-arch', 'science-cosmos', 'fantasy-dreamgate', 'science-lightcone'], palette: ['#241B17', '#4A372E', '#E6C98A', '#FAF6EC'] },
  medicine: { artworks: [NON_COMIC_ARTWORKS.helix, NON_COMIC_ARTWORKS.atom, NON_COMIC_ARTWORKS.neural], motifs: ['science-dna', 'science-atom', 'tech-neural', 'arts-rotunda', 'science-lightcone'], palette: ['#102421', '#1F453F', '#9ED2BA', '#E6C98A'] },
  arts: { artworks: [NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.history, NON_COMIC_ARTWORKS.polyhedra], motifs: ['arts-rotunda', 'history-arch', 'fantasy-castle', 'science-lightcone', 'tech-bridge'], palette: ['#281C15', '#543A2A', '#E6C98A', '#FE8357'] },
  astronomy: { artworks: [NON_COMIC_ARTWORKS.cosmos, NON_COMIC_ARTWORKS.atom, NON_COMIC_ARTWORKS.globe], motifs: ['science-cosmos', 'science-blackhole', 'science-bigbang', 'science-lightcone', 'science-atom'], palette: ['#0D1426', '#1B294D', '#8BE0FF', '#E6C98A'] },
  economics: { artworks: [NON_COMIC_ARTWORKS.vault, NON_COMIC_ARTWORKS.bridge, NON_COMIC_ARTWORKS.history], motifs: ['tech-bridge', 'history-arch', 'tech-neural', 'geo-globe', 'arts-rotunda'], palette: ['#221813', '#473127', '#E6C98A', '#9ED2BA'] },
  poetry: { artworks: [NON_COMIC_ARTWORKS.lantern, NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.history], motifs: ['fantasy-odyssey', 'fantasy-shire-door', 'arts-rotunda', 'fantasy-dreamgate', 'history-arch'], palette: ['#21161A', '#452C35', '#F7B267', '#FAF6EC'] },
  geography: { artworks: [NON_COMIC_ARTWORKS.globe, NON_COMIC_ARTWORKS.bridge, NON_COMIC_ARTWORKS.cosmos], motifs: ['geo-globe', 'tech-bridge', 'history-arch', 'science-cosmos', 'fantasy-dune'], palette: ['#0E261F', '#1C4A3D', '#9ED2BA', '#E6C98A'] },
  rnd: { artworks: [NON_COMIC_ARTWORKS.atom, NON_COMIC_ARTWORKS.neural, NON_COMIC_ARTWORKS.gears], motifs: ['tech-neural', 'science-atom', 'tech-gears', 'science-lightcone', 'cyber-core'], palette: ['#141D26', '#26384A', '#80C7FF', '#E6C98A'] },
  publications: { artworks: [NON_COMIC_ARTWORKS.polyhedra, NON_COMIC_ARTWORKS.architecture, NON_COMIC_ARTWORKS.lantern], motifs: ['arts-rotunda', 'tech-neural', 'history-arch', 'science-lightcone', 'tech-bridge'], palette: ['#1C1E26', '#353A4A', '#E6C98A', '#FAF6EC'] },
};

const TOPIC_ANGLE_LABELS = [
  'Core Mechanism',
  'Empirical Evidence',
  'Visual Proof',
  'Historical Context',
  'Structural Model',
  'Comparative Case',
  'Boundary Condition',
  'Applied Synthesis',
  'Scale Invariance',
  'Counterexample Stress-Test',
  'Primary Source Lens',
  'System Feedback Loop',
  'Geometric Interpretation',
];

const COMIC_PAGE_ANGLES = [
  'Opening Establishing Frame',
  'Tight Character Close-Up',
  'Counter-Angle Reaction',
  'Tactical Escalation',
  'Shadow & Echo Cut',
  'Turning Point Clash',
  'Silent Tension Beat',
  'Flashback Parallel',
  'High-Stakes Standoff',
  'Diagonal Action Surge',
  'Aftermath & Resolve',
];

const COMIC_NARRATIVE_BEATS = [
  'an unspoken promise sharpens beneath the surface',
  'the balance of the confrontation shifts in a heartbeat',
  'a hidden clue reframes every earlier alliance',
  'footsteps echo across the dividing line between rivals',
  'training and instinct collide when hesitation means defeat',
  'quiet resolve outlasts the loudest boast in the arena',
  'every scar carries the memory of who stood beside them',
  'a split-second feint exposes the flaw in an airtight defense',
  'old vows collide with new realities across the horizon',
  'unexpected teamwork bridges a gap neither could cross alone',
  'silence falls right before the decisive strike lands',
  'a hard-won truth turns yesterday’s enemy into an unlikely witness',
  'courage holds steady even when the odds tilt steeply upward',
];

const COMIC_SFX_BANK = [
  'WHOOSH!',
  'CLANG!',
  'SNAP!',
  'THOOM!',
  'FLASH!',
  'CRACK!',
  'SWISH!',
  'RUMBLE!',
  'SHING!',
  'ZAP!',
  'THUD!',
  'GASP!',
  'ROAR!',
  'STEP!',
  'DASH!',
  'ECHO!',
  'GLINT!',
];

export function getBookStoryProfile(title: string, author: string, rackId: string): BookStoryProfile | null {
  const key = title.trim().toLowerCase();
  if (CURATED_STORY_PROFILES[key]) {
    return CURATED_STORY_PROFILES[key];
  }
  if (key.includes('brief history of time')) return BRIEF_HISTORY_PROFILE;
  if (key === 'dune') return DUNE_PROFILE;
  if (key.includes('hobbit')) return HOBBIT_PROFILE;
  if (rackId === 'comics') {
    return buildSmartComicProfile(title, author);
  }
  return null;
}

export function getStoryBeatForPage(
  title: string,
  author: string,
  rackId: string,
  chapterNumber: number,
  chapterTitle: string,
  chapterSubtitle: string,
  pageNum: number,
  chapterStartPage?: number
): { coverArtwork: string; worldTag: string; beat: StoryPageBeat } {
  const titleHash = title.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const profile = getBookStoryProfile(title, author, rackId);

  if (profile) {
    const chIdx = Math.max(0, Math.min(profile.chapters.length - 1, chapterNumber - 1));
    const ch = profile.chapters[chIdx];
    const allBeats = profile.chapters.flatMap((c) => c.beats);
    const chStartIndex = profile.chapters
      .slice(0, chIdx)
      .reduce((acc, item) => acc + item.beats.length, 0);

    const intraChapterOffset =
      chapterStartPage !== undefined
        ? Math.max(0, pageNum - chapterStartPage)
        : Math.max(0, pageNum - 2);
    const linearIndex = chStartIndex + intraChapterOffset;
    const chosenIndex = pageNum <= 1 ? 0 : linearIndex % allBeats.length;
    const cycleCount = pageNum <= 1 ? 0 : Math.floor(linearIndex / allBeats.length);
    const chosenBeat = pageNum <= 1 ? profile.chapters[0].beats[0] : allBeats[chosenIndex] || ch.beats[0];

    // Pick companion and motif using co-prime stride so Panel 1 & Panel 2 pairs vary uniquely per page
    const altStride = 1 + ((pageNum * 3 + cycleCount) % Math.max(1, allBeats.length - 1));
    let companionBeat = allBeats[(chosenIndex + altStride) % allBeats.length] || ch.beats[0];
    for (let step = 0; step < allBeats.length; step++) {
      const candidate = allBeats[(chosenIndex + altStride + step) % allBeats.length];
      if (candidate && candidate.motif !== chosenBeat.motif) {
        companionBeat = candidate;
        break;
      }
    }

    const secondaryPool = profile.secondaryArtworks ?? [];
    const milestonePages = [3, 6, 9, 13, 17, 23, 29, 37, 45, 55, 67, 79, 93, 109, 127, 145];
    const milestoneSlot = milestonePages.indexOf(pageNum);

    let artworkSrc: string | undefined;
    if (pageNum <= 1) {
      artworkSrc = profile.coverArtwork;
    } else if (chosenBeat.artworkSrc && cycleCount === 0) {
      artworkSrc = chosenBeat.artworkSrc;
    } else if (milestoneSlot >= 0 && secondaryPool.length > 0) {
      artworkSrc = secondaryPool[(milestoneSlot + cycleCount) % secondaryPool.length];
    }

    const cleanChName = chapterTitle.replace(/^(Ch\.|Act|Issue|File|Dream|Voyage|Part|Chronicle)\s*\d+:\s*/i, '');
    const angleLabel = COMIC_PAGE_ANGLES[(pageNum * 5 + cycleCount * 3 + titleHash) % COMIC_PAGE_ANGLES.length];
    const narrativePulse =
      COMIC_NARRATIVE_BEATS[(pageNum * 7 + chIdx * 3 + cycleCount * 5) % COMIC_NARRATIVE_BEATS.length];
    const dynamicSfx =
      cycleCount === 0 && intraChapterOffset < ch.beats.length
        ? chosenBeat.sfx
        : COMIC_SFX_BANK[(pageNum * 11 + chIdx + titleHash) % COMIC_SFX_BANK.length];

    const isExtendedBeat = pageNum > 2 && (cycleCount > 0 || intraChapterOffset >= ch.beats.length);

    // Rotate unique motifs across the profile's beat pool on extended cycles
    const uniqueMotifs = Array.from(new Set(allBeats.map((b) => b.motif)));
    const activeMotif: StoryMotif =
      cycleCount > 0 && uniqueMotifs.length > 1
        ? uniqueMotifs[(chosenIndex + cycleCount * 3) % uniqueMotifs.length]
        : chosenBeat.motif;

    const replyMotif: StoryMotif =
      uniqueMotifs.length > 1
        ? uniqueMotifs[(uniqueMotifs.indexOf(activeMotif) + 1 + (pageNum % (uniqueMotifs.length - 1))) % uniqueMotifs.length]
        : chosenBeat.replyMotif || companionBeat.motif;

    const resolvedTitle = isExtendedBeat
      ? `${cleanChName}: ${angleLabel} #${intraChapterOffset + 1}`
      : chosenBeat.sceneTitle;

    const resolvedCaption = isExtendedBeat
      ? `${cleanChName} (p.${pageNum}): ${narrativePulse} — ${ch.takeaway}`
      : chosenBeat.caption;

    const resolvedDialogue = isExtendedBeat
      ? `“${chosenBeat.sceneTitle} · Frame ${pageNum}: ${ch.takeaway}”`
      : chosenBeat.dialogue;

    const replyDialogue = isExtendedBeat
      ? `“${companionBeat.sceneTitle} Echo (p.${pageNum}): ${companionBeat.dialogue.replace(/^“|”$/g, '')}”`
      : chosenBeat.replyDialogue ||
        (companionBeat.dialogue !== chosenBeat.dialogue
          ? companionBeat.dialogue
          : `“Narrator (p.${pageNum}): ${ch.takeaway}”`);

    return {
      coverArtwork: profile.coverArtwork,
      worldTag: profile.worldTag,
      beat: {
        ...chosenBeat,
        motif: activeMotif,
        sceneTitle: resolvedTitle,
        caption: resolvedCaption,
        dialogue: resolvedDialogue,
        replyMotif,
        artworkSrc,
        replyDialogue,
        sfx: dynamicSfx,
      },
    };
  }

  // Non-comic books without custom hand-authored arcs get co-prime unique per-page artworks, motifs, and angles
  const cfg = NON_COMIC_CONFIG[rackId] || NON_COMIC_CONFIG.science;
  const motif = cfg.motifs[(titleHash + chapterNumber * 3 + pageNum * 5) % cfg.motifs.length];
  const replyMotif = cfg.motifs[(titleHash + chapterNumber * 5 + pageNum * 7 + 1) % cfg.motifs.length];
  const pageArtwork = cfg.artworks[(titleHash + pageNum + chapterNumber) % cfg.artworks.length];
  const angle = TOPIC_ANGLE_LABELS[(pageNum * 5 + chapterNumber * 3 + titleHash) % TOPIC_ANGLE_LABELS.length];
  const cleanChapter = chapterTitle.replace(/^Ch\.\s*\d+:\s*/i, '');

  return {
    coverArtwork: cfg.artworks[titleHash % cfg.artworks.length],
    worldTag: `${title} · ${author}`,
    beat: {
      motif,
      replyMotif,
      sceneTitle: `${cleanChapter} · ${angle} (§${chapterNumber}.${pageNum})`,
      caption: `${angle} across ${cleanChapter.toLowerCase()} — ${chapterSubtitle.toLowerCase()} in ${title}.`,
      dialogue: `“${title} (§${chapterNumber}.${pageNum}): Tracing ${angle.toLowerCase()} inside ${cleanChapter}.”`,
      replyDialogue: `“Archive Reference: ${chapterTitle} — Folio ${pageNum}.”`,
      artworkSrc: pageArtwork,
      sfx: angle.toUpperCase(),
      palette: cfg.palette,
    },
  };
}
