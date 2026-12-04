// ---------------------------------------------------------------------------------------
// Runtime options the engine page (tools/engine) can flip without touching the code.
//
// Order of precedence: URL (?padring=always) > localStorage (set by the engine page) >
// OPTS_DEFAULTS below. The defaults line is rewritten by tools/engine/serve.py when the
// engine page applies its settings, so a rebuilt index.html ships with them baked in.
// ---------------------------------------------------------------------------------------
const OPTS_DEFAULTS = { padRing: 'auto' }; // @opts-defaults

const OPTS = (() => {
  const o = Object.assign({}, OPTS_DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem('wardefender.opts') || '{}');
    if (saved && typeof saved === 'object') for (const k in o) if (saved[k] !== undefined) o[k] = saved[k];
  } catch (e) { }
  // padRing: 'auto'   — the inner ring on a build spot appears when you hover/aim at it
  //          'always' — every free build spot keeps its inner ring drawn
  if (HASH.padring !== undefined) o.padRing = String(HASH.padring) === 'always' ? 'always' : 'auto';
  return o;
})();
