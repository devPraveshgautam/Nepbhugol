/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol data: loading, flags, look-alike groups, distractor picking */
(function (NB) {
  'use strict';
  const cache = {};
  const fetchJSON = u => cache[u] || (cache[u] = fetch(u).then(r => { if (!r.ok) throw new Error('Failed to load ' + u); return r.json(); }).catch(e => { delete cache[u]; throw e; }));
  NB.CONTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];
  NB.C = []; NB.byA = {}; NB.byG = {};

  const SRC = { countries: 'data/countries.json', flags: 'data/flags.json', outlines: 'data/outlines.json', views: 'data/views.json', topo50: 'data/world-50m.json', topo110: 'data/world-110m.json' };
  NB.ensure = async function (...keys) {
    const need = keys.filter(k => k !== 'geo'); if (keys.includes('geo')) need.push('topo50', 'topo110', 'views');
    if (!NB.C.length) {
      const list = await fetchJSON(SRC.countries);
      NB.C = list; list.forEach(c => { NB.byA[c.a] = c; NB.byG[c.g] = c; c.id = c.a; });
      NB.byI = {}; list.forEach(c => { NB.byI[c.i] = c; });
    }
    for (const k of need) {
      if (k === 'countries' || NB[k]) continue;
      NB[k] = await fetchJSON(SRC[k]);
    }
    if (keys.includes('geo') && !NB.feats) {
      if (!window.d3 || !window.topojson) throw new Error('Map libraries failed to load.');
      NB.feats = topojson.feature(NB.topo50, NB.topo50.objects.countries).features;
      NB.feats.forEach(f => { const c = NB.byI[f.id || f.properties.name]; f.a = c ? c.a : null; if (c) c.feat = f; });
    }
  };

  /* flags are stored as SVG text; render through <img> data URIs so ids never clash between flags */
  const uri = {};
  NB.flagURL = a2 => uri[a2] || (uri[a2] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(NB.flags[a2]));
  NB.flagImg = (a2, cls, alt) => `<img class="flag ${cls || ''}" src="${NB.flagURL(a2)}" alt="${NB.esc(alt == null ? '' : alt)}" decoding="async">`;

  NB.fact = c => `<b>${NB.esc(c.n)}</b> · capital ${NB.esc(c.k)} · ${NB.esc(c.s || c.c)}`;
  NB.areaTxt = r => r ? NB.fmt(r) + ' km²' : '—';

  /* flags that people confuse; wrong options are drawn from these first */
  const SIM = ['nl lu ru sk si hr cz fr py rs', 'id mc pl sg', 'ro td ad md', 'ie ci it hu mx bg', 'au nz fj tv', 'se no dk fi is', 'eg sy iq ye sd ly ps jo kw ae',
    'et gh sn ml gn cm bo', 'us lr my cu pr', 've co ec', 'cr th', 'at lv pe lb', 'de be lt', 'bd jp pw la', 'dz mr pk tr tn mv', 'vn cn ma', 'ke mw zw', 'bb ag lc dm gd kn vc',
    'ao mz zw', 'tz ug za', 'sk si ru', 'ni hn sv gt', 'ar uy gr il fi', 'bs mu gy', 'ee ci lt', 'cl cu ph', 'tj uz tm', 'gq bi sz', 'am bj ml', 'ng ni', 'ba kz ua sk', 'mk bd np'].map(s => s.split(' '));
  const SIMMAP = {}; SIM.forEach(g => g.forEach(a => { (SIMMAP[a] = SIMMAP[a] || new Set()); g.forEach(b => { if (b !== a) SIMMAP[a].add(b); }); }));

  const hav = (a, b) => { const R = Math.PI / 180, [la1, lo1] = a, [la2, lo2] = b; const x = Math.sin((la2 - la1) * R / 2) ** 2 + Math.cos(la1 * R) * Math.cos(la2 * R) * Math.sin((lo2 - lo1) * R / 2) ** 2; return 2 * Math.asin(Math.sqrt(x)) * 6371; };
  NB.dist = (a, b) => hav(a.y, b.y);

  /* pick n wrong answers. mode: flag | region | area | near | any */
  NB.distract = function (t, pool, n, mode, rng) {
    rng = rng || Math.random;
    let cand = pool.filter(c => c !== t && c.a !== t.a);
    if (cand.length < n + 1) cand = NB.C.filter(c => c.a !== t.a);
    const sh = a => NB.shuffle(a, rng);
    let tiers = [];
    if (mode === 'flag') {
      const sim = SIMMAP[t.a] || new Set();
      tiers = [sh(cand.filter(c => sim.has(c.a))), sh(cand.filter(c => c.s === t.s)), sh(cand.filter(c => c.c === t.c)), sh(cand)];
    } else if (mode === 'near') {
      const near = cand.slice().sort((x, y) => NB.dist(t, x) - NB.dist(t, y)).slice(0, 14);
      tiers = [sh(near.slice(0, 10)), sh(cand)];
    } else if (mode === 'area') {
      const la = Math.log(Math.max(t.r, 1));
      const byArea = cand.slice().sort((x, y) => Math.abs(Math.log(Math.max(x.r, 1)) - la) - Math.abs(Math.log(Math.max(y.r, 1)) - la));
      tiers = [sh(byArea.filter(c => c.c === t.c).slice(0, 12)), sh(byArea.slice(0, 14)), sh(cand)];
    } else if (mode === 'region') {
      tiers = [sh(cand.filter(c => c.s === t.s)), sh(cand.filter(c => c.c === t.c)), sh(cand)];
    } else tiers = [sh(cand)];
    const out = [], seen = new Set([t.a]);
    for (const tier of tiers) for (const c of tier) { if (out.length >= n) break; if (!seen.has(c.a)) { seen.add(c.a); out.push(c); } }
    return out;
  };

  /* weighted draw without replacement; countries you miss show up more often */
  NB.sample = function (pool, n, rng, smart) {
    rng = rng || Math.random;
    const keyed = pool.map(c => {
      let w = 1;
      if (smart) { const m = NB.S.masteryOf(c.a); w = m.state === 'new' ? 2.2 : (1 + 4 * (1 - m.acc) + (m.state === 'known' ? -0.6 : 0)); w = Math.max(w, 0.25); }
      return { c, k: Math.pow(rng(), 1 / w) };
    });
    keyed.sort((a, b) => b.k - a.k);
    return keyed.slice(0, n).map(x => x.c);
  };
})(window.NB);
