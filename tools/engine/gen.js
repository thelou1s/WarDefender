// Extract the game's live tables into tools/engine/data.js for the engine page.
// Node-only; run: node tools/engine/gen.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const read = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');

function block(src, start) {
  const i = src.indexOf(start); if (i < 0) throw new Error('missing ' + start);
  let j = -1, oc = '', cc = '';
  for (let k = i; k < src.length; k++) { const c = src[k]; if (c === '{' || c === '[') { j = k; oc = c; cc = c === '{' ? '}' : ']'; break; } }
  let d = 0;
  for (let k = j; k < src.length; k++) {
    const c = src[k];
    if (c === oc) d++;
    else if (c === cc) { d--; if (!d) return src.slice(j, k + 1); }
  }
  throw new Error('unbalanced ' + start);
}
const evalLit = (txt, name) => (new Function('return (' + txt + ')'))();
const hex = v => '#' + ('000000' + (v >>> 0).toString(16)).slice(-6);

const towers = evalLit(block(read('60-towers.js'), 'const TOWER ='), 'TOWER');
const mons = evalLit(block(read('61-monsters.js'), 'const MON ='), 'MON');
const biomesSrc = read('29-biome.js');
const biomesArr = evalLit(block(biomesSrc, 'const BIOMES ='), 'BIOMES');
const roster = evalLit(block(read('62-game.js'), 'const ROSTER ='), 'ROSTER');

// Runtime options (src/04-opts.js): the zoom ladder and the shipped defaults
const optsSrc = read('04-opts.js');
const zoomSteps = evalLit(block(optsSrc, 'const ZOOM_STEPS ='), 'ZOOM_STEPS');
const optsDefaults = evalLit(block(optsSrc, 'const OPTS_DEFAULTS ='), 'OPTS_DEFAULTS');
const version = (read('00-util.js').match(/const VERSION = '([^']+)'/) || [])[1] || '';

// Audio: the DEF table maps a name to [fn, cooldown, ?, capClass, tail, gain]
const audioSrc = read('80-audio.js');
const audio = [];
for (const m of audioSrc.matchAll(/^\s{4}([a-zA-Z]+): \[S\.([a-zA-Z]+), ([\d.]+), ([\d.]+), (\d), ([\d.]+), ([\d.]+)\],$/gm)) {
  audio.push({ id: m[1], cooldown: +m[3], cap: +m[5], tail: +m[6], gain: +m[7] });
}

const data = {
  generated: new Date().toISOString().slice(0, 10),
  build: 'HEAD',
  towers: Object.fromEntries(Object.entries(towers).map(([k, v]) => [k, {
    id: k, name: v.name, short: v.short, cost: v.cost, range: v.range, dmg: v.dmg, rate: v.rate,
    n: v.n || null, hp: v.hp || null, splash: v.splash || null, jumps: v.jumps || null,
    slow: v.slow || null, slowT: v.slowT || null, minRange: v.minRange || null,
    air: !!v.air, ground: !!v.ground, desc: v.desc || [],
  }])),
  monsters: Object.fromEntries(Object.entries(mons).map(([k, v]) => [k, {
    id: k, name: v.name, tip: v.tip || '', hp: v.hp, spd: v.spd, rad: v.rad, mass: v.mass,
    bounty: v.bounty, lives: v.lives, dmg: v.dmg, atkT: v.atkT, scale: v.scale,
    boss: !!v.boss, fly: !!v.fly, armor: v.armor || 0, cat: v.cat || 'elite',
  }])),
  biomes: biomesArr.map(b => ({
    key: b.key, name: b.name, boss: b.boss, mobs: b.mobs, early: b.early,
    palette: Object.fromEntries(Object.entries(b.col || {}).map(([k, v]) => [k, hex(v)])),
    strata: (b.strata || []).map(hex),
    relief: b.relief || null, puddles: b.puddles, ponds: b.ponds,
    trees: (b.trees || []).map(t => t.join(',')), rocks: b.rocks, tufts: b.tufts, webs: b.webs || 0,
    wind: b.wind, sway: b.sway,
  })),
  roster,
  audio,
  zoomSteps,
  optsDefaults,
  version,
  economy: {
    startGold: 25, startLives: 20, waveBaseBudget: 34, waveBudgetStep: 25,
    hpPerWave: .13, hpPerLevel: .27, levelPerWaves: 5, pressClear: 1.17, pressWin: .8,
    goldWaveBase: 24, goldWaveStep: 9, goldLevelStep: 10, waveGap: 6.5,
    buildTime: 1.2, refund: .6,
  },
};

const out = 'window.WD_DATA = ' + JSON.stringify(data, null, 1) + ';\n';
fs.writeFileSync(path.join(__dirname, 'data.js'), out);
console.log('wrote data.js:', data.audio.length, 'sounds,', Object.keys(data.towers).length, 'towers,', Object.keys(data.monsters).length, 'monsters,', data.biomes.length, 'biomes,', Object.keys(roster).length, 'roster rows');
