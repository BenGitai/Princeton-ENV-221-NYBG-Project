/* Home (#/), the landing page. Built to be looked at more than read:
     hero         title, one line, "How to use this guide" and "Why this guide?" (the welcome pop-up)
     The hunt     the live map first, with the progress ring and three steps beside it
     Meet the invaders  "wanted" cards (one per species stop, photo + found stamp), then one card per other key
                  species (landing.json key_species: photo + months to look)
     Why it matters  four short quotes from NYBG pages (guide-build-kit/content/landing.json), each sourced
     Explore      lookup link, tiles (js/config/home.js), "Look for it this month", read-aloud setting
   Found state comes from the Quest (NYBG.state) and repaints on the 'nybg:found' event. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store, C = NYBG.components;

  function monthCard() {
    var month = new Date().getMonth() + 1;
    var pick = S.monthPick(month);
    var kids = [h('div', { class: 'eyebrow' }, 'Look for it this month · ' + NYBG.monthName(month))];
    if (pick) {
      kids.push(h('div', { class: 'month-name' }, S.name(pick.species)));
      kids.push(h('p', { class: 'month-text' }, pick.look));
      kids.push(C.sourceLine(pick.source));
      kids.push(h('a', { class: 'month-link', href: pick.stop ? '#/stop/' + pick.stop.n : '#/species/' + pick.species.id },
        pick.stop ? 'See stop ' + pick.stop.n : 'See its page'));
    } else {
      kids.push(C.placeholder('No seasonal notes for ' + NYBG.monthName(month) + ' in our sources yet. Add "seasons" to a species in guide-build-kit/content/id-checklists.json.'));
    }
    return h('div', { class: 'month' }, kids);
  }

  function setting() {
    var sw = h('button', { id: 'autoplay', type: 'button', class: 'switch', 'aria-pressed': NYBG.state.autoplay() ? 'true' : 'false',
      'aria-describedby': 'autoplay-sub' }, h('span'));
    sw.addEventListener('click', function () {
      var on = sw.getAttribute('aria-pressed') !== 'true';
      sw.setAttribute('aria-pressed', on ? 'true' : 'false');
      NYBG.state.setAutoplay(on);
    });
    return h('div', { class: 'setting' },
      h('div', { class: 'setting-text' },
        h('label', { for: 'autoplay' }, NYBG.icon('volume', 18), 'Read each stop aloud when I arrive'),
        h('span', { class: 'setting-sub', id: 'autoplay-sub' }, NYBG.speech && NYBG.speech.supported
          ? '' : 'Read-aloud is not supported in this browser')),
      sw);
  }

  /* Progress ring: an SVG circle that fills as stops are found. */
  function ring() {
    var R = 26, L = 2 * Math.PI * R;
    var arc = NYBG.s('circle', { class: 'ring-arc', cx: 32, cy: 32, r: R, 'stroke-dasharray': L.toFixed(1), 'stroke-dashoffset': L.toFixed(1) });
    var num = h('span', { class: 'ring-num' });
    var el = h('div', { class: 'ring' },
      NYBG.s('svg', { viewBox: '0 0 64 64', width: 64, height: 64, 'aria-hidden': 'true', focusable: 'false' },
        NYBG.s('circle', { class: 'ring-bg', cx: 32, cy: 32, r: R }), arc),
      num);
    return {
      el: el,
      set: function (n, total) {
        arc.setAttribute('stroke-dashoffset', (L * (1 - n / (total || 1))).toFixed(1));
        num.textContent = n + '/' + total;
      }
    };
  }

  /* "High risk" stops grow wild in the Garden; "Living collection" stops are planted (Plant Tracker). */
  function huntLede() {
    var st = S.speciesStops(), risk = st.filter(function (s) { return s.high_risk; }).length;
    var living = st.filter(function (s) { var t = S.stopTag(s); return t && t.cls === 'living'; }).length;
    var parts = [];
    if (risk) parts.push(risk + ' are NYBG’s highest-risk invaders, growing wild in the Garden');
    if (living) parts.push(living + ' are invasive plants NYBG still grows in its living collection');
    return 'Every card is a numbered stop on the walk. ' + (parts.length ? 'Of the ' + st.length + ', ' + parts.join('; ') + '.' : '');
  }

  /* One "wanted" card per species stop. */
  function wanted(item) {
    var st = item.stop;
    var stamp = h('span', { class: 'wanted-stamp', 'aria-hidden': 'true' }, NYBG.icon('check', 14), 'Found');
    var a = h('a', { class: 'wanted', href: '#/map/' + st.n },
      h('span', { class: 'wanted-pic' },
        item.photo ? h('img', { src: item.photo.src, alt: '', loading: 'lazy' }) : h('span', { class: 'wanted-nopic' }, NYBG.icon('photo', 28)),
        h('span', { class: 'wanted-num', 'aria-hidden': 'true' }, String(st.n)),
        stamp),
      h('span', { class: 'wanted-name' }, item.name),
      h('span', { class: 'wanted-place' }, st.place),
      (function () { var t = S.stopTag(st); return t ? h('span', { class: 'stop-tag is-' + t.cls }, t.label) : null; })(),
      h('span', { class: 'sr-only wanted-sr' }));
    a.nybgPaint = function () {
      var f = NYBG.state.isFound(st.n);
      a.classList.toggle('is-found', f);
      a.querySelector('.wanted-sr').textContent = f ? ' (found)' : ' (not found yet)';
    };
    return a;
  }

  /* A key species that is not a tour stop (landing.json key_species): same card, no stop number,
     opens the species page and shows a 12-month strip of when to look. */
  function wantedExtra(it) {
    var now = new Date().getMonth() + 1;
    var label = it.months.length ? 'Look in ' + it.months.map(NYBG.monthName).join(', ') : '';
    return h('a', { class: 'wanted is-extra', href: '#/species/' + it.species.id },
      h('span', { class: 'wanted-pic' },
        it.photo ? h('img', { src: it.photo.src, alt: '', loading: 'lazy' }) : h('span', { class: 'wanted-nopic' }, NYBG.icon('photo', 28)),
        it.months.indexOf(now) >= 0 ? h('span', { class: 'wanted-now' }, 'Look now') : null),
      h('span', { class: 'wanted-name' }, it.name),
      h('span', { class: 'wanted-place wanted-sci' }, it.species.scientific_name),
      it.months.length ? h('span', { class: 'wanted-months', title: label },
        h('span', { class: 'sr-only' }, label),
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) {
          return h('span', { class: 'wanted-m' + (it.months.indexOf(m) >= 0 ? ' on' : '') + (m === now ? ' now' : ''), 'aria-hidden': 'true' },
            NYBG.monthName(m).charAt(0));
        })) : null);
  }

  /* Section heading with a small numbered eyebrow (Martian Mono), as in the brand guide's web layouts. */
  function secHead(num, id, title, right) {
    return h('div', { class: 'sec-head' },
      h('span', { class: 'sec-num', 'aria-hidden': 'true' }, num),
      h('div', { class: 'head-row' }, h('h2', { class: 'h2', id: id }, title), right || null));
  }

  function why(openExample) {
    var L = S.landing(), items = L.why || [];
    if (!items.length) return null;
    return h('section', { class: 'why', 'aria-labelledby': 'why-h' }, h('div', { class: 'wrap pad why-in' },
      secHead('02', 'why-h', 'Why it matters'),
      h('p', { class: 'sec-lede' }, 'Invasive plants escape gardens and crowd out the native forest. The story in four steps, in NYBG’s own words:'),
      h('ol', { class: 'why-list' }, items.map(function (w, i) {
        return h('li', { class: 'why-card' },
          h('span', { class: 'why-top' },
            h('span', { class: 'why-ic', 'aria-hidden': 'true' }, NYBG.icon(w.icon || 'tree', 26)),
            h('span', { class: 'why-step', 'aria-hidden': 'true' }, String(i + 1))),
          h('span', { class: 'why-label' }, w.label),
          h('blockquote', { class: 'why-text' }, '“' + w.text + '”'),
          w.url ? h('a', { class: 'source', href: w.url, target: '_blank', rel: 'noopener' }, 'Source: ' + w.source, h('span', { class: 'sr-only' }, ' (opens in a new tab)'))
            : C.sourceLine(w.source));
      })),
      C.webExample(openExample),
      L.more ? h('a', { class: 'why-more', href: L.more.url, target: '_blank', rel: 'noopener' },
        L.more.label, NYBG.icon('external', 16), h('span', { class: 'sr-only' }, ' (opens in a new tab)')) : null));
  }

  NYBG.screens.home = {
    render: function (params) {
      params = params || {};
      var cfg = NYBG.config.home;
      var hunt = S.hunt(), total = hunt.length;
      var pr = ring();
      var cards = hunt.map(wanted);
      var onTour = hunt.map(function (i) { return i.species && i.species.id; });
      var extras = S.keySpecies().filter(function (it) { return onTour.indexOf(it.species.id) < 0; }).map(wantedExtra);
      var huntMsg = h('p', { class: 'hunt-msg', 'aria-live': 'polite' });
      var startBtn = h('a', { class: 'cta', href: '#/map' }, h('span'), NYBG.icon('arrowRight', 18));

      function paint() {
        var n = S.foundCount();
        pr.set(n, total);
        cards.forEach(function (c) { c.nybgPaint(); });
        huntMsg.textContent = n >= total ? 'You found them all!' : n ? (total - n) + ' still hiding' : 'Tap a card or a pin to start';
        var nx = S.nextToFind(0);
        startBtn.setAttribute('href', n && nx ? '#/map/' + nx.n : '#/map');
        startBtn.firstChild.textContent = n >= total ? 'See the map' : n ? 'Keep hunting' : 'Start the hunt';
      }

      var liveMap = C.mapView.create({ zoom: false, credit: false, onPick: function (n) { NYBG.router.go('#/map/' + n); } });

      /* Hero photo dots: the invaders on the walk, as round "punch card" photos. */
      var dots = h('div', { class: 'hero-dots', 'aria-hidden': 'true' }, hunt.filter(function (i) { return i.photo; }).slice(0, 8).map(function (i, k) {
        return h('span', { class: 'hero-dot d' + k }, h('img', { src: i.photo.src, alt: '' }), h('span', { class: 'hero-dot-n' }, String(i.stop.n)));
      }));

      var whySec = why(!!params.example);
      var root = h('div', { class: 'scr' }, h('div', { class: 'scroll' },
        h('header', { class: 'home-hero' },
          h('div', { class: 'wrap home-hero-in' },
            h('div', { class: 'home-hero-text' },
              h('span', { class: 'eyebrow' }, 'New York Botanical Garden · Invasive species guide'),
              h('h1', { class: 'home-title' }, 'Garden Escapes'),
              h('p', { class: 'home-lede' }, 'Find ' + total + ' invasive species in the New York Botanical Garden, from NYBG’s highest-risk invaders to the ones still grown in its collections, and learn what to plant instead.'),
              h('div', { class: 'home-ctas' },
                h('a', { class: 'cta', href: '#/map' }, 'Start the hunt', NYBG.icon('arrowRight', 18)),
                h('a', { class: 'ghost', href: '#/guide' }, NYBG.icon('help', 18), 'How to use this guide'),
                h('button', { type: 'button', class: 'ghost', onClick: function () { C.intro.open(); } }, 'Why this guide?')),
              setting()),
            dots)),
        h('div', { class: 'wrap' },
          /* 01 The map comes first: the walk, its pins, and how to play, side by side when wide. */
          h('section', { class: 'pad home-map', 'aria-labelledby': 'map-h' },
            secHead('01', 'map-h', 'The map', h('a', { class: 'head-link', href: '#/map' }, 'Open the full map', NYBG.icon('arrowRight', 16))),
            h('div', { class: 'home-map-grid' },
              h('div', { class: 'home-map-col' },
                h('div', { class: 'hunt-map', style: { 'aspect-ratio': String(S.mapRatio()) } },
                  liveMap.el),
                h('div', { class: 'hunt-credit' }, C.mapView.credit())),
              h('aside', { class: 'home-play' },
                h('div', { class: 'home-play-top' },
                  pr.el,
                  h('div', { class: 'hunt-head-text' },
                    h('h3', { class: 'play-title', id: 'hunt-h' }, 'The hunt'),
                    huntMsg)),
                h('ol', { class: 'play-steps' },
                  h('li', null, h('b', null, 'Tap a pink pin'), ' on the map to see which invader hides there.'),
                  h('li', null, h('b', null, 'Open the stop'), ' to learn how to recognize it and why it matters.'),
                  h('li', null, h('b', null, 'Mark it found'), ' and see how many are left.')),
                h('div', { class: 'home-play-acts' }, startBtn,
                  h('a', { class: 'ghost on-light', href: '#/quest' }, 'My finds')),
                h('span', { class: 'head-hint' }, S.stops().length + ' stops · ' + cfg.walkTime))))),
        /* 02 Why it matters (full-width color band), with the garlic mustard example. */
        whySec,
        h('div', { class: 'wrap' },
          /* 03 The invaders on the walk. */
          h('section', { class: 'pad hunt', 'aria-labelledby': 'inv-h' },
            secHead('03', 'inv-h', 'Meet the invaders',
              h('a', { class: 'head-link', href: '#/lookup' }, 'All ' + S.count() + ' species', NYBG.icon('arrowRight', 16))),
            h('p', { class: 'sec-lede' }, huntLede()),
            h('ul', { class: 'wanted-list', 'aria-label': 'Invaders to find' }, cards.concat(extras).map(function (c) { return h('li', null, c); }))),
          /* 04 Explore */
          h('section', { class: 'pad explore', 'aria-labelledby': 'exp-h' },
            secHead('04', 'exp-h', 'Explore'),
            h('nav', { class: 'tiles', 'aria-label': 'Explore' }, cfg.tiles.map(C.card.tile))),
          h('section', { class: 'pad lower' }, monthCard()))));

      paint();
      function onFound() { paint(); }
      window.addEventListener('nybg:found', onFound);
      root.nybgDestroy = function () {
        window.removeEventListener('nybg:found', onFound);
        var ex = root.querySelector('.example'); if (ex && ex.nybgDestroy) ex.nybgDestroy();
      };
      /* #/layers (old links) lands here with the example open: scroll to it. */
      if (params.example) setTimeout(function () { var ex = root.querySelector('.example'); if (ex) ex.scrollIntoView({ block: 'start' }); }, 50);
      root.nybgTitle = function () { return ''; };
      return root;
    }
  };
})();
