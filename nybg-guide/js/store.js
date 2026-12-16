/* Store: the only code that reads NYBG.data (built by guide-build-kit/tools/bundle_site_data.py).
   Screens and components ask the store; they never touch the data bundle directly.
   Everything returned here is either sourced text copied by the pipeline, or a lookup over it. */
(function () {
  'use strict';
  var NYBG = window.NYBG;
  var D = NYBG.data || { species: [], webs: [], shared_nodes: {}, tour: { stages: [], stops: [] }, links: {}, assets: { photos: {} } };

  var byId = Object.create(null); // no prototype: #/species/__proto__ must not match anything
  D.species.forEach(function (e) { byId[e.id] = e; });
  var webById = Object.create(null);
  D.webs.forEach(function (w) { webById[w.id] = w; });

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  /* First sentence of a sourced field, cut at the source's own sentence end (never rewritten). */
  function firstSentence(t) {
    t = t || '';
    var m = /[.!?][”"’)]?\s+(?=[A-Z“"])/.exec(t);
    return m ? t.slice(0, m.index + m[0].trimEnd().length) : t;
  }

  var FILTERS = [
    { id: 'all', label: 'All', test: function () { return true; } },
    { id: 'tour', label: 'On the tour', test: function (e) { return !!e.tour_stop; } },
    { id: 'full', label: 'Has a full page', test: function (e) { return e.completeness > 0; } },
    { id: 'pests', label: 'Pests & diseases', test: function (e) { return e.kind !== 'plant'; } },
    { id: 'living', label: 'In the living collection', test: function (e) { return !!(D.living || {})[e.id]; } }
  ];

  var S = {
    raw: function () { return D; }, /* for the debug page only */

    /* ---------- species ---------- */
    species: function (id) { return byId[id] || null; },
    allSpecies: function () { return D.species; },
    count: function () { return D.species.length; },
    /* Only filters that match something. */
    filters: function () {
      return FILTERS.filter(function (f) { return f.id === 'all' || D.species.some(f.test); })
        .map(function (f) { return { id: f.id, label: f.label }; });
    },
    search: function (q, filter) {
      var needle = (q || '').trim().toLowerCase();
      var f = FILTERS.filter(function (x) { return x.id === filter; })[0] || FILTERS[0];
      return D.species.filter(function (e) {
        if (!f.test(e)) return false;
        if (!needle) return true;
        var names = [e.scientific_name].concat(e.names || [], e.synonyms || [], e.common_names || [], e.forest_plan ? [e.forest_plan.common_name] : []);
        return names.some(function (n) { return n && n.toLowerCase().indexOf(needle) >= 0; });
      });
    },
    name: function (e) { return cap((e.common_names || [])[0] || (e.forest_plan || {}).common_name || e.scientific_name); },
    family: function (e) { return (e.forest_plan || {}).family || ''; },
    aka: function (e) { return (e.common_names || []).slice(1, 3); },
    status: function (e) { return e.kind === 'plant' ? 'INVASIVE' : e.kind === 'disease' ? 'INVASIVE DISEASE' : 'INVASIVE PEST'; },
    range: function (e) { return (e.info_page || {}).native_range || (e.forest_plan || {}).native_range || ''; },
    badges: function (e) {
      var b = [];
      if (S.highRisk(e)) b.push('NYBG high-risk invasive');
      if ((e.list_sources || []).some(function (s) { return s.indexOf('NYS 575') >= 0; })) b.push('NY State regulated (Part 575)');
      if ((e.list_sources || []).some(function (s) { return s.indexOf('PRISM') >= 0; })) b.push('LH PRISM priority');
      var fr = (e.forest_plan || {}).first_record;
      if (fr && fr.toLowerCase().indexOf('unknown') !== 0) b.push('First at the Garden: ' + fr);
      if ((D.living || {})[e.id]) b.push('In NYBG’s living collection');
      return b;
    },
    source: function (e, key) { return (e.provenance || {})[key] || ''; },
    heroPhoto: function (e) {
      var ip = e.info_page || {}, pub = (e.public || {}).photo;
      if (ip.photo && S.photo(ip.photo)) return { src: S.photo(ip.photo), credit: ip.photo_credit || '' };
      if (pub && S.photo(pub.file)) return { src: S.photo(pub.file), credit: pub.credit || '' };
      var ip2 = (S.inatData(e) || {}).photo;
      if (ip2) return { src: ip2.src, credit: ip2.credit, url: ip2.url, remote: true,
        where: ip2.where === 'garden' ? 'Observed at the Garden' + (ip2.observed ? ' (' + ip2.observed + ')' : '') : ip2.where === 'new-york' ? 'Observed in New York' + (ip2.observed ? ' (' + ip2.observed + ')' : '') : '' };
      return null;
    },
    /* iNaturalist extras (build/inat.json via fetch_inat.py): the nearest openly licensed photo and the months it is in flower in NY. */
    inatData: function (e) { return (D.inat || {})[e.id] || null; },
    /* "When to look": the months the sources name (checklist seasons), and the iNaturalist flowering months. */
    calendar: function (e) {
      var seasons = S.checklist(e).seasons || [];
      var noted = [];
      seasons.forEach(function (x) { x.months.forEach(function (m) { if (noted.indexOf(m) < 0) noted.push(m); }); });
      var im = (S.inatData(e) || {}).months || null;
      return { noted: noted.sort(function (a, b) { return a - b; }), seasons: seasons, inat: im };
    },
    /* NYBG's C. V. Starr Virtual Herbarium: its specimens of this species. */
    herbarium: function (e) {
      var t = ((D.links || {}).herbarium || {}).species_url_template || '';
      return t ? t.replace('{scientific_name}', encodeURIComponent(e.scientific_name)) : '';
    },
    /* Native alternatives from Cornell IPM (content/cornell-alternatives.json), natives only, none on NYBG's list. */
    cornell: function (e) {
      var c = D.cornell || {}, mine = (c.species || {})[e.id];
      if (!mine || !mine.alternatives.length) return null;
      return { label: mine.cornell_label, items: mine.alternatives, source: c.source, url: c.url };
    },
    cornellAll: function () { return D.cornell || null; },
    /* NYBG Plant Tracker (build/living_collection.json): living plants of this species in the collection. */
    living: function (e) { return (D.living || {})[e.id] || null; },
    /* "Learn more" links (build/learn_more.json): USDA and Kew when either exists, otherwise Wikipedia. */
    learnMore: function (e) {
      var r = (D.learn_more || {})[e.id] || {}, out = [];
      if (r.usda) out.push({ name: 'USDA PLANTS Database', sub: 'U.S. Department of Agriculture', url: r.usda });
      if (r.powo) out.push({ name: 'Plants of the World Online', sub: 'Royal Botanic Gardens, Kew', url: r.powo });
      if (!out.length && r.wikipedia) out.push({ name: 'Wikipedia', sub: 'The free encyclopedia', url: r.wikipedia });
      return out;
    },
    livingChecked: function () { return D.living_checked || ''; },
    /* On NYBG's high-risk list (tour.json "high_risk"). */
    highRisk: function (e) { var st = S.stopForSpecies(e.id); return !!(st && st.high_risk); },
    /* Why a stop is on the hunt: a short tag for cards and lists. */
    stopTag: function (st) {
      if (!st || !st.species) return null;
      if (st.high_risk) return { cls: 'risk', label: 'High risk' };
      var sp = byId[st.species];
      if (sp && (D.living || {})[sp.id]) return { cls: 'living', label: 'Living collection' };
      return null;
    },
    /* A sourced text field: the project's own sources first, then public sources (U.S. government works). */
    summary: function (e) {
      var fp = e.forest_plan || {}, pub = (e.public || {}).summary;
      if (fp.summary) return { text: fp.summary, source: S.source(e, 'forest_plan') };
      return pub ? { text: pub.text, source: pub.source } : null;
    },
    impact: function (e) {
      var ip = e.info_page || {}, pub = (e.public || {}).impact;
      if (ip.impact) return { text: ip.impact, source: S.source(e, 'info_page') + (ip.impact_source ? ', citing ' + ip.impact_source : '') };
      return pub ? { text: pub.text, source: pub.source } : null;
    },
    checklist: function (e) {
      var cs = e.cascade || {}, ck = e.checklist || {};
      var pub = e.public || {}, pc = pub.checklist || {};
      var seasons = (cs.seasons && cs.seasons.length ? cs.seasons : ck.seasons && ck.seasons.length ? ck.seasons : pub.seasons) || [];
      if (cs.id_checklist && cs.id_checklist.length) return { items: cs.id_checklist, source: S.source(e, 'cascade'), seasons: seasons };
      if (ck.items && ck.items.length) return { items: ck.items, source: ck.source || S.source(e, 'checklist'), seasons: seasons };
      return { items: pc.items || [], source: pc.source || '', seasons: seasons };
    },
    seasonNow: function (e, month) {
      var c = S.checklist(e);
      var s = c.seasons.filter(function (x) { return x.months.indexOf(month) >= 0; })[0];
      return s ? { look: s.look, source: s.source || c.source } : null;
    },
    alternatives: function (e) {
      var ip = e.info_page || {}, cs = e.cascade || {};
      if (ip.alternatives && ip.alternatives.length) {
        return { source: S.source(e, 'info_page'), items: ip.alternatives.map(function (a) {
          return { name: a.name, sci: '', img: a.photo ? S.photo(a.photo) : '', credit: a.credit || '' };
        }) };
      }
      if (cs.plant_instead && cs.plant_instead.length) {
        return { source: S.source(e, 'cascade'), items: cs.plant_instead.map(function (a) {
          var p = S.plantPhoto(a.name);
          return { name: a.name, sci: a.sci || '', img: p ? p.src : '', credit: p ? p.credit : '' };
        }) };
      }
      var pn = (e.public || {}).natives;
      if (pn && pn.text) return { source: pn.source, items: [], text: pn.text };
      return { source: '', items: [] };
    },
    inat: function (e) {
      var t = ((D.links || {}).inaturalist || {}).species_url_template || '';
      var cs = e.cascade || {};
      return {
        url: t.replace('{scientific_name}', encodeURIComponent(e.scientific_name)),
        placeId: ((D.links || {}).inaturalist || {}).place_id,
        staticText: cs.inat_count ? cs.inat_count + ' sightings in the Garden' : 'Sightings in the Garden'
      };
    },
    provenance: function (e) {
      var p = e.provenance || {};
      var rows = [];
      if (e.category != null) rows.push({ label: p.category || 'NYBG invasive species list 2026', fallback: '', on: true });
      rows = rows.concat([
        { label: p.forest_plan, fallback: 'Forest Plan 2016, Appendix 3', on: !!e.forest_plan },
        { label: p.info_page, fallback: 'ENV 221 info page', on: !!e.info_page },
        { label: p.cascade, fallback: 'Cascade page', on: !!e.cascade }
      ]);
      if (e.checklist) rows.push({ label: p.checklist || 'Spot-it checklist', fallback: '', on: true });
      (p.public || []).forEach(function (c) { rows.push({ label: c, fallback: '', on: true }); });
      (p.voices || []).forEach(function (c) { rows.push({ label: c, fallback: '', on: true }); });
      return rows.map(function (r) { return { on: r.on, label: r.on ? (r.label || r.fallback) : 'Not yet: ' + r.fallback }; });
    },
    hasPageText: function (e) {
      var fp = e.forest_plan || {}, cs = e.cascade || {};
      return !!(S.summary(e) || S.impact(e) || (cs.body && cs.body.length) || fp.threat || cs.nybg || fp.control || (e.voices && e.voices.length));
    },
    teaser: function (e) {
      var fp = (e && e.forest_plan) || {}, im = e ? S.impact(e) : null;
      if (im) return { text: firstSentence(im.text), source: im.source };
      if (fp.threat) return { text: firstSentence(fp.threat), source: S.source(e, 'forest_plan') };
      if (fp.summary) return { text: firstSentence(fp.summary), source: S.source(e, 'forest_plan') };
      return null;
    },
    firstSentence: firstSentence,

    /* ---------- tour ---------- */
    stages: function () { return D.tour.stages || []; },
    stage: function (n) { return (D.tour.stages || []).filter(function (g) { return g.n === n; })[0] || { n: n, name: '' }; },
    stops: function () { return D.tour.stops || []; },
    stop: function (n) { return (D.tour.stops || []).filter(function (s) { return s.n === Number(n); })[0] || null; },
    stopForSpecies: function (id) { return (D.tour.stops || []).filter(function (s) { return s.species === id; })[0] || null; },
    speciesStops: function () { return (D.tour.stops || []).filter(function (s) { return !!s.species; }); },
    stopName: function (s) {
      if (s.species && byId[s.species]) return S.name(byId[s.species]);
      return s.kind === 'intro' ? 'Welcome: garden escapes' : s.kind === 'hub' ? 'Take it home' : s.place;
    },
    /* The base map (tour.json "map"): its viewBox [x, y, width, height], credit and link. */
    mapInfo: function () { return D.tour.map || {}; },
    mapBox: function () { return (D.tour.map || {}).viewBox || [40, 95, 440, 560]; },
    mapRatio: function () { var b = S.mapBox(); return b[2] / b[3]; },
    /* Map position as % of the base map. */
    mapPos: function (s) { var b = S.mapBox(); return { left: (s.x - b[0]) / b[2] * 100, top: (s.y - b[1]) / b[3] * 100 }; },
    routePath: function () {
      return (D.tour.stops || []).map(function (s, i) {
        if (i === 0) return 'M' + s.x + ' ' + s.y;
        return s.route_in ? s.route_in : 'L' + s.x + ' ' + s.y;
      }).join(' ');
    },
    /* "Look for it this month": the first tour species (in tour order) with seasonal notes for this month. */
    monthPick: function (month) {
      var order = S.speciesStops().map(function (s) { return byId[s.species]; }).filter(Boolean)
        .concat(D.species.filter(function (e) { return !e.tour_stop; }));
      for (var i = 0; i < order.length; i++) {
        var now = S.seasonNow(order[i], month);
        if (now) return { species: order[i], stop: S.stopForSpecies(order[i].id), look: now.look, source: now.source };
      }
      return null;
    },
    /* An openly licensed photo of a plant by name (content/public-sources.json, plant_photos). */
    plantPhoto: function (name) {
      var n = (name || '').toLowerCase(), pp = D.plant_photos || D.swap_photos || {};
      for (var k in pp) {
        if (k.toLowerCase() === n && S.photo(pp[k].file)) return { src: S.photo(pp[k].file), credit: pp[k].credit || '' };
      }
      return null;
    },
    /* Photo for a native-swap name: a plant photo listed for that name, else the photo of the species
       whose common name carries that name. Every photo in the site is openly licensed and credited. */
    swapImage: function (name) {
      var p = S.plantPhoto(name);
      if (p) return p;
      var words = name.toLowerCase().split(/\s+/);
      for (var i = 0; i < D.species.length; i++) {
        var e = D.species[i];
        if ((e.common_names || []).some(function (c) {
          var cw = c.toLowerCase().split(/\s+/);
          return words.every(function (w) { return cw.indexOf(w) >= 0; });
        })) {
          var hp = S.heroPhoto(e);
          if (hp) return hp;
        }
      }
      return null;
    },
    swapPhoto: function (name) { var p = S.swapImage(name); return p ? p.src : ''; },
    swapCredit: function (name) { var p = S.swapImage(name); return p ? p.credit : ''; },

    /* ---------- forest-layer webs ---------- */
    webs: function () { return D.webs; },
    web: function (id) { return webById[id] || null; },
    /* For each node of a web: where it links out to. */
    webLinks: function (id) {
      var w = webById[id];
      var out = {};
      if (!w) return out;
      w.nodes.forEach(function (n) {
        var page = n.species && byId[n.species] ? n.species : '';
        var ownWeb = n.species && n.species !== w.id && webById[n.species] ? n.species : '';
        var also = n.shared ? uniq((D.shared_nodes[n.shared] || []).filter(function (x) { return x !== w.id && webById[x]; })) : [];
        out[n.id] = { page: page, ownWeb: ownWeb, also: also, linksOut: !!(ownWeb || also.length || (page && page !== w.id)) };
      });
      return out;
    },

    /* ---------- assets and links ---------- */
    photo: function (file) { return (D.assets.photos || {})[file] || ''; },
    mapSrc: function () { return D.assets.map; },
    layersBg: function () { return D.assets.layers_bg; },
    links: function () { return D.links || {}; },
    landing: function () { return D.landing || {}; },
    /* Scavenger hunt: the species stops, with a photo when there is one. */
    hunt: function () {
      return S.speciesStops().map(function (st) {
        var sp = S.species(st.species);
        return { stop: st, species: sp, name: sp ? S.name(sp) : st.species, photo: sp ? S.heroPhoto(sp) : null };
      });
    },
    /* Home "Most wanted": the species named in landing.json key_species, with photo and the months to look. */
    keySpecies: function () {
      return ((S.landing().key_species || {}).ids || []).map(S.species).filter(Boolean).map(function (sp) {
        var months = [];
        S.checklist(sp).seasons.forEach(function (x) { x.months.forEach(function (m) { if (months.indexOf(m) < 0) months.push(m); }); });
        var im = (S.inatData(sp) || {}).months;
        if (!months.length && im) months = im.months.slice();
        return { species: sp, name: S.name(sp), photo: S.heroPhoto(sp), months: months.sort(function (a, b) { return a - b; }) };
      });
    },
    foundCount: function () {
      return S.speciesStops().filter(function (st) { return NYBG.state.isFound(st.n); }).length;
    },
    /* The first species stop after stop n (in tour order, wrapping) that is not found yet. */
    nextToFind: function (n) {
      var list = S.speciesStops(), open = list.filter(function (st) { return !NYBG.state.isFound(st.n); });
      if (!open.length) return null;
      return open.filter(function (st) { return st.n > (n || 0); })[0] || open[0];
    }
  };

  NYBG.store = S;
})();
