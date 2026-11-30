/* intro: the welcome pop-up. Shown once, on a visitor's first visit (remembered by js/state.js), and
   again whenever someone presses a "What is this?" button (NYBG.components.intro.open()).
   Text: guide-build-kit/content/landing.json "intro". Two ways out: the user guide (#/guide) or the map. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store;
  var openEl = null;

  function close(go) {
    if (!openEl) return;
    var el = openEl, back = el.nybgReturn;
    openEl = null;
    el.remove();
    document.removeEventListener('keydown', onKey, true);
    document.getElementById('app').removeAttribute('inert');
    NYBG.state.setIntroSeen();
    if (go) NYBG.router.go(go);
    else if (back && back.isConnected) back.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab' && openEl) { // keep focus inside the dialog
      var f = openEl.querySelectorAll('a, button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function open() {
    if (openEl) return;
    var intro = S.landing().intro;
    if (!intro) return;
    var startBtn = h('button', { type: 'button', class: 'intro-go' }, 'Start exploring', NYBG.icon('arrowRight', 18));
    var dlg = h('div', { class: 'intro-backdrop', onClick: function (e) { if (e.target === dlg) close(); } },
      h('div', { class: 'intro', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'intro-h', 'aria-describedby': 'intro-p' },
        h('button', { type: 'button', class: 'intro-x', 'aria-label': 'Close', onClick: function () { close(); } }, NYBG.icon('close', 20)),
        h('div', { class: 'intro-ic', 'aria-hidden': 'true' }, NYBG.icon('seedling', 30)),
        h('h2', { class: 'intro-title', id: 'intro-h' }, intro.title),
        h('p', { class: 'intro-text', id: 'intro-p' }, intro.text),
        h('ul', { class: 'intro-steps' },
          h('li', null, NYBG.icon('map', 20), h('span', null, h('b', null, 'Walk the map'), ' to ' + S.stops().length + ' stops and find ' + S.speciesStops().length + ' invaders')),
          h('li', null, NYBG.icon('species', 20), h('span', null, h('b', null, 'Look up'), ' any of the ' + S.count() + ' species on NYBG’s list')),
          h('li', null, NYBG.icon('hub', 20), h('span', null, h('b', null, 'Plant natives'), ' at home instead'))),
        h('div', { class: 'intro-acts' },
          startBtn,
          h('button', { type: 'button', class: 'intro-guide', onClick: function () { close('#/guide'); } }, 'How to use this guide')),
        intro.credit ? h('p', { class: 'intro-credit' }, intro.credit) : null));
    startBtn.addEventListener('click', function () { close(); });
    dlg.nybgReturn = document.activeElement;
    openEl = dlg;
    document.body.appendChild(dlg);
    document.getElementById('app').setAttribute('inert', '');
    document.addEventListener('keydown', onKey, true);
    startBtn.focus({ preventScroll: true });
  }

  NYBG.components.intro = {
    open: open,
    /* First visit only, and never over a deep link's first paint on the guide itself. */
    maybeOpen: function () {
      if (NYBG.state.introSeen()) return;
      if (/^#\/guide/.test(location.hash)) { NYBG.state.setIntroSeen(); return; }
      setTimeout(open, 350);
    }
  };
})();
