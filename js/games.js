/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol games: ten game types + icons */
(function (NB) {
  'use strict';
  const { esc, fmt } = NB; const G = NB.games;

  const ICONS = {
    flag: '<path d="M5 21V4"/><path d="M5 5c4-2.5 6 2.5 10 0 2-1.2 4-.8 4-.8v8.6s-2-.4-4 .8c-4 2.5-6-2.5-10 0"/>',
    outline: '<path d="M4 10l3-5 5 1 3-2 4 4-1 5 2 4-5 4-5-2-4 1-3-4z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7.5h14M5 16.5h14"/>',
    continent: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    trivia: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9"/><path d="M12 17h.01"/>',
    capital: '<path d="M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
    click: '<path d="M5 3l14 7.5-6.3 1.9L10.4 19z"/><path d="M13 13l5 5"/>',
    borders: '<path d="M3 6l6-2 4 3 8-1v12l-7 2-5-3-6 1z"/><path d="M9 4v13M13 7v13" stroke-dasharray="2 2.5"/>',
    area: '<path d="M12 4v16M7 20h10M4 8h16"/><path d="M4 8l-2.5 6a3 3 0 0 0 5 0zM20 8l-2.5 6a3 3 0 0 0 5 0z"/>',
    mixed: '<path d="M3 7h4l9 10h5M3 17h4l2.6-2.9M13.4 9.9L16 7h5"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    daily: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 12.8l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z"/>'
  };
  NB.icon = (name, size) => `<svg width="${size || 26}" height="${size || 26}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const mk = (b, ctx) => Object.assign({ kind: 'choice' }, b, { options: NB.shuffle(b.opts, ctx.rng) });
  const names = (arr, f) => arr.map(f || (c => c.n));

  /* 1. flags */
  G.flag = {
    id: 'flag', name: 'Guess the Flag', short: 'Flag', icon: 'flag', tag: 'Visual', needs: ['flags'],
    blurb: 'Spot the right country from four look-alike flags. Pick a continent to learn just that region.',
    make(t, ctx) {
      const d = NB.distract(t, ctx.pool, 3, 'flag', ctx.rng);
      return mk({ code: t.a, media: `<div class="flagwrap">${NB.flagImg(t.a, '', 'Flag to identify')}</div>`, text: '<p class="qtext">Which country does this flag belong to?</p>', opts: [t, ...d].map(c => ({ label: c.n, ok: c === t })), fact: NB.fact(t), rev: { q: 'Flag of ' + t.n, a: t.n } }, ctx);
    }
  };

  /* 2. outline */
  G.outline = {
    id: 'outline', name: 'Guess by Outline', short: 'Outline', icon: 'outline', tag: 'Visual', needs: ['outlines'],
    blurb: 'One country shape appears on screen. Name it from its border alone.',
    eligible: c => !!NB.outlines[c.a] && c.r >= 1000,
    make(t, ctx) {
      const d = NB.distract(t, ctx.pool, 3, 'area', ctx.rng);
      return mk({ code: t.a, media: `<svg class="outline" viewBox="0 0 300 300" role="img" aria-label="Outline of a country to identify"><path d="${NB.outlines[t.a]}"/></svg>`, text: '<p class="qtext">Which country has this shape?</p>', opts: [t, ...d].map(c => ({ label: c.n, ok: c === t })), fact: NB.fact(t), rev: { q: 'Outline of ' + t.n, a: t.n } }, ctx);
    }
  };

  /* 3. 3D globe */
  G.globe = {
    id: 'globe', name: 'Find It on the Globe', short: 'Globe', icon: 'globe', tag: '3D', needs: ['geo'], persistMedia: true,
    blurb: 'A realistic 3D Earth highlights one country in red. Turn the globe and name it.',
    async start(R, media) {
      media.innerHTML = '<div class="globebox" id="gbox" role="img" aria-label="3D globe with one country highlighted in red"></div>';
      R.ext.globe = await NB.Globe(NB.$('#gbox', media));
    },
    end(R) { if (R.ext.globe) { R.ext.globe.destroy(); R.ext.globe = null; } },
    make(t, ctx) {
      const d = NB.distract(t, ctx.pool, 3, 'near', ctx.rng);
      const q = mk({ code: t.a, text: '<p class="qtext">Which country is marked in red?</p>', opts: [t, ...d].map(c => ({ label: c.n, ok: c === t })), fact: NB.fact(t), rev: { q: 'Highlighted on the globe', a: t.n } }, ctx);
      q.after = R => { if (R.ext.globe) R.ext.globe.show(t.a); };
      return q;
    }
  };

  /* 4. continent */
  const ACC = (t, o) => o === t.c || (t.x && t.x.includes(o));
  G.continent = {
    id: 'continent', name: 'Choose the Continent', short: 'Continent', icon: 'continent', tag: 'Quick', cont: false, needs: [],
    blurb: 'One country at a time. Pick the continent it belongs to.',
    make(t, ctx) {
      const note = t.x ? ` <span class="muted">(it also spans ${esc(t.x.join(' / '))})</span>` : '';
      return mk({ code: t.a, media: `<div class="bigname">${esc(t.n)}</div>`, text: '<p class="qtext">Which continent is this country in?</p>', opts: NB.CONTS.map(o => ({ label: o, ok: ACC(t, o) })), fact: `<b>${esc(t.n)}</b> is in ${esc(t.c)}${note}`, rev: { q: 'Continent of ' + t.n, a: t.c } }, ctx);
    }
  };

  /* 5. trivia from Open Trivia DB */
  const CATS = [['', 'Mixed (neutral topics)'], ['9', 'General Knowledge'], ['17', 'Science & Nature'], ['18', 'Computers'], ['19', 'Mathematics'], ['22', 'Geography'], ['27', 'Animals'], ['30', 'Gadgets'], ['20', 'Mythology'], ['23', 'History'], ['21', 'Sports'], ['25', 'Art'], ['28', 'Vehicles']];
  const MIXED_OK = new Set(['General Knowledge', 'Science & Nature', 'Science: Computers', 'Science: Mathematics', 'Animals', 'Science: Gadgets', 'Geography', 'Mythology']);
  const BANK = [
    ['What is the chemical symbol for gold?', 'Au', ['Ag', 'Gd', 'Go']], ['How many sides does a hexagon have?', '6', ['5', '7', '8']],
    ['Which planet is known as the Red Planet?', 'Mars', ['Venus', 'Mercury', 'Jupiter']], ['What is the largest mammal on Earth?', 'Blue whale', ['African elephant', 'Giraffe', 'Sperm whale']],
    ['Which gas do plants absorb from the air for photosynthesis?', 'Carbon dioxide', ['Oxygen', 'Nitrogen', 'Hydrogen']], ['How many bones are in an adult human body?', '206', ['186', '226', '256']],
    ['Which organ pumps blood around the human body?', 'Heart', ['Liver', 'Lung', 'Kidney']], ['What is the square root of 144?', '12', ['14', '10', '16']],
    ['At sea level, water boils at what temperature in °C?', '100', ['90', '110', '120']], ['What is the smallest prime number?', '2', ['1', '3', '0']],
    ['How many continents are there in the common seven-continent model?', '7', ['5', '6', '8']], ['Which force keeps the planets in orbit around the Sun?', 'Gravity', ['Magnetism', 'Friction', 'Static electricity']],
    ['Which is the fastest land animal?', 'Cheetah', ['Lion', 'Horse', 'Leopard']], ['What is the common name for H2O?', 'Water', ['Salt', 'Ammonia', 'Hydrogen gas']],
    ['How many minutes are in two hours?', '120', ['100', '180', '90']], ['Which part of a plant absorbs water from the soil?', 'Roots', ['Leaves', 'Petals', 'Stem']],
    ['Which planet has the most visible rings?', 'Saturn', ['Mars', 'Earth', 'Mercury']], ['Water freezes at what temperature in °F?', '32', ['0', '212', '100']],
    ['Which insect makes honey?', 'Honeybee', ['Wasp', 'Ant', 'Beetle']], ['What is the largest planet in our solar system?', 'Jupiter', ['Saturn', 'Neptune', 'Earth']],
    ['How many legs does a spider have?', '8', ['6', '10', '4']], ['Which instrument measures air pressure?', 'Barometer', ['Thermometer', 'Hygrometer', 'Anemometer']],
    ['What comes next in the sequence 2, 4, 8, 16?', '32', ['24', '30', '20']], ['What is the process by which a caterpillar becomes a butterfly called?', 'Metamorphosis', ['Migration', 'Pollination', 'Hibernation']]
  ];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dec = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
  const seenQ = new Set();
  async function otdb(qs) { const r = await fetch('https://opentdb.com/api.php?' + qs, { cache: 'no-store' }); if (!r.ok) throw new Error('trivia ' + r.status); return r.json(); }
  async function token(reset) {
    try {
      let t = sessionStorage.getItem('nb-otdb');
      if (t && reset) { await fetch('https://opentdb.com/api_token.php?command=reset&token=' + t); return t; }
      if (!t) { const j = await (await fetch('https://opentdb.com/api_token.php?command=request')).json(); t = j.token || ''; if (t) sessionStorage.setItem('nb-otdb', t); }
      return t;
    } catch (e) { return ''; }
  }
  async function fetchTrivia(n, cat) {
    const out = []; let tok = await token(false), first = true;
    for (let tries = 0; tries < 5 && out.length < n; tries++) {
      if (!first) await sleep(5300); first = false;
      const j = await otdb(`amount=${cat ? Math.min(50, n + 4) : 50}&type=multiple&encode=url3986${cat ? '&category=' + cat : ''}${tok ? '&token=' + tok : ''}`);
      if (j.response_code === 5) continue;
      if (j.response_code === 4) { await token(true); continue; }
      if (j.response_code === 3) { sessionStorage.removeItem('nb-otdb'); tok = await token(false); continue; }
      if (j.response_code !== 0) { if (out.length) break; throw new Error('No questions returned'); }
      for (const r of j.results) {
        const category = dec(r.category), q = dec(r.question);
        if (!cat && !MIXED_OK.has(category)) continue;
        if (seenQ.has(q) || out.some(o => o.q === q)) continue;
        out.push({ q, a: dec(r.correct_answer), w: r.incorrect_answers.map(dec), cat: category, live: true });
      }
    }
    out.slice(0, n).forEach(o => seenQ.add(o.q));
    return out.slice(0, n);
  }
  G.trivia = {
    id: 'trivia', name: 'Quick Trivia', short: 'Trivia', icon: 'trivia', tag: 'Live', cont: false, needs: [], maxItems: 40,
    blurb: 'Fresh general-knowledge questions pulled live from the internet. Nothing is tied to one country, and a question never repeats in the same round.',
    options: [{ id: 'cat', label: 'Topic', choices: CATS, hint: 'Mixed skips topics that lean on one country, such as sports and politics.' }],
    async prepare(ctx) {
      const n = ctx.cfg.items; let list = [];
      try { list = await fetchTrivia(n, ctx.extra.cat || ''); } catch (e) { console.warn('trivia fallback', e); }
      if (list.length < Math.min(n, 5)) {
        const have = new Set(list.map(l => l.q));
        const extra = NB.shuffle(BANK, ctx.rng).filter(b => !have.has(b[0])).map(b => ({ q: b[0], a: b[1], w: b[2], cat: 'Built-in set', live: false }));
        list = list.concat(extra).slice(0, n); ctx.offline = true;
      }
      return list;
    },
    make(it, ctx) {
      return mk({ code: null, tag: it.live ? it.cat : 'Built-in question', text: `<p class="qtext">${esc(it.q)}</p>`, opts: [{ label: it.a, ok: true }].concat(it.w.map(w => ({ label: w, ok: false }))), fact: `Answer: <b>${esc(it.a)}</b>`, rev: { q: it.q, a: it.a } }, ctx);
    }
  };

  /* 6. capitals, both directions */
  G.capital = {
    id: 'capital', name: 'Capital Cities', short: 'Capital', icon: 'capital', tag: 'Knowledge', needs: [],
    blurb: 'Match countries to their capitals. Questions run both ways, so you learn the link in each direction.',
    eligible: c => c.k && c.k !== c.n,
    make(t, ctx) {
      const d = NB.distract(t, ctx.pool.filter(c => c.k && c.k !== t.k), 3, 'region', ctx.rng);
      if (ctx.rng() < 0.5) {
        return mk({ code: t.a, media: `<div class="bigname">${esc(t.n)}</div>`, text: '<p class="qtext">What is its capital city?</p>', opts: [t, ...d].map(c => ({ label: c.k, ok: c === t })), fact: NB.fact(t), rev: { q: 'Capital of ' + t.n, a: t.k } }, ctx);
      }
      return mk({ code: t.a, media: `<div class="bigname">${esc(t.k)}</div>`, text: '<p class="qtext">This is the capital of which country?</p>', opts: [t, ...d].map(c => ({ label: c.n, ok: c === t })), fact: NB.fact(t), rev: { q: 'Country whose capital is ' + t.k, a: t.n } }, ctx);
    }
  };

  /* 7. click it on the flat map */
  G.click = {
    id: 'click', name: 'Click the Country', short: 'Map click', icon: 'click', tag: 'Map', needs: ['geo'], persistMedia: true,
    blurb: 'A name appears. Find and click that country on a zoomable world map. Zoom in for small ones.',
    eligible: c => !!c.feat && c.r >= 1200,
    start(R, media) {
      R.stageEl.classList.add('tf');
      const regions = ['World'].concat(NB.CONTS), start = R.cfg.cont === 'All' ? 'World' : R.cfg.cont;
      media.innerHTML = '<div class="mapchips" role="group" aria-label="Map region">' + regions.map(c => `<button type="button" class="chip blue" data-c="${c}" aria-pressed="${c === start}">${c}</button>`).join('') + '</div><div id="mbox" style="width:100%"></div>'; media.style.display = 'block';
      media.addEventListener('click', e => { const b = e.target.closest('.mapchips [data-c]'); if (!b || !R.ext.map) return; NB.$$('.mapchips .chip', media).forEach(x => x.setAttribute('aria-pressed', String(x === b))); R.ext.map.focus(b.dataset.c); });
      R.ext.map = NB.WorldMap(NB.$('#mbox', media), {
        cont: start, tall: window.innerHeight > window.innerWidth * 1.15, label: 'World map. Click the country named above.',
        onPick(a2) {
          if (!R.q || R.answered || R.paused || R.over) return;
          const ok = a2 === R.q.code; if (!ok) R.ext.map.mark(a2, 'bad');
          R.submit(ok, { pick: NB.byA[a2].n });
        }
      });
    },
    end(R) { if (R.ext.map) { R.ext.map.destroy(); R.ext.map = null; } },
    make(t, ctx) {
      return {
        kind: 'click', code: t.a, tag: 'Find on the map', text: `<p class="qtext">Click <b style="color:var(--red-text)">${esc(t.n)}</b></p>`, fact: NB.fact(t), rev: { q: 'Find on the map', a: t.n },
        after(R) { R.ext.map.unmarkAll(); R.ext.map.reset(); },
        hint(R) { R.ext.map.ring(t.y[0], t.y[1], 95); },
        reveal(R, ok) { R.ext.map.mark(t.a, ok ? 'ok' : 'target'); R.ext.map.zoomTo(t.a); }
      };
    }
  };

  /* 8. neighbours */
  G.borders = {
    id: 'borders', name: 'Who Is the Neighbour?', short: 'Neighbours', icon: 'borders', tag: 'Knowledge', needs: [],
    blurb: 'Pick the country that shares a land border with the one shown.',
    eligible: c => c.b.length > 0,
    make(t, ctx) {
      const nb = t.b.map(g => NB.byG[g]).filter(Boolean), right = NB.pick(nb, ctx.rng);
      let ds = NB.distract(t, ctx.pool.filter(c => !t.b.includes(c.g)), 3, 'near', ctx.rng).filter(c => !t.b.includes(c.g));
      if (ds.length < 3) ds = ds.concat(NB.shuffle(NB.C.filter(c => c !== t && !t.b.includes(c.g) && !ds.includes(c)), ctx.rng)).slice(0, 3);
      return mk({ code: t.a, media: `<div class="bigname">${esc(t.n)}</div>`, text: '<p class="qtext">Which of these shares a land border with it?</p>', opts: [right, ...ds].map(c => ({ label: c.n, ok: c === right })), fact: `<b>${esc(t.n)}</b> borders ${esc(names(nb).join(', '))}`, rev: { q: 'A neighbour of ' + t.n, a: right.n } }, ctx);
    }
  };

  /* 9. bigger by area */
  G.area = {
    id: 'area', name: 'Bigger or Smaller', short: 'Area', icon: 'area', tag: 'Knowledge', needs: [],
    blurb: 'Two countries, one question: which covers more land? A good way to fix size myths.',
    prepare(ctx) {
      const pool = ctx.base.filter(c => c.r >= 2), pairs = [], used = new Set();
      for (const t of NB.sample(pool, Math.min(ctx.cfg.items * 2, pool.length), ctx.rng, ctx.smart)) {
        if (pairs.length >= ctx.cfg.items) break;
        const near = pool.filter(c => c !== t && !used.has(c.a) && Math.max(c.r, t.r) / Math.min(c.r, t.r) >= 1.25 && Math.max(c.r, t.r) / Math.min(c.r, t.r) <= 8).sort((x, y) => Math.abs(Math.log(x.r / t.r)) - Math.abs(Math.log(y.r / t.r))).slice(0, 8);
        if (!near.length || used.has(t.a)) continue; const o = NB.pick(near, ctx.rng); used.add(t.a); used.add(o.a); pairs.push([t, o]);
      }
      return pairs;
    },
    make(p, ctx) {
      const big = p[0].r > p[1].r ? p[0] : p[1], small = big === p[0] ? p[1] : p[0];
      return mk({ code: null, media: '<div class="bigname" style="font-size:clamp(1.4rem,4vw,2rem)">Larger by total area</div>', text: '<p class="qtext">Which one is bigger?</p>', opts: [p[0], p[1]].map(c => ({ label: c.n, ok: c === big })), fact: `<b>${esc(big.n)}</b> ${fmt(big.r)} km² vs ${esc(small.n)} ${fmt(small.r)} km² (${(big.r / small.r).toFixed(1)}× larger)`, rev: { q: `${p[0].n} or ${p[1].n}: larger area`, a: big.n } }, ctx);
    }
  };

  /* 10. mixed challenge */
  const SUBS = ['flag', 'outline', 'capital', 'continent', 'borders'];
  G.mixed = {
    id: 'mixed', name: 'Mixed Challenge', short: 'Mixed', icon: 'mixed', tag: 'Variety', needs: ['flags', 'outlines'],
    blurb: 'Flags, outlines, capitals, continents and neighbours shuffled into one round.',
    prepare(ctx) {
      const pool = ctx.base, picked = NB.sample(pool, Math.min(ctx.cfg.items, pool.length), ctx.rng, ctx.smart), out = [];
      for (const t of picked) {
        const opts = SUBS.filter(s => !G[s].eligible || G[s].eligible(t)); out.push({ t, g: NB.pick(opts, ctx.rng) });
      }
      return out;
    },
    make(it, ctx) { const q = G[it.g].make(it.t, ctx); q.tag = G[it.g].short; return q; }
  };

  NB.GAME_ORDER = ['flag', 'outline', 'globe', 'continent', 'trivia', 'capital', 'click', 'borders', 'area', 'mixed'];
})(window.NB);
