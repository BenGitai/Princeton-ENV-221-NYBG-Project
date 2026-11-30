/* nativeGrid: "Plant these instead", the sourced native alternatives in a 2-column grid. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, C = NYBG.components;

  /* Cornell IPM alternatives (natives only): a compact list with photos when iNaturalist had one. */
  NYBG.components.cornellNatives = function (c, withHeading) {
    var where = { ny: 'Native to New York', us: 'Native to the U.S.' };
    return h('div', { class: 'cornell' },
      withHeading ? h('h3', { class: 'h3', 'data-read': '' }, 'Plant these instead') : h('h4', { class: 'cornell-h', 'data-read': '' }, 'More native options'),
      h('ul', { class: 'cornell-list' }, c.items.map(function (a) {
        var img = a.photo ? h('img', { src: a.photo.square || a.photo.src, alt: '', loading: 'lazy',
          onError: function () { this.replaceWith(h('span', { class: 'cornell-noimg' }, NYBG.icon('seedling', 20))); } })
          : h('span', { class: 'cornell-noimg' }, NYBG.icon('seedling', 20));
        return h('li', { class: 'cornell-item' }, img,
          h('span', { class: 'cornell-text' },
            h('span', { class: 'native-name', 'data-read': '' }, a.name),
            h('span', { class: 'native-sci', 'data-read': '' }, a.sci),
            h('span', { class: 'cornell-meta' }, where[a.native] + (a.note ? ' · ' + a.note : ''))));
      })),
      h('span', { class: 'source on-natives' }, 'Source: ', h('a', { href: c.url, target: '_blank', rel: 'noopener' }, c.source),
        ', alternatives to ' + c.label + '. Only plants Cornell marks as native are shown; any on NYBG’s invasive list are left out.'),
      (function () {
        var cr = c.items.filter(function (a) { return a.photo; }).map(function (a) { return h('li', null, a.name + ': ' + a.photo.credit); });
        return cr.length ? h('details', { class: 'source on-natives credits-fold' }, h('summary', null, 'Photo credits'), h('ul', { class: 'credits' }, cr)) : null;
      })());
  };

  NYBG.components.nativeGrid = function (alts, extra) {
    return h('section', { class: 'natives', 'aria-label': 'Plant these instead' },
      h('h3', { class: 'h3', 'data-read': '' }, 'Plant these instead'),
      alts.text ? h('p', { class: 'natives-text', 'data-read': '' }, alts.text) : null,
      alts.items.length ? h('ul', { class: 'natives-grid' }, alts.items.map(function (a) {
        return h('li', { class: 'native' },
          a.img ? h('img', { src: a.img, alt: a.name, loading: 'lazy' }) : null,
          h('span', { class: 'native-name', 'data-read': '' }, a.name),
          a.sci ? h('span', { class: 'native-sci', 'data-read': '' }, a.sci) : null);
      })) : null,
      C.sourceLine(alts.source, 'on-natives'),
      (function () {
        var credits = alts.items.filter(function (a) { return a.img && a.credit; })
          .map(function (a) { return h('li', null, a.name + ': ' + a.credit); });
        return credits.length ? h('ul', { class: 'source on-natives credits' }, credits) : null;
      })(),
      extra ? C.cornellNatives(extra, false) : null);
  };
})();
