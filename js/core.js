/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol core: helpers, local progress store, sound, router */
(function () {
  'use strict';
  const NB = (window.NB = {});

  NB.$ = (s, r) => (r || document).querySelector(s);
  NB.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  NB.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  NB.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  NB.fmt = n => Math.round(n).toLocaleString('en-US');
  NB.mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  NB.dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  NB.mulberry = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  NB.hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  NB.shuffle = (arr, rng) => { rng = rng || Math.random; const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  NB.pick = (arr, rng) => arr[Math.floor((rng || Math.random)() * arr.length)];

  /* ---------- local progress (browser localStorage only) ---------- */
  const KEY = 'nepbhugol-progress-v1';
  const fresh = () => ({ v: 1, created: Date.now(), name: '', xp: 0, rounds: 0, asked: 0, correct: 0, games: {}, mastery: {}, scores: [], days: {}, badges: {}, daily: {}, cfg: {}, sound: true, smart: true });
  let mem = null; // fallback when storage is blocked
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(fresh(), JSON.parse(raw));
    } catch (e) { /* storage blocked */ }
    return fresh();
  }
  const S = NB.S = { data: load() };
  S.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e) { mem = S.data; } };
  S.reset = function () { S.data = fresh(); S.save(); updatePill(); };
  S.exportText = () => JSON.stringify(S.data);
  S.importText = function (txt) {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('Not a Nepbhugol backup.');
    const base = fresh();
    for (const k of Object.keys(base)) {
      if (k in o && typeof o[k] === typeof base[k]) base[k] = o[k];
    }
    S.data = base; S.save(); updatePill();
  };
  S.level = function () {
    const xp = S.data.xp;
    const lvl = Math.floor(Math.sqrt(xp / 120)) + 1;
    const lo = 120 * (lvl - 1) * (lvl - 1), hi = 120 * lvl * lvl;
    return { lvl, xp, lo, hi, pct: NB.clamp((xp - lo) / (hi - lo), 0, 1) };
  };
  S.streakDays = function () {
    const d = S.data.days; let n = 0; const t = new Date();
    if (!d[NB.dayKey(t)]) t.setDate(t.getDate() - 1); // today may not be played yet
    while (d[NB.dayKey(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  };
  S.masteryOf = function (a2) {
    const m = S.data.mastery[a2];
    if (!m || !m.s) return { state: 'new', acc: 0, s: 0, c: 0 };
    const acc = m.c / m.s;
    const state = m.s >= 3 && acc >= 0.8 ? 'known' : (m.s >= 2 && acc < 0.5 ? 'weak' : 'learning');
    return { state, acc, s: m.s, c: m.c };
  };
  function updatePill() { const p = NB.$('#lvlPill'); if (p) p.textContent = 'Lv ' + S.level().lvl; }
  NB.updatePill = updatePill;

  /* ---------- sound (tiny synth beeps, only after user interaction) ---------- */
  let ac;
  NB.sfx = function (kind) {
    if (!S.data.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const seq = { ok: [[660, 0, .09], [880, .09, .12]], bad: [[200, 0, .22]], win: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1046, .3, .22]], lose: [[330, 0, .15], [247, .16, .25]], tick: [[900, 0, .04]] }[kind] || [];
      const t0 = ac.currentTime;
      for (const [f, d, l] of seq) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = kind === 'bad' || kind === 'lose' ? 'sawtooth' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.09, t0 + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + l);
        o.connect(g); g.connect(ac.destination); o.start(t0 + d); o.stop(t0 + d + l + 0.02);
      }
    } catch (e) { /* audio unavailable */ }
  };

  NB.toast = function (msg) {
    const old = NB.$('.toast'); if (old) old.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  };
  NB.copy = async function (text, okMsg) {
    try { await navigator.clipboard.writeText(text); NB.toast(okMsg || 'Copied'); return true; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
      ta.remove(); NB.toast(ok ? (okMsg || 'Copied') : 'Press Ctrl+C to copy'); return ok;
    }
  };
  NB.loadScript = function (src) {
    NB._scripts = NB._scripts || {};
    if (NB._scripts[src]) return NB._scripts[src];
    return (NB._scripts[src] = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete NB._scripts[src]; rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    }));
  };

  /* ---------- router (hash based: #home, #play-flag, #explore-np ...) ---------- */
  NB.routes = {}; let cleanups = [];
  NB.onLeave = fn => cleanups.push(fn);
  NB.view = () => NB.$('#view');
  NB.go = name => { if (location.hash === '#' + name) render(); else location.hash = '#' + name; };
  NB.quietHash = name => { try { history.replaceState(null, '', '#' + name); } catch (e) { /* ignore */ } };
  let renderToken = 0;
  async function render() {
    const raw = (location.hash || '#home').slice(1) || 'home';
    const i = raw.indexOf('-');
    const base = i < 0 ? raw : raw.slice(0, i), arg = i < 0 ? '' : raw.slice(i + 1);
    document.body.classList.remove('playing');
    cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = [];
    const host = NB.view(); const token = ++renderToken;
    const fn = NB.routes[base] || NB.routes.home;
    NB.$$('[data-nav]').forEach(a => { if (a.dataset.nav === (base === 'play' ? 'games' : base)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const nav = NB.$('#nav'); if (nav) nav.classList.remove('open'); const mb = NB.$('#menuBtn'); if (mb) mb.setAttribute('aria-expanded', 'false');
    host.innerHTML = '<div class="wrap"><div class="spin" role="status" aria-label="Loading"></div></div>';
    window.scrollTo({ top: 0, behavior: 'instant' });
    try { await fn(host, arg, () => token === renderToken); }
    catch (e) {
      console.error(e);
      if (token === renderToken) host.innerHTML = '<div class="wrap sect"><div class="notice err"><b>Something went wrong loading this page.</b><br>Check your connection and <a href="#home">go back home</a>, or reload.</div></div>';
    }
  }
  NB.render = render;
  NB.setTitle = t => { document.title = t ? t + ' · Nepbhugol' : 'Nepbhugol'; };
  window.addEventListener('hashchange', render);
})();
