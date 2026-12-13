/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol views: home, games hub, explore, progress, scoreboard */
(function (NB) {
  'use strict';
  const { $, $$, esc, fmt } = NB; const R = NB.routes;

  function gameCards() {
    const D = NB.S.data;
    return NB.GAME_ORDER.map(id => {
      const g = NB.games[id], st = D.games[id];
      const best = st ? Math.max(0, ...Object.values(st.best)) : 0;
      return `<a class="gcard" href="#play-${id}"><div class="ico">${NB.icon(g.icon, 26)}</div><h3>${esc(g.name)}</h3><p>${esc(g.blurb)}</p><div class="meta"><span class="tag">${esc(g.tag)}</span><span>${best ? 'Best ' + fmt(best) : 'Not played yet'}</span></div></a>`;
    }).join('');
  }
  function dailyCard() {
    const day = NB.dayKey(), d = NB.S.data.daily[day];
    return `<div class="daily"><div><span class="eyebrow">Daily challenge</span><h2 style="margin:6px 0">Today's ten-minute world tour</h2>
      <p class="muted" style="margin:0">Everyone gets the same 15 mixed questions today: 90 seconds, 3 lives.${d ? ` <b style="color:var(--gold)">Your best today: ${fmt(d.s)} (${d.c}/${d.n})</b>` : ''}</p></div>
      <button class="btn primary big" id="daily-go" type="button">${d ? 'Play again' : 'Play today\'s challenge'}</button></div>`;
  }
  function wireDaily(host) { const b = $('#daily-go', host); if (b) b.addEventListener('click', () => NB.startDaily()); }

  /* ---------- home ---------- */
  R.home = async function (host) {
    await NB.ensure('countries'); NB.setTitle('');
    const D = NB.S.data, lv = NB.S.level(), streak = NB.S.streakDays();
    const acc = D.asked ? Math.round(100 * D.correct / D.asked) : 0;
    const cotd = NB.C[NB.hashStr('cotd' + NB.dayKey()) % NB.C.length];
    host.innerHTML = `
    <div class="newsbar" id="newsbar" role="region" aria-label="Geography news"><span class="nb-label">Geo news</span><span class="nb-load">Loading today's headlines…</span></div>
    <section class="hero"><svg class="hero-globe" viewBox="0 0 440 440" aria-hidden="true" fill="none" stroke="#2C4478" stroke-width="1.4"><circle cx="220" cy="220" r="200" fill="#0F1D3A"/><ellipse cx="220" cy="220" rx="70" ry="200"/><ellipse cx="220" cy="220" rx="140" ry="200"/><path d="M220 20v400M20 220h400"/><path d="M38 150Q220 190 402 150M38 290Q220 250 402 290M70 90Q220 120 370 90M70 350Q220 320 370 350"/><path d="M110 170l22-26 30 6 20-18 36 10 18 26-14 24-40 6-24 24-30-6z" fill="#1E3563" stroke="none"/><path d="M262 232l30-14 26 22-6 36-26 18-18-26z" fill="#1E3563" stroke="none"/><circle class="ping" cx="233" cy="176" r="12" stroke="#FF6A85" stroke-width="2"/><circle cx="233" cy="176" r="6" fill="#D4163C" stroke="none"/></svg><div class="wrap">
      <div class="deva" lang="ne">नेपभूगोल</div>
      <h1>Nepbhugol<span>.</span></h1>
      <p class="lead">Learn the world one country at a time. Play quick geography games, explore an interactive map, and watch your knowledge grow. No account needed.</p>
      <div class="row"><a class="btn primary big" href="#games">Start playing</a><a class="btn big" href="#explore">Explore the map</a></div>
      <div class="hero-stats">${D.rounds ? `<span class="stat-pill">Level <b>${lv.lvl}</b></span><span class="stat-pill">Accuracy <b>${acc}%</b></span><span class="stat-pill">Streak <b>${streak} day${streak === 1 ? '' : 's'}</b></span><span class="stat-pill">Rounds <b>${D.rounds}</b></span>` : `<span class="stat-pill">197 countries</span><span class="stat-pill">10 game types</span><span class="stat-pill">Saved on your device</span>`}</div>
    </div>
    <svg class="ridge" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 200V120L70 95 130 118 210 60 270 90 350 30 420 80 500 50 580 110 660 70 740 100 840 40 920 85 1010 55 1090 112 1180 82 1260 118 1350 90 1440 112V200Z" fill="#16294f"/>
      <path d="M0 200V150L90 128 170 150 260 105 330 132 420 96 500 140 600 118 690 150 780 120 880 146 980 112 1070 142 1160 126 1250 152 1340 130 1440 150V200Z" fill="#0A1222"/>
      <path d="M350 30l-14 25 10-6 6 8 6-8 9 6z M840 40l-12 22 9-5 5 7 6-7 8 5z M210 60l-9 16 7-4 4 5 5-5 6 4z" fill="#EAF0FA" opacity=".9"/>
    </svg></section>
    <div class="wrap sect">${dailyCard()}</div>
    <div class="wrap" style="padding-bottom:10px"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2>Pick a game</h2><span class="muted">Easy, Medium and Hard presets on every game, or set your own time and lives.</span></div>
      <div class="grid cards">${gameCards()}</div></div>
    <div class="wrap sect"><div class="panel"><div class="cotd" id="cotd"><div style="min-width:140px;min-height:105px" id="cotd-flag"></div><div style="flex:1;min-width:230px"><span class="eyebrow">Country of the day</span><h2 style="margin:6px 0">${esc(cotd.n)}</h2>
      <p class="muted" style="margin:0 0 12px">Capital ${esc(cotd.k)} · ${esc(cotd.s || cotd.c)} · ${NB.areaTxt(cotd.r)}${cotd.lg.length ? ' · ' + esc(cotd.lg.slice(0, 2).join(', ')) : ''}</p><a class="btn sm" href="#explore-${cotd.a}">Learn more</a></div></div></div></div>
    <div class="wrap sect" style="padding-top:0"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
      <div class="panel flat"><h3>No sign-up</h3><p class="muted" style="margin:8px 0 0">Open the site and play. There are no accounts, passwords or ads between you and the map.</p></div>
      <div class="panel flat"><h3>Progress stays with you</h3><p class="muted" style="margin:8px 0 0">Scores, streaks and the countries you know are saved in this browser. Come back any time and pick up where you left off.</p></div>
      <div class="panel flat"><h3>Learns what you miss</h3><p class="muted" style="margin:8px 0 0">Smart review asks more about the countries you get wrong, so practice goes where it helps.</p></div></div></div>`;
    wireDaily(host);
    NB.mountNews($('#newsbar', host));
    NB.ensure('flags').then(() => { const f = $('#cotd-flag', host); if (f) f.innerHTML = NB.flagImg(cotd.a, '', 'Flag of ' + cotd.n).replace('class="flag ', 'style="width:140px" class="flag '); }).catch(() => { });
  };

  R.games = async function (host) {
    await NB.ensure('countries'); NB.setTitle('Play');
    host.innerHTML = `<div class="wrap sect"><h1>Choose a game</h1><p class="muted" style="max-width:40rem">Every game has Easy (15 items, 1 minute, 5 lives), Medium (15 items, 45 seconds, 3 lives) and Hard (15 items, 30 seconds, 1 life) presets. You can change the time, lives and number of questions too.</p>
      <div style="margin:22px 0">${dailyCard()}</div><div class="grid cards">${gameCards()}</div></div>`;
    wireDaily(host);
  };

  /* ---------- explore ---------- */
  const MCOL = { known: '#2a8f6b', learning: '#a98427', weak: '#b02a47' };
  R.explore = async function (host, arg) {
    await NB.ensure('countries', 'flags', 'geo'); NB.setTitle('Explore');
    let sel = arg && NB.byA[arg] ? arg : null, tab = 'map', map = null, deckState = null;
    host.innerHTML = `<div class="wrap sect"><h1>Explore the world</h1><p class="muted" style="max-width:42rem">Tap any country for its flag and facts. Switch to the list to search, or use flashcards to study a region before you play.</p>
      <div class="tabs" role="tablist" aria-label="Explore views"><button class="tab" role="tab" data-t="map">World map</button><button class="tab" role="tab" data-t="list">Country list</button><button class="tab" role="tab" data-t="cards">Flashcards</button></div>
      <div class="xgrid" id="xgrid"><div id="xmain" style="min-width:0"></div><aside class="panel xside" id="xside" aria-live="polite"></aside></div></div>`;
    const main = $('#xmain', host), side = $('#xside', host), grid = $('#xgrid', host);
    NB.onLeave(() => { if (map) map.destroy(); document.removeEventListener('keydown', cardKeys); });

    function showSide(a2, scroll) {
      const c = NB.byA[a2]; sel = a2;
      if (!c) { side.innerHTML = '<h3>Pick a country</h3><p class="muted" style="margin:8px 0 0">Choose one on the map or in the list to see its flag, capital, language and more.</p>'; return; }
      const m = NB.S.masteryOf(a2), nb = c.b.map(g => NB.byG[g]).filter(Boolean);
      const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
      side.innerHTML = `${NB.flagImg(c.a, '', 'Flag of ' + c.n).replace('class="flag ', 'style="width:100%;max-width:300px" class="flag ')}
        <h2 style="margin-top:14px">${esc(c.n)}</h2>${c.nn && c.nn !== c.n ? `<p class="muted" style="margin:2px 0 0">${esc(c.nn)}</p>` : ''}
        <dl class="facts">${row('Capital', c.k)}${row('Region', (c.s ? c.s + ', ' : '') + c.c)}${row('Area', c.r ? fmt(c.r) + ' km² (' + fmt(c.r * 0.386102) + ' sq mi)' : '')}${row('Languages', c.lg.join(', '))}${row('Currency', c.cu.join(', '))}${row('Calling code', c.cc)}${row('Internet', c.tl)}${row('Drives on the', c.ds)}${row('Landlocked', c.l ? 'Yes' : 'No')}${row('People are called', c.dm)}${row('UN member', c.un ? 'Yes' : 'No')}</dl>
        ${nb.length ? `<h3>Land neighbours</h3><div class="chips" style="margin:8px 0 14px">${nb.map(n => `<button type="button" class="chip" data-a="${n.a}">${esc(n.n)}</button>`).join('')}</div>` : '<p class="muted">No land borders.</p>'}
        <p class="muted" style="margin:0">${m.s ? `Your record: ${m.c} of ${m.s} right in games and flashcards.` : 'You have not practised this one yet.'}</p>`;
      $$('[data-a]', side).forEach(b => b.addEventListener('click', () => pick(b.dataset.a, true)));
      if (scroll && window.innerWidth <= 920) side.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function pick(a2, scroll) {
      showSide(a2, scroll); NB.quietHash('explore-' + a2);
      if (map) { map.select(a2); } else $$('.ccard', main).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === a2)));
    }

    function renderMap() {
      let cont = 'World', prog = false;
      main.innerHTML = `<div class="row" style="margin-bottom:10px"><div class="seg" id="mc">${['World'].concat(NB.CONTS).map(c => `<button type="button" class="chip blue" data-c="${c}" aria-pressed="${c === cont}">${c}</button>`).join('')}</div>
        <label class="toggle" style="margin-left:auto"><input type="checkbox" id="prog"> Colour by my progress</label></div>
        <div id="mapbox"></div><p class="muted" id="legend" style="margin:10px 0 0;font-size:.9rem">Scroll or pinch to zoom, drag to move. Dim shapes are territories, not countries.</p>`;
      map = NB.WorldMap($('#mapbox', main), {
        tooltip: true, label: 'World map. Select a country.', onPick: a2 => pick(a2, true),
        colorOf: a2 => prog ? (MCOL[NB.S.masteryOf(a2).state] || null) : null
      });
      if (sel) map.select(sel);
      $('#mc', main).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cont = b.dataset.c; $$('#mc .chip', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); map.focus(cont); if (sel) map.select(sel); });
      $('#prog', main).addEventListener('change', e => {
        prog = e.target.checked; map.recolor();
        $('#legend', main).innerHTML = prog ? '<span style="color:#4fd1a1">■</span> known well &nbsp; <span style="color:#d8aa3f">■</span> learning &nbsp; <span style="color:#e0536f">■</span> needs work &nbsp; <span style="color:var(--muted)">■</span> not practised yet' : 'Scroll or pinch to zoom, drag to move. Dim shapes are territories, not countries.';
      });
    }

    function renderList() {
      let q = '', cont = 'All';
      main.innerHTML = `<div class="field"><label for="q">Search countries or capitals</label><input id="q" type="search" placeholder="Try Nepal, Lima or Kenya" autocomplete="off"></div>
        <div class="seg" id="lc" style="margin:12px 0">${['All'].concat(NB.CONTS).map(c => `<button type="button" class="chip blue" data-c="${c}" aria-pressed="${c === cont}">${c}</button>`).join('')}</div>
        <p class="muted" id="cnt" style="margin:0 0 10px"></p><div class="grid clist" id="lg"></div>`;
      const draw = () => {
        const s = q.trim().toLowerCase();
        const list = NB.C.filter(c => (cont === 'All' || c.c === cont) && (!s || c.n.toLowerCase().includes(s) || c.k.toLowerCase().includes(s) || (c.nn || '').toLowerCase().includes(s) || c.o.some(o => o.toLowerCase().includes(s)))).sort((a, b) => a.n.localeCompare(b.n));
        $('#cnt', main).textContent = list.length + ' countr' + (list.length === 1 ? 'y' : 'ies');
        $('#lg', main).innerHTML = list.map(c => `<button type="button" class="ccard" data-a="${c.a}" aria-pressed="${c.a === sel}">${NB.flagImg(c.a, '', '')}<b>${esc(c.n)}</b><small>${esc(c.k)}</small></button>`).join('') || '<p class="muted">Nothing matches that search.</p>';
      };
      $('#q', main).addEventListener('input', e => { q = e.target.value; draw(); });
      $('#lc', main).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cont = b.dataset.c; $$('#lc .chip', main).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
      $('#lg', main).addEventListener('click', e => { const b = e.target.closest('.ccard'); if (b) pick(b.dataset.a, true); });
      draw();
    }

    /* flashcards */
    function cardKeys(e) {
      if (!deckState || deckState.done || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      if (e.key === ' ') { e.preventDefault(); deckState.flip(); } else if (e.key === 'ArrowRight') deckState.grade(true); else if (e.key === 'ArrowLeft') deckState.grade(false);
    }
    function renderCards() {
      main.innerHTML = `<div class="panel flat" style="max-width:560px;margin-inline:auto"><h2 style="margin-bottom:12px">Flashcards</h2><div class="fields">
        <div class="field"><label for="fc-c">Region</label><select id="fc-c">${['All'].concat(NB.CONTS).map(c => `<option value="${c}">${c === 'All' ? 'Whole world' : c}</option>`).join('')}</select></div>
        <div class="field"><label for="fc-m">Card type</label><select id="fc-m"><option value="flag">Flag → country</option><option value="cap">Country → capital</option><option value="rev">Capital → country</option></select></div>
        <div class="field"><label for="fc-n">Cards</label><select id="fc-n"><option>10</option><option selected>20</option><option>40</option><option value="999">All</option></select></div></div>
        <div class="row" style="margin-top:16px"><button class="btn primary" id="fc-go" type="button">Start studying</button></div>
        <p class="muted" style="margin:12px 0 0;font-size:.92rem">Flip the card, then mark whether you knew it. Cards you miss come back more often in games.</p></div><div id="fc-area"></div>`;
      $('#fc-go', main).addEventListener('click', () => {
        const cont = $('#fc-c', main).value, mode = $('#fc-m', main).value, n = parseInt($('#fc-n', main).value, 10);
        const pool = NB.C.filter(c => cont === 'All' || c.c === cont);
        const deck = NB.sample(pool, Math.min(n, pool.length), Math.random, NB.S.data.smart); deck.sort(() => Math.random() - 0.5);
        startDeck(deck, mode);
      });
    }
    function startDeck(deck, mode) {
      const area = $('#fc-area', main); let i = 0, known = 0, flipped = false; const again = [];
      const st = deckState = { done: false, flip: () => { flipped = !flipped; draw(); }, grade };
      function face(c) {
        const front = mode === 'flag' ? NB.flagImg(c.a, '', 'Flag to identify') : (mode === 'cap' ? `<h3>${esc(c.n)}</h3><p class="muted">Capital?</p>` : `<h3>${esc(c.k)}</h3><p class="muted">Which country?</p>`);
        const back = mode === 'flag' ? `<h3>${esc(c.n)}</h3><p class="muted">${esc(c.k)} · ${esc(c.c)}</p>` : (mode === 'cap' ? `<h3>${esc(c.k)}</h3><p class="muted">${esc(c.n)}</p>` : `<h3>${esc(c.n)}</h3><p class="muted">${esc(c.s || c.c)}</p>`);
        return flipped ? back : front;
      }
      function draw() {
        if (i >= deck.length) {
          st.done = true; NB.S.save();
          area.innerHTML = `<div class="panel result" style="max-width:520px;margin:20px auto 0"><h2>Deck finished</h2><p class="muted">You knew ${known} of ${deck.length}.</p><div class="row" style="justify-content:center"><button class="btn primary" id="fc-redo" type="button">Study the ${again.length} to review</button><button class="btn" id="fc-new" type="button">New deck</button></div></div>`;
          const r = $('#fc-redo', area); if (!again.length) r.hidden = true; else r.addEventListener('click', () => startDeck(again.slice(), mode));
          $('#fc-new', area).addEventListener('click', () => { area.innerHTML = ''; deckState = null; }); return;
        }
        const c = deck[i];
        area.innerHTML = `<div class="flash" style="margin-top:22px"><p class="muted" style="text-align:center">Card ${i + 1} of ${deck.length} · ${known} known</p>
          <button type="button" class="fcard" id="fcard" aria-label="Flip card">${face(c)}</button>
          <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="g-no" type="button">Again ←</button><button class="btn primary" id="g-yes" type="button">Got it →</button></div>
          <p class="faint" style="text-align:center;font-size:.85rem;margin-top:10px">Space flips · ← again · → got it</p></div>`;
        $('#fcard', area).addEventListener('click', st.flip); $('#g-no', area).addEventListener('click', () => grade(false)); $('#g-yes', area).addEventListener('click', () => grade(true));
      }
      function grade(ok) {
        if (st.done) return; const c = deck[i]; const m = NB.S.data.mastery[c.a] = NB.S.data.mastery[c.a] || { s: 0, c: 0, t: 0 };
        m.s++; if (ok) { m.c++; known++; } else again.push(c); m.t = Date.now(); i++; flipped = false; draw();
      }
      document.addEventListener('keydown', cardKeys); draw();
    }

    function setTab(t) {
      tab = t; if (map) { map.destroy(); map = null; }
      $$('.tab', host).forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === t)));
      grid.classList.toggle('one', t === 'cards'); side.hidden = t === 'cards';
      if (t === 'map') renderMap(); else if (t === 'list') renderList(); else renderCards();
    }
    $$('.tab', host).forEach(b => b.addEventListener('click', () => setTab(b.dataset.t)));
    showSide(sel); setTab('map');
  };

  /* ---------- progress ---------- */
  R.progress = async function (host) {
    await NB.ensure('countries'); NB.setTitle('My progress');
    const D = NB.S.data, lv = NB.S.level(), streak = NB.S.streakDays();
    const acc = D.asked ? Math.round(100 * D.correct / D.asked) : 0;
    const known = NB.C.filter(c => NB.S.masteryOf(c.a).state === 'known').length, seen = NB.C.filter(c => NB.S.masteryOf(c.a).s > 0).length;
    const contRow = ct => {
      const list = NB.C.filter(c => c.c === ct), k = list.filter(c => NB.S.masteryOf(c.a).state === 'known').length, s = list.filter(c => NB.S.masteryOf(c.a).s > 0).length;
      return `<div class="bar-row"><b>${ct}</b><div class="bar-bg" role="img" aria-label="${k} known and ${s - k} in progress of ${list.length}"><i class="a" style="width:${100 * k / list.length}%"></i><i class="b" style="width:${100 * (s - k) / list.length}%"></i></div><span class="muted num">${k}/${list.length}</span></div>`;
    };
    const weak = NB.C.map(c => ({ c, m: NB.S.masteryOf(c.a) })).filter(x => x.m.s >= 1 && x.m.acc < 0.7).sort((a, b) => a.m.acc - b.m.acc || b.m.s - a.m.s).slice(0, 8);
    const days = []; const t = new Date(); t.setDate(t.getDate() - 27);
    for (let i = 0; i < 28; i++) { const n = D.days[NB.dayKey(t)] || 0; days.push(`<i class="${n >= 3 ? 'd2' : n ? 'd1' : ''}" title="${NB.dayKey(t)}: ${n} round${n === 1 ? '' : 's'}"></i>`); t.setDate(t.getDate() + 1); }
    const rows = NB.GAME_ORDER.filter(id => D.games[id]).map(id => { const g = D.games[id], b = Math.max(0, ...Object.values(g.best)); return `<tr><td>${esc(NB.games[id].name)}</td><td class="r num">${g.plays}</td><td class="r num">${g.asked ? Math.round(100 * g.correct / g.asked) : 0}%</td><td class="r num">${fmt(b)}</td></tr>`; }).join('');
    host.innerHTML = `<div class="wrap sect"><h1>My progress</h1><p class="muted">Saved only in this browser. ${D.rounds ? '' : 'Play a round and this page fills up.'}</p>
      <div class="panel" style="margin:18px 0"><div class="row" style="justify-content:space-between"><h2>Level ${lv.lvl}</h2><span class="muted num">${fmt(lv.xp)} XP · ${fmt(lv.hi - lv.xp)} to level ${lv.lvl + 1}</span></div><div class="lvl-bar" style="margin-top:10px"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div></div>
      <div class="res-grid" style="margin-top:0"><div><b>${D.rounds}</b><span>Rounds played</span></div><div><b>${acc}%</b><span>Accuracy</span></div><div><b>${known}</b><span>Countries known well</span></div><div><b>${seen}</b><span>Countries seen</span></div><div><b>${streak}</b><span>Day streak</span></div></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-top:6px">
        <div class="panel"><h2 style="margin-bottom:6px">Continents</h2><p class="muted" style="margin:0 0 8px;font-size:.9rem">Dark green: known well. Teal: started.</p>${NB.CONTS.map(contRow).join('')}</div>
        <div class="panel"><h2 style="margin-bottom:10px">Needs work</h2>${weak.length ? `<div class="chips">${weak.map(x => `<a class="chip" href="#explore-${x.c.a}">${esc(x.c.n)} <span class="faint">${x.m.c}/${x.m.s}</span></a>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn primary" id="prac" type="button">Practice these</button></div>` : '<p class="muted" style="margin:0">Nothing flagged yet. Countries you miss will show up here.</p>'}
          <h2 style="margin:24px 0 10px">Last 28 days</h2><div class="cal" aria-label="Activity calendar">${days.join('')}</div></div></div>
      <div class="panel" style="margin-top:16px"><h2 style="margin-bottom:10px">Games</h2>${rows ? `<div class="tbl-wrap"><table><thead><tr><th>Game</th><th class="r">Rounds</th><th class="r">Accuracy</th><th class="r">Best score</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="muted" style="margin:0">No rounds yet.</p>'}</div>
      <h2 style="margin:30px 0 12px">Badges <span class="pill">${Object.keys(D.badges).length}/${NB.BADGES.length}</span></h2>
      <div class="mast-grid">${NB.BADGES.map(b => `<div class="bdg ${D.badges[b.id] ? 'on' : ''}"><div class="ic" aria-hidden="true">${b.ic}</div><div><b>${esc(b.n)}</b><small>${esc(b.d)}</small></div></div>`).join('')}</div>
      <div class="panel flat" style="margin-top:30px"><h2 style="margin-bottom:6px">Your data</h2><p class="muted" style="margin-top:0">Progress lives in this browser only. Copy a backup to move it to another device, or erase everything here.</p>
        <div class="field"><label for="bk">Backup text</label><textarea id="bk" style="min-height:90px" placeholder="Paste a backup here to restore it"></textarea></div>
        <div class="row" style="margin-top:12px"><button class="btn" id="bk-copy" type="button">Copy my backup</button><button class="btn" id="bk-load" type="button">Restore from text</button><button class="btn ghost" id="bk-reset" type="button">Erase all progress</button></div><p class="muted" id="bk-msg" style="margin:10px 0 0" role="status"></p></div></div>`;
    const pr = $('#prac', host);
    if (pr) pr.addEventListener('click', () => { const g = NB.games.mixed, cfg = { diff: 'medium', items: 15, time: 90, lives: 3, timer: 'round', cont: 'All', unl: false, extra: {} }; NB.play(g, cfg, { only: weak.map(x => x.c.a) }); });
    const msg = t => { $('#bk-msg', host).textContent = t; };
    $('#bk-copy', host).addEventListener('click', () => { NB.copy(NB.S.exportText(), 'Backup copied'); });
    $('#bk-load', host).addEventListener('click', () => { try { NB.S.importText($('#bk', host).value.trim()); msg('Progress restored.'); NB.render(); } catch (e) { msg('That text is not a valid Nepbhugol backup.'); } });
    let armed = 0; const rb = $('#bk-reset', host);
    rb.addEventListener('click', () => { if (!armed) { armed = setTimeout(() => { armed = 0; rb.textContent = 'Erase all progress'; }, 4000); rb.textContent = 'Click again to erase everything'; } else { clearTimeout(armed); NB.S.reset(); NB.render(); } });
  };

  /* ---------- scoreboard ---------- */
  R.scores = async function (host, arg) {
    await NB.ensure('countries'); NB.setTitle('Scoreboard');
    let gid = NB.games[arg] ? arg : 'flag', diff = 'easy';
    const draw = () => {
      const list = NB.board(gid, diff).slice(0, 10), D = NB.S.data;
      $('#sb', host).innerHTML = list.length ? `<div class="tbl-wrap"><table><thead><tr><th>#</th><th>Player</th><th class="r">Score</th><th class="r">Right</th><th class="r">Date</th></tr></thead><tbody>${list.map((s, i) => `<tr class="${s.name === D.name ? 'me' : ''}"><td>${i + 1}</td><td>${esc(s.name || 'Player')}</td><td class="r num"><b>${fmt(s.s)}</b></td><td class="r num">${s.c}/${s.n}</td><td class="r num">${new Date(s.t).toLocaleDateString()}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">No ${diff} scores for this game yet. <a href="#play-${gid}">Play a round</a> to set the first one.</p>`;
      $$('#gs .chip', host).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === gid))); $$('#ds .chip', host).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === diff)));
      $('#sbt', host).textContent = NB.games[gid].name;
    };
    host.innerHTML = `<div class="wrap sect"><h1>Scoreboard</h1><p class="muted" style="max-width:40rem">Your top ten scores for each game and difficulty. Scores are kept on this device, so this is a board to beat yourself.</p>
      <div class="seg" id="gs" style="margin:18px 0 10px">${NB.GAME_ORDER.map(id => `<button type="button" class="chip blue" data-g="${id}" aria-pressed="false">${esc(NB.games[id].short)}</button>`).join('')}</div>
      <div class="seg" id="ds" style="margin-bottom:18px">${['easy', 'medium', 'hard', 'custom'].map(d => `<button type="button" class="chip" data-d="${d}" aria-pressed="false">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div>
      <div class="panel"><h2 id="sbt" style="margin-bottom:12px"></h2><div id="sb"></div></div></div>`;
    $('#gs', host).addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { gid = b.dataset.g; draw(); } });
    $('#ds', host).addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { diff = b.dataset.d; draw(); } });
    draw();
  };
})(window.NB);
