# Garden Escapes: handoff to NYBG

This document is for whoever at the New York Botanical Garden takes over *Garden Escapes*, the invasive
species guide built by Princeton ENV 221 students with Dr. Evelyn Beaury (NYBG Center for Conservation &
Restoration Ecology). It says what you are getting, how to run and publish it, how to change it, and what
is still open. You do not need to be a programmer for most of it.

- **Live prototype:** https://bengitai.github.io/Princeton-ENV-221-NYBG-Project/
- **Code and content:** https://github.com/BenGitai/Princeton-ENV-221-NYBG-Project
- **Status:** a working prototype. The content is sourced and cited, but several items need NYBG's review
  before it is shown to visitors (see [Before it goes public](#before-it-goes-public)).

## What you are getting

| Folder or file | What it is |
|---|---|
| `nybg-guide/` | **The website.** Plain HTML, CSS and JavaScript. No server, no database, no build step, no accounts. Copy this folder to any web host and it works. It also opens offline by double-clicking `index.html`. |
| `guide-build-kit/` | **The content pipeline.** Scripts that copy species text word for word from the source documents and write the site's data file. Also the voice recorder (`tools/voice/`). |
| `claude-code-handoff/` | The approved design mockup the site was built from. Reference only. |
| `README.md`, `nybg-guide/README.md` | The technical documentation. `nybg-guide/README.md` is the detailed one: every kind of content change is listed there. |
| `CLAUDE.md` | Instructions for an AI coding assistant (see [Working with an AI assistant](#working-with-an-ai-assistant)). |

What the site does: a walking tour on NYBG's Garden Map (12 stops: an introduction, 10 plant stops and a
"Take it home" stop), a page for each of the 421 species on NYBG's 2026 invasive list (38 with sourced
text, 383 with list data only), a species lookup, a "forest layers" diagram for garlic mustard on the Home
page, a scavenger hunt, native alternatives to plant at home, and a read-aloud player on every stop and
species page.

**The one rule the project was built on:** no species text on the site is hand-written. Every sentence is
copied word for word from a named source by the pipeline, and every section shows its source. Where no
source exists, the page shows a dashed `[placeholder]` instead of invented text. Please keep this rule: it
is what makes the guide trustworthy.

## Run it

Nothing to install. Double-click `nybg-guide/index.html`, or open the live link above. It works in Chrome,
Edge, Firefox and Safari, on phones and computers.

Online, it also loads web fonts, iNaturalist photos and a live iNaturalist record count. Offline it falls
back to system fonts and the counts in the sources.

## Publish it

The site is only static files, so any host works.

- **As it is now (GitHub Pages):** every push to the `main` branch republishes the site automatically
  (`.github/workflows/pages.yml`). To run it under NYBG's own GitHub account, fork or transfer the
  repository, then set Settings > Pages > Source to "GitHub Actions" once.
- **A safety check runs first.** Before each publish, GitHub runs `node guide-build-kit/tools/check_site.mjs`.
  If a change would break the site, or a private file or password is in the repository, nothing is
  published and the live site stays as it was. The Actions tab shows what to fix. Details: "Safety
  guardrails" in `README.md`.
- **On NYBG's own web server:** upload the contents of `nybg-guide/`. Nothing else is needed. It is about
  75 MB, of which about 58 MB is the read-aloud audio.

## Change the content

The short version: change a source or a file in `guide-build-kit/content/`, rerun the pipeline, rerun the
voice recorder, publish. Never edit `nybg-guide/data/guide-data.js` or `guide-build-kit/build/` by hand:
both are regenerated.

```
python guide-build-kit/tools/build_data.py
cd guide-build-kit/tools/voice
node make_voice.mjs
```

The common changes, each documented step by step in `nybg-guide/README.md` under "Update the content":

| To change | Edit |
|---|---|
| Tour stops, their order, their position on the map | `guide-build-kit/content/tour.json` |
| A species' spot-it checklist and seasonal notes | `guide-build-kit/content/id-checklists.json` |
| Quotes from NYBG staff on a species page | `guide-build-kit/content/nybg-voices.json` |
| The "Why it matters" cards and the welcome pop-up | `guide-build-kit/content/landing.json` |
| iNaturalist and herbarium links | `guide-build-kit/content/links.json` |
| Native alternatives (Cornell) | `guide-build-kit/content/cornell-alternatives.json` |
| Text filled from public-domain government sources | `guide-build-kit/content/public-sources.json` |
| Forest-layers diagram rules | `guide-build-kit/content/web-rules.json` |
| Nurseries for the ZIP search (still placeholders) | `nybg-guide/data/nurseries.js` |
| Colors, fonts, spacing | `nybg-guide/css/tokens.css` |

**What the pipeline needs:** Python 3 with `openpyxl` and `python-pptx`, poppler's `pdftotext`, and
Node.js. It also needs source files that are **not** in the repository. There are two kinds.

**NYBG's own documents (required).** NYBG gave these to the student team, so you already have them. Put
your copies at these paths, next to `nybg-guide/` and `guide-build-kit/`, with these exact names:

- `NYBG Resources/Appendix5_Categories1&2_ForStaffHub_2026.xlsx` (the invasive species list)
- `NYBG Resources/Forest-Plan-2016.pdf` (the Thain Family Forest Plan)

Without these two the pipeline stops.

**References compiled by the student team (optional).** These were put together by the ENV 221 students,
not supplied by NYBG, drawing on the material NYBG provided:

- any `*Info Page*.pptx` (the ENV 221 info-page deck: native range, "Why it matters", "Plant these instead")
- `Invasive Species Reference Guide.pdf`
- any `*-cascade.html` page (the garlic mustard cascade)

The pipeline runs without them: what it extracted from them is already saved in `guide-build-kit/build/`
(`info_pages_0.json`, `cascade_garlic-mustard.json`) and `guide-build-kit/content/transcribed/`, and it
reuses those. You only need the original files to change or add to those pages; ask the student team for
copies if you want them. On the site, text from these files is credited to the students, so NYBG can see
which passages to check against its own documents. Changes to the look of the site
(CSS) and to `nurseries.js` need no pipeline at all.

## The read-aloud voice

Every stop and species page has a "Listen to this page" player. It reads the page's own text, passage by
passage, and highlights the passage being read. It never says anything that is not on the page.

- **It is off until the visitor presses play.** The Home setting "Read each stop aloud when I arrive" is
  also off by default; a visitor can turn it on.
- **The voice is synthetic.** It was recorded with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M),
  a free open-source text-to-speech model (Apache 2.0 license), using its `af_heart` voice. It ran on a
  student laptop: no account, no API key, no cost, and no text was sent to any outside service.
- **How it was made.** `guide-build-kit/tools/voice/make_voice.mjs` opens the site, collects every passage
  the player can read on all 433 stop and species pages (in each of the 12 months, because some lines name
  the current month), and records one MP3 per unique passage: 2,526 clips, about 168 minutes, 58 MB, in
  `nybg-guide/audio/voice/`. Each file is named by a hash of the passage's exact text, which is how the
  player finds it.
- **If text changes,** that passage no longer matches its clip and the visitor's browser reads it in its
  own built-in voice until you rerun the recorder. Nothing breaks; the voices are just mixed.

### Make your own voice

You need Node.js. The first run downloads the model (about 330 MB).

```
cd guide-build-kit/tools/voice
npm install
node make_voice.mjs
```

Run with no options, it records only what is missing, which takes seconds after a small content change.

1. **Choose another Kokoro voice.** `node make_samples.mjs` records a 10-second sample of all 28 English
   voices into `samples/`; open `samples/voices.html` in a browser to listen.
   Then record the whole site with the one you like: `node make_voice.mjs --force --voice bf_emma`.
   A full recording takes about 30 minutes on a laptop.
2. **Fix a pronunciation.** The voice is given the page's words unchanged, except for a short list of
   marks in the `speakable()` function (for example `April–May` is said "April to May"). Add a rule there,
   then rerecord just those passages: `node make_voice.mjs --force --only "the word"`.
3. **Use a human narrator, such as an NYBG educator.** Run `node make_voice.mjs --texts-only`. It writes
   `texts.json`: every passage with its `key`. Record each passage and save it as
   `nybg-guide/audio/voice/<key>.mp3`, then run `node make_voice.mjs` once to rebuild the list of clips.
   You do not have to record all 2,526: the recorder fills in whatever is missing with the synthetic
   voice, and it never overwrites an existing clip unless you pass `--force`. A sensible start is the 12
   tour stops. Do not use `--force` afterwards, or the human recordings are replaced.
4. **Use a commercial voice service** (ElevenLabs, OpenAI, Google, Azure). Replace the `tts.generate(...)`
   call in `make_voice.mjs` with a call to that service; everything else (collecting passages, file names,
   the list of clips) stays the same. Check the service's license for public use and whether it requires
   telling visitors the voice is AI-generated. The whole site is about 122,000 characters.
5. **Turn the recorded voice off.** Delete `nybg-guide/audio/`. The player then uses the visitor's browser
   voice for everything.

**Worth deciding:** the site does not currently tell visitors that the voice is synthetic. If NYBG wants
that disclosed, add a line near the player or on the "How to use" page.

## Before it goes public

`nybg-guide/README.md` ends with a generated list, "Open items for Eve", that is rewritten on every
pipeline run. The main points:

- **Stop locations.** 11 of the 12 stops (stops 2 to 12) are marked "Spot to confirm": someone should walk the route and
  confirm each plant is really there, then set `verify` in `tour.json`.
- **Text filled from public sources.** 14 species have sections copied from U.S. government publications
  rather than NYBG's own documents. They are listed for review.
- **Placeholders.** The walk time (`[~75 min]`), the weekly sightings count, the nurseries, and the native
  range on 383 species pages ("[native range not in sources]", which the player also reads aloud).
- **Photos.** 411 of 421 species have an openly licensed photo, chosen automatically from iNaturalist.
  Please spot-check them for correct identification. They are loaded from iNaturalist, not stored here.
- **Fonts.** The site uses free stand-ins (Chonburi, Source Serif 4) for NYBG's licensed brand fonts (NY
  Botanical Gothic, GT Super Text). Add `@font-face` rules for the real files; the CSS already names them first.
- **Branding and ownership.** The header says "ENV 221 (Princeton) capstone prototype". NYBG should decide
  the final name, credit line, and whether its logo appears.
- **Accessibility.** Built with keyboard focus, reduced-motion support, alt text and the read-aloud player,
  but it has not had a formal accessibility audit.
- **No analytics, no cookies, no tracking.** The site stores only the visitor's own progress (found stops,
  checklist ticks, settings) in their browser. Add analytics only if NYBG's policy allows.

## Licenses and credits

- **Code:** MIT (see `LICENSE`).
- **Content:** each piece keeps the terms of its source and is cited on the page. Full list in `README.md`
  under "Content and credits": NYBG's own list and Forest Plan, ENV 221 student pages, public-domain U.S.
  government publications, Cornell IPM's native alternatives, openly licensed photos (Wikimedia Commons
  and iNaturalist, each credited to its photographer; some are non-commercial licenses, which matters if
  the guide is ever used commercially).
- **Map:** NYBG's own Garden Map 2025.
- **Voice:** Kokoro-82M, Apache 2.0.

## Working with an AI assistant

The repository includes `CLAUDE.md`, which [Claude Code](https://claude.com/claude-code) reads
automatically. Open Claude Code in this folder and ask in plain language, for example:

- "Move stop 5 to the Rock Garden entrance and republish."
- "Add this staff quote to the Japanese knotweed page: ..."
- "Rerecord the voice with bf_emma."
- "Run a check over the whole site and tell me what is broken."

`CLAUDE.md` tells the assistant the project's rules (above all: copy text from sources, never write it),
where everything lives, and how to rebuild, test and publish.

## Contacts

- Project lead at NYBG: Dr. Evelyn Beaury, Center for Conservation & Restoration Ecology.
- Student team, Princeton ENV 221 (all have access to the repository):
  - Benjamin Gitai, repository owner (GitHub: BenGitai)
  - Madison McNeal-Martinis, mm6360@princeton.edu (GitHub: maddymarie)
  - Jonathan Liu, jonathanliu@princeton.edu (GitHub: liujonathan24)
