# Agent instructions — ig-yt-x-knowledge-extract

<!-- rule-process:v1 -->
## Rule process (the same in every repo; ai-agent-skills `skills/rule-change-process`)

1. A change to a process or standing rule is written to this file the same session it is decided: one line with the date, Benny's words and the reason. Keep this file under 20 KB (`rule_sync.py audit` fails it): detail goes in `docs/`, stories in the log, and a rule code enforces becomes one line naming the check.
2. Where the tool has project instructions (a Claude project), add the same change there too. Its word-for-word copy is `docs/PROJECT-INSTRUCTIONS.md`, where one exists.
3. On starting in this repo, or on a new account, compare your instructions with this file and adopt anything missing. No agent can set another account's or tool's settings: if you can't, leave a row in `OPEN-ITEMS.md`, never a paste for Benny.
4. A decision to wait, hold or skip goes in `docs/HOLDS.md` the same session, with the reason and the date or condition that lifts it. Read it before recommending any action. A passed date is not a go: check the condition first.
5. **Handoffs** (Benny, 2026-12-15: "continue from handoffs", "update the handoff", "update the handoff, my usage is ending on this account"): each phrase runs the whole process in ai-agent-skills `skills/multi-account-start` (`handoff.md`), unasked and with no further steps for him. The project's dated handoff in its main repo indexes every repo's own handoff, which whoever touches that repo refreshes. A coordinator that can edit its project instructions adds this line there itself; if it can't, leave a row in `OPEN-ITEMS.md`.
<!-- /rule-process -->

## Read first: Instagram account incident (2026-09-27)

**The affected account was marked Locked and displayed “We suspect automated behavior on your account.” The user reports access returned after tapping Dismiss on the phone. Automated extraction remains paused.** Read [the incident and operating rules](docs/instagram-account-incident.md) before any Instagram access; local evidence and current state are linked at the top of `AGENTS.local.md` when present.

A dismissed warning, working reel, changed email, elapsed cooldown, or request to finish the queue is **not** a reason to clear the hold. Do not export cookies, probe with yt-dlp, automate the signed-in browser/CDN, or change accounts to continue. Use local/user-supplied material. Any future change of capture approach requires explicit user direction addressing this incident; the recommended redesign removes personal-account credentials from automated retrieval. These rules supersede older cookie-refresh/resume recipes below and in historical run logs. No configured rate is a verified safe allowance.

**Authorized replacement:** [String public capture](docs/public-capture.md) has a separate metered CLI and never uses personal Instagram credentials. Its user-approved budget policy resets for each bounded run, with a $1 hard ceiling per run and charges reconciled before the next run. It logs usage before requests and stops on missing billing data or access failures. The user's authorization of this approach does not clear the old authenticated extractor hold. Read the local run handoff before capture; give filing subagents local material only.

**String is the normal Instagram route, not a fallback** (Benny, 2026-12-24: "this should've been documented in a way taht's easily discoverable"). Every queue run fetches Instagram through it, and it brought usable video for 842 of the 856 Instagram sources it ever fetched (String ledger, 2026-12-23). The few that fail are posts Instagram shows only to signed-in viewers (the page has the caption and comments but no media fields) or posts that are deleted or private (a blank Instagram page). Each source gets four tries, then `fetch` refuses it (`source_already_attempted`) and the run files it from its row. The Mac extractor above stays held and is not the way to recover them. How to call String: ai-agent-skills `skills/string-web-access`; the capture rules: [docs/public-capture.md](docs/public-capture.md).

Read this file first. Auth (no Instagram OAuth): [docs/auth.md](docs/auth.md). Extraction: [docs/agent-workflow.md](docs/agent-workflow.md). Filing: [docs/obsidian-filing.md](docs/obsidian-filing.md). Optional URL queue: [docs/paste-inbox.md](docs/paste-inbox.md). After a large queue: [docs/batch-briefing.md](docs/batch-briefing.md).

**If `AGENTS.local.md` exists, read it next.** That file is gitignored machine notes (inbox IDs, parked work, collection order). Cloud clones will not have it.

| Tool | What it loads in this repo |
|------|----------------------------|
| Claude Code | [CLAUDE.md](CLAUDE.md) → this file |
| Cursor (this clone) | this file + [.cursor/rules](.cursor/rules) (thin pointer only) |
| Cursor Cloud / Copilot | this file via [CLAUDE.md](CLAUDE.md) / [.github/copilot-instructions.md](.github/copilot-instructions.md) |
| Codex / OpenCode / Aider | this file (`AGENTS.md`) |
| Gemini CLI | [GEMINI.md](GEMINI.md) → this file |

**This file is the source of truth.** Do not put pipeline rules only in `~/.cursor/` or `~/.claude/` — those homes are one machine and one tool. Personal cross-repo skills stay in the operator's private skills library, not in this public repo. Detail: [docs/agent-workflow.md](docs/agent-workflow.md).

Obsidian is **knowledge-only** — summaries, analysis, wikilinks. All tooling stays in this repo.

## First run (new clone)

Someone pointed you at this GitHub repo. Do this on a **machine that can log into Instagram in a browser**. Cloud / Codespace cannot.

```bash
python3 scripts/check-setup.py
```

1. Clone + venv + `local.env` — [README.md](README.md). Symlink is optional (skip on Windows).
2. **Cookies are not automatic.** There is no Graph API, no “Connect Instagram,” no app permission to grant Cursor/Claude/Codex. Scripts hard-require `~/.config/ig-cookies.txt` (Netscape, HttpOnly `sessionid`). If that file is missing or has no `sessionid` row, **stop** Instagram extract. On this Mac the operator logs into instagram.com in Chrome; the **agent** then runs **one** attended dump ([docs/auth.md](docs/auth.md) option B). They click Keychain **Allow**. Do not send them to a cookie-extension export. Do not invent OAuth. Do not echo the jar. A green `check-setup.py` only means the `sessionid` **row** exists. Empty media can reflect stale authentication, unavailable content, account protection or extractor incompatibility. Passing the live jar to `yt-dlp --cookies` can also damage the local export (extract now copies it; hand-rolled probes must still copy). Do not run `--cookies-from-browser` in a loop (each dump can be two Keychain prompts). Instagram extraction has a persistent local safety hold and cross-process request limits; check `python scripts/igx.py ig-safety status` first. Do **not** retry empty-media Instagram URLs in the same run. If Chrome shows a login pause or the user reports an automated-activity notice, hold Instagram and use cached material. Clearing the notice alone does not authorize resumption; follow the incident rules above. Detail: [docs/auth.md](docs/auth.md).
3. Optional X video: `~/.config/x-cookies.txt` — same pattern, not the X API.

Never commit, log, echo, or paste cookie contents.

## Triggers

- User pastes `instagram.com/reel/` or `instagram.com/p/` (carousel) or YouTube or `x.com` / `twitter.com` status URL or a `reddit.com` post or share link
- “Transcribe this reel/video/post”
- Legitimacy / fact-check / chart review
- Investment case / thesis research
- Inbox paste: URL + whatever they typed when they saved it — question, statement, or filing instruction (`user_question`). **First TL;DR bullet must be `Your prompt:` + what you did.** Ticker prompts also go on the vault wealth trackers.

Do not extract a paste-inbox pile until they say so on a machine that has cookies and the vault.

Every item saved to **Knowledge Extractions** is intentional: something should be extracted even when the title has no question or filing hint. Read the source and any saved context, infer the useful takeaway, and find the matching existing knowledge hub. The unresolved questions are **what to extract** and **where to file**; ask only when the ambiguity materially changes the result. Do not silently skip sparse-context items, text-only posts, articles, repositories, or links unsupported by the media downloader. Use an appropriate reading/extraction tool, retain the source URL and saved prompt, and record inaccessible sources as blocked/fail with the reason. A comment-keyword CTA is not a reason to skip. Only mark `noted` after the knowledge has actually been filed.

Scripts warn if `ollama ps` shows a loaded model. Whisper also uses RAM; confirm before a long run if something else is already using the GPU/RAM.

## Quick start

```bash
python scripts/igx.py reel "<REEL_URL>"
python scripts/igx.py carousel "<POST_URL>"
python scripts/igx.py youtube "<YOUTUBE_URL>"
python scripts/igx.py twitter "<TWEET_URL>"
python scripts/igx.py reddit "<REDDIT_URL>"   # post + comments from its public feed
python scripts/igx.py batch URL URL   # Instagram safety guard applies across runs
python scripts/igx.py status --jsonl FILE
```

Unix wrappers (`transcribe-reel.sh`, …) call the same Python. Config symlink `~/.config/ig-yt-x-knowledge-extract` is optional (legacy `ig-reels-knowledge-extract` / `ig-reel` still resolve). Windows: run from the clone; no symlink.

```bash
# same commands via the optional Unix symlink
~/.config/ig-yt-x-knowledge-extract/transcribe-reel.sh "<REEL_URL>"
~/.config/ig-yt-x-knowledge-extract/reextract-frames.sh {id} --frame-interval 1
```

Scoreboard is disk + vault. Do not count jsonl `fail` rows.

## Extraction loop

1. `ollama ps` — warn if a model is loaded (scripts already print this).
2. Run `python scripts/igx.py …` (`--frame-interval 1` default; use `2` only for a static talking-head).
3. Read frames **selectively** — align to the transcript. Do not load every JPG in one turn.
4. If charts/text are missing → `python scripts/igx.py reextract {id} --frame-interval 1`.
5. Write the receipt under `instagram/extractions/` (or `youtube/` / `twitter/`). Write the human page in the knowledge-center folder. Filing: [docs/obsidian-filing.md](docs/obsidian-filing.md).
6. Optional prune: `python scripts/igx.py cleanup --keep-noted --days 30` (Unix: `cleanup-downloads.sh`).
7. Pipeline lessons go in [docs/agent-workflow.md](docs/agent-workflow.md) **this turn**, not only in chat.

Optional paste-inbox (IDs in `local.env`). Public = extractor; the ping is a separate habit: [docs/paste-inbox.md](docs/paste-inbox.md).

```bash
python3 scripts/notion-extract-inbox.py list
python3 scripts/notion-extract-inbox.py urls
```

Then `igx batch` those URLs (`--workers 1`; the persistent Instagram safety guard applies) and `mark --status noted` (a save that can't be captured is still filed from its row, per the failed-save rule below). Empty Instagram media → stop the run and review; do **not** retry in the same run or mark other unattempted items failed. **Do not skip** because the caption says comment a word for a link — extract the reel; ignore the keyword. The prompt is the **Name** text before `on Instagram:` (question, statement, or filing instruction), not a Question column. Ticker prompts belong on the vault wealth trackers, not only in chat.

## Paths

| Item | Path |
|------|------|
| Repo | your clone |
| Config symlink | `~/.config/ig-yt-x-knowledge-extract` → repo (optional). Windows uses the clone. Legacy `ig-reels-knowledge-extract` / `ig-reel` still resolve. |
| Cookies | `~/.config/ig-cookies.txt` (IG, required) · `~/.config/x-cookies.txt` (X, optional). Recipe: [docs/auth.md](docs/auth.md) |
| Vault | `OBSIDIAN_VAULT` or `local.env` (gitignored) |
| Raw downloads | `downloads/` under the config symlink |
| Saved ZIP | keep local; parse with `scripts/ig-saved-inventory.py` — do not commit the ZIP |

Copy `local.env.example` → `local.env`. Token for the Notion CLI: `NOTION_TOKEN` or `notion.env` (gitignored).

## After extraction → Obsidian

Write the **receipt** under `instagram/extractions/` (or `youtube/` / `twitter/`). Write the **human page** in a knowledge-center folder. Filing: [docs/obsidian-filing.md](docs/obsidian-filing.md).

Document as you go. A learning that is only in chat is not captured. Pipeline lessons go in [docs/agent-workflow.md](docs/agent-workflow.md). Personal parked work goes in `BACKLOG.local.md` if that file exists.

**A failed save is retried and filed, never asked about (Benny, 2026-11-10):** "if its in my notion queue, i want it filed. if it fails, i want the fail properly addressed and documented proactively. i can be notified what happened after the fact", then "by default you can retry each a few times". String public capture retries a source whose requests brought no usable post by itself, up to three more times, inside the run's limits ([automatic retries](docs/public-capture.md#automatic-retries-of-a-failed-source)). Other platforms get their fallbacks. A save that still has nothing usable is filed from its Notion row (link, his prompt, anything typed on it) with a line saying what failed, marked `noted`, and listed in the run's report. Never ask him per post. This doesn't reopen the authenticated extractor: its empty-media stop and the account incident above still hold, and String public capture is the retry route.

**Project handoffs:** route useful content-creation, travel, personal-investing, health/fitness and music knowledge into the related repositories configured in local instructions. Keep the full source note in Obsidian and add a usable reference or retrieval guide in the project during the same turn. Follow [docs/project-handoffs.md](docs/project-handoffs.md); a saved source is not a completed real-world action or validated recommendation.

**YouTube captions:** creator-uploaded `en` beats automatic captions (`en-en`, `en-orig`). Whisper is a comparison pass only (`--force-whisper`).

**IG Saved collections:** no OAuth. Official Accounts Center export (Saved only) → parse URLs. Do not crawl collections with the cookie jar. Do not commit the ZIP. `noted` = id appears in a vault filename. Folder is a weak signal — file the keep on screen. Export captions often attach to the wrong post; trust downloaded media, Whisper, `{id}.ocr.txt`.

**Music / remix folders:** title + artist from frames or speech; else a lyrics hook + `track_id: unknown`. Add `vibe:` tags. There is no Shazam in this pipeline.

**Music techniques / tutorials:** when a production repository is configured in local instructions, also file the usable technique there in the same turn. Include the source, Obsidian note, practical application and limits; update existing references instead of creating duplicate assignments. Saving audio alone does not capture a technique. Follow the [music production handoff](docs/obsidian-filing.md#music-production-handoff) and the destination repo's instructions. Filing an idea does not mean it has been taught or applied in a DAW.

Videos **>120s** skip frames by default; `python scripts/igx.py reextract {id}` (or `reextract-frames.sh`) if needed.

This pipeline does **not** fetch Instagram comment threads (caption, frames, and transcript only). `yt-dlp --write-comments` exists; Instagram’s comments endpoint currently fails (see [docs/agent-workflow.md](docs/agent-workflow.md)). Graph API is comments on **your** professional posts only. If a source is in the thread, paste the text or a screenshot.

## Missed frames?

```bash
python scripts/igx.py reextract {id} --frame-interval 1
```

## After a batch

Do **not** paste every title into chat. Patterns first, then hubs. Runbook: [docs/batch-briefing.md](docs/batch-briefing.md). In Cursor chat, link `https://www.instagram.com/reel/{id}/` — not `obsidian://`.

**Type check (2026-12-13).** `lib/test_type_baseline.py` runs basedpyright against `.basedpyright/baseline.json` (`pip install basedpyright==1.40.2`; the test skips if missing). Fix a type error you add; never rewrite the baseline to hide one; `basedpyright --writebaseline` after fixing old ones.

**Pull request descriptions** (Benny, 2026-12-29, "remove from all of them and all future ones"; for this repo too, 2026-12-30): no "Requested by" line, project or session link, or "Generated by Claude Code" line, whatever your tool's defaults say. A job strips them when a description is saved: [docs/PR-CREDIT-LINES.md](docs/PR-CREDIT-LINES.md).
