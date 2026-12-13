/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol advertising switch, consent notice and ad slot helper.
   Ads are OFF until you edit the config below. Nothing from an ad network is loaded while enabled is false. */
(function (NB) {
  'use strict';
  /* ---------- OWNER CONFIG: edit this block only ---------- */
  const CFG = NB.CONFIG = {
    ads: {
      enabled: false,          // set to true after Google AdSense approves your site
      client: '',              // your AdSense publisher id, looks like ca-pub-1234567890123456
      ownBanner: true          // true: use the cookie notice built into this site
                               // false: use Google's own "Privacy & messaging" consent message (recommended for visitors in the EU/UK; set it up inside AdSense)
    }
  };
  /* -------------------------------------------------------- */
  const A = CFG.ads, KEY = 'nb-consent-v1';
  const active = () => !!(A.enabled && /^ca-pub-\d{10,20}$/.test(A.client));
  NB.adsActive = active;
  NB.consent = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const store = v => { try { localStorage.setItem(KEY, JSON.stringify({ ads: v, t: Date.now() })); } catch (e) { /* ignore */ } };

  function loadScript() {
    if (window._nbAdsLoaded) return; window._nbAdsLoaded = true;
    const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(A.client);
    document.head.appendChild(s);
  }
  const allowed = () => { if (!active()) return false; if (!A.ownBanner) return true; const c = NB.consent(); return !!(c && c.ads); };

  function banner() {
    let b = document.getElementById('consent'); if (b) b.remove();
    b = document.createElement('div'); b.id = 'consent'; b.className = 'consent'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie choices');
    b.innerHTML = '<div class="wrap consent-in"><p>Ads help keep Nepbhugol free. With your OK, Google and its partners use cookies to show and measure ads. You can change this any time. <a href="#privacy">Privacy policy</a></p><div class="consent-btns"><button type="button" class="btn sm" data-v="0">No thanks</button><button type="button" class="btn primary sm" data-v="1">Accept</button></div></div>';
    b.addEventListener('click', e => {
      const v = e.target.closest('[data-v]'); if (!v) return;
      store(v.dataset.v === '1'); b.remove();
      if (v.dataset.v === '1') loadScript(); else NB.toast('Saved. No ad cookies will be used.');
    });
    document.body.appendChild(b);
  }

  NB.initAds = function () {
    if (!active()) return;
    if (!A.ownBanner) { loadScript(); return; }
    const c = NB.consent();
    if (!c) banner(); else if (c.ads) loadScript();
    const ul = document.querySelector('.site-foot ul:last-of-type');
    if (ul) { const li = document.createElement('li'); li.innerHTML = '<a href="#privacy" id="cookie-link">Cookie choices</a>'; ul.appendChild(li); li.firstChild.addEventListener('click', e => { e.preventDefault(); banner(); }); }
  };

  /* Put an ad into a container: NB.adSlot(element, '1234567890') using the slot id from AdSense. Does nothing until ads are on and allowed. */
  NB.adSlot = function (el, slot) {
    if (!el || !slot || !allowed()) return;
    el.innerHTML = '<ins class="adsbygoogle" style="display:block" data-ad-client="' + NB.esc(A.client) + '" data-ad-slot="' + NB.esc(slot) + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ignore */ }
  };
})(window.NB);
