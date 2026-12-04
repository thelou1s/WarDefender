window.WD_DATA = {
 "generated": "2026-12-04",
 "build": "HEAD",
 "towers": {
  "archer": {
   "id": "archer",
   "name": "Archer tower",
   "short": "Archers",
   "cost": [
    70,
    90,
    140
   ],
   "range": [
    6.2,
    6.8,
    7.4
   ],
   "dmg": [
    9,
    11,
    14
   ],
   "rate": [
    0.85,
    0.78,
    0.7
   ],
   "n": [
    1,
    2,
    3
   ],
   "hp": null,
   "splash": null,
   "jumps": null,
   "slow": null,
   "slowT": null,
   "minRange": null,
   "air": true,
   "ground": true,
   "desc": [
    "Fast flaming arrows.",
    "Can hit flyers."
   ]
  },
  "bombard": {
   "id": "bombard",
   "name": "Bombard",
   "short": "Bombard",
   "cost": [
    120,
    130,
    190
   ],
   "range": [
    7.4,
    8,
    8.6
   ],
   "dmg": [
    36,
    60,
    98
   ],
   "rate": [
    2.9,
    2.7,
    2.5
   ],
   "n": null,
   "hp": null,
   "splash": [
    1.55,
    1.8,
    2.1
   ],
   "jumps": null,
   "slow": null,
   "slowT": null,
   "minRange": 2.3,
   "air": false,
   "ground": true,
   "desc": [
    "Slow shells that burst.",
    "Ground targets only."
   ]
  },
  "spire": {
   "id": "spire",
   "name": "Storm spire",
   "short": "Spire",
   "cost": [
    110,
    120,
    180
   ],
   "range": [
    5.5,
    6,
    6.5
   ],
   "dmg": [
    17,
    25,
    35
   ],
   "rate": [
    2.3,
    2.1,
    1.9
   ],
   "n": null,
   "hp": null,
   "splash": null,
   "jumps": [
    3,
    4,
    6
   ],
   "slow": [
    0.36,
    0.42,
    0.48
   ],
   "slowT": [
    1.3,
    1.5,
    1.7
   ],
   "minRange": null,
   "air": true,
   "ground": true,
   "desc": [
    "Chain lightning that slows.",
    "Can hit flyers."
   ]
  },
  "guard": {
   "id": "guard",
   "name": "Guard post",
   "short": "Guards",
   "cost": [
    80,
    90,
    150
   ],
   "range": [
    3.4,
    3.7,
    4
   ],
   "dmg": [
    7,
    10,
    15
   ],
   "rate": [
    7,
    6,
    5
   ],
   "n": [
    2,
    3,
    3
   ],
   "hp": [
    62,
    90,
    135
   ],
   "splash": null,
   "jumps": null,
   "slow": null,
   "slowT": null,
   "minRange": null,
   "air": false,
   "ground": true,
   "desc": [
    "Footmen who block",
    "and duel on the road."
   ]
  }
 },
 "monsters": {
  "skel": {
   "id": "skel",
   "name": "Skeleton",
   "tip": "",
   "hp": 34,
   "spd": 1.35,
   "rad": 0.27,
   "mass": 1,
   "bounty": 6,
   "lives": 1,
   "dmg": 6,
   "atkT": 0.95,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "rat": {
   "id": "rat",
   "name": "Giant rat",
   "tip": "Fast and frail. Comes in packs.",
   "hp": 13,
   "spd": 2.65,
   "rad": 0.2,
   "mass": 0.45,
   "bounty": 3,
   "lives": 1,
   "dmg": 3,
   "atkT": 0.6,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "swarm"
  },
  "slime": {
   "id": "slime",
   "name": "Slime",
   "tip": "Splits in two when it dies.",
   "hp": 95,
   "spd": 0.82,
   "rad": 0.42,
   "mass": 2.2,
   "bounty": 9,
   "lives": 1,
   "dmg": 8,
   "atkT": 1.2,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "slimelet": {
   "id": "slimelet",
   "name": "Slimelet",
   "tip": "",
   "hp": 30,
   "spd": 1.2,
   "rad": 0.26,
   "mass": 0.9,
   "bounty": 3,
   "lives": 1,
   "dmg": 4,
   "atkT": 1,
   "scale": 0.58,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "swarm"
  },
  "knight": {
   "id": "knight",
   "name": "Skeleton knight",
   "tip": "Its armor turns most arrows.",
   "hp": 118,
   "spd": 1,
   "rad": 0.3,
   "mass": 2.2,
   "bounty": 15,
   "lives": 1,
   "dmg": 11,
   "atkT": 1.05,
   "scale": 1.08,
   "boss": false,
   "fly": false,
   "armor": 0.35,
   "cat": "armor"
  },
  "bat": {
   "id": "bat",
   "name": "Bat",
   "tip": "Flies over the road. Only archers and spires reach it.",
   "hp": 20,
   "spd": 2.3,
   "rad": 0.22,
   "mass": 0.3,
   "bounty": 6,
   "lives": 1,
   "dmg": 0,
   "atkT": 1,
   "scale": 1.25,
   "boss": false,
   "fly": true,
   "armor": 0,
   "cat": "air"
  },
  "ghoul": {
   "id": "ghoul",
   "name": "Ghoul",
   "tip": "Runs faster the more it is hurt.",
   "hp": 40,
   "spd": 1.85,
   "rad": 0.27,
   "mass": 0.9,
   "bounty": 7,
   "lives": 1,
   "dmg": 9,
   "atkT": 0.7,
   "scale": 0.62,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "spider": {
   "id": "spider",
   "name": "Cave spider",
   "tip": "Slips past your footmen.",
   "hp": 20,
   "spd": 2.25,
   "rad": 0.24,
   "mass": 0.4,
   "bounty": 3,
   "lives": 1,
   "dmg": 4,
   "atkT": 0.6,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "swarm"
  },
  "scarab": {
   "id": "scarab",
   "name": "Scarab",
   "tip": "",
   "hp": 9,
   "spd": 2.5,
   "rad": 0.15,
   "mass": 0.2,
   "bounty": 1,
   "lives": 1,
   "dmg": 2,
   "atkT": 0.6,
   "scale": 0.5,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "swarm"
  },
  "wolf": {
   "id": "wolf",
   "name": "Dire wolf",
   "tip": "Fast, and it bites hard.",
   "hp": 38,
   "spd": 2.7,
   "rad": 0.3,
   "mass": 0.9,
   "bounty": 7,
   "lives": 1,
   "dmg": 12,
   "atkT": 0.7,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "swarm"
  },
  "bomber": {
   "id": "bomber",
   "name": "Sapper",
   "tip": "Its powder keg blows up friend and foe.",
   "hp": 38,
   "spd": 1.55,
   "rad": 0.27,
   "mass": 1,
   "bounty": 8,
   "lives": 2,
   "dmg": 0,
   "atkT": 1,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "wraith": {
   "id": "wraith",
   "name": "Wraith",
   "tip": "Arrows and swords miss while it fades.",
   "hp": 58,
   "spd": 1.3,
   "rad": 0.28,
   "mass": 1,
   "bounty": 11,
   "lives": 1,
   "dmg": 0,
   "atkT": 1,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "toad": {
   "id": "toad",
   "name": "Bog toad",
   "tip": "Covers ground in long hops.",
   "hp": 78,
   "spd": 1,
   "rad": 0.38,
   "mass": 1.8,
   "bounty": 9,
   "lives": 1,
   "dmg": 9,
   "atkT": 1,
   "scale": 1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "wisp": {
   "id": "wisp",
   "name": "Wisp",
   "tip": "A fast flyer. Easy to kill, hard to catch.",
   "hp": 10,
   "spd": 3,
   "rad": 0.14,
   "mass": 0.1,
   "bounty": 2,
   "lives": 1,
   "dmg": 0,
   "atkT": 1,
   "scale": 1,
   "boss": false,
   "fly": true,
   "armor": 0,
   "cat": "air"
  },
  "drummer": {
   "id": "drummer",
   "name": "War drummer",
   "tip": "Speeds up everything near it.",
   "hp": 92,
   "spd": 1.15,
   "rad": 0.3,
   "mass": 1.6,
   "bounty": 14,
   "lives": 1,
   "dmg": 6,
   "atkT": 1,
   "scale": 1.05,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "gargoyle": {
   "id": "gargoyle",
   "name": "Gargoyle",
   "tip": "A flyer that shrugs off arrows.",
   "hp": 90,
   "spd": 1.6,
   "rad": 0.32,
   "mass": 1.2,
   "bounty": 13,
   "lives": 1,
   "dmg": 0,
   "atkT": 1,
   "scale": 1.15,
   "boss": false,
   "fly": true,
   "armor": 0.5,
   "cat": "air"
  },
  "necro": {
   "id": "necro",
   "name": "Necromancer",
   "tip": "Raises skeletons as it walks.",
   "hp": 105,
   "spd": 0.85,
   "rad": 0.3,
   "mass": 1.6,
   "bounty": 18,
   "lives": 1,
   "dmg": 5,
   "atkT": 1.2,
   "scale": 1.08,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "mummy": {
   "id": "mummy",
   "name": "Mummy",
   "tip": "Bursts into scarabs when it falls.",
   "hp": 135,
   "spd": 0.9,
   "rad": 0.3,
   "mass": 2,
   "bounty": 14,
   "lives": 1,
   "dmg": 12,
   "atkT": 1.1,
   "scale": 1.1,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "brute": {
   "id": "brute",
   "name": "Troll",
   "tip": "Heals unless you keep hitting it.",
   "hp": 360,
   "spd": 0.82,
   "rad": 0.5,
   "mass": 8,
   "bounty": 30,
   "lives": 2,
   "dmg": 24,
   "atkT": 1.4,
   "scale": 1.5,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  },
  "golem": {
   "id": "golem",
   "name": "Golem",
   "tip": "Shrugs off arrows and is hard to slow.",
   "hp": 470,
   "spd": 0.62,
   "rad": 0.5,
   "mass": 9,
   "bounty": 34,
   "lives": 2,
   "dmg": 26,
   "atkT": 1.5,
   "scale": 1.5,
   "boss": false,
   "fly": false,
   "armor": 0.35,
   "cat": "armor"
  },
  "brood": {
   "id": "brood",
   "name": "Brood mother",
   "tip": "Bursts into spiders when it falls.",
   "hp": 230,
   "spd": 0.92,
   "rad": 0.55,
   "mass": 5,
   "bounty": 24,
   "lives": 2,
   "dmg": 14,
   "atkT": 1,
   "scale": 2.3,
   "boss": false,
   "fly": false,
   "armor": 0,
   "cat": "elite"
  },
  "giant": {
   "id": "giant",
   "name": "Bone Giant",
   "tip": "Slow and enormous. Hit it with everything.",
   "hp": 1250,
   "spd": 0.88,
   "rad": 0.92,
   "mass": 40,
   "bounty": 200,
   "lives": 5,
   "dmg": 46,
   "atkT": 1.7,
   "scale": 2.7,
   "boss": true,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  },
  "ogre": {
   "id": "ogre",
   "name": "Ogre",
   "tip": "Smashes footmen aside.",
   "hp": 1400,
   "spd": 0.8,
   "rad": 1,
   "mass": 46,
   "bounty": 200,
   "lives": 5,
   "dmg": 52,
   "atkT": 1.8,
   "scale": 2.6,
   "boss": true,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  },
  "jotun": {
   "id": "jotun",
   "name": "Frost Jotun",
   "tip": "Its stomp freezes nearby towers.",
   "hp": 1150,
   "spd": 0.8,
   "rad": 1,
   "mass": 46,
   "bounty": 200,
   "lives": 5,
   "dmg": 52,
   "atkT": 1.8,
   "scale": 2.75,
   "boss": true,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  },
  "queen": {
   "id": "queen",
   "name": "Brood Queen",
   "tip": "Keeps hatching spiders.",
   "hp": 1150,
   "spd": 0.85,
   "rad": 1.1,
   "mass": 40,
   "bounty": 200,
   "lives": 5,
   "dmg": 40,
   "atkT": 1.5,
   "scale": 4.2,
   "boss": true,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  },
  "colossus": {
   "id": "colossus",
   "name": "Magma Colossus",
   "tip": "Speeds up when it is nearly dead.",
   "hp": 1250,
   "spd": 0.7,
   "rad": 1.05,
   "mass": 60,
   "bounty": 200,
   "lives": 5,
   "dmg": 60,
   "atkT": 2,
   "scale": 3,
   "boss": true,
   "fly": false,
   "armor": 0.85,
   "cat": "armor"
  },
  "king": {
   "id": "king",
   "name": "The Buried King",
   "tip": "Summons mummies to walk with him.",
   "hp": 1250,
   "spd": 0.86,
   "rad": 0.92,
   "mass": 40,
   "bounty": 200,
   "lives": 5,
   "dmg": 46,
   "atkT": 1.7,
   "scale": 2.7,
   "boss": true,
   "fly": false,
   "armor": 0,
   "cat": "armor"
  }
 },
 "biomes": [
  {
   "key": "ashen",
   "name": "Ashen Pass",
   "boss": [
    "giant",
    "ogre"
   ],
   "mobs": {
    "ghoul": 1.6,
    "wraith": 1.6,
    "necro": 1.5
   },
   "early": {
    "wraith": 3,
    "necro": 5
   },
   "palette": {},
   "strata": [
    "#8f8474",
    "#3c3f4c",
    "#66564a",
    "#767a86",
    "#70503f",
    "#4c4f5c",
    "#9a8e7c",
    "#55483e"
   ],
   "relief": [
    1.7,
    0.5,
    1,
    0
   ],
   "puddles": 11,
   "ponds": 1,
   "trees": [
    "tree,13,2.6,4.6"
   ],
   "rocks": 70,
   "tufts": 320,
   "webs": 4,
   "wind": 1,
   "sway": 1
  },
  {
   "key": "frost",
   "name": "Frostfall",
   "boss": [
    "jotun"
   ],
   "mobs": {
    "wolf": 2.4,
    "golem": 1.8,
    "wraith": 1.3,
    "toad": 0,
    "wisp": 0.5,
    "slime": 0.6
   },
   "early": {
    "wolf": 2,
    "golem": 6
   },
   "palette": {
    "stone": "#6f7b90",
    "stoneD": "#454e60",
    "stoneL": "#9aa7b8",
    "earth": "#4b4a50",
    "earthD": "#2f3038",
    "grass": "#5a6068",
    "grassD": "#40454e",
    "moss": "#55606a",
    "road": "#7a808c",
    "roadD": "#555a66",
    "mud": "#3a3e48",
    "bark": "#2e2a2a",
    "tuftA": "#6f7a80",
    "tuftB": "#a9b4bc",
    "leaf": "#1d382f",
    "leafL": "#2c4f42"
   },
   "strata": [
    "#7d8aa0",
    "#3a4254",
    "#5d6678",
    "#9fb4c8",
    "#4b5468",
    "#6a7890",
    "#b8cadb",
    "#475062"
   ],
   "relief": [
    1.5,
    0.4,
    1.15,
    0
   ],
   "puddles": 8,
   "ponds": 2,
   "trees": [
    "pine,17,2.8,5.4",
    "tree,4,2.6,4.2"
   ],
   "rocks": 52,
   "tufts": 110,
   "webs": 0,
   "wind": 1.25,
   "sway": 0.8
  },
  {
   "key": "fen",
   "name": "Mirefen",
   "boss": [
    "queen"
   ],
   "mobs": {
    "toad": 3.5,
    "wisp": 2.4,
    "spider": 2,
    "brood": 2,
    "slime": 1.6,
    "mummy": 0,
    "bomber": 0.5
   },
   "early": {
    "toad": 2,
    "wisp": 3,
    "brood": 6
   },
   "palette": {
    "stone": "#5c6858",
    "stoneD": "#384234",
    "stoneL": "#84907a",
    "earth": "#3b3a28",
    "earthD": "#24261a",
    "grass": "#40582c",
    "grassD": "#2c3e22",
    "moss": "#4c682e",
    "road": "#6c6a56",
    "roadD": "#48483a",
    "mud": "#2a281c",
    "bark": "#2c2820",
    "tuftA": "#486a30",
    "tuftB": "#7a8a40",
    "leaf": "#2a4626",
    "leafL": "#4c6c34"
   },
   "strata": [
    "#5a5a40",
    "#2c3226",
    "#4a4030",
    "#66705a",
    "#3a3020",
    "#44503a",
    "#777a5c",
    "#33382a"
   ],
   "relief": [
    1,
    0.3,
    0.7,
    0
   ],
   "puddles": 15,
   "ponds": 4,
   "trees": [
    "willow,9,3,4.6",
    "tree,5,2.6,4.4"
   ],
   "rocks": 42,
   "tufts": 420,
   "webs": 3,
   "wind": 0.7,
   "sway": 0.6
  },
  {
   "key": "ember",
   "name": "Emberscar",
   "boss": [
    "colossus"
   ],
   "mobs": {
    "bomber": 2.4,
    "gargoyle": 2,
    "golem": 1.8,
    "toad": 0,
    "slime": 0.5,
    "wisp": 1.4
   },
   "early": {
    "bomber": 2,
    "gargoyle": 4,
    "golem": 6
   },
   "palette": {
    "stone": "#403c42",
    "stoneD": "#242228",
    "stoneL": "#5e5a62",
    "earth": "#2e2728",
    "earthD": "#1c1819",
    "grass": "#3a2f2c",
    "grassD": "#261e1c",
    "moss": "#3a3230",
    "road": "#5e5652",
    "roadD": "#3c3634",
    "mud": "#1e1716",
    "bark": "#15110f",
    "tuftA": "#3a2c24",
    "tuftB": "#6a4a30"
   },
   "strata": [
    "#3a363c",
    "#1c1a20",
    "#5a2a22",
    "#2a262c",
    "#6e3a24",
    "#242026",
    "#4a4650",
    "#301a18"
   ],
   "relief": [
    1.9,
    0.7,
    1.1,
    0
   ],
   "puddles": 0,
   "ponds": 2,
   "trees": [
    "charred,11,2.6,4.4"
   ],
   "rocks": 80,
   "tufts": 40,
   "webs": 0,
   "wind": 0.9,
   "sway": 0.7
  },
  {
   "key": "dunes",
   "name": "Duskmesa",
   "boss": [
    "king"
   ],
   "mobs": {
    "mummy": 3,
    "scarab": 2.4,
    "spider": 0.6,
    "bomber": 1.3,
    "ghoul": 1.3,
    "toad": 0,
    "slime": 0.4
   },
   "early": {
    "mummy": 4,
    "scarab": 2
   },
   "palette": {
    "stone": "#b08e6c",
    "stoneD": "#7a5c48",
    "stoneL": "#d4b48c",
    "earth": "#a88c66",
    "earthD": "#7c6448",
    "grass": "#bca27a",
    "grassD": "#927856",
    "moss": "#7a7444",
    "road": "#a89478",
    "roadD": "#786652",
    "mud": "#64503a",
    "bark": "#4c3a28",
    "tuftA": "#8a8048",
    "tuftB": "#c0a860",
    "leaf": "#38582e",
    "leafL": "#66863e"
   },
   "strata": [
    "#b8845c",
    "#8e5a40",
    "#d6b080",
    "#744a38",
    "#c89866",
    "#9c6a4c",
    "#e4cca0",
    "#805640"
   ],
   "relief": [
    1.4,
    0.25,
    0.8,
    0.55
   ],
   "puddles": 0,
   "ponds": 2,
   "trees": [
    "palm,9,3,4.6",
    "tree,2,2.4,3.4"
   ],
   "rocks": 44,
   "tufts": 150,
   "webs": 0,
   "wind": 1.2,
   "sway": 1.3
  }
 ],
 "roster": {
  "skel": [
   4,
   3,
   6,
   0.5,
   1,
   5
  ],
  "rat": [
   1.7,
   5,
   9,
   0.2,
   2,
   3
  ],
  "bat": [
   4.2,
   3,
   5,
   0.35,
   2,
   1.3
  ],
  "ghoul": [
   5.5,
   2,
   4,
   0.4,
   2,
   2
  ],
  "slime": [
   9.5,
   1,
   3,
   0.9,
   3,
   2
  ],
  "spider": [
   3,
   3,
   6,
   0.25,
   3,
   2
  ],
  "scarab": [
   1.9,
   5,
   8,
   0.18,
   2,
   0
  ],
  "knight": [
   12.5,
   1,
   3,
   0.5,
   4,
   2
  ],
  "wolf": [
   5.5,
   2,
   4,
   0.35,
   4,
   1.6
  ],
  "bomber": [
   6,
   1,
   2,
   0.8,
   4,
   1.2
  ],
  "wraith": [
   9,
   1,
   3,
   0.7,
   5,
   1.4
  ],
  "toad": [
   8,
   1,
   3,
   0.7,
   5,
   0.7
  ],
  "wisp": [
   2.6,
   4,
   7,
   0.22,
   5,
   0.8
  ],
  "drummer": [
   13,
   1,
   1,
   1,
   6,
   0.9
  ],
  "gargoyle": [
   11,
   1,
   3,
   0.6,
   6,
   0.9
  ],
  "necro": [
   18,
   1,
   1,
   1.2,
   7,
   0.9
  ],
  "mummy": [
   15,
   1,
   2,
   0.9,
   7,
   0.9
  ],
  "brute": [
   32,
   1,
   1,
   2,
   8,
   0.7
  ],
  "golem": [
   40,
   1,
   1,
   2,
   8,
   0.7
  ],
  "brood": [
   30,
   1,
   1,
   2,
   9,
   0.6
  ]
 },
 "audio": [
  {
   "id": "bow",
   "cooldown": 0.05,
   "cap": 1,
   "tail": 0.3,
   "gain": 0.55
  },
  {
   "id": "arrowHit",
   "cooldown": 0.045,
   "cap": 0,
   "tail": 0.15,
   "gain": 0.5
  },
  {
   "id": "cannon",
   "cooldown": 0.09,
   "cap": 2,
   "tail": 1.6,
   "gain": 0.9
  },
  {
   "id": "explode",
   "cooldown": 0.08,
   "cap": 2,
   "tail": 1.5,
   "gain": 0.85
  },
  {
   "id": "charge",
   "cooldown": 0.12,
   "cap": 0,
   "tail": 0.6,
   "gain": 0.6
  },
  {
   "id": "zap",
   "cooldown": 0.09,
   "cap": 1,
   "tail": 1.1,
   "gain": 0.7
  },
  {
   "id": "clash",
   "cooldown": 0.06,
   "cap": 1,
   "tail": 0.4,
   "gain": 0.55
  },
  {
   "id": "slash",
   "cooldown": 0.06,
   "cap": 1,
   "tail": 0.2,
   "gain": 0.55
  },
  {
   "id": "ratSqueal",
   "cooldown": 0.09,
   "cap": 0,
   "tail": 0.3,
   "gain": 0.5
  },
  {
   "id": "boneRattle",
   "cooldown": 0.07,
   "cap": 1,
   "tail": 0.45,
   "gain": 0.6
  },
  {
   "id": "squelch",
   "cooldown": 0.08,
   "cap": 1,
   "tail": 0.45,
   "gain": 0.6
  },
  {
   "id": "batScreech",
   "cooldown": 0.09,
   "cap": 0,
   "tail": 0.2,
   "gain": 0.5
  },
  {
   "id": "roar",
   "cooldown": 0.6,
   "cap": 3,
   "tail": 1.5,
   "gain": 0.85
  },
  {
   "id": "bossStep",
   "cooldown": 0.12,
   "cap": 2,
   "tail": 0.6,
   "gain": 0.9
  },
  {
   "id": "bossDie",
   "cooldown": 1,
   "cap": 3,
   "tail": 2.6,
   "gain": 0.9
  },
  {
   "id": "coin",
   "cooldown": 0.035,
   "cap": 0,
   "tail": 0.35,
   "gain": 0.5
  },
  {
   "id": "hammer",
   "cooldown": 0.05,
   "cap": 0,
   "tail": 0.12,
   "gain": 0.5
  },
  {
   "id": "buildDone",
   "cooldown": 0.12,
   "cap": 1,
   "tail": 0.8,
   "gain": 0.65
  },
  {
   "id": "sell",
   "cooldown": 0.15,
   "cap": 1,
   "tail": 0.8,
   "gain": 0.6
  },
  {
   "id": "horn",
   "cooldown": 1,
   "cap": 3,
   "tail": 2.2,
   "gain": 0.75
  },
  {
   "id": "hornBoss",
   "cooldown": 1.5,
   "cap": 3,
   "tail": 4,
   "gain": 0.8
  },
  {
   "id": "leak",
   "cooldown": 0.15,
   "cap": 2,
   "tail": 1.4,
   "gain": 0.7
  },
  {
   "id": "footmanDie",
   "cooldown": 0.09,
   "cap": 1,
   "tail": 0.5,
   "gain": 0.6
  },
  {
   "id": "uiHover",
   "cooldown": 0.04,
   "cap": 2,
   "tail": 0.06,
   "gain": 0.6
  },
  {
   "id": "uiClick",
   "cooldown": 0.04,
   "cap": 3,
   "tail": 0.1,
   "gain": 0.7
  },
  {
   "id": "uiDeny",
   "cooldown": 0.1,
   "cap": 3,
   "tail": 0.25,
   "gain": 0.7
  },
  {
   "id": "crumble",
   "cooldown": 1,
   "cap": 3,
   "tail": 3.4,
   "gain": 0.9
  },
  {
   "id": "rise",
   "cooldown": 1,
   "cap": 3,
   "tail": 3.5,
   "gain": 0.85
  },
  {
   "id": "beaconOut",
   "cooldown": 1.5,
   "cap": 3,
   "tail": 3.6,
   "gain": 0.85
  },
  {
   "id": "ignite",
   "cooldown": 0.15,
   "cap": 2,
   "tail": 1.2,
   "gain": 0.7
  },
  {
   "id": "splash",
   "cooldown": 0.09,
   "cap": 0,
   "tail": 0.5,
   "gain": 0.5
  }
 ],
 "zoomSteps": [
  0.7,
  0.85,
  1,
  1.2,
  1.45
 ],
 "optsDefaults": {
  "padRing": "always",
  "follow": "hide",
  "zoom": 1,
  "camFollow": "fixed",
  "volMusic": 0.42,
  "volAmb": 0.9,
  "volSfx": 1
 },
 "version": "0.1.11",
 "economy": {
  "startGold": 25,
  "startLives": 20,
  "waveBaseBudget": 34,
  "waveBudgetStep": 25,
  "hpPerWave": 0.13,
  "hpPerLevel": 0.27,
  "levelPerWaves": 5,
  "pressClear": 1.17,
  "pressWin": 0.8,
  "goldWaveBase": 24,
  "goldWaveStep": 9,
  "goldLevelStep": 10,
  "waveGap": 6.5,
  "buildTime": 1.2,
  "refund": 0.6
 }
};
