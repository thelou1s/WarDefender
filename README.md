# Light Defender · 守卫光之城

游戏名随语言切换（`card.title`，也就是窗口标题、加载屏和标题卡上显示的名字）：
`zh-Hans` 是 **守卫光之城**，`en` 是 **Light Defender**，`ja` 用 `Light Defender`。桌面端同理——
macOS 的 Finder 名称按系统语言走 `InfoPlist`，窗口标题跟游戏内语言走。

A self-playing 3D isometric tower defense in a single HTML file.

A handful of firelit towers hold the great beacon of a ruined keep against endless columns of monsters, across five lands from a dark mountain pass to a snowfield, a bog, a lava scar and a desert at dusk. An AI commander plays from the moment the page loads, and you can take over at any time.

**[Play it in your browser](https://kevintngo.github.io/cinderwatch/)** · [Watch 20 seconds of gameplay](https://kevintngo.github.io/cinderwatch/media/gameplay-20s.mp4)

![A bone giant falls apart between the towers](media/screenshot.jpg)

## What is in it

- **Four towers, three levels each**, raised piece by piece inside scaffolding: archer tower, bombard, storm spire and guard post.
- **Twenty kinds of monster**, each with its own model and trick. Skeletons, giant rats, slimes that split, shield-bearing knights and bats are joined by:
  - ghouls that run faster as they are hurt, dire wolves, and cave spiders and scarabs that slip past the guards
  - sappers whose powder keg blows up friend and foe, and wraiths that arrows and swords pass through while they fade
  - war drummers that speed up everything near them, and necromancers that raise more skeletons
  - bog toads, mummies that burst into scarabs, and brood mothers that burst into spiders
  - trolls that heal, stone golems that shrug off arrows, and gargoyles and glowing wisps in the air
- **A boss on every fifth wave, one per land**: the Bone Giant, the Frost Jotun that freezes towers, the Brood Queen, the Magma Colossus and the Buried King, with the Ogre waiting on a second visit to Ashen Pass. Each land also favors its own monsters, and tints some of them to match.
- **Battlefields that rebuild themselves.** After each boss the slab crumbles away and a new one, with a different road, assembles out of the dark.
- **Five lands.** Each new battlefield is in the next one: Ashen Pass, Frostfall (snow, a frozen stream and falling snow), Mirefen (bog pools, willows, glowing mushrooms and fireflies), Emberscar (a lava river, charred trees and ash) and Duskmesa (dunes, palms and an oasis). A page opened without a seed starts in a random one.
- **Light as the main character.** A flickering beacon, a brazier on every tower, flaming arrows, cannon flashes and chain lightning, with moving shadows.
- **A miniature look.** The scene is drawn at about half resolution, then given an ordered dither, a depth-aware tilt-shift blur, a vignette and film grain.
- **No asset files.** Every model, texture and sound is generated in code.
- **Small comforts.** The first time each monster appears, a line says what it does. Tower menus show what the next level brings. The wave plate shows the gold for calling a wave early. Your best wave and your mute setting are remembered.

![Frostfall, Mirefen, Emberscar and Duskmesa](media/biomes.jpg)

![The battlefield breaking apart](media/crumble.jpg)

## Controls

The game needs no input. Your first command puts you in charge, and the AI commander stays out until you hand the battle back.

| Input | Action |
| --- | --- |
| Hover a pad or tower | Highlight it and show its range |
| Click or tap an empty pad | Open the build menu |
| Click or tap a tower | Upgrade or sell |
| `1` to `4` | Pick a tower kind |
| `U` | Upgrade the hovered or selected tower |
| `X` | Sell the selected tower (press twice, or click Sell twice, to confirm) |
| `Space` | Call the next wave early |
| `C`, or click the commander plate | Hand command back to the AI, or take it |
| `M` | Mute (remembered for next time) |
| `P` | Pause; you can still look around and build |
| `Tab` | Game speed: 1x, 2x, 3x |
| Mouse wheel or trackpad pinch | Zoom toward the pointer |
| `+` and `-`, or the buttons in the corner | Zoom in and out |
| Drag the ground, arrow keys or `W` `A` `S` `D` | Move the view |
| Double-click the ground | Zoom in there; again to zoom back out |
| `F`, `0`, or the Follow the fight button | Hand the view back to the camera |
| `Esc` | Close the menu |
| Gamepad | Stick or D-pad selects a pad, A opens and confirms, B closes, X upgrades, Y calls the next wave |

Browsers keep audio off until a gesture, so the first click, tap or key press turns the sound on.

### On a phone or tablet

The game plays in portrait and in landscape, and follows the screen when it turns.

| Touch | Action |
| --- | --- |
| Tap an empty pad | Open the build menu |
| Tap a tower in the menu | Show what it does and its range; tap it again to build |
| Tap a built tower | Upgrade, or sell (sell asks for a second tap) |
| Tap the wave plate | Call the next wave early |
| Tap the commander plate | Hand command back to the AI, or take it |
| Drag | Move the view |
| Pinch, or the + and - buttons | Zoom, out to the whole battlefield |
| Double-tap the ground | Zoom in there; again to zoom back out |
| Follow the fight | Hand the view back to the camera |
| The buttons along the bottom | Pause, game speed, sound, zoom and, where the browser allows it, full screen |

The layout keeps clear of notches and home indicators, buttons are sized for fingers, the screen is asked to stay awake while the game is open, and sound stops when the page is in the background. Added to the home screen, it opens full screen.

The browser's own double-tap and pinch zoom are turned off on the page, so the view can never get stuck zoomed in; zooming is done by the game, and every way in has a way back out.

Touch was tested with Chrome's phone emulation, not on real phones. Gamepad input has not been tested on real hardware.

## Run it

Open `index.html`. It works from `file://` with no server, no build step and no network.

## Build it

```bash
python3 tools/build.py
```

This joins `src/*.js` into `index.html` and inlines three.js from `vendor/`.

## Music

`media/happy1.mp3` (310 KB, LAME VBR ≈165 kb/s stereo 44.1 kHz, 14.9 s — encoded from the original
16-bit stereo wav with `ffmpeg -c:a libmp3lame -q:a 3`, 8.5× smaller so it starts far sooner) loops behind
everything. It is played by
an `<audio>` element, not decoded into the WebAudio graph, because a media element still loads from
`file://` — the "double-click index.html" path keeps working. The track starts the moment the sound
switch is on (first click unlocks audio *and* starts it, `M` toggles it) and stops whenever the world
does: the pause button (and `P`) freeze the track along with the simulation, muting silences it, and a
backgrounded tab pauses it. Unpausing picks the track up where it left off rather than restarting it.
The three bus levels (music / ambience / effects) ship at 100% / 60% / 60% and are editable on the
engine page (数值 → 音量); 0 means that bus is off. If the `media/` folder is missing next to `index.html` the game is simply silent —
everything else still runs. On GitHub Pages the folder ships with the site.

## Version

`0.1.20`. **Every change bumps the patch by `+0.0.1`** (see `AGENTS.md`). It lives in one place,
`src/00-util.js` (`const VERSION = '0.1.20'`); `tools/build.py`
stamps it into the loading screen (`V0.1.0` under the beacon line) and `window.__wd.VERSION`
exposes it to the test harness. Nothing is printed in the HUD.

## Layout

| Path | Contents |
| --- | --- |
| `index.html` | The built game |
| `src/00-util.js` | Math, random numbers, noise |
| `src/10-gfx.js` | Procedural textures, the lit material, the geometry builder |
| `src/20-post.js` | Renderer and post-processing |
| `src/29-biome.js` | The five lands: palettes, light, weather and water settings |
| `src/30-layout.js`, `31-terrain.js`, `32-props.js`, `33-flora.js` | Road, stream and pad layout, terrain, scenery, plants and props of each land |
| `src/40-fx.js`, `41-weather.js` | Lights, particles, lightning, decals, snow, ash, dust and fireflies |
| `src/50-rig.js`, `51-bestiary.js` | Characters built from instanced parts, debris, the models of the later monsters |
| `src/60-towers.js`, `61-monsters.js`, `62-game.js` | Towers, monsters and the crowd, waves and the AI commander |
| `src/70-pixelfont.js`, `72-ui.js` | Pixel font (with a system-font fallback for non-Latin text), HUD, menus, input |
| `src/03-strings.js`, `05-i18n.js` | Shipped UI strings and the tiny `T()` lookup layer |
| `src/80-audio.js` | Synthesized sound |
| `src/90-main.js` | Camera and main loop |
| `tools/` | Build script and test tools |
| `site/` | The project's landing page, served by GitHub Pages |

## Where it runs

The build is published by GitHub Pages: <https://theutopia.net/WarDefender/> plays the
current `index.html`, and <https://theutopia.net/WarDefender/site/> is the project page.
Both come from the same single-file build, so opening `index.html` from disk is the same
game.

## Language

All interface text goes through `T('key', { n: 3 })` and lives in `src/03-strings.js`
(`window.WD_STRINGS`). `src/05-i18n.js` picks the language — `?lang=`, then
localStorage `wardefender.lang`, then the browser — and falls back to English for any
missing key. The pixel font only covers ASCII, so unknown glyphs are drawn with a
system font; that is what makes Chinese and Japanese readable without a second atlas.

`python3 tools/engine/catalog.py` regenerates the bundled strings from the catalogue, and
the engine page below edits them. To change one line quickly, put a bundle in
localStorage `wardefender.i18n` (the engine page does this) — no rebuild needed.

## Ship it (Steam)

The web build is the game; `desktop/` wraps it with Electron so Steam has a native executable per
platform. `steam/` holds the SteamPipe scaffolding.

```bash
cd desktop && npm install          # once
npm run dist:win                   # NSIS installer + zip + win-unpacked  (Steam uploads win-unpacked)
npm run dist:mac                   # dmg + zip for arm64 and x64
./steam/upload.sh                  # stage steam/content/{windows,macos} for steamcmd
```

Artifacts land in `dist/` (gitignored): `LightDefender-<ver>-win-x64-setup.exe`,
`LightDefender-<ver>-win-x64.zip`, `LightDefender-<ver>-mac-{arm64,x64}.dmg`, matching `.zip`s, plus the
unpacked trees. `steam/README.md` has the full release order, the `APPID`/`DEPOTID` placeholders and
what is (and is not) wired for Steamworks yet.

## Engine page

Options changed there are pushed to `localStorage['wardefender.opts']` on every drag, stamped with
the build id (`__v`). A game tab on the same origin applies them live through a `storage` listener —
no reload — and `应用到游戏` is what bakes them into `src/04-opts.js`. A stored copy written by a
different build is ignored, so a rebuilt default never loses to a stale tab.

The 音频 tab auditions all 31 synthesised sounds from a ▶ next to each row. It loads the game's own
`src/80-audio.js` into the page (the only global that file reads is `OPTS`, so the page hands it a
live shim of its slider values), which means what you hear is the real voice, tail and reverb rather
than a lookalike; the ambience beds are muted for the audition so a quiet one-shot stays audible.


`tools/engine/` is a parameter and asset editor for the game. Its first tab is the
language table: coverage per language, `{n}` placeholder checks, length budgets, an
in-game preview, JSON import/export, a **play the game** button (`⌘G`) that opens the game
with the draft active, and a one-click "apply to game" that writes `src/03-strings.js` and
rebuilds `index.html`.

```bash
python3 tools/engine/serve.py      # then open http://127.0.0.1:8787/
```

Its 模型 tab lists every independent model in the game (towers × 3 levels, monsters, units,
structures, the five pure terrain boards, props, projectiles) with a rendered thumbnail, a localized name and description,
and a one-click **导出 GLB** button per row. Terrain boards carry only the terrain itself; the
地形 row's **场景** button shows the placement list of the models that stand on it (and exports it as
JSON). The page reads generated assets under `tools/engine/models/`; regenerate them with
`node tools/engine/gen-models.js`.

See [tools/engine/README.md](tools/engine/README.md) for the data flow and the roadmap for
the numbers, assets, audio and runtime tabs.

## Options the engine page can flip

`src/04-opts.js` is the tiny runtime switchboard; the engine page (`tools/engine`, 资源 tab)
writes it and `tools/engine/serve.py` bakes the chosen defaults into the file, so a rebuilt
`index.html` keeps them. Precedence: URL → `localStorage['wardefender.opts']` → `OPTS_DEFAULTS`.

| option | values | effect |
| --- | --- | --- |
| `volmusic` / `volamb` / `volsfx` | 0 – 1 | bus levels: `volmusic` is the `media/happy1.mp3` track (1 = the shipped level, 0 stops it), `volamb` the wind/fire/drone beds (0.6), `volsfx` the one-shots (0.6). Any of them at 0 is silence for that bus. The engine page (数值 → 音量) edits the same three numbers. |
| `padRing` | `always` (default) · `auto` | the inner ring marks a spot as yours and clickable: with `always` every build spot keeps it — empty ones at r=1.5, occupied ones ringed at r=1.95 around the tower. The outer range ring is unaffected. |
| `follow` | `hide` (default) · `show` | whether the **button** exists, nothing more. With `hide` the camera still comes back on `0` / `F` / a double-tap; `show` puts the button in the bar. |
| `camFollow` | `fixed` (default) · `follow` | whether the **camera** drifts toward the fight. `fixed` pins it to the middle of the board — only your own pan/zoom moves it. |
| `zoom` | any value from `ZOOM_STEPS` (`0.7 · 0.85 · 1 · 1.2 · 1.45`), default `1` | the zoom rung the view starts on, and the ladder `+` / `-`, the wheel, the bar buttons and the keys step through. `1` is the framing the game always had. |

## When the GPU takes the context away

Browsers drop a WebGL context when the GPU process dies (out of memory, driver reset, tab
backgrounded too long). The game used to keep its loop running into the dead context — a
black screen that still burns CPU. Now:

- `webglcontextlost` stops the loop (`_alive = false`), silences the ambience and shows the
  same explanation page as a failed boot, with a 重试 button;
- `webglcontextrestored` reloads the page, which rebuilds everything cleanly.

## If the page says it needs WebGL 2

That screen is the game's own catch: `new THREE.WebGLRenderer()` threw, and three r170 has
no WebGL 1 fallback. It is not about the version of the browser — Chrome 158 can fail to
create a context when its GPU process cannot bring up the Metal path. To tell the two cases
apart, run this in the console of the failing tab:

```js
document.createElement('canvas').getContext('webgl2')
```

`null` means the browser cannot give any page a WebGL 2 context, so 3D pages everywhere will
fail. The page now lists the three things worth trying (quit the browser fully, restart the
machine, check `chrome://gpu`), plus a retry button. As a stopgap Chrome can be started on
the CPU rasteriser with `open -na "Google Chrome" --args --user-data-dir=/tmp/soft --use-angle=swiftshader`,
which is slow and warm but draws the game.

## Development tools

Both tools drive headless Chrome and need Node 22 or newer. Set `CHROME` if Chrome is not in the default macOS location, and `FFMPEG` if `ffmpeg` is not on your path.

`ANGLE=metal` (the default) uses the GPU; `ANGLE=swiftshader` falls back to software
rendering, which is handy when the GPU context is unhappy but pins several CPU cores while
a page is open. Either way both scripts kill their browser and delete its profile on exit,
including on errors and on `SIGINT`/`SIGTERM`, and leave a detached reaper behind so even a
`SIGKILL`ed run does not leave a page rendering in the background. If you ever see an idle
`--headless=new … --user-data-dir=…/wardefender-*` process, it is a leftover from an older
build of these tools: `pkill -9 -f 'user-data-dir=.*wardefender-'` clears it.

```bash
node tools/cdp.js "seed=4&ff=30" wait:2000 shot:battle eval:"__wd.G.lives"
```

`cdp.js` also takes `save:PATH:EXPR`, which evaluates `EXPR` (a base64 string) and writes the bytes to
`PATH` — that is how the `.glb` exports below are produced without a browser window.

`cdp.js` runs the game in real time and accepts `wait`, `shot`, `eval`, `click`, `move` and `key` steps. Screenshots go to `tools/shots/`. With `MOBILE=1` (and `DPR=3` for a phone's pixel density) it emulates a touch screen of the given size and also accepts `tap`, `drag`, `pinch`, `rotate` and `safe` steps:

```bash
MOBILE=1 DPR=3 node tools/cdp.js "seed=4" 390,844 wait:2000 tap:195,500 shot:phone rotate:844,390 shot:phone-wide
```

```bash
node tools/record.js scan 4 200
node tools/record.js capture 4 5130-5490,9870-10230 out.mp4
```

`record.js` steps the game at a fixed 1/60 s, so a seed always replays the same way. `scan` logs what happens when, `stills` saves frames, and `capture` writes a video of the given frame ranges with the game's own audio.

URL flags, for example `index.html#seed=4&fps=1`:

| Flag | Effect |
| --- | --- |
| `seed=N` | Fix the battlefield and the run (starts in Ashen Pass) |
| `biome=NAME` | Start in `ashen`, `frost`, `fen`, `ember` or `dunes` |
| `level=N`, `k=N` | Start at a later battlefield or wave |
| `ff=S` | Fast-forward S seconds before the first frame |
| `fps=1` | Show frame rate and draw calls |
| `nodof=1` | Turn off the tilt-shift blur |
| `noscale=1` | Turn off automatic resolution scaling |
| `aa=0..1` | Override upscale smoothing (default follows the pixel ratio: 0 on a 1x screen, 1 on a 3x screen) |
| `eco=1` | 省电/省显存模式：阴影贴图减半（moon 1024²、beacon 512²）、帧率封顶 60 |
| `zoom=1.2` | 起始视野档位（`0.7 / 0.85 / 1 / 1.2 / 1.45`，非档位值会吸附到最近档） |
| `follow=show` | 显示「跟随战场」按钮（默认隐藏；只管按钮，不改变镜头行为） |
| `camfollow=follow` | 恢复「镜头自动飘向战场」；默认是 `fixed`（钉在原地） |
| `padring=auto` | 关掉常亮内圈（默认是 `always`：每个塔位常亮，含已建塔） |
| `noaa=1` | Turn the upscale smoothing off entirely |
| `noopt=1` | Refresh every shadow map every frame and blur every pixel, for comparing speed |
| `lang=CODE` | Force a UI language (`en`, `zh-Hans`, `ja`, …) |
| `manual=1` | Do not start the loop (used by `record.js`) |

## Export the map to Blender

Everything on screen is built at runtime out of `Soup` vertex buffers — there are no model files
in the repo, and the bundled three.js has no `GLTFExporter`. `src/95-export.js` therefore hand-writes
a glTF 2.0 container (one binary chunk: positions, normals, vertex colours, indices) and exposes it
as a dev tool. Blender imports the result with **File → Import → glTF 2.0 (.glb)**; the palette
survives as a `COLOR_0` attribute that Blender's importer wires into each material's base colour.

```bash
# whole board as it stands (terrain, props, towers, monsters) → exports/
node tools/cdp.js "seed=4&ff=20" wait:9000 save:exports/lightdefender-board.glb:"__wd.exportGLBBase64()"

# only the towers: build one of each, then hand the exporter a keep() predicate
node tools/cdp.js "seed=4&ff=26" wait:9000 \
  eval:"['archer','bombard','spire','guard'].forEach((k,i)=>__wd.build(i*2,k,2))" wait:800 \
  eval:"(()=>{const keep=new Set(__wd.G.towers.map(t=>t.group));window.__keep=o=>{for(let n=o;n;n=n.parent)if(keep.has(n))return true;return false};return 1})()" \
  save:exports/lightdefender-towers.glb:"__wd.exportGLBBase64({keep:__keep})"
```

In the browser: `__wd.downloadGLB('board')` from the console, or open the page with `?export=1` and it
downloads itself once the board is up. `__wd.exportGLB({ keep })` returns the bytes plus stats
(`nodes`, `meshes`, `materials`, `tris`, `bytes`, `skipped`).

Two exports ship in `exports/`: `lightdefender-board.glb` (330 nodes, 96k triangles, 10.0 MB) and
`lightdefender-towers.glb` (29 nodes, 9.5k triangles, 1.1 MB, all four towers at level 2 with their
build scaffolding still up — that is the live state, not a model sheet).

What does not survive the trip, by design:

- **Shader-mixed surfaces** (water, lava pools) carry no vertex colours and a white base colour, so
  they export as a single flat tint approximating the pond.
- **Particles, weather and the post chain** are `ShaderMaterial` quads the exporter skips.
- **Node names are generated** (`part@7`, `mesh@3`) because the game builds meshes without names;
  rename in Blender once and the hierarchy stays.
- Nothing is UV-unwrapped: the game paints with vertex colours, so retexturing means projecting or
  baking first.

`src/95-export.js` is pure export code — the game never calls it, and it costs one script tag.

## License

[MIT](LICENSE). The build includes [three.js](https://threejs.org) r170, also MIT ([notice](vendor/LICENSE-three.txt)).
