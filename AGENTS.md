# Working notes for this repo

## Version bumps — required

Every change that lands (a fix, a feature, a tuning pass) bumps the patch number by `+0.0.1`
and ships in the same commit as the change:

1. edit `src/00-util.js` → `const VERSION = 'x.y.z';`
2. `python3 tools/build.py`
3. commit the bump together with the change (message: the change, plus "Bump to x.y.z")

The number lives in that one line. `tools/build.py` stamps it into the loading screen, and
`window.__wd.VERSION` exposes it to the harness, so nothing else needs editing.

Also bump the `?v=` suffix on the six asset URLs in `tools/engine/index.html` (`engine.css`,
`i18n.js`, `data.js`, `models.js`, `80-audio.js`, `app.js`) to the same version: GitHub Pages caches those for
10 minutes, and the stamp is what makes a release visible without a hard refresh.

## Before you commit

- `python3 tools/build.py /tmp/check.html && diff -q index.html /tmp/check.html` — the checked-in
  `index.html` must match what `src/` builds.
- Play a wave or two (`node tools/record.js scan <seed> <seconds>`), or at least `node tools/cdp.js`.
  Both scripts refuse to start under 700 MB free RAM and clean up their own headless browser;
  keep it that way (`MIN_FREE_MB=0` skips the gate, `ANGLE=swiftshader` is the software fallback).
- Do not leave a headless Chrome behind. `pgrep -f 'user-data-dir=.*wardefender-'` must be empty.

## Engine page

Regenerating the engine's model catalogue after changing a model recipe: `node tools/engine/gen-models.js`
(writes `tools/engine/models.js`, `tools/engine/models/thumbs/`, `tools/engine/models/glb/`).

`tools/engine/` edits live state that ships with the game: `python3 tools/engine/serve.py` then open
`http://127.0.0.1:8787/`. Options written there land in `src/04-opts.js` (`// @opts-defaults`) and
local strings land in `src/03-strings.js`; both rebuild `index.html` through `tools/build.py`.
