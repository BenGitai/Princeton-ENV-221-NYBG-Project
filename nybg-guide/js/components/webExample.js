/* webExample: "See an example: Garlic mustard", a drop-down under "Why it matters" on Home.
   It opens the garlic mustard forest-layers web (build/webs.json, from garlic-mustard-cascade.html):
   how one invader ripples through the Thain Family Forest, from the canopy to the soil. Tapping a species
   in the web shows its word-for-word quote and source beside it. The web is only built when first opened. */
(function () {
  'use strict';
  var NYBG = window.NYBG, h = NYBG.h, S = NYBG.store, C = NYBG.components;
  var ID = 'alliaria-petiolata';

  function legend() {
    function sw(style) { return h('span', { class: 'legend-swatch', style: style }); }
    return h('ul', { class: 'legend ex-legend', 'aria-label': 'How to read the web' },
      h('li', null, sw('height: 3px; background: var(--edge-harm)'), 'Harms'),
      h('li', null, sw('border-top: 3px dashed var(--edge-help)'), 'Helps'),
      h('li', null, sw('border-top: 3px dotted var(--edge-mutual)'), 'Partners'));
  }

  NYBG.components.webExample = function (open) {
    var web = S.web(ID), sp = S.species(ID);
    if (!web || !sp) return null;
    var stage = h('div', { class: 'ex-stage', role: 'group', 'aria-label': 'Forest layers web for garlic mustard' });
    var card = h('div', { class: 'ex-card', 'aria-live': 'polite' });
    var built = false, view = null, ro = null;

    function select(i) {
      var n = web.nodes[i];
      view.select(i);
      card.textContent = '';
      card.appendChild(h('span', { class: 'ex-step' }, n.step || (n.group === 'invader' ? 'The invader' : '')));
      card.appendChild(h('h3', { class: 'ex-name' }, n.name));
      if (n.group === 'invader') {   // the invader itself: no quote, just how to use the web
        card.appendChild(h('p', { class: 'ex-hint' }, 'Tap any species in the web to see how it is linked to garlic mustard.'));
        return;
      }
      card.appendChild(h('p', { class: 'ex-quote' }, '“' + n.quote + '”'));
      card.appendChild(C.sourceLine(n.source));
    }
    function fit() {
      if (!view) return;
      var w = stage.parentNode.clientWidth;
      var s = Math.max(0.55, Math.min(1, w / 390));
      view.el.style.transform = 'scale(' + s + ')';
      stage.style.width = Math.round(390 * s) + 'px';
      stage.style.height = Math.round(560 * s) + 'px';
    }
    function build() {
      if (built) return;
      built = true;
      view = C.webView.create(web, { onPick: select, noLinks: true });
      stage.appendChild(view.el);
      select(0);
      fit();
      ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
      if (ro) ro.observe(el); else window.addEventListener('resize', fit);
    }

    var el = h('details', { class: 'example' },
      h('summary', null,
        h('span', { class: 'ex-sum-pic', 'aria-hidden': 'true' }, S.heroPhoto(sp) ? h('img', { src: S.heroPhoto(sp).src, alt: '' }) : null),
        h('span', { class: 'ex-sum-text' },
          h('span', { class: 'ex-sum-k' }, 'One invader, the whole forest'),
          h('span', { class: 'ex-sum-t' }, 'See an example: Garlic mustard')),
        h('span', { class: 'ex-sum-chev', 'aria-hidden': 'true' }, NYBG.icon('chevDown', 22))),
      h('div', { class: 'ex-body' },
        h('p', { class: 'ex-lede' }, 'How one invader ripples through the Thain Family Forest, from the canopy trees overhead to the soil underfoot. Tap any species to read how it is linked, in the words of the source.'),
        legend(),
        h('div', { class: 'ex-cols' },
          h('div', { class: 'ex-web' }, stage),
          h('div', { class: 'ex-side' }, card,
            h('a', { class: 'ex-link', href: '#/species/' + ID }, 'Read the full garlic mustard page', NYBG.icon('arrowRight', 16))))));
    el.addEventListener('toggle', function () { if (el.open) build(); });
    if (open) { el.open = true; setTimeout(build, 0); }
    el.nybgDestroy = function () { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
    return el;
  };
})();
