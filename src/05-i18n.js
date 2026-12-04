// Tiny runtime localisation layer.
//
// Strings ship in `src/03-strings.js` (window.WD_STRINGS), produced either by
// `tools/engine/catalog.py` or exported from the engine page. The engine page can
// also install a bundle into localStorage (`wardefender.i18n`) — that overlay wins,
// so a translator can reword the game without rebuilding it.
//
// Language pick order: ?lang= → localStorage `wardefender.lang` → browser → source.
const I18N = (() => {
  const LS_LANG = 'wardefender.lang', LS_BUNDLE = 'wardefender.i18n';
  const SOURCE = 'en';
  const readLS = k => { try { const v = localStorage.getItem(k); return v == null ? '' : v; } catch (e) { return ''; } };
  const writeLS = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const parse = raw => { if (!raw) return null; try { const o = JSON.parse(raw); return o && o.strings ? o : null; } catch (e) { return null; } };

  const shipped = (typeof window !== 'undefined' && window.WD_STRINGS) || { strings: { en: {} }, languages: [{ id: 'en', native: 'English', role: 'source' }], source: 'en' };
  let bundle = shipped;

  // flatten the shipped table into per-language maps
  const tables = {};
  const addTable = (id, table) => {
    if (!id || !table) return;
    const cur = tables[id] || (tables[id] = {});
    for (const k in table) if (typeof table[k] === 'string' && table[k].length) cur[k] = table[k];
  };
  function ingest(b) {
    if (!b || !b.strings) return;
    for (const id in b.strings) addTable(id, b.strings[id]);
  }
  ingest(shipped);
  const overlay = parse(readLS(LS_BUNDLE));
  if (overlay) ingest(overlay);

  const langs = () => {
    const seen = new Set(), out = [];
    for (const l of (bundle.languages || [])) { if (l && l.id && !seen.has(l.id)) { seen.add(l.id); out.push(l); } }
    if (overlay && overlay.languages) for (const l of overlay.languages) if (l && l.id && !seen.has(l.id)) { seen.add(l.id); out.push(l); }
    if (!seen.has(SOURCE)) out.unshift({ id: SOURCE, native: 'English', role: 'source' });
    return out;
  };

  // ?lang=ja  — and the game's own hash convention (#lang=ja&seed=4)
  const url = (() => {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q) return q;
      const h = String(location.hash || '').replace(/^#/, '');
      return new URLSearchParams(h).get('lang') || '';
    } catch (e) { return ''; }
  })();
  const want = (url || readLS(LS_LANG) || '').toLowerCase();
  function pick(q) {
    q = String(q || '').toLowerCase();
    if (!q) return '';
    const all = langs().map(l => String(l.id));
    const lower = (x) => String(x).toLowerCase();
    const exact = all.find(x => lower(x) === q);
    if (exact) return exact;
    const base = q.split('-')[0];
    const loose = all.find(x => lower(x) === base) || all.find(x => lower(x).split('-')[0] === base);
    return loose || '';
  }
  let lang = pick(want) || (() => {
    const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(x => String(x).toLowerCase());
    for (const n of nav) { const p = pick(n); if (p) return p; }
    return SOURCE;
  })();

  function T(key, vars) {
    let s = tables[lang] && tables[lang][key];
    if (s == null && lang !== SOURCE) s = tables[SOURCE] && tables[SOURCE][key];
    if (s == null) for (const id in tables) if (tables[id][key] != null) { s = tables[id][key]; break; }
    if (s == null) s = key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])));
    return s;
  }

  function setLang(id) {
    const p = pick(id);
    if (!p) return false;
    lang = p; writeLS(LS_LANG, p);
    try { document.documentElement.lang = p; } catch (e) {}
    return true;
  }

  function reload(extra) {
    // re-read the shipped table + overlay (used after the engine page writes one)
    for (const id in tables) delete tables[id];
    const ov = parse(readLS(LS_BUNDLE));
    bundle = ov && ov.languages && ov.languages.length ? ov : shipped;
    ingest(shipped);
    ingest(ov);
    if (extra) ingest(extra);
    lang = pick(readLS(LS_LANG)) || lang;
  }

  try { document.documentElement.lang = lang; } catch (e) {}

  return {
    T, t: T, setLang, reload, langs, get lang() { return lang; },
    get source() { return SOURCE; },
    get isSource() { return lang === SOURCE; },
    keys: () => Object.keys(tables[SOURCE] || {}),
    has: key => !!(tables[lang] && tables[lang][key]) || !!(tables[SOURCE] && tables[SOURCE][key]),
    // helpers for the game's data tables
    mon: (id, field) => T('mon.' + id + '.' + (field || 'name')),
    tower: (id, field) => T('tower.' + id + '.' + (field || 'name')),
    biome: (id) => T('biome.' + id + '.name'),
  };
})();

// short alias used all over the UI code
const T = (key, vars) => I18N.T(key, vars);
