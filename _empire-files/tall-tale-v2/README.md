# Tall Tale 3D v2 (Empire Files daily style from 29 Dec 2026)

Austin approved this on 28 Dec 2026. Worked example: the Netflix/Qwikster Short (`script.netflix.json`, `shots.netflix.js`).

## Build
```
export SKILL=<faceless-shorts folder>          # this repo's skill/ works too
bash $SKILL/scripts/setup.sh                   # Whisper failing is expected
uv pip install --python ~/.faceless-shorts/venv/bin/python pocketsphinx
D=$(bash _empire-files/tall-tale-v2/start.sh <name>); cd "$D"; PY=~/.faceless-shorts/venv/bin/python
# write script.json, then:
$PY tools/narrate.py && $PY tools/align.py     # voice + word times (replaces voice.py / words.py)
# rewrite src/shots.js for the new story, then:
export SOFTWARE_GL=1
QS='&res=0.5&aa=0&shadow=1024' node tools/capture.mjs check
node tools/capture.mjs cues && $PY tools/mix2.py          # replaces mix.py; keep mix.py, mix2 loads its effects
QS='&res=0.5&aa=0&shadow=1024' node tools/capture.mjs sheet review/all.jpg 0.5 10     # look at every frame
QS='&res=1&aa=2&shadow=2048' node tools/capture.mjs video renders/<Name>.mp4          # 30 fps, full 1080x1920
```
The full-quality render is slow without a GPU: run it in the background and allow about 40 minutes. If it can't finish,
use `res=0.8&aa=0` before ever falling back to Paper Atlas.

## script.json
- `voice_blend`: 70% af_heart + 30% af_bella. Every line has its own `speed` (0.92-1.10) and `gap`: slower on reveals, quicker on banter.
- `reveals`: line numbers where the music stops dead, then a boom lands. Give the line before each one a `gap` of about 0.2-0.24.
- `music_plan`: `[[line, mood]]`, moods `happy` `sneaky` `dark` `win`. Follow the story's turns.
- `say`: words the aligner doesn't know, split into ones it does (`"netflix": ["net","flicks"]`). Respell odd names in `text`, keep the real spelling in `caps`.
- `caps`: chunks split by `|`; `*` makes a chunk big and gold. One or two per line.

## Story: it must feel complete
Told in time order, never "rewind". About 80-90 words, 28-31 s, 15-17 short lines:
1. The good life, in one line (what people loved). 2. The mistake, with its number as a reveal.
3. People react. 4. The boss makes it worse (a second reveal). 5. A dry aside of 1-3 words ("Yeah... seriously.").
6. The low point, with a number. 7. WHY he did it, or the hunch that was right. 8. The comeback, with a number against a rival.
9. A closing verdict of 6 words or fewer that sums up the whole story ("Right idea. Terrible name.").
Write it like telling a friend: "so", "but", "then", "and somehow". Each line must cause the next one.
The last line is a finished thought. No unfinished loop sentence and no spoken tease; the picture alone returns to frame 0.

## Look
- Frame 0: action already happening, plus a yellow question slab at the top. No fade-in.
- A new shot every 1-2 s, each with a camera move; shake, light rays and a flash on every hit; faces react in every shot.
- Every number is big on screen and moves (counter, towers, crowd leaving).
- Keep text between y 200 and y 1500: YouTube's buttons cover the bottom.
- Vary sets, colours and jokes between Shorts. Don't reuse the Netflix scenes as a template: YouTube's July 2026 policy targets repetitive template videos.
- No real logos; brand names as plain text only. The boss is a generic cartoon, not a likeness.
