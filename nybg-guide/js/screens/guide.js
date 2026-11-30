/* How to use this guide (#/guide, #/guide/<section>): what the project is, then one card per part of the
   site saying what is there and how to get around it. UI help text only: no species facts are written here.
   The intro paragraph comes from content/landing.json "intro" (the same text as the welcome pop-up). */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store;

  function steps(list) {
    return h('ul', { class: 'gd-list' }, list.map(function (t) {
      return h('li', null, Array.isArray(t) ? [h('b', null, t[0]), ' ', t[1]] : t);
    }));
  }

  function part(id, icon, title, lede, list, links) {
    return h('section', { class: 'gd-part', id: 'gd-' + id, 'aria-labelledby': 'gd-' + id + '-h' },
      h('div', { class: 'gd-part-head' },
        h('span', { class: 'gd-ic', 'aria-hidden': 'true' }, NYBG.icon(icon, 24)),
        h('h2', { class: 'gd-part-title', id: 'gd-' + id + '-h' }, title)),
      h('p', { class: 'gd-lede' }, lede),
      list ? steps(list) : null,
      links && links.length ? h('div', { class: 'gd-links' }, links.map(function (l) {
        return h('a', { class: 'gd-btn', href: l[1] }, l[0], NYBG.icon('arrowRight', 16));
      })) : null);
  }

  /* A small labelled sketch of a species page, so people know what is below the fold. */
  function anatomy() {
    var rows = [
      ['photo', 'Photo', 'with who took it, and where (often inside the Garden)'],
      ['flag', 'Status', 'NYBG Category 1 (spreading here) or Category 2 (do not buy), plus state and regional lists'],
      ['list', 'What it is · Why it matters', 'how it spreads and the harm it does, quoted from the sources'],
      ['tree', 'Threat to the Thain Forest · How NYBG manages it', 'from NYBG’s Forest Plan, when it covers the species'],
      ['check', 'Spot-it checklist', 'tick the features you can see; three ticks at a tour stop adds it to your Quest'],
      ['calendar', 'When to look', 'a 12-month strip of when it is in flower in New York, and whether now is a good time'],
      ['seedling', 'Plant these instead', 'native plants with a similar look or role, for your own garden'],
      ['layers', 'Forest layers', 'tour species only: a diagram of its ripple effects through the forest'],
      ['target', 'iNaturalist · NYBG herbarium', 'recent sightings in the Garden, and NYBG’s pressed specimens'],
      ['book', 'Sources for this page', 'every section names where its words come from']
    ];
    return h('ol', { class: 'gd-anatomy', 'aria-label': 'What a species page shows, top to bottom' }, rows.map(function (r) {
      return h('li', null,
        h('span', { class: 'gd-an-ic', 'aria-hidden': 'true' }, NYBG.icon(r[0], 18)),
        h('span', { class: 'gd-an-text' }, h('b', null, r[1]), h('span', null, r[2])));
    }));
  }

  NYBG.screens.guide = {
    render: function (params) {
      var intro = S.landing().intro || {};
      var tourCount = S.speciesStops().length;
      var toc = [['about', 'About'], ['map', 'Map & stops'], ['species', 'Species pages'], ['lookup', 'Species lookup'],
        ['layers', 'Forest layers'], ['quest', 'Quest'], ['hub', 'At home'], ['tips', 'Tips']];

      var root = h('div', { class: 'scr' }, h('div', { class: 'scroll gd-scroll' },
        h('header', { class: 'gd-hero' }, h('div', { class: 'wrap gd-hero-in' },
          h('div', { class: 'eyebrow' }, 'How to use this guide'),
          h('h1', { class: 'gd-title' }, 'Find your way around Garden Escapes'),
          h('p', { class: 'gd-hero-lede' }, 'A self-guided walk and a field guide in one. Start with the map, open any stop to learn about the invader there, and take the native alternatives home with you.'),
          h('nav', { class: 'gd-toc', 'aria-label': 'On this page' }, toc.map(function (t) {
            return h('a', { href: '#/guide/' + t[0] }, t[1]);
          })))),
        h('div', { class: 'wrap gd-body' },
          h('section', { class: 'gd-part gd-about', id: 'gd-about', 'aria-labelledby': 'gd-about-h' },
            h('h2', { class: 'gd-part-title', id: 'gd-about-h' }, 'About the project'),
            intro.text ? h('p', { class: 'gd-about-text' }, intro.text) : null,
            h('p', { class: 'gd-lede' }, 'Garden Escapes was built by students in ENV 221 at Princeton University with Dr. Evelyn Beaury of NYBG’s Center for Conservation & Restoration Ecology. It covers all ' + S.count() +
              ' species on NYBG’s 2026 invasive species list, with ' + tourCount + ' of them along a walking route.'),
            h('p', { class: 'gd-lede' }, 'Facts are quoted word for word from NYBG’s Forest Plan, student info pages and U.S. government publications; each section names its source. Photos are openly licensed (Creative Commons), many of them taken inside the Garden by iNaturalist users.'),
            h('button', { type: 'button', class: 'gd-btn is-quiet', onClick: function () { NYBG.components.intro.open(); } }, 'Show the welcome message again')),

          part('map', 'map', 'Map & stops',
            'NYBG’s Garden Map with ' + S.stops().length + ' numbered stops joined by a dashed walking route. Pink pins are invaders to find.',
            [['Tap a pin', 'to preview its stop, then open it for the full page.'],
             ['Pinch or use + and −', 'to zoom; “List view” shows every stop in order.'],
             ['“I found it”', 'marks a stop as found. Your progress shows on Home and in the Quest (saved on this device only).'],
             ['On a computer,', 'the map and the stop page sit side by side.']],
            [['Open the map', '#/map']]),

          part('species', 'species', 'Species & stop pages',
            'Every stop on the walk opens that invader’s species page. The same page layout is used for all ' + S.count() + ' species, so once you know one you know them all. From top to bottom:',
            null, [['See an example: ' + (S.speciesStops()[0] ? S.stopName(S.speciesStops()[0]).toLowerCase() : 'a stop'), '#/stop/' + ((S.speciesStops()[0] || {}).n || 2)]]),
          anatomy(),
          h('p', { class: 'gd-note' }, 'A dashed box in [brackets] marks something our sources do not cover yet, and names the file that would fill it.'),

          part('lookup', 'search', 'Species lookup',
            'Search the whole NYBG list by common name, scientific name or synonym.',
            [['Filters', 'narrow the list: on the tour, has a full page, Category 1 or 2, pests & diseases.'],
             ['Dots', 'beside each name show how many of our 4 main sources cover it: more dots, more to read.'],
             ['Category 1', 'means invasive locally, in and around the Garden.'],
             ['Category 2', 'means NYBG advises: do not buy or plant it.']],
            [['Search all species', '#/lookup']]),

          part('layers', 'layers', 'Forest layers',
            'Invasive species do not act alone. Each forest-layers diagram follows one tour invader through the Thain Family Forest, from the canopy trees overhead down to the soil underfoot, and shows who it harms, who it helps, and who depends on whom.',
            [['Tap any circle', 'to read a short quote, with its source, explaining that link.'],
             ['Arrow styles', 'mean different things: solid pink harms, dashed gold helps, dotted green are partners.'],
             ['“Also in”', 'jumps to another invader’s web that shares the same species, so you can see how the problems connect.'],
             ['Find it', 'on any tour species page (the dark green “Forest layers” card) or in the top menu on a computer.']],
            [['Open forest layers', '#/layers']]),

          part('quest', 'quest', 'Garden Escape Quest',
            'Your scavenger-hunt log. It lists the ' + tourCount + ' invaders on the walk and which ones you have found.',
            [['“High risk”', 'stops are the species NYBG names as its highest-risk invaders, placed where people most often record them growing wild in the Garden.'],
             ['“Living collection”', 'stops are invasive plants NYBG still grows in its collections, placed at the plant’s spot on NYBG’s Plant Tracker.'],
             ['Mark finds', 'here, on the map, or by ticking 3 features on a stop’s spot-it checklist.'],
             ['Share sightings', 'with scientists through NYBG’s iNaturalist project (link on the Quest page).']],
            [['Open the Quest', '#/quest']]),

          part('hub', 'hub', 'At home',
            'Many invaders arrived as garden plants and are still sold today. This page explains why your own choices matter and pairs popular invasive ornamentals with native plants that look similar.',
            [['Native swaps', 'from the walk’s final stop, with photos.'],
             ['More alternatives', 'from Cornell University’s list for New York gardens.'],
             ['Nursery search', 'by ZIP code (a placeholder for now).']],
            [['Plant natives at home', '#/hub']]),

          part('tips', 'star', 'Tips',
            null,
            [['Read aloud:', 'the ▶ button on a stop reads the page to you; Home has a switch to start it automatically when you arrive.'],
             ['Works offline:', 'once loaded, the guide keeps working without a signal (iNaturalist photos need a connection).'],
             ['Your progress', 'stays in this browser; nothing is sent anywhere.'],
             ['Lost?', 'Home is always one tap away, and this guide is under “Guide” / “How to use”.']],
            [['Back to Home', '#/']]))));

      function jump(section) {
        var el = section ? root.querySelector('#gd-' + section) : null;
        var sc = root.querySelector('.gd-scroll');
        if (el) { el.scrollIntoView({ block: 'start' }); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
        else if (sc) sc.scrollTop = 0;
      }
      setTimeout(function () { jump(params.section); }, 0);
      root.nybgUpdate = function (p) { jump(p.section); return true; };
      root.nybgTitle = function () { return 'How to use this guide'; };
      return root;
    }
  };
})();
