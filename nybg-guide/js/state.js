/* Visitor state kept in localStorage: quest progress, checklist ticks, the read-aloud setting.
   Every access is wrapped in try/catch; if storage is blocked the site keeps working from memory. */
(function () {
  'use strict';
  var NYBG = window.NYBG;
  var PREFIX = 'nybg-guide.';
  var memory = {};

  /* Saved values must have the same shape as their default (a plain object for found stops and ticks,
     true/false for settings). Anything else (an old format, a hand edit, another site's data) is ignored. */
  function sameKind(v, fallback) {
    if (fallback !== null && typeof fallback === 'object') return v !== null && typeof v === 'object' && !Array.isArray(v);
    return typeof v === typeof fallback;
  }

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(PREFIX + key);
      if (raw != null) {
        var v = JSON.parse(raw);
        if (sameKind(v, fallback)) return v;
      }
    } catch (e) { /* storage blocked or bad JSON: use memory */ }
    return key in memory && sameKind(memory[key], fallback) ? memory[key] : fallback;
  }

  function write(key, value) {
    memory[key] = value;
    try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* memory only */ }
  }

  NYBG.state = {
    /* Quest: found[stopNumber] = true */
    /* 'quest2': stop numbers changed with the December 2026 tour, so finds from the old tour are not carried over. */
    found: function () { return read('quest2', {}); },
    isFound: function (n) { return !!read('quest2', {})[n]; },
    setFound: function (n, on) {
      var q = read('quest2', {}); if (on) q[n] = true; else delete q[n]; write('quest2', q);
      /* Every view that shows found stops (map pins, home hunt, quest) listens for this. */
      try { window.dispatchEvent(new CustomEvent('nybg:found', { detail: { n: n, on: !!on } })); } catch (e) { /* old browsers */ }
    },

    /* Spot-it checklist ticks: ticks[speciesId][itemIndex] = true */
    ticks: function (id) { var t = read('ticks', {})[id]; return t && typeof t === 'object' ? t : {}; },
    setTick: function (id, i, on) {
      var all = read('ticks', {});
      var mine = all[id] && typeof all[id] === 'object' ? all[id] : {};
      if (on) mine[i] = true; else delete mine[i];
      all[id] = mine;
      write('ticks', all);
    },

    /* The welcome pop-up (js/components/intro.js) shows until it has been closed once. */
    introSeen: function () { return !!read('introSeen', false); },
    setIntroSeen: function () { write('introSeen', true); },

    /* "Read each stop aloud when I arrive": off unless the visitor turns it on */
    autoplay: function () { return read('autoplay', false) === true; },
    setAutoplay: function (on) { write('autoplay', !!on); }
  };
})();
