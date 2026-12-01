/* SECTION REGISTRY for the species page, in page order.
   Each entry: { id, slot, title?, when(sp), render(sp), source?(sp), placeholder?(sp) }
     slot         where it goes: 'hero' | 'head' (top, beside the photo when wide) | 'main' (text column) | 'side' (right column)
     title        if set, the section gets this heading (read aloud unless readTitle: false) and ends with its "Source: …" line
     when(sp)     show only when this returns true (i.e. when its data exists)
     render(sp)   the section's content (a node or a list of nodes); text comes only from the species record
     source(sp)   the "Source: …" text for the section
     placeholder(sp)  optional: what to show instead when `when` is false (a dashed placeholder naming the file)
   Add an entry here and it appears on every species page; nothing else needs to change.
   Rendered by js/screens/species.js. Species text is never written here: only field lookups. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store, C = NYBG.components;
  var fp = function (sp) { return sp.forest_plan || {}; };
  var cs = function (sp) { return sp.cascade || {}; };
  var paras = function (list) { return list.map(function (t) { return h('p', { 'data-read': '' }, t); }); };
  var onTour = function (sp) { return !!S.stopForSpecies(sp.id); };

  NYBG.config.speciesPage = [
    /* ---------- top: photo, then the header beside it ---------- */
    {
      id: 'hero', slot: 'hero',
      when: function (sp) { return !!S.heroPhoto(sp); },
      render: function (sp) {
        var p = S.heroPhoto(sp);
        var fig = h('figure', null,
          h('img', { src: p.src, alt: 'Photo of ' + S.name(sp) + ' (' + sp.scientific_name + ')',
            // iNaturalist photos load from the web; offline, fall back to the "no photo" box.
            onError: p.remote ? function () { fig.replaceWith(NYBG.config.speciesPage[0].placeholder(sp, true)); } : null }),
          p.where ? h('span', { class: 'hero-where' }, NYBG.icon('pin', 14), p.where) : null,
          p.credit ? h('figcaption', null, p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.credit) : p.credit) : null);
        return fig;
      },
      placeholder: function (sp, offline) {
        return h('div', { class: 'ph-photo' },
          NYBG.icon('photo', 30),
          h('span', { class: 'ph-photo-title' }, offline ? '[Photo needs an internet connection]' : '[No openly licensed photo found yet]'),
          // To add one: a CC-licensed photo with credit on the info-page slide (content/info-pages/*.pptx), then rerun build_data.py.
          null);
      }
    },
    {
      id: 'place', slot: 'head',
      when: onTour,
      render: function (sp) {
        var st = S.stopForSpecies(sp.id);
        return h('div', { class: 'sp-where' },
          h('span', { 'aria-hidden': 'true', style: 'display: inline-flex' }, NYBG.icon('pin', 18), ''),
          h('span', { 'data-read': '' }, 'Stop ' + st.n + ' · ' + st.place),
          st.verify ? h('span', { class: 'verify' }, 'Spot to confirm') : null);
      }
    },
    {
      id: 'names', slot: 'head',
      when: function () { return true; },
      render: function (sp) {
        var fam = S.family(sp), aka = S.aka(sp);
        return [
          h('h2', { class: 'sp-name', 'data-read': '' }, S.name(sp)),
          h('div', { class: 'sp-sci', 'data-read': '' }, sp.scientific_name, fam ? ' ' : '', fam ? h('span', null, fam) : null),
          aka.length ? h('div', { class: 'sp-aka', 'data-read': '' }, 'Also called: ' + aka.join(', ')) : null
        ];
      }
    },
    {
      id: 'status', slot: 'head',
      when: function () { return true; },
      render: function (sp) {
        return h('div', { class: 'sp-status', 'data-read': '' }, S.status(sp) + ' · native to ' + (S.range(sp) || '[native range not in sources]'));
      }
    },
    {
      id: 'badges', slot: 'head',
      when: function (sp) { return S.badges(sp).length > 0; },
      render: function (sp) {
        return h('ul', { class: 'badges', 'aria-label': 'Status' }, S.badges(sp).map(function (b) { return h('li', { class: 'badge', 'data-read': '' }, b); }));
      }
    },
    {
      id: 'observe', slot: 'head',
      when: function () { return true; },
      render: function (sp) { return C.observe(sp); }
    },
    {
      id: 'read-aloud', slot: 'head',
      when: function () { return true; },
      render: function () { return C.readAloud(); }
    },
    {
      id: 'page-help', slot: 'head',
      when: function () { return true; },
      render: function () {
        return h('a', { class: 'page-help', href: '#/guide/species' }, NYBG.icon('help', 18), 'What’s on this page?');
      }
    },

    /* ---------- main column: sourced text ---------- */
    {
      id: 'what', slot: 'main', title: 'What it is',
      when: function (sp) { return !!S.summary(sp); },
      render: function (sp) { return paras([S.summary(sp).text]); },
      source: function (sp) { return S.summary(sp).source; }
    },
    {
      id: 'why', slot: 'main', title: 'Why it matters',
      // A public-source impact paragraph is skipped when the "Threat to the Thain Forest" section shows below it.
      when: function (sp) { return !!S.impact(sp) && !(fp(sp).threat && !cs(sp).nybg && !(sp.info_page || {}).impact); },
      render: function (sp) { return paras([S.impact(sp).text]); },
      source: function (sp) { return S.impact(sp).source; }
    },
    {
      id: 'below', slot: 'main', title: 'Below the surface',
      when: function (sp) { return !!(cs(sp).body && cs(sp).body.length); },
      render: function (sp) { return h('details', { class: 'sp-more' }, h('summary', null, 'Read more'), paras(cs(sp).body)); },
      source: function (sp) { return S.source(sp, 'cascade'); }
    },
    {
      id: 'threat', slot: 'main', title: 'Threat to the Thain Forest',
      when: function (sp) { return !!fp(sp).threat && !cs(sp).nybg; }, // "At the Garden" already quotes it
      render: function (sp) { return paras([fp(sp).threat]); },
      source: function (sp) { return S.source(sp, 'forest_plan'); }
    },
    {
      id: 'garden', slot: 'main', title: 'At the Garden',
      when: function (sp) { return !!cs(sp).nybg; },
      render: function (sp) { return paras([cs(sp).nybg]); },
      source: function (sp) { return S.source(sp, 'cascade'); }
    },
    {
      id: 'manage', slot: 'main', title: 'How NYBG manages it',
      when: function (sp) { return !!fp(sp).control; },
      render: function (sp) { return paras([fp(sp).control]); },
      source: function (sp) { return S.source(sp, 'forest_plan'); }
    },
    {
      /* NYBG staff in their own words (content/nybg-voices.json): one block per passage, each with its own linked source. */
      id: 'voices', slot: 'main', title: 'From NYBG staff',
      when: function (sp) { return !!(sp.voices && sp.voices.length); },
      render: function (sp) {
        return sp.voices.map(function (v) {
          return h('div', { class: 'voice' },
            v.title ? h('h4', { class: 'voice-title', 'data-read': '' }, v.title) : null,
            paras(v.text || []),
            v.quote ? h('figure', { class: 'voice-quote' },
              h('blockquote', { 'data-read': '' }, '\u201C' + v.quote + '\u201D'),
              v.speaker ? h('figcaption', { 'data-read': '' }, v.speaker) : null) : null,
            !v.quote && v.speaker ? h('p', { class: 'voice-by' }, v.speaker) : null,
            h('span', { class: 'source' }, 'Source: ', h('a', { href: v.url, target: '_blank', rel: 'noopener' }, v.source)));
        });
      }
    },
    {
      /* Little text of our own: point to reference databases instead (build/learn_more.json, fetch_learn_more.py).
         USDA PLANTS and Kew's Plants of the World Online when either has a page; Wikipedia only when neither does. */
      id: 'about', slot: 'main', title: 'Learn more about this species',
      when: function (sp) { return !S.hasPageText(sp) && S.learnMore(sp).length > 0; },
      render: function (sp) {
        return [
          h('p', { 'data-read': '' }, 'Our sources do not describe this species yet. These references do:'),
          h('ul', { class: 'learn' }, S.learnMore(sp).map(function (l) {
            return h('li', null, h('a', { class: 'learn-link', href: l.url, target: '_blank', rel: 'noopener' },
              h('span', { class: 'learn-text' }, h('span', { class: 'learn-name' }, l.name), h('span', { class: 'learn-sub' }, l.sub)),
              NYBG.icon('external', 18), h('span', { class: 'sr-only' }, '(opens in a new tab)')));
          }))
        ];
      },
      /* No reference page found either (a few hybrids and misspelled names): say so. */
      placeholder: function (sp) {
        if (S.hasPageText(sp)) return null;
        return h('section', { class: 'sp-text', 'data-section': 'about' },
          h('h3', { class: 'h3' }, 'About this species'),
          C.placeholder('Only the NYBG list covers this species so far.'));
      }
    },

    /* ---------- side column ---------- */
    {
      id: 'checklist', slot: 'side',
      when: function (sp) { return S.checklist(sp).items.length > 0; }, // no checklist in the sources: no section
      render: function (sp) { return C.checklist(sp); }
    },
    {
      /* Months to look: iNaturalist flowering months in NY, plus the months the ID notes name. */
      id: 'calendar', slot: 'side',
      when: function (sp) { var c = S.calendar(sp); return !!(c.inat || c.noted.length); },
      render: function (sp) { return C.monthCal(sp); }
    },
    {
      id: 'natives', slot: 'side',
      when: function (sp) { var a = S.alternatives(sp); return a.items.length > 0 || !!a.text || !!S.cornell(sp); },
      render: function (sp) {
        var a = S.alternatives(sp), c = S.cornell(sp);
        if (a.items.length || a.text) return C.nativeGrid(a, c);
        return h('section', { class: 'natives', 'aria-label': 'Plant these instead' }, C.cornellNatives(c, true));
      },
      placeholder: function (sp) {
        if (!onTour(sp) || sp.kind !== 'plant') return null; // natives only make sense for plants
        return h('section', { class: 'natives', 'aria-label': 'Plant these instead' },
          h('h3', { class: 'h3', 'data-read': '' }, 'Plant these instead'),
          // To add them: the info-page slide (content/info-pages/*.pptx), then rerun build_data.py.
          C.placeholder('No native alternatives in our sources yet.'));
      }
    },
    {
      /* NYBG Plant Tracker: where this species grows in the living collection (build/living_collection.json). */
      id: 'living', slot: 'side',
      when: function (sp) { return !!S.living(sp); },
      render: function (sp) {
        var L = S.living(sp), pub = L.plants.filter(function (p) { return p.public; });
        var places = [];
        pub.forEach(function (p) { if (places.indexOf(p.location) < 0) places.push(p.location); });
        var hidden = L.plants.length - pub.length;
        return h('section', { class: 'living', 'aria-label': 'In NYBG’s living collection' },
          h('div', { class: 'living-head' },
            h('span', { class: 'living-ic', 'aria-hidden': 'true' }, NYBG.icon('herbarium', 22)),
            h('h3', { class: 'h3', 'data-read': '' }, 'In NYBG’s living collection')),
          h('p', { class: 'living-text', 'data-read': '' }, 'NYBG’s records list ' + L.plants.length + ' living plant' + (L.plants.length === 1 ? '' : 's') +
            ' of this species' + (L.plants.some(function (p) { return p.name !== sp.scientific_name; }) ? ' (including garden varieties)' : '') + '.' +
            (places.length ? ' Where to see ' + (L.plants.length === 1 ? 'it' : 'them') + ':' : '')),
          places.length ? h('ul', { class: 'living-list' }, places.slice(0, 6).map(function (pl) { return h('li', { 'data-read': '' }, pl); })) : null,
          hidden > 0 ? h('p', { class: 'living-note' }, hidden + ' more in greenhouses or areas closed to visitors.') : null,
          h('a', { class: 'living-link', href: L.url, target: '_blank', rel: 'noopener' }, 'See ' + (L.plants.length === 1 ? 'it' : 'them') + ' on Plant Tracker', NYBG.icon('external', 16),
            h('span', { class: 'sr-only' }, '(opens in a new tab)')),
          C.sourceLine('NYBG Plant Tracker, living plants' + (S.livingChecked() ? ' (checked ' + S.livingChecked() + ')' : '')));
      }
    },
    {
      id: 'inaturalist', slot: 'side',
      when: function () { return true; },
      render: function (sp) { return C.inatLink(sp); }
    },
    {
      id: 'herbarium', slot: 'side',
      when: function (sp) { return sp.kind === 'plant' && !!S.herbarium(sp); },
      render: function (sp) { return C.herbLink(sp); }
    },
    {
      id: 'provenance', slot: 'side',
      when: function () { return true; },
      render: function (sp) { return C.provenanceList(sp); }
    }
  ];
})();
