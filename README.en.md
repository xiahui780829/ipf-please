<p align="center">
  <a href="https://xiahui780829.github.io/ipf-please/"><img src="media/logo.png" width="160" alt="IPF, PLEASE"></a>
</p>

<h1 align="center">IPF, PLEASE</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b>
</p>

<p align="center">
  The sequel to <i>IP, PLEASE</i>, a Papers, Please–style pixel game.<br>
  Anthrotzka went public, and every ban is now revenue. You're still inspector Claude at the UTC+8 Border Checkpoint: every old rule still applies, and there's a new one each day.
</p>

<p align="center">
  <a href="https://xiahui780829.github.io/ipf-please/"><b>▶ Play in your browser: xiahui780829.github.io/ipf-please</b></a><br>
  <sub>Pick <b>English</b> on the first screen.</sub><br>
  New here? Play the first game, <a href="https://ip-please.github.io/">IP, PLEASE</a>, first (<a href="https://github.com/ip-please/ip-please.github.io">repo</a>) · <a href="https://space.bilibili.com/3707008398134122">Bilibili</a>
</p>

<p align="center">
  <img src="media/gameplay-en.gif" width="640" alt="Gameplay: Max guy pays a $2,400 yearly plan up front; inspection shows a US passport but a +86 phone number; the DENIED stamp lands, ANT stock jumps 7%, he asks “What about my money?!” and Claude replies “Revenue confirmed.”">
  <br>
  <sub>Day 2: “Payment first, please.”</sub>
</p>

- 5 days of story plus an ending, about 25 minutes, auto-saves after each day; same story as the Bilibili video
- 中文 / English: pick a language on the first screen (it also peeks at your device's timezone for a joke, locally only)
- Drag papers with your finger on a phone in landscape, or with the mouse on a computer
- A plain static web page that loads nothing from outside; download the repo and double-click `index.html` to play offline
- The bottom-right corner of the title screen links to the first game, GitHub and Bilibili (the credits keep just GitHub and Bilibili); the first game links back here
- Preview: add `#end` to the URL to jump to the credits, or `#title` for the title screen

## In English

- **Chinese that gives people away stays in Chinese**: “Hello, I am 美国人。”, verbal tics, quiz answers, fast-lane lines. The inspection banner explains in English what doesn't add up.
- **Quiz lines show the original plus a literal translation.** Every mainland Chinese traveler finishes the line on reflex; business travelers and real Americans just look confused.
- **Each day's newspaper has a Translator's Note** explaining the memes: America (UTC+8), VPN “ladders”, “run” (润), 996, and more.

## How to play

Call the next traveler → drag their papers onto the desk → check them against the Constitution → stamp → hand the papers back. As in the first game, in CHECK mode you click two fields that contradict each other, or click something the traveler said. There are a lot of rules now, so clicking just the wrong field also raises a warning (no need to click the Constitution article too). Lines where someone abuses Claude can be clicked as well.

| Day | Date | New rules / tools |
|---|---|---|
| 1 | 11.09 | Chinese window, UnionPay lane (Constitution pages 1–2 are the same as the first game; fail the quiz → DETAIN) |
| 2 | 11.10 | Anthrotzka IPO: travelers pay first, then get inspected. Denying someone who paid = revenue confirmed (7% cut). Abusing Claude → DETAIN |
| 3 | 11.11 | GPS location (IP still checked) |
| 4 | 11.12 | New Constitution: §8 headquarters · §9 shareholders · §10 AIs may not be detained · §11 ban list (earlier bans count); company lookup |
| 5 | 11.13 | New accounts: banned travelers come back in disguise |

## Rules of the game

There is only one set of rules and no difficulty switch: denials need evidence, and three mistakes get you fired.

The Constitution has four extra articles:

| Rule | What it means |
|---|---|
| **§14 Documents must be valid** | An expired passport / document (EXP field) counts as a discrepancy |
| **§15 Signature must match the MRZ** | If the machine-readable zone at the bottom of the passport names someone other than the signature holder, the passport is forged |
| **§16 Denials need evidence** | To deny someone you must point out **every** discrepancy on them in CHECK mode. Miss one, or point out none, and it's counted as your mistake |
| **§17 Three mistakes: you're fired** | Three mistakes in one day and you walk out. The remaining count is shown at the bottom-left of the booth |

Plus more traps: **a bill that doesn't match the IP address** (the traveler is in city A, the bill was issued in city B), and **stacked discrepancies** — some travelers break 2–3 rules at once, and extra such travelers are inserted into every day's queue.

Being fired lets you start the day over.

## Endless mode

Besides "Start over", the title screen has a gold **ENDLESS** button. It is a different game: no scripted characters, no story newspaper, no ending.

- **The queue is fully procedural from day 1**, but every rule is live at once: GPS, company lookup, the ban list, and Articles 14-17
- **Difficulty scales with the day**: the queue grows from 4 to a cap of 9, and the share of travelers with *several* problems at once climbs from 10% to 50%
- **Rack rent climbs with the day** (day n = 5 + (n-1) x 12). Income is capped, rent is not — so there is always an end
- **You lose** when the balance goes negative or the whole family is gone. The day you reach is your score
- The title screen keeps your **best run**

Skipping "Training data" and "Cooling" saves money, but the family starves. That is the only other way out.

## Pause and saving

**Pause menu**: press `ESC` during play (or on the end-of-day screen). The booth stops completely — the clock halts and queued events wait. The menu offers:

- **Back to work** — return to the booth
- **SAVE** — open the save menu, pick any of the three slots
- **Back to title** — auto-saves into slot 1, then returns to the title screen
- **Sound: on / off** — same as the `M` key

**Saving**: on the end-of-day screen, SAVE sits next to "sleep, continue tomorrow". It stores **the next day** (savings, family state, ban list and all), so loading picks up where you left off. The title screen's LOAD button opens the slot list.

Saving from the pause menu stores **the current day** instead, so loading restarts that day from the top.

| Where | What's stored | After loading |
|---|---|---|
| End-of-day screen | The next day | You carry on tomorrow |
| Pause menu | The current day | You restart this day |

The auto-save (written every night) and the manual slots are separate: the title screen's "continue" reads the auto-save, "load" reads the manual slots.

## Files

| Path | What's inside |
|---|---|
| `index.html` | The page |
| `main.js` | Scene switching, input, main loop |
| `booth.js` | The booth: papers, stamps, CHECK mode, quiz, detain, payment, GPS, company lookup, ban list |
| `world.js` | Top half of the screen: ANT ticker, refund queue, phones and fish in the line, the silk banner, the final crash |
| `events.js` | Fast lanes, fish swarm, usage limit, the author (§13), George's Chinese chat, ending |
| `screens.js` | Boot, intro, title, newspaper, end-of-day summary, credits, save, links in the corner |
| `menu.js` | Pause menu (ESC), save menu, save slots |
| `data.js` | The script: each day's travelers, newspapers, random travelers, abuse pool, quiz lines |
| `docs.js` | Documents: passport, cards, receipts, good-morning card, silk banner, Constitution |
| `gfx.js` / `sfx.js` | Pixel drawing / sound synthesis (all generated live, no audio files) |
| `i18n.js` | Language: the language-select screen and `T()` lookups; in English mode `gfx.js` translates text before drawing it |
| `en.js` | English translations (keyed by the original Chinese), Chinese kept as-is (the giveaways), daily Translator's Notes |
| `assets.js` | Pre-rendered characters, backgrounds and glyph atlas (generated by `tools/build_assets.py`; don't edit by hand) |
| `tools/` | `pp/` draws characters and scenes (shared with the video), `build_assets.py` builds assets (English signs, stamps and newspaper art get `:en` variants), `playtest.js` plays the whole game automatically, `check_en.js` finds missing translations, `audit_en.js` / `audit_zh.js` find text that overflows in either language, `check_evidence.js` verifies every discrepancy is actually clickable, `record_gif.js` + `make_media.py` build `media/` |
| `media/` | Logo and gameplay GIFs for the README, link preview card `og.png` |

## Editing and rebuilding assets

After changing in-game text (new Chinese characters must go into the glyph atlas) or how characters are drawn, regenerate `assets.js`:

```bash
pip install -r tools/requirements.txt
python tools/build_assets.py
```

If you change a Chinese line, update the matching key in `en.js` too (it must match the Chinese exactly). To list anything missing:

```bash
node tools/check_en.js
```

Local preview: run `python3 -m http.server 8952` in the repo root and open <http://localhost:8952>.

## Automated playtest

A virtual clock plus real mouse events play from boot to the credits and screenshot the key moments:

```bash
python3 -m http.server 8952 --bind 127.0.0.1 &
PW_CORE=<path to playwright-core> node tools/playtest.js <screenshot dir>
```

`LANG_PICK=en` plays in English; `DAYS=2` plays only the first two days; `SEED=777` draws a different set of random travelers; `MISTAKES=d1-1-JOHN,jorji-deny` gets a few travelers wrong on purpose, to see citations and the other branch.

## README GIFs

```bash
LANG_PICK=zh PW_CORE=<path to playwright-core> node tools/record_gif.js /tmp/gif-zh
LANG_PICK=en PW_CORE=<path to playwright-core> node tools/record_gif.js /tmp/gif-en
.venv/bin/python tools/make_media.py /tmp/gif-zh /tmp/gif-en      # → media/
```

Building the GIFs needs a **full** ffmpeg (`palettegen` / `paletteuse` palette quantization). `make_media.py` looks for the `FFMPEG` env var → `ffmpeg` on PATH → the copy bundled with `imageio-ffmpeg`. The ffmpeg that ships with playwright is a stripped build (webm/mjpeg only) and **has no palettegen**, so it won't work — `pip install imageio-ffmpeg` gets you a full one.

## Credits and license

- A tribute to Lucas Pope's *Papers, Please*. This is a fan-made satire and every character is fictional. It mocks blocking by region and by shareholding, and the absurd disguises around it, not any ethnicity or group.
- All art, music and sound effects are generated by code written with Claude Code.
- Code released under the [MIT](LICENSE) license.
- Pixel font: [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font), SIL Open Font License 1.1 (see `OFL-fusion-pixel.txt`).
