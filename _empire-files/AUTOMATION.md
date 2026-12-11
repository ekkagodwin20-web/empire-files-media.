# Empire Files: unattended daily run

This is the checklist the cloud scheduled task follows. The owner gave standing permission on
2026-12-11 to build, upload and schedule Empire Files Shorts without asking, including hosting the MP4 publicly (the repo's
`media` branch, or catbox.moe from the PC) so Zapier can fetch it. Read `PLAYBOOK.md` first every run: it has the format, look, voice, facts
and posting rules, and it wins if anything here disagrees.

## Goal of each run

YouTube publishes scheduled videos by itself, so the PC only has to be on to **build and upload**. Keep a big buffer
so the channel keeps posting while the owner's PC is off or offline:
**target 10 future days scheduled**, one Short per day at **07:15 UTC** (12:45 PM IST).

The task runs every 4 hours. Each run:
- first uploads any finished-but-not-uploaded episodes;
- then, if fewer than 10 future days are scheduled, builds and uploads **up to 2 new episodes** (one at a time,
  each fully checked before the next);
- if the queue is already 10+ days ahead, only checks and logs (one short line).

If `runs.log` shows another run started less than 3 hours ago and has no finish line, assume it's still going:
log "skipped, previous run active" and stop.

## Steps

1. **Read state.** `PLAYBOOK.md` (next episode number, used topics, backlog, lessons) and the tail of `runs.log`.
2. **Read the channel queue** with Zapier `youtube_make_api_get_request`:
   `search?part=snippet&forMine=true&type=video&order=date&maxResults=25`, then
   `videos?part=status&id=...` for the newest ones. Note every `publishAt` in the future.
3. **Upload anything already built.** Any `~/faceless-shorts/ef<NN>-*/renders/*.mp4` whose title isn't on the channel
   gets uploaded first (step 7) into the next free slot. Exception: **#16 Excite/Google goes in the posting-time test
   slot, 2026-12-16T14:30:00Z**, as the playbook says.
4. **Pick a topic** from the PLAYBOOK backlog (first unused, unless it can't be sourced). It must fit the format:
   famous brand + one surprising twist + a dollar figure, ending on an A/B debate.
   If fewer than 5 topics are left in the backlog, research and add new ones first (famous brands, near-death
   comebacks, famous missed deals; never one already in "Used").
5. **Fact-check with the web** (WebSearch): every number and date needs **two reliable sources** (major press, company
   filings, museums, books). Where they disagree, use the safer figure and say so in the description. If a topic
   can't be sourced this way, skip it, note why in `runs.log`, and take the next one. No contested framings.
6. **Build**, exactly as PLAYBOOK section 5:
   - `powershell -File ~/faceless-shorts/_empire-files/new-episode.ps1 -Number <NN> -Slug <slug>`
   - write `script.json` (about 75 words, ~32 s, "Option A." / "Option B.", unique first words for caption chunks)
     and `src/shots.js` (start from `kit/shots.example.js` and reuse bits from earlier episodes like ef16's
     `stamp()`, `tag()`, `tower()`).
   - voice: find the skill folder the same way `new-episode.ps1` does (newest `faceless-shorts` folder under
     `%LOCALAPPDATA%\Claude-Data` that has `scripts\new_video.sh`), then
     `~/.faceless-shorts/venv/Scripts/python.exe <skill>/scripts/voice.py <proj>` and `words.py <proj>`.
   - in the project: `node tools/capture.mjs check`, then `sheet review/all.jpg 0.5 10`.
   - **Look at every frame of the sheet yourself.** Fix overlaps, props over faces, empty frames longer than ~1 s,
     anything in the header zone (y < 330), captions shorter than ~0.4 s in the check table. Re-check after fixing.
   - `cues` → `python tools/mix.py .` → `video renders/<name>.mp4`; cover with `frames review/cover <t>` on the payoff.
   - Gotchas: refresh PATH at the start of every PowerShell call; write JSON without a BOM.
7. **Upload (Zapier route).** Zapier needs the MP4 at a public URL. Use the repo's `media` branch on GitHub
   (works from the cloud; catbox.moe is blocked there):
   - in a separate worktree of branch `media`: copy the MP4 to `shorts/<name>.mp4`, commit, `git push origin media`.
   - URL: `https://raw.githubusercontent.com/ekkagodwin20-web/empire-files-media./media/shorts/<name>.mp4`
   - Verify with a full GET download: the byte count must equal the local file. Retry once; if it still fails, stop.
   - (Fallback only on the PC: catbox.moe, same size check.)
   - `youtube_upload_video`: `video` = the hosted URL, title in the channel style
     (`Brand: The Twist With a Dollar Figure <emoji> #shorts`), description in the house template (below),
     ~10 tags, `category_id` 27, `made_for_kids` false, `default_language` and `default_audio_language` "en",
     `privacy_status` private, `publish_at` = the next free day after the last scheduled one, `T07:15:00Z`.
   - Confirm with `videos?part=status,processingDetails&id=<id>` that `publishAt` is set. If the upload went through
     but `publishAt` is missing, set it with a `videos?part=status` update; never leave a video public early.
   - Once YouTube shows `uploadStatus: processed`, delete the file from the `media` branch (commit + push).
8. **Record.** Update `PLAYBOOK.md`: next episode number, add the topic to "Used", remove it from the backlog, add
   any lasting lesson to the Changelog. Append one line to `runs.log`:
   `YYYY-MM-DD HH:MM | #NN topic | built/uploaded/skipped | video id | publishAt | notes`.

## Description template

```
<A/B question> (A) or <other side> (B)? 👇 Comment A or B

<2 short paragraphs: the story and the payoff number.>

Empire Files #NN — follow for a new business story every day.
📌 Empire Files — every empire has a story. Subscribe for more business rise-and-fall stories.

Sources: <sources from script.json, short form>.

#Brand #Other #BusinessHistory #Shorts #EmpireFiles
```

## No duplicates (check before every build and every upload)

Only one task may run the pipeline: the **cloud** task. The PC task `empire-files-daily` is paused; if you are
running on the Windows PC anyway, log "skipped: cloud task owns the pipeline" and stop.

1. **Before building:** `git pull --rebase`, then claim the episode by appending
   `<UTC time> | #NN <topic> | CLAIMED` to `runs.log`, commit and push. If the push is rejected, pull and look again:
   if someone else claimed that number or topic, pick the next one. Never build a number or topic that is already
   claimed, built or on the channel.
2. **Right before each YouTube upload,** list the channel's videos (`search?forMine=true&type=video&order=date&maxResults=50`)
   and check titles and descriptions for the same brand/topic and for `Empire Files #NN`. If it's already there,
   don't upload: log "duplicate, skipped" and move on.
3. **One upload attempt per video per run.** If `youtube_upload_video` returns an error or times out, check the channel
   again before any retry: an upload can succeed even when the tool reports a failure. If you can't tell, don't
   retry; log it, and the next run checks the channel first.

## Hard rules

- **If anything fails** (a fact can't be sourced, a render check still fails after two fix rounds, hosting or Zapier
  errors): **don't upload a half-good video.** Leave the project on disk, write what broke in `runs.log`, and end
  the run. The next run will pick it up. The queue buffer covers a missed day.
- Only ever upload to the Empire Files channel. Never delete, unlist or edit other videos; never change channel
  settings; never reply to or delete comments.
- No brand logos, no real people's faces; companies on paper slips only.
- Don't spoof user agents or route around blocked hosts. If the hosting route stops working, stop and log it.
- Never more than two new episodes per run, and never schedule two videos on the same day.
- Write a `start` line to `runs.log` when a run begins and a `done`/`failed` line when it ends.

## Cloud runs (no PC)

When this runs as a cloud scheduled task, the repo checkout is the working folder (not `~/faceless-shorts`), the
machine is Linux and starts empty every run, and nothing from an earlier run survives except what was pushed.

- **Set up first:** install what's missing (`sudo apt-get install -y ffmpeg chromium` or equivalent, Node 22+), then
  `bash skill/scripts/setup.sh` until it prints "All set". If it can't get there, log the reason and stop.
- **Build:** `bash _empire-files/new-episode.sh <NN> <slug>`; the voice/words scripts are
  `~/.faceless-shorts/venv/bin/python skill/scripts/voice.py <proj>` and `words.py <proj>`. Ignore the Windows-only
  gotchas (PATH refresh, BOM, Git Bash path).
- **Pending uploads:** if `runs.log` names a verified hosted URL for an episode that isn't on the channel yet (e.g. #16
  Excite/Google, now hosted at
  `https://raw.githubusercontent.com/ekkagodwin20-web/empire-files-media./media/shorts/ef16-excite-google.mp4`,
  8659184 bytes, slot 2026-12-16T14:30:00Z), re-check its size and upload from that URL first. If Zapier says "throttled", don't retry in a loop: log it and try again next run.
- **Build and upload in the same run.** Renders aren't committed (too big), so a video built but not uploaded in a run
  is lost; its project files are kept so the next run can re-render it.
- **Save progress before the run ends:** commit the new episode's `script.json`, `src/`, `data/*.json`, plus
  `PLAYBOOK.md` and `runs.log`, and push to `main`. If the push is rejected, pull with rebase and push again.
