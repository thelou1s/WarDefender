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

const OPTS_DEFAULTS = {
  padRing: 'always', follow: 'hide', zoom: 1, camFollow: 'fixed',
  volMusic: 1, volAmb: 0.6, volSfx: 0.6,   // 0 = that bus is off
}; // @opts-defaults

const OPTS = (() => {
  const o = Object.assign({}, OPTS_DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem('wardefender.opts') || '{}');
    // A stored copy counts when it was written by this build, or when it is recent (the engine page
    // may itself be a cached older build). Old leftovers are ignored so a rebuilt default is not
    // silently overridden forever by a stale tab.
    const fresh = saved && saved.__t && (Date.now() - saved.__t) < 3600e3;
    if (saved && typeof saved === 'object' && (saved.__v === VERSION || fresh)) {
      for (const k in o) if (saved[k] !== undefined) o[k] = saved[k];
    }
  } catch (e) { }
  // padRing: 'always' — default: every build spot keeps its inner ring (towers included), so the
  //                     things you can click are always visible
  //          'auto'   — the inner ring only appears when you hover/aim at a spot
  if (HASH.padring !== undefined) o.padRing = String(HASH.padring) === 'always' ? 'always' : 'auto';
  // follow: 'hide' — no "follow the fight" button; double-tap / 0 / F still return the camera
  //         'show' — the button appears whenever you have dragged the view away
  if (HASH.follow !== undefined) o.follow = String(HASH.follow) === 'show' ? 'show' : 'hide';
  // camFollow: 'fixed'  — default: the camera holds the middle of the board; pan/zoom move it
  //            'follow' — the camera drifts towards the fight (how the game used to play)
  if (HASH.camfollow !== undefined) o.camFollow = String(HASH.camfollow) === 'fixed' ? 'fixed' : 'follow';
  // zoom: any value from ZOOM_STEPS (the middle one is the default). Non-ladder values are
  // snapped to the nearest step so the buttons never sit between stops.
  if (HASH.zoom !== undefined) o.zoom = +HASH.zoom || o.zoom;
  o.zoom = ZOOM_STEPS.reduce((b, v) => (Math.abs(v - o.zoom) < Math.abs(b - o.zoom) ? v : b), ZOOM_STEPS[0]);
  // volumes: 0 turns that bus off entirely (music stops the track, the beds go silent).
  //   volMusic — background track (media/happy1.mp3) and the procedural bed behind it
  //   volAmb   — ambience beds: wind, fire, drone
  //   volSfx   — one-shot effects: hits, coins, bells, ui clicks
  const vol = (v, dflt) => { const n = v === undefined ? dflt : +v; return isFinite(n) ? Math.max(0, Math.min(1, n)) : dflt; };
  if (HASH.volmusic !== undefined || HASH.volamb !== undefined || HASH.volsfx !== undefined) {
    o.volMusic = vol(HASH.volmusic, o.volMusic);
    o.volAmb = vol(HASH.volamb, o.volAmb);
    o.volSfx = vol(HASH.volsfx, o.volSfx);
  } else {
    o.volMusic = vol(o.volMusic, 1); o.volAmb = vol(o.volAmb, 0.6); o.volSfx = vol(o.volSfx, 0.6);
  }
  return o;
})();
