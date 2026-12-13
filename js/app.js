/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol bootstrap */
(function (NB) {
  'use strict';
  const btn = NB.$('#menuBtn'), nav = NB.$('#nav');
  btn.addEventListener('click', () => { const open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  NB.updatePill();
  NB.render();
  NB.initAds();
})(window.NB);
