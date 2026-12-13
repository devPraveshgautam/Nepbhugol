/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol engine: game setup screen, timed rounds, lives, scoring, results, scoreboard, badges */
(function (NB) {
  'use strict';
  const { $, $$, esc, fmt, mmss } = NB;
  const PRESETS = {
    easy: { label: 'Easy', items: 15, time: 60, lives: 5, mult: 1 },
    medium: { label: 'Medium', items: 15, time: 45, lives: 3, mult: 1.5 },
    hard: { label: 'Hard', items: 15, time: 30, lives: 1, mult: 2 }
  };
  NB.PRESETS = PRESETS; NB.games = {};
  const DIFFS = ['easy', 'medium', 'hard', 'custom'];

  function getCfg(game) {
    const base = { diff: 'easy', items: 15, time: 60, lives: 5, timer: 'round', cont: 'All', unl: false, extra: {} };
    const saved = NB.S.data.cfg[game.id] || {};
    const c = Object.assign(base, saved); c.extra = Object.assign({}, saved.extra || {});
    return c;
  }
  const describe = c => `${c.items} questions · ${c.timer === 'off' ? 'no timer' : (c.timer === 'round' ? mmss(c.time) + ' for the whole round' : c.time + 's per question')} · ${c.unl ? 'unlimited lives' : c.lives + (c.lives === 1 ? ' life' : ' lives')}`;

  /* ---------- scoreboard ---------- */
  NB.board = function (gameId, diff) {
    return NB.S.data.scores.filter(s => s.g === gameId && (!diff || s.d === diff)).sort((a, b) => b.s - a.s || a.t - b.t);
  };
  function addScore(entry) {
    const D = NB.S.data; D.scores.push(entry);
    // keep the best 25 per game+difficulty so storage stays small
    const keep = new Set(); const groups = {};
    D.scores.forEach(s => { (groups[s.g + '|' + s.d] = groups[s.g + '|' + s.d] || []).push(s); });
    Object.values(groups).forEach(a => a.sort((x, y) => y.s - x.s).slice(0, 25).forEach(s => keep.add(s)));
    D.scores = D.scores.filter(s => keep.has(s));
    const list = NB.board(entry.g, entry.d); const i = list.indexOf(entry);
    return i < 0 ? 0 : i + 1;
  }

  /* ---------- setup screen ---------- */
  NB.routes.play = async function (host, arg) {
    const game = NB.games[arg]; if (!game) { NB.go('games'); return; }
    await NB.ensure('countries'); NB.setTitle(game.name);
    const cfg = getCfg(game);
    const conts = ['All'].concat(NB.CONTS);
    host.innerHTML = `
    <div class="wrap setup sect">
      <a class="back" href="#games">← All games</a>
      <div class="setup-head"><div class="ico">${NB.icon(game.icon, 34)}</div><div><h1>${esc(game.name)}</h1><p class="muted" style="margin:6px 0 0">${esc(game.blurb)}</p></div></div>
      <div class="setup-grid">
        <div class="panel fieldset">
          <div><h2>Difficulty</h2>
            <div class="seg" role="radiogroup" aria-label="Difficulty" id="diffs">${DIFFS.map(d => `<button type="button" class="chip" role="radio" data-d="${d}" aria-checked="${cfg.diff === d}">${d === 'custom' ? 'Custom' : PRESETS[d].label}</button>`).join('')}</div>
            <p class="muted" id="note" style="margin:10px 0 0"></p></div>
          <div><h2>Customise</h2>
            <div class="fields">
              <div class="field"><label for="f-items">Questions</label><input id="f-items" type="number" min="3" max="${game.maxItems || 60}" value="${cfg.items}" inputmode="numeric"></div>
              <div class="field"><label for="f-timer">Timer</label><select id="f-timer"><option value="round">Whole round</option><option value="question">Each question</option><option value="off">No timer</option></select></div>
              <div class="field"><label for="f-time" id="l-time">Seconds</label><input id="f-time" type="number" min="5" max="900" value="${cfg.time}" inputmode="numeric"></div>
              <div class="field"><label for="f-lives">Lives</label><input id="f-lives" type="number" min="1" max="20" value="${cfg.lives}" inputmode="numeric"><label class="toggle" style="margin-top:6px;font-size:.85rem;font-weight:600"><input type="checkbox" id="f-unl" ${cfg.unl ? 'checked' : ''}> Unlimited lives</label></div>
            </div>
          </div>
          ${game.cont === false ? '' : `<div><h2>Region</h2><div class="seg" id="conts">${conts.map(c => `<button type="button" class="chip blue" data-c="${c}" aria-pressed="${cfg.cont === c}">${c === 'All' ? 'Whole world' : c}</button>`).join('')}</div></div>`}
          ${(game.options || []).map(o => `<div class="field"><label for="x-${o.id}">${esc(o.label)}</label><select id="x-${o.id}">${o.choices.map(([v, l]) => `<option value="${esc(v)}" ${String(cfg.extra[o.id] || '') === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${o.hint ? `<div class="hint">${esc(o.hint)}</div>` : ''}</div>`).join('')}
          <div class="row"><label class="toggle"><input type="checkbox" id="t-smart" ${NB.S.data.smart ? 'checked' : ''}> Smart review <span class="muted" style="font-weight:500">(ask what you miss more often)</span></label>
          <label class="toggle"><input type="checkbox" id="t-sound" ${NB.S.data.sound ? 'checked' : ''}> Sound</label></div>
          <div class="row"><button class="btn primary big" id="start" type="button">Start round</button><span class="faint" id="startnote"></span></div>
        </div>
        <aside class="grid" style="gap:16px">
          <div class="panel flat"><h2>How scoring works</h2>
            <ul class="muted" style="margin:0;padding-left:1.1em;line-height:1.7">
              <li>Each right answer scores 100 points.</li>
              <li>Chain right answers for a streak bonus of up to +100.</li>
              <li>Difficulty multiplies points: Easy ×1, Medium ×1.5, Hard ×2.</li>
              <li>A wrong answer costs a life and resets your streak.</li>
              <li>Use <b>50:50</b> twice per round (−30 points each time).</li>
              <li>Finish with time left for a bonus, and a flawless round earns +200.</li>
            </ul></div>
          <div class="panel flat"><h2>Your best scores</h2><div id="mini"></div></div>
        </aside>
      </div>
    </div>`;
    const el = id => $('#' + id, host);
    const sync = () => {
      el('f-timer').value = cfg.timer; el('f-items').value = cfg.items; el('f-time').value = cfg.time; el('f-lives').value = cfg.lives; el('f-unl').checked = cfg.unl; el('f-lives').disabled = cfg.unl;
      el('f-time').disabled = cfg.timer === 'off';
      el('l-time').textContent = cfg.timer === 'question' ? 'Seconds per question' : (cfg.timer === 'round' ? 'Seconds for the round' : 'Seconds (timer off)');
      $$('#diffs .chip', host).forEach(b => b.setAttribute('aria-checked', String(b.dataset.d === cfg.diff)));
      el('note').textContent = describe(cfg) + (cfg.diff === 'custom' ? '' : ' — preset');
      const list = NB.board(game.id, cfg.diff).slice(0, 5);
      el('mini').innerHTML = list.length ? `<ol class="board-mini">${list.map((s, i) => `<li><span class="rk">${i + 1}</span><span>${esc(s.name || 'Player')}</span><b class="num">${fmt(s.s)}</b></li>`).join('')}</ol>` : `<p class="muted" style="margin:0">No ${cfg.diff === 'custom' ? 'custom' : PRESETS[cfg.diff].label} scores yet. Play a round to set the first.</p>`;
    };
    const setPreset = d => { cfg.diff = d; if (PRESETS[d]) { Object.assign(cfg, { items: PRESETS[d].items, time: PRESETS[d].time, lives: PRESETS[d].lives, timer: 'round', unl: false }); } sync(); };
    $('#diffs', host).addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { setPreset(b.dataset.d); } });
    const num = (id, key, lo, hi) => el(id).addEventListener('input', () => { const v = parseInt(el(id).value, 10); if (!isNaN(v)) { cfg[key] = NB.clamp(v, lo, hi); cfg.diff = 'custom'; $$('#diffs .chip', host).forEach(b => b.setAttribute('aria-checked', String(b.dataset.d === 'custom'))); el('note').textContent = describe(cfg); } });
    num('f-items', 'items', 3, game.maxItems || 60); num('f-time', 'time', 5, 900); num('f-lives', 'lives', 1, 20);
    el('f-timer').addEventListener('change', () => { cfg.timer = el('f-timer').value; cfg.diff = 'custom'; if (cfg.timer === 'question' && cfg.time > 60) cfg.time = 10; if (cfg.timer === 'round' && cfg.time < 20) cfg.time = 60; sync(); });
    el('f-unl').addEventListener('change', () => { cfg.unl = el('f-unl').checked; cfg.diff = 'custom'; sync(); });
    const ct = $('#conts', host);
    if (ct) ct.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cfg.cont = b.dataset.c; $$('#conts .chip', host).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    (game.options || []).forEach(o => el('x-' + o.id).addEventListener('change', () => { cfg.extra[o.id] = el('x-' + o.id).value; }));
    el('t-smart').addEventListener('change', () => { NB.S.data.smart = el('t-smart').checked; NB.S.save(); });
    el('t-sound').addEventListener('change', () => { NB.S.data.sound = el('t-sound').checked; NB.S.save(); if (NB.S.data.sound) NB.sfx('ok'); });
    el('start').addEventListener('click', () => {
      cfg.items = NB.clamp(parseInt(el('f-items').value, 10) || 15, 3, game.maxItems || 60);
      NB.S.data.cfg[game.id] = JSON.parse(JSON.stringify(cfg)); NB.S.save();
      NB.play(game, cfg);
    });
    sync();
  };

  /* ---------- play ---------- */
  NB.defaultPrepare = function (game, ctx) {
    const pool = ctx.base.filter(c => !game.eligible || game.eligible(c));
    return NB.sample(pool, Math.min(ctx.cfg.items, pool.length), ctx.rng, ctx.smart);
  };

  NB.play = async function (game, cfg, opts) {
    opts = opts || {};
    const host = NB.view();
    host.innerHTML = '<div class="wrap sect"><div class="spin" role="status" aria-label="Loading"></div><p class="muted" style="text-align:center">Getting your round ready…</p></div>';
    try {
      await NB.ensure('countries', ...(game.needs || []));
      let base = NB.C;
      if (cfg.cont && cfg.cont !== 'All' && game.cont !== false) base = base.filter(c => c.c === cfg.cont);
      if (opts.only) base = base.filter(c => opts.only.includes(c.a));
      const rng = opts.seed != null ? NB.mulberry(opts.seed) : Math.random;
      const ctx = { cfg, rng, base, pool: base.length >= 8 ? base : NB.C, smart: opts.seed == null && NB.S.data.smart, extra: cfg.extra || {}, opts };
      const items = await (game.prepare ? game.prepare(ctx) : NB.defaultPrepare(game, ctx));
      if (!items || !items.length) throw new Error('No questions available for these settings.');
      runRound(game, cfg, ctx, items, opts);
    } catch (e) {
      console.error(e); document.body.classList.remove('playing');
      host.innerHTML = `<div class="wrap sect"><div class="notice err"><b>Could not start this round.</b><br>${esc(e.message || 'Unknown error')}<div class="row" style="margin-top:12px"><a class="btn" href="#play-${game.id}">Back to settings</a><a class="btn" href="#games">All games</a></div></div></div>`;
    }
  };

  function runRound(game, cfg, ctx, items, opts) {
    const host = NB.view(); NB.setTitle(game.name); window.scrollTo({ top: 0, behavior: 'instant' }); document.body.classList.add('playing');
    const diffMult = PRESETS[cfg.diff] ? PRESETS[cfg.diff].mult : 1;
    const R = { game, cfg, ctx, items, i: 0, score: 0, streak: 0, bestStreak: 0, correctN: 0, asked: 0, mistakes: 0, lives: cfg.unl ? Infinity : cfg.lives, timer: cfg.timer, qtime: cfg.time, clock: cfg.timer === 'off' ? Infinity : cfg.time, mult: diffMult, hints: 2, paused: false, feedback: false, over: false, answered: false, elapsed: 0, log: [], q: null, hinted: false, ext: {}, daily: !!opts.daily, startedAt: Date.now() };
    host.innerHTML = `
    <section class="wrap round" aria-label="${esc(game.name)} round">
      <div class="hud">
        <div class="grp"><button class="btn ghost sm" id="r-quit" type="button">End</button><button class="btn ghost sm" id="r-pause" type="button">Pause</button></div>
        <div class="hud-stats">
          <div class="hs"><span>Item</span><b id="h-q">1/${items.length}</b></div>
          <div class="hs"><span>Score</span><b id="h-s">0</b></div>
          <div class="hs" id="h-kbox"><span>Streak</span><b id="h-k">0</b></div>
          <div class="hs lives"><span>Lives</span><b class="hearts" id="h-l"></b></div>
        </div>
      </div>
      <div class="timer" id="r-timer"><div class="track"><div class="bar" id="r-bar"></div></div><b id="r-num"></b></div>
      <div class="stage" id="stage">
        <div style="text-align:center"><span class="tagline" id="r-tag"></span></div>
        <div class="media" id="r-media"></div><div id="r-text"></div>
        <div class="opts" id="r-opts" role="group" aria-label="Answers"></div>
        <div class="fact" id="r-fact" aria-live="polite"></div>
      </div>
      <div class="round-foot"><button class="btn sm" id="r-hint" type="button"></button><span id="r-keys">Tip: press 1–4 to answer · H for 50:50 · P to pause</span></div>
    </section>`;
    const E = id => $('#' + id, host);
    const stage = E('stage'), media = E('r-media'), textEl = E('r-text'), optsEl = E('r-opts'), factEl = E('r-fact');
    R.mediaEl = media; R.stageEl = stage;
    let raf = 0, fbTimer = 0;

    const hud = () => {
      E('h-q').textContent = Math.min(R.i + 1, items.length) + '/' + items.length;
      E('h-s').textContent = fmt(R.score); E('h-k').textContent = R.streak; E('h-kbox').classList.toggle('hot', R.streak >= 3);
      E('h-l').textContent = R.lives === Infinity ? '∞' : (R.lives > 5 ? '♥×' + R.lives : ('♥'.repeat(Math.max(0, R.lives)) || '–'));
      const hb = E('r-hint'); hb.textContent = '50:50 · ' + R.hints + ' left'; hb.disabled = R.hints <= 0 || R.answered || R.paused;
    };
    const hudTimer = () => {
      const t = E('r-timer');
      if (R.timer === 'off') { E('r-bar').style.width = '100%'; E('r-num').textContent = '∞'; t.classList.remove('low'); return; }
      const total = R.timer === 'round' ? cfg.time : R.qtime;
      E('r-bar').style.width = (NB.clamp(R.clock / total, 0, 1) * 100).toFixed(1) + '%'; E('r-num').textContent = mmss(R.clock);
      t.classList.toggle('low', R.clock / total < 0.25);
    };
    R.hud = hud;
    const cleanup = () => { cancelAnimationFrame(raf); clearTimeout(fbTimer); document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); };
    NB.onLeave(() => { if (!R.over) { R.over = true; try { game.end && game.end(R); } catch (e) { /* ignore */ } } cleanup(); });

    function renderQ() {
      const q = R.q;
      E('r-tag').textContent = q.tag || '';
      if (!game.persistMedia) media.innerHTML = q.media || '';
      textEl.innerHTML = q.text || '';
      factEl.innerHTML = '';
      optsEl.innerHTML = ''; optsEl.className = 'opts' + ((q.options || []).length > 4 ? ' three' : '');
      if (q.kind === 'choice') {
        q.options.forEach((o, idx) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'opt pop'; b.dataset.i = idx;
          b.innerHTML = `<kbd>${idx + 1}</kbd><span>${esc(o.label)}</span>`;
          b.addEventListener('click', () => choose(idx));
          optsEl.appendChild(b);
        });
      }
      if (q.after) q.after(R);
      R.answered = false; R.feedback = false; R.hinted = false; hud(); hudTimer();
    }
    function next() {
      if (R.over) return;
      if (R.i >= items.length) return finish('done');
      R.q = game.make(items[R.i], ctx, R);
      if (R.timer === 'question') R.clock = R.qtime;
      R.last = performance.now();
      renderQ();
    }
    function choose(idx) {
      if (R.answered || R.over || R.paused) return;
      const q = R.q, o = q.options[idx]; if (!o) return;
      resolve(!!o.ok, { pick: o.label, idx });
    }
    function award(ok) {
      if (!ok) { R.streak = 0; R.mistakes++; if (R.lives !== Infinity) R.lives--; NB.sfx('bad'); return 0; }
      R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
      let pts = 100 + Math.min(R.streak - 1, 10) * 10;
      if (R.timer === 'question') pts += Math.round(50 * R.clock / R.qtime);
      pts = Math.round(pts * R.mult); if (R.hinted) pts = Math.max(20, pts - 30);
      R.score += pts; R.correctN++; NB.sfx('ok'); return pts;
    }
    function resolve(ok, meta) {
      if (R.answered || R.over) return; meta = meta || {};
      R.answered = true; R.feedback = true; R.asked++;
      const q = R.q, pts = award(ok);
      R.log.push({ code: q.code || null, ok, rev: q.rev || null, pick: meta.pick || null, timeout: !!meta.timeout });
      if (q.kind === 'choice') {
        $$('.opt', optsEl).forEach((b, idx) => { b.disabled = true; const o = q.options[idx]; if (o.ok) b.classList.add('ok'); else if (idx === meta.idx) b.classList.add('bad'); else b.classList.add('dim'); });
      }
      if (q.reveal) q.reveal(R, ok, meta);
      const lead = meta.timeout ? '<b>Time is up.</b> ' : '';
      factEl.innerHTML = lead + (q.fact || '') + (ok ? ` <span class="pts">+${pts}</span>` : '') + (ok ? '' : ' <button class="btn sm" id="r-cont" type="button">Continue ⏎</button>');
      const cont = $('#r-cont', factEl); if (cont) cont.addEventListener('click', proceed);
      hud();
      clearTimeout(fbTimer); fbTimer = setTimeout(proceed, ok ? 750 : 2600);
    }
    R.submit = resolve;
    function proceed() {
      if (!R.feedback || R.over) return;
      clearTimeout(fbTimer); R.feedback = false;
      if (R.lives <= 0) return finish('lives');
      R.i++; if (R.i >= items.length) return finish('done');
      next();
    }
    function hint() {
      if (R.hints <= 0 || R.answered || R.hinted || R.paused || R.over) return;
      const q = R.q;
      if (q.kind === 'choice') {
        const wrong = q.options.map((o, i) => ({ o, i })).filter(x => !x.o.ok && !x.o.gone);
        const hideN = q.options.length >= 6 ? 3 : (q.options.length >= 4 ? 2 : 0);
        if (!hideN || wrong.length <= 1) { NB.toast('No 50:50 here'); return; }
        NB.shuffle(wrong).slice(0, Math.min(hideN, wrong.length - 1)).forEach(x => { x.o.gone = true; const b = optsEl.children[x.i]; b.disabled = true; b.classList.add('gone'); });
      } else if (q.hint) { q.hint(R); } else { NB.toast('No hint for this one'); return; }
      R.hints--; R.hinted = true; hud();
    }
    function togglePause(force) {
      if (R.over || R.feedback) return;
      R.paused = force != null ? force : !R.paused;
      E('r-pause').textContent = R.paused ? 'Resume' : 'Pause';
      let ov = $('.overlay', stage);
      if (R.paused && !ov) {
        ov = document.createElement('div'); ov.className = 'overlay'; ov.innerHTML = '<div><h2>Paused</h2><p class="muted">The clock is stopped and the question is hidden.</p><button class="btn primary" type="button">Resume</button></div>';
        ov.querySelector('button').addEventListener('click', () => togglePause(false)); stage.appendChild(ov);
      } else if (!R.paused && ov) ov.remove();
      R.last = performance.now(); hud();
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (R.feedback && (k === 'Enter' || k === ' ')) { e.preventDefault(); proceed(); return; }
      if (k === 'p' || k === 'P') { togglePause(); return; }
      if (k === 'h' || k === 'H') { hint(); return; }
      if (/^[1-6]$/.test(k) && R.q && R.q.kind === 'choice') { const idx = +k - 1; if (R.q.options[idx] && !R.q.options[idx].gone) choose(idx); }
    }
    const onVis = () => { if (document.hidden && !R.over) togglePause(true); };
    function tick(now) {
      if (R.over) return; raf = requestAnimationFrame(tick);
      const dt = Math.min(0.25, (now - R.last) / 1000); R.last = now;
      if (R.paused || R.feedback || !R.q) return;
      R.elapsed += dt;
      if (R.timer === 'off') return;
      const before = Math.ceil(R.clock); R.clock -= dt;
      if (R.clock <= 5 && Math.ceil(R.clock) !== before && R.clock > 0) NB.sfx('tick');
      if (R.clock <= 0) {
        R.clock = 0; hudTimer();
        if (R.timer === 'round') finish('time'); else resolve(false, { timeout: true });
        return;
      }
      hudTimer();
    }

    E('r-quit').addEventListener('click', () => finish('quit'));
    E('r-pause').addEventListener('click', () => togglePause());
    E('r-hint').addEventListener('click', hint);
    stage.addEventListener('click', e => { if (R.feedback && !e.target.closest('button,a') && !e.target.closest('.worldmap')) proceed(); });
    document.addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onVis);

    async function finish(reason) {
      if (R.over) return; R.over = true; cleanup(); document.body.classList.remove('playing');
      try { game.end && game.end(R); } catch (e) { /* ignore */ }
      let bonus = 0, perfect = 0;
      if (reason === 'done') {
        if (R.timer === 'round') bonus = Math.round(R.clock * 5 * R.mult);
        if (R.mistakes === 0 && items.length >= 5) perfect = Math.round(200 * R.mult);
      }
      R.timeBonus = bonus; R.perfectBonus = perfect; R.score += bonus + perfect; R.reason = reason;
      NB.sfx(reason === 'done' ? 'win' : 'lose');
      const sum = record(R);
      showResults(R, sum);
    }
    R.finish = finish;

    // game-specific one-time setup (globe, map) before the first question
    (async () => {
      try { if (game.start) await game.start(R, media); }
      catch (e) { console.error(e); R.over = true; cleanup(); document.body.classList.remove('playing'); host.innerHTML = `<div class="wrap sect"><div class="notice err"><b>${esc(game.name)} could not start.</b><br>${esc(e.message === 'webgl' ? 'Your browser does not support 3D graphics (WebGL), so the globe cannot be drawn. Try another browser or device.' : (e.message || 'Unexpected error'))}<div class="row" style="margin-top:12px"><a class="btn" href="#games">Pick another game</a></div></div></div>`; return; }
      R.last = performance.now(); next(); raf = requestAnimationFrame(tick);
    })();
  }

  /* ---------- saving progress ---------- */
  const BADGES = [
    { id: 'first', ic: '🏔️', n: 'First Steps', d: 'Finish your first round', t: (D) => D.rounds >= 1 },
    { id: 'streak10', ic: '🔥', n: 'Hot Streak', d: 'Answer 10 in a row in one round', t: (D, R) => R.bestStreak >= 10 },
    { id: 'flawless', ic: '💎', n: 'Flawless', d: 'Finish a round of 10+ with no mistakes', t: (D, R) => R.reason === 'done' && R.mistakes === 0 && R.items.length >= 10 },
    { id: 'hard', ic: '🧗', n: 'Nerves of Steel', d: 'Finish a Hard round', t: (D, R) => R.reason === 'done' && R.cfg.diff === 'hard' },
    { id: 'flags30', ic: '🚩', n: 'Flag Collector', d: '30 flags guessed right', t: D => (D.games.flag ? D.games.flag.correct : 0) >= 30 },
    { id: 'quiz50', ic: '🧠', n: 'Trivia Buff', d: '50 trivia answers right', t: D => (D.games.trivia ? D.games.trivia.correct : 0) >= 50 },
    { id: 'allgames', ic: '🧭', n: 'Explorer', d: 'Try 8 different games', t: D => Object.keys(D.games).length >= 8 },
    { id: 'conts', ic: '🌍', n: 'Globetrotter', d: 'Get 3+ right in every continent', t: D => NB.CONTS.every(ct => NB.C.filter(c => c.c === ct && ((D.mastery[c.a] || {}).c || 0) >= 1).length >= 3) },
    { id: 'rounds25', ic: '🎒', n: 'Sherpa', d: 'Play 25 rounds', t: D => D.rounds >= 25 },
    { id: 'days3', ic: '📅', n: 'Regular', d: 'Play on 3 different days', t: D => Object.keys(D.days).length >= 3 },
    { id: 'week', ic: '⚡', n: 'Week Wanderer', d: 'Keep a 7-day streak', t: () => NB.S.streakDays() >= 7 },
    { id: 'mast50', ic: '🗺️', n: 'Cartographer', d: 'Know 50 countries well', t: D => NB.C.filter(c => NB.S.masteryOf(c.a).state === 'known').length >= 50 }
  ];
  NB.BADGES = BADGES;

  function record(R) {
    const D = NB.S.data, g = R.game, now = Date.now();
    D.rounds++; D.asked += R.asked; D.correct += R.correctN;
    const gs = D.games[g.id] = D.games[g.id] || { plays: 0, asked: 0, correct: 0, best: {}, secs: 0 };
    gs.plays++; gs.asked += R.asked; gs.correct += R.correctN; gs.secs += Math.round(R.elapsed);
    const dk = R.cfg.diff; gs.best[dk] = Math.max(gs.best[dk] || 0, R.score);
    R.log.forEach(l => { if (!l.code) return; const m = D.mastery[l.code] = D.mastery[l.code] || { s: 0, c: 0, t: 0 }; m.s++; if (l.ok) m.c++; m.t = now; });
    const day = NB.dayKey(); D.days[day] = (D.days[day] || 0) + 1;
    const xp = Math.round(R.score / 10 + R.correctN * 5); const before = NB.S.level().lvl; D.xp += xp; const after = NB.S.level().lvl;
    let entry = null, rank = 0;
    if (R.score > 0 && R.asked >= 3 && !R.opts_nosave) {
      entry = { g: g.id, d: dk, s: R.score, n: R.asked, c: R.correctN, t: now, name: D.name || 'Player' };
      rank = addScore(entry);
    }
    if (R.daily) { const prev = D.daily[day]; if (!prev || R.score > prev.s) D.daily[day] = { s: R.score, c: R.correctN, n: R.asked }; }
    const fresh = [];
    BADGES.forEach(b => { if (!D.badges[b.id]) { let ok = false; try { ok = b.t(D, R); } catch (e) { /* ignore */ } if (ok) { D.badges[b.id] = now; fresh.push(b); } } });
    NB.S.save(); NB.updatePill();
    return { xp, entry, rank, fresh, levelUp: after > before ? after : 0 };
  }

  /* ---------- results ---------- */
  function showResults(R, sum) {
    const host = NB.view(), g = R.game, acc = R.asked ? Math.round(100 * R.correctN / R.asked) : 0;
    const title = { done: 'Round complete', time: "Time's up", lives: 'Out of lives', quit: 'Round ended' }[R.reason];
    const stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    const diffLabel = PRESETS[R.cfg.diff] ? PRESETS[R.cfg.diff].label : 'Custom';
    const wrong = R.log.filter(l => !l.ok);
    const shareTxt = `I scored ${fmt(R.score)} in ${g.name} (${diffLabel}) on Nepbhugol: ${R.correctN}/${R.asked} right, best streak ${R.bestStreak}.`;
    host.innerHTML = `
    <div class="wrap sect"><div class="panel result" style="max-width:820px;margin-inline:auto">
      <span class="eyebrow">${esc(g.name)} · ${diffLabel}${R.daily ? ' · Daily challenge' : ''}</span>
      <h1 style="margin:8px 0 6px">${title}</h1>
      <div aria-label="${stars} of 3 stars" style="font-size:1.8rem;letter-spacing:6px;color:var(--gold)">${'★'.repeat(stars)}<span style="color:var(--line2)">${'★'.repeat(3 - stars)}</span></div>
      <div class="score" id="res-score">${fmt(R.score)}</div><div class="muted">points${R.timeBonus || R.perfectBonus ? ` (includes ${R.timeBonus ? fmt(R.timeBonus) + ' time bonus' : ''}${R.timeBonus && R.perfectBonus ? ' and ' : ''}${R.perfectBonus ? fmt(R.perfectBonus) + ' flawless bonus' : ''})` : ''}</div>
      <div class="res-grid">
        <div><b>${R.correctN}/${R.asked}</b><span>Correct</span></div><div><b>${acc}%</b><span>Accuracy</span></div>
        <div><b>${R.bestStreak}</b><span>Best streak</span></div><div><b>${mmss(R.elapsed)}</b><span>Time played</span></div>
        <div><b>+${sum.xp}</b><span>XP earned</span></div>${sum.rank ? `<div><b>#${sum.rank}</b><span>On your board</span></div>` : ''}
      </div>
      ${sum.levelUp ? `<p class="badge-new">⬆️ Level ${sum.levelUp} reached</p>` : ''}
      ${sum.fresh.map(b => `<span class="badge-new">${b.ic} Badge unlocked: ${esc(b.n)}</span>`).join('')}
      ${sum.entry ? `<div class="field" style="max-width:320px;margin:18px auto 0;text-align:left"><label for="nick">Name on your scoreboard</label><input id="nick" maxlength="20" value="${esc(sum.entry.name)}" autocomplete="nickname"><div class="hint">Saved only in this browser.</div></div>` : ''}
      <div class="row" style="justify-content:center;margin-top:22px">
        <button class="btn primary" id="again" type="button">Play again</button>
        <button class="btn" id="settings" type="button">Change settings</button>
        <button class="btn" id="share" type="button">Copy result</button>
        <a class="btn" href="#scores-${g.id}">Scoreboard</a>
        <a class="btn" href="#home">Home</a>
      </div>
      ${wrong.length ? `<h2 style="margin-top:34px;text-align:left">Review your misses <span class="pill">${wrong.length}</span></h2><div class="review" id="review"></div>` : (R.asked ? '<p class="muted" style="margin-top:26px">No mistakes to review. Nicely done.</p>' : '')}
    </div></div>`;
    const rv = $('#review', host);
    if (rv) wrong.forEach(l => {
      const row = document.createElement('div'); row.className = 'it';
      const hasFlag = l.code && NB.flags && NB.flags[l.code];
      row.innerHTML = (hasFlag ? NB.flagImg(l.code, '', '') : '') + `<div><b>${esc(l.rev ? l.rev.a : '—')}</b><small>${esc(l.rev ? l.rev.q : '')}${l.timeout ? ' · ran out of time' : (l.pick ? ' · you chose ' + esc(l.pick) : '')}</small></div>`;
      rv.appendChild(row);
    });
    const nick = $('#nick', host);
    if (nick) nick.addEventListener('change', () => { const v = nick.value.trim().slice(0, 20) || 'Player'; sum.entry.name = v; NB.S.data.name = v; NB.S.save(); NB.toast('Name saved'); });
    $('#share', host).addEventListener('click', () => NB.copy(shareTxt, 'Result copied'));
    $('#again', host).addEventListener('click', () => NB.play(g, R.cfg, R.ctx.opts));
    $('#settings', host).addEventListener('click', () => NB.go('play-' + g.id));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* quick-start helpers used by the home page */
  NB.startDaily = function () {
    const day = NB.dayKey();
    NB.play(NB.games.mixed, { diff: 'medium', items: 15, time: 90, lives: 3, timer: 'round', cont: 'All', unl: false, extra: {} }, { seed: NB.hashStr('nepbhugol-' + day), daily: true });
  };
  NB.PLAY_QUICK = function (id, diff) {
    const game = NB.games[id]; const cfg = getCfg(game); Object.assign(cfg, { diff }, PRESETS[diff], { timer: 'round', unl: false }); NB.play(game, cfg);
  };
})(window.NB);
