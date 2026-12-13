/* © 2026 Pravesh Gautam. All rights reserved. See LICENSE. */
/* Nepbhugol pages: about, privacy, contact (with bot-filtered suggestion form) */
(function (NB) {
  'use strict';
  const { $, esc } = NB; const R = NB.routes;
  const EMAIL = 'praveshgautamofficial@gmail.com';
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL;

  R.about = function (host) {
    NB.setTitle('About');
    host.innerHTML = `<div class="wrap sect"><div class="prose">
      <span class="eyebrow">About</span><h1 style="margin:8px 0 18px">Geography you can learn by playing</h1>
      <p style="font-size:1.1rem;color:#c5d0e6">Nepbhugol (<span lang="ne">नेपभूगोल</span>) joins "Nep", as in Nepal, with <i>bhugol</i>, the Nepali word for geography. It is a free place to learn where countries are, what their flags look like, what they are called and how they connect.</p>
      <h2>What you can do here</h2>
      <ul><li><b>Play ten kinds of games</b>: flags, outlines, a 3D globe, a clickable map, capitals, continents, neighbours, size comparisons, live trivia and a mixed challenge.</li>
      <li><b>Pick your own pace</b>: Easy, Medium and Hard presets, or set the number of questions, the clock and the lives yourself.</li>
      <li><b>Explore</b> an interactive world map, search every country and study with flashcards.</li>
      <li><b>Track progress</b> with levels, streaks, badges, scoreboards and a list of the countries that need more practice.</li></ul>
      <h2>How it learns with you</h2>
      <p>With Smart review on, countries you miss come up more often and countries you already know come up less. Every wrong answer shows the right one straight away, with the capital and region, so each mistake teaches something.</p>
      <h2>Your data stays with you</h2>
      <p>There are no accounts. Your progress is saved in your own browser and never uploaded. See the <a href="#privacy">privacy policy</a> for the details.</p>
      <h2>Maps, names and borders</h2>
      <p>The site lists 197 places: the 193 United Nations member states plus the Holy See, Palestine, Kosovo and Taiwan. Continents follow common usage, and countries that span two continents accept either answer. Borders on maps are simplified and do not express any view on disputed territory.</p>
      <h2>Credits and sources</h2>
      <ul><li>Creator and developer: <b>Pravesh Gautam</b>. The code, design and original content are copyright © 2026 Pravesh Gautam, all rights reserved.</li>
      <li>Country facts: the world-countries dataset (Open Database License).</li>
      <li>Map shapes: Natural Earth (public domain), via world-atlas.</li>
      <li>Flags: flag-icons (MIT license).</li>
      <li>3D globe: globe.gl and three.js (MIT license). Earth imagery: NASA Blue Marble.</li>
      <li>Trivia questions: Open Trivia DB (CC BY-SA 4.0). Headlines: GDELT, USGS and NASA EONET.</li>
      <li>Map drawing: D3 and TopoJSON (ISC license). Typeface: Mukta (SIL Open Font License).</li></ul>
      <h2>Get in touch</h2>
      <p>Spotted a mistake or have an idea? Use the <a href="#contact">suggestion form</a> or write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
    </div></div>`;
  };

  R.privacy = function (host) {
    NB.setTitle('Privacy policy');
    const ads = !!(NB.adsActive && NB.adsActive()), own = !ads || NB.CONFIG.ads.ownBanner;
    host.innerHTML = `<div class="wrap sect"><div class="prose">
      <span class="eyebrow">Privacy policy</span><h1 style="margin:8px 0 6px">Your privacy</h1><p class="muted">Effective 10 December 2026</p>
      <p>Nepbhugol is built to need as little personal information as possible. You do not create an account, and we do not run analytics scripts. ${ads ? 'The site shows advertising, explained under Advertising below.' : 'We do not show advertising.'}</p>
      <h2>What is saved on your device</h2>
      <p>To remember your progress, the site stores data in your browser's local storage: scores, levels, streaks, badges, which countries you have practised, your game settings, an optional nickname for the scoreboard and the latest news headlines (so they load once instead of on every visit). This data never leaves your device. It is removed when you use "Erase all progress" on the <a href="#progress">Progress page</a> or clear this site's data in your browser. The site also keeps a temporary session value that stops live trivia questions from repeating, and it is cleared when you close the tab.</p>
      <h2>What we do not collect</h2>
      <p>We do not ask for your name, email, location or age to play. ${ads ? 'We do not set our own tracking cookies. Our advertising partner may set cookies, as explained under Advertising.' : 'We do not set our own cookies and we do not track you across other sites.'}</p>
      <h2>Services the site talks to</h2>
      <ul><li><b>Google Fonts</b> delivers the typeface. Google receives your IP address when the font loads.</li>
      <li><b>jsDelivr</b> delivers open-source code libraries for the map and globe.</li>
      <li><b>Open Trivia DB</b> supplies live trivia questions. Your browser asks for questions and receives them. No personal information is sent.</li>
      <li><b>GDELT, USGS and NASA EONET</b> supply the daily geography headlines on the home page. Your browser asks for them about every six hours and keeps a copy on your device. No personal information is sent. Headline links open the publishers' own sites, which have their own privacy policies.</li>
      ${ads ? '<li><b>Google AdSense</b> shows ads. Google receives your IP address and the cookie information described under Advertising.</li>' : ''}
      <li><b>FormSubmit</b> delivers messages sent through the contact form to our inbox.</li>
      <li>The company that hosts this site may keep standard server logs, such as IP addresses and page requests, for security and operation.</li></ul>
      ${ads ? `<h2>Advertising</h2>
      <p>Nepbhugol shows ads from Google AdSense. Google and its partners may use cookies or similar technologies to show and measure ads and, if you agree, to personalise them based on your visits to this and other sites. ${own ? 'Ads are loaded only after you accept in the cookie notice, and you can change your choice at any time with the "Cookie choices" link in the footer.' : 'Where the law requires it, you are asked for your choice in a notice before ads are loaded.'}</p>
      <ul><li>How Google uses information from sites that use its services: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a></li>
      <li>Manage personalised ads: <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">adssettings.google.com</a></li>
      <li>Opt out of many ad networks: <a href="https://optout.aboutads.info" target="_blank" rel="noopener noreferrer">optout.aboutads.info</a> (US) or <a href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer">youronlinechoices.com</a> (Europe)</li></ul>` : ''}
      <h2>Contact form and suggestions</h2>
      <p>If you send a message, the text you write and the optional name and email you add are emailed to the site owner so we can read it and, if you gave an email address, reply. Please do not include sensitive personal information. We use messages only to answer you and to improve Nepbhugol, and we do not sell or share them.</p>
      <h2>Bot protection</h2>
      <p>The contact form uses checks that run in your browser: a hidden field that people never see, a timing check, a short human question and a limit on how often one browser can send. The timestamps for that limit are kept in your local storage. No extra personal data is gathered for this.</p>
      <h2>Children</h2>
      <p>Nepbhugol is suitable for learners of all ages. Because we do not collect personal information to play, there is nothing to share. Younger children should ask a parent or guardian before sending a message through the form.</p>
      <h2>Your choices</h2>
      <ul><li>Erase your saved progress at any time from the Progress page.</li><li>Use your browser settings to block or clear site data.</li><li>Ask us to delete a message you sent by writing to <a href="mailto:${EMAIL}">${EMAIL}</a>.</li></ul>
      <h2>Changes</h2>
      <p>If this policy changes, the date at the top will change with it. Questions can go to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
    </div></div>`;
  };

  /* ---------- contact + bot filtering ---------- */
  const CHECKS = [['What is the capital of Japan?', 'tokyo'], ['What is the capital of France?', 'paris'], ['What is the capital of Egypt?', 'cairo'], ['What is the capital of Italy?', 'rome'], ['What is the capital of Nepal?', 'kathmandu'], ['What is the capital of Canada?', 'ottawa'], ['What is the capital of Kenya?', 'nairobi'], ['What is the capital of Peru?', 'lima'], ['What is the capital of Greece?', 'athens'], ['What is the capital of Spain?', 'madrid'], ['Which continent is Brazil in? (name only)', 'south america'], ['How many days are in a week?', '7']];
  const SPAM = /(casino|viagra|crypto\s*(invest|trading)|forex|bitcoin|\bseo\b\s*(service|expert)|backlinks?|loan offer|escort|porn|adult dating|click here|buy now|telegram|whats\s*app|earn \$|make money fast|guest post|web ?design service|cheap\s+\w+\s+(pills|meds))/i;
  function spamReason(msg) {
    if ((msg.match(/https?:\/\/|www\./gi) || []).length > 1) return 'Please include at most one link.';
    if (SPAM.test(msg)) return 'That message looks like an advertisement, so it was not sent.';
    if (/(.)\1{9,}/.test(msg)) return 'The message has a long run of repeated characters.';
    const letters = msg.replace(/[^A-Za-z]/g, ''); if (letters.length > 30 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.7) return 'Please avoid writing everything in capitals.';
    if (msg.trim().split(/\s+/).length < 3) return 'Please write a little more so we can understand.';
    return '';
  }
  function limited() {
    try {
      const log = (JSON.parse(localStorage.getItem('nb-contact-log') || '[]')).filter(t => Date.now() - t < 3600e3);
      if (log.length >= 3) return 'You have sent a few messages already. Please try again in an hour.';
      if (log.length && Date.now() - log[log.length - 1] < 30e3) return 'Please wait a moment before sending another message.';
    } catch (e) { /* ignore */ }
    return '';
  }
  function logSend() { try { const log = (JSON.parse(localStorage.getItem('nb-contact-log') || '[]')).filter(t => Date.now() - t < 3600e3); log.push(Date.now()); localStorage.setItem('nb-contact-log', JSON.stringify(log)); } catch (e) { /* ignore */ } }

  R.contact = function (host) {
    NB.setTitle('Contact and suggestions');
    const chk = NB.pick(CHECKS); const born = Date.now(); let keys = 0, pasted = false, sending = false;
    host.innerHTML = `<div class="wrap sect"><span class="eyebrow">Contact</span><h1 style="margin:8px 0 8px">Tell us what to build next</h1>
      <p class="muted" style="max-width:40rem">Suggest a game, report a wrong fact or just say hello. Your message goes straight to our inbox.</p>
      <div class="setup-grid" style="margin-top:22px">
        <form class="panel fieldset" id="cf" novalidate autocomplete="on">
          <div class="field"><label for="c-type">What is this about?</label><select id="c-type"><option>Suggestion</option><option>Bug or wrong fact</option><option>Question</option><option>Other</option></select></div>
          <div class="fields"><div class="field"><label for="c-name">Name (optional)</label><input id="c-name" maxlength="60" autocomplete="name"></div>
          <div class="field"><label for="c-mail">Email (optional)</label><input id="c-mail" type="email" maxlength="120" autocomplete="email"><div class="hint">Only if you want a reply.</div></div></div>
          <div class="field"><label for="c-msg">Your message</label><textarea id="c-msg" maxlength="2000" required placeholder="What would make Nepbhugol better for you?"></textarea><div class="hint"><span id="c-count">0</span>/2000</div></div>
          <div class="hp" aria-hidden="true"><label for="c-site">Leave this field empty</label><input id="c-site" name="website" tabindex="-1" autocomplete="off"></div>
          <div class="field"><label for="c-human">Quick human check: ${esc(chk[0])}</label><input id="c-human" autocomplete="off" required style="max-width:300px"></div>
          <div class="row"><button class="btn primary big" id="c-send" type="submit">Send message</button></div>
          <div id="c-status" role="status" aria-live="polite"></div>
        </form>
        <aside class="grid" style="gap:16px"><div class="panel flat"><h2 style="margin-bottom:8px">Email us</h2><p class="muted" style="margin:0 0 10px">Prefer your own mail app?</p>
          <p style="margin:0 0 12px;overflow-wrap:anywhere"><b id="c-email">${EMAIL}</b></p><div class="row"><button class="btn sm" id="c-copy" type="button">Copy address</button><a class="btn sm" href="mailto:${EMAIL}">Open mail app</a></div></div>
          <div class="panel flat"><h2 style="margin-bottom:8px">Helpful to include</h2><ul class="muted" style="margin:0;padding-left:1.1em;line-height:1.7"><li>The game or page you were on</li><li>What you expected and what happened</li><li>Your device and browser, for bugs</li></ul></div>
          <div class="panel flat"><h2 style="margin-bottom:8px">Created by</h2><p class="muted" style="margin:0"><b style="color:var(--text)">Pravesh Gautam</b><br>Designer and developer of Nepbhugol.</p></div></aside>
      </div></div>`;
    const f = id => $('#' + id, host), status = f('c-status');
    const say = (cls, html) => { status.innerHTML = `<div class="notice ${cls}">${html}</div>`; };
    f('c-copy').addEventListener('click', () => NB.copy(EMAIL, 'Email address copied'));
    const ta = f('c-msg');
    ta.addEventListener('input', () => { f('c-count').textContent = ta.value.length; });
    ta.addEventListener('keydown', e => { if (e.isTrusted) keys++; });
    ta.addEventListener('paste', e => { if (e.isTrusted) pasted = true; });
    f('cf').addEventListener('submit', async e => {
      e.preventDefault(); if (sending) return;
      const msg = ta.value.trim(), mail = f('c-mail').value.trim(), name = f('c-name').value.trim(), type = f('c-type').value;
      if (f('c-site').value) { say('ok', '<b>Thank you.</b> Your message was sent.'); return; } // honeypot: pretend success to bots
      if (navigator.webdriver) return say('err', 'Automated browsers cannot send messages from this form.');
      if (!msg) return say('err', 'Please write a message first.');
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return say('err', 'That email address does not look right. You can also leave it empty.');
      if (f('c-human').value.trim().toLowerCase() !== chk[1]) return say('err', 'The human check answer is not right. Try again.');
      if (Date.now() - born < 6000) return say('err', 'That was quick. Please read your message once more and send again in a moment.');
      if (keys < 5 && !pasted) return say('err', 'Please type your message in the box so we know a person wrote it.');
      const why = spamReason(msg) || limited(); if (why) return say('err', esc(why));
      sending = true; f('c-send').disabled = true; f('c-send').textContent = 'Sending…'; say('', 'Sending your message…');
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: 'Nepbhugol ' + type.toLowerCase() + (name ? ' from ' + name : ''), _captcha: 'false', _template: 'table', _honey: '', type, name: name || 'Anonymous', email: mail || 'not given', message: msg, page: location.href.split('#')[0] }) });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || (j.success !== 'true' && j.success !== true)) throw new Error(j.message || 'send failed');
        logSend(); f('cf').reset(); f('c-count').textContent = '0'; keys = 0; pasted = false;
        say('ok', '<b>Thank you.</b> Your message is on its way to Pravesh.');
      } catch (err) {
        say('err', `<b>The message could not be sent from here.</b> Please email <a href="mailto:${EMAIL}">${EMAIL}</a> instead. <button class="btn sm" id="c-keep" type="button" style="margin-top:8px">Copy my message</button>`);
        const k = $('#c-keep', host); if (k) k.addEventListener('click', () => NB.copy(msg, 'Message copied'));
      } finally { sending = false; f('c-send').disabled = false; f('c-send').textContent = 'Send message'; }
    });
  };
})(window.NB);
