# desktop/ — the Electron shell

`main.js` opens one window on `game/index.html`; `preload.js` is empty on purpose (the seam for a
future Steamworks bridge). The game files are staged from the repo root by
`tools/stage-desktop.js`, never edited here.

```bash
npm install          # once
npm start            # stage + run the shell against the current build
npm run dist:win     # NSIS installer + zip + win-unpacked (Steam uploads win-unpacked)
npm run dist:mac     # dmg + zip for arm64 and x64
```

`package.json` → `build` holds the electron-builder config: app id, artifact names, icons in
`build/`, and the target lists. Bump `version` here together with `src/00-util.js` when releasing —
`tools/build.py` does not touch this file.
