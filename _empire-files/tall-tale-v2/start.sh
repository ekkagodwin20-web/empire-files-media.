#!/bin/bash
# New Tall Tale 3D v2 project: SKILL=<faceless-shorts folder> bash start.sh <short-name>
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"; export SKILL="${SKILL:-$(cd "$HERE/../.." && pwd)/skill}"; NAME="${1:?short name}"
D="$(bash "$SKILL/scripts/new_video.sh" tall-tale "$NAME" | head -1)"
cp "$HERE/main.js" "$HERE/shots.netflix.js" "$D/src/"; mv "$D/src/shots.netflix.js" "$D/src/shots.js"
cp "$HERE/captions.js" "$D/src/core/"; cp "$HERE"/{narrate,align,mix2}.py "$D/tools/"; cp "$HERE/script.netflix.json" "$D/script.json"
echo "$D"
