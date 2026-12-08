# Shipping Light Defender (守卫光之城) on Steam

Two builds, one codebase. The game itself is `index.html`; the desktop shell in `desktop/` wraps it
with Electron so Steam has a native executable to launch on each storefront platform.

## What is produced

| Target | Command | Artifact |
| --- | --- | --- |
| Windows x64 | `cd desktop && npm run dist:win` | `dist/LightDefender-<ver>-win-x64-setup.exe` (installer), `…-win-x64.zip`, `dist/win-unpacked/` (what Steam uploads) |
| macOS (arm64 + x64) | `cd desktop && npm run dist:mac` | `dist/LightDefender-<ver>-mac-arm64.dmg`, `…-mac-x64.dmg`, matching `.zip`s, `dist/mac*/Light Defender.app` |

Steam does **not** take the installer or the DMG: it takes the unpacked tree (`win-unpacked/`) and the
`.app` bundle. `./steam/upload.sh` stages exactly those into `steam/content/{windows,macos}`.

## Order of operations for a release

1. `python3 tools/build.py` — ships a fresh `index.html` from `src/`.
2. `cd desktop && npm run dist` — builds both platforms (needs the toolchain notes below).
3. `./steam/upload.sh` — stages `dist/win-unpacked/` and `dist/mac*/Light Defender.app`.
4. Set `APPID` / `DEPOTID` (Windows) and `DEPOTID_MAC` in `steam/scripts/*.vdf` — the numbers live
   in Steamworks → App Admin → SteamPipe → Depots.
5. `STEAM_USER=<you> ./steam/upload.sh --push` — runs `steamcmd` for both app builds.
6. In Steamworks: set the build live on the default branch, then install from your own library to
   verify a clean machine boot.

## What is wired up already

- `steam/steam_appid.txt` = `480` (Spacewar). Drop the real app id in here while testing locally so
  the client recognises the executable; Steam ignores the file when it launches the game itself.
- The shell is a single window with no menu, `F11` fullscreen, `Esc` to leave fullscreen, one
  instance only, and external links opened in the system browser.
- Game saves are `localStorage` (best wave, seen monsters, language, options) inside the app's user
  data directory, so they persist per Steam user. There is no cloud sync yet — if you want Steam
  Cloud, add a `steam_autocloud.vdf` and mirror that directory in the app manifest.

## Steamworks SDK / overlay

The Electron overlay needs the SDK loaded in-process. Nothing is wired for that yet: `desktop/preload.js`
is the single place to add `steamworks.js` (achievements, stats, overlay) once the app id exists.
Until then the overlay will not hook, and that is expected — the game runs fine without it.

## Store art

Steam wants separate capsule images (header 460×215, small capsule 231×87, main capsule 616×353,
vertical 374×448, library 600×900, plus screenshots 1920×1080). `desktop/build/icon.png` (1024×1024)
is the app icon, not a capsule; the capsules are an art task, and `site/img/*` plus
`tools/shots/*.png` are good source material.

## Toolchain notes

- **macOS build** works on any Mac with Xcode command line tools; it is built ad-hoc signed (no
  Developer ID). Gamers will get the "unidentified developer" prompt on direct download, but Steam's
  client launches it without that prompt. For notarised distribution, set `CSC_LINK`/`CSC_KEY_PASSWORD`
  or `APPLE_ID`+`APPLE_APP_SPECIFIC_PASSWORD`+`APPLE_TEAM_ID`.
- **Windows build from macOS** uses `electron-builder`'s prebuilt NSIS and does not need Wine for the
  targets configured here. Windows code signing (`CSC_LINK`) is optional for Steam but stops
  SmartScreen warnings on the standalone installer.
- `electron-builder` caches ~250 MB of Electron binaries in `~/Library/Caches/electron`.
