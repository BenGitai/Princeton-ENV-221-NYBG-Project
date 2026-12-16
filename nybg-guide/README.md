# Garden Escapes: NYBG invasive species guide

A mobile-first website that guides visitors to the New York Botanical Garden through its invasive
species. Student capstone prototype for ENV 221 (Princeton), with Dr. Evelyn Beaury, NYBG Center for
Conservation & Restoration Ecology.

Every species fact on the site is copied word for word from a source file by the scripts in
`guide-build-kit/`, and every content section names its source. Nothing in `nybg-guide/` contains
hand-written species text. The project's own sources come first (the published Forest Plan, ENV 221 info
pages, cascade pages). Where they are silent, gaps are filled from public-domain U.S. government
publications and openly licensed photos, each cited on the page. Where nothing is available, the page
shows a dashed `[placeholder]` that names the file that would fill it.

## Open the site

Double-click `nybg-guide/index.html`. It runs offline from your computer in Chrome, Edge, Firefox
and Safari, with no install and no server. When you're online it also loads the web fonts and a
live iNaturalist record count; offline it falls back to Georgia / Times New Roman and the record count
from the sources.

**Visual style.** Colors and type follow the *NYBG Brand Guidelines V1.0* (January 2024). The guide itself is
not in this repository (it stays local, see `.gitignore`). All palette values and the type roles live in
`css/tokens.css`, under the guide's color names (Cosmos Apollo, Sugar Pine, Helleborus...). Headlines use
NY Botanical Gothic and body text GT Super Text. Both are licensed fonts, so free stand-ins load until NYBG
supplies the files: Chonburi and Source Serif 4. Captions and metadata use Martian Mono, which is free. To use
the real fonts, add `@font-face` rules for them; the font stacks already name them first.

Pages you can link to directly (add these after `index.html`):

| Link | Page |
|---|---|
| `#/` | Home: the map first, then "Why it matters" (with the drop-down "See an example: Garlic mustard", the forest-layers web), then the invaders |
| `#/map`, `#/map/4` | Garden map (with stop 4 previewed) |
| `#/stop/4` | Stop 4 (phones: the stop page; wide screens: map + stop side by side). Stops 2–8 are NYBG's high-risk invasives; 9–11 are invasives in the living collection |
| `#/species/alliaria-petiolata` | Any species page (ids are in `guide-build-kit/build/species.json`) |
| `#/lookup?q=knotweed&filter=tour` | Species lookup (filters: `all`, `tour`, `full`, `pests`, `living`) |
| `#/layers/…` | Retired: opens Home with the garlic mustard example open |
| `#/quest` | My finds (the Garden Escape Quest log; reached from "My finds" on Home and the map's counter, not the menu) |
| `#/hub` | Take it home (with "Why this matters at home" and Cornell's native alternatives) |
| `#/guide`, `#/guide/layers` | How to use this guide (sections: about, map, species, lookup, layers, quest, hub, tips) |

On a first visit a short welcome pop-up explains why the guide exists (text: `landing.json` → `intro`); it is
remembered in the browser and can be reopened from Home ("Why this guide?") or the guide page.

`debug.html` prints what the data store returns, which helps when checking a content change.

## Update the content

Never edit `guide-build-kit/build/` or `nybg-guide/data/guide-data.js` by hand: they are regenerated.
Change a source or a `guide-build-kit/content/` file, then rerun the pipeline from the
`NY Botanical Gardens` folder:

```
python guide-build-kit/tools/build_data.py
```

It should end with `site data: 40 species, 8 webs, … -> nybg-guide/data/guide-data.js`, then
refresh the browser.

### What is published

Everything in `nybg-guide/` and `guide-build-kit/` is public. It holds facts and published text only:

- **NYBG's 2026 invasive species list:** the facts in its species tab (scientific names, synonyms,
  common names, Category 1/2, and the public lists that name each species). The workbook itself is not
  in the repository, and neither is its staff guidance (the Read Me tab on handling specimens in the
  living collections), the draft invasive species policy, or the methods guide. None of them are quoted
  anywhere.
- **Published text:** the Forest Plan (published by NYBG), the ENV 221 student pages, NYBG staff quoted
  from published web pages, and public-domain U.S. government publications.
- **Photos:** only openly licensed ones. `build_species.py` drops any info-page photo whose credit
  doesn't name an open license (or says "credit to confirm"). Native-plant photos are replaced by the
  Wikimedia Commons photos in `content/public-sources.json` (`plant_photos`), each credited on the page.
  The original deck and Reference Guide images stay on your computer (`guide-build-kit/photos/` is not
  committed, except `photos/public/`).

- **New info-page slide** (photo, native range, "Why it matters", "Plant these instead"): add the slide
  to the ENV 221 info-page deck (any `*Info Page*.pptx` in the `NY Botanical Gardens` folder, or a
  deck in `guide-build-kit/content/info-pages/`) and rerun.
- **New spot-it checklist** for a species without a cascade page: add it, copied word for word with
  its source, to `guide-build-kit/content/id-checklists.json`, then rerun. Format:
  `"<species-id>": {"source": "...", "items": ["..."], "seasons": [{"months": [4, 5], "look": "..."}]}`.
  `seasons` also feeds the "Right now" note on the page and "Look for it this month" on Home.
- **NYBG staff in their own words** ("From NYBG staff" on the species page): add a short passage, copied
  word for word from a published page, to `guide-build-kit/content/nybg-voices.json` with the page's
  author, title, date and link, then rerun. Each passage can have a title, a few sentences (`text`), one
  pull quote (`quote`) and who said it (`speaker`). A species listed only there still gets a page.
- **Forest layers (December 2026)**: the site no longer has a Forest layers page or menu item. Only the
  garlic mustard web is shown, as the drop-down "See an example: Garlic mustard" under "Why it matters" on Home
  (`js/components/webExample.js`). The other webs are still generated, ready if the page comes back.
- **New forest-layers rule**: add a rule to `guide-build-kit/content/web-rules.json` (regex → node,
  word-for-word quote, arrow label) and rerun. Every tour species gets a web generated by
  `make_webs.py`; nobody draws webs by hand.
- **Base map**: NYBG's Garden Map 2025 (`guide-build-kit/sources/nybg/Garden-Map-2025.pdf`), rendered to
  `guide-build-kit/garden-map-2025.png` (`pdftoppm -r 216 -png`, then reduced to 128 colors). `tour.json` → `map`
  names the file, its coordinate box (`viewBox`, the PDF's 846 × 576 points; north is to the left) and the credit.
  For a new NYBG map: render the PDF the same way, update `map`, and move the stops' x/y (read a place's
  position with `pdftotext -bbox`).
- **The scavenger hunt's species (December 2026)**: NYBG's seven high-risk invasives (Japanese angelica tree,
  Asian bittersweet, porcelain-berry, lesser celandine, mugwort, English ivy, Japanese knotweed; `"high_risk": true`
  in `tour.json`), plus the earlier tour species that NYBG still grows in its living collection (yellow flag iris,
  common periwinkle, Amur corktree). High-risk stops sit where iNaturalist observers most often record the species
  inside the Garden; living-collection stops sit at the plant's position on NYBG Plant Tracker. Garlic mustard,
  Japanese stilt grass, purple loosestrife and hemlock woolly adelgid left the hunt (no living plants in the
  collection) but keep their species pages and forest-layers webs (`former_webs` in `tour.json`). Map positions came
  from a fit between NYBG's named garden areas and the Garden Map's labels (about 2% of the map's width), so every
  new stop is marked "Spot to confirm".
- **Species lookup and pages (December 2026)**: no Category 1/2 labels, filters or source dots. A species page
  without a spot-it checklist in the sources has no checklist section. A species page with no text of its own
  shows "Learn more about this species": links to the USDA PLANTS Database and Kew's Plants of the World
  Online when either has the species, otherwise Wikipedia (`guide-build-kit/tools/fetch_learn_more.py` ->
  `build/learn_more.json`; USDA pages are confirmed with USDA's own search, Kew and Wikipedia come from
  Wikidata). Two species have no page in any of them (*Ocimum* × *africanum*, and oak wilt, listed as
  *Ceratocystis fagacaerum*) and keep the "[Only the NYBG list covers this species so far.]" note.
- **Living collection**: `guide-build-kit/tools/fetch_plant_tracker.py` asks the public map service behind
  [NYBG Plant Tracker](https://planttracker.nybg.org/map) which invasive species have living plants in the collection
  (`build/living_collection.json`). Species pages show where to see them, with a Plant Tracker link, and the lookup
  has an "In the living collection" filter.
- **Without the NYBG list workbook**: `guide-build-kit/tools/refresh_species.py` redoes the parts of
  `build/species.json` that come from `content/` (NYBG staff passages and tour stops), so those two files can be
  changed and the site rebuilt with `refresh_species.py`, `make_webs.py` and `bundle_site_data.py` alone.
- **New or moved tour stop**: edit `guide-build-kit/content/tour.json` (number, stage, place, map x/y,
  species id, `verify`) and rerun. Pins, the dashed route, the Quest list, stop pages and forest-layers
  webs all follow from it. If the route between two stops should curve, give the later stop a
  `route_in` with SVG path commands (see stop 10).
- **New cascade page**: drop `<name>-cascade.html` in the `NY Botanical Gardens` folder and rerun.
- **Public sources** (gap-filling): `guide-build-kit/content/public-sources.json` lists, per species and
  field, a document in `guide-build-kit/sources/public/`, its pages and a short start and end phrase;
  `extract_public_sources.py` copies the text between them word for word, and the build stops if a phrase
  is not found. Only U.S. government works (public domain) are used for text. Photos are Wikimedia
  Commons files named there; `fetch_public_photos.py` downloads any that are missing and records the
  author and license, which become the credit line. The sources used so far:
  - Swearingen et al. 2010, *Plant Invaders of Mid-Atlantic Natural Areas*, 4th ed. (National Park
    Service & U.S. Fish and Wildlife Service)
  - USDA Forest Service 2005, *Pest Alert: Hemlock Woolly Adelgid* (NA-PR-09-05)
  - Martin & McIntire, USDA Forest Service 2024, *Pest Alert: Beech Leaf Disease* (R9-PR-001-21, revised
    May 2024). Its file is a `.txt` transcription of the passages used, because the PDF could not be
    downloaded where the entry was built; dropping the PDF in and setting the source `type` to `pdf` replaces it.
  - Stone 2009, *Iris pseudacorus*, Fire Effects Information System (USDA Forest Service)
- **Species no project source covers** (for example beech leaf disease, found after the 2016 Forest Plan):
  give its entry in `public-sources.json` an `add` block (`scientific_name`, `common_names`, `kind`) and it
  gets a page built from public sources only.
- **Nurseries** ("Take it home" ZIP search): still placeholders in `nybg-guide/data/nurseries.js`.
- **"Why it matters" on Home**: `guide-build-kit/content/landing.json`. Each card is a quote copied word for
  word from an NYBG page or guide, with its source and link. Change the file and rerun.
- **Scavenger hunt**: there is nothing to edit. Every species stop in `tour.json` becomes a "wanted" card on
  Home and a pin to find on the map. "I found it" on the map, "Found" on the Quest and the cards on Home
  share one saved list in the visitor's browser.
- **iNaturalist links**: `guide-build-kit/content/links.json` (one place id, one species URL template,
  one project link).
- **NYBG herbarium link**: `links.json` → `herbarium` (a search of NYBG's C. V. Starr Virtual Herbarium by
  scientific name; shown on every plant page).
- **Photos for species without one, and "When to look"**: `guide-build-kit/tools/fetch_inat.py` asks the
  iNaturalist API, for every species, for the nearest openly licensed (Creative Commons / CC0) photo, trying
  observations inside the Garden first, then New York State, then the taxon page; and for the months it is
  in flower in New York State (research-grade observations annotated "flowering"; pests and diseases use all
  observations). Results go to `build/inat.json`; photos are linked from iNaturalist's open-data store with
  the photographer's own credit line, not copied into the repository, so they need a connection. Rerun with
  `--refresh` to fetch everything again. Project photos (info pages, Wikimedia Commons) always come first.
- **Native alternatives from Cornell**: `guide-build-kit/content/cornell-alternatives.json`, transcribed from
  Cornell IPM's [Invasive Ornamental Plant Alternatives](https://cals.cornell.edu/integrated-pest-management/eco-resilience/invasive-species/invasive-ornamental-plant-alternatives).
  Only plants Cornell marks as native (to New York or the U.S.) are shown, and any that appear on NYBG's own
  invasive list are dropped automatically. Their photos come from `fetch_inat.py --natives`.
- **"Why this matters at home"** (At home page): `landing.json` → `home_why`, quotes copied word for word
  with their sources. The policy document mentioned in feedback is not in the repository; passages from it
  can be added here once it is public.

### Read-aloud voice

The clips are recorded on your computer with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an
open-source (Apache 2.0) text-to-speech model: a synthetic voice, with no account, key or cost. Needs
Node.js. The first run downloads the model (about 330 MB).

```
cd guide-build-kit/tools/voice
npm install
node make_voice.mjs
```

The script opens the site, collects every passage the player can read on every stop and species page (in
each of the 12 months, because some lines name the current month), records the ones that have no clip yet,
deletes clips whose text is gone, and rewrites `nybg-guide/audio/voice-manifest.js`. **Run it after any
content change** (after `build_data.py`): until then the changed passages are read by the browser voice
while the rest keep the recorded one. A full recording takes about 40 minutes; an update takes seconds.

- Another voice: `node make_voice.mjs --force --voice af_bella` (the voices are listed in Kokoro's
  [VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md); the default is `af_heart`).
- A quick test: `node make_voice.mjs --force --only "garlic mustard"` records only matching passages.
- Pronunciation: the voice is given the page's words. `speakable()` in the script only turns marks into
  speech (`·` to a pause, `April–May` to "April to May", `cm` to "centimeters"). Add a rule there if a
  word is said wrong, then rerun with `--force --only "<the word>"`.
- All 28 English voices, to choose by ear: `node make_samples.mjs`, then open `samples/voices.html`.
- A human narrator: `node make_voice.mjs --texts-only` writes `texts.json` (every passage with its `key`).
  Save each recording as `nybg-guide/audio/voice/<key>.mp3` and run `node make_voice.mjs` to rebuild the
  list. Passages you have not recorded get the synthetic voice. Existing clips are never overwritten
  unless you pass `--force`, so do not use `--force` once human recordings are in place.
- Another voice service: replace the `tts.generate(...)` call in `make_voice.mjs`; the rest stays the same.
- No clips at all (browser voice only): delete `nybg-guide/audio/`.

How the clips are found: the player hashes each passage's on-screen text (`clipKey` in
`js/components/readAloud.js`) and plays `audio/voice/<hash>.mp3` if `audio/voice-manifest.js` lists it.
`make_voice.mjs` uses the same function to name the files, so the two copies must stay identical.

### Windows notes

- `build_data.py` re-runs itself in UTF-8 mode, because Windows Python reads files as cp1252 by default.
- The Forest Plan extractor needs poppler's `pdftotext`. The copy Git for Windows puts on PATH is
  xpdf and doesn't work. The script finds a poppler one on PATH by itself (MiKTeX ships one).

## How the site is built

Plain HTML, CSS and JavaScript. No framework and no build step. Classic `<script>` tags register on
`window.NYBG`, so the site works from `file://`.

```
index.html              loads everything in order
data/guide-data.js      NYBG.data = {species, webs, shared_nodes, tour, links, assets}  (generated)
data/nurseries.js       placeholder nurseries
audio/voice-manifest.js the list of read-aloud clips (generated)
audio/voice/            one .mp3 per read-aloud passage, named by a hash of its text (generated)
assets/                 photos, garden-map-2025.png (NYBG's Garden Map), forest-layers-bg.svg (copied by the pipeline)
css/tokens.css          every color, font, radius and spacing value (NYBG brand palette and type roles)
css/base.css            reset, app shell, focus rings, reduced motion
css/components.css      one block per component
css/screens.css         one block per screen; container queries at 900px (screens) and 760px (species page)
js/ns.js                namespace, DOM helpers, icons
js/state.js             localStorage: quest progress, checklist ticks, read-aloud setting, off by default (all in try/catch)
js/store.js             the only code that reads NYBG.data
js/router.js            hash routes; back/forward; stops speech on every page change
js/config/nav.js        the one list behind the top bar and the tab bar
js/config/home.js       home tiles
js/config/species-page.js  the species page SECTION REGISTRY (add an entry -> it appears on every page)
js/components/          navBar chip card bottomSheet sourceLine placeholder checklist nativeGrid
                        inatLink (+ observe, herbLink) provenanceList readAloud webView webExample mapView monthCal intro
js/screens/             home map stop species lookup quest hub guide
```

**Layout by width, not by device.** Each screen is a CSS container. At 900px and up it uses the top
bar and multi-column layouts (map + 480px stop panel, lookup list + page, web + node card). The
species page queries its own width (760px), so inside the 480px map panel it stays one column.

**Read-aloud** reads the `textContent` of the visible elements marked `data-read` on the current
page, in on-screen order. So it can never say anything that isn't on the page. Each passage is played
from a clip recorded from that exact text (`audio/voice/`, found by a hash of the text; see "Read-aloud
voice" below). A passage with no clip, such as new text or a clip that fails to load, is spoken by the
browser's own speech engine instead. Only the information is marked: names, status, headings, paragraphs, checklist items,
quotes, natives and swaps. Source lines, photo credits, subtitles, placeholders, links and controls are
not marked, so they are never read. Speech stops when the page changes. Sound never starts by itself: the player waits for a tap, and the
Home setting "Read each stop aloud when I arrive" is off until the visitor turns it on.

## Publishing

The repository root (the `NY Botanical Gardens` folder) has a `.gitignore` that only lets `nybg-guide/`,
`guide-build-kit/` and `claude-code-handoff/` into git, so the raw source files stay local.
`.github/workflows/pages.yml` publishes `nybg-guide/` to GitHub Pages on every push to `main`
(one-time setting: Settings > Pages > Source: GitHub Actions), but only after the safety check
`node guide-build-kit/tools/check_site.mjs` passes. Run the same check yourself before pushing; see
"Safety guardrails" in the root `README.md`. The site works from any static host
because it uses no server and no `fetch()` of local files.

## Open items for Eve (generated)

This list is rewritten by `python guide-build-kit/tools/build_data.py` each time it runs.

<!-- GAPS:START -->
### Stops to confirm with Eve ("Spot to confirm")

- Stop 2: mugwort, Twin Lakes, west shore (map position x=78, y=262)
- Stop 3: porcelain-berry, Twin Lakes, north end (map position x=54, y=237)
- Stop 4: Asian bittersweet, Woods between Twin Lakes and the Bronx River (map position x=97, y=182)
- Stop 5: Japanese knotweed, Bronx River bank above Twin Lakes (map position x=135, y=171)
- Stop 6: lesser celandine, Bronx River floodplain, seen from the Magnolia Way bridge (map position x=200, y=160)
- Stop 7: Japanese angelica tree, Thain Forest, north edge by the Bronx River (map position x=354, y=112)
- Stop 8: English ivy, Thain Forest, near the Waterfall (map position x=460, y=183)
- Stop 9: common periwinkle, Stone Mill, Waterfall Trail (map position x=610, y=186)
- Stop 10: yellow flag, Conservatory Hardy Pool (map position x=316, y=493)
- Stop 11: Amur corktree, Ross Conifer Arboretum (spruces) (map position x=186, y=455)
- Stop 12: Take it home, Conservatory Gate (map position x=248, y=508)

### Tour species: what is still missing from their pages

Sections with no source are left off the page; a missing photo, checklist or natives list shows a dashed placeholder.

- **Stop 2, mugwort** (`artemisia-vulgaris`): spot-it checklist (guide-build-kit/content/id-checklists.json); seasonal "Right now" notes (seasons in guide-build-kit/content/id-checklists.json); "Plant these instead" natives (its info-page slide); native range; Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 3, porcelain-berry** (`ampelopsis-glandulosa`): "Plant these instead" natives (its info-page slide); "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 4, Asian bittersweet** (`celastrus-orbiculatus`): seasonal "Right now" notes (seasons in guide-build-kit/content/id-checklists.json); "Plant these instead" natives (its info-page slide); "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 5, Japanese knotweed** (`reynoutria-japonica`): "Plant these instead" natives (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 6, lesser celandine** (`ficaria-verna`): "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 7, Japanese angelica tree** (`aralia-elata`): "Plant these instead" natives (its info-page slide); "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 8, English ivy** (`hedera-helix`): "Plant these instead" natives (its info-page slide); "Why it matters" (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 9, common periwinkle** (`vinca-minor`): Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 10, yellow flag** (`iris-pseudacorus`): Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 11, Amur corktree** (`phellodendron-amurense`): "Plant these instead" natives (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)

### Filled from public sources (please review)

Copied word for word from U.S. government publications in guide-build-kit/sources/public/ (listed in content/public-sources.json); photos from Wikimedia Commons with their licenses.

- porcelain-berry (`ampelopsis-glandulosa`): spot-it checklist, "Right now" notes
- Asian bittersweet (`celastrus-orbiculatus`): spot-it checklist
- Japanese knotweed (`reynoutria-japonica`): Why it matters, spot-it checklist, "Right now" notes, photo
- lesser celandine (`ficaria-verna`): spot-it checklist, "Right now" notes, Plant these instead
- Japanese angelica tree (`aralia-elata`): spot-it checklist, "Right now" notes
- English ivy (`hedera-helix`): spot-it checklist, "Right now" notes
- common periwinkle (`vinca-minor`): What it is, spot-it checklist, "Right now" notes, photo
- yellow flag (`iris-pseudacorus`): What it is, spot-it checklist, "Right now" notes
- Amur corktree (`phellodendron-amurense`): Why it matters, spot-it checklist, "Right now" notes, photo
- garlic mustard (`alliaria-petiolata`): Why it matters, photo
- hemlock woolly adelgid (`adelges-tsugae`): Why it matters, spot-it checklist, "Right now" notes, photo
- purple loosestrife (`lythrum-salicaria`): What it is, spot-it checklist, "Right now" notes, photo
- Japanese stilt grass (`microstegium-vimineum`): Why it matters, spot-it checklist, "Right now" notes, Plant these instead, photo
- beech leaf disease (`litylenchus-crenatae`): What it is, Why it matters, spot-it checklist, "Right now" notes

### Placeholders elsewhere on the site

- Home, "The hunt": walk time `[~75 min]` (to measure on the ground)
- Home, "Look for it this month": shows a placeholder in any month that no tour species has a seasonal note for
- Quest, "Visitor impact this week": `[###] sightings` (needs a live count from the NYBG iNaturalist project)
- Take it home: the nurseries in `nybg-guide/data/nurseries.js` are placeholders ("Nursery data source to decide with NYBG")

### iNaturalist photos and "When to look" months (build/inat.json)

- 411 of 421 species have a photo; 254 have a month calendar. Photos are openly licensed iNaturalist photos, chosen from observations inside the Garden first, then New York State; please spot-check them.
- No openly licensed photo found: *Cenchrus purpurascens*, *Centaurea gabrieljanae*, *Ceratocystis fagacaerum*, *Lactuca muralis*, *Litylenchus crenatae mccannii*, *Malus spp.*, *Persicaria spp.*, *Prunus spp. (avium, subhirtella, × yedoensis, sargentii, incisa)*, *Rosa wichuriana*, *Rubus discolor*

### Species with list data only (381 of 421)

Their pages show the "[Only the NYBG list covers this species so far…]" placeholder, no photo and no checklist.

<details><summary>Show all</summary>

*Acer palmatum*, *Acer tataricum*, *Achyranthes bidentata*, *Actinidia arguta*, *Actinidia polygama*, *Aegopodium podagraria*, *Ageratina adenophora*, *Akebia quinata*, *Albizia julibrissin*, *Aldrovanda vesiculosa*, *Allium vineale*, *Alnus glutinosa*, *Alternanthera philoxeroides*, *Amaranthus palmeri*, *Amaranthus tuberculatus*, *Angelica sylvestris*, *Araujia sericifera*, *Arctium minus*, *Arthraxon hispidus*, *Arum italicum*, *Arundo donax*, *Avena sterilis*, *Azolla pinnata*, *Bassia scoparia*, *Berberis bealei*, *Berberis julianae*, *Berberis thunbergii*, *Berberis vulgaris*, *Betula pendula*, *Brachypodium distachyon*, *Brachypodium sylvaticum*, *Bromus tectorum*, *Broussonetia papyrifera*, *Buddleja davidii*, *Buddleja lindleyana*, *Butomus umbellatus*, *Cabomba caroliniana*, *Callicarpa dichotoma*, *Callitriche stagnalis*, *Campanula rapunculoides*, *Capsella bursa-pastoris*, *Caragana arborescens*, *Cardamine impatiens*, *Carduus nutans*, *Carex divulsa*, *Carex flacca*, *Carex kobomugi*, *Carex sylvatica*, *Carthamus lanatus*, *Carthamus oxyacanthus*, *Carum carvi*, *Caulerpa taxifolia*, *Causonis japonica*, *Cenchrus caudatus*, *Cenchrus clandestinus*, *Cenchrus pedicellatus*, *Cenchrus purpurascens*, *Cenchrus setosus*, *Centaurea gabrieljanae*, *Centaurea jacea*, *Centaurea nigra*, *Centaurea nigrescens*, *Centaurea stoebe*, *Cephalotaxus harringtonia*, *Cerastium fontanum*, *Cercidiphyllum japonicum*, *Cestrum diurnum*, *Chrysopogon aciculatus*, *Cichorium intybus*, *Cirsium arvense*, *Cirsium vulgare*, *Clematis terniflora*, *Clematis vitalba*, *Clerodendrum trichotomum*, *Commelina benghalensis*, *Conium maculatum*, *Convolvulus arvensis*, *Cornus kousa*, *Cortaderia selloana*, *Corydalis solida*, *Crassula helmsii*, *Crataegus monogyna*, *Crotalaria spectabilis*, *Crupina vulgaris*, *Cryptotaenia japonica*, *Cyperus difformis*, *Cyperus mutisii*, *Cyperus nipponicus*, *Cytisus scoparius*, *Datura stramonium*, *Daucus carota*, *Deutzia scabra*, *Digitalis grandiflora*, *Digitaria abyssinica*, *Digitaria scalarum*, *Digitaria velutina*, *Dinebra chinensis*, *Dioscorea polystachya*, *Dipsacus fullonum*, *Dipsacus laciniatus*, *Dittrichia graveolens*, *Drymaria arenarioides*, *Echinochloa crus-galli*, *Ehrharta erecta*, *Elaeagnus angustifolia*, *Elaeagnus umbellata*, *Eleutherococcus sieboldianus*, *Elodea densa*, *Elsholtzia ciliata*, *Elymus repens*, *Epilobium hirsutum*, *Epipactis helleborine*, *Eragrostis curvula*, *Eranthis hyemalis*, *Erigeron bonariensis*, *Eucommia ulmoides*, *Euonymus alatus*, *Euonymus fortunei*, *Euonymus hamiltonianus*, *Euphorbia cyparissias*, *Euphorbia esula*, *Euphorbia virgata*, *Fallopia baldschuanica*, *Fatoua villosa*, *Festuca filiformis*, *Filipendula ulmaria*, *Froelichia gracilis*, *Galega officinalis*, *Galinsoga parviflora*, *Galium aparine*, *Galium odoratum*, *Glaucium flavum*, *Glechoma hederacea*, *Glossostigma cleistanthum*, *Glyceria maxima*, *Gomphocarpus physocarpus*, *Gymnocoronis spilanthoides*, *Helleborus x hybridus*, *Hemarthria altissima*, *Hemerocallis fulva*, *Heracleum mantegazzianum*, *Hesperis matronalis*, *Hibiscus tiliaceus*, *Hippophae rhamnoides*, *Hottonia palustris*, *Houttuynia cordata*, *Hyacinthoides hispanica*, *Hydrangea paniculata*, *Hydrilla verticillata*, *Hydrocharis morsus-ranae*, *Hygrophila polysperma*, *Hypericum perforatum*, *Hypochaeris glabra*, *Ilex crenata*, *Impatiens glandulifera*, *Imperata brasiliensis*, *Imperata cylindrica*, *Ipomoea aquatica*, *Iris domestica*, *Ischaemum rugosum*, *Jacobaea vulgaris*, *Kalopanax septemlobus*, *Koelreuteria paniculata*, *Kolkwitzia amabilis*, *Lactuca muralis*, *Lactuca serriola*, *Lagarosiphon major*, *Lagerstroemia indica*, *Lamium amplexicaule*, *Lamium galeobdolon*, *Lamium purpureum*, *Lepidium latifolium*, *Lespedeza cuneata*, *Leucanthemum vulgare*, *Ligustrum japonicum*, *Ligustrum obtusifolium*, *Ligustrum ovalifolium*, *Ligustrum sinense*, *Ligustrum vulgare*, *Limnophila sessiliflora*, *Limonium binervosum*, *Linaria vulgaris*, *Liriope muscari*, *Liriope spicata*, *Lonicera morrowii*, *Lonicera tatarica*, *Lonicera x bella*, *Lonicera xylosteum*, *Ludwigia adscendens*, *Ludwigia hexapetala*, *Ludwigia peploides*, *Lupinus polyphyllus*, *Lycium ferocissimum*, *Lysimachia arvensis*, *Lysimachia nummularia*, *Lysimachia vulgaris*, *Lythrum alatum*, *Lythrum portula*, *Lythrum virgatum*, *Macleaya cordata*, *Malus hupehensis*, *Malus spp.*, *Malus toringo*, *Malva neglecta*, *Marsilea quadrifolia*, *Medicago lupulina*, *Melaleuca quinquenervia*, *Melasma melampyroides*, *Melastoma malabathricum*, *Mikania cordata*, *Mikania micrantha*, *Mimosa diplotricha*, *Mimosa invisa*, *Mimosa pigra*, *Miscanthus sacchariflorus*, *Miscanthus sinensis*, *Morus alba*, *Mosla dianthera*, *Murdannia keisak*, *Myosotis scorpioides*, *Myriophyllum aquaticum*, *Myriophyllum heterophyllum*, *Myriophyllum spicatum*, *Najas minor*, *Nandina domestica*, *Nassella trichotoma*, *Nasturtium microphyllum*, *Nasturtium officinale*, *Neltuma pallida*, *Neltuma velutina*, *Nelumbo lutea*, *Nelumbo nucifera*, *Nitellopsis obtusa*, *Nothoscordum gracile*, *Nymphoides hydrophylla*, *Nymphoides peltata*, *Ocimum x africanum*, *Oenanthe javanica*, *Onopordum acanthium*, *Oplismenus hirtellus*, *Oplismenus undulatifolius*, *Ornithogalum nutans*, *Ornithogalum umbellatum*, *Oryza longistaminata*, *Oryza punctata*, *Oryza rufipogon*, *Osmanthus heterophyllus*, *Ottelia alismoides*, *Pachysandra terminalis*, *Paspalum scrobiculatum*, *Pastinaca sativa*, *Perilla frutescens*, *Persicaria acuminata*, *Persicaria cespitosa*, *Petasites japonicus*, *Phalaris arundinacea*, *Phragmites australis*, *Phyllanthus tenellus*, *Phyllanthus urinaria*, *Phyllostachys aurea*, *Phyllostachys aureosulcata*, *Phyllostachys dulcis*, *Phyllostachys nuda*, *Pilosella caespitosa*, *Pinellia ternata*, *Pinus thunbergii*, *Pistia stratiotes*, *Plantago lanceolata*, *Plantago major*, *Poa compressa*, *Pohlia filum*, *Polypogon viridis*, *Pontederia crassipes*, *Populus alba*, *Portulaca oleracea*, *Potamogeton crispus*, *Potentilla indica*, *Pourthiaea villosa*, *Primula japonica*, *Prunus avium*, *Prunus padus*, *Prunus sargentii*, *Prunus x subhirtella*, *Prunus x yedoensis*, *Pueraria montana*, *Pyrus calleryana*, *Ranunculus lingua*, *Ranunculus repens*, *Reynoutria sachalinensis*, *Reynoutria x bohemica*, *Rhamnus cathartica*, *Rhamnus davurica*, *Rhodotypos scandens*, *Robinia pseudoacacia*, *Rorippa amphibia*, *Rosa multiflora*, *Rosa rugosa*, *Rosa wichuriana*, *Rottboellia cochinchinensis*, *Rubus bifrons*, *Rubus caesius*, *Rubus discolor*, *Rubus fruticosus*, *Rubus moluccanus*, *Rubus nemoralis*, *Rubus parvifolius*, *Rumex acetosella*, *Rumex crispus*, *Rumex hypogaeus*, *Rumex obtusifolius*, *Rumex spinosus*, *Saccharum spontaneum*, *Sagina japonica*, *Sagittaria sagittifolia*, *Salix atrocinerea*, *Salix cinerea*, *Salsola vermiculata*, *Salvia glutinosa*, *Salvia nemorosa*, *Salvinia auriculata*, *Salvinia biloba*, *Salvinia minima*, *Salvinia molesta*, *Schoenoplectiella mucronata*, *Scilla siberica*, *Sesbania punicea*, *Setaria pumila*, *Silene flos-cuculi*, *Silphium perfoliatum*, *Solanum dulcamara*, *Solanum nigrum*, *Solanum tampicense*, *Solanum torvum*, *Solanum viarum*, *Sonchus oleraceus*, *Sorbaria sorbifolia*, *Sorbus aucuparia*, *Sorghum bicolor*, *Sorghum halepense*, *Sparganium erectum*, *Spermacoce alata*, *Spiraea japonica*, *Stellaria media*, *Stratiotes aloides*, *Strombocarpa reptans*, *Strombocarpa strombulifera*, *Styphnolobium japonicum*, *Styrax japonicus*, *Symplocos paniculata*, *Syringa reticulata*, *Tamarix chinensis*, *Taraxacum officinale*, *Tetradium daniellii*, *Torilis japonica*, *Trapa natans*, *Trapeliopsis granulosa*, *Triadica sebifera*, *Tridax procumbens*, *Trifolium repens*, *Tripidium ravennae*, *Tussilago farfara*, *Typha laxmannii*, *Typha minima*, *Ulmus pumila*, *Urochloa panicoides*, *Urtica dioica*, *Valeriana officinalis*, *Verbascum thapsus*, *Viburnum opulus*, *Viburnum plicatum*, *Viburnum sieboldii*, *Vicia cracca*, *Vinca major*, *Vincetoxicum hirundinaria*, *Vincetoxicum nigrum*, *Vincetoxicum rossicum*, *Vitex rotundifolia*, *Wisteria floribunda*, *Wisteria sinensis*, *Zanthoxylum simulans*, *Zelkova serrata*

</details>
<!-- GAPS:END -->
