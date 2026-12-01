/* Home tiles (UI labels only). color is a CSS variable name from css/tokens.css. */
window.NYBG = window.NYBG || {};
NYBG.config = NYBG.config || {};
NYBG.config.home = {
  tiles: [
    { href: '#/map', title: 'Map & stops', sub: 'The walk, stop by stop', color: '--ink', icon: 'map', tone: 'forget-me-not' },
    { href: '#/lookup', title: 'Species lookup', sub: 'Every species on NYBG’s list', color: '--ink', icon: 'search', tone: 'peony' },
    { href: '#/hub', title: 'Plant at home', sub: 'Native plants to grow instead', color: '--ink', icon: 'house', tone: 'helleborus' },
    { href: '#/guide', title: 'How to use', sub: 'What each page shows', color: '--ink', icon: 'help', tone: 'tulip-poplar' }
  ],
  /* Walk time: not measured yet, so it stays a visible placeholder. */
  walkTime: '[~75 min]'
};
