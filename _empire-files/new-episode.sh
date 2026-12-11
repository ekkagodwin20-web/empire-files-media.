#!/bin/bash
# Empire Files: start a new episode in the repo (Linux / cloud version of new-episode.ps1).
#   bash _empire-files/new-episode.sh 17 pokemon-gamefreak
set -eu
N="${1:?number}"; SLUG="${2:?slug}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; HERE="$ROOT/_empire-files"; NAME="ef$N-$SLUG"; PROJ="$ROOT/$NAME"
[ -e "$PROJ" ] && { echo "$PROJ already exists; not overwriting" >&2; exit 2; }
bash "$ROOT/skill/scripts/new_video.sh" paper-atlas "$NAME" --dir "$ROOT" >/dev/null
cp "$HERE/kit/ef.js" "$HERE/kit/main.js" "$PROJ/src/"
cp "$HERE/kit/shots.example.js" "$PROJ/src/shots.js"
sed "s/#NN/#$N/" "$HERE/kit/script.template.json" > "$PROJ/script.json"
echo "$PROJ ready. Next: write script.json + src/shots.js (see PLAYBOOK.md)."
