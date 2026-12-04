// ---------------------------------------------------------------------------------------
// Runtime options the engine page (tools/engine) can flip without touching the code.
//
// Order of precedence: URL (?padring=always) > localStorage (set by the engine page) >
// OPTS_DEFAULTS below. The defaults line is rewritten by tools/engine/serve.py when the
// engine page applies its settings, so a rebuilt index.html ships with them baked in.
// ---------------------------------------------------------------------------------------

// The zoom the +/- buttons, the wheel and the keys walk through. Absolute factors on the fitted
// view; 1 is the framing the camera has always used, so the middle step is the neutral one.
const ZOOM_STEPS = [.7, .85, 1, 1.2, 1.45];

const OPTS_DEFAULTS = { padRing: 'auto', follow: 'hide', zoom: 1, camFollow: 'follow' }; // @opts-defaults

const OPTS = (() => {
  const o = Object.assign({}, OPTS_DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem('wardefender.opts') || '{}');
    if (saved && typeof saved === 'object') for (const k in o) if (saved[k] !== undefined) o[k] = saved[k];
  } catch (e) { }
  // padRing: 'auto'   — the inner ring on a build spot appears when you hover/aim at it
  //          'always' — every build spot keeps its inner ring, towers included
  if (HASH.padring !== undefined) o.padRing = String(HASH.padring) === 'always' ? 'always' : 'auto';
  // follow: 'hide' — no "follow the fight" button; double-tap / 0 / F still return the camera
  //         'show' — the button appears whenever you have dragged the view away
  if (HASH.follow !== undefined) o.follow = String(HASH.follow) === 'show' ? 'show' : 'hide';
  // camFollow: 'follow' — the camera drifts towards the fight (how the game has always played)
  //            'fixed'  — the camera stays where it is; pan/zoom are the only things that move it
  if (HASH.camfollow !== undefined) o.camFollow = String(HASH.camfollow) === 'fixed' ? 'fixed' : 'follow';
  // zoom: any value from ZOOM_STEPS (the middle one is the default). Non-ladder values are
  // snapped to the nearest step so the buttons never sit between stops.
  if (HASH.zoom !== undefined) o.zoom = +HASH.zoom || o.zoom;
  o.zoom = ZOOM_STEPS.reduce((b, v) => (Math.abs(v - o.zoom) < Math.abs(b - o.zoom) ? v : b), ZOOM_STEPS[0]);
  return o;
})();
