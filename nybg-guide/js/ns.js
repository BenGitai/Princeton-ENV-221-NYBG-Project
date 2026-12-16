/* Namespace and small DOM helpers shared by every script.
   Classic scripts only (the site must run from file://), so everything hangs off window.NYBG. */
(function () {
  'use strict';
  var NYBG = (window.NYBG = window.NYBG || {});
  NYBG.components = NYBG.components || {};
  NYBG.screens = NYBG.screens || {};
  NYBG.config = NYBG.config || {};

  var SVGNS = 'http://www.w3.org/2000/svg';

  function append(el, kids) {
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k == null || k === false) continue;
      if (Array.isArray(k)) append(el, k);
      else if (typeof k === 'string' || typeof k === 'number') el.appendChild(document.createTextNode(String(k)));
      else el.appendChild(k);
    }
  }

  /* Links and image sources come from content files that people edit by hand. Only web, mail and phone
     links and paths inside the site are allowed, so a mistyped or planted "javascript:" link never runs. */
  var URL_ATTR = /^(href|src|xlink:href|action|formaction|poster)$/i;
  function safeUrl(v) {
    var s = String(v);
    var m = /^([a-z][a-z0-9+.\-]*):/i.exec(s.replace(/[\u0000- \u007f-\u009f]/g, ''));
    if (!m || /^(https?|mailto|tel)$/i.test(m[1])) return s;
    if (window.console) console.warn('Garden Escapes blocked an unsafe link: ' + s.slice(0, 80));
    return null;
  }
  NYBG.safeUrl = safeUrl;

  /* A photo that no longer loads (deleted on iNaturalist, or offline) is hidden instead of showing a
     broken-image icon. Components that offer their own fallback still get the error event. */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') t.style.visibility = 'hidden';
  }, true);

  function setAttrs(el, attrs, isSvg) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (key) {
      var v = attrs[key];
      if (v == null || v === false) return;
      if (URL_ATTR.test(key)) { v = safeUrl(v); if (v == null) return; }
      if (/^on/i.test(key) && typeof v !== 'function') return; // event handlers only as functions, never as text
      if (key === 'class') el.setAttribute('class', v);
      else if (key === 'text') el.textContent = v;
      else if (key === 'style' && typeof v === 'object') Object.keys(v).forEach(function (p) { el.style.setProperty(p, v[p]); });
      else if (key.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(key.slice(2).toLowerCase(), v);
      else if (key === 'ref' && typeof v === 'function') v(el);
      else if (!isSvg && (key === 'value' || key === 'checked' || key === 'disabled' || key === 'hidden')) el[key] = v;
      else el.setAttribute(key, v === true ? '' : v);
    });
  }

  /* h('div', {class: 'x', onClick: fn}, child, [children], 'text') */
  NYBG.h = function (tag) {
    var attrs = arguments[1];
    var start = 2;
    if (attrs && (typeof attrs !== 'object' || Array.isArray(attrs) || attrs.nodeType)) { attrs = null; start = 1; }
    var el = document.createElement(tag);
    setAttrs(el, attrs, false);
    append(el, Array.prototype.slice.call(arguments, start));
    return el;
  };

  NYBG.s = function (tag) {
    var attrs = arguments[1];
    var start = 2;
    if (attrs && (typeof attrs !== 'object' || Array.isArray(attrs) || attrs.nodeType)) { attrs = null; start = 1; }
    var el = document.createElementNS(SVGNS, tag);
    setAttrs(el, attrs, true);
    append(el, Array.prototype.slice.call(arguments, start));
    return el;
  };

  /* Icon paths (from the mockup). */
  NYBG.ICONS = {
    home: 'M3 11 12 4l9 7M5 10v10h14V10',
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
    species: 'M4 5h11M4 10h7M4 15h5M16 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 18l2.5 2.5',
    layers: 'M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5M2 18l10 5 10-5',
    quest: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    hub: 'M12 21V9M12 13c-4 0-6-2.5-6-6 4 0 6 2.5 6 6zM12 10c3.5 0 5.5-2 5.5-5.5-3.5 0-5.5 2-5.5 5.5z',
    house: 'M3 11 12 4l9 7M5 10v10h14V10M12 20v-6',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    arrowRight: 'M5 12h14M13 6l6 6-6 6',
    chevLeft: 'M15 6l-6 6 6 6',
    chevRight: 'M9 6l6 6-6 6',
    chevUp: 'M6 15l6-6 6 6',
    chevDown: 'M6 9l6 6 6-6',
    close: 'M6 6l12 12M18 6 6 18',
    external: 'M7 17 17 7M9 7h8v8',
    check: 'M5 12l5 5 9-10',
    pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM14.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
    photo: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM11 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 16l-5-5-8 8',
    pause: 'M9 5v14M15 5v14',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    reset: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
    list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    tree: 'M12 22v-6M12 2 5 12h4l-3 4h12l-3-4h4L12 2z',
    invader: 'M12 3c-2 3-6 4-6 9a6 6 0 0 0 12 0c0-5-4-6-6-9zM12 21v-6M9 14l3 2 3-2',
    hands: 'M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v4a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 5 17l-2-4a1.5 1.5 0 0 1 2.6-1.5L7 13',
    seedling: 'M12 21v-9M12 12c0-4-3-7-8-7 0 4 3 7 8 7zM12 14c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    volume: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    herbarium: 'M6 3h12v18H6zM12 17v-7M12 12c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 11c2 0 3.5-1.3 3.5-3.5-2 0-3.5 1.3-3.5 3.5z',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7'
  };

  NYBG.icon = function (name, size, extra) {
    size = size || 20;
    var attrs = { class: 'ic', width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' };
    if (extra) Object.keys(extra).forEach(function (k) { attrs[k] = extra[k]; });
    return NYBG.s('svg', attrs, NYBG.s('path', { d: NYBG.ICONS[name] || name }));
  };

  /* Filled play / stop glyphs (the mockup draws these filled, not stroked). */
  NYBG.glyph = function (kind, size) {
    size = size || 20;
    var d = kind === 'play' ? 'M8 5l12 7-12 7z' : 'M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z';
    return NYBG.s('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
      NYBG.s('path', { d: d, fill: 'currentColor' }));
  };

  NYBG.reducedMotion = function () {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  };

  NYBG.monthName = function (m) {
    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1];
  };
})();
