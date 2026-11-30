/* monthCal: "When to look", a 12-month strip on every species page that has month data.
     filled months   in flower in New York State (plants) / most reported (pests, diseases), from
                     research-grade iNaturalist observations (build/inat.json, fetch_inat.py)
     dotted months   months the ID notes name (the checklist "seasons" in the sources)
   The current month is outlined, and a line under the strip says what that means right now. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store;

  function ranges(ms) {
    var out = [], a = null, b = null;
    ms.slice().sort(function (x, y) { return x - y; }).forEach(function (m) {
      if (a === null) { a = b = m; return; }
      if (m === b + 1) { b = m; return; }
      out.push([a, b]); a = b = m;
    });
    if (a !== null) out.push([a, b]);
    return out.map(function (r) { return r[0] === r[1] ? NYBG.monthName(r[0]) : NYBG.monthName(r[0]) + '–' + NYBG.monthName(r[1]); }).join(', ');
  }

  NYBG.components.monthCal = function (sp) {
    var cal = S.calendar(sp);
    var im = cal.inat;
    if (!im && !cal.noted.length) return null;
    var now = new Date().getMonth() + 1;
    var main = im ? im.months : cal.noted;
    var plant = sp.kind === 'plant';
    var flowering = im && im.basis === 'flowering';
    var what = flowering ? 'In flower' : plant ? 'Most often seen' : 'Most often reported';
    var nowText;
    if (main.indexOf(now) >= 0) nowText = 'Now (' + NYBG.monthName(now) + '): a good month to spot it' + (flowering ? ', it should be in flower.' : '.');
    else nowText = 'Now (' + NYBG.monthName(now) + '): ' + (flowering ? 'usually not in flower' : 'seen less often') + '. Best: ' + ranges(main) + '.';
    if (main.indexOf(now) < 0 && cal.noted.indexOf(now) >= 0) nowText += ' The spot-it checklist has a note for this month.';

    var strip = h('ol', { class: 'cal-strip', 'aria-hidden': 'true' },
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) {
        var cls = 'cal-m' + (main.indexOf(m) >= 0 ? ' on' : '') + (im && cal.noted.indexOf(m) >= 0 ? ' noted' : '') + (m === now ? ' now' : '');
        return h('li', { class: cls }, h('span', { class: 'cal-bar' }), h('span', { class: 'cal-l' }, NYBG.monthName(m).slice(0, 1)));
      }));

    var sourceText = im
      ? 'iNaturalist, research-grade observations in New York State' + (flowering ? ' marked “flowering”' : '') + ' (' + im.n + ')'
      : 'the spot-it checklist sources';
    return h('section', { class: 'cal', 'aria-label': 'When to look' },
      h('div', { class: 'cal-head' },
        h('h3', { class: 'h3', 'data-read': '' }, 'When to look'),
        h('span', { class: 'cal-key' }, h('span', { class: 'cal-sw', 'aria-hidden': 'true' }), what)),
      h('p', { class: 'cal-summary', 'data-read': '' }, what + ': ' + ranges(main) + '.'),
      strip,
      h('p', { class: 'cal-now', 'data-read': '' }, nowText),
      im && cal.noted.length ? h('p', { class: 'cal-note' }, h('span', { class: 'cal-dot', 'aria-hidden': 'true' }), 'Dots: months with an ID note in the checklist above.') : null,
      NYBG.components.sourceLine(sourceText));
  };
})();
