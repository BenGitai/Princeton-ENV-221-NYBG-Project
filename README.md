# Garden Escapes: NYBG invasive species guide

A mobile-first guide to the New York Botanical Garden's invasive species. ENV 221 (Princeton) capstone
prototype, with Dr. Evelyn Beaury, NYBG Center for Conservation & Restoration Ecology.

**Live site:** https://bengitai.github.io/Princeton-ENV-221-NYBG-Project/

- **The website:** [`nybg-guide/`](nybg-guide/). Open `nybg-guide/index.html` in a browser (it works
  offline, no install), or use the live site. [`nybg-guide/README.md`](nybg-guide/README.md) explains how it works,
  how to update the content, and lists the open items for NYBG.
- **The content pipeline:** [`guide-build-kit/`](guide-build-kit/). Scripts that copy species text word for
  word from the sources and tag where each piece came from (`python guide-build-kit/tools/build_data.py`).
- **The design reference:** [`claude-code-handoff/`](claude-code-handoff/). The approved mockup the site was built from.

The raw source files (NYBG species list workbook, Forest Plan PDF, info-page decks) are not in this
repository. Regenerating the data needs them next to these folders. The site itself only needs
`nybg-guide/`. See "What is published" in [`nybg-guide/README.md`](nybg-guide/README.md).

Every push to `main` republishes the site (`.github/workflows/pages.yml`), after the safety check below passes.

## Safety guardrails

The site is built so that a mistake in a content file, a broken or tampered link, or a visitor's own
browser data cannot take it down or make it run anything it should not.

- **A check runs before every publish.** `node guide-build-kit/tools/check_site.mjs` (needs only Node.js)
  fails if:
  - a script the site loads is missing or has a syntax error;
  - the data does not load, or a tour stop points to a species that is not on the list;
  - any link or image in the data or in `nurseries.js` is not a web, mail or phone link (for example `javascript:`);
  - the code builds HTML from text or uses `eval`;
  - a private file (NYBG spreadsheets, slide decks, Word files, the Brand Guidelines) or a password, key or token is in git.

  GitHub runs it before publishing (`pages.yml`) and on every pull request (`checks.yml`). If it fails,
  nothing is published and the live site stays as it was. `build_data.py` runs it at the end of the pipeline too.
- **The site protects itself in the browser.**
  - Malformed or made-up links (`#/lookup?q=100%`, `#/stop/999`, `#/species/__proto__`) open a normal page.
    If a page ever fails to draw, Home is shown instead of a blank screen.
  - Corrupted saved progress is ignored instead of crashing the site.
  - Unsafe links are dropped when a page is built, even if one gets into the data.
  - Photos that no longer load (for example, deleted on iNaturalist) are hidden instead of showing a broken image.
- **No accounts, passwords, cookies, analytics or server.** A visitor's progress stays in their own browser.
  Only the deploy job can publish, and only after the check.
- **Tested (December 2026, Microsoft Edge, from `file://` and from a web server):**
  - All 451 pages show exactly the same text as before these guardrails.
  - None of 45 break attempts crashed the site (bad links, corrupted saved data, planted unsafe links).
  - Each planted problem (a stray comma, a `javascript:` link, a spreadsheet, a token) was caught by the check.
  - Not yet tested in Firefox or Safari.
- **Recommended on GitHub (repository owner only):**
  - Settings > Branches: protect `main`, require a pull request and the "Check site" check before merging.
  - Keep two-factor sign-in on for everyone with write access.

## Handing the project to NYBG

Start with **[HANDOFF.md](HANDOFF.md)**. It is written for NYBG staff: what the project is, how to run and
publish it, how to change content, how the read-aloud voice was made and how to make your own, and what
needs review before the guide goes public.

- **Hosting:** the site is the `nybg-guide/` folder and nothing else. Upload it to any web server, or
  fork this repository and turn on GitHub Pages (Settings > Pages > Source: GitHub Actions).
- **Changing content:** edit a file in `guide-build-kit/content/`, then run
  `python guide-build-kit/tools/build_data.py` and `node make_voice.mjs` (in `guide-build-kit/tools/voice`).
  The pipeline also needs two NYBG documents that are not in this repository; NYBG already has them (it
  supplied them to the student team). The references the students compiled themselves are optional.
  HANDOFF.md lists the file names and where to put them.
- **The one rule:** no text on the site is hand-written. Everything is copied word for word from a cited source.
- **With an AI assistant:** [CLAUDE.md](CLAUDE.md) gives Claude Code the project's rules, layout and
  commands, so you can ask for changes in plain language.

## Read-aloud voice

Every stop and species page can be read aloud. The player stays silent until the visitor presses play,
and "Read each stop aloud when I arrive" is off by default.

- **What it is:** a synthetic voice, recorded ahead of time. One MP3 per passage of on-screen text
  (2,526 clips, about 168 minutes, 58 MB) in `nybg-guide/audio/voice/`.
- **How it was made:** with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), a free open-source
  text-to-speech model (Apache 2.0), voice `af_heart`, run on a laptop by
  `guide-build-kit/tools/voice/make_voice.mjs`. No account, key or cost, and no text leaves the computer.
- **How it stays honest:** each clip is named by a hash of the exact text it was recorded from, and the
  player looks clips up from what is on the page. If the text changes, the old clip no longer matches and
  the browser's own voice reads that passage until the recorder is rerun. It cannot say words that are
  not on the page.
- **Make your own:** `cd guide-build-kit/tools/voice`, `npm install`, `node make_voice.mjs`. To hear
  all 28 English voices first, run `node make_samples.mjs` and open `samples/voices.html`; then
  `node make_voice.mjs --force --voice <name>`. HANDOFF.md also covers pronunciation fixes, recording a
  human narrator (for example an NYBG educator) for some or all passages, and using a commercial voice service.


## Content and credits

The code is MIT-licensed (see [LICENSE](LICENSE)). The content is not: every piece keeps the terms of
its source, and the site cites the source under each section.

- **New York Botanical Garden:** the facts in its 2026 invasive species list (names, synonyms, common names,
  Category 1/2 and the public lists that name each species), and the *Thain Family Forest Plan* (2016),
  Appendix 3, [published by NYBG](https://www.nybg.org/content/uploads/2017/04/Forest-Plan-2016.pdf).
- **Princeton ENV 221 students:** the info pages, the Invasive Species Reference Guide and the garlic mustard cascade page.
- **U.S. government works (public domain):** Swearingen et al. 2010, *Plant Invaders of Mid-Atlantic
  Natural Areas* (National Park Service & U.S. Fish and Wildlife Service); USDA Forest Service 2005,
  *Pest Alert: Hemlock Woolly Adelgid*; USDA Forest Service 2024, *Pest Alert: Beech Leaf Disease*;
  Stone 2009, *Iris pseudacorus*, Fire Effects Information System (USDA Forest Service). Copies are in `guide-build-kit/sources/public/`.
- **NYBG staff quoted on published pages:** short passages, each linked to its page, in
  `guide-build-kit/content/nybg-voices.json` (for example, Michael Hagen on steaming mugwort in the Native Plant Garden,
  and Robert Naczi on lesser celandine on the Bronx River floodplain).
- **NYBG Plant Tracker:** which invasive species are planted in the living collection, and where
  (`guide-build-kit/tools/fetch_plant_tracker.py`), linked to Plant Tracker on each species page.
- **Photos:** only openly licensed photos (CC0, public domain, CC BY or CC BY-SA), each credited on the
  site. They come from Wikimedia Commons (`guide-build-kit/photos/public/credits.json`), plus one info-page
  photo whose slide credits its Commons license. Species that had no photo now show an iNaturalist photo
  under a Creative Commons license (including non-commercial CC BY-NC variants, fine for this non-commercial
  student guide) or CC0, chosen from observations in the Garden first (`guide-build-kit/tools/fetch_inat.py`),
  each credited to its photographer and linked to its observation. All-rights-reserved photos are never used.
- **Cornell IPM:** the native alternatives in `guide-build-kit/content/cornell-alternatives.json`, from
  *Invasive Ornamental Plant Alternatives* (Eshenaur & Bachman, 2015, updated 2017), credited on each page.
- **iNaturalist:** "When to look" months, counted from research-grade observations in New York State.
- **Read-aloud voice:** synthetic, recorded with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
  (open source, Apache 2.0) by `guide-build-kit/tools/voice/make_voice.mjs`. It reads the page's own text.
- **Map and forest-layer artwork:** made for this project (`guide-build-kit/*.svg`).
