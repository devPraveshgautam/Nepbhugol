/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol geography news: headlines from the internet, cached on the device for 6 hours */
(function (NB) {
  'use strict';
  const KEY = 'nb-news-v1', TTL = 6 * 3600e3;
  const GD = 'https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&format=json&maxrecords=12&sort=datedesc&timespan=3d&query=' +
    encodeURIComponent('(geography OR earthquake OR volcano OR glacier OR cyclone OR "world heritage" OR "national park") sourcelang:english');
  const USGS = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson';
  const EONET = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=6';

  async function getJSON(url, ms) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 9000);
    try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error(r.status); return JSON.parse(await r.text()); }
    finally { clearTimeout(t); }
  }
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  const okUrl = u => typeof u === 'string' && /^https:\/\//i.test(u);

  async function fetchAll() {
    const [g, q, e] = await Promise.allSettled([getJSON(GD), getJSON(USGS), getJSON(EONET)]);
    const out = [], seen = new Set();
    const add = (t, u, s) => { t = clean(t); const k = t.toLowerCase(); if (t.length < 12 || !okUrl(u) || seen.has(k)) return; seen.add(k); out.push({ t, u, s }); };
    if (g.status === 'fulfilled') (g.value.articles || []).slice(0, 8).forEach(a => add(a.title, a.url, a.domain));
    if (q.status === 'fulfilled') (q.value.features || []).slice(0, 3).forEach(f => add('Earthquake: ' + (f.properties.title || ''), f.properties.url, 'USGS'));
    if (e.status === 'fulfilled') (e.value.events || []).slice(0, 3).forEach(ev => { const src = (ev.sources || []).find(x => okUrl(x.url)); if (src) add((ev.categories && ev.categories[0] ? ev.categories[0].title + ': ' : '') + ev.title, src.url, 'NASA EONET'); });
    return out.slice(0, 14);
  }

  NB.news = async function () {
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < TTL && c.items && c.items.length) return c.items; } catch (e) { /* ignore */ }
    const items = await fetchAll();
    if (items.length) { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), items })); } catch (e) { /* ignore */ } return items; }
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.items) return c.items; } catch (e) { /* ignore */ }
    return [];
  };

  /* fills a placeholder bar; removes it when nothing could be loaded */
  NB.mountNews = async function (bar) {
    let items = [];
    try { items = await NB.news(); } catch (e) { items = []; }
    if (!bar.isConnected) return;
    if (!items.length) { bar.remove(); return; }
    const li = items.map(i => `<a href="${NB.esc(i.u)}" target="_blank" rel="noopener noreferrer">${NB.esc(i.t)}${i.s ? ` <small>${NB.esc(i.s)}</small>` : ''}</a>`).join('');
    bar.innerHTML = `<span class="nb-label">Geo news</span><div class="nb-track"><div class="nb-run" id="nb-run">${li}<span aria-hidden="true" class="nb-dup">${li}</span></div></div>`;
    bar.classList.add('ready');
    const run = NB.$('#nb-run', bar); run.style.setProperty('--dur', Math.max(40, items.length * 7) + 's');
  };
})(window.NB);
