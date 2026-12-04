const PX = (() => {
  const LINE = 9, CAP = 7, GAP = 1, CACHE_MAX = 500;

  const SRC = {
    '!': '#/#/#/#/#/./#',
    '"': '#.#/#.#',
    '#': '.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',
    '$': '..#../.####/#.#../.###./..#.#/####./..#..',
    '%': '##.../##..#/...#./..#../.#.../#..##/...##',
    '&': '.##../#..#./#.#../.#.../#.#.#/#..#./.##.#',
    "'": '#/#',
    '(': '.#/#./#./#./#./#./.#',
    ')': '#./.#/.#/.#/.#/.#/#.',
    '*': '1:#.#/.#./#.#',
    '+': '2:.#./###/.#.',
    ',': '5:.#/.#/#.',
    '-': '3:###',
    '.': '6:#',
    '/': '..#/..#/.#./.#./.#./#../#..',
    '0': '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
    '1': '..#../.##../..#../..#../..#../..#../.###.',
    '2': '.###./#...#/....#/...#./..#../.#.../#####',
    '3': '.###./#...#/....#/..##./....#/#...#/.###.',
    '4': '...#./..##./.#.#./#..#./#####/...#./...#.',
    '5': '#####/#..../####./....#/....#/#...#/.###.',
    '6': '..##./.#.../#..../####./#...#/#...#/.###.',
    '7': '#####/....#/...#./..#../..#../..#../..#..',
    '8': '.###./#...#/#...#/.###./#...#/#...#/.###.',
    '9': '.###./#...#/#...#/.####/....#/...#./.##..',
    ':': '2:#/././#',
    ';': '2:.#/../../.#/.#/#.',
    '<': '1:..#/.#./#../.#./..#',
    '=': '2:###/.../###',
    '>': '1:#../.#./..#/.#./#..',
    '?': '.###./#...#/....#/...#./..#../...../..#..',
    '@': '.###./#...#/#.###/#.#.#/#.###/#..../.###.',
    'A': '.###./#...#/#...#/#####/#...#/#...#/#...#',
    'B': '####./#...#/#...#/####./#...#/#...#/####.',
    'C': '.###./#...#/#..../#..../#..../#...#/.###.',
    'D': '####./#...#/#...#/#...#/#...#/#...#/####.',
    'E': '#####/#..../#..../####./#..../#..../#####',
    'F': '#####/#..../#..../####./#..../#..../#....',
    'G': '.###./#...#/#..../#.###/#...#/#...#/.###.',
    'H': '#...#/#...#/#...#/#####/#...#/#...#/#...#',
    'I': '###/.#./.#./.#./.#./.#./###',
    'J': '...#/...#/...#/...#/...#/#..#/.##.',
    'K': '#...#/#..#./#.#../##.../#.#../#..#./#...#',
    'L': '#.../#.../#.../#.../#.../#.../####',
    'M': '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
    'N': '#...#/#...#/##..#/#.#.#/#..##/#...#/#...#',
    'O': '.###./#...#/#...#/#...#/#...#/#...#/.###.',
    'P': '####./#...#/#...#/####./#..../#..../#....',
    'Q': '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
    'R': '####./#...#/#...#/####./#.#../#..#./#...#',
    'S': '.###./#...#/#..../.###./....#/#...#/.###.',
    'T': '#####/..#../..#../..#../..#../..#../..#..',
    'U': '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
    'V': '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
    'W': '#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.',
    'X': '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
    'Y': '#...#/#...#/.#.#./..#../..#../..#../..#..',
    'Z': '#####/....#/...#./..#../.#.../#..../#####',
    '[': '##/#./#./#./#./#./##',
    '\\': '#../#../.#./.#./.#./..#/..#',
    ']': '##/.#/.#/.#/.#/.#/##',
    '^': '.#./#.#',
    '_': '7:####',
    '`': '#./.#',
    'a': '2:.###./....#/.####/#...#/.####',
    'b': '#..../#..../####./#...#/#...#/#...#/####.',
    'c': '2:.###/#.../#.../#.../.###',
    'd': '....#/....#/.####/#...#/#...#/#...#/.####',
    'e': '2:.###./#...#/#####/#..../.###.',
    'f': '..##/.#../####/.#../.#../.#../.#..',
    'g': '2:.####/#...#/#...#/#...#/.####/....#/.###.',
    'h': '#..../#..../####./#...#/#...#/#...#/#...#',
    'i': '#/./#/#/#/#/#',
    'j': '..#/.../..#/..#/..#/..#/..#/..#/##.',
    'k': '#.../#.../#..#/#.#./##../#.#./#..#',
    'l': '#./#./#./#./#./#./.#',
    'm': '2:####./#.#.#/#.#.#/#.#.#/#.#.#',
    'n': '2:####./#...#/#...#/#...#/#...#',
    'o': '2:.###./#...#/#...#/#...#/.###.',
    'p': '2:####./#...#/#...#/#...#/####./#..../#....',
    'q': '2:.####/#...#/#...#/#...#/.####/....#/....#',
    'r': '2:#.##/##../#.../#.../#...',
    's': '2:.####/#..../.###./....#/####.',
    't': '1:.#../####/.#../.#../.#../..##',
    'u': '2:#...#/#...#/#...#/#...#/.####',
    'v': '2:#...#/#...#/#...#/.#.#./..#..',
    'w': '2:#...#/#...#/#.#.#/#.#.#/.#.#.',
    'x': '2:#...#/.#.#./..#../.#.#./#...#',
    'y': '2:#...#/#...#/#...#/#...#/.####/....#/.###.',
    'z': '2:#####/...#./..#../.#.../#####',
    '{': '..#/.#./.#./#../.#./.#./..#',
    '|': '#/#/#/#/#/#/#',
    '}': '#../.#./.#./..#/.#./.#./#..',
    '~': '2:.#.../#.#.#/...#.',
    '·': '3:#',
    '×': '3:#.#/.#./#.#',
    '←': '1:..#../.#.../#####/.#.../..#..',
    '→': '1:..#../...#./#####/...#./..#..',
    '↑': '..#../.###./#.#.#/..#../..#../..#../..#..',
    '↓': '..#../..#../..#../..#../#.#.#/.###./..#..',
    '–': '3:####',
    '…': '6:#.#.#',
  };
  const UNKNOWN_SRC = '1:####/#..#/#..#/#..#/#..#/####';

  function parse(def) {
    let off = 0, s = def;
    if (s.length > 1 && s[1] === ':' && s[0] >= '0' && s[0] <= '9') { off = +s[0]; s = s.slice(2); }
    const rows = s.split('/');
    let w = 0;
    for (const r of rows) if (r.length > w) w = r.length;
    const bits = new Uint8Array(LINE);
    for (let i = 0; i < rows.length && off + i < LINE; i++) {
      const r = rows[i]; let b = 0;
      for (let x = 0; x < r.length; x++) if (r[x] === '#') b |= 1 << x;
      bits[off + i] = b;
    }
    return { w, bits };
  }

  const glyphs = new Map();
  glyphs.set(' ', { w: 3, bits: new Uint8Array(LINE) });
  for (const ch in SRC) glyphs.set(ch, parse(SRC[ch]));
  const UNKNOWN = parse(UNKNOWN_SRC);

  // ---- system-font fallback -------------------------------------------------
  // The bitmap face only covers ASCII. Anything else (Chinese, Japanese, Cyrillic,
  // emoji, ...) is drawn by the browser font so translated strings still render.
  const DIRS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  let mctx = null;
  const sysW = new Map();
  const sysFont = px => '600 ' + px + 'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC",system-ui,-apple-system,"Segoe UI",sans-serif';
  function measurer() {
    if (!mctx) { const cv = document.createElement('canvas'); cv.width = cv.height = 8; mctx = cv.getContext('2d'); }
    return mctx;
  }
  function glyphW(ch) { const g = glyphs.get(ch); return g ? g.w + GAP : charW(ch) + GAP; }
  function charW(ch) {
    if (glyphs.has(ch)) return glyphs.get(ch).w;
    let w = sysW.get(ch);
    if (w === undefined) { const c = measurer(); c.font = sysFont(LINE * SYS_S); w = Math.max(4, Math.round(c.measureText(ch).width * 2) / 2); sysW.set(ch, w); }
    return w;
  }
  const isBitmap = ch => glyphs.has(ch);
  function advance(str) { let w = 0; for (const ch of str) w += glyphW(ch); return w; }
  function measure(str) {
    str = String(str);
    let n = 0;
    for (const ch of str) n += glyphW(ch);
    return n ? n - GAP : 0;
  }
  function wrap(str, maxW, s) {
    const out = [];
    for (const para of String(str).split('\n')) {
      const words = para.split(' ');
      let cur = '';
      const push = () => { if (cur) out.push(cur); cur = ''; };
      for (const wd of words) {
        const t = cur ? cur + ' ' + wd : wd;
        if (cur && measure(t) * (s || 1) > maxW) { push(); cur = wd; } else cur = t;
      }
      push();
    }
    return out;
  }
  function segs(str) {
    const out = []; let cur = '', kind = '';
    for (const ch of str) { const k = isBitmap(ch) ? 'b' : 's'; if (k !== kind) { if (cur) out.push({ k: kind, t: cur }); cur = ''; kind = k; } cur += ch; }
    if (cur) out.push({ k: kind, t: cur });
    return out;
  }
  // CJK falls back to a system font; at the pixel font's 9px cell its ink is taller than the cell
  // and its glyphs look oversized next to the 5x7 caps, so it is set at 88% of the cell.
  const SYS_S = .88;
  const sysPx = s => Math.max(8, Math.round(LINE * SYS_S * Math.max(1, Math.round(s || 1))));
  const SYSCACHE = new Map();
  const SYSMETRIC = new Map();
  // Ascent/descent of the fallback font at a pixel size. CJK ink is taller than the pixel font's
  // 9px cell, so anything that stacks text vertically has to ask for the real height.
  function sysMetric(px) {
    const key = 'm' + px, hit = SYSMETRIC.get(key);
    if (hit) return hit;
    const c = measurer(); c.font = sysFont(px);
    const m = c.measureText('\u56fdAg');
    let a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
    if (!(a > 0) || !(d >= 0)) { a = px * .84; d = px * .2; }
    const v = { a: Math.ceil(a), d: Math.ceil(d) };
    SYSMETRIC.set(key, v); return v;
  }
  function runSys(str, color, shadow, outline, s) {
    const key = 'y\u0001' + s + '\u0001' + str + '\u0001' + color + '\u0001' + shadow + '\u0001' + outline;
    const hit = SYSCACHE.get(key);
    if (hit) { SYSCACHE.delete(key); SYSCACHE.set(key, hit); return hit; }
    const px = sysPx(s);
    const o = outline ? Math.max(1, Math.round(s * .5)) : 0, sh = shadow ? Math.max(1, Math.round(s * .5)) : 0;
    const pad = o + sh;
    const w = Math.round(advance(str) * s) - Math.round(GAP * s);
    const met = sysMetric(px);
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, w + pad * 2);
    cv.height = met.a + met.d + pad * 2;
    const c = cv.getContext('2d');
    c.font = sysFont(px); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const paint = (dx, dy, col) => {
      c.fillStyle = col; let x = pad + dx;
      for (const ch of str) { c.fillText(ch, x, pad + met.a + dy); x += Math.round(glyphW(ch) * s); }
    };
    if (shadow) for (const d of DIRS) paint(d[0] * sh, d[1] * sh, shadow);
    if (outline) for (const d of DIRS) paint(d[0] * o, d[1] * o, outline);
    paint(0, 0, color);
    SYSCACHE.set(key, { cv, w, pad });
    if (SYSCACHE.size > CACHE_MAX) SYSCACHE.delete(SYSCACHE.keys().next().value);
    return { cv, w, pad };
  }

  const cache = new Map();

  function remember(key, entry) {
    cache.set(key, entry);
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    return entry;
  }

  function run(str, color, shadow, outline) {
    const key = 't\u0001' + str + '\u0001' + color + '\u0001' + shadow + '\u0001' + outline;
    const hit = cache.get(key);
    if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
    const gl = [];
    let w = 0;
    for (const ch of str) { const g = glyphs.get(ch) || UNKNOWN; gl.push(g); w += g.w + GAP; }
    if (gl.length) w -= GAP;
    const o = outline ? 1 : 0, sh = shadow ? 1 : 0;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, w + 2 * o + sh);
    cv.height = LINE + 2 * o + sh;
    const c = cv.getContext('2d');
    const paint = (dx, dy) => {
      let x = o + dx;
      for (const g of gl) {
        for (let r = 0; r < LINE; r++) {
          let b = g.bits[r], cx = 0;
          while (b) { if (b & 1) c.fillRect(x + cx, o + r + dy, 1, 1); b >>= 1; cx++; }
        }
        x += g.w + GAP;
      }
    };
    if (shadow) {
      c.fillStyle = shadow;
      paint(1, 1);
      if (outline) for (const d of DIRS) paint(d[0] + 1, d[1] + 1);
    }
    if (outline) { c.fillStyle = outline; for (const d of DIRS) paint(d[0], d[1]); }
    c.fillStyle = color;
    paint(0, 0);
    return remember(key, { cv, w, o });
  }

  const NOOPT = {};

  function text(ctx, str, x, y, s, color, opts) {
    str = String(str);
    if (!str.length) return 0;
    s = Math.max(1, Math.round(s || 1));
    const op = opts || NOOPT, col = color || '#ffffff';
    const wpx = measure(str) * s;
    let dx = x;
    if (op.align === 'c') dx = x - wpx / 2; else if (op.align === 'r') dx = x - wpx;
    dx = Math.round(dx); const dy = Math.round(y);
    const a = op.alpha === undefined ? 1 : op.alpha;
    if (a <= 0) return wpx;
    if (ctx.imageSmoothingEnabled) ctx.imageSmoothingEnabled = false;
    const ga = ctx.globalAlpha;
    if (a < 1) ctx.globalAlpha = ga * a;
    let cx = dx;
    for (const part of segs(str)) {
      if (part.k === 'b') {
        const e = run(part.t, col, op.shadow || '', op.outline || '');
        ctx.drawImage(e.cv, cx - e.o * s, dy - e.o * s, e.cv.width * s, e.cv.height * s);
        cx += Math.round(advance(part.t) * s);
      } else {
        const e = runSys(part.t, col, op.shadow || '', op.outline || '', s);
        ctx.drawImage(e.cv, cx - e.pad, dy - e.pad, e.cv.width, e.cv.height);
        cx += Math.round(advance(part.t) * s);
      }
    }
    if (a < 1) ctx.globalAlpha = ga;
    return wpx;
  }

  const PAL = {
    G: '#e8b04a', g: '#a8742a', Y: '#ffe2a0',
    B: '#e9dfc8', b: '#b9ad93',
    E: '#ff8a3c', e: '#c9481e', d: '#7a2a14',
    C: '#8fc7ff', c: '#4f86c6',
    S: '#9aa3b0', s: '#5b6472', k: '#353b49',
    W: '#8a6a48', w: '#5a4330',
    o: '#0b0d14',
  };

  const ICONS = {
    coin: [
      '..oooo..',
      '.oYYGGo.',
      'oYGGGGgo',
      'oYGgGGgo',
      'oGGgGGgo',
      'oGGGGggo',
      '.oGgggo.',
      '..oooo..',
    ],
    flame: [
      '....o...',
      '...oEo..',
      '...oEEo.',
      '..oEEEo.',
      '.oEEYEEo',
      'oEEYYEEo',
      'oEYYYYEo',
      'oeEYYEeo',
      '.oeEEeo.',
      '..oooo..',
    ],
    skull: [
      '..ooooo..',
      '.oBBBBBo.',
      'oBBBBBBBo',
      'oBooBooBo',
      'oBooBooBo',
      'oBBBoBBbo',
      '.oBBBBbo.',
      '.oBoBobo.',
      '..ooooo..',
    ],
    banner: [
      'S.......',
      'Wddddddd',
      'WeEEEEEe',
      'WeEEYEEe',
      'WeEYEYEe',
      'WeEEYEEe',
      'WeEEEEEe',
      'WeEe.eEe',
      'Wed...de',
      'W.......',
    ],
    hourglass: [
      'WWWWWWW',
      '.S...S.',
      '.SGGGS.',
      '..SGS..',
      '...S...',
      '..SGS..',
      '.S.G.S.',
      '.SGGGS.',
      'WWWWWWW',
    ],
    sound: [
      '...B......',
      '..BB...G..',
      'BBBB....G.',
      'BBBB.G..G.',
      'BBBB.G..G.',
      'BBBB....G.',
      '..bb...G..',
      '...b......',
    ],
    mute: [
      '...B......',
      '..BB......',
      'BBBB.e..e.',
      'BBBB..ee..',
      'BBBB..ee..',
      'BBBB.e..e.',
      '..bb......',
      '...b......',
    ],
    archer: [
      '...WW........',
      '...bWWW......',
      '...b..WW.....',
      '...b...WW....',
      '...b....W.E..',
      '...b....WEYE.',
      'bBSSSSSSSSYYE',
      '...b....WEYE.',
      '...b....W.E..',
      '...b...WW....',
      '...b..WW.....',
      '...bWWW......',
      '...WW........',
    ],
    bombard: [
      '.............',
      '...........S.',
      '.........Sso.',
      '.......SSSso.',
      '.E...SSSSsks.',
      '.e.SSSSsssk..',
      '.SSSSssss....',
      'sSSssssww....',
      'sssssooowww..',
      '.sswoWWWowww.',
      '...woWSWowww.',
      '....oWWWo....',
      '.....ooo.....',
    ],
    spire: [
      '.....C.......',
      '....CCc......',
      '....CCc....C.',
      '.....c....CC.',
      '.........CC..',
      '....sSk.CCCC.',
      '....sSk...Cc.',
      '....sCk..Cc..',
      '....sSk..c...',
      '...ssSkk.....',
      '...sSSSk.....',
      '..ssSSSkk....',
      '..sssskkk....',
    ],
    guard: [
      '..........oB.',
      '.sssssss.oBBo',
      '.sCCCCCCoBBo.',
      '.sCCCCCoBBo..',
      '.sCCccoBBo.s.',
      '.sCCcoBBocCs.',
      '.sCo.BBocCCs.',
      '.sGGoBocCCCs.',
      '..GGGocCCCs..',
      '.oGoGGoCCCs..',
      'oGo.sGocCs...',
      '.o...sscs....',
      '......ss.....',
    ],
    upgrade: [
      '....Y....',
      '...YGG...',
      '..YG.GG..',
      '.YG...GG.',
      '....G....',
      '...GGg...',
      '..GG.gg..',
      '.GG...gg.',
      '.........',
    ],
    sell: [
      '..ooooo..',
      '.oYYGGGo.',
      '.oYGgGGo.',
      '.oGGgGgo.',
      '.oGGGggo.',
      '..ooooo..',
      '..EEEEE..',
      '...EeE...',
      '....e....',
    ],
    helm: [
      '....E....',
      '..SSSSS..',
      '.SBSSSSs.',
      '.SSSSSSs.',
      '.SooSoos.',
      '.SS.S.ss.',
      '.SS.S.ss.',
      '..S...s..',
    ],
    hand: [
      '...oo....',
      '..oBBo...',
      '..oBBo...',
      '..oBBooo.',
      '..oBBbBbo',
      'ooBBBbBbo',
      'oBBBBBBBo',
      '.oBBBBbo.',
      '..ooooo..',
    ],
    star: [
      '..Y..',
      'YGGGG',
      '.GGG.',
      'GG.Gg',
      'G...g',
    ],
    starEmpty: [
      '..s..',
      'sssss',
      '.sss.',
      'ss.ss',
      's...s',
    ],
  };

  const iconMeta = {};
  for (const name in ICONS) {
    const rows = ICONS[name];
    let w = 0;
    for (const r of rows) if (r.length > w) w = r.length;
    iconMeta[name] = [w, rows.length];
  }

  function iconCanvas(name) {
    const key = 'i\u0001' + name;
    const hit = cache.get(key);
    if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
    const rows = ICONS[name], m = iconMeta[name];
    const cv = document.createElement('canvas');
    cv.width = m[0]; cv.height = m[1];
    const c = cv.getContext('2d');
    for (let y = 0; y < rows.length; y++) {
      const r = rows[y];
      for (let x = 0; x < r.length; x++) {
        const col = PAL[r[x]];
        if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
      }
    }
    return remember(key, { cv });
  }

  function icon(ctx, name, x, y, s, alpha) {
    if (!ICONS[name]) return;
    const a = alpha === undefined ? 1 : alpha;
    if (a <= 0) return;
    s = Math.max(1, Math.round(s || 1));
    const e = iconCanvas(name);
    if (ctx.imageSmoothingEnabled) ctx.imageSmoothingEnabled = false;
    const ga = ctx.globalAlpha;
    if (a < 1) ctx.globalAlpha = ga * a;
    ctx.drawImage(e.cv, Math.round(x), Math.round(y), e.cv.width * s, e.cv.height * s);
    if (a < 1) ctx.globalAlpha = ga;
  }

  function iconSize(name) {
    const m = iconMeta[name];
    return m ? [m[0], m[1]] : [0, 0];
  }

  function needsFallback(str) { for (const ch of String(str)) if (!glyphs.has(ch)) return true; return false; }
  function inkH(str, s, outline) {
    s = Math.max(1, Math.round(s || 1));
    let h = LINE * s;
    if (needsFallback(str)) {
      const px = sysPx(s);
      const pad = outline ? Math.max(1, Math.round(s * .5)) : 0;
      const m = sysMetric(px);
      h = Math.max(h, m.a + m.d + pad * 2);
    }
    return h;
  }
  return { LINE, CAP, measure, inkH, text, wrap, icon, iconSize, icons: Object.keys(ICONS), palette: PAL, needsFallback };
})();
