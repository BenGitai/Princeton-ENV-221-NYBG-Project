# Garden Escapes (NYBG invasive species guide)

A static, mobile-first website that guides New York Botanical Garden visitors through its invasive
species. Built by Princeton ENV 221 students with Dr. Evelyn Beaury (NYBG); being handed to NYBG.
Human-facing docs: `HANDOFF.md` (overview for NYBG), `nybg-guide/README.md` (every content change, in detail).

## Rules that must not be broken

1. **Never write, paraphrase, summarize or "improve" species or site content.** Every sentence on the site
   is copied word for word from a named source by the pipeline and shows its source. If a source is
   missing, the page shows a dashed `[placeholder]`; do not fill it with your own text. New content is
   added by putting the source text, verbatim, with its citation, into a `guide-build-kit/content/*.json` file.
2. **Never hand-edit generated files:** `nybg-guide/data/guide-data.js`, `guide-build-kit/build/*`,
   `nybg-guide/assets/*`, `nybg-guide/audio/*`, and the block between `<!-- GAPS:START -->` and
   `<!-- GAPS:END -->` in `nybg-guide/README.md`. Change the input and rerun the script.
3. **Visual or code changes must not change any visible wording.** After a restyle, compare the rendered
   text before and after.
4. **The site must keep working from `file://`** (double-clicking `index.html`): classic `<script>` tags
   only, no ES modules, no `fetch()` of local files, no build step, no framework, no npm dependency in `nybg-guide/`.
5. **Only openly licensed photos** (CC0, public domain, CC BY, CC BY-SA, CC BY-NC variants), each credited.
   Never all-rights-reserved.
6. **The raw source files are private and stay out of git.** `.gitignore` is an allowlist: only
   `nybg-guide/`, `guide-build-kit/`, `claude-code-handoff/`, `.github/` and the root docs are committed.
   Never commit the NYBG species workbook, the Brand Guidelines PDF, the draft policy, or the student decks.
7. Pushing to `main` publishes the live site. Do not push to `main` or merge into it without being asked.

## Layout

```
nybg-guide/                 the website (this folder alone is what gets published)
  index.html                loads every script in order
  data/guide-data.js        GENERATED: NYBG.data = {species, webs, shared_nodes, tour, links, landing, assets}
  data/nurseries.js         hand-edited placeholder nurseries
  audio/voice-manifest.js   GENERATED: list of read-aloud clips; audio/voice/<key>.mp3 GENERATED
  css/tokens.css            all colors, fonts, radii, spacing (NYBG brand palette names)
  css/base.css components.css screens.css
  js/ns.js                  window.NYBG namespace, h() DOM helper, icons
  js/state.js               localStorage: quest progress, checklist ticks, intro seen, autoplay (default off)
  js/store.js               the ONLY code that reads NYBG.data
  js/router.js              hash routes; stops speech on every route change
  js/config/                nav.js, home.js, species-page.js (section registry: add an entry, it appears on every species page)
  js/components/            one file per component (readAloud.js is the voice player)
  js/screens/               home map stop species lookup quest hub guide
  debug.html                prints what the store returns
guide-build-kit/
  content/*.json            HAND-EDITED inputs: tour, id-checklists, nybg-voices, landing, links,
                            cornell-alternatives, public-sources, web-rules
  sources/public/           public-domain source documents the pipeline quotes
  build/*.json              GENERATED intermediate data
  tools/build_data.py       runs the whole pipeline (each step is its own script in tools/)
  tools/voice/              make_voice.mjs (records the clips), make_samples.mjs (voice samples), package.json
claude-code-handoff/        the original design mockup; reference only, do not edit
.github/workflows/pages.yml publishes nybg-guide/ to GitHub Pages on push to main
```

Routes: `#/` home, `#/map`, `#/map/N`, `#/stop/N`, `#/species/<id>`, `#/lookup?q=&filter=`,
`#/layers/<id>` (retired: opens Home with the garlic mustard example), `#/quest`, `#/hub`, `#/guide`, `#/guide/<section>`. Species ids are in `guide-build-kit/build/species.json`.

## Commands

```
# Rebuild the site data (run from the repository root; needs the private source files, see below)
python guide-build-kit/tools/build_data.py
#   ends with: "site data: ... -> nybg-guide/data/guide-data.js"

# Rerecord read-aloud clips for any new or changed text (run after every content change)
cd guide-build-kit/tools/voice && npm install && node make_voice.mjs

# Syntax-check the site's scripts
for f in nybg-guide/js/*.js nybg-guide/js/*/*.js nybg-guide/data/*.js; do node --check "$f"; done
```

- Pipeline needs Python 3 with `openpyxl` and `python-pptx` (Pillow for the reference-guide crop),
  poppler's `pdftotext` (not the xpdf one that ships with Git for Windows), and Node.js.
- Pipeline inputs that are NOT in the repository and must sit in the repository root:
  - Required, NYBG's own documents (NYBG supplied them and has its own copies):
    `NYBG Resources/Appendix5_Categories1&2_ForStaffHub_2026.xlsx`, `NYBG Resources/Forest-Plan-2016.pdf`.
    If they are missing, say so and stop; do not fabricate their output.
  - Optional, compiled by the ENV 221 students: any `*Info Page*.pptx`, `Invasive Species Reference
    Guide.pdf`, any `*-cascade.html`. `build_data.py` skips them when absent and reuses their saved
    extractions (`build/info_pages_*.json`, `build/cascade_*.json`, `content/transcribed/`). Do not
    delete those saved files.
- Run `node guide-build-kit/tools/check_site.mjs` before every push. GitHub runs it before publishing
  (`pages.yml`) and on pull requests (`checks.yml`), so a failure blocks the publish. Never weaken or skip it
  to get a deploy through; fix the cause. It is not a full test suite: also serve `nybg-guide/` with any
  static server, open each route, and check for console errors, broken images and horizontal overflow at
  375px and 1024px+.
- Keep the runtime guards: `safeUrl` and the on-handler rule in `js/ns.js` `setAttrs`, `decode`,
  `stopNumber` and the render try/catch in `js/router.js`, `sameKind` in `js/state.js`, and the
  prototype-free `byId` maps in `js/store.js`.
- `fetch_inat.py` calls the iNaturalist API (network); results are cached in `build/inat.json`
  (`--refresh` refetches).

## Read-aloud voice (how it works)

- `readAloud.js` reads the `textContent` of visible `[data-read]` elements inside the page's
  `[data-read-root]`, in DOM order. Source lines, credits, placeholders-as-components, links and controls
  are not marked, so they are not read.
- For each passage it computes `clipKey(text)` (cyrb53 hash of the whitespace-collapsed text, base 36) and,
  if `audio/voice-manifest.js` lists that key, plays `audio/voice/<key>.mp3`. Otherwise, or if the clip
  fails to load, it speaks that passage with the browser's Web Speech API.
- **`clipKey` exists twice, in `readAloud.js` and in `make_voice.mjs`, and the two must stay identical.**
- `make_voice.mjs` loads the site in jsdom, visits every stop and species page for each of the 12 months
  (some lines contain the month), records missing passages with Kokoro-82M (`kokoro-js`, voice `af_heart`,
  open source, runs locally on CPU, about 30 minutes for all 2,526 clips), deletes clips whose text is
  gone, and rewrites the manifest. Existing clips are kept unless `--force`.
  Flags: `--texts-only`, `--force`, `--voice <id>`, `--only "<text>"`, `--speed`, `--kbps`.
- `speakable()` in `make_voice.mjs` is the only place text is altered for speech (marks to pauses,
  `–` to "to", units). It must never add or change words. Pronunciation fixes go there.
- Any change to visible text on a stop or species page changes its key, so rerun `make_voice.mjs`
  before publishing or that passage falls back to the browser voice.
- Sound never starts by itself: the player needs a tap, and "Read each stop aloud when I arrive"
  (`NYBG.state.autoplay`) defaults to off. Keep it that way.
- If human-recorded clips have been dropped into `audio/voice/` (see `HANDOFF.md`), never run `--force`.

## Conventions

- ES5-style JavaScript in `nybg-guide/js` (`var`, function expressions, IIFE per file, `'use strict'`),
  everything registered on `window.NYBG`. Build DOM with `NYBG.h(tag, attrs, ...children)`, not innerHTML.
- All colors, fonts and spacing come from CSS variables in `css/tokens.css`; do not hard-code values elsewhere.
- Layout responds to container width, not device: screens switch at 900px, the species page at 760px.
- `localStorage` access goes through `js/state.js` only (wrapped in try/catch).
- Plain, short sentences in docs and UI text. No em dashes in new prose.
- Files use Windows (CRLF) line endings in places; preserve the existing line endings of a file you edit.

## Known open items (do not "fix" by inventing content)

- 11 of 12 tour stops (stops 2 to 12) are unconfirmed on the ground (`verify` in `tour.json`).
- Placeholders: walk time `[~75 min]`, weekly sightings `[###]`, nurseries, and
  "[native range not in sources]" on 383 species (this one is inside a `data-read` element, so
  the player reads it aloud; whether to keep that is NYBG's decision).
- The At home page has no read-aloud player.
- Brand fonts are stand-ins until NYBG supplies its licensed font files.
- The site does not tell visitors the voice is synthetic.
- The full generated list is at the end of `nybg-guide/README.md`.
