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
and Safari, with no install and no server. When you're online it also loads the Alegreya fonts and a
live iNaturalist record count; offline it falls back to Georgia / system fonts and the record count
from the sources.

Pages you can link to directly (add these after `index.html`):

| Link | Page |
|---|---|
| `#/` | Home (landing page: the map first, then the invaders, "Why it matters") |
| `#/map`, `#/map/4` | Garden map (with stop 4 previewed) |
| `#/stop/4` | Stop 4 (phones: the stop page; wide screens: map + stop side by side) |
| `#/species/alliaria-petiolata` | Any species page (ids are in `guide-build-kit/build/species.json`) |
| `#/lookup?q=knotweed&filter=tour` | Species lookup (filters: `all`, `tour`, `full`, `c1`, `c2`, `pests`) |
| `#/layers/reynoutria-japonica` | Forest layers for a tour species |
| `#/quest` | Garden Escape Quest |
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
- **New forest-layers rule**: add a rule to `guide-build-kit/content/web-rules.json` (regex → node,
  word-for-word quote, arrow label) and rerun. Every tour species gets a web generated by
  `make_webs.py`; nobody draws webs by hand.
- **Base map**: NYBG's Garden Map 2025 (`guide-build-kit/sources/nybg/Garden-Map-2025.pdf`), rendered to
  `guide-build-kit/garden-map-2025.png` (`pdftoppm -r 216 -png`, then reduced to 128 colors). `tour.json` → `map`
  names the file, its coordinate box (`viewBox`, the PDF's 846 × 576 points; north is to the left) and the credit.
  For a new NYBG map: render the PDF the same way, update `map`, and move the stops' x/y (read a place's
  position with `pdftotext -bbox`).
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
assets/                 photos, garden-map-2025.png (NYBG's Garden Map), forest-layers-bg.svg (copied by the pipeline)
css/tokens.css          every color, font, radius and spacing value
css/base.css            reset, app shell, focus rings, reduced motion
css/components.css      one block per component
css/screens.css         one block per screen; container queries at 900px (screens) and 760px (species page)
js/ns.js                namespace, DOM helpers, icons
js/state.js             localStorage: quest progress, checklist ticks, read-aloud setting (all in try/catch)
js/store.js             the only code that reads NYBG.data
js/router.js            hash routes; back/forward; stops speech on every page change
js/config/nav.js        the one list behind the top bar and the tab bar
js/config/home.js       home tiles
js/config/species-page.js  the species page SECTION REGISTRY (add an entry -> it appears on every page)
js/components/          navBar chip card bottomSheet sourceLine placeholder checklist nativeGrid
                        inatLink (+ herbLink) provenanceList readAloud webView mapView monthCal intro
js/screens/             home map stop species lookup layers quest hub guide
```

**Layout by width, not by device.** Each screen is a CSS container. At 900px and up it uses the top
bar and multi-column layouts (map + 480px stop panel, lookup list + page, web + node card). The
species page queries its own width (760px), so inside the 480px map panel it stays one column.

**Read-aloud** reads the `textContent` of the visible elements marked `data-read` on the current
page, in on-screen order, with the browser's speech engine. So it can never say anything that isn't
on the page. Only the information is marked: names, status, headings, paragraphs, checklist items,
quotes, natives and swaps. Source lines, photo credits, subtitles, placeholders, links and controls are
not marked, so they are never read. Speech stops when the page changes.

## Publishing

The repository root (the `NY Botanical Gardens` folder) has a `.gitignore` that only lets `nybg-guide/`,
`guide-build-kit/` and `claude-code-handoff/` into git, so the raw source files stay local.
`.github/workflows/pages.yml` publishes `nybg-guide/` to GitHub Pages on every push to `main`
(one-time setting: Settings > Pages > Source: GitHub Actions). The site works from any static host
because it uses no server and no `fetch()` of local files.

## Open items for Eve (generated)

This list is rewritten by `python guide-build-kit/tools/build_data.py` each time it runs.

<!-- GAPS:START -->
### Stops to confirm with Eve ("Spot to confirm")

- Stop 2: yellow flag, Twin Lakes (map position x=58, y=230)
- Stop 3: common periwinkle, Native Plant Garden (map position x=368, y=305)
- Stop 4: garlic mustard, Forest edge by the Rock Garden (map position x=292, y=268)
- Stop 5: Amur corktree, Thain Forest interior (map position x=300, y=200)
- Stop 7: purple loosestrife, Bronx River by the Stone Mill (map position x=583, y=212)
- Stop 8: hemlock woolly adelgid, Hemlocks south of Hester Bridge (map position x=640, y=205)
- Stop 9: Japanese knotweed, Bronx River floodplain (map position x=700, y=222)
- Stop 10: Take it home, Conservatory Gate (map position x=248, y=508)

### Tour species: what is still missing from their pages

Sections with no source are left off the page; a missing photo, checklist or natives list shows a dashed placeholder.

- **Stop 2, yellow flag** (`iris-pseudacorus`): Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 3, common periwinkle** (`vinca-minor`): Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 4, garlic mustard** (`alliaria-petiolata`): nothing missing
- **Stop 5, Amur corktree** (`phellodendron-amurense`): "Plant these instead" natives (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 6, Japanese stilt grass** (`microstegium-vimineum`): "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 7, purple loosestrife** (`lythrum-salicaria`): Forest Plan text: Threat to the Thain Forest / How NYBG manages it (not in Appendix 3); "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 8, hemlock woolly adelgid** (`adelges-tsugae`): "Below the surface" and "At the Garden" (a <name>-cascade.html page)
- **Stop 9, Japanese knotweed** (`reynoutria-japonica`): "Plant these instead" natives (its info-page slide); "Below the surface" and "At the Garden" (a <name>-cascade.html page)

### Filled from public sources (please review)

Copied word for word from U.S. government publications in guide-build-kit/sources/public/ (listed in content/public-sources.json); photos from Wikimedia Commons with their licenses.

- yellow flag (`iris-pseudacorus`): What it is, spot-it checklist, "Right now" notes
- common periwinkle (`vinca-minor`): What it is, spot-it checklist, "Right now" notes, photo
- garlic mustard (`alliaria-petiolata`): Why it matters, photo
- Amur corktree (`phellodendron-amurense`): Why it matters, spot-it checklist, "Right now" notes, photo
- Japanese stilt grass (`microstegium-vimineum`): Why it matters, spot-it checklist, "Right now" notes, Plant these instead, photo
- purple loosestrife (`lythrum-salicaria`): What it is, spot-it checklist, "Right now" notes, photo
- hemlock woolly adelgid (`adelges-tsugae`): Why it matters, spot-it checklist, "Right now" notes, photo
- Japanese knotweed (`reynoutria-japonica`): Why it matters, spot-it checklist, "Right now" notes, photo
- porcelain-berry (`ampelopsis-glandulosa`): spot-it checklist, "Right now" notes
- Japanese angelica tree (`aralia-elata`): spot-it checklist, "Right now" notes
- Asian bittersweet (`celastrus-orbiculatus`): spot-it checklist
- lesser celandine (`ficaria-verna`): spot-it checklist, "Right now" notes, Plant these instead
- English ivy (`hedera-helix`): spot-it checklist, "Right now" notes
- beech leaf disease (`litylenchus-crenatae`): What it is, Why it matters, spot-it checklist, "Right now" notes

### Placeholders elsewhere on the site

- Home, "The hunt": walk time `[~75 min]` (to measure on the ground)
- Home, "Look for it this month": shows a placeholder in any month that no tour species has a seasonal note for
- Quest, "Visitor impact this week": `[###] sightings` (needs a live count from the NYBG iNaturalist project)
- Take it home: the nurseries in `nybg-guide/data/nurseries.js` are placeholders ("Nursery data source to decide with NYBG")

### iNaturalist photos and "When to look" months (build/inat.json)

- 116 of 421 species have a photo; 78 have a month calendar. Photos are openly licensed iNaturalist photos, chosen from observations inside the Garden first, then New York State; please spot-check them.
- No openly licensed photo found: *Cenchrus purpurascens*, *Centaurea gabrieljanae*, *Ceratocystis fagacaerum*, *Crotalaria spectabilis*, *Crupina vulgaris*, *Cryptotaenia japonica*, *Cyperus difformis*, *Cyperus mutisii*, *Cyperus nipponicus*, *Cytisus scoparius*, *Datura stramonium*, *Daucus carota*, *Deutzia scabra*, *Digitalis grandiflora*, *Digitaria abyssinica*, *Digitaria scalarum*, *Digitaria velutina*, *Dinebra chinensis*, *Dioscorea polystachya*, *Dipsacus fullonum*, *Dipsacus laciniatus*, *Dittrichia graveolens*, *Drymaria arenarioides*, *Echinochloa crus-galli*, *Ehrharta erecta*, *Elaeagnus angustifolia*, *Elaeagnus umbellata*, *Eleutherococcus sieboldianus*, *Elodea densa*, *Elsholtzia ciliata*, *Elymus repens*, *Epilobium hirsutum*, *Epipactis helleborine*, *Eragrostis curvula*, *Eranthis hyemalis*, *Erigeron bonariensis*, *Eucommia ulmoides*, *Euonymus alatus*, *Euonymus fortunei*, *Euonymus hamiltonianus*, *Euphorbia cyparissias*, *Euphorbia esula*, *Euphorbia virgata*, *Fallopia baldschuanica*, *Fatoua villosa*, *Festuca filiformis*, *Filipendula ulmaria*, *Froelichia gracilis*, *Galega officinalis*, *Galinsoga parviflora*, *Galium aparine*, *Galium odoratum*, *Glaucium flavum*, *Glechoma hederacea*, *Glossostigma cleistanthum*, *Glyceria maxima*, *Gomphocarpus physocarpus*, *Gymnocoronis spilanthoides*, *Helleborus x hybridus*, *Hemarthria altissima*, *Hemerocallis fulva*, *Heracleum mantegazzianum*, *Hesperis matronalis*, *Hibiscus tiliaceus*, *Hippophae rhamnoides*, *Hottonia palustris*, *Houttuynia cordata*, *Hyacinthoides hispanica*, *Hydrangea paniculata*, *Hydrilla verticillata*, *Hydrocharis morsus-ranae*, *Hygrophila polysperma*, *Hypericum perforatum*, *Hypochaeris glabra*, *Ilex crenata*, *Impatiens glandulifera*, *Imperata brasiliensis*, *Imperata cylindrica*, *Ipomoea aquatica*, *Iris domestica*, *Ischaemum rugosum*, *Jacobaea vulgaris*, *Kalopanax septemlobus*, *Koelreuteria paniculata*, *Kolkwitzia amabilis*, *Lactuca muralis*, *Lactuca serriola*, *Lagarosiphon major*, *Lagerstroemia indica*, *Lamium amplexicaule*, *Lamium galeobdolon*, *Lamium purpureum*, *Lepidium latifolium*, *Lespedeza cuneata*, *Leucanthemum vulgare*, *Ligustrum japonicum*, *Ligustrum obtusifolium*, *Ligustrum ovalifolium*, *Ligustrum sinense*, *Ligustrum vulgare*, *Limnophila sessiliflora*, *Limonium binervosum*, *Linaria vulgaris*, *Liriope muscari*, *Liriope spicata*, *Litylenchus crenatae mccannii*, *Lonicera morrowii*, *Lonicera tatarica*, *Lonicera x bella*, *Lonicera xylosteum*, *Ludwigia adscendens*, *Ludwigia hexapetala*, *Ludwigia peploides*, *Lupinus polyphyllus*, *Lycium ferocissimum*, *Lysimachia arvensis*, *Lysimachia nummularia*, *Lysimachia vulgaris*, *Lythrum alatum*, *Lythrum portula*, *Lythrum virgatum*, *Macleaya cordata*, *Malus hupehensis*, *Malus spp.*, *Malus toringo*, *Malva neglecta*, *Marsilea quadrifolia*, *Medicago lupulina*, *Melaleuca quinquenervia*, *Melasma melampyroides*, *Melastoma malabathricum*, *Mikania cordata*, *Mikania micrantha*, *Mimosa diplotricha*, *Mimosa invisa*, *Mimosa pigra*, *Miscanthus sacchariflorus*, *Miscanthus sinensis*, *Morus alba*, *Mosla dianthera*, *Murdannia keisak*, *Myosotis scorpioides*, *Myriophyllum aquaticum*, *Myriophyllum heterophyllum*, *Myriophyllum spicatum*, *Najas minor*, *Nandina domestica*, *Nassella trichotoma*, *Nasturtium microphyllum*, *Nasturtium officinale*, *Neltuma pallida*, *Neltuma velutina*, *Nelumbo lutea*, *Nelumbo nucifera*, *Nitellopsis obtusa*, *Nothoscordum gracile*, *Nymphoides hydrophylla*, *Nymphoides peltata*, *Ocimum x africanum*, *Oenanthe javanica*, *Onopordum acanthium*, *Oplismenus hirtellus*, *Oplismenus undulatifolius*, *Ornithogalum nutans*, *Ornithogalum umbellatum*, *Oryza longistaminata*, *Oryza punctata*, *Oryza rufipogon*, *Osmanthus heterophyllus*, *Ottelia alismoides*, *Pachysandra terminalis*, *Paspalum scrobiculatum*, *Pastinaca sativa*, *Perilla frutescens*, *Persicaria acuminata*, *Persicaria cespitosa*, *Persicaria spp.*, *Petasites japonicus*, *Phalaris arundinacea*, *Phragmites australis*, *Phyllanthus tenellus*, *Phyllanthus urinaria*, *Phyllostachys aurea*, *Phyllostachys aureosulcata*, *Phyllostachys dulcis*, *Phyllostachys nuda*, *Pilosella caespitosa*, *Pinellia ternata*, *Pinus thunbergii*, *Pistia stratiotes*, *Plantago lanceolata*, *Plantago major*, *Poa compressa*, *Pohlia filum*, *Polypogon viridis*, *Pontederia crassipes*, *Populus alba*, *Portulaca oleracea*, *Potamogeton crispus*, *Potentilla indica*, *Pourthiaea villosa*, *Primula japonica*, *Prunus avium*, *Prunus padus*, *Prunus sargentii*, *Prunus spp. (avium, subhirtella, × yedoensis, sargentii, incisa)*, *Prunus x subhirtella*, *Prunus x yedoensis*, *Pueraria montana*, *Pyrus calleryana*, *Ranunculus lingua*, *Ranunculus repens*, *Reynoutria sachalinensis*, *Reynoutria x bohemica*, *Rhamnus cathartica*, *Rhamnus davurica*, *Rhodotypos scandens*, *Robinia pseudoacacia*, *Rorippa amphibia*, *Rosa multiflora*, *Rosa rugosa*, *Rosa wichuriana*, *Rottboellia cochinchinensis*, *Rubus bifrons*, *Rubus caesius*, *Rubus discolor*, *Rubus fruticosus*, *Rubus moluccanus*, *Rubus nemoralis*, *Rubus parvifolius*, *Rumex acetosella*, *Rumex crispus*, *Rumex hypogaeus*, *Rumex obtusifolius*, *Rumex spinosus*, *Saccharum spontaneum*, *Sagina japonica*, *Sagittaria sagittifolia*, *Salix atrocinerea*, *Salix cinerea*, *Salsola vermiculata*, *Salvia glutinosa*, *Salvia nemorosa*, *Salvinia auriculata*, *Salvinia biloba*, *Salvinia minima*, *Salvinia molesta*, *Schoenoplectiella mucronata*, *Scilla siberica*, *Sesbania punicea*, *Setaria pumila*, *Silene flos-cuculi*, *Silphium perfoliatum*, *Solanum dulcamara*, *Solanum nigrum*, *Solanum tampicense*, *Solanum torvum*, *Solanum viarum*, *Sonchus oleraceus*, *Sorbaria sorbifolia*, *Sorbus aucuparia*, *Sorghum bicolor*, *Sorghum halepense*, *Sparganium erectum*, *Spermacoce alata*, *Spiraea japonica*, *Stellaria media*, *Stratiotes aloides*, *Strombocarpa reptans*, *Strombocarpa strombulifera*, *Styphnolobium japonicum*, *Styrax japonicus*, *Symplocos paniculata*, *Syringa reticulata*, *Tamarix chinensis*, *Taraxacum officinale*, *Tetradium daniellii*, *Torilis japonica*, *Trapa natans*, *Trapeliopsis granulosa*, *Triadica sebifera*, *Tridax procumbens*, *Trifolium repens*, *Tripidium ravennae*, *Tussilago farfara*, *Typha laxmannii*, *Typha minima*, *Ulmus pumila*, *Urochloa panicoides*, *Urtica dioica*, *Valeriana officinalis*, *Verbascum thapsus*, *Viburnum opulus*, *Viburnum plicatum*, *Viburnum sieboldii*, *Vicia cracca*, *Vinca major*, *Vincetoxicum hirundinaria*, *Vincetoxicum nigrum*, *Vincetoxicum rossicum*, *Vitex rotundifolia*, *Wisteria floribunda*, *Wisteria sinensis*, *Zanthoxylum simulans*, *Zelkova serrata*

### Species with list data only (381 of 421)

Their pages show the "[Only the NYBG list covers this species so far…]" placeholder, no photo and no checklist.

<details><summary>Show all</summary>

*Acer palmatum*, *Acer tataricum*, *Achyranthes bidentata*, *Actinidia arguta*, *Actinidia polygama*, *Aegopodium podagraria*, *Ageratina adenophora*, *Akebia quinata*, *Albizia julibrissin*, *Aldrovanda vesiculosa*, *Allium vineale*, *Alnus glutinosa*, *Alternanthera philoxeroides*, *Amaranthus palmeri*, *Amaranthus tuberculatus*, *Angelica sylvestris*, *Araujia sericifera*, *Arctium minus*, *Arthraxon hispidus*, *Arum italicum*, *Arundo donax*, *Avena sterilis*, *Azolla pinnata*, *Bassia scoparia*, *Berberis bealei*, *Berberis julianae*, *Berberis thunbergii*, *Berberis vulgaris*, *Betula pendula*, *Brachypodium distachyon*, *Brachypodium sylvaticum*, *Bromus tectorum*, *Broussonetia papyrifera*, *Buddleja davidii*, *Buddleja lindleyana*, *Butomus umbellatus*, *Cabomba caroliniana*, *Callicarpa dichotoma*, *Callitriche stagnalis*, *Campanula rapunculoides*, *Capsella bursa-pastoris*, *Caragana arborescens*, *Cardamine impatiens*, *Carduus nutans*, *Carex divulsa*, *Carex flacca*, *Carex kobomugi*, *Carex sylvatica*, *Carthamus lanatus*, *Carthamus oxyacanthus*, *Carum carvi*, *Caulerpa taxifolia*, *Causonis japonica*, *Cenchrus caudatus*, *Cenchrus clandestinus*, *Cenchrus pedicellatus*, *Cenchrus purpurascens*, *Cenchrus setosus*, *Centaurea gabrieljanae*, *Centaurea jacea*, *Centaurea nigra*, *Centaurea nigrescens*, *Centaurea stoebe*, *Cephalotaxus harringtonia*, *Cerastium fontanum*, *Cercidiphyllum japonicum*, *Cestrum diurnum*, *Chrysopogon aciculatus*, *Cichorium intybus*, *Cirsium arvense*, *Cirsium vulgare*, *Clematis terniflora*, *Clematis vitalba*, *Clerodendrum trichotomum*, *Commelina benghalensis*, *Conium maculatum*, *Convolvulus arvensis*, *Cornus kousa*, *Cortaderia selloana*, *Corydalis solida*, *Crassula helmsii*, *Crataegus monogyna*, *Crotalaria spectabilis*, *Crupina vulgaris*, *Cryptotaenia japonica*, *Cyperus difformis*, *Cyperus mutisii*, *Cyperus nipponicus*, *Cytisus scoparius*, *Datura stramonium*, *Daucus carota*, *Deutzia scabra*, *Digitalis grandiflora*, *Digitaria abyssinica*, *Digitaria scalarum*, *Digitaria velutina*, *Dinebra chinensis*, *Dioscorea polystachya*, *Dipsacus fullonum*, *Dipsacus laciniatus*, *Dittrichia graveolens*, *Drymaria arenarioides*, *Echinochloa crus-galli*, *Ehrharta erecta*, *Elaeagnus angustifolia*, *Elaeagnus umbellata*, *Eleutherococcus sieboldianus*, *Elodea densa*, *Elsholtzia ciliata*, *Elymus repens*, *Epilobium hirsutum*, *Epipactis helleborine*, *Eragrostis curvula*, *Eranthis hyemalis*, *Erigeron bonariensis*, *Eucommia ulmoides*, *Euonymus alatus*, *Euonymus fortunei*, *Euonymus hamiltonianus*, *Euphorbia cyparissias*, *Euphorbia esula*, *Euphorbia virgata*, *Fallopia baldschuanica*, *Fatoua villosa*, *Festuca filiformis*, *Filipendula ulmaria*, *Froelichia gracilis*, *Galega officinalis*, *Galinsoga parviflora*, *Galium aparine*, *Galium odoratum*, *Glaucium flavum*, *Glechoma hederacea*, *Glossostigma cleistanthum*, *Glyceria maxima*, *Gomphocarpus physocarpus*, *Gymnocoronis spilanthoides*, *Helleborus x hybridus*, *Hemarthria altissima*, *Hemerocallis fulva*, *Heracleum mantegazzianum*, *Hesperis matronalis*, *Hibiscus tiliaceus*, *Hippophae rhamnoides*, *Hottonia palustris*, *Houttuynia cordata*, *Hyacinthoides hispanica*, *Hydrangea paniculata*, *Hydrilla verticillata*, *Hydrocharis morsus-ranae*, *Hygrophila polysperma*, *Hypericum perforatum*, *Hypochaeris glabra*, *Ilex crenata*, *Impatiens glandulifera*, *Imperata brasiliensis*, *Imperata cylindrica*, *Ipomoea aquatica*, *Iris domestica*, *Ischaemum rugosum*, *Jacobaea vulgaris*, *Kalopanax septemlobus*, *Koelreuteria paniculata*, *Kolkwitzia amabilis*, *Lactuca muralis*, *Lactuca serriola*, *Lagarosiphon major*, *Lagerstroemia indica*, *Lamium amplexicaule*, *Lamium galeobdolon*, *Lamium purpureum*, *Lepidium latifolium*, *Lespedeza cuneata*, *Leucanthemum vulgare*, *Ligustrum japonicum*, *Ligustrum obtusifolium*, *Ligustrum ovalifolium*, *Ligustrum sinense*, *Ligustrum vulgare*, *Limnophila sessiliflora*, *Limonium binervosum*, *Linaria vulgaris*, *Liriope muscari*, *Liriope spicata*, *Lonicera morrowii*, *Lonicera tatarica*, *Lonicera x bella*, *Lonicera xylosteum*, *Ludwigia adscendens*, *Ludwigia hexapetala*, *Ludwigia peploides*, *Lupinus polyphyllus*, *Lycium ferocissimum*, *Lysimachia arvensis*, *Lysimachia nummularia*, *Lysimachia vulgaris*, *Lythrum alatum*, *Lythrum portula*, *Lythrum virgatum*, *Macleaya cordata*, *Malus hupehensis*, *Malus spp.*, *Malus toringo*, *Malva neglecta*, *Marsilea quadrifolia*, *Medicago lupulina*, *Melaleuca quinquenervia*, *Melasma melampyroides*, *Melastoma malabathricum*, *Mikania cordata*, *Mikania micrantha*, *Mimosa diplotricha*, *Mimosa invisa*, *Mimosa pigra*, *Miscanthus sacchariflorus*, *Miscanthus sinensis*, *Morus alba*, *Mosla dianthera*, *Murdannia keisak*, *Myosotis scorpioides*, *Myriophyllum aquaticum*, *Myriophyllum heterophyllum*, *Myriophyllum spicatum*, *Najas minor*, *Nandina domestica*, *Nassella trichotoma*, *Nasturtium microphyllum*, *Nasturtium officinale*, *Neltuma pallida*, *Neltuma velutina*, *Nelumbo lutea*, *Nelumbo nucifera*, *Nitellopsis obtusa*, *Nothoscordum gracile*, *Nymphoides hydrophylla*, *Nymphoides peltata*, *Ocimum x africanum*, *Oenanthe javanica*, *Onopordum acanthium*, *Oplismenus hirtellus*, *Oplismenus undulatifolius*, *Ornithogalum nutans*, *Ornithogalum umbellatum*, *Oryza longistaminata*, *Oryza punctata*, *Oryza rufipogon*, *Osmanthus heterophyllus*, *Ottelia alismoides*, *Pachysandra terminalis*, *Paspalum scrobiculatum*, *Pastinaca sativa*, *Perilla frutescens*, *Persicaria acuminata*, *Persicaria cespitosa*, *Petasites japonicus*, *Phalaris arundinacea*, *Phragmites australis*, *Phyllanthus tenellus*, *Phyllanthus urinaria*, *Phyllostachys aurea*, *Phyllostachys aureosulcata*, *Phyllostachys dulcis*, *Phyllostachys nuda*, *Pilosella caespitosa*, *Pinellia ternata*, *Pinus thunbergii*, *Pistia stratiotes*, *Plantago lanceolata*, *Plantago major*, *Poa compressa*, *Pohlia filum*, *Polypogon viridis*, *Pontederia crassipes*, *Populus alba*, *Portulaca oleracea*, *Potamogeton crispus*, *Potentilla indica*, *Pourthiaea villosa*, *Primula japonica*, *Prunus avium*, *Prunus padus*, *Prunus sargentii*, *Prunus x subhirtella*, *Prunus x yedoensis*, *Pueraria montana*, *Pyrus calleryana*, *Ranunculus lingua*, *Ranunculus repens*, *Reynoutria sachalinensis*, *Reynoutria x bohemica*, *Rhamnus cathartica*, *Rhamnus davurica*, *Rhodotypos scandens*, *Robinia pseudoacacia*, *Rorippa amphibia*, *Rosa multiflora*, *Rosa rugosa*, *Rosa wichuriana*, *Rottboellia cochinchinensis*, *Rubus bifrons*, *Rubus caesius*, *Rubus discolor*, *Rubus fruticosus*, *Rubus moluccanus*, *Rubus nemoralis*, *Rubus parvifolius*, *Rumex acetosella*, *Rumex crispus*, *Rumex hypogaeus*, *Rumex obtusifolius*, *Rumex spinosus*, *Saccharum spontaneum*, *Sagina japonica*, *Sagittaria sagittifolia*, *Salix atrocinerea*, *Salix cinerea*, *Salsola vermiculata*, *Salvia glutinosa*, *Salvia nemorosa*, *Salvinia auriculata*, *Salvinia biloba*, *Salvinia minima*, *Salvinia molesta*, *Schoenoplectiella mucronata*, *Scilla siberica*, *Sesbania punicea*, *Setaria pumila*, *Silene flos-cuculi*, *Silphium perfoliatum*, *Solanum dulcamara*, *Solanum nigrum*, *Solanum tampicense*, *Solanum torvum*, *Solanum viarum*, *Sonchus oleraceus*, *Sorbaria sorbifolia*, *Sorbus aucuparia*, *Sorghum bicolor*, *Sorghum halepense*, *Sparganium erectum*, *Spermacoce alata*, *Spiraea japonica*, *Stellaria media*, *Stratiotes aloides*, *Strombocarpa reptans*, *Strombocarpa strombulifera*, *Styphnolobium japonicum*, *Styrax japonicus*, *Symplocos paniculata*, *Syringa reticulata*, *Tamarix chinensis*, *Taraxacum officinale*, *Tetradium daniellii*, *Torilis japonica*, *Trapa natans*, *Trapeliopsis granulosa*, *Triadica sebifera*, *Tridax procumbens*, *Trifolium repens*, *Tripidium ravennae*, *Tussilago farfara*, *Typha laxmannii*, *Typha minima*, *Ulmus pumila*, *Urochloa panicoides*, *Urtica dioica*, *Valeriana officinalis*, *Verbascum thapsus*, *Viburnum opulus*, *Viburnum plicatum*, *Viburnum sieboldii*, *Vicia cracca*, *Vinca major*, *Vincetoxicum hirundinaria*, *Vincetoxicum nigrum*, *Vincetoxicum rossicum*, *Vitex rotundifolia*, *Wisteria floribunda*, *Wisteria sinensis*, *Zanthoxylum simulans*, *Zelkova serrata*

</details>
<!-- GAPS:END -->
