# Empire Files: the pipeline playbook

Everything we've learned making and posting Empire Files Shorts. **Add to it every time we learn something**
(newest lessons go in the Changelog at the bottom; fold lasting ones into the sections above).

Channel: **Empire Files** (YouTube, channel id `UCcqpseAlWTQjPMtSyIktFrw`). Business rise-and-fall Shorts.
Next episode number: **#17**.

---

## 1. The format that works (from channel analytics, Dec 2026)

- **Famous brand + one surprising twist + a dollar figure.** e.g. "Marvel: The Heroes Sony Wouldn't Buy for $25 Million".
  Plain titles ("NOKIA KING TO FORGOTTEN") got ~20-40 views; twist titles get hundreds to 1,400+.
- **Near-death comebacks and famous missed deals** do best (LEGO 1,418, Blockbuster 1,047, Apple 620).
  Brands people grew up with beat finance-only topics (Buffett: 148).
- **~32 s long** (match the Marvel Short). New format holds **70%+ average view percentage**; old 42-45 s ones held ~40-46%.
- **End on an A/B debate**, said out loud, plus "COMMENT A OR B" on screen. Comments are still weak (~2 total), so keep
  pushing: ask the question in the voice, pin a comment that starts the debate.
- Subscribers barely move: keep a **"Follow Empire Files for a new business story every day."** line in descriptions. **No "#NN" series numbers anywhere** (not on screen, not in titles or descriptions): owner finds them unappealing (12 Dec 2026).

## 2. Look (Paper Atlas style + the house kit)

- Style: faceless-shorts **Paper Atlas** (parchment, cut paper, crimson + gold, torn-paper captions).
- House kit `kit/ef.js` adds: `header(tag, q)` (crimson question only; no series-number tag, drawn every frame by
  `kit/main.js`), `floor()` (brown ground band the captions sit on), `money`, `big` numbers, `abCards`, `player`, `box`,
  `shoe`, `consoleBox`, `cup`, `store`, `computer`, `copier`, `US` map outline.
- **No brand logos.** Companies are named on paper slips (`K.slip('NIKE', ...)`); products are generic paper shapes.
- **Layout zones:** header owns y < 330. Ribbons at y ≥ 440. Tall things (money stacks, bars) must stop below ~560.
  Captions live at y ~1640 on the floor band. Night washes must start at y 330 (or the crimson header question vanishes).
- **No empty frame longer than ~1 s.** The A/B shot needs a "pre-roll" (the two sides + a big crimson "?") until "Option A".
- Header question ideas: WHO SAID NO? · WHO MISSED OUT? · WHO WALKED AWAY? · WHO SHUT IT ALL? · WHO GAVE IT AWAY?

## 3. Voice and captions

- **Female voice only: `af_heart`, speed 1.0.** Never a male voice (owner said no male voice, 12 Dec 2026). Outro 1.2 → about 30 s for ~75 words.
- **Music: always `"music": "comeback"`** (the Marvel Short's background music, owner's pick 12 Dec 2026). Set `"turn"` in script.json to the line index where the story turns (the music drops there and comes back upbeat).
- **Never end a line on a bare "A." or "B."** Kokoro says "eh?" / "be". Say **"Option A." / "Option B."** (verified with Whisper).
- Caption chunks (`caps`) are matched to spoken words by their **first word**. If the chunk starts with a number written
  differently from how it's spoken ("$2.5 million" vs "two and a half million"), the next chunk's first word must be
  **unique in the line** or it latches onto the wrong word (e.g. "and" in "two **and** a half"). Read the caption table
  `capture.mjs check` prints: any chunk shorter than ~0.4 s is a bug.
- The voice can't act emotions; make it feel human with pacing (gaps after the payoff line: `"gap": 0.55`), sound cues,
  and short punchy lines. Best upgrade: the owner records the voiceover (`words.py --audio`).

## 4. Facts

- Every number checked against a reliable source; list them in `script.json` "sources" and in the description.
- Where sources disagree, use the safer figure and say so in the description (e.g. Air Jordan year one: $126-130M).
- Contested framings ("betrayal") stay out of the narration; say what happened.

## 5. Build steps (Windows, this PC)

1. `powershell -File ~/faceless-shorts/_empire-files/new-episode.ps1 -Number <NN> -Slug <slug>`
2. Write `script.json` (template is pre-filled) and `src/shots.js` (start from the example; one shot per line).
3. `~/.faceless-shorts/venv/Scripts/python.exe <skill>/scripts/voice.py <proj>` then `words.py <proj>`.
4. In the project: `node tools/capture.mjs check` → `sheet review/all.jpg 0.5 10` → **look at every frame** → fix →
   `cues` → `python tools/mix.py .` → `video renders/<name>.mp4`. Cover: `frames review/cover <t>` on the payoff number.
- **Gotchas:** refresh PATH first in each PowerShell call (ffmpeg was installed by winget; without it Whisper silently
  falls back to guessed timings). Write JSON **without a BOM** (PowerShell 5 `Set-Content -Encoding utf8` adds one and
  Python's json rejects it). `bash` = `C:\Program Files\Git\bin\bash.exe`.

## 6. Posting

- **Automated since 2026-12-11:** the **cloud** scheduled task (daily 04:30 UTC; the PC task `empire-files-daily` is paused) follows
  `AUTOMATION.md`: keeps 10 days queued so posting continues while the PC is off, builds up to 2 episodes per run, uploads via Zapier + catbox (owner gave
  standing permission), and logs to `runs.log`. Owner doesn't need to be asked.

- **Time: 07:15 UTC daily = 12:45 PM IST** (the owner's PC is on India time, UTC+5:30). Schedule with `publish_at:
  <date>T07:15:00Z`, one episode per day, the day after the last scheduled one. Audience: India 898 · US 400 · Brazil 275 · Indonesia · Philippines (Dec 1-11).
  Marvel at 07:13 UTC had the fastest start; 12:15 UTC posts did worst. Re-check after a week of 07:15 posts.
- **Preferred upload route (owner's choice, Dec 11): YouTube Studio in the owner's Chrome via Claude in Chrome.** No file
  host at all: studio.youtube.com → Create → Upload videos → `file_upload` the MP4 (limit 10 MB per call; our renders are
  ~7-8 MB) → title, description, tags (Show more), not made for kids → Visibility → **Schedule** (date + time in IST).
  Needs Chrome open with the Claude extension signed in.
- Earlier uploads were also done via Zapier from somewhere the temporary hosts worked (likely a cloud session); from this
  PC they're blocked. Don't spoof user agents or bypass host blocks (refused by policy).
- Zapier route (fallback) `youtube_upload_video`: `privacy_status: private` + `publish_at: <date>T07:15:00Z` **works on this
  channel** (despite Zapier's "Partner only" note). Category **27** (Education), not made for kids, language en.
- The video must be at a URL. On this network: **litterbox → 403**, **uguu.se → DNS fails**. **catbox.moe works but is
  permanent and public, so ask the owner each time** (Dec 11 batch was approved). Verify with a full download (HEAD shows
  Content-Length 0 on catbox; the GET size must match the local file).
- Custom thumbnails can't be set on private uploads; choose the cover frame in YouTube Studio if wanted.
- After uploading, confirm with `videos?part=status,processingDetails` that publishAt is set.

### Posting-time test (running)
- Default slot 12:45 PM IST (07:15 UTC). **Test: #16 at 8:00 PM IST (14:30 UTC) on Wed 16 Dec** (India evening peak +
  Brazil / US-East morning). Compare its first-24h views and avg % watched with #12-#15. Clear win → switch or alternate;
  otherwise keep 12:45 PM. Topic/title matter more than the hour, so give the test slot a strong topic.

## 7. Topic backlog

Used: Nokia, Kodak, BlackBerry, Netflix/Blockbuster ×2, LEGO, Apple/Microsoft, Yahoo/Microsoft, Buffett, Toys"R"Us,
Marvel/Sony, Nike/Jordan, Nintendo/Sony, Starbucks 2008, Xerox/Apple, Excite/Google (#16).

Next up: Pokémon / Game Freak near-collapse · Marvel selling Spider-Man rights · Kodak retold with a twist title ·
Nintendo's love hotels and instant rice era · Netflix nearly selling to Blockbuster (Netflix's side) · Sega quitting consoles ·
Instagram's $1B sale · Decca rejecting the Beatles · Coca-Cola's New Coke.

## 8. Open to-dos

- LEGO Short (T2vPPoGBpEg) has a near-blank thumbnail frame ("to the brick."); give it a real cover.
- After Dec 15: compare #12-#15 retention and comments; adjust format notes above.

---

## Changelog

- **2026-12-11** Built #12-#15, scheduled Dec 12-15 07:15 UTC. Learned: "Option A/B" not bare A/B; header zone y<330;
  A/B pre-roll; caption first-word matching; no-BOM JSON; PATH refresh for ffmpeg/Whisper; temp hosts blocked → catbox
  with permission; publish_at works on this channel.
- **2026-12-11 (later)** Built #16 Excite/Google (32.5 s) with new-episode.ps1 (works). Lessons: a caption chunk starting
  with a common word ("to") can latch onto an earlier one, so start chunks with unique words; props carried by figures
  go ABOVE their heads (box at y≈830 with arm 150), never over faces; discarded props fly off-frame, don't fall onto
  people. Owner chose YouTube Studio (Chrome) as the upload route; #16 is the 8 PM IST posting-time test.
  Reusable bits added to the #16 project: `stamp()` (crimson NO stamp), `tag()` (price tag with cross-out), `tower()`.
- **2026-12-11 (setup)** Owner asked for full automation. Added `AUTOMATION.md`, `runs.log` and the daily scheduled
  task. Channel check: #12-#15 scheduled Dec 12-15 07:15 UTC; #16 built but not uploaded (first run uploads it to the
  Dec 16 14:30 UTC test slot).
- **2026-12-11 (first auto run)** #16 sent to catbox fine, but Zapier `youtube_upload_video` returned "This action has been
  throttled without retry" twice (nothing reached the channel). Treat it as a Zapier task/rate limit: log, stop, retry next
  run. The catbox URL can be reused (check its size again first). Queue was 4 days ahead, so no new episode was built.
