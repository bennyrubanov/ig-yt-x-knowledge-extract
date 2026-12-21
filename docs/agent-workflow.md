# Agent workflow — extraction & analysis

Canonical instructions for agents. **Not in Obsidian** — this repo only.

Cross-ref: [AGENTS.md](../AGENTS.md) (entry point), [README.md](../README.md) (setup & CLI), [obsidian-filing.md](obsidian-filing.md) (where notes go), [paste-inbox.md](paste-inbox.md) (optional URL queue), [batch-briefing.md](batch-briefing.md) (after a large queue). Machine notes: `AGENTS.local.md` if present.

---

## Where things live

| Layer | Location | Role |
|-------|----------|------|
| **This repo** | clone / config symlink | Scripts, agent docs, venv, downloads |
| **Config symlink** | `~/.config/ig-yt-x-knowledge-extract` | Optional. Windows uses the clone. Legacy names still resolve. |
| **Instagram auth** | `~/.config/ig-cookies.txt` | Netscape jar. **No OAuth.** Recipe: [auth.md](auth.md) |
| **Obsidian vault** | `OBSIDIAN_VAULT` or `local.env` | **Knowledge only** — no agent/tooling docs |
| **Paste inbox** | optional; IDs in `local.env` | URL queue. Poll with `scripts/notion-extract-inbox.py`. Habit: [paste-inbox.md](paste-inbox.md). |

---

## Tools (local, free)

| Tool | Role |
|------|------|
| **yt-dlp** | Download Instagram/YouTube; description; optional native subs |
| **X / Twitter** | `transcribe-twitter.sh` — FixTweet for thread text + photos; yt-dlp for video. `WebFetch` on x.com is **403**. Optional `~/.config/x-cookies.txt`. Not the official X API. |
| **ffmpeg / ffprobe** | Audio, frames, duration, scene detection |
| **faster-whisper** (default) | Transcription (typically several× realtime; ~2–3× vs openai-whisper on the same machine) |
| **openai-whisper** | Fallback: `WHISPER_BACKEND=openai` (~2–3× RTF) |
| **Cursor Read** | Vision on frame JPGs |

The built-in local tools require no paid APIs. The optional [String public-capture adapter](public-capture.md) has separately metered service charges. Scripts already warn if `ollama ps` shows a loaded model.

**Obsidian filing lesson (2026-11-10):** the reviewed
`kepano/obsidian-skills` practices now feed the existing templates and the offline
[`note-check` gate](obsidian-quality.md), once per ready batch before Notion marking.
Check actual copied media and hub backlinks, not just whether a note was written.
Keep file validation distinct from content review and an Obsidian render check.
Official Obsidian docs allow Markdown internal links and digit-prefixed tags with
non-numerical characters; do not turn upstream examples into stricter rules.
No default-vault CLI, new plugin, full-vault scan or Private Notes access is needed.

**Carousel music lesson (2026-09-30):** photo posts may place their attached song
under `music_metadata.music_info`, not the reel-only `clips_metadata` field. Check
both on the exact post. The corrected parser still found no song credit or audio
asset in the public Balochistan photo response after one explicit user-directed
recheck. Photos alone cannot fulfil a music save. Preserve private response
evidence for offline diagnosis, keep the item incomplete, and use an actual
user-supplied soundtrack recording/download when public metadata is absent.
The audited [one-request recheck](public-capture.md#one-user-directed-carousel-soundtrack-recheck)
does not clear the authenticated account hold or permit repeated requests.

## Auth (read this before downloading Instagram)

**September 27 incident: the user reports unlocked after dismissing an explicit automated-behavior warning; extraction remains held.** Read [the incident runbook](instagram-account-incident.md). It overrides older export/probe/resume instructions and historical pacing examples. Do not treat restored playback or a request to finish the queue as permission to clear this hold.

There is no Instagram Connect / Graph API. If `~/.config/ig-cookies.txt` is missing, stop and follow [auth.md](auth.md). Cloud agents cannot complete that step. Never echo the jar.

Extract copies the jar before yt-dlp so a failed fetch cannot wipe `sessionid` from the live file. Instagram downloads run through a persistent local safety hold and cross-process request budget; `--ig-gap` adds delay but cannot disable it. Do **not** retry empty-media Instagram URLs in the same run. If Chrome shows a login pause or an automated-activity warning, hold the downloader and use local material. User-confirmed recovery does not itself authorize a restart. [auth.md](auth.md).

Reels now combine ID resolution, caption and media in **one yt-dlp invocation**;
do not add separate metadata probes before downloading. A single invocation may
still make several HTTP requests, so pacing and failure stops remain necessary.
See [the reel request fix and regression checks](reel-single-fetch.md).

---

**Account warning:** if the user reports automated activity, run `python scripts/igx.py ig-safety hold --reason 'account warning'` even when requests succeed. Follow [warning handling](auth.md#automated-activity-warning-without-a-download-failure); reuse local/source material first. No configured delay guarantees account safety.

## Credentialless capture evaluation — September 27, 2026

After the account incident, the user explicitly requested a bounded mymind/String
evaluation to avoid personal Instagram cookies. One public-reel request through
String, followed by an anonymous media download, produced a complete 112-second
720×1280 H.264 video with AAC stereo audio. Its duration matched the source
manifest; a full local decode, selected frame and short speech transcription
verified usable media. No personal Instagram cookies or account authorization
were supplied. CAPTCHA solving was disabled; no signed-in browser or cookie
fallback was used. The provider's internal request strategy/count is unknown.
Private source, media and verification evidence are linked from `AGENTS.local.md`
when available; do not publish them or temporary signed media URLs.

Two existing mymind reel cards offered previews, captions and summaries but
explicitly sent playback to the original Instagram link. A supported export
attempt returned to sign-in without a download, and no authenticated API test
was made. This does not prove that every mymind object lacks media, but those
cards are insufficient evidence of a full-video/audio archive.

The result establishes feasibility for one public reel, not reliability across
the queue, soundtrack availability on carousels, a safe request allowance or
zero account risk. Retain the existing queue, local analysis, audio retention
and filing workflow; only acquisition needs replacement. A future public-media
adapter must operate without access to personal browser/cookie stores, keep
credentials out of redirects/logs, validate the actual file and audio, cache
successes, and stop on access denial/challenge/rate limit. Do not add personal
cookies, signed-in browser access, CAPTCHA solving or identity rotation as
fallbacks. Use supplied/local material when public capture is unavailable.

**Subsequent implementation:** the separately authorized [public-capture CLI](public-capture.md)
implements acquisition, validation and durable spending stops. The initial pilot
above did not drain the queue, and the authenticated extractor's hold remains active.
Follow the [incident operating rules](instagram-account-incident.md) before any
new capture work; this result alone does not authorize batch collection.

## Step 1 — Ollama check

```bash
ollama ps
```

If a model is loaded, warn and confirm before a long Whisper run. If `ollama` is not installed, skip. The transcribe scripts already print the same warning.

---

## Step 2 — Run extraction script

### Instagram: `transcribe-reel.sh`

1. Validate cookies + venv + ffmpeg; warn if Ollama loaded
2. `yt-dlp --print id` → reel ID
3. Caption → `{id}.description.txt`
4. Full video + thumbnail → `{id}.mp4`, `{id}.jpg`
5. Audio → `{id}.m4a`
6. Frames (≤120s only) → `{id}/frames/frame_NNN.jpg`
7. OCR frames → `{id}.ocr.txt` (tesseract; keep-forever)
8. faster-whisper → `{id}.txt` + `{id}.whisper.log`

### X / Twitter: `transcribe-twitter.sh`

```bash
~/.config/ig-yt-x-knowledge-extract/transcribe-twitter.sh 'https://x.com/user/status/…'
```

| Get | How |
|-----|-----|
| Thread text + quotes | FixTweet (`api.fxtwitter.com`): walk parents, then the author's later posts from the v2 thread endpoint (`/2/thread/{id}`), so a saved "1/18" post brings all 18 |
| X Articles | Full article text from the v2 payload, with its images saved as `photos/article_NN.jpg` and marked where they sit in the text (OCR runs on them) |
| Links | Expanded URLs under each post (`Links:`); quoted posts' photos are downloaded too |
| Community notes, polls | Written under the post they belong to (a note can change whether a claim holds) |
| Quoted posts | Text, photos, X Article, community note, and video (`quote_video_NN.mp4`, transcribed when ≤600s) |
| Photos | Download into `downloads/twitter/{id}/photos/` |
| Video | yt-dlp (public posts work without login) |
| Spoken audio | faster-whisper unless `--skip-whisper`; **skip if video >600s** (raised from 180s on 2026-10-08: a 189s webinar clip carried the method; longer podcasts keep thread text, or use the episode's YouTube captions) |
| Frames | ≤120s videos, same as reels |

**Disk bomb (fixed 2026-08-18):** never `cat` the combined `{id}.txt` onto itself. Whisper writes `{id}.audio.m4a` / a sidecar; stdout is `thread.txt` only. If a `{id}.txt` starts growing without bound, kill the script + the `cat` child and restore from `thread.txt`.

**Login / age-gate / 403 on video:** export Netscape cookies to `~/.config/x-cookies.txt` (`chmod 600`) — same Chrome export as IG. Do not commit.

**Won’t get:** protected accounts you can’t see, DMs, Spaces, deleted tweets, other people’s reply trees (author thread only). Videos over 180s (podcasts) keep thread text as the source; when the post links the episode on YouTube, take its captions with `igx youtube`.

**2026-10-08 thread check:** before this fix the extractor only walked parents, so a saved first post of a thread lost every later post (a saved 1/18 creatine thread came back as one post), and X Article posts came back as a bare link. Both now come through.

**Obsidian:** `twitter/{id}-{slug}.md` (or topic hub). Read photos + frames with vision.

### YouTube: `transcribe-youtube.sh`

Native EN captions first (~15–30s). Else audio + Whisper.

**Manual vs auto captions** — `yt-dlp --list-subs URL`:

| Listing | Meaning | Use as |
|---------|---------|--------|
| **Available subtitles** (`en`) | Creator-uploaded | **Source of truth** |
| **Available automatic captions** (`en-en`, `en-orig`) | YouTube ASR | Fallback if no manual track |

Script prefers `{id}.en.srt` and writes `{id}.captions.meta`. If YouTube answers the caption request with HTTP 429 (it rate-limits the translated `en` auto track, and yt-dlp then stops before `en-orig`), the script waits 5s and retries `en-orig` alone (2026-10-08). When YouTube answers "Sign in to confirm you're not a bot", yt-dlp resolves no video ID; the script now stops instead of continuing with an empty ID (that once wrote another video's captions as the transcript). Wait and retry later; do not pass browser cookies. `--force-whisper` writes `{id}.whisper.txt` for comparison; never overwrite caption `{id}.txt`.

Measured (Dwarkesh `oZBGAuANX6I`): manual captions beat Whisper `small` on names/numbers (`Fable` vs `available`, `10x'd` vs `10x to`). ~91% word overlap.

### Instagram carousel: `transcribe-carousel.sh`

For **`instagram.com/p/...`** posts — series of images ± video slides + one caption.

```bash
~/.config/ig-yt-x-knowledge-extract/transcribe-carousel.sh 'https://www.instagram.com/p/...'
~/.config/ig-yt-x-knowledge-extract/transcribe-carousel.sh 'URL' --transcribe-videos   # Whisper on video slides
```

**Outputs:**

- `{id}.description.txt` — full carousel caption
- `{id}.ocr.txt` — tesseract on image slides (keep-forever)
- `{id}/slides/slide_01.jpg`, `slide_02.jpg`, … — image slides (via yt-dlp thumbnails)
- `{id}/slides/slide_N.mp4` — video slides (if any)
- `{id}/slides/manifest.txt` — file list

**Agent analysis:** read each slide with vision (selectively — not all 10+ in one turn if large). Caption often describes the whole series; cross-check per-slide text/charts.

**Image-only posts (fixed 2026-08-18):** do **not** start with `yt-dlp --print id` — that exits 1 (`No video formats`) under `set -e` before thumbnails run. Parse the shortcode from the URL. Thumbnail-first (`--skip-download --write-thumbnail`). Exit 0 if slides exist; empty caption is OK. Video-first is the fallback only when zero slides landed.

**No Whisper by default** — carousels are mostly static images. Use `--transcribe-videos` only when slides include talking-head video.

File Obsidian note as `type: carousel` with `source:` URL permanent (see [storage-retention.md](storage-retention.md)).

### Options (reels)

```bash
-o FILE                    # copy transcript elsewhere
--model medium             # if small mishears clear speech
--frame-interval auto|1|2|scene
```

Env: `IG_REEL_FRAME_INTERVAL=1` forces 1s for all reels (good for trading content).

---

## Frame extraction

**Strategy:** capture densely on disk; **read selectively** in chat (never load 90 frames in one turn).

### Modes

| Mode | When | ~90s reel |
|------|------|-----------|
| **1** (default) | Trading, chart-heavy, when unsure | ~90 frames, ~13 MB |
| **auto** | Static vs dynamic — biases 1s unless very few cuts | GEX (5 cuts / 89s) → **1s** |
| **2** | Clearly static talking-head | ~45 frames, ~6.5 MB |
| **scene** | Montage / jump cuts only | ~12+ frames; may miss slow chart updates on static slides |

GEX test reel (Da3iJOOIEkw): 5 scene cuts / 89s → **1s** with default or auto.

**Policy:** When unsure, bias **more frames** (default 1s). Disk cost is cheap; `cleanup-downloads.sh` prunes raw media after Obsidian notes exist. Re-run `reextract-frames.sh {id} --frame-interval 1` if analysis still finds gaps.

**Sub-second ticker flash:** a 1 s grid can miss the name. `DcRtJdPSchS` (Andy Luo) said “the stock … is this company” and showed **AAOI** for ~0.3 s after “POTENTIAL IS THIS.” Whisper and 19 one-second frames both missed it. If speech points at a name and the 1 s grid has no ticker, dump the last ~6 s at 10 fps (`mkdir /tmp/{id}-dense` first; do not wipe the 1 s set):

```bash
ffmpeg -y -ss START -i ~/.config/ig-yt-x-knowledge-extract/downloads/{id}.mp4 \
  -vf fps=10 /tmp/{id}-dense/f%03d.jpg
```

`START` = duration minus 6 (ffprobe). Also check the end of the 1 s grid — the name is often the last card.

### Agent read strategy

1. Read transcript + caption first
2. Sample frames (start / middle / end)
3. Deep-read frames aligned to transcript timestamps (charts, tickers, levels)
4. One-off grab if gap:

```bash
ffmpeg -y -ss 42 -i ~/.config/ig-yt-x-knowledge-extract/downloads/{id}.mp4 \
  -frames:v 1 -q:v 2 /tmp/frame_42.jpg
```

**Reading many slides cheaply (2026-10-03):** a single contact-sheet image of a carousel, or of 1-in-6-second samples from a long video, lets you read dozens of slides in one visual pass when OCR is garbled. Carousel slides often differ in size, and ffmpeg's `tile` filter silently restarts on every size change, so the sheet shows only the last slide. Normalize first (macOS: `sips -Z <cell>` then `sips -p <cell> <cell>`), then tile. Uniform video frames tile directly (`fps=1/6,scale=300:-2,tile=6x5`). Crop and zoom only the slide that carries the fact (a route map, a product card), and keep that one as the still.

### Missed frames? Re-run denser extraction

If analysis reveals gaps (chart mentioned at t=37 but nearest frame is t=36 or t=38, or auto picked 2s and cuts were missed):

**Preferred — re-extract frames only** (mp4 already on disk; skips download + Whisper):

```bash
~/.config/ig-yt-x-knowledge-extract/reextract-frames.sh {id} --frame-interval 1
# or denser still:
~/.config/ig-yt-x-knowledge-extract/reextract-frames.sh {id} --frame-interval 1
# scene mode for montage-heavy reels:
~/.config/ig-yt-x-knowledge-extract/reextract-frames.sh {id} --frame-interval scene
```

This **replaces** `{id}/frames/*.jpg`. Transcript and video unchanged.

**Full re-run** only if video missing or you need re-transcription:

```bash
~/.config/ig-yt-x-knowledge-extract/transcribe-reel.sh 'REEL_URL' --frame-interval 1
```

Videos **>120s**: frames skip during automatic download. An explicit `igx reextract {id} --frame-interval 10` now overrides that cap when a spaced overview is useful; use manual `ffmpeg -ss` seeks on `{id}.mp4` when only a few timestamps matter. For Travel / Good info, copy **keep frames** into `instagram/extractions/_media/{id}/` (1–4 stills that carry the fact, not the full grid). The September 2026 Pamir reel exposed the prior bug: `reextract` silently reused the automatic 120-second cap and produced zero frames.

---

## Step 3 — Post-process mishears

Trading/finance reels:

- **gamma / GIMMA** — options gamma vs brand
- **EMA** — exponential moving average
- Fast numbers → cross-check frames + caption

Upgrade to `--model medium` only when `small` clearly fails on clear speech.

---

## Step 4 — Deliver (transcription)

1. Cleaned transcript
2. Brief summary (topic, key claims, caveats)
3. Caption/description context (links, disclaimers, hashtags)

---

## Step 5 — Analysis mode ("is this legit")

Do **not** rely on transcript alone. Read:

1. **Frames** (selectively) — charts, heatmaps, on-screen text
2. **Transcript** — spoken claims
3. **Description** — caption, hashtags, CTAs
4. **Thumbnail** — often shows key chart

Synthesize: shown vs said vs caption. Flag inconsistencies and missing context.

If frames insufficient → `reextract-frames.sh` with `--frame-interval 1`, then re-read targeted timestamps.

---

## Step 6 — Write Obsidian note

See [obsidian-filing.md](obsidian-filing.md). Obsidian gets **summaries + analysis**, not raw transcripts or JPGs.

Complete the configured [project handoff](project-handoffs.md) in the same turn for
content creation, travel, personal investing, health/fitness and other relevant
domains. A project guide can point to the vault instead of duplicating its full
analysis, but agents must be able to find the knowledge from their repo entry point.

**Music handoff:** retained audio and production knowledge are separate deliverables.
When a paired production repo is configured locally, file tutorial techniques there
as well as in the vault, with a source, usable method, small application and limits.
Link its existing reference/learning entry point; do not assume an audio manifest
makes techniques discoverable. Backfills should reuse existing notes, and imported
ideas must not be labeled as lessons already completed. See the
[filing contract](obsidian-filing.md#music-production-handoff).

**Summarize, then dissect.** After TL;DR: a **What they said** narrative (speech + overlays + caption, enough to skip the video), then **Dissection** (what holds / CTA / what to do). A claims table is dissection, not a substitute for the summary. If a receipt already landed as TL;DR-only, backfill those two sections from disk before calling the queue filed.

**Routing:**

| Goal | Path |
|------|------|
| Reel / carousel | `instagram/extractions/{id}-{slug}.md` |
| General video | `youtube/{id}-{slug}.md` |
| Investment / thesis | `wealth/investments/{id}-{slug}.md` + update `wealth/companies/` hubs |
| IG Saved “building / marketing an app” | Source in `instagram/extractions/`; `topics:` + update `building-an-app/_index.md` / `marketing-an-app/_index.md` |

Investment notes: **Source summary** (author’s argument) and **Investment implications** (user’s lens) in one file. User bookmarks like “40% in” = timestamp in media, not a content percentage.

After note exists, optional cleanup (see [storage-retention.md](storage-retention.md)):

```bash
~/.config/ig-yt-x-knowledge-extract/cleanup-downloads.sh --dry-run --days 30 --keep-noted
~/.config/ig-yt-x-knowledge-extract/cleanup-downloads.sh --days 30 --keep-noted
```

---

## Outputs per reel

```
~/.config/ig-yt-x-knowledge-extract/downloads/
  {id}.mp4
  {id}.m4a
  {id}.txt
  {id}.description.txt
  {id}.ocr.txt          # on-screen text (tesseract); survives frame prune
  {id}.jpg
  {id}.whisper.log
  {id}/frames/frame_NNN.jpg
```

YouTube: `downloads/youtube/{id}.*`

---

## Storage & retention

**Policy:** extract densely → write Obsidian note → prune raw media monthly.

| Scope | ~100 reels (90s each) |
|-------|------------------------|
| Full cache @ 1s | ~2.6 GB |
| Full cache @ 2s / auto | ~2.0 GB |
| Transcripts only (after cleanup) | ~10 MB |

Full details, cleanup commands, and **source link retention**: **[storage-retention.md](storage-retention.md)**.

---

## Time estimates (example Apple Silicon, 32 GB)

| Step | ~90s reel |
|------|-----------|
| Full IG pipeline (download + frames + whisper) | ~1–2 min |
| Frame re-extract only (`reextract-frames.sh`) | ~30–60s |
| YouTube w/ captions | ~15–30s |
| 51 min talk, faster-whisper small | **~7.7 min** (measured 462s, RTF 6.6×) |
| 51 min talk, openai-whisper small | **~17 min** (measured 1022s, RTF 3.0×) |

Whisper: `{id}.whisper.log` + live segment progress on stderr.

Parallel batch: `transcribe-batch.sh URL…` (routes `/reel/` `/p/` YouTube X) or `extract-queue.py --queue queue.json`. Writes `--jsonl` (default `/tmp/extract.jsonl`). **Scoreboard:** `extract-status.sh --jsonl FILE` — disk + vault, not raw `fail` counts. A job that exits 234 (mjpeg) or 1 (old image-only carousel) but left slides/frames is `ok_partial` / `recovered`, not a missing note. Queue `kind: tv` (`/tv/` IGTV) is treated as a reel — do not let it `ValueError` the worker (Fitness 2026-08-20 died at 242/243 on that).

**Batch diagnostics (2026-09-27):** Every attempted subprocess keeps stdout/stderr in private files beside the audit, under `<jsonl-stem>.logs/`; the row's `output_logs` lists them. Timeouts retain captured output too. Review the full log for partial downloads, not only the last stderr lines. A carousel with retained slides still exits nonzero when its downloader failed, so the batch stops further Instagram requests and leaves the safety hold intact. Usable files are evidence to review and file, not proof that the account is unrestricted or permission to resume. Logs can contain expiring media URLs: keep them local, never paste them into a public issue or PR.

**Mixed Knowledge Extractions queue (2026-09-17):** Every item saved to **Knowledge Extractions** is intentional: something should be extracted even when the title has no question or filing hint. Read the source and any saved context, infer the useful takeaway, and find the matching existing knowledge hub. The unresolved questions are **what to extract** and **where to file**; ask only when the ambiguity materially changes the result. Do not silently skip sparse-context items, text-only posts, articles, repositories, or links unsupported by the media downloader. Use an appropriate reading/extraction tool, retain the source URL and saved prompt, and record inaccessible sources as blocked/fail with the reason. A comment-keyword CTA is not a reason to skip. Only mark `noted` after the knowledge has actually been filed.

**2026-09-29 provenance check:** Across mixed IG/X/YouTube filing, normalized `source` URLs dropped the exact iPhone-share URL from some receipts and several X notes omitted the Notion page ID. Before marking a row `noted`, compare each note with the queue snapshot and retain `saved_url` (exact original URL), `notion_page_id`, and `added_at` (original Notion `created_time`). A canonical `source` can coexist with `saved_url`; the original share query may matter to reconstruct which row was filed. Read back Notion status/path/ID after the journaled update. This applies to every platform, not only Instagram. **2026-10-01 precision note:** the Notion API reports `created_time` rounded down to the minute. For an iPhone share-sheet row that nobody edited afterwards, the Notion connector's `page_last_edited_at` gives the save time to the second. Record that as `added_at` when available, and compare it with the API value at minute precision; an exact-equality check rejects a correct row.

**Paste inbox (optional, not the Saved ZIP):** public repo = extractor; the ping is a separate habit — [paste-inbox.md](paste-inbox.md). Nothing downloads until the operator says to run the queue on a machine with cookies. Then:

```bash
python3 scripts/notion-extract-inbox.py list
python3 scripts/notion-extract-inbox.py urls   # includes comment-keyword rows; still extract those
# or: python3 scripts/notion-extract-inbox.py queue-json --out /tmp/notion-queue.json
#     python3 extract-queue.py --queue /tmp/notion-queue.json
```

File per [obsidian-filing.md](obsidian-filing.md). Mark the row (`noted` / `skip` / `fail`) and set `Vault path`. `user_question` is the **Name** prefix before `on Instagram:` (minus the creator). A Notion **Question** column is an optional override — usually empty. Empty **Status** is queued — do not only SQL `Status = queued`. Look up `page_id` by URL if `update_page` 404s (IDs in a dump can swap `3c03`/`3c13`). Comment-keyword lines (Comment “Sued”) — **extract anyway**. Do not mark `skip`. The keyword is a DM trick; the keep is on the reel (ScrapeGraph-AI `DX9fGa4SgX_` was the miss that changed this). yt-dlp often returns **one slide** for a carousel; file that slide and say so.

More URLs: paste in chat, or a bookmark-HTML export of *chosen folders* into `exports/` (gitignored). Agents should not log into Google. Live handoffs: `BACKLOG.local.md` if present.

---

## Security

- Never commit, log, echo, or paste cookie contents. Recipe: [auth.md](auth.md)
- Apply the [incident runbook](instagram-account-incident.md) before any export or probe; normal playback does not authorize resuming after a warning
- Downloads may contain PII — don't upload externally without asking

**`sessionid` (mechanics only, subject to the incident hold):** a Netscape export that skips HttpOnly cookies will 403 / empty-media even when the post is live. Chrome usually has `sessionid` as HttpOnly. `check-setup.py` green (row present) is **not** a live session — Chrome can be logged out and the row still exists. Human logs into instagram.com first. Then the **agent** runs **one** attended `--cookies-from-browser` (Keychain **Allow**, 1–2 prompts per dump) and keeps an Instagram-only jar. This operator does not use a cookie-extension export; do not ask them to. Extract copies the jar before yt-dlp; a manual probe must still use a **copy**. After empty-media, do not retry that Instagram URL in the same run. Do not commit, echo, or paste cookie files. Recipe: [auth.md](auth.md).

---

## Known failure modes

| Symptom | Cause | What to do |
|---------|--------|------------|
| Image-only carousel dies before slides | `--print id` / video-first + `set -e` | Current `transcribe-carousel.sh` (URL shortcode + thumbnail-first) |
| `{id}.txt` grows to tens of GB | `cat` combined Twitter transcript onto itself | Current `transcribe-twitter.sh`; restore `thread.txt` |
| Empty IG media, post still live | Could be stale authentication, unavailable content, account protection or extractor incompatibility; a cookie row is not proof of access | Stop and inspect existing diagnostics. Do not retry, probe a sibling or export cookies as a workaround. Apply the [incident rules](instagram-account-incident.md); do not declare a post deleted merely because a different post works. |
| Login pause, Locked profile, insecure-email checkpoint or automated-behavior warning | Account restriction or security challenge; exact trigger may be unknown. Cookie-file damage is a separate local issue | Keep the guard held and record the actual message. The user handles recovery. Dismissing a phone warning restored access in the September 27 incident, but does not establish safe automation or authorize a restart. [Incident rules](instagram-account-incident.md) |
| Instagram comment threads empty | yt-dlp `--write-comments` → `i.instagram.com/api/v1/media/{pk}/comments/` returns `status: fail` (trial 2026-08-19). The working media/info payload has `comment_count` (946 / 3689) but `preview_comments` is empty and `hide_view_all_comment_entrypoint` is true. iOS `app_id` extractor-arg 400s video info. gallery-dl does not support IG comments; not installed here. Graph API is **your** professional media only. | Paste the comment or a screenshot. Open the reel in Instagram yourself. Do not add a second IG client. |
| jsonl says `fail`, media/note exists | Append-only log; last-write is stale | `extract-status.sh --jsonl FILE` (optionally `--write-recovered`) |
| Frames skipped | Video >120s | `ffmpeg -ss T -frames:v 1` or `reextract-frames.sh` |
| Export caption ≠ slides | IG Saved JSON caption/owner can attach to the wrong post. The same caption blob is often reused on many IDs | Trust downloaded slides / Whisper / `{id}.description.txt`. Re-check `inventory.jsonl` vs media |

---

## Changelog

- **2026-09-17** — Before resuming a queued batch, reconcile usable local media with filed vault receipts. Cached media can finish a queue without new Instagram requests; generate missing selected frames locally. Preserve Notion `created_time` as `added_at` in receipts, separately from extraction date. Review the original Name when the prompt parser drops a short instruction or absorbs creator text. Mark `noted` only after validating the receipt, retained media, and hub links.

- **2026-09-28** — Filing bar: **What they said** (reel narrative) then **Dissection**. TL;DR-only receipts are incomplete; backfill from disk. [obsidian-filing.md](obsidian-filing.md). A carousel captured without its soundtrack remains incomplete when the user's save intent is the song; retain the partial source note and a music-repo bookmark, but do not mark `noted` or invent audio. Before any Notion status mutation, start a durable change journal and read back the changed row; a journal failure stops the mutation.
- **2026-08-28** — Retrying historical empty-media fails: a **0-byte `{id}.description.txt`** still counts as `usable()` on disk, so `igx batch` logs `skipped_exists` without downloading. Delete stale sidecars (and any empty `{id}/` tree) before retry. Two Aug-23 empty-media rows recovered; `DcYw0OSu8x_` still HTTP 400 (isolated retry, same error).
- **2026-08-27** — Notion IG drain finished in two sittings (32, pause, then 29). Resume by **skipping jsonl `exit==0` URLs** — do not restart the list (that re-hits Instagram). Random **90–180 s** after each success + stop-on-nonzero; carousels were fast. Instagram served all 29. Empty-media / HTTP 400 still fail-once. [auth.md](auth.md).
- **2026-08-26** — After the 23 Aug checkpoint: do not try to empty a large Notion IG pile in one sitting. Random **150–210 s** gaps still produced Instagram **HTTP 400** on the 9th reel of a long run (`DcYw0OSu8x_`). Stop. Do not retry. Do not re-export until a reel plays in Chrome. [auth.md](auth.md).
- **2026-08-25** — Cookie refresh on this Mac is agent option B (`yt-dlp --cookies-from-browser`), not a human cookie-extension export. [auth.md](auth.md). `faster-whisper` can die with `No position encodings are defined for positions >= 448`; openai-whisper fallback still produced a usable transcript (`DY53rK6POxn`).
- **2026-08-23** — Notion inbox batch (19 IG URLs, then two empty-media retries against the live jar) paused Chrome login and deleted the `sessionid` row. Extract now copies the cookie jar before every yt-dlp call. Instagram jobs: one at a time, `--ig-gap 45`, no same-run retry. Wait out checkpoints; do not hammer login. [auth.md](auth.md).
- **2026-08-22** — Empty-media with a green `check-setup.py` means Chrome was logged out (or the post is gone), not “no sessionid row.” `yt-dlp --cookies FILE` write-back can strip `sessionid` after a failed fetch — probe a copy. One `--cookies-from-browser` can prompt Keychain twice; do not retry profiles. Seed a Netscape header before using `--cookies` as a dump target. [auth.md](auth.md).
- **2026-08-19** — Paste inbox is documented as optional and out of this repo: [paste-inbox.md](paste-inbox.md). `user_question` is parsed from the Name prefix before `on Instagram:`. Notion **Question** / **Topics** stay in the schema as unused overlays; do not fill them on paste. Public docs do not include one-off “draft a comment to post” voice. Instagram comment threads are not fetched.
- **2026-08-19** — Extract CLI is Python (`python scripts/igx.py …`) so Windows and Mac share one implementation. `.sh` files are thin Unix wrappers. No WSL required. Cookie path is still `~/.config/ig-cookies.txt`.
- **2026-08-19** — Auth is documented for clones: [auth.md](auth.md). No Instagram OAuth. `scripts/check-setup.py` verifies the jar without printing values. `CLAUDE.md` / `GEMINI.md` / `.cursor/rules` point at `AGENTS.md`.
- **2026-08-19** — Renamed public GitHub repo to `ig-yt-x-knowledge-extract`. Config symlink is `~/.config/ig-yt-x-knowledge-extract`; `ig-reels-knowledge-extract` and `ig-reel` still resolve. Local clone folder can match that name; scripts use the symlink, not the directory name.
- **2026-08-19** — Public origin is pipeline-only. Saved inventories and machine notes stay gitignored (`AGENTS.local.md`, `local.env`, `exports/`). Vault/Notion IDs load from `local.env`.
- **2026-08-18 (evening)** — Optional inbox email: one ping when queued first hits the configured threshold, then quiet until drained.
- **2026-08-21** — Travel extract died silently at 41/123 (process gone, jsonl stopped). Resume with a remain-only queue; append the same jsonl. Keep frames belong in the vault (`instagram/extractions/_media/{id}/`), not only a sentence about the JPG. Videos >120s still skip frames — for place lists, pull a handful of stills with `ffmpeg -ss` yourself.
- **2026-08-18 (evening)** — Remix/sample folders: title/artist from frames or speech, else `track_id: unknown` and continue. Add `vibe:` tags. No Shazam/`songrec`. See `AGENTS.md`.
- **2026-08-18 (evening)** — Parked handoffs live in `BACKLOG.local.md` (gitignored). Committed [BACKLOG.md](BACKLOG.md) is the pattern only.
- **2026-08-18 (evening)** — Optional Notion paste-inbox: Status / Question / Topics / Media ID / Vault path. Local poll `scripts/notion-extract-inbox.py`. Inbox IDs stay in `local.env`. No cookies on a remote poller. Saved ZIP dumps stay dated and local.
- **2026-08-18 (evening)** — Cross-repo build keeps stay in the operator’s skills library, not in this vault. Receipts stay in the vault.
- **2026-08-18 (evening)** — Official IG Saved ZIP (`exports/` inventory; keep the ZIP local). `scripts/ig-saved-inventory.py` is the audit. Optional `wanted-collections.txt` limits which folders get queues. Knowledge = tools/workflows/patterns on the hub, not a title list. **Export captions lie** — the same caption blob is often reused on many IDs.
- **2026-08-18 (evening)** — Vault: knowledge centers at root (`health/`, `wealth/`, `building-an-app/`, …). Reports live *in* that folder. Instagram is `extractions/` + `runs/` only. Investing lives in `wealth/`.
- **2026-08-18 (afternoon)** — Document-as-you-go is required (see `AGENTS.md`). Earlier split (`_reports/` / `_runs/` / nested sources) superseded the same evening. No IG Saved OAuth — official export JSON. Reports the operator will reread live in Obsidian; a Cursor canvas is a twin, never the only copy.
- **2026-08-18** — Vault: `_reports/` (takes), `_runs/` (process), `instagram/` (hubs + `_sources/`). Folder maps: `_index.md`, `instagram/_index.md`. `{id}.ocr.txt` (tesseract); keep-forever; `ocr-backfill.sh`. First TL;DR bullet is **Your question:** when `user_question` is set. `extract-status.sh` scoreboard; `extract-queue.py`; reel/twitter survive mjpeg / no-audio; image-only carousel; Twitter disk-bomb fix; live hotwords; [batch-briefing.md](batch-briefing.md)
- **2026-08-17** — IG Saved topic hubs (`building-an-app`, `marketing-an-app`); `--keep-noted` matches ID anywhere in vault
- **2026-08-17** — faster-whisper actually measured (~6.5× RTF, ~2.2–2.8× vs openai); fixed silent `$SCRIPT_DIR/lib` path bug; YouTube `--force-whisper` + manual-vs-auto captions; inbox `user_question` fields
- **2026-08-17** — Storage retention policy; cleanup `--keep-noted` fix; source link retention; `docs/storage-retention.md`
- **2026-08-17** — Repo `ig-reels-knowledge-extract`; auto/scene frame modes; cleanup script; agent docs moved from Obsidian
- **2026-08-17** — faster-whisper default; YouTube captions-first; progress logs
- **2026-07-27** — Initial pipeline; cookie export; first GEX reel

### Carousel retry and long-video review (2026-09-18)

A carousel caption probe plus thumbnail probe plus full-download fallback could
request the same Instagram post repeatedly after empty-media errors. Carousel
extraction now performs one combined download, retaining descriptions alongside
images and video slides; zero actual media remains a failure even if metadata exists.
Do not reintroduce a fallback retry on empty responses. Batch pacing alone cannot
protect against retries hidden inside a per-source command.

Long reels may have a transcript but no frames because the default frame cutoff is
120 seconds. When the claim depends on a chart or text, inspect selected frames from
the already downloaded video before filing. Do not repeat the network extraction to
obtain frames. Very long Whisper hotword prompts can exceed the decoder context;
the faster-whisper wrapper now retries the saved audio without the prompt on the
specific decoder-context errors. The final transcript is written only after that
retry succeeds. Do not switch to a new Instagram download or mistake a partial
first-pass segment log for the final transcript. For a large mixed queue, clear
`WHISPER_HOTWORDS` and `WHISPER_INITIAL_PROMPT` in the batch process up front.

### 2026-09-18: short transcript on a long reel is not complete evidence

A successful Whisper exit can omit speech when VAD rejects quiet or music-backed sections. Compare transcript coverage with video length and inspect selected later frames, especially caption cards. On `DaxkiRnsRDS` the default pass only captured the opening, while later footage established a turnback before Mytikas. Reprocess the **already-downloaded audio**, with a separate no-VAD comparison transcript when needed; do not redownload Instagram media. Music lyrics and hallucinated filler from a no-VAD pass are not reliable spoken evidence. Long clips also skip automatic frames, so extract selected local stills explicitly.

### 2026-09-25: parallel review, explicit evidence coverage, durable audio

For a mixed queue, parallelize independent source analysis and project-backlog
research while one worker owns paced Instagram access. Local transcription can
run alongside downloading, but keep CPU/RAM-heavy transcription bounded. YouTube
caption endpoints can also return HTTP429; do not assume Instagram is the only
service requiring restraint. Never multiply source requests through subagents.

A complete saved caption or recoverable primary article can sometimes support a
useful extraction without another media request. State exactly what was reviewed;
never imply a video, inaccessible linked guide, or music performance was watched
or heard when only text or selected frames were available. For a music save,
retaining photographs or a caption does not fulfill an explicit soundtrack request:
keep that requirement unresolved until the audio is preserved or the user resolves
it. Copy audio into the vault's persistent music folder, verify the copy, retain its
source/note links, and distinguish temporary downloads from that durable copy.
A durable local/iCloud copy is not proof of an independent backup.

Check claims in their original units and context before filing: bookings are not
revenue, lifetime contracted revenue is not an annual run rate, relative changes
in questionnaire scores are not changes in ability, and a mining claim is not
ordinary private ownership of land. Preserve useful source details and uncertainty
rather than substituting a generic warning for the extraction.

Sparse or garbled OCR does not establish that a video lacks readable text. Inspect
the relevant local frames directly. When a short subtitle falls between one-second
frames, extract a targeted sub-second still from the existing video and amend the
source note; do not download the source again or leave a resolvable detail unknown.


### Logged-in downloader compatibility before another collection attempt

An HTTP400/404 during Instagram video-info extraction is not enough to diagnose
expired cookies or a blocked account. Check the exact executable/version and
upstream changes without contacting Instagram first. yt-dlp 2026.08.19 includes
[the logged-in extraction fix](https://github.com/yt-dlp/yt-dlp/commit/1f1101d0dc8a0ee316540fc938edbaca43e4977b)
missing from 2026.07.04. A relevant update is a repair candidate, not proof the
failure is resolved; a reviewed attempt can still fail and must preserve the hold.

For an isolated update, install the intended official version into the existing
local environment, then activate that environment before invoking `igx`; otherwise
`PATH` may silently select an older system `yt-dlp`. Verify `command -v yt-dlp` and
`yt-dlp --version` locally. Updating does not clear the persistent guard, request
history or daily budget, and is not a reason for another cookie export or a loop of
failed URL probes. If the updated downloader fails too, retain its diagnostic and
continue cached/caption/primary-source work with honest coverage limits.

### 2026-09-29: measured per-run String budgets

Four public-capture runs totaled 40 charged requests at $0.003 each; the first
included one reviewed recovery. Plan each new bounded run from the expected
number of paid Instagram fetches, using the formula and $1 run ceiling in
[public-capture.md](public-capture.md). Historical total spend is still reported,
but is not a shrinking authorization balance. A normal request-count or budget
stop ends only that run. Before starting another, reconcile all actual charges;
an unresolved provider, billing, media, or fast-spending hold still blocks all
runs. This change does not permit personal-account Instagram extraction.

## Reddit and paywalled articles (2026-10-08)

**Reddit:** `python scripts/igx.py reddit URL [OUTDIR]` (same as `python3 scripts/reddit-fetch.py`) takes share links (`/r/x/s/…`), post, comment and `redd.it` links; OUTDIR defaults to `downloads/reddit-<post id>`, so an item keyed `reddit-<post id>` has its `thread.txt` found by `note-gemini` without a `files` list. Reddit returns 403 to the anonymous `.json` API, but the post's Atom feed works: `thread.txt` lists the post, the saved comment, every reply by the original poster, then the other comments (flat, no nesting, no scores; Reddit caps the feed at a few hundred comments). `thread.json` has the same entries plus `links`, every outside link in the thread (for a prompt that asks about a linked page), and `feed.xml` keeps the feed so a re-read needs no request.

- **Links keep their URLs (2026-11-12).** The old parser dropped every anchor's URL, so a link post's article, an image post's picture and a comment's "this guide" link were lost. Anchors now read `text (url)`, and the post's own target is recorded as `Link:`, `Image:` or `Gallery:` (a gallery's images aren't in the feed; its link is). Links to a user or a whole subreddit stay as their text.
- **Rate limits are waited out (2026-11-12).** A cloud run's first request for this save got `429 Too Many Requests`; the same request about ten minutes later went through, and the 2026-11-10 cloud run had captured two Reddit threads without one. Each request now waits out a 429, a 5xx or a dropped connection up to twice (30 s, then 90 s, or a `Retry-After` of up to 120 s). Exit 3 means Reddit still refused (the reason is printed): try it once more after the run's other saves, then file the save from its row. A 403 or 404 isn't retried.

- **String is the Reddit fallback (2026-12-21).** The note above said to add one "only if runs start filing Reddit saves uncaptured"; they had, about 20 times since November, and nobody added it. From a cloud machine Reddit refuses the page (403) and the feed (404 on share links and post links alike), so `reddit` exit 3 or "not captured" is not a dead post. Fetch the www page through String (`string-fetch <link>`, plain first; share links resolve): it returns the post text, the title, the author and the image links. Reddit's `.json` and old.reddit both fail through String. Image posts: the `i.redd.it` images download with a plain request; read them. Comments usually don't render in String's page; the note says so. Only when String also fails does the save go to the run's "needs attention" list.

**YouTube captions, comments and a speechless Short: String's YouTube integration (2026-12-21).** When Gemini's link input returns "no speech" or a thin description, POST `https://request.usestring.ai/v1/integrations/youtube/video` with `{"video": "<url or id>", "transcript": true, "language": "en"}` (same key and proxy as `string-fetch`; docs: docs.usestring.ai/sites/youtube). It returned the full timed captions of a 135-second Short (`yBqj0UAQvew`, automatic English, `transcriptAutomatic: true`) in one call, billed as a passthrough call, not a page fetch. Its `comments` action reads a video's comments the same way. Try it before filing a video note from a model's description.

**Open copies of a save that fails (2026-12-21, Benny: "try to scrape with string always", "figure out yourself").** Before a save is `needs attention` or `skip`, search String for the author's open copy by its exact title or caption (`string-fetch 'https://html.duckduckgo.com/html/?q=<query>'`) and read what turns up: a YouTube upload through `youtube/video` with `transcript: true` (an auto-captioned Short gave the whole script for two "You Built It" reels and a full-length video gave a TV guide), a Substack post through `https://<pub>.substack.com/api/v1/posts/<slug>` (its `audience` says who may read it; a subscriber-only post gives only the public preview), the author's own guide page. A reel String cannot open can still be listed publicly by Instagram's own index, so "post not found" is not proof it was deleted. Never sign up, pay, use a comment-keyword DM or read gated text out of a snippet. A reel saved with no caption, title or author has nothing to search by: close it as `skip` and say so. Instagram stays on public capture only; the web search is on non-Instagram hosts.

**Reddit comments from the cloud: String's Reddit integration (2026-12-21).** POST `https://request.usestring.ai/v1/integrations/reddit/post` with `{"post": "<post URL>", "maxPages": 10}` (same key and proxy as `string-fetch`; docs: docs.usestring.ai/sites/reddit; about $0.001 a row). It returns the post and its comment tree with author, score, depth, parent and `isSubmitter`, so the poster's own replies can be read; `complete: false` means more pages exist (one 603-comment thread gave 380 at `maxPages` 10). It needs a full post URL (`/r/<sub>/comments/<id>/...`), not a share link (`/s/<code>`): a share link gets 400 "Validation error", so resolve the share link first: `string-fetch '<share link>' --format json` returns a `finalUrl` with the full post URL (about $0.003, a premium fetch; checked 2026-12-21 on eight links). A share link may point at one comment, not the post; the integration still returns the whole thread, so say in the note which comment was shared if it is known. In the morning of 2026-12-21 it answered `502 upstream_error` (billed nothing) because a change on Reddit's side had broken it; String emailed Benny that it was fixed, and it worked the same day. A 502 `upstream_error` means String's side is down, not that the thread is gone: set the Notion Status to `needs attention` (never `noted`, and never file the save thin as if it were done), retry in a later run, and only then go to another route. Do not move the work to the Mac browser for it, since the Mac pane refuses Reddit anyway. The other routes do not give comments: String's plain fetch returns the post only, `.json` is refused (403, billed nothing), `.rss` returns an empty "Not Found" feed, old.reddit a stub, and the cloud's own request is blocked. The Claude built-in browser pane on the Mac refuses reddit.com ("Claude cannot access this site"). Do not use third-party Reddit mirrors (auto mode blocks it).

**Sites that refuse a cloud machine (2026-12-21):** a 403 from Cloudflare or a bot check on a public page (Medium's free stories, LinkedIn's `lnkd.in`, levels.fyi, Reddit) is the cloud's IP being refused, not the page being gone. Try String before filing the save thin.

**Substack (2026-12-21):** read `https://<publication>.substack.com/api/v1/posts/<slug>` first (free, no key). Its `audience` says whether the post is public (`everyone`), for free subscribers only (`only_subscribers`) or for paying subscribers (`only_paid`); `body_html` is the part anyone can read. A subscriber-only or paid post can't be read from the cloud: file what is public, say where it stops and why, and put the save on the "needs attention" list, because only a subscription (the user's choice) opens it. Never sign up on the user's behalf.

**Medium member-only stories:** a plain fetch and String (with or without JavaScript) return only the preview. When the page offers the author's free "friend link", open it in a real browser (the Claude Code browser pane) and read the article element; record the method in the note.

## Parallel note writers (2026-10-08)

For a big queue, the coordinating session captures, routes and marks; smaller-model subagents write the notes from local material only, using [note-writer-brief.md](note-writer-brief.md) and a manifest slice of 10–15 items each. Review the first few notes before scaling. Each writer appends one JSON result line per note (path, hubs, hub line, project relevance, coverage, flags) to its own results file, which drives the hub sections, the project handoffs and the Notion marking. Writers share a scratch directory, so tell them to name helper scripts after their slice; two writers once overwrote each other's helper and logged lines into the wrong results file. Dedupe results by key.

A save whose Notion title is empty or just "Instagram" is not a sign the post is private: 31 of 33 such saves captured fine on 2026-10-08.

## Slow networks, portal times and re-slicing writers (2026-10-13)

- **Media downloads crawling at 30+ seconds per asset:** on some networks the Instagram CDN hosts resolve to IPv6 addresses that never answer, and `urllib` waits out its 30-second connect timeout on each asset before falling back to IPv4 (seen as sockets stuck in `SYN_SENT`). The paid page fetch is unaffected; only the downloads crawl. Prefer IPv4 in the run wrapper by filtering `socket.getaddrinfo` to `AF_INET` results. Switch only between sources: let the item in progress finish, then restart, because stopping mid-item loses an already-paid capture and stopping mid-request latches a hold.
- **Portal times follow the Mac's time zone,** which can change between runs. Check `date +%z` before matching portal rows to ledger attempts.
- **A run that another agent left unreconciled blocks the next one.** `init` refuses with `unreconciled_actual_charge` until every earlier attempt has a portal-confirmed charge. Read the signed-in Request log (load older rows until the run's window is covered), match every row by exact source URL and time, and run `reconcile-portal` before starting new work.
- **Re-slicing a slow note writer:** a stop message reaches a subagent only at its next tool round, so it may finish more items first. Check which notes exist before giving its remaining items to a new writer, and tell the new writer which ones to skip.

## Journal branch and failed-capture retries (2026-10-15)

- **Create the change journal's branch before marking rows.** The marking step writes each journal entry to a branch through the GitHub API; if the branch does not exist yet, the first write fails with a 404 and no Notion row changes. Create it from the journal repository's main branch, mark, then merge the journal PR and delete the branch. (Since 2026-11-20 the journal can instead live on a long-lived state branch that the run pushes to directly, with no PR; local instructions say which.)
- **One retry for a failed capture, only on the user's word** (superseded on 2026-11-10 by [automatic retries](#failed-saves-are-retried-and-filed-2026-11-10)). A paid page fetch that gave no usable media can now be retried once per source through `authorize-capture-retry` ([public capture](public-capture.md#one-user-directed-retry-after-a-failed-media-capture)). Record the user's own words as the direction. An agent safety check may treat adding or using this exception as security-sensitive; it needs the user's explicit yes to the exception itself, not only to the queue run.

## Failed saves are retried and filed (2026-11-10)

Asking the user before each retry cost more than the retries: on 2026-11-10 one evening
brought three separate questions (an empty capture, a String 502 and three older empty
captures), each about a third of a cent. The user: "i dont want to keep getting peppered
with retry request. if its in my notion queue, i want it filed. if it fails, i want the
fail properly addressed and documented proactively. i can be notified what happened after
the fact", then "by default you can retry each a few times".

- **String retries by itself.** A source whose requests brought no usable post is tried
  again by its next ordinary `fetch`, up to three times after the first, inside the run's
  limits ([automatic retries](public-capture.md#automatic-retries-of-a-failed-source)).
  It never re-requests a post that came back usable, and never one whose answer looked
  like a billing problem.
- **Retry after the other links.** A failure straight after another one is weak evidence
  about the post; String may just be busy. Release the hold, go on with the batch, then
  fetch the failed links again.
- **File what can't be captured.** After the last retry, write the note from the Notion
  row (link, saved prompt, typed text), say in it what failed and when, mark the row
  `noted` and list the save in the report. A bare `fail` row is no longer an end state.

## Cloud runs (2026-10-31)

Notes from planning the queue on a cloud machine instead of the owner's computer. Which repositories, keys and branches a cloud run uses belongs in local or private instructions, not here.

- **YouTube refuses `yt-dlp` from cloud servers.** From a datacenter IP it answers "Sign in to confirm you're not a bot" (HTTP 429 on the page first). Do not switch player clients, pass browser cookies or route through a proxy to get past that check. The supported route is the Gemini API's own YouTube URL input (public videos only): a `file_data` part whose `file_uri` is the watch URL, with `generationConfig.mediaResolution` set to `MEDIA_RESOLUTION_LOW`. A 125-second Short measured 11,460 video tokens (about 92 a second). On a new free-tier key on 2026-10-31, `gemini-3.8-flash` and `gemini-3.7-flash` answered 503 "high demand" for over 20 minutes (the non-streaming endpoint just held requests open; `streamGenerateContent` returns the 503 within seconds), `gemini-2.5-flash` is closed to new keys, and `gemini-3.5-flash-lite` transcribed the same Short in 5 seconds. Transcription doesn't need a large model: try Flash-Lite first. On Gemini's free tier the limit is 8 hours of YouTube video a day, and free-tier requests may be used to improve Google's products, so send only the public link and a transcription request. The result is a model transcription, like Whisper, not the creator's captions; say so in the receipt. Use `python scripts/igx.py youtube-gemini <url>` (key from `GEMINI_PERSONAL_API_KEY`, override with `--key-env`): it streams the request, accepts a transcript only when Gemini ends it with `finishReason: STOP` (a Flash-Lite stream once ended mid-sentence without one), retries a busy or cut-off answer once after 20 seconds, then moves down `gemini-3.5-flash-lite`, `gemini-3.5-flash`, `gemini-3.6-flash`, `gemini-3.8-flash` (3.5 and 3.6 Flash answered on the free tier on 2026-10-31 while 3.8 and 3.7 were busy all morning). It writes `downloads/youtube/<id>.gemini.txt` and `<id>.gemini.json` (model, tries, token usage).
- **Tools on a fresh Linux container:** `ffmpeg` may already be there; run `apt-get update` before `apt-get install tesseract-ocr`, and install `yt-dlp` and `faster-whisper` with pip. The Whisper model downloads on first use.
- **String on a cloud machine:** when the environment injects the String key at its network proxy, set `STRING_AI_API_KEY=proxy-injected`. That selects inherited `HTTPS_PROXY`; environments with their own managed secret placeholder retain it and use `STRING_USE_HTTPS_PROXY=1` instead ([November 9 lesson](#managed-transport-and-failure-lessons-2026-11-09)). After `init`, run `public-capture check-access --run <run>` (free); `fetch` refuses to reserve until it passes. A 401 hold from a missing key is released with `resume-reviewed-unauthenticated` ([public capture](public-capture.md#reviewed-release-after-string-refused-the-key)); a timeout, a busy String, a dead post or a crash mid-fetch with `resume-unattended`, after a fresh key check, so an unattended run carries on with its next source and a hold left by one night restarts the next ([unattended release](public-capture.md#unattended-release-a-run-carries-on-by-itself)). The durable ledger in `~/.local/state/ig-yt-x-knowledge-extract/` is lost with the container, so a cloud run must restore it before the first capture and save it after the last, or the one-request-at-a-time and no-refetch guards stop holding. String's REST response carries only the billed request type, never the charge, and a new run refuses to start until every earlier attempt has a portal-confirmed charge (`unreconciled_actual_charge`). A cloud machine can't read the signed-in portal; `settle-from-price-list` is the stand-in for clean runs ([public capture](public-capture.md#price-list-settlement-where-the-portal-cant-be-opened)).
- **No iCloud on a cloud machine.** Write notes only where the local instructions say. A one-way copy job that mirrors the vault into a repository can delete notes it did not write, so never write straight to the branch such a job owns.
- **Gemini can draft the notes (2026-11-03).** Where agent turns are what a run costs, `python scripts/igx.py note-gemini <items.json> --out <vault root> --results <results.jsonl>` drafts each captured save with Gemini instead. It sends the item's captured text files (or those found by key under `downloads/`), up to 6 slide or photo images, the link, author, saved prompts and typed text, together with [the note-writer brief](note-writer-brief.md)'s reading, stills, note and result-line sections and this repo's body structure, and asks for the note's fields as JSON. The program writes `<folder>/<key>-<slug>.md` itself: the frontmatter (link, saved URL, page IDs, dates, the exact prompt) comes from the item, never from the model; topics outside the hub list are dropped; a prompt read from a saved title must be words that title contains; the folder is the platform archive (`instagram/extractions`, `youtube`, `twitter`) or, for articles and Reddit, the primary hub, unless the item names one. A key already filed in the vault is reported as `exists`, and nothing is overwritten. It uses the same model ladder and STOP check as `youtube-gemini`; an answer that isn't valid JSON or names no known hub counts as cut off, a request waits at most 120 seconds, and a model whose daily allowance is used up (`429`, a `PerDay` quota), or that stayed busy or silent through both tries on two items, is skipped for the rest of the run, with the limit Google reports kept in the result line's `tries`. Result lines follow the brief's shape plus `model`, `usage`, `tries` and `unsourced_numbers` (numbers in the draft that aren't in the material, flagged `check-numbers`). Drafts carry `drafted_by` and `status: extracted`. Free-tier requests may be used by Google to improve its products, so the command sends no page IDs, dates, local paths, vault notes or keys; `--dry-run` shows each request's size without sending it.
- **A Gemini draft still needs an agent's read (2026-11-03 samples).** Two saves already filed by Sonnet writers were redrafted with the free key: a URL-only YouTube Short and an article saved with a question about the owner's own projects. Only `gemini-3.5-flash-lite` answered that hour (3.5 and 3.6 Flash returned 503 "high demand", and 3.8 Flash stayed silent for over 10 minutes); it drafted each in a few seconds. The drafts' numbers and names all came from the material (a founder's full name that looked invented was in the page's structured data), but they showed less judgment than the agent-written notes (no selection-effect caveat on an earnings chart) and answered the project question with a generic yes, because the model doesn't know those projects' rules. A first version also repeated the prompt bullet in the TL;DR and picked an unlikely hub; the command now drops a repeated prompt bullet, and the brief describes each hub. So the agent reads every draft before filing it (private details, the prompt's answer, flagged numbers and names, handoffs), fixes what's wrong and sets `status: reviewed`.
- **The free tier is checked, so Gemini can't bill (2026-11-03).** A Gemini key has no billing of its own: its Google project is free until someone links a billing account to it, and past the free allowance Google refuses requests with 429 instead of charging (Google's billing page, read 2026-11-03). `python scripts/igx.py gemini-tier` checks before a run: it asks a model that has no free tier (`gemini-3.1-pro-preview`, then `gemini-4-argon`), which a free project refuses with quotas named `...-FreeTier` and a billed one answers. Exit 0 means free, 4 billing linked (don't use Gemini that run), 5 unknown (no probe model answered clearly; say so and update the probe list). `note-gemini` runs the same check first, and both Gemini commands stop with exit 4 on a 402 or a quota that isn't a free-tier one, leaving the rest for the usual way; `note-gemini` then marks the remaining items `not-sent`. Its last output line is a JSON summary (counts, requests, tokens, tier, skipped models, any billing stop) for the run report. On 2026-11-03 the cloud key's project was refused with four `-FreeTier` quotas by both probe models.

## Managed transport and failure lessons (2026-11-09)

String secret routing and anonymous CDN egress are separate explicit choices; a configured placeholder alone does not prove access. Keep the personal-account hold, original charges and exact-source no-refetch guards intact. An explicitly authorized, one-time transport recovery can reuse a hash-bound retained page without another provider request. Detailed setup and limits: [public capture](public-capture.md), [managed media transport](public-capture.md#managed-cloud-media-transport) and [transport recovery](public-capture.md#explicit-cloud-transport-recovery).

Failure handlers must record the intended hold before raising, including carousel soundtrack rechecks. Test the exception path: an undefined variable there passed the success-path suite but skipped the hold. The regression check now verifies that one failed download records its hold, prevents another fetch and preserves the original charge, manifest and photos.

## Cloud queue review and recovery lessons (2026-11-09)

### Resume and parallel ownership

After a runtime restart or usage interruption, inspect live capture, processing and
Gemini jobs, locks and the live ledger before relaunching anything. The database
can be newer than its last pushed snapshot: never replace it with an older copy.
Use SQLite's backup API for a consistent, immutable checkpoint while the single
provider coordinator retains its live database. Preserve attempts, charges and
holds; a new bounded run is not permission to retry an attempted source. Report
price-list settlement, portal-displayed amounts (including precision), unknown
charges and reservations separately under the existing [billing rules](public-capture.md).

Assign reviewers disjoint source-ID shards with exact saved rows/prompts,
normalized captions/transcripts, selected local frames and Gemini draft/results.
They make no source requests and do not mutate the ledger, Notion, shared hubs or
project files. For receipt-only review, return reviewed Markdown, relative paths
and hashed media-copy pointers. The integration owner treats these as data,
checks scope/hashes and materializes only task-owned paths. Do not rerun a rejected
reviewer write with broader permissions.

Use one bounded, locked local-processing pool with active source IDs, child PIDs
and logs for restart adoption. A failed handoff inspection must stop the handoff,
not fall through into launching another coordinator. Preserve in-flight children
and one owner of processing receipts. Duplicate local-processing records are not
proof of duplicate provider requests: retain the audit and count unique sources
and ledger attempts separately.

### Public media and complete coverage

Try ordinary permitted public reading before metered recovery. Logged-out public
pages or official embeds can expose an attachment absent from search indexes.
Use the inherited proxy/CA and existing anonymous host/redirect guards; never use
cookies, account automation or identity rotation to defeat a gate.

Measure the attachment rather than adopting its caption's duration. An excerpt
is not the complete talk. Distinctive phrase anchors against official captions
and a consistent time mapping can establish its source and boundaries; local ASR
timestamps remain approximate. Keep sections outside the attachment out of its
extraction unless separately requested.

HTTP 200 and Gemini's `STOP` are not proof of coverage: a complete audio input once
produced an invented early ending. Compare the beginning, internal transitions
and end against retained evidence, reject unmatched material, and use contiguous
intervals with absolute offsets for chunked processing. Never claim listening
when audio input is unsupported; retain the audio and state the unperformed
musical judgments.

Pass the designated free-key variable explicitly with `--key-env` on every
Gemini command. Record tier evidence separately from functional success and
returned model/token totals; honor billing stops and never borrow a billed key.
A durable source-specific failed/blocked draft can leave other unattempted items
processable: distinguish exit 3 from configuration/billing stops, skip handled
keys, and stop if no durable progress was recorded. Agent fallback requires
sufficient retained evidence.

### Diagnose and deliver from evidence

A large HTTP 200 Instagram page may contain routing references but no exact-source
media. Record sanitized byte counts, matching-node counts and diagnostics; status
or size alone does not establish private/deleted content. Keep raw responses and
signed media URLs local. For an exact-source wrapper, inspect field presence and
public-branch nullness before proposing parser recovery. A null
`if_not_gated_logged_out` with an explicit restricted `gating_ruling` is not a
recovery opportunity. A synthetic fixture is not evidence that an actual failed
capture contains public media. Do not loosen guards or hand-edit the ledger.

Distinguish creator copy from genuine saved prompts and preserve every duplicate
row's exact URL/date/page ID and prompt/answer pair. Inspect visual details when
OCR is weak. An external free recipe card linked by the retained source can be
read normally without a comment, DM, signup or another Instagram request; keep
caption/speech discrepancies and missing quantities explicit.

Before marking, verify published notes/hubs, persistent media and actual required
project delivery. Prepared files are not merged handoffs. Keep inaccessible or
long follow-ups separate from ready sources, consolidating destination and
technical-journal PRs per the run's batching instructions. Run the
[scoped filing check](obsidian-filing.md) only on current ready records after
writers finish; fix errors and rerun changed records, classify reference warnings,
and save its JSON report/tool commit. It supplements source, prompt, privacy and
media review. Journal first, then read back intended changes and preserved context.
