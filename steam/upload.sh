#!/usr/bin/env bash
# Collect the built artifacts into Steam's content roots, then (optionally) push them with steamcmd.
#
#   ./steam/upload.sh              # only stage the folders
#   STEAM_USER=you ./steam/upload.sh --push
#
# Editing APPID/DEPOTID: the .vdf files next to this script carry placeholders; set them once.
set -euo pipefail
cd "$(dirname "$0")/.."

DIST=dist
OUT=steam/content

rm -rf "$OUT"
mkdir -p "$OUT/windows" "$OUT/macos"

# Windows: the NSIS installer is for humans; Steam wants the *unpacked* build.
if [ -d "$DIST/win-unpacked" ]; then
  cp -R "$DIST/win-unpacked/." "$OUT/windows/"
else
  echo "!! dist/win-unpacked missing — run: cd desktop && npm run dist:win" >&2
fi

# macOS: the .app bundle, zipped by Steam itself; keep the bundle intact.
for app in "$DIST"/mac*/*.app; do
  [ -e "$app" ] || continue
  cp -R "$app" "$OUT/macos/"
done
[ -d "$OUT/macos" ] && ls "$OUT/macos" >/dev/null || echo "!! no .app found — run: cd desktop && npm run dist:mac"

echo "staged:"
du -sh "$OUT/windows" "$OUT/macos" 2>/dev/null || true

if [ "${1:-}" = "--push" ]; then
  : "${STEAM_USER:?set STEAM_USER=<your steam account>}"
  steamcmd +login "$STEAM_USER" \
    +run_app_build "$(pwd)/steam/scripts/app_build_windows.vdf" \
    +run_app_build "$(pwd)/steam/scripts/app_build_macos.vdf" +quit
fi
