/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol maps: flat zoomable world map (d3) and 3D globe (globe.gl) */
(function (NB) {
  'use strict';
  const W = 960;
  const BOX = { Africa: [-20, -37, 55, 38], Asia: [25, -12, 150, 76], Europe: [-25, 34, 45, 72], 'North America': [-170, 6, -50, 74], 'South America': [-83, -57, -33, 14], Oceania: [110, -48, -145, 12] };

  function projectionFor(cont, H) {
    const p = d3.geoNaturalEarth1();
    if (!cont || cont === 'World' || !BOX[cont]) { p.rotate([-10, 0]).fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' }); return p; }
    if (cont === 'Oceania') p.rotate([-160, 0]);
    const [x0, y0, x1, y1] = BOX[cont], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    p.fitExtent([[8, 8], [W - 8, H - 8]], { type: 'MultiPoint', coordinates: [[x0, y0], [x0, y1], [x1, y1], [x1, y0], [mx, y0], [mx, y1], [x0, my], [x1, my]] });
    return p;
  }

  /* opts: { cont, onPick(a2), tooltip, pickable(c)->bool, colorOf(a2)->css|null } */
  NB.WorldMap = function (host, opts) {
    opts = opts || {};
    const H = opts.tall ? 1000 : 540;
    host.classList.add('mapbox');
    host.innerHTML = '<div class="map-tools"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="reset" aria-label="Reset view" style="font-size:.85rem">⟲</button></div>';
    const tip = document.createElement('div'); tip.className = 'map-tip'; tip.hidden = true; host.appendChild(tip);
    const svg = d3.select(host).append('svg').attr('class', 'worldmap').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', opts.label || 'World map');
    const g = svg.append('g');
    let zoom = d3.zoom().scaleExtent([1, 18]).translateExtent([[0, 0], [W, H]]).extent([[0, 0], [W, H]]).on('zoom', e => g.attr('transform', e.transform));
    svg.call(zoom).on('dblclick.zoom', null);
    let proj, cont = opts.cont || 'World', paths = {};
    const api = {};

    function draw(c) {
      cont = c || 'World'; proj = projectionFor(cont, H);
      const gp = d3.geoPath(proj).digits(1);
      g.selectAll('*').remove(); paths = {};
      const sel = [];
      for (const f of NB.feats) {
        if (f.id === '010') continue;
        const b = gp.bounds(f);
        if (!isFinite(b[0][0]) || b[1][0] < -10 || b[0][0] > W + 10 || b[1][1] < -10 || b[0][1] > H + 10) continue;
        const d = gp(f); if (!d) continue;
        sel.push([f, d]);
      }
      g.selectAll('path').data(sel).join('path').attr('d', d => d[1]).attr('class', d => {
        const c0 = d[0].a ? NB.byA[d[0].a] : null;
        let cl = 'land'; if (!c0) cl += ' terr'; else if (!opts.pickable || opts.pickable(c0)) cl += ' pick';
        return cl;
      }).each(function (d) { if (d[0].a) { paths[d[0].a] = this; this.dataset.a = d[0].a; } })
        .on('click', function (e, d) { if (d[0].a && this.classList.contains('pick') && opts.onPick) opts.onPick(d[0].a, e); })
        .on('mousemove', function (e, d) {
          if (!opts.tooltip) return;
          const c0 = d[0].a ? NB.byA[d[0].a] : null; const label = c0 ? c0.n : (d[0].properties && d[0].properties.name);
          if (!label) { tip.hidden = true; return; }
          const r = host.getBoundingClientRect(); tip.hidden = false; tip.textContent = label; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
        }).on('mouseleave', () => { tip.hidden = true; });
      api.recolor();
      svg.call(zoom.transform, d3.zoomIdentity);
    }
    api.recolor = function () {
      if (!opts.colorOf) return;
      for (const a in paths) { const col = opts.colorOf(a); paths[a].style.fill = col || ''; }
    };
    api.focus = c => draw(c);
    api.mark = (a2, cls) => { if (paths[a2]) paths[a2].classList.add(cls); };
    api.unmarkAll = () => { for (const a in paths) paths[a].classList.remove('sel', 'ok', 'bad', 'target'); g.selectAll('.hintring').remove(); };
    api.select = a2 => { for (const a in paths) paths[a].classList.remove('sel'); if (paths[a2]) { paths[a2].classList.add('sel'); } };
    api.ring = (lat, lng, r) => {
      const p = proj([lng, lat]); if (!p) return;
      g.append('circle').attr('class', 'hintring').attr('cx', p[0]).attr('cy', p[1]).attr('r', r || 70);
    };
    api.zoomTo = a2 => {
      const el = paths[a2]; if (!el) return;
      const b = el.getBBox(); const k = NB.clamp(0.5 / Math.max(b.width / W, b.height / H), 1, 14);
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      svg.transition().duration(550).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * cx, H / 2 - k * cy).scale(k));
    };
    api.reset = () => svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    host.querySelector('.map-tools').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.z === 'in') svg.transition().duration(200).call(zoom.scaleBy, 1.8);
      else if (b.dataset.z === 'out') svg.transition().duration(200).call(zoom.scaleBy, 1 / 1.8);
      else api.reset();
    });
    api.destroy = () => { svg.on('.zoom', null); host.innerHTML = ''; };
    draw(cont);
    return api;
  };

  /* ---------- 3D globe ---------- */
  const GLOBE_URL = 'https://cdn.jsdelivr.net/npm/globe.gl@2.35.0/dist/globe.gl.min.js';
  NB.webglOK = function () { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };

  NB.Globe = async function (host) {
    if (!NB.webglOK()) throw new Error('webgl');
    await NB.loadScript(GLOBE_URL);
    await NB.ensure('geo');
    host.innerHTML = '<div class="gnote">Drag to turn · scroll or pinch to zoom</div>';
    const w = () => host.clientWidth || 600, h = () => host.clientHeight || 380;
    const globe = Globe({ animateIn: false, rendererConfig: { antialias: true, alpha: true, powerPreference: 'high-performance' } })(host)
      .width(w()).height(h()).backgroundColor('rgba(0,0,0,0)')
      .globeImageUrl('img/earth.jpg').bumpImageUrl('img/bump.png')
      .atmosphereColor('#7fb0ff').atmosphereAltitude(0.17)
      .polygonCapColor(() => 'rgba(228,30,70,0.78)').polygonSideColor(() => 'rgba(228,30,70,0.55)').polygonStrokeColor(() => '#ff9fb0').polygonAltitude(0.008)
      .polygonsTransitionDuration(0)
      .pathPointLat(p => p[1]).pathPointLng(p => p[0]).pathColor(() => 'rgba(255,255,255,0.28)').pathStroke(null).pathTransitionDuration(0).pathPointAlt(0.0015)
      .ringColor(() => t => `rgba(255,90,120,${1 - t})`).ringMaxRadius(3.2).ringPropagationSpeed(2).ringRepeatPeriod(900)
      .ringLat(d => d.lat).ringLng(d => d.lng);
    const mesh = topojson.mesh(NB.topo110, NB.topo110.objects.countries, (a, b) => a !== b);
    globe.pathsData(mesh.coordinates);
    const r = globe.renderer(); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const ctl = globe.controls(); ctl.autoRotate = false; ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.minDistance = 108; ctl.maxDistance = 480; ctl.rotateSpeed = 0.7; ctl.zoomSpeed = 0.8;
    globe.pointOfView({ lat: 20, lng: 20, altitude: 2.2 }, 0);
    const rb = document.createElement('button'); rb.type = 'button'; rb.className = 'gbtn'; rb.textContent = 'Whole globe';
    rb.addEventListener('click', () => globe.pointOfView({ altitude: 2.05 }, 700)); host.appendChild(rb);
    const onResize = () => globe.width(w()).height(h());
    window.addEventListener('resize', onResize);
    const onVis = () => { if (document.hidden) globe.pauseAnimation(); else globe.resumeAnimation(); };
    document.addEventListener('visibilitychange', onVis);

    return {
      show(a2) {
        const c = NB.byA[a2], v = NB.views[a2];
        let lat = c.y[0], lng = c.y[1], theta = 0.02;
        if (v) { lat = v[0]; lng = v[1]; theta = v[2]; }
        globe.polygonsData(c.feat ? [c.feat] : []);
        globe.ringsData(!c.feat || theta < 0.09 ? [{ lat, lng }] : []);
        globe.pointOfView({ lat, lng, altitude: 2.05 }, 900); // whole globe in view; the player zooms in by hand
      },
      destroy() {
        window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
        try { globe.pauseAnimation(); globe.renderer().dispose(); if (globe._destructor) globe._destructor(); } catch (e) { /* ignore */ }
        host.innerHTML = '';
      }
    };
  };
})(window.NB);
