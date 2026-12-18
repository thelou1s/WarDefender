/* 96-studio.js — model studio: the independent models of the game, one entry each.
   Used only by tools/engine/gen-models.js (thumbs + .glb); nothing here runs in gameplay.
   window.__wdStudio.manifest()  → metadata list ({id, group, slug, zh, en, tris})
   window.__wdStudio.thumbBase64(id) / glbBase64(id) → base64 bytes
   window.__wdStudio.manGroup(id) → a standalone THREE.Group */
(() => {
  const EN = (window.WD_STRINGS && window.WD_STRINGS.strings && window.WD_STRINGS.strings['en']) || {};
  const ZH = (window.WD_STRINGS && window.WD_STRINGS.strings && window.WD_STRINGS.strings['zh-Hans']) || {};
  const st = (k, s, fb) => (s && s[k]) || fb || '';
  const stdMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: .02, side: THREE.DoubleSide });
  const unlitMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const byId = new Map();

  // ---- small geometry helpers -------------------------------------------------
  function bake(items) {
    let vc = 0, ic = 0;
    for (const it of items) {
      const g = it.geo; vc += g.attributes.position.count;
      ic += g.index ? g.index.count : g.attributes.position.count;
    }
    const P = new Float32Array(vc * 3), N = new Float32Array(vc * 3), C = new Float32Array(vc * 3), I = new Uint32Array(ic);
    const v3 = new THREE.Vector3(), nm = new THREE.Matrix3();
    let v = 0, ix = 0;
    for (const it of items) {
      const g = it.geo, pos = g.attributes.position, nrm = g.attributes.normal, col = g.attributes.color;
      const M = it.matrix, T = it.tint || [1, 1, 1];
      nm.getNormalMatrix(M);
      const neg = M.determinant() < 0;
      const base = v;
      for (let i = 0; i < pos.count; i++) {
        v3.fromBufferAttribute(pos, i).applyMatrix4(M);
        P[v * 3] = v3.x; P[v * 3 + 1] = v3.y; P[v * 3 + 2] = v3.z;
        if (nrm) { v3.fromBufferAttribute(nrm, i).applyMatrix3(nm); if (v3.lengthSq() > 0) v3.normalize(); N[v * 3] = v3.x; N[v * 3 + 1] = v3.y; N[v * 3 + 2] = v3.z; }
        if (col) { C[v * 3] = col.getX(i) * T[0]; C[v * 3 + 1] = col.getY(i) * T[1]; C[v * 3 + 2] = col.getZ(i) * T[2]; }
        else { C[v * 3] = T[0]; C[v * 3 + 1] = T[1]; C[v * 3 + 2] = T[2]; }
        v++;
      }
      if (g.index) {
        if (neg) for (let i = 0; i < g.index.count; i += 3) { I[ix++] = base + g.index.getX(i); I[ix++] = base + g.index.getX(i + 2); I[ix++] = base + g.index.getX(i + 1); }
        else for (let i = 0; i < g.index.count; i++) I[ix++] = base + g.index.getX(i);
      } else {
        if (neg) for (let i = 0; i < pos.count; i += 3) { I[ix++] = base + i; I[ix++] = base + i + 2; I[ix++] = base + i + 1; }
        else for (let i = 0; i < pos.count; i++) I[ix++] = base + i;
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(P, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    out.setAttribute('color', new THREE.BufferAttribute(C, 3));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    out.computeBoundingBox(); out.computeBoundingSphere();
    return out;
  }

  function tintGeo(geo, tint) {
    const g = geo.clone(), c = g.attributes.color;
    if (c) for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tint[0], c.getY(i) * tint[1], c.getZ(i) * tint[2]);
    return g;
  }

  function normalize(g) {
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    g.position.set(-c.x, -box.min.y, -c.z);
    const wrap = new THREE.Group(); wrap.add(g);
    wrap.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(wrap);
    g.position.x -= 0; // keep local
    return { group: wrap, box: b2 };
  }

  function meshOf(geo) { const m = new THREE.Mesh(geo, stdMat); m.castShadow = true; m.receiveShadow = true; return m; }

  function stEntity(o) {
    return Object.assign({
      x: 0, y: 0, z: 0, yaw: .32, ph: .9, mv: 0, scale: 1, flash: 0, flinch: 0, atk: -1, cast: 0, hop: .95, beat: .4,
      tint: null, lseed: 1.7, draw: 0, pitch: .08, shamble: false, heavy: false, claw: false, staff: false, hood: false, robe: false,
      drum: false, standard: false, keg: false, wraps: false, crown: false, helm: false, plate: false, shield: null,
      shieldTint: null, torch: false, bow: false, weapon: null, wScale: 1, def: {}, rad: .3, top: 1.4, hitH: .7,
    }, o);
  }

  function capture(fn) {
    const parts = [], old = RIG_CAPTURE;
    RIG_CAPTURE = (batch, mat, tint) => parts.push({ geo: batch.mesh.geometry, matrix: mat.clone(), tint: tint ? [tint[0], tint[1], tint[2]] : null });
    try { fn(); } finally { RIG_CAPTURE = old; }
    const g = new THREE.Group();
    if (!parts.length) return g;
    const geo = bake(parts);
    const mesh = meshOf(geo);
    g.add(mesh);
    return g;
  }

  // ---- builders ---------------------------------------------------------------
  function buildTower(kind, lvl) {
    const g = new THREE.Group();
    const bp = blueprint(kind, lvl), M = new Soup();
    for (const p of bp.pieces) M.merge(p.soup, { p: [0, p.y, 0], ao: [0, 1.0, .72] });
    const sm = meshOf(M.build()); g.add(sm);
    const mt = bp.mounts;
    if (kind === 'archer') {
      for (const a of mt.archers) {
        const u = capture(() => rigHuman(KIT.foot, SPEC.foot, stEntity({ scale: .82, yaw: .18, bow: true, draw: .18, pitch: .06, tint: [1, .9, .7] })));
        u.position.set(a[0], a[1], a[2]); g.add(u);
      }
    } else if (kind === 'bombard') {
      const L = mt.gunLen, r = mt.gunR, S = new Soup(), br = lvl === 2 ? COL.iron : COL.bronze;
      S.cyl(.42, .12, 0, .06, 0, COL.woodD, { n: 8, l: L_WOOD });
      for (const sg of [-1, 1]) { S.box(.09, .34, .62, sg * (r + .07), .26, 0, COL.wood, { l: L_WOOD }); S.cyl(.17, .07, sg * (r + .16), .17, -.12, COL.woodD, { n: 8, r: [0, 0, HPI], l: L_WOOD }); }
      const carriage = meshOf(S.build()); carriage.position.set(mt.gun[0], mt.gun[1], mt.gun[2]); g.add(carriage);
      const Bq = new Soup(), o = () => ({ n: 8, l: L_METAL, r: [HPI, 0, 0], rough: .42 });
      Bq.cyl(r, L, 0, 0, L / 2 - .28, br, Object.assign(o(), { rt: .8 })); Bq.cyl(r * 1.16, .12, 0, 0, L - .3, br, o()); Bq.cyl(r * .62, .03, 0, 0, L - .235, COL.black, Object.assign(o(), { jit: 0 }));
      for (const z of [-.2, L * .25, L * .55]) Bq.cyl(r * 1.1 - z * .03, .07, 0, 0, z, mulC(br, .8), o());
      Bq.sph(r * .9, 0, 0, -.3, br, { l: L_METAL, w: 6, h: 4, smooth: false, rough: .42 }); Bq.sph(r * .32, 0, 0, -.3 - r * .9, mulC(br, .8), { l: L_METAL, w: 5, h: 3, smooth: false });
      const barrel = meshOf(Bq.build()); barrel.position.set(0, .4, 0); barrel.rotation.x = -.42; carriage.add(barrel);
    } else if (kind === 'spire') {
      const mk = (sx, sy) => { const S = new Soup(); S.add(gOct(), { s: [sx, sy, sx], c: [1, 1, 1], jit: 0, cf: v => .55 + .45 * smooth(-sy, sy, v.y) + (v.x > 0 ? .12 : 0) }); return S.build(); };
      const cg = new THREE.Group(); cg.position.set(mt.crystal[0], mt.crystal[1], mt.crystal[2]);
      const core = new THREE.Mesh(tintGeo(mk(mt.crystalS, mt.crystalS * 1.9), [.3, .6, 1]), unlitMat); cg.add(core);
      for (let i = 0; i < mt.shards; i++) { const s = new THREE.Mesh(tintGeo(mk(.07, .16), [.3, .6, 1]), unlitMat); cg.add(s); }
      if (mt.rings) { const S = new Soup(); for (let k = 0; k < 7; k++) { if (k === 3) continue; const a = k / 7 * TAU; S.box(.5, .16, .2, Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0, COL.basaltL, { l: L_ROCK, r: [0, -a + HPI, 0] }); } const rg = meshOf(S.build()); rg.position.y = -1.25; cg.add(rg); }
      g.add(cg);
    } else if (kind === 'guard') {
      for (let i = 0; i < 2; i++) {
        const u = capture(() => rigHuman(KIT.foot, SPEC.foot, stEntity({ scale: .93, yaw: .22 + i * .5, ph: 1.1 + i * .8, mv: 0, torch: i === 0, shield: i === 0 ? null : KIT.item.shieldH, weapon: KIT.item.blade, wScale: 1 })));
        u.position.set(i ? .4 : -.4, 0, mt.door[2] + .3); g.add(u);
      }
    }
    return g;
  }

  function mobEntity(type) {
    const def = MON[type];
    const e = stEntity({
      type, def, scale: def.scale, tint: def.tint || null, hitH: def.hitH, rad: def.rad, top: def.top,
      yaw: .3, ph: 1.0, mv: 0, hop: .95, beat: .4, draw: 0, pitch: .08, cast: 0, lseed: 3.1,
    });
    rigMonster(e);
    return e;
  }
  const buildMob = (type) => capture(() => rigMonster(mobEntity(type)));

  const UNIT = {
    footman: () => capture(() => rigHuman(KIT.foot, SPEC.foot, stEntity({ scale: .95, yaw: .28, ph: 1.1, mv: 0, weapon: KIT.item.blade, shield: KIT.item.shieldH, wScale: 1 }))),
    footman_torch: () => capture(() => rigHuman(KIT.foot, SPEC.foot, stEntity({ scale: .95, yaw: .28, ph: 1.1, mv: 0, torch: true, weapon: KIT.item.blade, wScale: 1 }))),
    archer: () => capture(() => rigHuman(KIT.foot, SPEC.foot, stEntity({ scale: .82, yaw: .24, bow: true, draw: .2, pitch: .08, tint: [1, .9, .7] }))),
  };

  const ITEM = {
    arrow: () => meshOf(KIT.arrow.mesh.geometry),
    shell: () => meshOf(KIT.shell.mesh.geometry),
    coin: () => meshOf(KIT.coin.mesh.geometry),
    goo: () => meshOf(KIT.goo.mesh.geometry),
    rubble: () => meshOf(KIT.rubble.mesh.geometry),
    plank: () => meshOf(KIT.plank.mesh.geometry),
  };

  function buildStructure(kind) {
    const g = new THREE.Group();
    if (kind === 'keep' || kind === 'beaconTower') {
      const B = { rng: makeRng(0x4b1d), kx: 0, keepY: 0, fires: [], structs: [] };
      buildKeep(B);
      const st = B.structs.find(s => s.kind === kind);
      g.add(meshOf(st.soup.build()));
    } else if (kind === 'cave') {
      const n = 26, px = new Float32Array(n), py = new Float32Array(n);
      for (let i = 0; i < n; i++) px[i] = -15 + i * PATH_STEP;
      const B = { rng: makeRng(0xca7e), zc: 0, n, px, py, bio: { key: 'ashen' }, structs: [] };
      buildCave(B);
      g.add(meshOf(B.structs[0].soup.build()));
    } else if (kind === 'bridge') {
      const n = 100, px = new Float32Array(n), pz = new Float32Array(n), py = new Float32Array(n), tx = new Float32Array(n), tz = new Float32Array(n);
      for (let i = 0; i < n; i++) { px[i] = (i - 50) * PATH_STEP; tx[i] = 1; }
      const parts = [];
      const B = { ci0: 50, px, pz, py, tx, tz, wlc: .35, n, rng: makeRng(0xb1d9), bio: { key: 'ashen' },
        put(T) { parts.push(T); } };
      buildBridge(B);
      for (const T of parts) g.add(meshOf(T.build()));
    } else if (kind === 'pad') {
      const parts = [];
      const B = { bio: { key: 'ashen' }, rng: makeRng(0x9ad), pads: [{ x: 0, z: 0, y0: 0 }], put(T) { parts.push(T); } };
      buildPads(B);
      for (const T of parts) g.add(meshOf(T.build()));
    }
    return g;
  }

  // Whole battlefields, one per biome. The terrain model is only the ground soup; every
  // prop / structure placement is captured separately as a scene description list.
  const TERRAIN_INFO = {
    ashen: ['灰烬与残垣的起始关隘：焦土、断桥、荒堡与铁门（纯地形）。', 'The starting pass of ash and ruins: scorched earth, a broken bridge and a ruined keep (terrain only).'],
    frost: ['霜雪覆盖的寒地：松林、冰面与霜巨人（纯地形）。', 'A frozen land under snow: pines, ice and the frost jotun (terrain only).'],
    fen: ['泥泞的沼泽：水塘、垂柳、芦苇与蛛后（纯地形）。', 'A muddy fen: pools, willows, reeds and the brood queen (terrain only).'],
    ember: ['熔岩荒野：焦土、熔岩流与熔岩巨像（纯地形）。', 'Scorched lava wastes: charred ground, lava flows and the magma colossus (terrain only).'],
    dunes: ['暮色台地：风蚀的砂岩、棕榈与埋骨之王（纯地形）。', 'Dusk mesa: wind-carved sandstone, palms and the buried king (terrain only).'],
  };
  const terrainScenes = new Map();
  function studioTerrainGroup(src) {
    const out = new THREE.Group();
    src.updateMatrixWorld(true);
    src.traverse(o => {
      if (!o.isMesh || !o.material || o.material.isShaderMaterial || o.material.colorWrite === false) return;
      const geo = o.geometry, m = o.material, hasCol = !!geo.attributes.color;
      const nm = m.isMeshBasicMaterial
        ? new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: hasCol })
        : new THREE.MeshStandardMaterial({ vertexColors: hasCol, roughness: .95, metalness: 0, side: THREE.DoubleSide });
      if (!hasCol && m.color) {
        nm.color.copy(m.color);
        if (nm.color.r > .98 && nm.color.g > .98 && nm.color.b > .98) nm.color.setRGB(.07, .12, .16);
      }
      if (m.transparent) { nm.transparent = true; nm.opacity = m.opacity; }
      const mesh = new THREE.Mesh(geo, nm);
      mesh.applyMatrix4(o.matrixWorld);
      out.add(mesh);
    });
    return out;
  }
  function soupBox(T) {
    const P = T.P; let minx = 1e9, miny = 1e9, minz = 1e9, maxx = -1e9, maxy = -1e9, maxz = -1e9;
    for (let i = 0; i < P.length; i += 3) {
      if (P[i] < minx) minx = P[i]; if (P[i] > maxx) maxx = P[i];
      if (P[i + 1] < miny) miny = P[i + 1]; if (P[i + 1] > maxy) maxy = P[i + 1];
      if (P[i + 2] < minz) minz = P[i + 2]; if (P[i + 2] > maxz) maxz = P[i + 2];
    }
    return { cx: (minx + maxx) / 2, cy: miny, cz: (minz + maxz) / 2 };
  }
  const r3 = v => +(+v).toFixed(3), r4 = v => +(+v).toFixed(4);
  function buildTerrain(key) {
    const i = BIOMES.findIndex(b => b.key === key);
    if (i < 0) throw new Error('studio: unknown biome ' + key);
    const oldStart = BIOME.start, savedCol = Object.assign({}, COL), savedRng = soupRng;
    const oldCapture = SCENE_CAPTURE, oldProp = {};
    const placements = [];
    BIOME.start = 0;
    // keep the same biome but an even board index so the exported terrain is never mirrored
    const idx = i + (i % 2) * 5;
    for (const k of Object.keys(PROP)) {
      const f = PROP[k]; oldProp[k] = f;
      PROP[k] = function (S) { if (S && S.__wdModel === undefined) S.__wdModel = 'prop.' + k; return f.apply(PROP, arguments); };
    }
    SCENE_CAPTURE = (T, x, y, z, o) => {
      if (!T.P.length) return;
      const id = o.model || T.__wdModel || 'prop.rock';
      const b = soupBox(T);
      const s = o.s === undefined ? 1 : o.s;
      const rx = o.r ? o.r[0] : 0, ry = o.r ? o.r[1] : (o.ry || 0), rz = o.r ? o.r[2] : 0;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
      const v = new THREE.Vector3(b.cx * s, b.cy * s, b.cz * s).applyQuaternion(q);
      placements.push({ id, x: r3(x + v.x), y: r3(y + v.y), z: r3(z + v.z), rx: r4(rx), ry: r4(ry), rz: r4(rz), s: r3(s) });
    };
    try {
      const B = buildBoard(0x5eed + i * 977, idx);
      // structures keep their own placement: centre of the piece's footprint at its base
      for (const pc of B.pieces) {
        if (pc.kind !== 'keep' && pc.kind !== 'beaconTower' && pc.kind !== 'cave') continue;
        const geo = pc.mesh.geometry; geo.computeBoundingBox();
        const bb = geo.boundingBox;
        placements.push({
          id: 'structure.' + pc.kind,
          x: r3(pc.mesh.position.x + (bb.min.x + bb.max.x) / 2),
          y: r3(pc.mesh.position.y + bb.min.y),
          z: r3(pc.mesh.position.z + (bb.min.z + bb.max.z) / 2),
          rx: 0, ry: 0, rz: 0, s: 1,
        });
      }
      // terrain-only geometry: chunk pieces only (no pads, bridge, props or structures)
      const proxy = new THREE.Group();
      for (const pc of B.pieces) if (pc.kind === 'chunk') proxy.add(pc.mesh);
      proxy.updateMatrixWorld(true);
      const out = studioTerrainGroup(proxy);
      out.updateMatrixWorld(true);
      const tb = new THREE.Box3().setFromObject(out);
      const tc = tb.getCenter(new THREE.Vector3());
      // the exported terrain model is normalized to (centre x/z, min y = 0); express the scene
      // placements in that same space so an engine can drop models straight onto the GLB
      for (const p of placements) { p.x = r3(p.x - tc.x); p.y = r3(p.y - tb.min.y); p.z = r3(p.z - tc.z); }
      const byModel = {};
      for (const p of placements) (byModel[p.id] = byModel[p.id] || []).push(p);
      terrainScenes.set(key, { biome: key, seed: 0x5eed + i * 977, index: idx, count: placements.length, models: Object.keys(byModel).length, byModel, placements });
      return out;
    } finally {
      SCENE_CAPTURE = oldCapture;
      for (const k of Object.keys(oldProp)) PROP[k] = oldProp[k];
      BIOME.start = oldStart; Object.assign(COL, savedCol); soupRng = savedRng;
    }
  }

  const PROPS = {
    barrel: (S, r) => PROP.barrel(S, 0, 0, 0, 1, r),
    crate: (S, r) => PROP.crate(S, 0, 0, 0, .7, r, .4),
    tree: (S, r) => PROP.tree(S, r, 3.0),
    stump: (S, r) => PROP.stump(S, r),
    grave: (S, r) => PROP.grave(S, r),
    cart: (S, r) => PROP.cart(S, r, false),
    bones: (S, r) => PROP.bones(S, r, 7),
    skull: (S, r) => PROP.skull(S, 0, .16, 0, .22, .3),
    ribcage: (S, r) => PROP.ribcage(S, r),
    web: (S, r) => PROP.web(S, [0, 1.35, -.5], [-.7, 0, .35], [.7, 0, .35]),
    banner: (S, r) => PROP.banner(S, r, COL.clothR, 2.8),
    fence: (S, r) => PROP.fence(S, r, 4),
    palisade: (S, r) => PROP.palisade(S, r, 4),
    well: (S, r) => PROP.well(S, r),
    wallRun: (S, r) => PROP.wallRun(S, r, 4.2, 2.6),
    towerRuin: (S, r) => PROP.towerRuin(S, r),
    signpost: (S, r) => PROP.signpost(S, r),
    gibbet: (S, r) => PROP.gibbet(S, r),
    cairn: (S, r) => PROP.cairn(S, r),
    statue: (S, r) => PROP.statue(S, r),
    tuft: (S, r) => PROP.tuft(S, r),
    pine: (S, r) => PROP.pine(S, r, 3.2),
    willow: (S, r) => PROP.willow(S, r, 3.0),
    charred: (S, r) => PROP.charred(S, r, 3.0),
    palm: (S, r) => PROP.palm(S, r, 3.2),
    cactus: (S, r) => PROP.cactus(S, r),
    reeds: (S, r) => PROP.reeds(S, r),
    lily: (S, r) => PROP.lily(S, r),
    shroom: (S, r) => PROP.shroom(S, r),
    log: (S, r) => PROP.log(S, r),
    basalt: (S, r) => PROP.basalt(S, r),
    spire: (S, r) => PROP.spire(S, r, 2.6, [COL.stone, COL.stoneL]),
    vent: (S, r) => PROP.vent(S, r),
    jar: (S, r) => PROP.jar(S, r),
    icicles: (S, r) => PROP.icicles(S, r, 2.4, 8, .55),
    drift: (S, r) => PROP.drift(S, r, .6, COL.ice),
    crystal: (S, r) => PROP.crystal(S, r, [.35, .9, 1.1], .2),
    rock: (S, r) => S.rock(.42, 0, .14, 0, mixC(COL.stoneD, COL.stone, r()), { sq: .75 }),
  };
  const buildProp = (name, seed) => { const S = new Soup(); PROPS[name](S, makeRng(seed)); const g = new THREE.Group(); g.add(meshOf(S.build())); return g; };

  // ---- names & descriptions ---------------------------------------------------
  const INFO = {
    unit: {
      footman: ['步兵', 'Footman', '卫兵哨所的近战守卫，举盾持剑守住道路。', "The guard post's melee defender, sword and shield holding the road."],
      footman_torch: ['火把步兵', 'Torch footman', '举着火把站在最前面的守卫，照亮夜路。', 'The guard who stands at the front with a torch, lighting the night road.'],
      archer: ['弓手', 'Archer', '箭塔上的弓箭手，可以射击空中目标。', 'The archer on the watchtower; can shoot at flyers.'],
    },
    structure: {
      keep: ['主堡', 'Keep', '关隘后方的石堡，是最后的防线。', 'The stone keep behind the pass, the last line of defence.'],
      beaconTower: ['灯塔', 'Beacon tower', '塔顶燃着不灭之火的望塔，指路也示警。', 'A watchtower crowned with an undying fire, a guide and a warning.'],
      cave: ['洞窟入口', 'Cave mouth', '敌人从山里涌出来的黑暗洞口。', 'The dark mouth in the mountain the enemy pours out of.'],
      bridge: ['石桥', 'Stone bridge', '跨过激流的石拱桥，敌军必经之路。', 'A stone arch over the torrent, the road every enemy must take.'],
      pad: ['塔位', 'Tower pad', '刻着黄铜符文的圆形石台，可在上面建塔。', 'A round stone pad inlaid with brass runes, ready for a tower.'],
    },
    item: {
      arrow: ['火箭', 'Flaming arrow', '箭塔射出的燃烧箭矢。', 'A burning arrow shot by an archer tower.'],
      shell: ['炮弹', 'Cannon shell', '炮塔抛出的铁壳炮弹。', 'An iron shell lobbed by a bombard.'],
      coin: ['金币', 'Gold coin', '击杀怪物掉落的金币。', 'A gold coin dropped by a slain monster.'],
      goo: ['黏液', 'Slime goo', '史莱姆死亡时溅出的黏液。', 'Goo splashed when a slime dies.'],
      rubble: ['碎石', 'Rubble', '建筑坍塌时飞出的石块。', 'A stone chip thrown when a structure collapses.'],
      plank: ['木板', 'Wood plank', '木制结构碎裂飞出的木板。', 'A plank flung from a broken wooden structure.'],
    },
    prop: {
      barrel: ['木桶', 'Wooden barrel', '桶板用铁箍箍紧的旧木桶。', 'An old stave barrel held by iron hoops.'],
      crate: ['木箱', 'Crate', '兵营里常见的补给箱，四角有加固木条。', 'A common supply crate, braced at the corners.'],
      tree: ['枯树', 'Dead tree', '枝干扭曲的无叶老树。', 'A leafless old tree with twisted branches.'],
      stump: ['树桩', 'Stump', '砍倒后留下的树桩，根须仍抓着地面。', 'A felled stump, roots still gripping the earth.'],
      grave: ['墓碑', 'Grave', '战场边歪斜的墓碑。', 'A crooked headstone on the battlefield edge.'],
      cart: ['木车', 'Cart', '运粮的两轮板车。', 'A two-wheeled supply cart.'],
      bones: ['散骨', 'Bones', '散落在地的兽骨。', 'Scattered bones on the ground.'],
      skull: ['头骨', 'Skull', '半埋在土里的头骨。', 'A half-buried skull.'],
      ribcage: ['兽骨肋架', 'Ribcage', '一张巨大的兽类肋骨。', 'The ribcage of a huge beast.'],
      web: ['蛛网', 'Cobweb', '挂在角落的蛛网。', 'A cobweb strung across a corner.'],
      banner: ['旗帜', 'Banner', '插在路边的军旗。', 'A war banner planted by the road.'],
      fence: ['木栅栏', 'Fence', '简陋的木栅栏，挡得了风挡不了箭。', 'A rough wooden fence — blocks wind, not arrows.'],
      palisade: ['尖木桩', 'Palisade', '削尖的原木排成的路障。', 'A barricade of sharpened logs.'],
      well: ['水井', 'Well', '带木棚的旧水井。', 'An old stone well under a timber roof.'],
      wallRun: ['城墙残段', 'Ruined wall', '一段坍塌的城墙。', 'A broken stretch of castle wall.'],
      towerRuin: ['塔楼废墟', 'Ruined tower', '只剩半圈的旧塔楼。', 'The last half-ring of an old tower.'],
      signpost: ['路牌', 'Signpost', '指向营地与战场的木牌。', 'Wooden signs pointing to camp and battlefield.'],
      gibbet: ['绞架', 'Gibbet', '铁笼高挂在示众架上。', 'An iron cage hanging from a gibbet.'],
      cairn: ['石堆', 'Cairn', '层层垒起的小石堆。', 'A small stack of piled stones.'],
      statue: ['石像', 'Statue', '披着武器的守卫石像。', 'A stone sentinel holding a weapon.'],
      tuft: ['草丛', 'Grass tuft', '一簇低矮的草。', 'A low clump of grass.'],
      pine: ['松树', 'Pine', '针叶常绿的寒地松树。', 'An evergreen pine of the cold lands.'],
      willow: ['柳树', 'Willow', '垂下枝条的沼泽柳树。', 'A marsh willow with drooping branches.'],
      charred: ['焦树', 'Charred tree', '被火烧焦的枯树。', 'A tree scorched black by fire.'],
      palm: ['棕榈', 'Palm', '长在沙地的棕榈树。', 'A palm tree growing in the sand.'],
      cactus: ['仙人掌', 'Cactus', '带刺的沙漠仙人掌。', 'A thorny desert cactus.'],
      reeds: ['芦苇', 'Reeds', '水边的芦苇丛。', 'A clump of waterside reeds.'],
      lily: ['睡莲', 'Water lily', '浮在池面的睡莲叶。', 'Lily pads floating on a pond.'],
      shroom: ['蘑菇', 'Mushroom', '阴湿处生出的蘑菇。', 'Mushrooms growing in damp shade.'],
      log: ['倒木', 'Fallen log', '横倒在地的枯木。', 'A dead trunk lying across the ground.'],
      basalt: ['玄武岩柱', 'Basalt columns', '成簇的六棱玄武岩柱。', 'Clustered hexagon basalt columns.'],
      spire: ['岩柱', 'Rock spire', '尖削的石柱。', 'A jagged spire of rock.'],
      vent: ['喷气孔', 'Fumarole', '冒着热气的火山口。', 'A fumarole breathing steam.'],
      jar: ['陶罐', 'Clay jar', '埋在土里的旧陶罐。', 'An old clay jar half-sunk in the dirt.'],
      icicles: ['冰锥', 'Icicles', '倒悬的冰凌。', 'A row of hanging icicles.'],
      drift: ['雪堆', 'Snow drift', '风吹成的雪堆。', 'A drift shaped by the wind.'],
      crystal: ['水晶簇', 'Crystal cluster', '发着微光的晶簇。', 'A faintly glowing cluster of crystals.'],
      rock: ['岩块', 'Rock', '散落在战场上的普通石块。', 'A common piece of rock scattered on the battlefield.'],
    },
  };

  // ---- manifest ---------------------------------------------------------------
  const entries = [];
  function addEntry(e) { e.id = e.id || (e.kind + '.' + e.key); byId.set(e.id, e); entries.push(e); }

  for (const kind of ['archer', 'bombard', 'spire', 'guard']) {
    const d = TOWER[kind];
    for (let lvl = 0; lvl < 3; lvl++) {
      const zn = st('tower.' + kind + '.name', ZH, d.name), en = st('tower.' + kind + '.name', EN, d.name);
      const zds = [st('tower.' + kind + '.desc1', ZH, d.desc[0]), st('tower.' + kind + '.desc2', ZH, d.desc[1])].filter(Boolean).join(' ');
      const eds = [st('tower.' + kind + '.desc1', EN, d.desc[0]), st('tower.' + kind + '.desc2', EN, d.desc[1])].filter(Boolean).join(' ');
      addEntry({
        kind: 'tower', key: kind + '.' + (lvl + 1), slug: 'tower-' + kind + '-' + (lvl + 1),
        zh: { name: zn + ' · ' + (lvl + 1) + ' 级', desc: zds + '  射程 ' + d.range[lvl] + ' · 伤害 ' + d.dmg[lvl] + ' · 间隔 ' + d.rate[lvl] + 's' },
        en: { name: en + ' · Lv ' + (lvl + 1), desc: eds + '  Range ' + d.range[lvl] + ' · Damage ' + d.dmg[lvl] + ' · Rate ' + d.rate[lvl] + 's' },
        build: () => buildTower(kind, lvl),
      });
    }
  }
  for (const type of Object.keys(MON)) {
    const d = MON[type];
    const zn = st('mon.' + type + '.name', ZH, d.name), en = st('mon.' + type + '.name', EN, d.name);
    const ztip = st('mon.' + type + '.tip', ZH, ''), etip = st('mon.' + type + '.tip', EN, '');
    const zstat = '生命 ' + d.hp + ' · 速度 ' + d.spd + (d.boss ? ' · 首领' : '');
    const estat = 'HP ' + d.hp + ' · Speed ' + d.spd + (d.boss ? ' · Boss' : '');
    addEntry({
      kind: 'monster', key: type, slug: 'monster-' + type,
      zh: { name: zn, desc: (ztip ? ztip + '  ' : '') + zstat },
      en: { name: en, desc: (etip ? etip + '  ' : '') + estat },
      build: () => buildMob(type),
    });
  }
  for (const k of Object.keys(INFO.unit)) {
    const inf = INFO.unit[k];
    addEntry({ kind: 'unit', key: k, slug: 'unit-' + k, zh: { name: inf[0], desc: inf[2] }, en: { name: inf[1], desc: inf[3] }, build: UNIT[k] });
  }
  for (const k of Object.keys(INFO.structure)) {
    const inf = INFO.structure[k];
    addEntry({ kind: 'structure', key: k, slug: 'structure-' + k, zh: { name: inf[0], desc: inf[2] }, en: { name: inf[1], desc: inf[3] }, build: () => buildStructure(k) });
  }
  let propIdx = 0;
  for (const k of Object.keys(INFO.prop)) {
    const inf = INFO.prop[k]; const seed = 0x7000 + (++propIdx) * 131;
    addEntry({ kind: 'prop', key: k, slug: 'prop-' + k, zh: { name: inf[0], desc: inf[2] }, en: { name: inf[1], desc: inf[3] }, build: () => buildProp(k, seed) });
  }
  for (const k of Object.keys(INFO.item)) {
    const inf = INFO.item[k];
    addEntry({ kind: 'item', key: k, slug: 'item-' + k, zh: { name: inf[0], desc: inf[2] }, en: { name: inf[1], desc: inf[3] }, build: ITEM[k] });
  }
  for (const b of BIOMES) {
    const inf = TERRAIN_INFO[b.key] || ['', ''];
    const zn = st('biome.' + b.key + '.name', ZH, b.name), en = st('biome.' + b.key + '.name', EN, b.name);
    addEntry({
      kind: 'terrain', key: b.key, slug: 'terrain-' + b.key,
      zh: { name: zn, desc: inf[0] }, en: { name: en, desc: inf[1] },
      build: () => buildTerrain(b.key),
    });
  }

  function triCount(group) {
    let n = 0;
    group.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    return Math.round(n);
  }

  function buildNode(id) {
    const e = byId.get(id);
    if (!e) throw new Error('studio: unknown model ' + id);
    // The booted game picks a random biome for its live board, which leaves COL and soupRng in that
    // biome's state. Every standalone model must build from the default palette and a fixed jitter
    // seed so regenerating produces the same bytes; terrain builders set their own palette.
    const savedCol = Object.assign({}, COL), savedRng = soupRng;
    Object.assign(COL, COL0); soupRng = makeRng(0x51d10);
    let out;
    try { out = normalize(e.build()); } finally { Object.assign(COL, savedCol); soupRng = savedRng; }
    out.group.name = e.slug;
    return out;
  }

  // ---- thumbnail renderer -----------------------------------------------------
  let renderer = null, target = null, shadowTex = null;
  function thumbRenderer() {
    if (renderer) return renderer;
    target = document.createElement('canvas'); target.width = target.height = 256;
    renderer = new THREE.WebGLRenderer({ canvas: target, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(256, 256, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    const cx = sc.getContext('2d'), gr = cx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.55, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(sc);
    return renderer;
  }
  function thumb(id) {
    const R3 = thumbRenderer();
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xbfd2ff, 0x2a1c12, 1.25));
    const key = new THREE.DirectionalLight(0xffe2b8, 2.3); key.position.set(4, 7, 5); scene.add(key);
    const fill = new THREE.DirectionalLight(0x8fb4ff, 1.0); fill.position.set(-6, 3, -2); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffa860, .8); rim.position.set(-2, 5, -6); scene.add(rim);
    const { group, box } = buildNode(id);
    scene.add(group);
    const size = box.getSize(new THREE.Vector3());
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(size.x, size.z) * 1.9 + .6, Math.max(size.x, size.z) * 1.9 + .6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .85 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .01; scene.add(shadow);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(.05, sphere.radius);
    const cam = new THREE.PerspectiveCamera(26, 1, radius / 60, radius * 80);
    const dir = new THREE.Vector3(1.12, .72, 1.55).normalize();
    const ent = byId.get(id);
    // whole-board thumbnails: frame tighter than a single model (sphere fit is conservative on a flat slab)
    const dist = radius / Math.sin(cam.fov * Math.PI / 360) * (ent && ent.kind === 'terrain' ? .80 : 1.04);
    cam.position.copy(sphere.center).addScaledVector(dir, dist); cam.lookAt(sphere.center);
    R3.render(scene, cam);
    const b64 = target.toDataURL('image/png').split(',')[1];
    scene.traverse(o => { if (o.isMesh) { if (o.geometry && o !== shadow) o.geometry.dispose(); } });
    shadow.geometry.dispose(); shadow.material.dispose();
    return b64;
  }
  function bufB64(buf) {
    const bytes = new Uint8Array(buf); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function glbBase64(id) {
    const { group } = buildNode(id);
    const out = window.__wdExport.exportGLB({ root: group });
    return bufB64(out.buffer);
  }
  function b64utf8(str) {
    const bytes = new TextEncoder().encode(str); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function manifestRaw() {
    return entries.map(e => ({ id: e.id, kind: e.kind, key: e.key, slug: e.slug, zh: e.zh, en: e.en }));
  }
  function manifestB64() {
    const list = manifestRaw().map(e => {
      const { group } = buildNode(e.id);
      const tris = triCount(group), bb = new THREE.Box3().setFromObject(group), sz = bb.getSize(new THREE.Vector3());
      const row = Object.assign(e, { tris, size: [+sz.x.toFixed(2), +sz.y.toFixed(2), +sz.z.toFixed(2)] });
      if (e.kind === 'terrain') { const sc = terrainScenes.get(e.key); if (sc) row.scene = sc; }
      return row;
    });
    return b64utf8(JSON.stringify(list));
  }

  const api = { manifest: manifestRaw, manifestB64, thumb, thumbBase64: thumb, glbBase64, build: (id) => buildNode(id).group, scene: (key) => { if (!terrainScenes.has(key)) buildTerrain(key); return terrainScenes.get(key); }, ids: () => entries.map(e => e.id) };
  window.__wdStudio = api;
  if (window.__wd) window.__wd.studio = api;
})();
